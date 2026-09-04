import { Router, type Request, type Response, type NextFunction } from "express";
import { getAuth } from "@clerk/express";
import { pool } from "@workspace/db";
import { fullFiftyScenarios } from "./scenariosData.js";

const router = Router();
type AuthedRequest = Request & { appUserId?: number; clerkUserId?: string };

async function recordActivity(
  userId: number | undefined,
  xpToAdd: number = 0,
  minutesToAdd: number = 0,
  taskIncrement: number = 0,
  wellnessIncrement: number = 0,
  scenarioIncrement: number = 0
) {
  if (!userId) return;
  await pool.query(
    `UPDATE progress SET
       total_xp = total_xp + $1,
       study_minutes = study_minutes + $2,
       tasks_completed = tasks_completed + $3,
       wellness_completed = wellness_completed + $4,
       scenarios_completed = scenarios_completed + $5,
       current_streak = CASE
         WHEN last_active_date IS NULL THEN 1
         WHEN last_active_date = CURRENT_DATE THEN GREATEST(1, current_streak)
         WHEN last_active_date = CURRENT_DATE - INTERVAL '1 day' THEN current_streak + 1
         ELSE 1
       END,
       last_active_date = CURRENT_DATE,
       updated_at = NOW()
     WHERE user_id = $6`,
    [xpToAdd, minutesToAdd, taskIncrement, wellnessIncrement, scenarioIncrement, userId]
  );
}

async function user(req: AuthedRequest, res: Response) {
  const clerkUserId = getAuth(req).userId;
  if (!clerkUserId) {
    res.status(401).json({ message: "Authentication required" });
    return null;
  }
  const email = typeof req.headers["x-user-email"] === "string" ? req.headers["x-user-email"] : null;
  const name = typeof req.headers["x-user-name"] === "string" ? req.headers["x-user-name"] : null;
  const result = await pool.query(
    `INSERT INTO users (clerk_id, email, preferred_name)
     VALUES ($1, $2, $3)
     ON CONFLICT (clerk_id) DO UPDATE SET
       email = COALESCE(EXCLUDED.email, users.email),
       preferred_name = COALESCE(users.preferred_name, EXCLUDED.preferred_name),
       updated_at = NOW()
     RETURNING id, clerk_id AS "clerkId", email, preferred_name AS "preferredName"`,
    [clerkUserId, email, name],
  );
  const record = result.rows[0];
  await pool.query(`INSERT INTO user_preferences (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`, [record.id]);
  await pool.query(`INSERT INTO progress (user_id, current_streak, last_active_date) VALUES ($1, 1, CURRENT_DATE) ON CONFLICT (user_id) DO NOTHING`, [record.id]);
  await recordActivity(record.id, 0, 0);
  req.appUserId = record.id;
  req.clerkUserId = clerkUserId;
  return record;
}

async function requireUser(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    if (await user(req, res)) next();
  } catch (error) {
    next(error);
  }
}

const seed = async () => {
  await pool.query(`
    INSERT INTO wellness_activities (title, description, duration_minutes, kind)
    SELECT * FROM (VALUES
      ('Box breathing', 'Four calm counts in, four hold, four out, four hold. Calms the nervous system rapidly.', 3, 'breathing'),
      ('Desk reset', 'Look away from the screen, stretch wrists and neck, posture check, and take deep breaths.', 5, 'movement'),
      ('Name the next step', 'Untangle mental overload: write down the single smallest tangible action for the task you dread.', 4, 'reflection'),
      ('5-4-3-2-1 Sensory grounding', 'Notice 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste. Grounds exam panic.', 3, 'reflection'),
      ('Progressive shoulder release', 'Inhale while tensing shoulders up to your ears for 5 seconds, then exhale and release completely.', 2, 'movement')
    ) AS seed(title, description, duration_minutes, kind)
    WHERE NOT EXISTS (SELECT 1 FROM wellness_activities WHERE title = seed.title)`);

  const scenarioData = fullFiftyScenarios;

  for (const s of scenarioData) {
    await pool.query(`
      INSERT INTO scenarios (title, situation, choices, feedback_by_choice, xp_reward)
      SELECT $1, $2, $3::jsonb, $4::jsonb, $5
      WHERE NOT EXISTS (SELECT 1 FROM scenarios WHERE title = $1)`,
      [s.title, s.situation, JSON.stringify(s.choices), JSON.stringify(s.feedback), s.xp]
    );
  }

  await pool.query(`
    INSERT INTO music_songs (user_id, title, artist, duration_seconds, audio_url)
    SELECT NULL, title, artist, duration_seconds, audio_url FROM (VALUES
      ('Midnight Focus Lofi', 'Stress Escape Chill', 372, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'),
      ('Gentle Piano Reflections', 'Focus Symphony', 305, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'),
      ('Calm River & Ambient Rain', 'Nature Mindscape', 320, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3'),
      ('Binaural Alpha Waves 432Hz', 'NeuroFlow Lab', 424, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3'),
      ('Sunset Chillhop Beats', 'Lofi Study Garden', 315, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'),
      ('Peaceful Acoustic Resonance', 'Warm Horizon', 295, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3')
    ) AS seed(title, artist, duration_seconds, audio_url)
    WHERE NOT EXISTS (SELECT 1 FROM music_songs WHERE title = seed.title)`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS peer_groups (
      id SERIAL PRIMARY KEY,
      code VARCHAR(32) UNIQUE NOT NULL,
      name VARCHAR(120) NOT NULL,
      topic VARCHAR(120) DEFAULT 'Focus & Study Session',
      host_user_id INTEGER,
      target_minutes INTEGER DEFAULT 25,
      timer_state VARCHAR(20) DEFAULT 'idle',
      timer_seconds_left INTEGER DEFAULT 1500,
      timer_started_at TIMESTAMPTZ,
      timer_ends_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    ALTER TABLE peer_groups ADD COLUMN IF NOT EXISTS timer_ends_at TIMESTAMPTZ;

    CREATE TABLE IF NOT EXISTS peer_members (
      id SERIAL PRIMARY KEY,
      group_id INTEGER REFERENCES peer_groups(id) ON DELETE CASCADE,
      user_id INTEGER,
      user_name VARCHAR(80) NOT NULL,
      role VARCHAR(20) DEFAULT 'member',
      status VARCHAR(40) DEFAULT 'focusing',
      mood VARCHAR(40) DEFAULT 'Ready to focus',
      last_active_at TIMESTAMPTZ DEFAULT NOW(),
      joined_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(group_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS peer_messages (
      id SERIAL PRIMARY KEY,
      group_id INTEGER REFERENCES peer_groups(id) ON DELETE CASCADE,
      user_id INTEGER,
      user_name VARCHAR(80) NOT NULL,
      content TEXT NOT NULL,
      kind VARCHAR(20) DEFAULT 'chat',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS peer_tasks (
      id SERIAL PRIMARY KEY,
      group_id INTEGER REFERENCES peer_groups(id) ON DELETE CASCADE,
      user_id INTEGER,
      title VARCHAR(200) NOT NULL,
      completed BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
};

router.use(requireUser);

router.get("/bootstrap", async (req: AuthedRequest, res) => {
  const current = await user(req, res);
  if (!current) return;
  await seed();
  const id = req.appUserId;
  const [preferences, progress, tasks, exams, checkIns, memory, music, wellness, scenarios, achievements] = await Promise.all([
    pool.query(`SELECT study_duration AS "studyDuration", break_type AS "breakType", music_preference AS "musicPreference", ai_personalization AS "aiPersonalization", notifications, theme FROM user_preferences WHERE user_id = $1`, [id]),
    pool.query(`SELECT total_xp AS "totalXp", current_streak AS "currentStreak", study_minutes AS "studyMinutes", tasks_completed AS "tasksCompleted", wellness_completed AS "wellnessCompleted", scenarios_completed AS "scenariosCompleted", last_active_date AS "lastActiveDate" FROM progress WHERE user_id = $1`, [id]),
    pool.query(`SELECT id, title, description, due_at AS "dueAt", status, priority, created_at AS "createdAt" FROM tasks WHERE user_id = $1 ORDER BY status, due_at NULLS LAST, created_at DESC`, [id]),
    pool.query(`SELECT e.id, e.subject, e.exam_at AS "examAt", e.difficulty, COALESCE(json_agg(json_build_object('id', t.id, 'name', t.name, 'detail', t.detail, 'priority', t.priority, 'completed', t.completed, 'difficulty', t.difficulty) ORDER BY t.priority DESC, t.id) FILTER (WHERE t.id IS NOT NULL), '[]') AS topics FROM exams e LEFT JOIN exam_topics t ON t.exam_id = e.id WHERE e.user_id = $1 GROUP BY e.id ORDER BY e.exam_at NULLS LAST`, [id]),
    pool.query(`SELECT id, activity, mood, available_minutes AS "availableMinutes", created_at AS "createdAt" FROM check_ins WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10`, [id]),
    pool.query(`SELECT id, memory_key AS "key", memory_value AS value, approved, created_at AS "createdAt" FROM ai_memory WHERE user_id = $1 ORDER BY created_at DESC`, [id]),
    pool.query(`SELECT id, title, artist, duration_seconds AS "durationSeconds", audio_url AS "audioUrl", is_favorite AS "isFavorite" FROM music_songs WHERE user_id IS NULL OR user_id = $1 ORDER BY id`, [id]),
    pool.query(`SELECT id, title, description, duration_minutes AS "durationMinutes", kind FROM wellness_activities WHERE active = true ORDER BY id`),
    pool.query(`SELECT id, title, situation, choices, xp_reward AS "xpReward" FROM scenarios WHERE active = true ORDER BY (CASE WHEN id IN (SELECT scenario_id FROM scenario_completions WHERE user_id = $1) THEN 1 ELSE 0 END), RANDOM() LIMIT 5`, [id]),
    pool.query(`SELECT id, key, title, description, earned_at AS "earnedAt" FROM achievements WHERE user_id = $1 ORDER BY earned_at DESC`, [id]),
  ]);
  res.json({ user: current, preferences: preferences.rows[0], progress: progress.rows[0], tasks: tasks.rows, exams: exams.rows, checkIns: checkIns.rows, memory: memory.rows, music: music.rows, wellness: wellness.rows, scenarios: scenarios.rows, achievements: achievements.rows });
});

router.patch("/profile", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const preferredName = String(req.body.preferredName ?? "").trim().slice(0, 80);
  const result = await pool.query(`UPDATE users SET preferred_name = $1, updated_at = NOW() WHERE id = $2 RETURNING id, clerk_id AS "clerkId", email, preferred_name AS "preferredName"`, [preferredName || null, req.appUserId]);
  res.json(result.rows[0]);
});

router.patch("/preferences", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const fields = {
    studyDuration: Math.max(5, Math.min(120, Number(req.body.studyDuration ?? 25))),
    breakType: String(req.body.breakType ?? "choice"),
    musicPreference: String(req.body.musicPreference ?? "ambient"),
    aiPersonalization: req.body.aiPersonalization !== false,
    notifications: req.body.notifications !== false,
    theme: String(req.body.theme ?? "light"),
  };
  const result = await pool.query(`UPDATE user_preferences SET study_duration = $1, break_type = $2, music_preference = $3, ai_personalization = $4, notifications = $5, theme = $6 WHERE user_id = $7 RETURNING study_duration AS "studyDuration", break_type AS "breakType", music_preference AS "musicPreference", ai_personalization AS "aiPersonalization", notifications, theme`, [fields.studyDuration, fields.breakType, fields.musicPreference, fields.aiPersonalization, fields.notifications, fields.theme, req.appUserId]);
  res.json(result.rows[0]);
});

router.post("/tasks", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const title = String(req.body.title ?? "").trim();
  if (!title) return res.status(400).json({ message: "Task title is required" });
  const result = await pool.query(`INSERT INTO tasks (user_id, title, description, due_at, priority) VALUES ($1, $2, $3, $4, $5) RETURNING id, title, description, due_at AS "dueAt", status, priority, created_at AS "createdAt"`, [req.appUserId, title, req.body.description || null, req.body.dueAt ? new Date(req.body.dueAt) : null, req.body.priority || "medium"]);
  res.status(201).json(result.rows[0]);
  return;
});

router.patch("/tasks/:id", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const result = await pool.query(`UPDATE tasks SET status = COALESCE($1::text, status), title = COALESCE($2::text, title), priority = COALESCE($3::text, priority), due_at = COALESCE($4::timestamp, due_at), updated_at = NOW() WHERE id = $5::integer AND user_id = $6 RETURNING id, title, description, due_at AS "dueAt", status, priority, created_at AS "createdAt"`, [req.body.status || null, req.body.title || null, req.body.priority || null, req.body.dueAt ? new Date(req.body.dueAt) : null, req.params.id, req.appUserId]);
  if (!result.rowCount) return res.status(404).json({ message: "Task not found" });
  if (req.body.status === "done") await recordActivity(req.appUserId, 8, 0, 1);
  res.json(result.rows[0]);
  return;
});

router.delete("/tasks/:id", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const result = await pool.query(`DELETE FROM tasks WHERE id = $1::integer AND user_id = $2`, [req.params.id, req.appUserId]);
  if (!result.rowCount) return res.status(404).json({ message: "Task not found" });
  res.status(204).end();
  return;
});

router.post("/exams", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const subject = String(req.body.subject ?? "").trim();
  if (!subject) return res.status(400).json({ message: "Exam subject is required" });
  const exam = await pool.query(`INSERT INTO exams (user_id, subject, exam_at, difficulty) VALUES ($1, $2, $3, $4) RETURNING id, subject, exam_at AS "examAt", difficulty`, [req.appUserId, subject, req.body.examAt ? new Date(req.body.examAt) : null, req.body.difficulty || "medium"]);
  const topics = Array.isArray(req.body.topics) ? req.body.topics : [];
  for (const topic of topics) {
    const name = String(topic?.name ?? "").trim();
    if (!name) continue;
    await pool.query(`INSERT INTO exam_topics (exam_id, name, detail, priority, difficulty) VALUES ($1, $2, $3, $4, $5)`, [exam.rows[0].id, name, topic?.detail || null, Number(topic?.priority || 1), topic?.difficulty || "medium"]);
  }
  res.status(201).json(exam.rows[0]);
  return;
});

