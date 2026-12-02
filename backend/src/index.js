import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { Telegraf, Markup } from 'telegraf'

const app = express()
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT || 3000
const BOT_TOKEN = process.env.BOT_TOKEN
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID
const WEBSITE_URL = process.env.WEBSITE_URL || 'http://localhost:5173'

if (!BOT_TOKEN) console.warn('BOT_TOKEN o‘rnatilmagan. Telegram bot ishlamaydi.')
if (!ADMIN_CHAT_ID) console.warn('ADMIN_CHAT_ID o‘rnatilmagan. Buyurtmalar adminga yuborilmaydi.')

const bot = BOT_TOKEN ? new Telegraf(BOT_TOKEN) : null

function money(n) {
  return new Intl.NumberFormat('uz-UZ').format(Number(n || 0)) + " so‘m"
}

async function sendOrderToAdmin(order) {
  if (!bot || !ADMIN_CHAT_ID) return
  const lines = [
    '🛍️ YANGI BUYURTMA',
    '',
    `👤 Xaridor: ${order.buyerLogin || 'Noma’lum'}`,
    `🆔 Buyurtma: #${order.id}`,
    ''
  ]
  for (const item of order.items || []) {
    lines.push(`📦 ${item.name} × ${item.quantity} — ${money(item.price * item.quantity)}`)
  }
  lines.push('', `💰 Jami: ${money(order.total)}`)
  lines.push(`🕐 ${new Date(order.createdAt).toLocaleString('uz-UZ')}`)
  await bot.telegram.sendMessage(ADMIN_CHAT_ID, lines.join('\\n'))
}

app.get('/api/health', (_, res) => res.json({ ok: true }))

app.post('/api/orders', async (req, res) => {
  try {
    const { buyerLogin, items, total } = req.body
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Savat bo‘sh.' })
    }
    const order = {
      id: Date.now(),
      buyerLogin: buyerLogin || 'Noma’lum',
      items,
      total: Number(total || 0),
      createdAt: new Date().toISOString()
    }
    await sendOrderToAdmin(order)
    return res.json({ ok: true, orderId: order.id })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ message: 'Buyurtmani yuborishda xatolik.' })
  }
})

if (bot) {
  bot.start(ctx => ctx.reply(
    '🛍️ Shop Bot\\n\\nSayt orqali mahsulotlarni ko‘ring va xarid qiling.',
    Markup.inlineKeyboard([
      [Markup.button.url('🌐 Website', WEBSITE_URL)]
    ])
  ))

  bot.command('website', ctx => ctx.reply(
    '🌐 Saytni ochish:',
    Markup.inlineKeyboard([[Markup.button.url('Website', WEBSITE_URL)]])
  ))

  bot.command('app', ctx => ctx.reply(
    '📱 Android ilova:',
    Markup.inlineKeyboard([[Markup.button.url('APK yuklash', `${WEBSITE_URL}/app.apk`)]])
  ))

  bot.launch().then(() => console.log('Telegram bot ishga tushdi.')).catch(console.error)
  process.once('SIGINT', () => bot.stop('SIGINT'))
  process.once('SIGTERM', () => bot.stop('SIGTERM'))
}

app.listen(PORT, () => console.log(`Backend http://localhost:${PORT}`))
