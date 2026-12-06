import { Router, type IRouter, type Response } from "express";
import { pool } from "@workspace/db";
import { seed } from "../db/seed";
import { type AuthedRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/bootstrap", async (req: AuthedRequest, res: Response) => {
  const current = req.currentUser;
  const id = req.appUserId;
  if (!current || !id) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  await seed();

  const [preferences, progress, tasks, exams, checkIns, memory, music, wellness, scenarios, achievements] =
    await Promise.all([
      pool.query(
        `SELECT study_duration AS "studyDuration", break_type AS "breakType", music_preference AS "musicPreference", ai_personalization AS "aiPersonalization", notifications, theme FROM user_preferences WHERE user_id = $1`,
        [id],
      ),
      pool.query(
        `SELECT total_xp AS "totalXp", current_streak AS "currentStreak", study_minutes AS "studyMinutes", tasks_completed AS "tasksCompleted", wellness_completed AS "wellnessCompleted", scenarios_completed AS "scenariosCompleted", last_active_date AS "lastActiveDate" FROM progress WHERE user_id = $1`,
        [id],
      ),
      pool.query(
        `SELECT id, title, description, due_at AS "dueAt", status, priority, created_at AS "createdAt" FROM tasks WHERE user_id = $1 ORDER BY status, due_at NULLS LAST, created_at DESC`,
        [id],
      ),
      pool.query(
        `SELECT e.id, e.subject, e.exam_at AS "examAt", e.difficulty, COALESCE(json_agg(json_build_object('id', t.id, 'name', t.name, 'detail', t.detail, 'priority', t.priority, 'completed', t.completed, 'difficulty', t.difficulty) ORDER BY t.priority DESC, t.id) FILTER (WHERE t.id IS NOT NULL), '[]') AS topics FROM exams e LEFT JOIN exam_topics t ON t.exam_id = e.id WHERE e.user_id = $1 GROUP BY e.id ORDER BY e.exam_at NULLS LAST`,
        [id],
      ),
      pool.query(
        `SELECT id, activity, mood, available_minutes AS "availableMinutes", created_at AS "createdAt" FROM check_ins WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10`,
        [id],
      ),
      pool.query(
        `SELECT id, memory_key AS "key", memory_value AS value, approved, created_at AS "createdAt" FROM ai_memory WHERE user_id = $1 ORDER BY created_at DESC`,
        [id],
      ),
      pool.query(
        `SELECT id, title, artist, duration_seconds AS "durationSeconds", audio_url AS "audioUrl", is_favorite AS "isFavorite" FROM music_songs WHERE user_id IS NULL OR user_id = $1 ORDER BY id`,
        [id],
      ),
      pool.query(
        `SELECT id, title, description, duration_minutes AS "durationMinutes", kind FROM wellness_activities WHERE active = true ORDER BY id`,
      ),
      pool.query(
        `SELECT id, title, situation, choices, xp_reward AS "xpReward" FROM scenarios WHERE active = true ORDER BY (CASE WHEN id IN (SELECT scenario_id FROM scenario_completions WHERE user_id = $1) THEN 1 ELSE 0 END), RANDOM() LIMIT 5`,
        [id],
      ),
      pool.query(
        `SELECT id, key, title, description, earned_at AS "earnedAt" FROM achievements WHERE user_id = $1 ORDER BY earned_at DESC`,
        [id],
      ),
    ]);

  res.json({
    user: current,
    preferences: preferences.rows[0],
    progress: progress.rows[0],
    tasks: tasks.rows,
    exams: exams.rows,
    checkIns: checkIns.rows,
    memory: memory.rows,
    music: music.rows,
    wellness: wellness.rows,
    scenarios: scenarios.rows,
    achievements: achievements.rows,
  });
});

router.patch("/profile", async (req: AuthedRequest, res: Response) => {
  const preferredName = String(req.body.preferredName ?? "").trim().slice(0, 80);
  const result = await pool.query(
    `UPDATE users SET preferred_name = $1, updated_at = NOW() WHERE id = $2 RETURNING id, clerk_id AS "clerkId", email, preferred_name AS "preferredName"`,
    [preferredName || null, req.appUserId],
  );
  res.json(result.rows[0]);
});

router.patch("/preferences", async (req: AuthedRequest, res: Response) => {
  const fields = {
    studyDuration: Math.max(5, Math.min(120, Number(req.body.studyDuration ?? 25))),
    breakType: String(req.body.breakType ?? "choice"),
    musicPreference: String(req.body.musicPreference ?? "ambient"),
    aiPersonalization: req.body.aiPersonalization !== false,
    notifications: req.body.notifications !== false,
    theme: String(req.body.theme ?? "light"),
  };
  const result = await pool.query(
    `UPDATE user_preferences SET study_duration = $1, break_type = $2, music_preference = $3, ai_personalization = $4, notifications = $5, theme = $6 WHERE user_id = $7 RETURNING study_duration AS "studyDuration", break_type AS "breakType", music_preference AS "musicPreference", ai_personalization AS "aiPersonalization", notifications, theme`,
    [
      fields.studyDuration,
      fields.breakType,
      fields.musicPreference,
      fields.aiPersonalization,
      fields.notifications,
      fields.theme,
      req.appUserId,
    ],
  );
  res.json(result.rows[0]);
});

export default router;
