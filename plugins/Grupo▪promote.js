let handler = async (m, { conn, usedPrefix, text }) => {
  let user

  // ✅ Por mencionado, por responder, o por número
  if (m.mentionedJid && m.mentionedJid[0]) {
    user = m.mentionedJid[0]
  } else if (m.quoted) {
    user = m.quoted.sender
  } else if (text) {
    let number = text.replace(/[^0-9]/g, '')
    if (number.length < 11 || number.length > 13) return conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_El número ingresado es incorrecto, samurai._*
`.trim(), m)
    user = number + '@s.whatsapp.net'
  }

  if (!user) return conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_Menciona, responde o pon el número, samurai._*

┏━━━━⊜ *USO*
┃⋄ ${usedPrefix}daradmin @tag
┃⋄ ${usedPrefix}promote respondiendo a un mensaje
┃⋄ ${usedPrefix}daradmin 51916441521
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim(), m)

  try {
    await conn.groupParticipantsUpdate(m.chat, [user], 'promote')

    try { await m.react('⚔️') } catch {}

    await conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *NUEVO ADMIN*
┃⋄ 👑 @${user.split('@')[0]} ahora es admin
┃⋄ 🗡️ Ascendido por el Samurai
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim(), m, { mentions: [user] })

  } catch (e) {
    throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_No se pudo dar admin, samurai._*
`.trim()
  }
}
handler.help = ['daradmin', 'promote']
handler.tags = ['group']
handler.command = /^(promote|daradmin|darpoder)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true
handler.register = false
handler.fail = null

export default handler