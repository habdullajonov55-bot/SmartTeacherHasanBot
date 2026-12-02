const { Pool } = require('pg');
const { databaseUrl } = require('./config');

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: databaseUrl.includes('localhost') ? false : { rejectUnauthorized: false }
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      telegram_id BIGINT UNIQUE NOT NULL,
      username TEXT,
      first_name TEXT,
      score INTEGER NOT NULL DEFAULT 0,
      tests_completed INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS tests (
      id BIGSERIAL PRIMARY KEY,
      question TEXT NOT NULL,
      options JSONB NOT NULL,
      correct_index INTEGER NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const count = await pool.query('SELECT COUNT(*)::int AS count FROM tests');
  if (count.rows[0].count === 0) {
    await pool.query(
      `INSERT INTO tests (question, options, correct_index) VALUES
       ($1, $2::jsonb, $3), ($4, $5::jsonb, $6), ($7, $8::jsonb, $9)`,
      [
        'JavaScript qaysi turdagi til?', JSON.stringify(['Dasturlash tili','Operatsion tizim','Brauzer','Database']), 0,
        'Node.js nimaga asoslangan?', JSON.stringify(['JavaScript runtime','Python framework','SQL server','Telegram client']), 0,
        'PostgreSQL nima?', JSON.stringify(['Database','Editor','Browser','OS']), 0
      ]
    );
  }
}

async function upsertUser(ctx) {
  const u = ctx.from;
  await pool.query(
    `INSERT INTO users (telegram_id, username, first_name)
     VALUES ($1,$2,$3)
     ON CONFLICT (telegram_id) DO UPDATE SET username=EXCLUDED.username, first_name=EXCLUDED.first_name`,
    [u.id, u.username || null, u.first_name || '']
  );
}

module.exports = { pool, initDb, upsertUser };
