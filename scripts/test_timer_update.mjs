import pg from '../node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/index.js';

const pool = new pg.Pool({
  connectionString: 'postgresql://postgres:Guru@2008@localhost:5432/stress_escape'
});

async function main() {
  try {
    const endsAt = new Date(Date.now() + 3600 * 1000);
    const r = await pool.query(`
      UPDATE peer_groups
      SET timer_state = $1,
          timer_seconds_left = $2,
          timer_started_at = NOW(),
          timer_ends_at = $3,
          updated_at = NOW()
      WHERE code = $4
      RETURNING id, code, timer_state, timer_seconds_left, timer_ends_at
    `, ['running', 3600, endsAt, 'PEER-4576']);

    console.log('UPDATE_SUCCESS:', r.rows[0]);

    // Now test SELECT query
    const sel = await pool.query(`
      SELECT id, code, timer_state AS "timerState",
             timer_ends_at AS "timerEndsAt",
             CASE
               WHEN timer_state = 'running' AND timer_ends_at IS NOT NULL THEN
                 GREATEST(0, EXTRACT(EPOCH FROM (timer_ends_at - NOW()))::integer)
               ELSE timer_seconds_left
             END AS "timerSecondsLeft"
      FROM peer_groups WHERE code = $1
    `, ['PEER-4576']);

    console.log('SELECT_SUCCESS:', sel.rows[0]);
  } catch (err) {
    console.error('ERROR:', err);
  } finally {
    await pool.end();
  }
}

main();
