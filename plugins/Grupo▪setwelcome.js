let handler = async (m, { conn, command, text, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  let cmd = command.toLowerCase()

  // ─── SETWELCOME ───
  if (cmd === 'setwelcome') {
    if (!text) return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *SETWELCOME*
┃⋄ Uso: .setwelcome Tu mensaje
┃⋄
┃⋄ Ejemplo:
┃⋄ .setwelcome Bienvenido @user al grupo @group somos @count 🔥
┃⋄
┃⋄ Variables:
┃⋄ @user = quien entra
┃⋄ @count = cantidad de miembros
┃⋄ @group = nombre del grupo
┃⋄ @date = fecha
┃⋄ @time = hora
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
    c.welcomeText = text
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *SETWELCOME*
┃⋄ ✅ Bienvenida guardada:
┃⋄
${text}
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
  }

  // ─── SETBYE ───
  if (cmd === 'setbye') {
    if (!text) return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *SETBYE*
┃⋄ Uso: .setbye Tu mensaje
┃⋄
┃⋄ Ejemplo:
┃⋄ .setbye Adiós @user, quedamos @count 💀
┃⋄
┃⋄ Variables:
┃⋄ @user = quien sale
┃⋄ @count = cantidad de miembros
┃⋄ @group = nombre del grupo
┃⋄ @date = fecha
┃⋄ @time = hora
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
    c.byeText = text
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *SETBYE*
┃⋄ ✅ Despedida guardada:
┃⋄
${text}
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
  }

  // ─── VER ───
  if (cmd === 'verwelcome') {
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *WELCOME ACTUAL*
┃⋄ Estado: ${c.welcome ? '✅ ON' : '❌ OFF'}
┃⋄
┃⋄ 📥 Bienvenida:
${c.welcomeText || 'No configurada'}
┃⋄
┃⋄ 📤 Despedida:
${c.byeText || 'No configurada'}
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
  }
}

handler.help = ['setwelcome', 'setbye', 'verwelcome']
handler.tags = ['grupo']
handler.command = ['setwelcome', 'setbye', 'verwelcome']
handler.group = true
handler.admin = true
export default handler