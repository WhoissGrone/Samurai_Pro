import { webp2png } from '../lib/webp2mp4.js'
import { URL_REGEX } from '@whiskeysockets/baileys'

let handler = async (m, { conn, args }) => {
  let q = m.quoted ? m.quoted : m
  let mime = (q.msg || q).mimetype || q.mediaType || ''

  if (/image/.test(mime)) {
    let url = await webp2png(await q.download())
    await conn.updateProfilePicture(m.chat, { url }).then(_ => conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *FOTO DEL GRUPO*
┃⋄ 🖼️ Imagen actualizada con éxito
┃⋄ 🗡️ Nuevo emblema del dojo
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim(), m))
  } else if (args[0] && args[0].match(URL_REGEX)) {
    await conn.updateProfilePicture(m.chat, { url: args[0] }).then(_ => conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *FOTO DEL GRUPO*
┃⋄ 🖼️ Imagen actualizada con éxito
┃⋄ 🗡️ Nuevo emblema del dojo
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim(), m))
  } else throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_¿Dónde está la foto, samurai?_*

┏━━━━⊜ *USO*
┃⋄ Responde a una imagen con .setfoto
┃⋄ O manda .setfoto + link de imagen
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim()
}
handler.help = ['setfoto']
handler.tags = ['group']
handler.alias = ['setppgc', 'setppgrup', 'setppgroup', 'setfoto']
handler.command = /^setpp(gc|grup|group)$/i
handler.command = ['setfoto', 'setppgc', 'setppgrup', 'setppgroup']
handler.group = true
handler.admin = true
handler.botAdmin = true
handler.register = false

export default handler