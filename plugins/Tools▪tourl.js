let handler = async (m, { conn }) => {
  await conn.reply(m.chat, `⚔️ *SAMURAI BOT*\n\n👑 *Creador:* Samurai\n📩 wa.me/51916441521`, m)
}

handler.help = ['creador']
handler.tags = ['info']
handler.command = ['owner', 'creator', 'creador', 'dueño']
export default handler