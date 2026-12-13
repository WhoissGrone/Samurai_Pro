let handler = async (m, { conn, command, text, args, usedPrefix }) => {
  const head = `⚔️ *SAMURAI BOT* ⚔️\n\n`
  const footer = `\n\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`

  // Lista de funciones que se pueden activar
  const funcs = ['autosticker']

  let chat = global.db.data.chats[m.chat]
  if (!chat) chat = global.db.data.chats[m.chat] = {}

  // .on / .off sin nada = muestra lista
  if (!text) {
    let msg = `${head}┏━━━━⊜ *FUNCIONES*\n`
    for (let f of funcs) {
      let estado = chat[f] ? '✅ ON' : '❌ OFF'
      msg += `┃⋄ ${estado} - ${f}\n`
    }
    msg += `┃\n┃⋄ Para activar:\n┃⋄ ${usedPrefix}on autosticker\n┃⋄ ${usedPrefix}off autosticker\n${footer}`
    return conn.reply(m.chat, msg, m)
  }

  let feature = text.toLowerCase().trim().split(' ')[0]
  if (!funcs.includes(feature)) return conn.reply(m.chat, `${head}┏━━━━⊜ *ERROR*\n┃⋄ ⚠️ Función "${feature}" no existe\n┃⋄ Disponibles: ${funcs.join(', ')}\n${footer}`, m)

  let isOn = command === 'on' || command === 'enable' || command === 'activar'
  chat[feature] = isOn

  return conn.reply(m.chat, `${head}┏━━━━⊜ *${feature.toUpperCase()}*\n┃⋄ ${isOn ? '✅ ACTIVADO' : '❌ DESACTIVADO'}\n┃⋄ ${isOn ? 'Ahora todo foto/video se hará sticker' : 'Ya no se harán stickers automáticos'}\n${footer}`, m)
}

handler.help = ['on <funcion>', 'off <funcion>']
handler.tags = ['config']
handler.command = /^(on|off|enable|disable|activar|desactivar)$/i
handler.group = true
handler.admin = true
handler.register = false

export default handler