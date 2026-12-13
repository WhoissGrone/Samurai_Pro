// ⚔️ CONFIG ENABLE - VERSIÓN DEBUG, TIENE QUE JALAR SI O SI

let handler = async (m, { conn, usedPrefix, command, args, text }) => {
  console.log('[ENABLE] Se ejecutó:', command, 'args:', args, 'text:', text, 'chat:', m.chat)

  try {
    const head = `⚔️ *SAMURAI BOT* ⚔️\n\n`
    const footer = `\n\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`

    // ✅ Sin group, sin admin, para probar. Después lo pones si quieres.
    if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
    let chat = global.db.data.chats[m.chat]

    const funcs = ['welcome', 'antiver', 'autosticker', 'antifakes']

    // .enable welcome / .disable welcome
    let feature = args[0]?.toLowerCase()
    let isOn = command === 'enable' || command === 'on' || command === 'activar'

    if (feature) {
      if (!funcs.includes(feature)) {
        return conn.reply(m.chat, `${head}No existe "${feature}"\nDisponibles: ${funcs.join(', ')}\n${footer}`, m)
      }
      chat[feature] = isOn
      return conn.reply(m.chat, `${head}┏━━━━⊜ *${feature.toUpperCase()}*\n┃⋄ ${isOn ? '✅ ACTIVADO' : '❌ DESACTIVADO'}\n${footer}`, m)
    }

    // .enable solo = lista
    let txt = `${head}┏━━━━⊜ *CONFIGURACIÓN*\n`
    for (let f of funcs) {
      txt += `┃⋄ ${chat[f] ? '✅ ON' : '❌ OFF'} - ${f}\n`
      txt += `┃⋄ ${usedPrefix}enable ${f} / ${usedPrefix}disable ${f}\n┃\n`
    }
    txt += `${footer}`
    return conn.reply(m.chat, txt, m)

  } catch (e) {
    console.log('[ENABLE ERROR]', e)
    return conn.reply(m.chat, `Error enable: ${e.message}`, m)
  }
}

handler.help = ['enable', 'disable']
handler.tags = ['config']
handler.command = /^(enable|disable|on|off)$/i
// ✅ QUITAMOS ESTO PARA PROBAR:
// handler.group = true
// handler.admin = true
handler.register = false

export default handler