router.patch("/exams/:id", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const result = await pool.query(`UPDATE exams SET subject = COALESCE($1::text, subject), exam_at = COALESCE($2::timestamp, exam_at), difficulty = COALESCE($3::text, difficulty) WHERE id = $4::integer AND user_id = $5 RETURNING id, subject, exam_at AS "examAt", difficulty`, [req.body.subject || null, req.body.examAt ? new Date(req.body.examAt) : null, req.body.difficulty || null, req.params.id, req.appUserId]);
  if (!result.rowCount) return res.status(404).json({ message: "Exam not found" });
  res.json(result.rows[0]);
  return;
});

router.delete("/exams/:id", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const result = await pool.query(`DELETE FROM exams WHERE id = $1::integer AND user_id = $2`, [req.params.id, req.appUserId]);
  if (!result.rowCount) return res.status(404).json({ message: "Exam not found" });
  res.status(204).end();
  return;
});

router.post("/exams/:id/topics", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const owns = await pool.query(`SELECT 1 FROM exams WHERE id = $1::integer AND user_id = $2`, [req.params.id, req.appUserId]);
  if (!owns.rowCount) return res.status(404).json({ message: "Exam not found" });
  const name = String(req.body.name ?? "").trim();
  if (!name) return res.status(400).json({ message: "Topic name is required" });
  const result = await pool.query(`INSERT INTO exam_topics (exam_id, name, detail, priority, difficulty) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, detail, priority, completed, difficulty`, [req.params.id, name, req.body.detail || null, Number(req.body.priority || 1), req.body.difficulty || "medium"]);
  res.status(201).json(result.rows[0]);
  return;
});

router.patch("/topics/:id", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const result = await pool.query(
    `UPDATE exam_topics t
     SET completed = COALESCE($1::boolean, t.completed),
         priority = COALESCE($2::integer, t.priority),
         difficulty = COALESCE($3::text, t.difficulty)
     FROM exams e
     WHERE t.id = $4::integer AND t.exam_id = e.id AND e.user_id = $5
     RETURNING t.id, t.name, t.detail, t.priority, t.completed, t.difficulty`,
    [req.body.completed == null ? null : Boolean(req.body.completed), req.body.priority == null ? null : Number(req.body.priority), req.body.difficulty || null, req.params.id, req.appUserId]
  );
  if (!result.rowCount) return res.status(404).json({ message: "Topic not found" });
  if (req.body.completed) await recordActivity(req.appUserId, 15, 0);
  res.json(result.rows[0]);
  return;
});

router.post("/check-ins", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const activity = String(req.body.activity ?? "").trim();
  const mood = String(req.body.mood ?? "").trim();
  const availableMinutes = Math.max(5, Number(req.body.availableMinutes ?? 25));
  if (!activity || !mood) return res.status(400).json({ message: "Activity and mood are required" });
  const saved = await pool.query(`INSERT INTO check_ins (user_id, activity, mood, available_minutes) VALUES ($1, $2, $3, $4) RETURNING id, activity, mood, available_minutes AS "availableMinutes", created_at AS "createdAt"`, [req.appUserId, activity, mood, availableMinutes]);
  const fatigue = ["stressed", "scattered", "tired", "overwhelmed"].includes(mood.toLowerCase());
  const plannedMinutes = Math.max(10, Math.min(availableMinutes, fatigue ? Math.min(25, availableMinutes) : Math.min(40, availableMinutes)));
  const recommendation = fatigue
    ? { title: "A smaller, kinder block", plannedMinutes, reason: "Your check-in suggests protecting your attention before asking for more of it.", breakType: "music" }
    : { title: "A focused next step", plannedMinutes, reason: "You have enough energy for a clear block. We can adjust after you return.", breakType: "music" };
  await recordActivity(req.appUserId, 5, 0);
  res.status(201).json({ checkIn: saved.rows[0], recommendation });
  return;
});

router.get("/adaptive/recommendation", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const requestedExamId = req.query.examId ? Number(req.query.examId) : null;
  const [examsResult, checkInResult, preferenceResult, tasksResult] = await Promise.all([
    pool.query(
      `SELECT e.id, e.subject, e.exam_at AS "examAt", e.difficulty,
              COALESCE(json_agg(json_build_object('id', t.id, 'name', t.name, 'detail', t.detail, 'priority', t.priority, 'completed', t.completed, 'difficulty', t.difficulty) ORDER BY t.priority DESC, t.id) FILTER (WHERE t.id IS NOT NULL), '[]') AS topics
       FROM exams e
       LEFT JOIN exam_topics t ON t.exam_id = e.id
       WHERE e.user_id = $1
       GROUP BY e.id
       ORDER BY e.id DESC`,
      [req.appUserId]
    ),
    pool.query(`SELECT activity, mood, available_minutes AS "availableMinutes" FROM check_ins WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`, [req.appUserId]),
    pool.query(`SELECT study_duration AS "studyDuration", break_type AS "breakType", music_preference AS "musicPreference" FROM user_preferences WHERE user_id = $1`, [req.appUserId]),
    pool.query(`SELECT id, title, priority, due_at AS "dueAt" FROM tasks WHERE user_id = $1 AND status != 'done' ORDER BY CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, due_at NULLS LAST, created_at DESC LIMIT 1`, [req.appUserId]),
  ]);

  const allExams = examsResult.rows;
  const latest = checkInResult.rows[0] || { mood: "Calm", availableMinutes: preferenceResult.rows[0]?.studyDuration || 25 };
  const prefs = preferenceResult.rows[0] || { studyDuration: 25, breakType: "choice", musicPreference: "ambient" };
  const topTask = tasksResult.rows[0] || null;

  // Use requested exam if given, else find active exam with uncompleted topics
  const chosenExam = (requestedExamId ? allExams.find(e => e.id === requestedExamId) : null)
    || allExams.find(e => Array.isArray(e.topics) && e.topics.length > 0 && e.topics.some((t: any) => !t.completed))
    || (requestedExamId ? allExams[0] : null);

  const topics = Array.isArray(chosenExam?.topics) ? chosenExam.topics : [];
  const topic = topics.find((t: any) => !t.completed) || null;
  const allCompleted = allExams.length > 0 && allExams.every(e => Array.isArray(e.topics) && e.topics.every((t: any) => t.completed));
  const hoursLeft = chosenExam?.examAt ? Math.max(0, (new Date(chosenExam.examAt).getTime() - Date.now()) / 3600000) : null;
  const overwhelmed = ["stressed", "overwhelmed", "tired", "scattered"].includes(String(latest.mood).toLowerCase());

  let plannedMinutes = Number(latest.availableMinutes || prefs.studyDuration || 25);
  if (hoursLeft != null && hoursLeft < 48) plannedMinutes = Math.min(plannedMinutes, overwhelmed ? 25 : 35);
  else plannedMinutes = Math.min(plannedMinutes, overwhelmed ? 25 : 40);
  plannedMinutes = Math.max(10, plannedMinutes);
  const breakMinutes = overwhelmed ? 10 : 15;

  let reason = "Set up an exam or task to unlock an adaptive plan.";
  let activeTopic = topic;

  if (topic && chosenExam) {
    reason = `Prioritizing ${topic.name} for ${chosenExam.subject} based on your remaining checklist and current check-in.`;
  } else if (topTask) {
    reason = `All exam syllabi mastered! Working on your open task: ${topTask.title}`;
    activeTopic = { id: null, name: topTask.title, priority: 8, completed: false, difficulty: "medium" } as any;
  } else if (allCompleted) {
    reason = `🎉 All exam syllabi completed! Take a well-earned break or plan a new subject.`;
    activeTopic = null;
  }

  res.json({
    exam: chosenExam,
    topic: activeTopic,
    allCompleted,
    hoursLeft,
    mood: latest.mood,
    availableMinutes: latest.availableMinutes,
    plannedMinutes,
    breakMinutes,
    breakType: prefs.breakType === "choice" ? (prefs.musicPreference ? "music" : "choice") : prefs.breakType,
    reason,
  });
});

