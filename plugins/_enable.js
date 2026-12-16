let handler = async (m, { conn, command, text, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  if (c.welcome == null) c.welcome = true
  let cmd = command.toLowerCase()
  let txt = (text || '').toLowerCase().trim()

  // ─── .verwelcome - VER LO GUARDADO ───
  if (cmd === 'verwelcome') {
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *WELCOME ACTUAL*\n┃⋄ Estado: ${c.welcome ? '✅ ON' : '❌ OFF'}\n┃⋄\n┃⋄ 📥 Bienvenida:\n${c.welcomeText || c.sWelcome || 'Por defecto'}\n┃⋄\n┃⋄ 📤 Despedida:\n${c.byeText || c.sBye || 'Por defecto'}\n┃⋄\n┃⋄ 🎧 Audio Welcome:\n${c.welcomeAudio || 'Sin audio'}\n┃⋄\n┃⋄ 🎧 Audio Bye:\n${c.byeAudio || 'Sin audio'}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
  }

  // ─── .welcome on / off ───
  if (['on','off','activar','desactivar','1','0'].includes(txt)) {
    c.welcome = ['on','activar','1'].includes(txt)
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *WELCOME*\n┃⋄ ${c.welcome ? '✅ ACTIVADO' : '❌ DESACTIVADO'}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
  }

  // ─── .welcome solo - MENÚ ───
  return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *WELCOME*\n┃⋄ Estado: ${c.welcome ? '✅ ACTIVADO' : '❌ DESACTIVADO'}\n┃⋄\n┃⋄ 📝 TEXTO\n┃⋄ .welcome on\n┃⋄ .welcome off\n┃⋄ .setwelcome Tu texto\n┃⋄ .setbye Tu texto\n┃⋄ .verwelcome\n┃⋄ .delwelcome\n┃⋄ .delbye\n┃⋄ .delwelcomeall\n┃⋄\n┃⋄ 🎧 AUDIO WELCOME\n┃⋄ .audiowelcome (responde a un audio)\n┃⋄ .audiowelcome https://link.mp3\n┃⋄ .audiobye\n┃⋄ .delaudio\n┃⋄ .veraudio\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
}
handler.help = ['welcome','verwelcome']
handler.tags = ['grupo']
handler.command = ['welcome','verwelcome']
handler.group = true
handler.admin = true
export default handler