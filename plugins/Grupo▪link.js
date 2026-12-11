import { areJidsSameUser } from '@whiskeysockets/baileys'

let handler = async (m, { conn, args }) => {
    let group = m.chat
    if (/^[0-9]{5,16}-?[0-9]+@g\.us$/.test(args[0])) group = args[0]
    if (!/^[0-9]{5,16}-?[0-9]+@g\.us$/.test(group)) throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_Solo se puede usar en grupos, samurai._*
`.trim()

    let pp = await conn.profilePictureUrl(m.chat, 'image').catch(_ => null)
    let groupMetadata = await conn.groupMetadata(group)
    if (!groupMetadata) throw 'groupMetadata is undefined :\\'
    if (!('participants' in groupMetadata)) throw 'participants no está definido :('
    let me = groupMetadata.participants.find(user => areJidsSameUser(user.id, conn.user.id))
    if (!me) throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_No estoy en ese grupo, samurai._*
`.trim()
    if (!me.admin) throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_No soy administrador, samurai._*
`.trim()

    let code = await conn.groupInviteCode(group)
    let link = 'https://chat.whatsapp.com/' + code

    try { await m.react('🔗') } catch {}

    let text = `
⚔️ *SAMURAI BOT - LINK* ⚔️

┏━━━━⊜ *LINK DEL GRUPO*
┃⋄ 📛 *Grupo:* ${groupMetadata.subject}
┃⋄ 👥 *Miembros:* ${groupMetadata.participants.length}
┃⋄ 🔗 *Link:*
┃⋄ ${link}
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim()

    try {
        if (pp) {
            await conn.sendMessage(m.chat, { image: { url: pp }, caption: text }, { quoted: m })
        } else {
            throw new Error('Sin foto')
        }
    } catch {
        await conn.reply(m.chat, text, m)
    }
}
handler.help = ['link']
handler.tags = ['group']
handler.command = ['link', 'linkgroup']
handler.group = true
handler.register = false

export default handler