router.post("/exams/:id/reset-topics", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const examId = Number(req.params.id);
  await pool.query(`UPDATE exam_topics SET completed = false WHERE exam_id = $1`, [examId]);
  await recordActivity(req.appUserId, 25, 0);
  res.json({ success: true, message: "All topics reset for revision (+25 XP)" });
  return;
});

router.post("/study-sessions", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const plannedMinutes = Math.max(5, Number(req.body.plannedMinutes ?? 25));
  const result = await pool.query(`INSERT INTO study_sessions (user_id, exam_id, topic_id, planned_minutes) VALUES ($1, $2::integer, $3::integer, $4) RETURNING id, planned_minutes AS "plannedMinutes", actual_minutes AS "actualMinutes", status, xp_earned AS "xpEarned", started_at AS "startedAt"`, [req.appUserId, req.body.examId || null, req.body.topicId || null, plannedMinutes]);
  res.status(201).json(result.rows[0]);
});

router.patch("/study-sessions/:id", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const actualMinutes = Math.max(0, Number(req.body.actualMinutes ?? 0));
  const xp = Math.max(1, Math.round(actualMinutes * 0.6));
  const result = await pool.query(`UPDATE study_sessions SET actual_minutes = $1, status = 'completed', xp_earned = $2, completed_at = NOW() WHERE id = $3::integer AND user_id = $4 RETURNING id, planned_minutes AS "plannedMinutes", actual_minutes AS "actualMinutes", status, xp_earned AS "xpEarned", completed_at AS "completedAt"`, [actualMinutes, xp, req.params.id, req.appUserId]);
  if (!result.rowCount) return res.status(404).json({ message: "Session not found" });
  await recordActivity(req.appUserId, xp, actualMinutes);
  res.json(result.rows[0]);
  return;
});

router.post("/break-sessions", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const result = await pool.query(`INSERT INTO break_sessions (user_id, study_session_id, type, planned_minutes, actual_minutes, feedback_mood, completed_at) VALUES ($1, $2::integer, $3, $4, $5::integer, $6, CASE WHEN $5::integer IS NULL THEN NULL ELSE NOW() END) RETURNING id, type, planned_minutes AS "plannedMinutes", actual_minutes AS "actualMinutes", feedback_mood AS "feedbackMood"`, [req.appUserId, req.body.studySessionId || null, String(req.body.type || "choice"), Number(req.body.plannedMinutes || 5), req.body.actualMinutes == null ? null : Number(req.body.actualMinutes), req.body.feedbackMood || null]);
  res.status(201).json(result.rows[0]);
});

router.get("/music/search", async (req: AuthedRequest, res: Response) => {
  if (!await user(req, res)) return;
  const q = String(req.query.q ?? "").trim();
  if (!q) {
    res.json({ results: [] });
    return;
  }

  const allResults: Array<{ title: string; artist: string; audioUrl: string; durationSeconds: number; artworkUrl: string | null; isFullLength: boolean }> = [];

  // 1. iTunes — always works, returns 30s previews for ANY song (Bollywood, pop, Tamil, EDM, etc.)
  try {
    const itunesUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=15`;
    const itunesRes = await fetch(itunesUrl);
    if (itunesRes.ok) {
      const data = await itunesRes.json() as { results?: Array<any> };
      const tracks = (data.results || [])
        .filter((s: any) => s.previewUrl && s.trackName)
        .map((s: any) => ({
          title: s.trackName,
          artist: s.artistName || "Artist",
          audioUrl: s.previewUrl,
          durationSeconds: Math.max(30, Math.round((s.trackTimeMillis || 30000) / 1000)),
          artworkUrl: s.artworkUrl100 || null,
          isFullLength: false,
        }));
      allResults.push(...tracks);
    }
  } catch {}

  // 2. Jamendo — bonus full-length CC tracks for study/lofi/ambient queries
  try {
    const jamendoUrl = `https://api.jamendo.com/v3.0/tracks/?client_id=56d30c95&format=json&limit=6&namesearch=${encodeURIComponent(q)}&audioformat=mp32&include=musicinfo`;
    const jamRes = await fetch(jamendoUrl);
    if (jamRes.ok) {
      const jamData = await jamRes.json() as { results?: Array<any> };
      if (Array.isArray(jamData.results)) {
        const tracks = jamData.results
          .filter((s: any) => (s.audio || s.audiodownload) && s.name && Number(s.duration) > 20)
          .map((s: any) => ({
            title: s.name,
            artist: s.artist_name || "Jamendo Artist",
            audioUrl: s.audio || s.audiodownload,
            durationSeconds: Math.max(60, Number(s.duration || 180)),
            artworkUrl: s.image || null,
            isFullLength: true,
          }));
        // Put full-length tracks first
        allResults.unshift(...tracks);
      }
    }
  } catch {}

  res.json({ results: allResults });
  return;
});


router.post("/music", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const title = String(req.body.title ?? "").trim();
  const artist = String(req.body.artist ?? "").trim() || "Unknown artist";
  const audioUrl = String(req.body.audioUrl ?? "").trim();
  const durationSeconds = Math.max(1, Number(req.body.durationSeconds ?? 180));
  if (!title || !audioUrl) return res.status(400).json({ message: "Song title and audio URL are required" });
  const result = await pool.query(`INSERT INTO music_songs (user_id, title, artist, duration_seconds, audio_url) VALUES ($1, $2, $3, $4, $5) RETURNING id, title, artist, duration_seconds AS "durationSeconds", audio_url AS "audioUrl", is_favorite AS "isFavorite"`, [req.appUserId, title, artist, durationSeconds, audioUrl]);
  res.status(201).json(result.rows[0]);
  return;
});

router.patch("/music/:id", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const result = await pool.query(`UPDATE music_songs SET is_favorite = $1 WHERE id = $2::integer AND (user_id IS NULL OR user_id = $3) RETURNING id, title, artist, duration_seconds AS "durationSeconds", audio_url AS "audioUrl", is_favorite AS "isFavorite"`, [Boolean(req.body.isFavorite), req.params.id, req.appUserId]);
  if (!result.rowCount) return res.status(404).json({ message: "Song not found" });
  res.json(result.rows[0]);
  return;
});

router.delete("/music/:id", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const result = await pool.query(`DELETE FROM music_songs WHERE id = $1::integer AND user_id = $2`, [req.params.id, req.appUserId]);
  if (!result.rowCount) return res.status(404).json({ message: "Song not found" });
  res.status(204).end();
  return;
});

router.post("/wellness-completions", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const result = await pool.query(`INSERT INTO wellness_completions (user_id, activity_id, feedback_mood) VALUES ($1, $2::integer, $3) RETURNING id, activity_id AS "activityId", feedback_mood AS "feedbackMood", created_at AS "createdAt"`, [req.appUserId, req.body.activityId, req.body.feedbackMood || null]);
  await recordActivity(req.appUserId, 10, 0, 0, 1);
  res.status(201).json(result.rows[0]);
});

router.post("/scenario-completions", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const scenarioId = Number(req.body.scenarioId);
  if (!scenarioId || isNaN(scenarioId)) {
    return res.status(400).json({ message: "Invalid scenarioId" });
  }
  const scenario = await pool.query(`SELECT feedback_by_choice AS "feedbackByChoice", xp_reward AS "xpReward" FROM scenarios WHERE id = $1`, [scenarioId]);
  if (!scenario.rowCount) return res.status(404).json({ message: "Scenario not found" });

  const fbMap = scenario.rows[0].feedbackByChoice || {};
  const choiceText = String(req.body.choice || "").trim();
  let feedback = fbMap[choiceText];
  if (!feedback) {
    const lowerChoice = choiceText.toLowerCase();
    for (const [k, v] of Object.entries(fbMap)) {
      if (k.trim().toLowerCase() === lowerChoice) {
        feedback = String(v);
        break;
      }
    }
  }
  if (!feedback) {
    feedback = "You noticed the pressure and made an intentional choice to protect your focus.";
  }

  const xp = Number(scenario.rows[0].xpReward || 15);
  const result = await pool.query(
    `INSERT INTO scenario_completions (user_id, scenario_id, choice, feedback, xp_earned)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, choice, feedback, xp_earned AS "xpEarned"`,
    [req.appUserId, scenarioId, choiceText, feedback, xp]
  );
  await recordActivity(req.appUserId, xp, 0, 0, 0, 1);
  res.status(201).json(result.rows[0]);
  return;
});

