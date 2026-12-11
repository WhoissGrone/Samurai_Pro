let handler = async (m, { conn, participants, groupMetadata }) => {
  const groupAdmins = participants.filter(p => p.admin)
  const listAdmin = groupAdmins.map((v, i) => `${i + 1}. @${v.id.split('@')[0]}`).join('\n┃⋄ ')
  const owner = groupMetadata.owner || groupAdmins.find(p => p.admin === 'superadmin')?.id || m.chat.split`-`[0] + '@s.whatsapp.net'

  let text = `⚔️ *STAFF DEL GRUPO - SAMURAI BOT* ⚔️\n\n` +
  `≡ *STAFF DEL GRUPO* _${groupMetadata.subject}_\n\n` +
  `┏━⊜「 *ADMINS (${groupAdmins.length})* 」\n` +
  `┃⋄ ${listAdmin || 'No hay admins'}\n` +
  `┗━━━━━⬣\n\n` +
  `👑 *Creador del grupo:* @${owner.split('@')[0]}`

  try { await m.react('⚔️') } catch {}

  let pp = null
  try { pp = await conn.profilePictureUrl(m.chat, 'image') } catch { pp = null }

  let mentions = [...groupAdmins.map(v => v.id), owner]

  // Si hay foto del grupo, la manda con el texto, si no, solo texto
  try {
    if (pp) {
      await conn.sendMessage(m.chat, {
        image: { url: pp },
        caption: text,
        mentions
      }, { quoted: m })
    } else {
      throw new Error('Sin foto')
    }
  } catch {
    await conn.reply(m.chat, text, m, { mentions })
  }
}

handler.help = ['staff']
handler.tags = ['group']
handler.command = ['staff', 'admins', 'listadmin']
handler.register = true
handler.group = true
export default handler