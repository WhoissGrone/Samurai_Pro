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

// ─── NUEVO: MANDA EL AUDIO DE BIENVENIDA SI HAY UNO GUARDADO ───
export async function sendWelcomeAudio(conn, chatId, chat) {
  try {
    if (!chat?.welcomeAudio) return
    let audio = chat.welcomeAudio
    // Si es link de YouTube / link directo, lo manda como audio por URL
    if (typeof audio === 'string' && audio.startsWith('http')) {
      await conn.sendMessage(chatId, { audio: { url: audio }, mimetype: 'audio/mp4', ptt: true })
      return
    }
    // Si es archivo guardado en el bot
    let fs = await import('fs')
    if (fs.existsSync(audio)) {
      await conn.sendMessage(chatId, { audio: fs.readFileSync(audio), mimetype: 'audio/mp4', ptt: true })
    }
  } catch (e) { console.log('[WELCOME-AUDIO ERROR]', e) }
}
export default buildWelcome