import { Router, type IRouter, type Response } from "express";
import { pool } from "@workspace/db";
import { type AuthedRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/peer/groups", async (req: AuthedRequest, res: Response) => {
  const groups = await pool.query(
    `SELECT g.id, g.code, g.name, g.topic, g.target_minutes AS "targetMinutes", g.timer_state AS "timerState",
            g.timer_seconds_left AS "timerSecondsLeft", g.created_at AS "createdAt",
            (SELECT COUNT(*)::int FROM peer_members WHERE group_id = g.id) AS "memberCount",
            EXISTS(SELECT 1 FROM peer_members WHERE group_id = g.id AND user_id = $1) AS "isMember"
     FROM peer_groups g
     ORDER BY g.updated_at DESC
     LIMIT 20`,
    [req.appUserId],
  );
  res.json({ groups: groups.rows });
});

router.post("/peer/groups", async (req: AuthedRequest, res: Response) => {
  const name = String(req.body.name || "Focus Study Squad").trim().slice(0, 100);
  const topic = String(req.body.topic || "Exam Prep & Deep Work").trim().slice(0, 100);
  const targetMinutes = Math.max(5, Math.min(120, Number(req.body.targetMinutes || 25)));
  const code = `PEER-${Math.floor(1000 + Math.random() * 9000)}`;
  const userName = req.currentUser?.preferredName || "Host";

  const groupRes = await pool.query(
    `INSERT INTO peer_groups (code, name, topic, host_user_id, target_minutes, timer_seconds_left)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, code, name, topic, target_minutes AS "targetMinutes", timer_state AS "timerState", timer_seconds_left AS "timerSecondsLeft", created_at AS "createdAt"`,
    [code, name, topic, req.appUserId, targetMinutes, targetMinutes * 60],
  );
  const group = groupRes.rows[0];

  await pool.query(
    `INSERT INTO peer_members (group_id, user_id, user_name, role, status, mood)
     VALUES ($1, $2, $3, 'host', 'focusing', 'Host & Organizer')
     ON CONFLICT (group_id, user_id) DO NOTHING`,
    [group.id, req.appUserId, userName],
  );

  await pool.query(
    `INSERT INTO peer_messages (group_id, user_id, user_name, content, kind)
     VALUES ($1, $2, 'System', $3, 'system')`,
    [
      group.id,
      req.appUserId,
      `${req.currentUser?.preferredName || "Student"} created the study room! Share the link or code ${code} to invite peers.`,
    ],
  );

  res.status(201).json(group);
});

router.get("/peer/groups/:code", async (req: AuthedRequest, res: Response) => {
  const code = String(req.params.code).toUpperCase().trim();
  const groupRes = await pool.query(
    `SELECT id, code, name, topic, host_user_id AS "hostUserId", target_minutes AS "targetMinutes",
            timer_state AS "timerState",
            timer_ends_at AS "timerEndsAt",
            CASE
              WHEN timer_state = 'running' AND timer_ends_at IS NOT NULL THEN
                GREATEST(0, EXTRACT(EPOCH FROM (timer_ends_at - NOW()))::integer)
              ELSE timer_seconds_left
            END AS "timerSecondsLeft",
            created_at AS "createdAt"
     FROM peer_groups WHERE code = $1`,
    [code],
  );
  if (!groupRes.rowCount) {
    res.status(404).json({ message: "Study group not found with this code" });
    return;
  }
  const group = groupRes.rows[0];

  const [members, messages, tasks] = await Promise.all([
    pool.query(
      `SELECT user_id AS "userId", user_name AS "userName", role, status, mood, last_active_at AS "lastActiveAt", joined_at AS "joinedAt"
       FROM peer_members WHERE group_id = $1 ORDER BY role = 'host' DESC, joined_at ASC`,
      [group.id],
    ),
    pool.query(
      `SELECT id, user_id AS "userId", user_name AS "userName", content, kind,
              attachment_url AS "attachmentUrl", attachment_name AS "attachmentName",
              attachment_type AS "attachmentType", attachment_size AS "attachmentSize",
              created_at AS "createdAt"
       FROM peer_messages WHERE group_id = $1 ORDER BY created_at ASC LIMIT 150`,
      [group.id],
    ),
    pool.query(
      `SELECT id, user_id AS "userId", title, completed, created_at AS "createdAt"
       FROM peer_tasks WHERE group_id = $1 ORDER BY completed ASC, created_at DESC`,
      [group.id],
    ),
  ]);

  res.json({
    group,
    members: members.rows,
    messages: messages.rows,
    tasks: tasks.rows,
  });
});

