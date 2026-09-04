import pg from 'pg';

const pool = new pg.Pool({
  connectionString: 'postgresql://postgres:Guru@2008@localhost:5432/stress_escape'
});

async function main() {
  try {
    const res = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'peer_groups'");
    console.log('CURRENT_COLUMNS:', res.rows.map(r => r.column_name));

    await pool.query("ALTER TABLE peer_groups ADD COLUMN IF NOT EXISTS timer_ends_at TIMESTAMPTZ");
    console.log('ALTER_TABLE_SUCCESS');

    const check = await pool.query("SELECT id, code, timer_state, timer_seconds_left, timer_ends_at FROM peer_groups");
    console.log('GROUPS:', check.rows);
  } catch (err) {
    console.error('ERROR:', err);
  } finally {
    await pool.end();
  }
}

main();
