let handler = async (m, { conn, isAdmin, isOwner, args, usedPrefix, command }) => {
  if (!(isAdmin || isOwner)) {
    global.dfail('admin', m, conn)
    throw false
  }
  let isClose = {
    'open': 'not_announcement',
    'buka': 'not_announcement',
    'on': 'not_announcement',
    '1': 'not_announcement',
    'close': 'announcement',
    'tutup': 'announcement',
    'off': 'announcement',
    '0': 'announcement',
  }[(args[0] || '')]

  if (isClose === undefined) {
    await m.reply(`
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_Elige una opción, samurai._*

┏━━━━⊜ *GRUPO TEMPORAL*
┃⋄ 🔓 ${usedPrefix + command} open 1
┃⋄ 🔒 ${usedPrefix + command} close 1
┃⋄ 🗡️ Ejemplo: ${usedPrefix + command} close 1
┃⋄ ⏰ Para cerrar el grupo una hora
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim())
    throw false
  }

  let timeoutset = 86400000 * args[1] / 24

  await conn.groupSettingUpdate(m.chat, isClose)

  try { await m.react(isClose === 'announcement' ? '🔒' : '🔓') } catch {}

  await m.reply(`
⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *GRUPO ${isClose == 'announcement' ? 'CERRADO 🔒' : 'ABIERTO 🔓'}*
┃⋄ ${args[1] ? `⏰ Durante: *${clockString(timeoutset)}*` : '⏰ Sin tiempo, hasta que lo cambies'}
┃⋄ 🗡️ Orden impuesta por el Samurai
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim())

  if (args[1]) {
    setTimeout(async () => {
      await conn.groupSettingUpdate(m.chat, `${isClose == 'announcement' ? 'not_announcement' : 'announcement'}`)
      await conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *TIEMPO TERMINADO*
┃⋄ ${isClose == 'not_announcement' ? '🔒 El grupo ha sido cerrado, ¡ahora solo los admins pueden hablar!' : '🔓 El grupo se ha abierto, ¡ahora todos pueden hablar!'}
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim())
    }, timeoutset)
  }
}

handler.help = ['grouptime *<open/close>* *<número>*']
handler.tags = ['group']
handler.command = /^(grouptime|gctime)$/i
handler.botAdmin = true
handler.group = true
handler.register = false

export default handler

function clockString(ms) {
  let h = Math.floor(ms / 3600000)
  let m = Math.floor(ms / 60000) % 60
  let s = Math.floor(ms / 1000) % 60
  return [h, m, s].map(v => v.toString().padStart(2, 0)).join(':')
}