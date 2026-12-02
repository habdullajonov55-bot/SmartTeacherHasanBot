require('dotenv').config();

const required = ['BOT_TOKEN', 'DATABASE_URL'];
for (const key of required) {
  if (!process.env[key]) throw new Error(`${key} o'rnatilmagan. .env faylini tekshiring.`);
}

module.exports = {
  botToken: process.env.BOT_TOKEN,
  databaseUrl: process.env.DATABASE_URL,
  adminId: process.env.ADMIN_ID ? Number(process.env.ADMIN_ID) : null,
  websiteUrl: process.env.WEBSITE_URL || ''
};
