const { getProfile, getRanking } = require('../services/users');

async function profile(ctx) {
  const p = await getProfile(ctx.from.id);
  await ctx.reply(
    `👤 *Mening profilim*\n\n` +
    `Ism: ${p?.first_name || '-'}\n` +
    `Username: ${p?.username ? '@'+p.username : '-'}\n` +
    `⭐ Ball: ${p?.score || 0}\n` +
    `📝 Testlar: ${p?.tests_completed || 0}`,
    { parse_mode: 'Markdown' }
  );
}

async function ranking(ctx) {
  const rows = await getRanking();
  if (!rows.length) return ctx.reply('Reyting hozircha bo‘sh.');
  const text = rows.map((r, i) => `${i+1}. ${r.first_name || 'Foydalanuvchi'} — ⭐ ${r.score}`).join('\n');
  await ctx.reply(`🏆 *TOP 10 REYTING*\n\n${text}`, { parse_mode: 'Markdown' });
}

module.exports = { profile, ranking };
