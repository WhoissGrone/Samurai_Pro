let handler = async (m, { conn }) => {
  let name = 'Samurai 👑'
  let number = '51916441521'
  let photo = 'https://files.evogb.win/AJwq2w.jpg'

  let txt = `⚔️ *SAMURAI BOT* ⚔️
━━━━━━━━━━━━━━

👑 *Creador:* ${name}
🗡️ *Nombre:* Samurai
📩 *WhatsApp:* wa.me/${number}
💬 *Chat:* https://wa.me/${number}
🛡️ *Soporte:* Solo soporte, no spam

━━━━━━━━━━━━━━
⚔️ *Samurai Bot - Oficial*`

  try { await m.react('⚔️') } catch {}

  // 1. Foto + texto
  try {
    await conn.sendMessage(m.chat, {
      image: { url: photo },
      caption: txt
    }, { quoted: m })
  } catch {
    await conn.reply(m.chat, txt, m)
  }

  // 2. Contacto para que lo guardes
  try {
    await conn.sendContact(m.chat, [[number, name]], m)
  } catch {}
}

handler.help = ['creador']
handler.tags = ['info']
handler.command = ['owner', 'creator', 'creador', 'dueño']
export default handler