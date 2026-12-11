let handler = async (m, { conn }) => {
  let teks = `⚔️ *SAMURAI BOT* ⚔️\n\n🕒 *Tiempo Activo:*\n┃⋄ ${clockString(process.uptime() * 1000)}\n\n_Samurai sigue en pie 🗡️_`

  try { await m.react('⚔️') } catch {}

  await conn.reply(m.chat, teks, m)
}

handler.help = ['runtime']
handler.tags = ['info']
handler.command = ['runtime', 'uptime', 'tiempoactivo']
export default handler

function clockString(ms) {
  let d = isNaN(ms) ? '--' : Math.floor(ms / 86400000)
  let h = isNaN(ms) ? '--' : Math.floor(ms / 3600000) % 24
  let m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60
  let s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60
  let txt = `${d > 0 ? d + ' día(s) ' : ''}${[h, m, s].map(v => v.toString().padStart(2, 0)).join(':')}`
  return txt
}