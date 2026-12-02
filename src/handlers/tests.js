const { Markup } = require('telegraf');
const { getRandomTest, answerTest } = require('../services/tests');

async function showTest(ctx) {
  const test = await getRandomTest();
  if (!test) return ctx.reply('Hozircha testlar mavjud emas.');
  const options = test.options;
  await ctx.reply(
    `📝 *Savol*\n\n${test.question}`,
    {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard(options.map((x, i) => [
        Markup.button.callback(`${String.fromCharCode(65+i)}. ${x}`, `answer:${test.id}:${i}`)
      ]))
    }
  );
}

async function answer(ctx) {
  const [, testId, selected] = ctx.callbackQuery.data.split(':');
  const result = await answerTest(ctx.from.id, testId, selected);
  await ctx.answerCbQuery();
  await ctx.editMessageReplyMarkup({ inline_keyboard: [] }).catch(() => {});
  if (result.missing) return ctx.reply('Test topilmadi.');
  await ctx.reply(result.correct ? '✅ To‘g‘ri! +10 ball 🎉' : '❌ Noto‘g‘ri. Keyingi savolda omad!');
  await showTest(ctx);
}

module.exports = { showTest, answer };
