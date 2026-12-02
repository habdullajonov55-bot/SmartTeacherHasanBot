const express = require('express');
const path = require('path');
const { Telegraf } = require('telegraf');
const { botToken, websiteUrl } = require('./config');
const { initDb, upsertUser, pool } = require('./database');
const { start } = require('./handlers/start');
const { showTest, answer } = require('./handlers/tests');
const { profile, ranking } = require('./handlers/profile');
const { admin } = require('./handlers/admin');

const bot = new Telegraf(botToken);
const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.static(path.join(__dirname, '../public')));
app.get('/health', (_, res) => res.json({ ok: true, service: 'smart-teacher-bot' }));

bot.use(async (ctx, next) => {
  if (ctx.from) await upsertUser(ctx);
  return next();
});

bot.start(start);
bot.command('website', async ctx => {
  const url = websiteUrl || `https://${ctx.hostname || 'YOUR-RAILWAY-DOMAIN'}`;
  await ctx.reply('🌐 *SMART TEACHER Website*\n\nBotimizning web sahifasini oching 👇', {
    parse_mode: 'Markdown',
    ...require('telegraf').Markup.inlineKeyboard([[require('telegraf').Markup.button.url('🚀 Website-ni ochish', url)]])
  });
});
bot.command('admin', admin);
bot.action('test', showTest);
bot.action(/^answer:/, answer);
bot.action('profile', profile);
bot.action('ranking', ranking);

bot.action('stats', async ctx => {
  const r = await pool.query('SELECT COUNT(*)::int AS users, COALESCE(SUM(tests_completed),0)::int AS tests FROM users');
  await ctx.answerCbQuery();
  await ctx.reply(`📊 *Statistika*\n\n👥 Foydalanuvchilar: ${r.rows[0].users}\n📝 Ishlangan testlar: ${r.rows[0].tests}`, { parse_mode: 'Markdown' });
});

bot.action('ai', async ctx => {
  await ctx.answerCbQuery();
  await ctx.reply('🤖 AI yordamchi\n\nSavolingizni shu chatga yozing. AI integratsiyasini keyingi bosqichda ulash mumkin.');
});

bot.action('about', async ctx => {
  await ctx.answerCbQuery();
  await ctx.reply('🎓 SMART TEACHER\n\nNode.js + Telegraf + PostgreSQL asosidagi ta’lim bot.');
});

bot.on('text', async ctx => {
  if (!ctx.message.text.startsWith('/')) {
    await ctx.reply('📌 Menyudan kerakli bo‘limni tanlang yoki /start ni bosing.');
  }
});

async function main() {
  await initDb();
  app.listen(PORT, () => console.log(`Website server ${PORT}-portda ishlayapti.`));
  await bot.launch();
  console.log('SMART TEACHER BOT ishga tushdi.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
