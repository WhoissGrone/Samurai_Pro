let handler = async (m, { conn, text, args, usedPrefix, command }) => {

  if (!args[0]) throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_Ingresa un texto para iniciar la encuesta, samurai._*

┏━━━━⊜ *USO*
┃⋄ ${usedPrefix + command} ¿Te gusta el bot?|Si|No
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim()

  if (!text.includes('|')) throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_Separa las opciones con | , samurai._*

┏━━━━⊜ *USO*
┃⋄ ${usedPrefix + command} ¿Te gusta el bot?|Si|No
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim()

  let a = []
  let b = text.split('|')
  for (let c = 0; c < b.length; c++) {
    a.push([b[c]])
  }

  try { await m.react('📊') } catch {}

  return conn.sendPoll(m.chat, `⚔️ *SAMURAI BOT - ENCUESTA* ⚔️\n\n📊 *Encuesta:*\n\n${b[0]}`, a.slice(1), m)
}

handler.help = ['encuesta <text|text2>']
handler.tags = ['group']
handler.command = ['poll', 'encuesta']
handler.group = true
handler.register = false

export default handler