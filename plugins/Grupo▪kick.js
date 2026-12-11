let handler = async (m, { conn, participants }) => {
  if (!m.mentionedJid[0] && !m.quoted) throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_Etiqueta a alguien del grupo para eliminarlo, samurai._*

┏━━━━⊜ *USO*
┃⋄ .kick @usuario
┃⋄ .kick respondiendo a un mensaje
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim()

  let user = m.mentionedJid[0] ? m.mentionedJid[0] : m.quoted.sender
  let owr = m.chat.split`-`[0]
  if (user.includes(owr)) return await conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_No puedo eliminarlo, él creó el grupo._*
`.trim(), m)

  try {
    await conn.groupParticipantsUpdate(m.chat, [user], 'remove')

    try { await m.react('⚔️') } catch {}

    await conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *USUARIO ELIMINADO*
┃⋄ 💥 Se eliminó a @${user.split('@')[0]}
┃⋄ 🗡️ Expulsado del dojo por el Samurai
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim(), m, { mentions: [user] })

  } catch (e) {
    throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_No se pudo eliminar, samurai._*
`.trim()
  }
}

handler.help = ['kick']
handler.tags = ['group']
handler.command = /^(kick|ban|echar|hechar)$/i
handler.admin = true
handler.group = true
handler.botAdmin = true
handler.register = false

export default handler