import { Router, type IRouter, type Response } from "express";
import { pool } from "@workspace/db";
import { recordActivity } from "../lib/activity";
import { type AuthedRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.post("/study-sessions", async (req: AuthedRequest, res: Response) => {
  const plannedMinutes = Math.max(5, Number(req.body.plannedMinutes ?? 25));
  const result = await pool.query(
    `INSERT INTO study_sessions (user_id, exam_id, topic_id, planned_minutes) VALUES ($1, $2::integer, $3::integer, $4) RETURNING id, planned_minutes AS "plannedMinutes", actual_minutes AS "actualMinutes", status, xp_earned AS "xpEarned", started_at AS "startedAt"`,
    [req.appUserId, req.body.examId || null, req.body.topicId || null, plannedMinutes],
  );
  res.status(201).json(result.rows[0]);
});

router.patch("/study-sessions/:id", async (req: AuthedRequest, res: Response) => {
  const actualMinutes = Math.max(0, Number(req.body.actualMinutes ?? 0));
  const xp = Math.max(1, Math.round(actualMinutes * 0.6));
  const result = await pool.query(
    `UPDATE study_sessions SET actual_minutes = $1, status = 'completed', xp_earned = $2, completed_at = NOW() WHERE id = $3::integer AND user_id = $4 RETURNING id, planned_minutes AS "plannedMinutes", actual_minutes AS "actualMinutes", status, xp_earned AS "xpEarned", completed_at AS "completedAt"`,
    [actualMinutes, xp, req.params.id, req.appUserId],
  );
  if (!result.rowCount) {
    res.status(404).json({ message: "Session not found" });
    return;
  }
  await recordActivity(req.appUserId, xp, actualMinutes);
  res.json(result.rows[0]);
});

router.post("/break-sessions", async (req: AuthedRequest, res: Response) => {
  const result = await pool.query(
    `INSERT INTO break_sessions (user_id, study_session_id, type, planned_minutes, actual_minutes, feedback_mood, completed_at) VALUES ($1, $2::integer, $3, $4, $5::integer, $6, CASE WHEN $5::integer IS NULL THEN NULL ELSE NOW() END) RETURNING id, type, planned_minutes AS "plannedMinutes", actual_minutes AS "actualMinutes", feedback_mood AS "feedbackMood"`,
    [
      req.appUserId,
      req.body.studySessionId || null,
      String(req.body.type || "choice"),
      Number(req.body.plannedMinutes || 5),
      req.body.actualMinutes == null ? null : Number(req.body.actualMinutes),
      req.body.feedbackMood || null,
    ],
  );
  res.status(201).json(result.rows[0]);
});

export default router;
