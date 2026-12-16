let handler = async (m, { conn, command, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  if (c.welcome == null) c.welcome = true
  let cmd = command.toLowerCase()
  if (cmd === 'welcome') {
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *WELCOME*\n┃⋄ Estado: ${c.welcome ? '✅ ACTIVADO' : '❌ DESACTIVADO'}\n┃⋄\n┃⋄ .welcome on\n┃⋄ .welcome off\n┃⋄ .setwelcome Tu texto\n┃⋄ .setbye Tu texto\n┃⋄ .verwelcome\n┃⋄ .delwelcome\n┃⋄ .delbye\n┃⋄ .delwelcomeall\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
  }
  if (cmd === 'verwelcome') {
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *WELCOME ACTUAL*\n┃⋄ Estado: ${c.welcome ? '✅ ON' : '❌ OFF'}\n┃⋄\n┃⋄ 📥 Bienvenida:\n${c.welcomeText || c.sWelcome || 'Por defecto'}\n┃⋄\n┃⋄ 📤 Despedida:\n${c.byeText || c.sBye || 'Por defecto'}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
  }
}
handler.help = ['welcome','verwelcome']
handler.tags = ['grupo']
handler.command = ['welcome','verwelcome']
handler.group = true
handler.admin = true
export default handler