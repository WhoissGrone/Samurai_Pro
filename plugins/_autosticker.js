// ⚔️ AUTOSTICKER - Convierte foto/video (max 7 seg) en sticker

let handler = async (m, { conn }) => {
  let chat = global.db.data.chats[m.chat]
  if (!chat?.autosticker) return
  if (m.fromMe) return
  if (m.isBaileys) return

  // Solo foto o video
  let isImage = m.mtype === 'imageMessage'
  let isVideo = m.mtype === 'videoMessage'

  if (!isImage && !isVideo) return

  // Si es video, max 7 segundos
  if (isVideo) {
    let seconds = m.msg?.seconds || m.message?.videoMessage?.seconds || 0
    if (seconds > 7) {
      return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *AUTOSTICKER*\n┃⋄ ⚠️ El video dura ${seconds}s, máximo 7s para sticker\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
    }
  }

  try {
    try { await m.react('⚔️') } catch {}

    // Descarga la imagen/video
    let media = await m.download()
    if (!media) return

    // Lo manda como sticker
    await conn.sendSticker(m.chat, media, m, {
      packname: 'Samurai Bot ⚔️',
      author: 'Samurai ┃ ᴮᴼᵀ',
    })

  } catch (e) {
    console.log('[AUTOSTICKER]', e)
  }
}

// ✅ Esto es lo importante: se ejecuta en CADA mensaje, no con comando
handler.before = handler
handler.customPrefix = /.*/
handler.command = new RegExp
handler.register = false

export default handler