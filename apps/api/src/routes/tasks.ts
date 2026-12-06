import { Router, type IRouter, type Response } from "express";
import { pool } from "@workspace/db";
import { recordActivity } from "../lib/activity";
import { type AuthedRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.post("/tasks", async (req: AuthedRequest, res: Response) => {
  const title = String(req.body.title ?? "").trim();
  if (!title) {
    res.status(400).json({ message: "Task title is required" });
    return;
  }
  const result = await pool.query(
    `INSERT INTO tasks (user_id, title, description, due_at, priority) VALUES ($1, $2, $3, $4, $5) RETURNING id, title, description, due_at AS "dueAt", status, priority, created_at AS "createdAt"`,
    [
      req.appUserId,
      title,
      req.body.description || null,
      req.body.dueAt ? new Date(req.body.dueAt) : null,
      req.body.priority || "medium",
    ],
  );
  res.status(201).json(result.rows[0]);
});

router.patch("/tasks/:id", async (req: AuthedRequest, res: Response) => {
  const result = await pool.query(
    `UPDATE tasks SET status = COALESCE($1::text, status), title = COALESCE($2::text, title), priority = COALESCE($3::text, priority), due_at = COALESCE($4::timestamp, due_at), updated_at = NOW() WHERE id = $5::integer AND user_id = $6 RETURNING id, title, description, due_at AS "dueAt", status, priority, created_at AS "createdAt"`,
    [
      req.body.status || null,
      req.body.title || null,
      req.body.priority || null,
      req.body.dueAt ? new Date(req.body.dueAt) : null,
      req.params.id,
      req.appUserId,
    ],
  );
  if (!result.rowCount) {
    res.status(404).json({ message: "Task not found" });
    return;
  }
  if (req.body.status === "done") {
    await recordActivity(req.appUserId, 8, 0, 1);
  }
  res.json(result.rows[0]);
});

router.delete("/tasks/:id", async (req: AuthedRequest, res: Response) => {
  const result = await pool.query(
    `DELETE FROM tasks WHERE id = $1::integer AND user_id = $2`,
    [req.params.id, req.appUserId],
  );
  if (!result.rowCount) {
    res.status(404).json({ message: "Task not found" });
    return;
  }
  res.status(204).end();
});

export default router;
