import { Router, type IRouter, type Response } from "express";
import { pool } from "@workspace/db";
import { recordActivity } from "../lib/activity";
import { type AuthedRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.post("/check-ins", async (req: AuthedRequest, res: Response) => {
  const activity = String(req.body.activity ?? "").trim();
  const mood = String(req.body.mood ?? "").trim();
  const availableMinutes = Math.max(5, Number(req.body.availableMinutes ?? 25));
  if (!activity || !mood) {
    res.status(400).json({ message: "Activity and mood are required" });
    return;
  }

  const saved = await pool.query(
    `INSERT INTO check_ins (user_id, activity, mood, available_minutes) VALUES ($1, $2, $3, $4) RETURNING id, activity, mood, available_minutes AS "availableMinutes", created_at AS "createdAt"`,
    [req.appUserId, activity, mood, availableMinutes],
  );

  const fatigue = ["stressed", "scattered", "tired", "overwhelmed"].includes(mood.toLowerCase());
  const plannedMinutes = Math.max(
    10,
    Math.min(availableMinutes, fatigue ? Math.min(25, availableMinutes) : Math.min(40, availableMinutes)),
  );
  const recommendation = fatigue
    ? {
        title: "A smaller, kinder block",
        plannedMinutes,
        reason: "Your check-in suggests protecting your attention before asking for more of it.",
        breakType: "music",
      }
    : {
        title: "A focused next step",
        plannedMinutes,
        reason: "You have enough energy for a clear block. We can adjust after you return.",
        breakType: "music",
      };

  await recordActivity(req.appUserId, 5, 0);
  res.status(201).json({ checkIn: saved.rows[0], recommendation });
});

router.get("/adaptive/recommendation", async (req: AuthedRequest, res: Response) => {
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
      [req.appUserId],
    ),
    pool.query(
      `SELECT activity, mood, available_minutes AS "availableMinutes" FROM check_ins WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [req.appUserId],
    ),
    pool.query(
      `SELECT study_duration AS "studyDuration", break_type AS "breakType", music_preference AS "musicPreference" FROM user_preferences WHERE user_id = $1`,
      [req.appUserId],
    ),
    pool.query(
      `SELECT id, title, priority, due_at AS "dueAt" FROM tasks WHERE user_id = $1 AND status != 'done' ORDER BY CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, due_at NULLS LAST, created_at DESC LIMIT 1`,
      [req.appUserId],
    ),
  ]);

  const allExams = examsResult.rows;
  const latest = checkInResult.rows[0] || {
    mood: "Calm",
    availableMinutes: preferenceResult.rows[0]?.studyDuration || 25,
  };
  const prefs = preferenceResult.rows[0] || {
    studyDuration: 25,
    breakType: "choice",
    musicPreference: "ambient",
  };
  const topTask = tasksResult.rows[0] || null;

  const chosenExam =
    (requestedExamId ? allExams.find((e) => e.id === requestedExamId) : null) ||
    allExams.find((e) => Array.isArray(e.topics) && e.topics.length > 0 && e.topics.some((t: any) => !t.completed)) ||
    (requestedExamId ? allExams[0] : null);

  const topics = Array.isArray(chosenExam?.topics) ? chosenExam.topics : [];
  const topic = topics.find((t: any) => !t.completed) || null;
  const allCompleted =
    allExams.length > 0 && allExams.every((e) => Array.isArray(e.topics) && e.topics.every((t: any) => t.completed));
  const hoursLeft = chosenExam?.examAt
    ? Math.max(0, (new Date(chosenExam.examAt).getTime() - Date.now()) / 3600000)
    : null;
  const overwhelmed = ["stressed", "overwhelmed", "tired", "scattered"].includes(String(latest.mood).toLowerCase());

  let plannedMinutes = Number(latest.availableMinutes || prefs.studyDuration || 25);
  if (hoursLeft != null && hoursLeft < 48) {
    plannedMinutes = Math.min(plannedMinutes, overwhelmed ? 25 : 35);
  } else {
    plannedMinutes = Math.min(plannedMinutes, overwhelmed ? 25 : 40);
  }
  plannedMinutes = Math.max(10, plannedMinutes);
  const breakMinutes = overwhelmed ? 10 : 15;

  let reason = "Set up an exam or task to unlock an adaptive plan.";
  let activeTopic = topic;

  if (topic && chosenExam) {
    reason = `Prioritizing ${topic.name} for ${chosenExam.subject} based on your remaining checklist and current check-in.`;
  } else if (topTask) {
    reason = `All exam syllabi mastered! Working on your open task: ${topTask.title}`;
    activeTopic = { id: null, name: topTask.title, priority: 8, completed: false, difficulty: "medium" };
  } else if (allCompleted) {
    reason = "🎉 All exam syllabi completed! Take a well-earned break or plan a new subject.";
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

export default router;
