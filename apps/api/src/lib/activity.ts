import { pool } from "@workspace/db";

/** Updates daily streak, XP, study minutes, and activity counters for a user. */
export async function recordActivity(
  userId: number | undefined,
  xpToAdd: number = 0,
  minutesToAdd: number = 0,
  taskIncrement: number = 0,
  wellnessIncrement: number = 0,
  scenarioIncrement: number = 0,
): Promise<void> {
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
    [xpToAdd, minutesToAdd, taskIncrement, wellnessIncrement, scenarioIncrement, userId],
  );
}
