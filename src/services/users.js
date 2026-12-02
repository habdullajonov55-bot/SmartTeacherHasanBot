const { pool } = require('../database');

async function getProfile(telegramId) {
  const r = await pool.query('SELECT * FROM users WHERE telegram_id=$1', [telegramId]);
  return r.rows[0];
}

async function getRanking() {
  const r = await pool.query(`
    SELECT first_name, username, score, tests_completed
    FROM users
    ORDER BY score DESC, tests_completed DESC, created_at ASC
    LIMIT 10
  `);
  return r.rows;
}

module.exports = { getProfile, getRanking };
