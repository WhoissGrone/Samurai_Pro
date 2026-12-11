let handler = async (m, { conn, text, participants, groupMetadata }) => {
    let users = participants.map(u => u.id).filter(v => v !== conn.user.jid)
    let txt = `⚔️ *SAMURAI BOT - TAGALL* ⚔️\n\n` +
    `┃⋄ Grupo : *${groupMetadata.subject}*\n` +
    `┃⋄ Miembros : *${participants.length}*` +
    `${text ? `\n┃⋄ Mensaje : ${text}\n` : ''}\n` +
    `┏━━━━⊜ *MENCIONES*\n` +
    users.map(v => '┃⋄ @' + v.replace(/@.+/, '')).join`\n` +
    `\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`

    try { await m.react('⚔️') } catch {}

    await conn.reply(m.chat, txt, m, { mentions: users })
}

handler.help = ['tagall']
handler.tags = ['group']
handler.command = ['tagall', 'todos', 'invocar']
handler.admin = true
handler.group = true

export default handler