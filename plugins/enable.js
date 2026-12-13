let handler = async (m, { conn, usedPrefix, command, args, text }) => {
  const head = `⚔️ *SAMURAI BOT* ⚔️\n\n`
  const footer = `\n\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`

  let chat = global.db.data.chats[m.chat]
  if (!chat) chat = global.db.data.chats[m.chat] = {}

  const funcs = [
    { id: 'welcome', name: '👋 Welcome' },
    { id: 'antiver', name: '👁️ Antiver' },
    { id: 'autosticker', name: '🎨 Autosticker' },
    { id: 'antifakes', name: '🚫 Antifakes' },
  ]

  // ═══════════ .on welcome / .off welcome ═══════════
  // ✅ FIX: usamos args, no m.text
  let feature = args[0]?.toLowerCase()?.trim()

  if (feature) {
    let found = funcs.find(f => f.id === feature)
    if (!found) return conn.reply(m.chat, `${head}┏━━━━⊜ *ERROR*\n┃⋄ ⚠️ No existe "${feature}"\n┃⋄ Usa: ${usedPrefix}on\n${footer}`, m)

    let isOn = ['on', 'enable', 'activar'].includes(command)
    chat[feature] = isOn

    // Mensaje simple para que SIEMPRE funcione, aunque fallen los botones
    let txt = `${head}┏━━━━⊜ *${found.name.toUpperCase()}*\n┃⋄ ${isOn ? '✅ ACTIVADO' : '❌ DESACTIVADO'}\n┃⋄ Estado guardado correctamente\n┃\n┃⋄ Para ver todos: ${usedPrefix}on\n${footer}`
    return conn.reply(m.chat, txt, m)
  }

  // ═══════════ .on SIN NADA = LISTA ═══════════
  let txt = `${head}┏━━━━⊜ *CONFIGURACIÓN*\n`
  for (let f of funcs) {
    let estado = chat[f.id] ? '✅ ON' : '❌ OFF'
    txt += `┃⋄ ${estado} - ${f.name}\n`
    txt += `┃⋄ ${usedPrefix}${chat[f.id] ? 'off' : 'on'} ${f.id}\n┃\n`
  }
  txt += `┃⋄ Escribe el comando para cambiar\n${footer}`

  // Intentamos con botones, si tu versión no los soporta, manda texto
  try {
    let buttons = funcs.map(f => {
      let isOn = chat[f.id]
      return {
        buttonId: `${usedPrefix}${isOn ? 'off' : 'on'} ${f.id}`,
        buttonText: { displayText: `${isOn ? '❌ Apagar' : '✅ Activar'} ${f.name}` },
        type: 1
      }
    })

    await conn.sendMessage(m.chat, {
      text: txt,
      footer: 'Samurai Bot ⚔️',
      buttons: buttons,
      headerType: 1
    }, { quoted: m })
  } catch (e) {
    console.log('Botones no soportados, mando texto:', e.message)
    await conn.reply(m.chat, txt, m)
  }
}

handler.help = ['on', 'off <funcion>']
handler.tags = ['config']
handler.command = /^(on|off|enable|disable|activar|desactivar)$/i
handler.group = true
handler.admin = true
handler.register = false

export default handler