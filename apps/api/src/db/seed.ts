import { pool } from "@workspace/db";
import { fullFiftyScenarios } from "../data/scenariosData";

/** Seeds starter wellness activities, scenarios, music tracks, and ensures peer tables exist. */
export async function seed(): Promise<void> {
  await pool.query(`
    INSERT INTO wellness_activities (title, description, duration_minutes, kind)
    SELECT * FROM (VALUES
      ('Box breathing', 'Four calm counts in, four hold, four out, four hold. Calms the nervous system rapidly.', 3, 'breathing'),
      ('Desk reset', 'Look away from the screen, stretch wrists and neck, posture check, and take deep breaths.', 5, 'movement'),
      ('Name the next step', 'Untangle mental overload: write down the single smallest tangible action for the task you dread.', 4, 'reflection'),
      ('5-4-3-2-1 Sensory grounding', 'Notice 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste. Grounds exam panic.', 3, 'reflection'),
      ('Progressive shoulder release', 'Inhale while tensing shoulders up to your ears for 5 seconds, then exhale and release completely.', 2, 'movement')
    ) AS seed(title, description, duration_minutes, kind)
    WHERE NOT EXISTS (SELECT 1 FROM wellness_activities WHERE title = seed.title)
  `);

  for (const s of fullFiftyScenarios) {
    await pool.query(
      `INSERT INTO scenarios (title, situation, choices, feedback_by_choice, xp_reward)
       SELECT $1, $2, $3::jsonb, $4::jsonb, $5
       WHERE NOT EXISTS (SELECT 1 FROM scenarios WHERE title = $1)`,
      [s.title, s.situation, JSON.stringify(s.choices), JSON.stringify(s.feedback), s.xp],
    );
  }

  await pool.query(`
    INSERT INTO music_songs (user_id, title, artist, duration_seconds, audio_url)
    SELECT NULL, title, artist, duration_seconds, audio_url FROM (VALUES
      ('Midnight Focus Lofi', 'Stress Escape Chill', 372, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'),
      ('Gentle Piano Reflections', 'Focus Symphony', 305, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'),
      ('Calm River & Ambient Rain', 'Nature Mindscape', 320, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3'),
      ('Binaural Alpha Waves 432Hz', 'NeuroFlow Lab', 424, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3'),
      ('Sunset Chillhop Beats', 'Lofi Study Garden', 315, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'),
      ('Peaceful Acoustic Resonance', 'Warm Horizon', 295, 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3')
    ) AS seed(title, artist, duration_seconds, audio_url)
    WHERE NOT EXISTS (SELECT 1 FROM music_songs WHERE title = seed.title)
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS peer_groups (
      id SERIAL PRIMARY KEY,
      code VARCHAR(32) UNIQUE NOT NULL,
      name VARCHAR(120) NOT NULL,
      topic VARCHAR(120) DEFAULT 'Focus & Study Session',
      host_user_id INTEGER,
      target_minutes INTEGER DEFAULT 25,
      timer_state VARCHAR(20) DEFAULT 'idle',
      timer_seconds_left INTEGER DEFAULT 1500,
      timer_started_at TIMESTAMPTZ,
      timer_ends_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    ALTER TABLE peer_groups ADD COLUMN IF NOT EXISTS timer_ends_at TIMESTAMPTZ;

    CREATE TABLE IF NOT EXISTS peer_members (
      id SERIAL PRIMARY KEY,
      group_id INTEGER REFERENCES peer_groups(id) ON DELETE CASCADE,
      user_id INTEGER,
      user_name VARCHAR(80) NOT NULL,
      role VARCHAR(20) DEFAULT 'member',
      status VARCHAR(40) DEFAULT 'focusing',
      mood VARCHAR(40) DEFAULT 'Ready to focus',
      last_active_at TIMESTAMPTZ DEFAULT NOW(),
      joined_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(group_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS peer_messages (
      id SERIAL PRIMARY KEY,
      group_id INTEGER REFERENCES peer_groups(id) ON DELETE CASCADE,
      user_id INTEGER,
      user_name VARCHAR(80) NOT NULL,
      content TEXT NOT NULL,
      kind VARCHAR(20) DEFAULT 'chat',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS peer_tasks (
      id SERIAL PRIMARY KEY,
      group_id INTEGER REFERENCES peer_groups(id) ON DELETE CASCADE,
      user_id INTEGER,
      title VARCHAR(200) NOT NULL,
      completed BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    ALTER TABLE peer_messages ADD COLUMN IF NOT EXISTS attachment_url TEXT;
    ALTER TABLE peer_messages ADD COLUMN IF NOT EXISTS attachment_name TEXT;
    ALTER TABLE peer_messages ADD COLUMN IF NOT EXISTS attachment_type TEXT;
    ALTER TABLE peer_messages ADD COLUMN IF NOT EXISTS attachment_size INTEGER;
  `);
}
