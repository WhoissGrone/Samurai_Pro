let handler = async (m, { conn }) => {
  // ⚔️ SAMURAI BOT - Owner
  let data = global.owner || []

  let contacts = data
    .filter(v => v && v[0])
    .map(([id, name]) => [String(id).replace(/[^0-9]/g, ''), String(name || 'Samurai 👑')])

  if (!contacts.length) {
    return await conn.reply(m.chat, `⚔️ *SAMURAI BOT*\n\n👑 *Creador:* Samurai\n📩 *WhatsApp:* wa.me/51916441521\n\nEscribele para soporte, no spam.`, m)
  }

  let txt = `⚔️ *SAMURAI BOT* ⚔️\n\n👑 *Creador / Owner:*\n${contacts.map(([id, name]) => `┃⋄ 🗡️ *${name}*\n┃⋄ 📩 wa.me/${id}`).join('\n')}\n\n_No hagas spam, solo soporte._`

  try { await m.react('⚔️') } catch {}

  // ✅ Imagen que me pasaste como miniatura
  try {
    await conn.sendMessage(m.chat, {
      image: { url: 'https://files.evogb.win/AJwq2w.jpg' },
      caption: txt,
      contextInfo: {
        externalAdReply: {
          title: '⚔️ Samurai Bot - Creador',
          body: 'Samurai 👑 - Owner Oficial',
          thumbnailUrl: 'https://files.evogb.win/AJwq2w.jpg',
          sourceUrl: 'https://chat.whatsapp.com/IVgxD0TWWuSA0lVoexudIS',
          mediaType: 1,
          renderLargerThumbnail: true,
          showAdAttribution: true
        }
      }
    }, { quoted: m })
  } catch {
    // Si falla la imagen, manda contacto + texto
    try { await conn.sendContact(m.chat, contacts, m) } catch {}
    await conn.reply(m.chat, txt, m)
  }
}

handler.help = ['creador']
handler.tags = ['info']
handler.command = ['owner', 'creator', 'creador', 'dueño']

export default handler