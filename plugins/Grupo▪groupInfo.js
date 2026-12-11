let handler = async (m, { conn, groupMetadata }) => {
    // ✅ Lista fresca
    let metadata
    try { metadata = await conn.groupMetadata(m.chat) } catch { metadata = groupMetadata }

    const pp = await conn.profilePictureUrl(m.chat, 'image').catch(_ => null)
    const { isBanned, welcome, detect, sWelcome, sBye, sPromote, sDemote, antiLink, delete: del } = global.db.data.chats[m.chat]
    const groupAdmins = metadata.participants.filter(p => p.admin)
    const listAdmin = groupAdmins.map((v, i) => `${i + 1}. @${v.id.split('@')[0]}`).join('\n┃⋄ ')
    const owner = metadata.owner || groupAdmins.find(p => p.admin === 'superadmin')?.id || m.chat.split`-`[0] + '@s.whatsapp.net'

    let text = `
⚔️ *SAMURAI BOT - INFO GRUPO* ⚔️

┏━━━━⊜ *INFO DE GRUPO*
┃⋄ ♻️ *ID:* ${metadata.id}
┃⋄ 🔖 *Nombre:* ${metadata.subject}
┃⋄ 👥 *Miembros:* ${metadata.participants.length}
┃⋄ 👑 *Dueño:* @${owner.split('@')[0]}
┃⋄ 🗡️ *Admins (${groupAdmins.length}):*
┃⋄ ${listAdmin || 'No hay admins'}
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━

┏━━━━⊜ *CONFIGURACIÓN*
┃⋄ ${isBanned ? '✅' : '❎'} Baneado
┃⋄ ${welcome ? '✅' : '❎'} Bienvenida
┃⋄ ${detect ? '✅' : '❎'} Detector
┃⋄ ${del ? '❎' : '✅'} Anti Delete
┃⋄ ${antiLink ? '✅' : '❎'} Anti Link WhatsApp
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━

┏━━━━⊜ *MENSAJES*
┃⋄ 📬 Bienvenida: ${sWelcome}
┃⋄ 👋 Despedida: ${sBye}
┃⋄ ⬆️ Promovidos: ${sPromote}
┃⋄ ⬇️ Degradados: ${sDemote}
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━

┏━━━━⊜ *DESCRIPCIÓN*
┃⋄ ${metadata.desc?.toString() || 'Sin descripción'}
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim()

    try { await m.react('⚔️') } catch {}

    let mentions = [...groupAdmins.map(v => v.id), owner]

    try {
        if (pp) {
            await conn.sendMessage(m.chat, { image: { url: pp }, caption: text, mentions }, { quoted: m })
        } else {
            throw new Error('Sin foto')
        }
    } catch {
        await conn.reply(m.chat, text, m, { mentions })
    }
}

handler.help = ['Infogp']
handler.tags = ['group']
handler.command = ['infogrupo', 'groupinfo', 'infogp']
handler.register = false
handler.group = true

export default handler