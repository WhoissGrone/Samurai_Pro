let handler = async (m, { conn, text, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  if (c.welcome == null) c.welcome = false

  let opt = (text || '').toLowerCase().trim()
  if (!['on','off','activar','desactivar','1','0'].includes(opt)) {
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *WELCOME*\n┃⋄ Estado: ${c.welcome ? '✅ ACTIVADO' : '❌ DESACTIVADO'}\n┃⋄\n┃⋄ .welcome on\n┃⋄ .welcome off\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
  }
  c.welcome = ['on','activar','1'].includes(opt)
  return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *WELCOME*\n┃⋄ ${c.welcome ? '✅ ACTIVADO' : '❌ DESACTIVADO'}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
}
handler.help = ['welcome on/off']
handler.tags = ['grupo']
handler.command = ['welcome']
handler.group = true
handler.admin = true
export default handler