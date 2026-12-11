import { canLevelUp, xpRange } from '../lib/levelling.js'
import { createHash } from 'crypto'
import PhoneNumber from 'awesome-phonenumber'

let handler = async (m, { conn, usedPrefix, command }) => {
  let who = m.mentionedJid && m.mentionedJid[0] ? m.mentionedJid[0] : m.quoted ? m.quoted.sender : m.sender
  let bio = await conn.fetchStatus(who).catch(_ => 'undefined')
  let biot = bio.status?.toString() || 'Sin Info'
  let user = global.db.data.users[who]
  let pp = await conn.profilePictureUrl(who, 'image').catch(_ => './src/avatar_contact.png')
  let { name, exp, cookie, lastclaim, registered, regTime, age, level, role } = global.db.data.users[who]
  let { min, xp, max } = xpRange(user.level, global.multiplier)
  let username = conn.getName(who)
  let prem = global.prems.includes(who.split`@`[0])
  let sn = createHash('md5').update(who).digest('hex')

  let str = `
⚔️ *SAMURAI BOT - PERFIL* ⚔️

┏━━━━⊜ *INFO DEL SAMURAI*
┃⋄ 👤 *Nombre:* ${username}
┃⋄ 🥀 *Bio:* ${biot}
┃⋄ 📧 *Tag:* @${who.replace(/@.+/, '')}
┃⋄ #⃣ *Numero:* ${PhoneNumber('+' + who.replace('@s.whatsapp.net', '')).getNumber('international')}
┃⋄ 🔗 *Link:* wa.me/${who.split`@`[0]}
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━

┏━━━━⊜ *ESTADÍSTICAS*
┃⋄ 🍪 *Galletas:* ${cookie}
┃⋄ 📈 *Nivel:* ${level}
┃⋄ ✨ *Exp:* ${exp}
┃⋄ 🌟 *Exp nivel:* ${user.exp - min}/${xp}
┃⋄ 🗡️ *Rango:* ${role}
┃⋄ 🪪 *Premium:* ${prem ? 'Si' : 'No'}
┃⋄ 💾 *Ultimo claim:* ${lastclaim > 0 ? `${formatDate(lastclaim)}` : '×'}
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━

┏━━━━⊜ *REGISTRO*
┃⋄ 📇 *Registrado:* ${registered ? 'Si' : 'No'}
┃⋄ 🗓️ *Fecha:* ${registered ? `${formatDate(regTime)}` : '×'}
┃⋄ 🕒 *Hora:* ${registered ? `${formatHour(regTime)}` : '×'}
┃⋄ 👤 *Nombre:* ${registered ? `${name}` : '×'}
┃⋄ 👴 *Edad:* ${registered ? `${age} años` : '×'}
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim()

  try { await m.react('⚔️') } catch {}

  try {
    await conn.sendMessage(m.chat, { image: { url: pp }, caption: str, mentions: [who] }, { quoted: m })
  } catch {
    await conn.reply(m.chat, str, m, { mentions: [who] })
  }
}

handler.help = ['perfil', 'perfil *@user*']
handler.tags = ['group']
handler.command = /^(perfil|profile)$/i
handler.register = false

export default handler

function formatDate(n, locale = 'es-US') {
  let d = new Date(n)
  return d.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

function formatHour(n, locale = 'en-US') {
  let d = new Date(n)
  return d.toLocaleString(locale, {
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: true
  })
}