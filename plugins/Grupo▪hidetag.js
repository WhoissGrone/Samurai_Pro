let handler = async (m, { conn, text, groupMetadata }) => {
  let metadata
  try { metadata = await conn.groupMetadata(m.chat) } catch { metadata = groupMetadata }

  let users = metadata.participants.map(u => u.id).filter(v => v !== conn.user.jid)

  let msgText = text || (m.quoted ? (m.quoted.text || m.quoted.caption || '') : '')

  if (!msgText) throw 'Escribe un mensaje o responde a uno.'

  await conn.sendMessage(m.chat, { text: msgText, mentions: users }, { quoted: m })
}

handler.help = ['hidetag']
handler.tags = ['group']
handler.command = /^(hidetag|notificar)$/i
handler.group = true
handler.admin = true
handler.register = false

export default handler