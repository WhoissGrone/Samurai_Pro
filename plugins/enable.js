let handler = async (m, { conn, usedPrefix, command }) => {
  const head = `⚔️ *SAMURAI BOT* ⚔️\n\n`
  const footer = `\n\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`

  let chat = global.db.data.chats[m.chat]
  if (!chat) chat = global.db.data.chats[m.chat] = {}

  // ═══════════ LISTA DE FUNCIONES ═══════════
  const funcs = [
    { id: 'welcome', name: '👋 Welcome', desc: 'Bienvenida / Despedida' },
    { id: 'antiver', name: '👁️ Antiver', desc: 'Ver una vez / Ver una vez 2' },
    { id: 'autosticker', name: '🎨 Autosticker', desc: 'Foto/Video 7s = Sticker' },
    { id: 'antifakes', name: '🚫 Antifakes', desc: 'Saca números raros / fakes' },
  ]

  // ═══════════ .on SIN NADA = MUESTRA BOTONES ═══════════
  if (!m.text || !m.text.split(' ')[1]) {
    let txt = `${head}┏━━━━⊜ *CONFIGURACIÓN*\n`
    for (let f of funcs) {
      let estado = chat[f.id] ? '✅ ON' : '❌ OFF'
      txt += `┃⋄ ${estado} - ${f.name}\n┃⋄ ${f.desc}\n┃\n`
    }
    txt += `┃⋄ Toca un botón para activar / desactivar\n${footer}`

    let buttons = funcs.map(f => {
      let isOn = chat[f.id]
      return {
        buttonId: `${usedPrefix}${isOn ? 'off' : 'on'} ${f.id}`,
        buttonText: { displayText: `${isOn ? '❌ Apagar' : '✅ Activar'} ${f.name}` },
        type: 1
      }
    })

    // Botón extra para ver todo
    buttons.push({
      buttonId: `${usedPrefix}menu`,
      buttonText: { displayText: '📋 Menú' },
      type: 1
    })

    return await conn.sendMessage(m.chat, {
      text: txt,
      footer: 'Samurai Bot ⚔️',
      buttons,
      headerType: 1
    }, { quoted: m })
  }

  // ═══════════ .on <funcion> / .off <funcion> ═══════════
  let feature = m.text.split(' ')[1]?.toLowerCase().trim()
  let found = funcs.find(f => f.id === feature)

  if (!found) {
    return conn.reply(m.chat, `${head}┏━━━━⊜ *ERROR*\n┃⋄ ⚠️ Función "${feature}" no existe\n┃⋄ Usa: ${usedPrefix}on para ver la lista\n${footer}`, m)
  }

  let isOn = ['on', 'enable', 'activar'].includes(command)
  chat[feature] = isOn

  // Después de activar/desactivar, vuelve a mostrar los botones actualizados
  let txt2 = `${head}┏━━━━⊜ *${found.name.toUpperCase()}*\n┃⋄ ${isOn ? '✅ ACTIVADO' : '❌ DESACTIVADO'}\n┃⋄ ${found.desc}\n┃\n┃⋄ Toca otro botón si quieres cambiar otra cosa\n${footer}`

  let buttons2 = funcs.map(f => {
    let on = chat[f.id]
    return {
      buttonId: `${usedPrefix}${on ? 'off' : 'on'} ${f.id}`,
      buttonText: { displayText: `${on ? '❌ Apagar' : '✅ Activar'} ${f.name}` },
      type: 1
    }
  })

  return await conn.sendMessage(m.chat, {
    text: txt2,
    footer: 'Samurai Bot ⚔️',
    buttons: buttons2,
    headerType: 1
  }, { quoted: m })
}

handler.help = ['on', 'off <funcion>']
handler.tags = ['config']
handler.command = /^(on|off|enable|disable|activar|desactivar)$/i
handler.group = true
handler.admin = true
handler.register = false

export default handler