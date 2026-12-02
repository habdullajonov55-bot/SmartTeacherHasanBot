const { pool } = require('../database');

async function getRandomTest() {
  const r = await pool.query('SELECT * FROM tests ORDER BY RANDOM() LIMIT 1');
  return r.rows[0];
}

async function answerTest(telegramId, testId, selected) {
  const r = await pool.query('SELECT correct_index FROM tests WHERE id=$1', [testId]);
  if (!r.rows[0]) return { correct: false, missing: true };

  const correct = Number(selected) === Number(r.rows[0].correct_index);
  if (correct) {
    await pool.query(
      'UPDATE users SET score=score+10, tests_completed=tests_completed+1 WHERE telegram_id=$1',
      [telegramId]
    );
  } else {
    await pool.query(
      'UPDATE users SET tests_completed=tests_completed+1 WHERE telegram_id=$1',
      [telegramId]
    );
  }
  return { correct, missing: false };
}

module.exports = { getRandomTest, answerTest };