router.post("/peer/groups/:code/join", async (req: AuthedRequest, res: Response) => {
  const code = String(req.params.code).toUpperCase().trim();
  const groupRes = await pool.query(`SELECT id, code, name FROM peer_groups WHERE code = $1`, [code]);
  if (!groupRes.rowCount) {
    res.status(404).json({ message: "Group not found" });
    return;
  }
  const group = groupRes.rows[0];
  const userName = req.currentUser?.preferredName || "Peer";

  await pool.query(
    `INSERT INTO peer_members (group_id, user_id, user_name, role, status, mood)
     VALUES ($1, $2, $3, 'member', 'focusing', 'Ready to study')
     ON CONFLICT (group_id, user_id) DO UPDATE SET last_active_at = NOW()`,
    [group.id, req.appUserId, userName],
  );

  await pool.query(
    `INSERT INTO peer_messages (group_id, user_id, user_name, content, kind)
     VALUES ($1, $2, 'System', $3, 'system')`,
    [group.id, req.appUserId, `${userName} joined the study squad! 👋`],
  );

  res.json({ message: "Joined successfully", group });
});

router.post("/peer/groups/:code/messages", async (req: AuthedRequest, res: Response) => {
  const code = String(req.params.code).toUpperCase().trim();
  const text = String(req.body.content || "").trim();
  const kind = String(req.body.kind || "chat");
  const attachmentUrl = req.body.attachmentUrl ? String(req.body.attachmentUrl) : null;
  const attachmentName = req.body.attachmentName ? String(req.body.attachmentName) : null;
  const attachmentType = req.body.attachmentType ? String(req.body.attachmentType) : null;
  const attachmentSize = req.body.attachmentSize ? Number(req.body.attachmentSize) : null;

  if (!text && !attachmentUrl) {
    res.status(400).json({ message: "Message content or attachment is required" });
    return;
  }

  const groupRes = await pool.query(`SELECT id FROM peer_groups WHERE code = $1`, [code]);
  if (!groupRes.rowCount) {
    res.status(404).json({ message: "Group not found" });
    return;
  }

  const groupId = groupRes.rows[0].id;
  const userName = req.currentUser?.preferredName || "Peer";
  const msg = await pool.query(
    `INSERT INTO peer_messages (group_id, user_id, user_name, content, kind, attachment_url, attachment_name, attachment_type, attachment_size)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id, user_id AS "userId", user_name AS "userName", content, kind,
               attachment_url AS "attachmentUrl", attachment_name AS "attachmentName",
               attachment_type AS "attachmentType", attachment_size AS "attachmentSize",
               created_at AS "createdAt"`,
    [groupId, req.appUserId, userName, text, kind, attachmentUrl, attachmentName, attachmentType, attachmentSize],
  );

  await pool.query(`UPDATE peer_groups SET updated_at = NOW() WHERE id = $1`, [groupId]);
  res.status(201).json(msg.rows[0]);
});

router.post("/peer/groups/:code/nudge", async (req: AuthedRequest, res: Response) => {
  const code = String(req.params.code).toUpperCase().trim();
  const nudgeType = String(req.body.nudgeType || "highfive");
  const groupRes = await pool.query(`SELECT id FROM peer_groups WHERE code = $1`, [code]);
  if (!groupRes.rowCount) {
    res.status(404).json({ message: "Group not found" });
    return;
  }

  const groupId = groupRes.rows[0].id;
  const userName = req.currentUser?.preferredName || "Peer";
  const nudgeTexts: Record<string, string> = {
    highfive: `${userName} sent everyone a High Five! 🙌 Keep pushing!`,
    water: `${userName} sent a quick Hydration reminder! 💧 Take a sip of water!`,
    breathe: `${userName} sent a Mindful Pause! 🧘 Take 3 deep breaths together!`,
    focus: `${userName} started deep focus mode! 🎯 Let's crush this session!`,
  };
  const text = nudgeTexts[nudgeType] || `${userName} cheered the group on! ✨`;

  const msg = await pool.query(
    `INSERT INTO peer_messages (group_id, user_id, user_name, content, kind)
     VALUES ($1, $2, 'Nudge', $3, 'nudge')
     RETURNING id, user_id AS "userId", user_name AS "userName", content, kind, created_at AS "createdAt"`,
    [groupId, req.appUserId, text],
  );
  res.status(201).json(msg.rows[0]);
});

