let handler = async (m, { conn, text, groupMetadata }) => {
    // ✅ Pedimos la lista fresca, no la que viene del handler
    let metadata
    try { metadata = await conn.groupMetadata(m.chat) } catch { metadata = groupMetadata }

    let users = metadata.participants.map(u => u.id).filter(v => v !== conn.user.jid)

    let txt = `⚔️ *SAMURAI BOT - TAGALL* ⚔️\n\n` +
    `┃⋄ Grupo : *${metadata.subject}*\n` +
    `┃⋄ Miembros : *${users.length}*` +
    `${text ? `\n┃⋄ Mensaje : ${text}\n` : ''}\n` +
    `┏━━━━⊜ *MENCIONES A TODOS*\n` +
    users.map(v => '┃⋄ @' + v.replace(/@.+/, '')).join`\n` +
    `\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`

    try { await m.react('⚔️') } catch {}

    await conn.sendMessage(m.chat, {
        image: { url: 'https://files.evogb.win/Tgp9IC.jpg' },
        caption: txt,
        mentions: users
    }, { quoted: m })
}

handler.help = ['tagall']
handler.tags = ['group']
handler.command = ['tagall', 'todos', 'invocar']
handler.admin = true
handler.group = true

export default handler