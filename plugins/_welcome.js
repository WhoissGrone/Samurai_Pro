let handler = async (m, { conn, command, text, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  if (c.welcome == null) c.welcome = true
  let cmd = command.toLowerCase()

  // ─── .welcome on / off ───
  if (cmd === 'welcome') {
    let opt = (text || '').toLowerCase().trim()
    if (!['on','off','activar','desactivar','1','0'].includes(opt)) {
      return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *WELCOME*\n┃⋄ Estado: ${c.welcome ? '✅ ACTIVADO' : '❌ DESACTIVADO'}\n┃⋄\n┃⋄ .welcome on\n┃⋄ .welcome off\n┃⋄ .setwelcome Tu texto\n┃⋄ .setbye Tu texto\n┃⋄ .verwelcome\n┃⋄ .welcometest\n┃⋄ .byetest\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
    }
    c.welcome = ['on','activar','1'].includes(opt)
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *WELCOME*\n┃⋄ ${c.welcome ? '✅ ACTIVADO' : '❌ DESACTIVADO'}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
  }

  // ─── .setwelcome ───
  if (cmd === 'setwelcome') {
    if (!text) return conn.reply(m.chat, `⚔️ Uso: .setwelcome Bienvenido @user a @group somos @count\nVariables: @user @count @group @date @time @bio @desc`, m)
    c.welcomeText = text
    c.sWelcome = text // <-- Esto es lo que lee tu handler.js, por eso antes no jalaba
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *SETWELCOME*\n┃⋄ ✅ Guardado:\n${text}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
  }

  // ─── .setbye ───
  if (cmd === 'setbye') {
    if (!text) return conn.reply(m.chat, `⚔️ Uso: .setbye Adiós @user quedamos @count\nVariables: @user @count @group @date @time @bio @desc`, m)
    c.byeText = text
    c.sBye = text // <-- Esto también lo lee tu handler.js
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *SETBYE*\n┃⋄ ✅ Guardado:\n${text}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
  }

  // ─── .verwelcome ───
  if (cmd === 'verwelcome') {
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *WELCOME ACTUAL*\n┃⋄ Estado: ${c.welcome ? '✅ ON' : '❌ OFF'}\n┃⋄\n┃⋄ 📥 Bienvenida:\n${c.welcomeText || c.sWelcome || 'Por defecto'}\n┃⋄\n┃⋄ 📤 Despedida:\n${c.byeText || c.sBye || 'Por defecto'}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
  }

  // ─── .welcometest / .byetest ───
  if (cmd === 'welcometest' || cmd === 'byetest') {
    let isBye = cmd === 'byetest'
    let texto = isBye ? (c.byeText || c.sBye || conn.bye) : (c.welcomeText || c.sWelcome || conn.welcome)
    let meta = await conn.groupMetadata(m.chat).catch(() => ({ participants: [], subject: 'Grupo', desc: '' }))
    let about = (await conn.fetchStatus(m.sender).catch(() => null) || {}).status || 'Sin bio'
    let final = texto
      .replace(/@user/g, `@${m.sender.split('@')[0]}`)
      .replace(/@count/g, meta.participants.length)
      .replace(/@group/g, meta.subject)
      .replace(/@desc/g, meta.desc || 'Sin descripción')
      .replace(/@date/g, new Date().toLocaleDateString('es-PE', { timeZone: 'America/Lima' }))
      .replace(/@time/g, new Date().toLocaleTimeString('es-PE', { timeZone: 'America/Lima', hour: '2-digit', minute: '2-digit' }))
      .replace(/@bio/g, about)
    let pp = await conn.profilePictureUrl(m.sender, 'image').catch(() => 'https://telegra.ph/file/24fa902ead26340f3df2c.png')
    await conn.sendMessage(m.chat, {
      image: { url: pp },
      caption: `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *${isBye ? '💀 SAMURAI SE FUE' : '⚔️ ¡NUEVO SAMURAI!' }*\n┃⋄\n${final}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`,
      mentions: [m.sender]
    }, { quoted: m })
    return
  }
}

handler.help = ['welcome','setwelcome','setbye','verwelcome','welcometest']
handler.tags = ['grupo']
handler.command = ['welcome','setwelcome','setbye','verwelcome','welcometest','byetest']
handler.group = true
handler.admin = true
export default handler