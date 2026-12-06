import { Router, type IRouter, type Response } from "express";
import { pool } from "@workspace/db";
import { recordActivity } from "../lib/activity";
import { type AuthedRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.post("/wellness-completions", async (req: AuthedRequest, res: Response) => {
  const result = await pool.query(
    `INSERT INTO wellness_completions (user_id, activity_id, feedback_mood) VALUES ($1, $2::integer, $3) RETURNING id, activity_id AS "activityId", feedback_mood AS "feedbackMood", created_at AS "createdAt"`,
    [req.appUserId, req.body.activityId, req.body.feedbackMood || null],
  );
  await recordActivity(req.appUserId, 10, 0, 0, 1);
  res.status(201).json(result.rows[0]);
});

export default router;
