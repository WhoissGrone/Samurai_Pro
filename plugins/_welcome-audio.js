import { setWelcomeAudioLink, setByeAudioLink, saveWelcomeAudio, delWelcomeAudio, delByeAudio } from './welcome.js'

let handler = async (m, { conn, command, text, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  c.chatId = m.chat
  let cmd = command.toLowerCase()

  // ─── .audiowelcome - GUARDA AUDIO DE ENTRADA ───
  if (cmd === 'audiowelcome') {
    // Caso 1: pusiste link
    if (text && text.startsWith('http')) {
      setWelcomeAudioLink(c, text)
      return conn.reply(m.chat, `🎧 *AUDIO WELCOME* ✅ Guardado por link:\n${text}\n\nAhora cuando entre alguien sonará este audio`, m)
    }

    // Caso 2: respondiste a un audio / nota de voz
    let q = m.quoted ? m.quoted : null
    if (!q) return conn.reply(m.chat, `🎧 *AUDIO WELCOME*\n\n1️⃣ Manda un audio / nota de voz al grupo\n2️⃣ Responde ese audio con:\n.audiowelcome\n\nO también:\n.audiowelcome https://link.mp3`, m)

    try {
      let media = null
      if (q.download) media = await q.download().catch(() => null)
      if (!media && conn.downloadMediaMessage) media = await conn.downloadMediaMessage(q).catch(() => null)
      if (!media) return conn.reply(m.chat, `❌ No pude descargar ese audio, manda el audio de nuevo y responde con .audiowelcome`, m)

      let file = saveWelcomeAudio(c, media, 'welcome')
      return conn.reply(m.chat, `🎧 *AUDIO WELCOME* ✅ Audio guardado!\n${file}\n\nAhora cuando entre alguien sonará este audio + el mensaje`, m)
    } catch (e) {
      console.log(e)
      return conn.reply(m.chat, `❌ Error: ${e.message}`, m)
    }
  }

  // ─── .audiobye - AUDIO DE SALIDA ───
  if (cmd === 'audiobye') {
    if (text && text.startsWith('http')) { setByeAudioLink(c, text); return conn.reply(m.chat, `🎧 *BYE AUDIO* ✅ Guardado por link`, m) }
    let q = m.quoted ? m.quoted : null
    if (!q) return conn.reply(m.chat, `🎧 Responde a un audio con .audiobye`, m)
    let media = await q.download().catch(() => null)
    let file = saveWelcomeAudio(c, media, 'bye')
    return conn.reply(m.chat, `🎧 *BYE AUDIO* ✅ Guardado!\n${file}`, m)
  }

  // ─── .delaudio - BORRA ───
  if (cmd === 'delaudio') { delWelcomeAudio(c); return conn.reply(m.chat, `🎧 *AUDIO* 🗑️ Audio de bienvenida eliminado`, m) }
  if (cmd === 'delaudiobye') { delByeAudio(c); return conn.reply(m.chat, `🎧 *AUDIO* 🗑️ Audio de despedida eliminado`, m) }

  // ─── .veraudio - VER ───
  if (cmd === 'veraudio') {
    return conn.reply(m.chat, `🎧 *AUDIO WELCOME*\n\n📥 Entrada: ${c.welcomeAudio || 'Sin audio'}\n📤 Salida: ${c.byeAudio || 'Sin audio'}`, m)
  }
}
handler.help = ['audiowelcome','audiobye','delaudio','veraudio']
handler.tags = ['grupo']
handler.command = ['audiowelcome','audiobye','delaudio','delaudiobye','veraudio']
handler.group = true
handler.admin = true
export default handler