async function getOrGenerateDynamicScenario(userId: number, forceNew: boolean = false) {
  if (!forceNew) {
    // 1. Pick an uncompleted scenario from DB
    const uncompleted = await pool.query(
      `SELECT id, title, situation, choices, xp_reward AS "xpReward"
       FROM scenarios
       WHERE active = true AND id NOT IN (
         SELECT scenario_id FROM scenario_completions WHERE user_id = $1
       )
       ORDER BY RANDOM() LIMIT 1`,
      [userId]
    );
    if (uncompleted.rows.length > 0) {
      return uncompleted.rows[0];
    }
  }

  // 2. AI or dynamic procedural generation
  const apiKey = process.env.OPENAI_API_KEY || process.env.OPEN_API_KEY;
  if (apiKey) {
    try {
      const userContext = await pool.query(
        `SELECT u.preferred_name,
                (SELECT mood FROM check_ins WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1) AS mood,
                (SELECT subject FROM exams WHERE user_id = $1 ORDER BY exam_at NULLS LAST LIMIT 1) AS subject
         FROM users u WHERE u.id = $1`,
        [userId]
      );
      const studentName = userContext.rows[0]?.preferred_name || "student";
      const mood = userContext.rows[0]?.mood || "anxious";
      const subject = userContext.rows[0]?.subject || "Academics";

      const prompt = `You are an expert cognitive behavioral psychologist and exam performance coach.
Generate a brand-new, highly realistic, relatable micro-decision pressure practice scenario for a student named ${studentName} who feels ${mood} and studies ${subject}.
The scenario must present an acute real-world student dilemma (e.g. exam hall blank, procrastination loop, peer comparison, viva anxiety, memory freeze, test panic).
Output ONLY valid JSON matching this schema:
{
  "title": "Short descriptive title (3-6 words)",
  "situation": "Realistic 1-2 sentence description of the dilemma or pressure point",
  "choices": [
    "Constructive, self-regulated cognitive response",
    "Avoidant or emotional impulse response",
    "Compensatory overdrive or panic response"
  ],
  "feedback": {
    "Constructive, self-regulated cognitive response": "Insightful cognitive science explanation of why this choice calms the nervous system and builds mastery",
    "Avoidant or emotional impulse response": "Compassionate explanation of why avoidance prolongs anxiety and what helps instead",
    "Compensatory overdrive or panic response": "Explanation of why panic or overdrive drains cognitive stamina"
  },
  "xp": 20
}`;

      const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.85,
          response_format: { type: "json_object" },
          messages: [{ role: "system", content: prompt }]
        })
      });

      if (aiRes.ok) {
        const payload = await aiRes.json() as { choices?: Array<{ message?: { content?: string } }> };
        const rawJson = payload.choices?.[0]?.message?.content?.trim() || "";
        if (rawJson) {
          const parsed = JSON.parse(rawJson);
          if (parsed.title && parsed.situation && Array.isArray(parsed.choices) && parsed.feedback) {
            const inserted = await pool.query(
              `INSERT INTO scenarios (title, situation, choices, feedback_by_choice, xp_reward)
               VALUES ($1, $2, $3::jsonb, $4::jsonb, $5)
               RETURNING id, title, situation, choices, xp_reward AS "xpReward"`,
              [parsed.title, parsed.situation, JSON.stringify(parsed.choices), JSON.stringify(parsed.feedback), parsed.xp || 20]
            );
            return inserted.rows[0];
          }
        }
      }
    } catch (err) {
      console.warn("[Dynamic Scenario AI Generation Error]", err);
    }
  }

  // 3. Fallback: Procedural generator pool
  const proceduralTemplates = [
    {
      title: "Sudden formula memory blank during timed test",
      situation: "You are halfway through a timed exam section and need a core derivation formula, but your mind has drawn a total blank.",
      choices: ["Write down the units and work backwards from what you know", "Stare at the clock in growing terror", "Cross out the entire question and surrender the marks"],
      feedback: {
        "Write down the units and work backwards from what you know": "Dimensional analysis and working backwards activates associational memory pathways, bypassing the mental block.",
        "Stare at the clock in growing terror": "Watching the timer triggers amygdala hijack, consuming working memory capacity.",
        "Cross out the entire question and surrender the marks": "Giving up prematurely prevents partial marking that often decides grade boundaries."
      },
      xp: 15
    },
    {
      title: "Exam room neighbor aggressively scribbling",
      situation: "The student sitting directly next to you is violently turning pages and asking for extra sheets 20 minutes in.",
      choices: ["Adjust your posture, look strictly at your own page, and remind yourself: 'Their pace is not my test'", "Rush through your answers to match their speed", "Assume they know 10x more than you and panic"],
      feedback: {
        "Adjust your posture, look strictly at your own page, and remind yourself: 'Their pace is not my test'": "Tunnel vision on your own exam protocol prevents sensory contagion and careless errors.",
        "Rush through your answers to match their speed": "Rushing causes misread question prompts and unforced calculation errors.",
        "Assume they know 10x more than you and panic": "Volume of writing rarely correlates with scoring accuracy. Focus on precision."
      },
      xp: 20
    },
    {
      title: "Unexpected low score on a surprise quiz",
      situation: "Your professor unexpectedly returns graded quizzes and your score is in the bottom 25% of the class.",
      choices: ["Book 10 minutes in office hours to ask: 'What is the top conceptual mistake in my method?'", "Throw the quiz into the trash and complain about the grading", "Decide this professor hates you and skip the next 3 lectures"],
      feedback: {
        "Book 10 minutes in office hours to ask: 'What is the top conceptual mistake in my method?'": "Surgical feedback seeking builds a growth mindset and signals academic seriousness to the faculty.",
        "Throw the quiz into the trash and complain about the grading": "Discarding error feedback guarantees the same errors will appear on the final exam.",
        "Decide this professor hates you and skip the next 3 lectures": "Avoidant absenteeism turns a minor quiz setback into course failure."
      },
      xp: 20
    },
    {
      title: "Intrusive imposter syndrome during a revision call",
      situation: "During a peer review session, other students are casually throwing around advanced acronyms you have never heard before.",
      choices: ["Ask: 'Could someone break down that acronym simply?' or note it down to look up later", "Silently nod along in shame while understanding nothing", "Abruptly disconnect from the call and spiral"],
      feedback: {
        "Ask: 'Could someone break down that acronym simply?' or note it down to look up later": "Vocal curiosity removes the shame of not knowing. Often multiple silent peers will thank you for asking.",
        "Silently nod along in shame while understanding nothing": "Feigned comprehension leaves critical knowledge gaps unaddressed.",
        "Abruptly disconnect from the call and spiral": "Social isolation turns standard learning curves into existential crises."
      },
      xp: 15
    },
    {
      title: "Late evening fatigue vs remaining syllabus",
      situation: "It is 10:30 PM. You have two dense topics left. Your eyes burn and your concentration is slipping.",
      choices: ["Do a 15-minute high-yield skim, sleep a full 7 hours, and review with morning clarity", "Drink a double espresso and try to power through until 3 AM", "Stay awake scrolling on bed out of stress"],
      feedback: {
        "Do a 15-minute high-yield skim, sleep a full 7 hours, and review with morning clarity": "Sleep spindles synthesize and consolidate memory traces. A rested brain executes 30% faster in exams.",
        "Drink a double espresso and try to power through until 3 AM": "Caffeine crashes disrupt sleep architecture, causing severe memory deficits tomorrow.",
        "Stay awake scrolling on bed out of stress": "Bed procrastination creates insomnia loops without advancing your preparation."
      },
      xp: 20
    }
  ];

  // Random fallback from template pool
  const chosen = proceduralTemplates[Math.floor(Math.random() * proceduralTemplates.length)];
  const inserted = await pool.query(
    `INSERT INTO scenarios (title, situation, choices, feedback_by_choice, xp_reward)
     VALUES ($1, $2, $3::jsonb, $4::jsonb, $5)
     ON CONFLICT (title) DO UPDATE SET title = EXCLUDED.title
     RETURNING id, title, situation, choices, xp_reward AS "xpReward"`,
    [chosen.title, chosen.situation, JSON.stringify(chosen.choices), JSON.stringify(chosen.feedback), chosen.xp]
  );
  return inserted.rows[0];
}

router.get("/scenarios/dynamic", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const forceNew = req.query.force === "true";
  const scenario = await getOrGenerateDynamicScenario(req.appUserId!, forceNew);
  res.json(scenario);
});

router.post("/scenarios/dynamic", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const scenario = await getOrGenerateDynamicScenario(req.appUserId!, true);
  res.json(scenario);
});

router.get("/scenarios/set", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const result = await pool.query(
    `SELECT id, title, situation, choices, xp_reward AS "xpReward"
     FROM scenarios
     WHERE active = true
     ORDER BY (CASE WHEN id IN (SELECT scenario_id FROM scenario_completions WHERE user_id = $1) THEN 1 ELSE 0 END), RANDOM()
     LIMIT 5`,
    [req.appUserId]
  );
  res.json(result.rows);
});

router.get("/conversations", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const conv = await pool.query(`SELECT id FROM ai_conversations WHERE user_id = $1 ORDER BY updated_at DESC LIMIT 1`, [req.appUserId]);
  if (!conv.rowCount) {
    res.json({ id: null, messages: [] });
    return;
  }
  const convId = conv.rows[0].id;
  const messages = await pool.query(`SELECT role, content FROM session_messages WHERE conversation_id = $1 ORDER BY created_at ASC`, [convId]);
  res.json({ id: convId, messages: messages.rows });
});

export interface XAIResponse {
  reply: string;
  emotion: string;
  strategy: string;
  explanation: string;
  suggestedAction?: {
    label: string;
    actionType: 'box-breathing' | 'movement' | 'games' | 'music' | 'study' | 'peer' | 'exam-mode' | 'check-in' | 'wellness';
    link: string;
  };
}

