import { type NextFunction, type Request, type Response } from "express";
import { getAuth } from "@clerk/express";
import { pool } from "@workspace/db";
import { recordActivity } from "../lib/activity";

export interface AppUser {
  id: number;
  clerkId: string;
  email: string | null;
  preferredName: string | null;
}

export type AuthedRequest = Request & {
  appUserId?: number;
  clerkUserId?: string;
  currentUser?: AppUser;
};

/** Ensures the authenticated Clerk user exists in PostgreSQL and attaches user context to req. */
export async function ensureUser(req: AuthedRequest, res: Response): Promise<AppUser | null> {
  const clerkUserId = getAuth(req).userId;
  if (!clerkUserId) {
    res.status(401).json({ message: "Authentication required" });
    return null;
  }

  const email = typeof req.headers["x-user-email"] === "string" ? req.headers["x-user-email"] : null;
  const name = typeof req.headers["x-user-name"] === "string" ? req.headers["x-user-name"] : null;

  const result = await pool.query<AppUser>(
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
  await pool.query(
    `INSERT INTO user_preferences (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`,
    [record.id],
  );
  await pool.query(
    `INSERT INTO progress (user_id, current_streak, last_active_date) VALUES ($1, 1, CURRENT_DATE) ON CONFLICT (user_id) DO NOTHING`,
    [record.id],
  );
  await recordActivity(record.id, 0, 0);

  req.appUserId = record.id;
  req.clerkUserId = clerkUserId;
  req.currentUser = record;
  return record;
}

export async function requireUser(req: AuthedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (await ensureUser(req, res)) {
      next();
    }
  } catch (error) {
    next(error);
  }
}
