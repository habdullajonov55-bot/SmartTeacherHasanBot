const { Markup } = require('telegraf');
const { adminId } = require('../config');

function isAdmin(ctx) {
  return adminId && ctx.from.id === adminId;
}

async function admin(ctx) {
  if (!isAdmin(ctx)) return ctx.reply('⛔ Siz admin emassiz.');
  await ctx.reply('👨‍🏫 *ADMIN PANEL*\n\nBu demo panelga keyin test qo‘shish va foydalanuvchilarni boshqarish funksiyalari ulanadi.', {
    parse_mode: 'Markdown',
    ...Markup.inlineKeyboard([[Markup.button.callback('📊 Statistika', 'stats')]])
  });
}

module.exports = { admin, isAdmin };