function generateEmpatheticResponse(
  text: string,
  context: { name: string; mood: string; tasks: string[]; exam: any; memories: Array<{ key: string; value: string }> },
  history: Array<{ role: string; content: string }> = []
): XAIResponse {
  const lower = text.toLowerCase().trim();
  const name = context.name || "friend";
  const turnCount = history.length;

  // 1. Projects, Assignments, Deadlines, & Fear of Not Completing
  if (/\b(project|assignment|deadline|due|submit|submission|wont be able|won't be able|wont able|won't able|cannot complete|can't complete|wont finish|won't finish|running out of time|too late to finish|not going to make it|fail this project|not able to complete)\b/.test(lower)) {
    return {
      reply: `Oh, ${name}, I can really feel that sinking dread in your chest right now. That moment when a deadline is staring you down and you look at what's left, and your brain just whispers: "There's no way I can finish this"—it is utterly terrifying, and it makes you want to either freeze in place or just completely give up.\n\nFirst, take a slow, deep breath and unclench your jaw. I want to tell you something clearly: you are not stupid, you are not lazy, and hitting this wall does not make you a failure. Almost every single ambitious student and creator hits this exact breaking point where the remaining scope feels like an unclimbable mountain compared to the hours left on the clock. What is happening biologically is that high panic floods your prefrontal cortex, triggering "catastrophic forecasting"—your mind magnifies all the missing pieces and temporarily blinds you to what you can realistically salvage right now.\n\nHere is what we are going to do: right now, we are officially letting go of perfectionism. An imperfect, 70% completed project that gets handed in is infinitely better than a blank submission. We are going to triage. If you had to strip this project down to its absolute bare-minimum core requirements just to get it submitted and earn credit, what are the one or two most critical components?\n\nTell me what the project is about and what specific part is keeping you stuck right now. Let's look at it together, piece by piece. You don't have to carry this panic alone.`,
      emotion: "Acute Deadline Dread & Catastrophic Anticipation",
      strategy: "Emergency Cognitive Triage & Perfectionism De-escalation",
      explanation: "Acute deadline proximity triggers a surge of cortisol and noradrenaline from the adrenal medulla, shifting neural governance from the reflective dorsolateral prefrontal cortex to the reactive limbic system. This produces 'tunnel-vision pessimism' and executive paralysis. Emergency cognitive triage lowers the dopamine activation threshold, shifting the objective from unattainable perfection to functional completion, rapidly restoring self-efficacy and working memory capacity.",
      suggestedAction: { label: "⏱️ Launch 15m Focus Sprint", actionType: "study", link: "/study" },
    };
  }

  // 2. Heartbreak, Breakup, Romantic Pain, Unrequited Love, Relationship Conflict
  if (/\b(breakup|broke up|broken heart|heartbroken|ex|dumped|crush|unrequited|cheated|cheating|dating|relationship|fell out of love|doesnt love me|doesn't love me|rejected me)\b/.test(lower)) {
    return {
      reply: `Heartbreak is one of the heaviest, most physically exhausting pains a human being can carry, ${name}. When an emotional bond fractures, your entire body feels it—like a hollow ache in your chest, a pit in your stomach, and a constant lump in your throat. It is completely natural to feel shattered, disoriented, or to replay memories in your head searching for answers.\n\nPlease be deeply tender with yourself today. You don't have to 'get over it' right now, and you don't have to pretend you are strong for anyone. Grief from a broken bond is real grief. Your nervous system is recalibrating after losing someone who felt like a safe home. It takes time, patience, and warmth to heal those neural attachment pathways.\n\nI am right here with you in this space. If you want to talk about how it happened, vent your hurt, or just sit in quiet comfort with soft music, I'm listening with an open heart. What part of it is hurting the most today?`,
      emotion: "Grief of Romantic Loss & Attachment Disruption",
      strategy: "Attachment Neuro-Stabilization & Somatic Grief Processing",
      explanation: "Functional MRI studies demonstrate that romantic rejection and heartbreak activate the dorsal anterior cingulate cortex (dACC) and anterior insula—the identical neural pain matrix that registers physical trauma. Concurrently, a precipitous drop in oxytocin and dopamine mimics acute biological withdrawal. Mindful self-compassion and gentle auditory soothing downregulate autonomic fight-or-flight overdrive without premature emotional suppression.",
      suggestedAction: { label: "🎧 Calming Ambient Soundscape", actionType: "music", link: "/music" },
    };
  }

  // 3. Family Pressure, Parental Expectations, Disappointment, Guilt
  if (/\b(parents|mom|dad|mother|father|family|disappointment|disappointing|let them down|expectations|comparing me|yelled at me|argued with parents|family pressure|strict)\b/.test(lower)) {
    return {
      reply: `Carrying the weight of family expectations is an exhausting, silent burden, ${name}. When the people who raised you project their anxieties, comparisons, or harsh standards onto your shoulders, it can make you feel like your worth as a human being depends entirely on whether you satisfy them.\n\nI want you to pause for a second and take a full, deep breath. Listen to me: you are a complete, worthy human being right now, separate from anyone else's expectations. Your life, your pace, and your mental health belong to you—not to a report card, a career checklist, or a parent's idea of success. When parents criticize or pressure you, it is almost always a reflection of their own unresolved fears about the future, not an objective truth about your capabilities.\n\nIt is okay to feel hurt, frustrated, or misunderstood. You don't have to carry their anxiety on top of your own. How is your body feeling right now after that pressure? Tell me what happened.`,
      emotion: "Familial Pressure & Conditional Worth Burden",
      strategy: "Bowen Family Systems Differentiation & Internal Worth Decoupling",
      explanation: "Family systems theory and developmental neuroscience show that parental criticism triggers the limbic system's attachment-threat alarm, conflating relational safety with absolute compliance. Psychological differentiation decouples external evaluation from intrinsic identity, reducing chronic cortisol flooding and preserving the prefrontal cortex's autonomous decision-making capacity.",
      suggestedAction: { label: "🧘 Grounding Box Breathing", actionType: "box-breathing", link: "/wellness" },
    };
  }

  // 4. Loneliness, Classroom Social Exclusion, Nobody Cares, Feeling Invisible
  if (/\b(lonely|alone|nobody cares|no one cares|no friends|make friends|invisible|ignored|left out|isolated|nobody talks|no one talks|talks to me|in class|in school|in college|sit alone|sitting alone|lunch alone|no one speaks|silent in class|feel left out in class|classmate|classmates|empty room|disconnected|alien)\b/.test(lower)) {
    return {
      reply: `Sitting in a classroom where nobody talks to you is one of the most isolating, painfully awkward experiences, ${name}. You are physically surrounded by dozens of people, but you feel completely invisible—scrolling through your phone during breaks just to look occupied, staring down at your notebook, and wondering why it seems so effortless for everyone else to have a group.\n\nHere is something crucial that psychological research confirms: when classmates don't talk to you, 95% of the time it is NOT because they dislike you or think you are strange. Most students are deeply self-conscious, terrified of being awkward, or just glued to their screens waiting for someone else to make the first move. They misread your quietness as wanting to be left alone, just like you might misread their chatter as being an exclusive clique.\n\nYou don't have to become the loudest person in the room to break that barrier. It starts with tiny, low-stakes micro-interactions: asking the person sitting next to you 'Hey, did you catch what the professor just wrote?', asking to borrow a pen, or just offering a nod when you sit down. Tell me, what is your classroom setup like? Do you sit near anyone regularly?`,
      emotion: "Classroom Social Exclusion & Relational Alienation",
      strategy: "Low-Stakes Social Micro-Engagement & Attentional De-biasing",
      explanation: "Social pain from classroom exclusion activates the dorsal anterior cingulate cortex (dACC), creating a heightened attentional bias toward perceived rejection cues. Evolutionary social psychology demonstrates that initiating micro-reciprocity (e.g., asking for brief factual clarity) triggers the reciprocal altruism circuit, reducing perceived interpersonal threat without requiring high-vulnerability disclosure.",
      suggestedAction: { label: "👥 Join a Quiet Peer Squad", actionType: "peer", link: "/peer" },
    };
  }

  // 5. Existential Dread, Emptiness, Lack of Purpose, "What is the point?"
  if (/\b(what's the point|whats the point|no purpose|empty|numb|meaningless|lost in life|why try|existential|dont care anymore|don't care anymore|hollow|robot)\b/.test(lower)) {
    return {
      reply: `It takes tremendous honesty to admit when you feel completely hollow inside, ${name}. When you wake up and think: "What is the point of all this running around?", that emptiness is not a defect in your soul. It is usually your nervous system's way of hitting the emergency circuit breaker when you have been running on empty for far too long.\n\nWhen we are burnt out, our brain slips into a protective shutdown where it temporarily mutes joy, ambition, and motivation just to keep you alive. You don't need to invent a massive life purpose or figure out the next ten years right now. Meaning in life doesn't come from grand philosophies; it returns through tiny sensory moments: a warm cup of tea, stepping outside to feel the cool air on your face, listening to an honest song, or just taking a guilt-free rest.\n\nYou are allowed to just exist today without achieving anything. What does that emptiness feel like in your body right now? I'm right here with you.`,
      emotion: "Existential Fatigue & Emotional Numbness (Dorsal Vagal Shutdown)",
      strategy: "Franklian Logotherapy & Somatic Sensory Grounding",
      explanation: "Prolonged high-demand stress can push the autonomic nervous system past sympathetic fight-or-flight into a dorsal vagal hypo-arousal state (Stephen Porges' Polyvagal Theory), perceived subjectively as numbness, apathy, or existential despair. Somatic grounding in immediate tactile and sensory stimuli reactivates the ventral vagal complex, restoring emotional vitality without requiring immediate cognitive resolution.",
      suggestedAction: { label: "🎮 Play Zen Pebble Balance", actionType: "games", link: "/games" },
    };
  }

  // 6. Self-Doubt, Feeling Ugly, Worthless, Incompetent, Self-Hatred
  if (/\b(hate myself|ugly|worthless|useless|loser|failure|failing at life|dumb|stupid|hate my body|hate my face|not good enough|inadequate|cant do anything right)\b/.test(lower)) {
    return {
      reply: `I can hear how harshly and relentlessly your inner critic is attacking you right now, ${name}. When our mind turns that critical spotlight inward, every thought feels like an indisputable truth: that we are falling short, that we aren't attractive, that we are failing everyone.\n\nBut I want you to hear this clearly: that cruel voice inside your head is not wisdom. It is an ancient, dysregulated threat reflex that mistakenly believes if it beats you up first, it can protect you from outside failure. But you cannot shame yourself into becoming a person you love. You deserve kindness, especially from yourself when things are difficult.\n\nIf someone you loved came to you crying with these exact same fears, you would never tell them they are useless or ugly. You would hold them with compassion. You deserve that exact same grace today. What sparked these feelings so strongly right now?`,
      emotion: "Intense Shame & Hostile Self-Critical Spiral",
      strategy: "Compassion-Focused Threat De-escalation (Gilbert Model)",
      explanation: "Self-criticism activates the brain's internal threat-protection system, triggering the hypothalamic-pituitary-adrenal (HPA) axis to release cortisol against oneself. Compassion-Focused Therapy demonstrates that consciously directing warm, affiliative validation to oneself stimulates oxytocin and endorphin release, silencing the amygdala's alarm and promoting neuroplastic emotional recovery.",
      suggestedAction: { label: "🧘 Compassionate Body Scan", actionType: "movement", link: "/wellness" },
    };
  }

  // 7. Anger, Betrayal, Resentment, Feeling Unfairly Treated
  if (/\b(angry|mad|furious|pissed|unfair|betrayed|backstabbed|screaming|rage|hate them|disrespected|irritated|annoyed|punched)\b/.test(lower)) {
    return {
      reply: `Your anger makes complete sense, ${name}. Anger is not an evil or broken emotion—it is your internal boundary guardian roaring to life because something unjust, disrespectful, or unfair took place. You have every right to feel furious.\n\nThe only problem with anger is when we swallow it down and let it poison our own peace, or when it boils over and causes us to spiral. You don't have to play nice or pretend everything is okay. Right now, your body is packed with adrenaline. Stand up, unclench your jaw, roll your shoulders back, and let yourself breathe through that heat.\n\nI want to hear everything that happened. Who crossed the line, or what took place that was so unfair? Let it all out—I am listening without judgment.`,
      emotion: "Righteous Anger & Sympathetic Hyper-Arousal",
      strategy: "Somatic Discharge & Cognitive Boundary Clarification",
      explanation: "Anger floods the body with noradrenaline and adrenaline, raising heart rate and narrowing cognitive visual fields into defensive postures. Suppressing anger elevates blood pressure and allostatic load; safely discharging the somatic energy through motor movement and verbal expression allows the ventromedial prefrontal cortex to regain emotional equilibrium.",
      suggestedAction: { label: "🧘 Movement Release & Stretch", actionType: "movement", link: "/wellness" },
    };
  }

  // 8. Grief, Loss of a Loved One or Pet, Deep Mourning
  if (/\b(grief|passed away|died|miss them|lost someone|crying all day|tears|mourning|never see them|passed on|lost my dog|lost my cat|lost my pet)\b/.test(lower)) {
    return {
      reply: `I am holding such gentle, tender space for you right now, ${name}. Loss cuts deeper than almost anything else in the human experience. When someone precious is gone, the world keeps spinning as if nothing happened, while your internal universe has been turned upside down.\n\nPlease know that grief does not have a timeline or a right way to look. Some days you might cry until your ribs ache, and other days you might feel strangely numb. All of it is valid. Grief is simply all the unexpressed love you have, gathering in your chest with nowhere to go. You don't have to be brave, productive, or strong today.\n\nIf you want to share a story about them, tell me what made them special to you. Or if you just need someone to sit in quiet solidarity while you cry, I am right here with you.`,
      emotion: "Acute Grief & Bereavement Pain",
      strategy: "Dual-Process Model of Bereavement (Stroebe & Schut)",
      explanation: "Neuroimaging of acute bereavement reveals simultaneous activation in the pain matrix (anterior insula) and reward/yearning pathways (nucleus accumbens). Stroebe & Schut's Dual-Process Model underscores the necessity of healthy oscillation between loss-orientation (honoring the tears and yearning) and restoration-orientation (small moments of stillness) to facilitate neural synaptic consolidation.",
      suggestedAction: { label: "🎧 Soft Lofi Soundscape", actionType: "music", link: "/music" },
    };
  }

  // 9. Panic, Acute Anxiety, Shaking, Difficulty Breathing
  if (/\b(anxious|anxiety|panic|freak|scared|crying|overwhelmed|stressed|pressure|shaking|heart racing|cant breathe|can't breathe|help me|so scared|freaking out)\b/.test(lower)) {
    return {
      reply: `Take a slow, gentle breath with me right now, ${name}. Put both feet flat on the floor and place one hand over your heart. Feel the warmth of your hand against your chest. Your nervous system has sounded an emergency siren, but you are physically safe right here in this room with me.\n\nWe don't have to solve anything, fix any problems, or think about tomorrow right now. Let's do a physiological reset together: take two quick inhales in through your nose (one deep, then a top-off inhale), and then let out a long, slow sigh through your mouth. Let your shoulders drop as that air leaves your lungs.\n\nYour heart rate will follow that breath down within 90 seconds. Stay right here with me. You are going to be okay. What is one object you can see in the room around you right now?`,
      emotion: "Acute Sympathetic Panic & Hyper-Vigilance",
      strategy: "Physiological Sigh & Vagus Nerve Downregulation",
      explanation: "Acute panic triggers intense amygdala firing, reducing oxygenated blood flow to the prefrontal cortex by up to 30%. The 'Physiological Sigh' (two quick nasal inhalations followed by a prolonged oral exhalation) activates pulmonary stretch receptors, which signal the sinoatrial node via the parasympathetic vagus nerve to rapidly decelerate heart rate within 90 seconds.",
      suggestedAction: { label: "🧘 3-Min Box Breathing Reset", actionType: "box-breathing", link: "/wellness" },
    };
  }

  // 10. Exhaustion, Sleep Deprivation, Burnout
  if (/\b(tired|exhaust|sleep|sleepy|drained|burnout|burnt out|headache|weak|faint|give up|no energy|cant think|brain fog)\b/.test(lower)) {
    return {
      reply: `Your brain and body are sending you an unmistakable signal right now, ${name}: you have reached the absolute edge of your fuel tank. Continuing to push through deep exhaustion isn't discipline—it is like driving a car with the oil light flashing red.\n\nIn our achievement-obsessed culture, we are taught that rest is something you have to earn after working yourself to the bone. But rest is not a reward; it is a biological requirement. When you are asleep or deeply resting, your brain is actively cleaning out metabolic waste, consolidating memories, and restoring your emotional resilience.\n\nGive yourself unconditional permission to stop. Put your phone on silent, pull up a blanket, or close your eyes with some soothing ambient audio. You have survived a lot, and you have done enough for today. How long has this exhaustion been building up?`,
      emotion: "Depleted Cognitive Bandwidth & Neural Exhaustion",
      strategy: "Adenosine Clearance & Synaptic Homeostasis",
      explanation: "During wakefulness, adenosine accumulates in the basal forebrain and binds to inhibitory receptors, causing cognitive fatigue and synaptic slowing. Tononi & Cirelli's Synaptic Homeostasis Hypothesis shows that restorative non-sleep deep rest (NSDR) or sleep resets synaptic strength, allowing the glymphatic system to clear metabolic neuro-waste.",
      suggestedAction: { label: "🎧 Deep Rest Focus Music", actionType: "music", link: "/music" },
    };
  }

  // 11. Philosophical Curiosity / Scientific Questions / "What is X?"
  if (/\b(what is|how does|why do people|why do i feel|explain|tell me about|meaning of|science of|curious|how works)\b/.test(lower)) {
    return {
      reply: `That is a genuinely fascinating and deep question, ${name}. The human mind is an incredible, complex landscape where biology, evolutionary history, and personal meaning all intersect.\n\nWhen we examine "${text.slice(0, 70)}" from the standpoint of human psychology and neuroscience, it reveals how much of our experience is shaped by our ancient quest for connection, safety, and understanding. Exploring these concepts isn't just an intellectual exercise—it often gives us the vocabulary to understand the quiet struggles and longings we carry every single day.\n\nWhat made this question cross your mind today? Is it something you've been observing in your own life or in the people around you? I'd love to explore it deeper with you.`,
      emotion: "Epistemic Curiosity & Reflective Inquiry",
      strategy: "Affective Neuroscience & Conceptual Re-Appraisal",
      explanation: "Epistemic curiosity engages the mesolimbic dopaminergic pathway, transforming anxiety-producing cognitive ambiguity into structured intellectual exploration. Conceptual re-appraisal in the dorsolateral prefrontal cortex facilitates emotional integration, lowering baseline limbic stress.",
      suggestedAction: { label: "🧠 Explore Pressure Scenarios", actionType: "games", link: "/scenarios" },
    };
  }

  // 12. Success, Relief, Joy, Pride
  if (/\b(finished|done|completed|passed|yay|good|better|happy|relaxed|great|proud|awesome|solved|celebrate)\b/.test(lower)) {
    return {
      reply: `Yes! I am smiling so big reading this, ${name}! 🎉 Take a full, deliberate moment right now to really soak that in. Notice the lightness in your chest, the way your breath moves easily, and the satisfaction of knowing you pushed through the friction.\n\nToo often, we rush straight from one finish line to the next hurdle without pausing to celebrate ourselves. But celebrating your wins—no matter how small they might seem to anyone else—is how you teach your brain that your efforts matter and that you can trust yourself. You earned this feeling.\n\nWhat was the hardest part that you had to overcome to get here? Acknowledge it, because you conquered it!`,
      emotion: "Accomplishment & Positive Neuro-Reinforcement",
      strategy: "Dopaminergic Habit Consolidation",
      explanation: "Consciously celebrating small completions releases dopamine within the nucleus accumbens, reinforcing the neural pathways associated with self-efficacy and resilience. This physiological reward tagging makes future focus sessions easier to initiate.",
      suggestedAction: { label: "🏆 View XP & Achievements", actionType: "check-in", link: "/progress" },
    };
  }

  // 13. Friendly Greetings & Casual Check-ins
  if (/\b(hi|hello|hey|yo|howdy|sup|good morning|good evening|good afternoon|how are you|who are you)\b/.test(lower)) {
    return {
      reply: `Hey ${name}! It is genuinely wonderful to see you today. I hope you're taking care of yourself.\n\nI want you to know that you can talk to me about absolutely anything on your mind—whether you're navigating personal feelings, dealing with relationships, feeling stressed about life, or if you just want a warm, safe conversation without any judgment or pressure.\n\nHow is your heart and energy feeling right this moment? What's on your mind?`,
      emotion: "Receptive, Attuned & Welcoming",
      strategy: "Social Safety Engagement & Readiness Assessment",
      explanation: "Non-demanding, attuned interpersonal greetings stimulate the vagal social engagement system (Porges), dampening baseline sympathetic threat response and creating a collaborative psychological sanctuary.",
      suggestedAction: { label: "🎯 Daily Wellness Check-in", actionType: "check-in", link: "/check-in" },
    };
  }

  // 14. Deeply Conversational, Human-like ChatGPT Fallback for ANY Input
  const conversationalParagraphs = [
    `I really hear you, ${name}. What you're experiencing right now is so deeply human, and it makes complete sense that you're feeling the weight of it.\n\nWhen we are trying to navigate everything going on in our lives, our thoughts can get loud, crowded, and exhausting to carry in silence. You don't have to filter yourself or pretend you have it all figured out when you're talking with me.\n\nTake your time and breathe. What is the part of this situation that has been weighing on your mind the most today? Tell me more about it—I'm right here with you.`,
    `Thank you for being so real with me, ${name}. It takes vulnerability to put feelings into words, especially when things feel complicated or overwhelming.\n\nWhatever is stirring inside you right now, please know that you are not broken for feeling this way. Life puts so many silent expectations on us, and sometimes having a calm, non-judgmental space to just untangle what is happening is the exact breather your nervous system needs.\n\nWhat would feel most comforting or helpful right now? We can break it down, brainstorm together, or just talk it through.`,
    `I'm listening with my full attention, ${name}. That quiet knot of feelings you're carrying deserves patience and care, not pressure.\n\nWhen things feel heavy or uncertain, our minds naturally search for grounding. You don't have to solve the whole puzzle today. We can just take it one gentle step at a time.\n\nHow has this been affecting your day, and what is the biggest thing sitting on your heart right now? Let's unpack it together.`,
  ];
  const chosenHumanReply = conversationalParagraphs[turnCount % conversationalParagraphs.length];

  return {
    reply: chosenHumanReply,
    emotion: "Empathetic Attunement & Reflective Co-Regulation",
    strategy: "Affect Labeling & Non-Judgmental Human Presence",
    explanation: "Translating ambiguous emotional tension into articulate dialogue (Affect Labeling, Lieberman et al.) downregulates amygdalar distress and activates the ventrolateral prefrontal cortex, enhancing emotional integration and restoring cognitive equilibrium.",
    suggestedAction: { label: "🧘 Mindful Breath Reset", actionType: "box-breathing", link: "/wellness" },
  };
}

router.post("/conversations/messages", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const text = String(req.body.content ?? "").trim();
  if (!text) return res.status(400).json({ message: "Message is required" });
  let conversationId = Number(req.body.conversationId || 0);
  if (conversationId) {
    const owned = await pool.query(`SELECT id FROM ai_conversations WHERE id = $1::integer AND user_id = $2`, [conversationId, req.appUserId]);
    if (!owned.rowCount) conversationId = 0;
  }
  if (!conversationId) {
    const conversation = await pool.query(`INSERT INTO ai_conversations (user_id) VALUES ($1) RETURNING id`, [req.appUserId]);
    conversationId = conversation.rows[0].id;
  }
  await pool.query(`INSERT INTO session_messages (conversation_id, role, content) VALUES ($1, 'user', $2)`, [conversationId, text]);
  const context = await pool.query(`SELECT u.preferred_name AS name, p.ai_personalization AS personalization, COALESCE((SELECT mood FROM check_ins WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1), 'unknown') AS mood, COALESCE((SELECT json_agg(title) FROM tasks WHERE user_id = $1 AND status = 'todo'), '[]') AS tasks, COALESCE((SELECT row_to_json(e) FROM exams e WHERE e.user_id = $1 ORDER BY e.exam_at NULLS LAST LIMIT 1), NULL) AS exam, COALESCE((SELECT json_agg(json_build_object('key', memory_key, 'value', memory_value)) FROM ai_memory WHERE user_id = $1 AND approved = true), '[]') AS memories FROM users u JOIN user_preferences p ON p.user_id = u.id WHERE u.id = $1`, [req.appUserId]);

  const history = await pool.query(`SELECT role, content FROM session_messages WHERE conversation_id = $1 ORDER BY created_at DESC LIMIT 10`, [conversationId]);
  const orderedHistory = (history.rows || []).reverse();

  let xaiResult: XAIResponse | null = null;

  const openaiKey = process.env.OPENAI_API_KEY || process.env.OPEN_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  if ((groqKey || openaiKey) && context.rows[0]?.personalization !== false) {
    try {
      const studentName = context.rows[0]?.name || "student";
      const studentMood = context.rows[0]?.mood || "neutral";
      const systemPrompt = `You are EmoAI, an emotionally intelligent, psychologically profound, and scientifically explainable AI companion for students and young adults.
You respond like a caring, articulate human mentor or counselor (ChatGPT style). Write rich, deeply empathetic, multi-paragraph replies. The user can discuss ANYTHING: personal feelings, loneliness, heartbreak, classroom struggles, family pressure, existential questions, daily life, curiosity, or academic stress.
IMPORTANT RULES:
1. NEVER force the conversation back onto exams or tasks if the user is sharing personal feelings or asking open-ended questions.
2. Provide authentic emotional validation without judgment.
3. For Explainable AI (XAI), provide scientifically grounded cognitive neuroscience and psychological mechanisms explaining how emotions work and why coping strategies help.
4. Never give repetitive generic boilerplate or repeat "Why EmoAI suggested this".
Output ONLY valid JSON matching this schema:
{
  "reply": "Warm, multi-paragraph emotionally attuned human response directly addressing what they shared",
  "emotion": "Nuanced emotional/psychological state",
  "strategy": "Evidence-based psychological / neurological strategy name",
  "explanation": "Scientific/neurological explanation of the cognitive mechanism (Explainable AI)",
  "suggestedAction": {
    "label": "Short comforting action label with emoji",
    "actionType": "box-breathing",
    "link": "/wellness"
  }
}`;

      const endpoint = groqKey ? "https://api.groq.com/openai/v1/chat/completions" : "https://api.openai.com/v1/chat/completions";
      const apiKeyToUse = groqKey || openaiKey;
      const modelToUse = groqKey ? "openai/gpt-oss-120b" : "gpt-4o-mini";

      const completion = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKeyToUse}`,
        },
        body: JSON.stringify({
          model: modelToUse,
          temperature: 0.7,
          response_format: { type: "json_object" },
          max_tokens: 1200,
          messages: [
            { role: "system", content: systemPrompt },
            ...orderedHistory.map((m: { role: string; content: string }) => ({
              role: m.role === "assistant" ? "assistant" : "user",
              content: m.content,
            })),
          ],
        }),
      });

      if (completion.ok) {
        const payload = await completion.json() as { choices?: Array<{ message?: { content?: string } }> };
        const rawJson = payload.choices?.[0]?.message?.content?.trim() || "";
        if (rawJson) {
          const parsed = JSON.parse(rawJson) as XAIResponse;
          if (parsed.reply && parsed.emotion && parsed.explanation) {
            xaiResult = parsed;
          }
        }
      } else {
        const errorText = await completion.text();
        console.warn(`[EmoAI LLM Error (${groqKey ? 'Groq' : 'OpenAI'})]`, errorText);
      }
    } catch (err) {
      console.warn("[EmoAI LLM Exception]", err);
    }
  }

  // 2. Advanced Multi-turn Dynamic Emotion & XAI Engine Fallback
  if (!xaiResult) {
    xaiResult = generateEmpatheticResponse(text, {
      name: context.rows[0]?.name || "",
      mood: context.rows[0]?.mood || "unknown",
      tasks: context.rows[0]?.tasks || [],
      exam: context.rows[0]?.exam || null,
      memories: context.rows[0]?.memories || [],
    }, orderedHistory);
  }

  await pool.query(`INSERT INTO session_messages (conversation_id, role, content) VALUES ($1, 'assistant', $2)`, [conversationId, xaiResult.reply]);
  await pool.query(`UPDATE ai_conversations SET updated_at = NOW() WHERE id = $1`, [conversationId]);

  res.status(201).json({
    id: conversationId,
    role: "assistant",
    content: xaiResult.reply,
    emotion: xaiResult.emotion,
    strategy: xaiResult.strategy,
    explanation: xaiResult.explanation,
    suggestedAction: xaiResult.suggestedAction,
  });
  return;
});

router.post("/memory", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  const key = String(req.body.key ?? "").trim().slice(0, 80);
  const value = String(req.body.value ?? "").trim().slice(0, 300);
  if (!key || !value) return res.status(400).json({ message: "Memory key and value are required" });
  const result = await pool.query(`INSERT INTO ai_memory (user_id, memory_key, memory_value, approved) VALUES ($1, $2, $3, $4) ON CONFLICT (user_id, memory_key) DO UPDATE SET memory_value = EXCLUDED.memory_value, approved = EXCLUDED.approved RETURNING id, memory_key AS "key", memory_value AS value, approved`, [req.appUserId, key, value, Boolean(req.body.approved)]);
  res.status(201).json(result.rows[0]);
  return;
});

router.delete("/memory/:id", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  await pool.query(`DELETE FROM ai_memory WHERE id = $1::integer AND user_id = $2`, [req.params.id, req.appUserId]);
  res.status(204).end();
});
router.delete("/memory", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  await pool.query(`DELETE FROM ai_memory WHERE user_id = $1`, [req.appUserId]);
  res.status(204).end();
});
router.delete("/conversations", async (req: AuthedRequest, res) => {
  if (!await user(req, res)) return;
  await pool.query(`DELETE FROM ai_conversations WHERE user_id = $1`, [req.appUserId]);
  res.status(204).end();
});

// ==========================================
// PEER COLLABORATION ENDPOINTS
// ==========================================

router.get("/peer/groups", async (req: AuthedRequest, res: Response) => {
  if (!await user(req, res)) return;
  const groups = await pool.query(`
    SELECT g.id, g.code, g.name, g.topic, g.target_minutes AS "targetMinutes", g.timer_state AS "timerState",
           g.timer_seconds_left AS "timerSecondsLeft", g.created_at AS "createdAt",
           (SELECT COUNT(*)::int FROM peer_members WHERE group_id = g.id) AS "memberCount",
           EXISTS(SELECT 1 FROM peer_members WHERE group_id = g.id AND user_id = $1) AS "isMember"
    FROM peer_groups g
    ORDER BY g.updated_at DESC
    LIMIT 20
  `, [req.appUserId]);
  res.json({ groups: groups.rows });
  return;
});

router.post("/peer/groups", async (req: AuthedRequest, res: Response) => {
  const currentUser = await user(req, res);
  if (!currentUser) return;
  const name = String(req.body.name || "Focus Study Squad").trim().slice(0, 100);
  const topic = String(req.body.topic || "Exam Prep & Deep Work").trim().slice(0, 100);
  const targetMinutes = Math.max(5, Math.min(120, Number(req.body.targetMinutes || 25)));
  const code = `PEER-${Math.floor(1000 + Math.random() * 9000)}`;

  const groupRes = await pool.query(`
    INSERT INTO peer_groups (code, name, topic, host_user_id, target_minutes, timer_seconds_left)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id, code, name, topic, target_minutes AS "targetMinutes", timer_state AS "timerState", timer_seconds_left AS "timerSecondsLeft", created_at AS "createdAt"
  `, [code, name, topic, req.appUserId, targetMinutes, targetMinutes * 60]);

  const group = groupRes.rows[0];

  // Add creator as host member
  await pool.query(`
    INSERT INTO peer_members (group_id, user_id, user_name, role, status, mood)
    VALUES ($1, $2, $3, 'host', 'focusing', 'Host & Organizer')
    ON CONFLICT (group_id, user_id) DO NOTHING
  `, [group.id, req.appUserId, currentUser.preferredName || "Host"]);

  // System welcome message
  await pool.query(`
    INSERT INTO peer_messages (group_id, user_id, user_name, content, kind)
    VALUES ($1, $2, 'System', $3, 'system')
  `, [group.id, req.appUserId, `${currentUser.preferredName || "Student"} created the study room! Share the link or code ${code} to invite peers.`]);

  res.status(201).json(group);
  return;
});

router.get("/peer/groups/:code", async (req: AuthedRequest, res: Response) => {
  if (!await user(req, res)) return;
  const code = String(req.params.code).toUpperCase().trim();
  const groupRes = await pool.query(`
    SELECT id, code, name, topic, host_user_id AS "hostUserId", target_minutes AS "targetMinutes",
           timer_state AS "timerState",
           timer_ends_at AS "timerEndsAt",
           CASE
             WHEN timer_state = 'running' AND timer_ends_at IS NOT NULL THEN
               GREATEST(0, EXTRACT(EPOCH FROM (timer_ends_at - NOW()))::integer)
             ELSE timer_seconds_left
           END AS "timerSecondsLeft",
           created_at AS "createdAt"
    FROM peer_groups WHERE code = $1
  `, [code]);
  if (!groupRes.rowCount) {
    res.status(404).json({ message: "Study group not found with this code" });
    return;
  }
  const group = groupRes.rows[0];

  const [members, messages, tasks] = await Promise.all([
    pool.query(`
      SELECT user_id AS "userId", user_name AS "userName", role, status, mood, last_active_at AS "lastActiveAt", joined_at AS "joinedAt"
      FROM peer_members WHERE group_id = $1 ORDER BY role = 'host' DESC, joined_at ASC
    `, [group.id]),
    pool.query(`
      SELECT id, user_id AS "userId", user_name AS "userName", content, kind, created_at AS "createdAt"
      FROM peer_messages WHERE group_id = $1 ORDER BY created_at ASC LIMIT 100
    `, [group.id]),
    pool.query(`
      SELECT id, user_id AS "userId", title, completed, created_at AS "createdAt"
      FROM peer_tasks WHERE group_id = $1 ORDER BY completed ASC, created_at DESC
    `, [group.id]),
  ]);

  res.json({
    group,
    members: members.rows,
    messages: messages.rows,
    tasks: tasks.rows,
  });
  return;
});

router.post("/peer/groups/:code/join", async (req: AuthedRequest, res: Response) => {
  const currentUser = await user(req, res);
  if (!currentUser) return;
  const code = String(req.params.code).toUpperCase().trim();
  const groupRes = await pool.query(`SELECT id, code, name FROM peer_groups WHERE code = $1`, [code]);
  if (!groupRes.rowCount) {
    res.status(404).json({ message: "Group not found" });
    return;
  }
  const group = groupRes.rows[0];
  const userName = currentUser.preferredName || "Peer";

  await pool.query(`
    INSERT INTO peer_members (group_id, user_id, user_name, role, status, mood)
    VALUES ($1, $2, $3, 'member', 'focusing', 'Ready to study')
    ON CONFLICT (group_id, user_id) DO UPDATE SET last_active_at = NOW()
  `, [group.id, req.appUserId, userName]);

  await pool.query(`
    INSERT INTO peer_messages (group_id, user_id, user_name, content, kind)
    VALUES ($1, $2, 'System', $3, 'system')
  `, [group.id, req.appUserId, `${userName} joined the study squad! 👋`]);

  res.json({ message: "Joined successfully", group });
  return;
});

router.post("/peer/groups/:code/messages", async (req: AuthedRequest, res: Response) => {
  const currentUser = await user(req, res);
  if (!currentUser) return;
  const code = String(req.params.code).toUpperCase().trim();
  const text = String(req.body.content || "").trim();
  const kind = String(req.body.kind || "chat");
  if (!text) return res.status(400).json({ message: "Message is required" });

  const groupRes = await pool.query(`SELECT id FROM peer_groups WHERE code = $1`, [code]);
  if (!groupRes.rowCount) return res.status(404).json({ message: "Group not found" });
  const groupId = groupRes.rows[0].id;
  const userName = currentUser.preferredName || "Peer";

  const msg = await pool.query(`
    INSERT INTO peer_messages (group_id, user_id, user_name, content, kind)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, user_id AS "userId", user_name AS "userName", content, kind, created_at AS "createdAt"
  `, [groupId, req.appUserId, userName, text, kind]);

  await pool.query(`UPDATE peer_groups SET updated_at = NOW() WHERE id = $1`, [groupId]);
  res.status(201).json(msg.rows[0]);
  return;
});

router.post("/peer/groups/:code/nudge", async (req: AuthedRequest, res: Response) => {
  const currentUser = await user(req, res);
  if (!currentUser) return;
  const code = String(req.params.code).toUpperCase().trim();
  const nudgeType = String(req.body.nudgeType || "highfive"); // 'highfive', 'water', 'breathe', 'focus'
  const groupRes = await pool.query(`SELECT id FROM peer_groups WHERE code = $1`, [code]);
  if (!groupRes.rowCount) return res.status(404).json({ message: "Group not found" });
  const groupId = groupRes.rows[0].id;
  const userName = currentUser.preferredName || "Peer";

  const nudgeTexts: Record<string, string> = {
    highfive: `${userName} sent everyone a High Five! 🙌 Keep pushing!`,
    water: `${userName} sent a quick Hydration reminder! 💧 Take a sip of water!`,
    breathe: `${userName} sent a Mindful Pause! 🧘 Take 3 deep breaths together!`,
    focus: `${userName} started deep focus mode! 🎯 Let's crush this session!`,
  };

  const text = nudgeTexts[nudgeType] || `${userName} cheered the group on! ✨`;

  const msg = await pool.query(`
    INSERT INTO peer_messages (group_id, user_id, user_name, content, kind)
    VALUES ($1, $2, 'Nudge', $3, 'nudge')
    RETURNING id, user_id AS "userId", user_name AS "userName", content, kind, created_at AS "createdAt"
  `, [groupId, req.appUserId, text]);

  res.status(201).json(msg.rows[0]);
  return;
});

router.post("/peer/groups/:code/timer", async (req: AuthedRequest, res: Response) => {
  if (!await user(req, res)) return;
  const code = String(req.params.code).toUpperCase().trim();
  const state = String(req.body.state || "running"); // 'running', 'paused', 'idle'
  const secondsLeft = Math.max(0, Number(req.body.secondsLeft || 1500));

  const timerEndsAt = state === "running" ? new Date(Date.now() + secondsLeft * 1000) : null;

  const result = await pool.query(`
    UPDATE peer_groups
    SET timer_state = $1,
        timer_seconds_left = $2,
        timer_started_at = CASE WHEN $1 = 'running' THEN NOW() ELSE NULL END,
        timer_ends_at = $3,
        updated_at = NOW()
    WHERE code = $4
    RETURNING id, code, timer_state AS "timerState", timer_seconds_left AS "timerSecondsLeft", timer_ends_at AS "timerEndsAt"
  `, [state, secondsLeft, timerEndsAt, code]);

  if (!result.rowCount) return res.status(404).json({ message: "Group not found" });
  res.json(result.rows[0]);
  return;
});

router.post("/peer/groups/:code/tasks", async (req: AuthedRequest, res: Response) => {
  if (!await user(req, res)) return;
  const code = String(req.params.code).toUpperCase().trim();
  const title = String(req.body.title || "").trim();
  if (!title) return res.status(400).json({ message: "Title required" });

  const groupRes = await pool.query(`SELECT id FROM peer_groups WHERE code = $1`, [code]);
  if (!groupRes.rowCount) return res.status(404).json({ message: "Group not found" });
  const groupId = groupRes.rows[0].id;

  const task = await pool.query(`
    INSERT INTO peer_tasks (group_id, user_id, title, completed)
    VALUES ($1, $2, $3, false)
    RETURNING id, user_id AS "userId", title, completed, created_at AS "createdAt"
  `, [groupId, req.appUserId, title]);

  res.status(201).json(task.rows[0]);
  return;
});

router.patch("/peer/groups/:code/tasks/:taskId", async (req: AuthedRequest, res: Response) => {
  if (!await user(req, res)) return;
  const taskId = Number(req.params.taskId);
  const completed = Boolean(req.body.completed);

  const updated = await pool.query(`
    UPDATE peer_tasks
    SET completed = $1
    WHERE id = $2
    RETURNING id, user_id AS "userId", title, completed
  `, [completed, taskId]);

  if (!updated.rowCount) return res.status(404).json({ message: "Task not found" });
  res.json(updated.rows[0]);
  return;
});

router.post("/peer/groups/:code/status", async (req: AuthedRequest, res: Response) => {
  if (!await user(req, res)) return;
  const code = String(req.params.code).toUpperCase().trim();
  const status = String(req.body.status || "focusing");
  const mood = String(req.body.mood || "Ready to study");

  const groupRes = await pool.query(`SELECT id FROM peer_groups WHERE code = $1`, [code]);
  if (!groupRes.rowCount) return res.status(404).json({ message: "Group not found" });
  const groupId = groupRes.rows[0].id;

  await pool.query(`
    UPDATE peer_members
    SET status = $1, mood = $2, last_active_at = NOW()
    WHERE group_id = $3 AND user_id = $4
  `, [status, mood, groupId, req.appUserId]);

  res.json({ success: true });
  return;
});

router.get("/notifications", async (req: AuthedRequest, res: Response) => {
  const currentUser = await user(req, res);
  if (!currentUser) return;
  const notifs = await pool.query(`
    SELECT m.id, m.group_id AS "groupId", g.code AS "groupCode", g.name AS "groupName",
           m.user_name AS "userName", m.content, m.kind, m.created_at AS "createdAt"
    FROM peer_messages m
    JOIN peer_groups g ON g.id = m.group_id
    JOIN peer_members pm ON pm.group_id = g.id
    WHERE pm.user_id = $1 AND (m.user_id IS NULL OR m.user_id != $1)
    ORDER BY m.created_at DESC
    LIMIT 30
  `, [req.appUserId]);

  res.json({ notifications: notifs.rows });
  return;
});

export default router;
