import { setWelcomeText, setByeText, delWelcomeText, delByeText, delAllWelcome } from './welcome.js'
let handler = async (m, { conn, command, text, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  let cmd = command.toLowerCase()
  if (cmd === 'setwelcome') {
    if (!text) return conn.reply(m.chat, `⚔️ Uso: .setwelcome Bienvenido @user a @group somos @count`, m)
    setWelcomeText(c, text)
    return conn.reply(m.chat, `⚔️ *SETWELCOME* ✅ Guardado:\n${text}`, m)
  }
  if (cmd === 'setbye') {
    if (!text) return conn.reply(m.chat, `⚔️ Uso: .setbye Adiós @user quedamos @count`, m)
    setByeText(c, text)
    return conn.reply(m.chat, `⚔️ *SETBYE* ✅ Guardado:\n${text}`, m)
  }
  if (cmd === 'delwelcome') { delWelcomeText(c); return conn.reply(m.chat, `⚔️ *DELWELCOME* 🗑️ Bienvenida eliminada`, m) }
  if (cmd === 'delbye') { delByeText(c); return conn.reply(m.chat, `⚔️ *DELBYE* 🗑️ Despedida eliminada`, m) }
  if (cmd === 'delwelcomeall' || cmd === 'resetwelcome') { delAllWelcome(c); return conn.reply(m.chat, `⚔️ *RESET* 🗑️ Bienvenida y despedida eliminadas`, m) }
}
handler.help = ['setwelcome','setbye','delwelcome','delbye']
handler.tags = ['grupo']
handler.command = ['setwelcome','setbye','delwelcome','delbienvenida','delbye','deldespedida','delwelcomeall','resetwelcome','delall']
handler.group = true
handler.admin = true
export default handler