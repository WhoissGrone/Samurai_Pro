import { URL_REGEX } from '@whiskeysockets/baileys'

let handler = async (m, { conn, args }) => {
  let q = m.quoted ? m.quoted : m
  let mime = (q.msg || q).mimetype || q.mediaType || ''

  try {
    if (/image/.test(mime)) {
      let buffer = await q.download()
      await conn.updateProfilePicture(m.chat, buffer)
      return conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *FOTO DEL GRUPO*
┃⋄ 🖼️ Imagen actualizada con éxito
┃⋄ 🗡️ Nuevo emblema del dojo
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim(), m)
    }

    if (args[0] && args[0].match(URL_REGEX)) {
      let res = await fetch(args[0])
      let buffer = Buffer.from(await res.arrayBuffer())
      await conn.updateProfilePicture(m.chat, buffer)
      return conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *FOTO DEL GRUPO*
┃⋄ 🖼️ Imagen actualizada con éxito
┃⋄ 🗡️ Nuevo emblema del dojo
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim(), m)
    }

    throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_¿Dónde está la foto, samurai?_*

┏━━━━⊜ *USO*
┃⋄ Responde a una imagen con .setfoto
┃⋄ O manda .setfoto + link de imagen
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim()

  } catch (e) {
    console.log(e)
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┃⋄ ❌ No pude cambiar la foto: ${e.message}\n┃⋄ Asegúrate que el bot sea admin`, m)
  }
}

handler.help = ['setfoto']
handler.tags = ['group']
handler.alias = ['setppgc', 'setppgrup', 'setppgroup', 'setfoto']
handler.command = ['setfoto', 'setppgc', 'setppgrup', 'setppgroup']
handler.group = true
handler.admin = true
handler.botAdmin = true
handler.register = false

export default handler