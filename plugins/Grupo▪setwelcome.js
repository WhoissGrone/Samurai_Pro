let handler = async (m, { conn, command, text, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  let cmd = command.toLowerCase()
  if (cmd === 'setwelcome') {
    if (!text) return conn.reply(m.chat, `⚔️ Uso: .setwelcome Bienvenido @user a @group somos @count\nVariables: @user @count @group @date @time @bio @desc`, m)
    c.welcomeText = text; c.sWelcome = text
    return conn.reply(m.chat, `⚔️ *SETWELCOME* ✅ Guardado:\n${text}`, m)
  }
  if (cmd === 'setbye') {
    if (!text) return conn.reply(m.chat, `⚔️ Uso: .setbye Adiós @user quedamos @count`, m)
    c.byeText = text; c.sBye = text
    return conn.reply(m.chat, `⚔️ *SETBYE* ✅ Guardado:\n${text}`, m)
  }
  if (cmd === 'delwelcome' || cmd === 'delbienvenida') {
    delete c.welcomeText; c.sWelcome = ''
    return conn.reply(m.chat, `⚔️ *DELWELCOME* 🗑️ Bienvenida eliminada, volvió a por defecto`, m)
  }
  if (cmd === 'delbye' || cmd === 'deldespedida') {
    delete c.byeText; c.sBye = ''
    return conn.reply(m.chat, `⚔️ *DELBYE* 🗑️ Despedida eliminada, volvió a por defecto`, m)
  }
  if (cmd === 'delwelcomeall' || cmd === 'resetwelcome' || cmd === 'delall') {
    delete c.welcomeText; delete c.byeText; c.sWelcome = ''; c.sBye = ''
    return conn.reply(m.chat, `⚔️ *RESET* 🗑️ Bienvenida y despedida eliminadas, todo a por defecto`, m)
  }
}
handler.help = ['setwelcome','setbye','delwelcome','delbye','delwelcomeall']
handler.tags = ['grupo']
handler.command = ['setwelcome','setbye','delwelcome','delbienvenida','delbye','deldespedida','delwelcomeall','resetwelcome','delall']
handler.group = true
handler.admin = true
export default handler