let handler = async (m, { conn, command, text, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *WELCOME*\n┃⋄ ❌ Solo admins\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)

  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  if (c.welcome == null) c.welcome = false

  let opt = (text || '').toLowerCase().trim()

  if (!['on', 'off', 'activar', 'desactivar', '1', '0'].includes(opt)) {
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *WELCOME*
┃⋄ Estado actual: ${c.welcome ? '✅ ACTIVADO' : '❌ DESACTIVADO'}
┃⋄
┃⋄ Uso:
┃⋄ .welcome on - Activar
┃⋄ .welcome off - Desactivar
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
⚔️ Número: +51 916 441 521`, m)
  }

  c.welcome = ['on', 'activar', '1'].includes(opt)

  return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *WELCOME*
┃⋄ ${c.welcome ? '✅ Welcome ACTIVADO' : '❌ Welcome DESACTIVADO'}
┃⋄ Ahora ${c.welcome ? 'saludará' : 'ya no saludará'} a los que entren/salgan
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
}

handler.help = ['welcome on/off']
handler.tags = ['grupo']
handler.command = ['welcome']
handler.group = true
handler.admin = true
export default handler