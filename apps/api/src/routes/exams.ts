import { Router, type IRouter, type Response } from "express";
import { pool } from "@workspace/db";
import { recordActivity } from "../lib/activity";
import { type AuthedRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.post("/exams", async (req: AuthedRequest, res: Response) => {
  const subject = String(req.body.subject ?? "").trim();
  if (!subject) {
    res.status(400).json({ message: "Exam subject is required" });
    return;
  }

  const exam = await pool.query(
    `INSERT INTO exams (user_id, subject, exam_at, difficulty) VALUES ($1, $2, $3, $4) RETURNING id, subject, exam_at AS "examAt", difficulty`,
    [req.appUserId, subject, req.body.examAt ? new Date(req.body.examAt) : null, req.body.difficulty || "medium"],
  );

  const topics = Array.isArray(req.body.topics) ? req.body.topics : [];
  for (const topic of topics) {
    const name = String(topic?.name ?? "").trim();
    if (!name) continue;
    await pool.query(
      `INSERT INTO exam_topics (exam_id, name, detail, priority, difficulty) VALUES ($1, $2, $3, $4, $5)`,
      [exam.rows[0].id, name, topic?.detail || null, Number(topic?.priority || 1), topic?.difficulty || "medium"],
    );
  }

  res.status(201).json(exam.rows[0]);
});

router.patch("/exams/:id", async (req: AuthedRequest, res: Response) => {
  const result = await pool.query(
    `UPDATE exams SET subject = COALESCE($1::text, subject), exam_at = COALESCE($2::timestamp, exam_at), difficulty = COALESCE($3::text, difficulty) WHERE id = $4::integer AND user_id = $5 RETURNING id, subject, exam_at AS "examAt", difficulty`,
    [
      req.body.subject || null,
      req.body.examAt ? new Date(req.body.examAt) : null,
      req.body.difficulty || null,
      req.params.id,
      req.appUserId,
    ],
  );
  if (!result.rowCount) {
    res.status(404).json({ message: "Exam not found" });
    return;
  }
  res.json(result.rows[0]);
});

router.delete("/exams/:id", async (req: AuthedRequest, res: Response) => {
  const result = await pool.query(
    `DELETE FROM exams WHERE id = $1::integer AND user_id = $2`,
    [req.params.id, req.appUserId],
  );
  if (!result.rowCount) {
    res.status(404).json({ message: "Exam not found" });
    return;
  }
  res.status(204).end();
});

router.post("/exams/:id/topics", async (req: AuthedRequest, res: Response) => {
  const owns = await pool.query(
    `SELECT 1 FROM exams WHERE id = $1::integer AND user_id = $2`,
    [req.params.id, req.appUserId],
  );
  if (!owns.rowCount) {
    res.status(404).json({ message: "Exam not found" });
    return;
  }

  const name = String(req.body.name ?? "").trim();
  if (!name) {
    res.status(400).json({ message: "Topic name is required" });
    return;
  }

  const result = await pool.query(
    `INSERT INTO exam_topics (exam_id, name, detail, priority, difficulty) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, detail, priority, completed, difficulty`,
    [req.params.id, name, req.body.detail || null, Number(req.body.priority || 1), req.body.difficulty || "medium"],
  );
  res.status(201).json(result.rows[0]);
});

router.patch("/topics/:id", async (req: AuthedRequest, res: Response) => {
  const result = await pool.query(
    `UPDATE exam_topics t
     SET completed = COALESCE($1::boolean, t.completed),
         priority = COALESCE($2::integer, t.priority),
         difficulty = COALESCE($3::text, t.difficulty)
     FROM exams e
     WHERE t.id = $4::integer AND t.exam_id = e.id AND e.user_id = $5
     RETURNING t.id, t.name, t.detail, t.priority, t.completed, t.difficulty`,
    [
      req.body.completed == null ? null : Boolean(req.body.completed),
      req.body.priority == null ? null : Number(req.body.priority),
      req.body.difficulty || null,
      req.params.id,
      req.appUserId,
    ],
  );
  if (!result.rowCount) {
    res.status(404).json({ message: "Topic not found" });
    return;
  }
  if (req.body.completed) {
    await recordActivity(req.appUserId, 15, 0);
  }
  res.json(result.rows[0]);
});

router.post("/exams/:id/reset-topics", async (req: AuthedRequest, res: Response) => {
  const examId = Number(req.params.id);
  const owns = await pool.query(`SELECT 1 FROM exams WHERE id = $1 AND user_id = $2`, [examId, req.appUserId]);
  if (!owns.rowCount) {
    res.status(404).json({ message: "Exam not found" });
    return;
  }
  await pool.query(`UPDATE exam_topics SET completed = false WHERE exam_id = $1`, [examId]);
  await recordActivity(req.appUserId, 25, 0);
  res.json({ success: true, message: "All topics reset for revision (+25 XP)" });
});

export default router;
