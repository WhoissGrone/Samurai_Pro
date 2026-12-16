import fs from 'fs'
import path from 'path'

// ─── LÓGICA: ARMA EL MENSAJE ───
export function buildWelcome({ texto, user, meta, about, titulo }) {
  let date = new Date().toLocaleDateString('es-PE', { timeZone: 'America/Lima' })
  let time = new Date().toLocaleTimeString('es-PE', { timeZone: 'America/Lima', hour: '2-digit', minute: '2-digit' })
  let final = texto
    .replace(/@user/g, `@${user.split('@')[0]}`)
    .replace(/@count/g, meta.participants.length)
    .replace(/@group/g, meta.subject)
    .replace(/@desc/g, meta.desc || 'Sin descripción')
    .replace(/@date/g, date)
    .replace(/@time/g, time)
    .replace(/@bio/g, about || 'Sin bio')
  return `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *${titulo}*\n┃⋄\n${final}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`
}

export async function getWelcomeData(conn, chatId, user) {
  let meta = await conn.groupMetadata(chatId).catch(() => ({ participants: [], subject: 'Grupo', desc: '' }))
  let pp = await conn.profilePictureUrl(user, 'image').catch(() => 'https://telegra.ph/file/24fa902ead26340f3df2c.png')
  let about = (await conn.fetchStatus(user).catch(() => null) || {}).status || 'Sin bio'
  return { meta, pp, about }
}

// ─── LÓGICA: SETWELCOME / SETBYE ───
export function setWelcomeText(chat, text) {
  chat.welcomeText = text
  chat.sWelcome = text
  return text
}
export function setByeText(chat, text) {
  chat.byeText = text
  chat.sBye = text
  return text
}
export function delWelcomeText(chat) {
  delete chat.welcomeText
  chat.sWelcome = ''
}
export function delByeText(chat) {
  delete chat.byeText
  chat.sBye = ''
}
export function delAllWelcome(chat) {
  delWelcomeText(chat)
  delByeText(chat)
}

// ─── LÓGICA: SETWELCOMEAUDIO / SETBYEAUDIO ───
export function setWelcomeAudioLink(chat, link) {
  chat.welcomeAudio = link
  return link
}
export function setByeAudioLink(chat, link) {
  chat.byeAudio = link
  return link
}
export function saveWelcomeAudio(chat, media, tipo = 'welcome') {
  let dir = './media/welcome-audio'
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  let fileName = tipo === 'bye'
    ? `bye-${chat._id || Date.now()}.ogg`
    : `welcome-${chat._id || Date.now()}.ogg`
  // Si el chat tiene id de grupo, usamos ese para que no se mezcle
  if (chat.chatId) fileName = tipo === 'bye' ? `bye-${chat.chatId.replace(/[^0-9]/g, '')}.ogg` : `welcome-${chat.chatId.replace(/[^0-9]/g, '')}.ogg`
  let filePath = path.join(dir, fileName)
  fs.writeFileSync(filePath, media)
  if (tipo === 'bye') chat.byeAudio = filePath
  else chat.welcomeAudio = filePath
  return filePath
}
export function delWelcomeAudio(chat) {
  if (chat.welcomeAudio && !chat.welcomeAudio.startsWith('http') && fs.existsSync(chat.welcomeAudio)) { try { fs.unlinkSync(chat.welcomeAudio) } catch {} }
  delete chat.welcomeAudio
}
export function delByeAudio(chat) {
  if (chat.byeAudio && !chat.byeAudio.startsWith('http') && fs.existsSync(chat.byeAudio)) { try { fs.unlinkSync(chat.byeAudio) } catch {} }
  delete chat.byeAudio
}
export async function sendWelcomeAudio(conn, chatId, audioPath) {
  try {
    if (!audioPath) return
    if (typeof audioPath === 'string' && audioPath.startsWith('http')) {
      await conn.sendMessage(chatId, { audio: { url: audioPath }, mimetype: 'audio/mp4', ptt: true })
    } else if (fs.existsSync(audioPath)) {
      await conn.sendMessage(chatId, { audio: fs.readFileSync(audioPath), mimetype: 'audio/mp4', ptt: true })
    }
  } catch (e) { console.log('[WELCOME-AUDIO ERROR]', e) }
}

export default buildWelcome