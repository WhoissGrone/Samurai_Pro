let handler = async (m, { conn, args, text }) => {
  if (!text) throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_Ingresa el nombre que deseas colocar al grupo, samurai._*

┏━━━━⊜ *USO*
┃⋄ .setname Samurai Dojo ⚔️
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim()

  try {
    let newName = args.join(' ')
    await conn.groupUpdateSubject(m.chat, newName)

    try { await m.react('⚔️') } catch {}

    await conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *NOMBRE ACTUALIZADO*
┃⋄ 📛 Nuevo nombre: *${newName}*
┃⋄ 🗡️ El dojo tiene nuevo nombre
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim(), m)

  } catch (e) {
    throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_No se pudo completar la acción, samurai._*
`.trim()
  }
}
handler.help = ['setname *<texto>*']
handler.tags = ['group']
handler.command = /^(setname)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true
handler.register = false

export default handler