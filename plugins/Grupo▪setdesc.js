let handler = async (m, { conn, text }) => {

  if (!text) throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_Ingresa la descripción que deseas colocar en este grupo, samurai._*

┏━━━━⊜ *USO*
┃⋄ .setdesc Bienvenidos al Dojo Samurai ⚔️
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim()

  try {
    await conn.groupUpdateDescription(m.chat, text)

    try { await m.react('⚔️') } catch {}

    await conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *DESCRIPCIÓN ACTUALIZADA*
┃⋄ 📝 Nueva descripción:
┃⋄ ${text}
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim(), m)

  } catch (e) {
    throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_No se pudo cambiar la descripción, samurai._*
`.trim()
  }
}

handler.help = ['setdesc', 'sdesc']
handler.tags = ['group']
handler.command = /^(setdesc|sdesc)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true
handler.register = false

export default handler