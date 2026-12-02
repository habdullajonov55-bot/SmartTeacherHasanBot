const { Markup } = require('telegraf');
const { websiteUrl } = require('../config');

function mainKeyboard() {
  const rows = [
    [Markup.button.callback('📝 Test ishlash', 'test'), Markup.button.callback('👤 Profilim', 'profile')],
    [Markup.button.callback('🏆 Reyting', 'ranking'), Markup.button.callback('📊 Statistika', 'stats')],
    [Markup.button.callback('🤖 AI yordamchi', 'ai'), Markup.button.callback('ℹ️ Bot haqida', 'about')]
  ];
  if (websiteUrl) rows.push([Markup.button.url('🌐 Bizning Website', websiteUrl)]);
  return Markup.inlineKeyboard(rows);
}

async function start(ctx) {
  await ctx.reply(
    `🎓 *SMART TEACHER*\n\nAssalomu alaykum, ${ctx.from.first_name || 'do‘st'}! 👋\n\n` +
    `Bu yerda test ishlashingiz, natijangizni ko‘rishingiz va reytingda kuch sinashishingiz mumkin.\n\n` +
    `🚀 O‘qishni boshlang!`,
    { parse_mode: 'Markdown', ...mainKeyboard() }
  );
}

module.exports = { start, mainKeyboard };
