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
┃⋄ ${usedPrefix}quitaradmin @tag
┃⋄ ${usedPrefix}demote respondiendo a un mensaje
┃⋄ ${usedPrefix}quitaradmin 51916441521
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim(), m)

  try {
    await conn.groupParticipantsUpdate(m.chat, [user], 'demote')

    try { await m.react('⚔️') } catch {}

    await conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *ADMIN ELIMINADO*
┃⋄ 👤 @${user.split('@')[0]} ya no es admin
┃⋄ 🗡️ Degradado por el Samurai
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim(), m, { mentions: [user] })

  } catch (e) {
    throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_No se pudo quitar admin, samurai._*
`.trim()
  }
}
handler.help = ['quitaradmin', 'demote']
handler.tags = ['group']
handler.command = /^(demote|quitarpoder|quitaradmin)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true
handler.register = false
handler.fail = null

export default handler