router.post("/peer/groups/:code/timer", async (req: AuthedRequest, res: Response) => {
  const code = String(req.params.code).toUpperCase().trim();
  const state = String(req.body.state || "running");
  const secondsLeft = Math.max(0, Number(req.body.secondsLeft || 1500));
  const timerEndsAt = state === "running" ? new Date(Date.now() + secondsLeft * 1000) : null;

  const result = await pool.query(
    `UPDATE peer_groups
     SET timer_state = $1,
         timer_seconds_left = $2,
         timer_started_at = CASE WHEN $1 = 'running' THEN NOW() ELSE NULL END,
         timer_ends_at = $3,
         updated_at = NOW()
     WHERE code = $4
     RETURNING id, code, timer_state AS "timerState", timer_seconds_left AS "timerSecondsLeft", timer_ends_at AS "timerEndsAt"`,
    [state, secondsLeft, timerEndsAt, code],
  );
  if (!result.rowCount) {
    res.status(404).json({ message: "Group not found" });
    return;
  }
  res.json(result.rows[0]);
});

router.post("/peer/groups/:code/tasks", async (req: AuthedRequest, res: Response) => {
  const code = String(req.params.code).toUpperCase().trim();
  const title = String(req.body.title || "").trim();
  if (!title) {
    res.status(400).json({ message: "Title required" });
    return;
  }

  const groupRes = await pool.query(`SELECT id FROM peer_groups WHERE code = $1`, [code]);
  if (!groupRes.rowCount) {
    res.status(404).json({ message: "Group not found" });
    return;
  }

  const task = await pool.query(
    `INSERT INTO peer_tasks (group_id, user_id, title, completed)
     VALUES ($1, $2, $3, false)
     RETURNING id, user_id AS "userId", title, completed, created_at AS "createdAt"`,
    [groupRes.rows[0].id, req.appUserId, title],
  );
  res.status(201).json(task.rows[0]);
});

router.patch("/peer/groups/:code/tasks/:taskId", async (req: AuthedRequest, res: Response) => {
  const taskId = Number(req.params.taskId);
  const completed = Boolean(req.body.completed);
  const updated = await pool.query(
    `UPDATE peer_tasks
     SET completed = $1
     WHERE id = $2
     RETURNING id, user_id AS "userId", title, completed`,
    [completed, taskId],
  );
  if (!updated.rowCount) {
    res.status(404).json({ message: "Task not found" });
    return;
  }
  res.json(updated.rows[0]);
});

router.post("/peer/groups/:code/status", async (req: AuthedRequest, res: Response) => {
  const code = String(req.params.code).toUpperCase().trim();
  const status = String(req.body.status || "focusing");
  const mood = String(req.body.mood || "Ready to study");
  const groupRes = await pool.query(`SELECT id FROM peer_groups WHERE code = $1`, [code]);
  if (!groupRes.rowCount) {
    res.status(404).json({ message: "Group not found" });
    return;
  }

  await pool.query(
    `UPDATE peer_members
     SET status = $1, mood = $2, last_active_at = NOW()
     WHERE group_id = $3 AND user_id = $4`,
    [status, mood, groupRes.rows[0].id, req.appUserId],
  );
  res.json({ success: true });
});

router.get("/notifications", async (req: AuthedRequest, res: Response) => {
  const notifs = await pool.query(
    `SELECT m.id, m.group_id AS "groupId", g.code AS "groupCode", g.name AS "groupName",
            m.user_name AS "userName", m.content, m.kind, m.created_at AS "createdAt"
     FROM peer_messages m
     JOIN peer_groups g ON g.id = m.group_id
     JOIN peer_members pm ON pm.group_id = g.id
     WHERE pm.user_id = $1 AND (m.user_id IS NULL OR m.user_id != $1)
     ORDER BY m.created_at DESC
     LIMIT 30`,
    [req.appUserId],
  );
  res.json({ notifications: notifs.rows });
});

export default router;
