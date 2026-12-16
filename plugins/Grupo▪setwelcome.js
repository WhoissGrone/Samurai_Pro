import { setWelcomeAudioLink, setByeAudioLink, saveWelcomeAudio, delWelcomeAudio, delByeAudio } from './welcome.js'
let handler = async (m, { conn, command, text, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  c.chatId = m.chat
  let cmd = command.toLowerCase()

  // ─── .audio / .welcomeaudio - GUARDA AUDIO DE ENTRADA ───
  if (cmd === 'audio' || cmd === 'welcomeaudio' || cmd === 'setaudio' || cmd === 'setwelcomeaudio') {
    // Si pusiste link
    if (text && text.startsWith('http')) {
      setWelcomeAudioLink(c, text)
      return conn.reply(m.chat, `🎧 *WELCOME AUDIO* ✅ Guardado por link:\n${text}\n\nAhora cuando entre alguien sonará este audio`, m)
    }
    // Si respondiste a un audio / nota de voz
    let q = m.quoted ? m.quoted : m
    if (!q.download) return conn.reply(m.chat, `🎧 *COMO PONER EL AUDIO*\n\n1️⃣ Manda un audio / nota de voz al grupo\n2️⃣ Responde ese audio con:\n.audio\n\nO también:\n.audio https://link-del-audio.mp3\n.welcomeaudio https://youtube.com/...`, m)
    let media = await q.download()
    if (!media) return conn.reply(m.chat, `❌ No pude descargar ese audio`, m)
    let file = saveWelcomeAudio(c, media, 'welcome')
    return conn.reply(m.chat, `🎧 *WELCOME AUDIO* ✅ Audio guardado!\n${file}\n\nAhora cuando entre alguien sonará este audio`, m)
  }

  // ─── .audiobye / .welcomebyeaudio - AUDIO DE SALIDA ───
  if (cmd === 'audiobye' || cmd === 'welcomebyeaudio' || cmd === 'setbyeaudio') {
    if (text && text.startsWith('http')) { setByeAudioLink(c, text); return conn.reply(m.chat, `🎧 *BYE AUDIO* ✅ Guardado por link`, m) }
    let q = m.quoted ? m.quoted : m
    let media = await q.download()
    let file = saveWelcomeAudio(c, media, 'bye')
    return conn.reply(m.chat, `🎧 *BYE AUDIO* ✅ Audio de despedida guardado!\n${file}`, m)
  }

  // ─── .delaudio - BORRA AUDIO DE ENTRADA ───
  if (cmd === 'delaudio' || cmd === 'delwelcomeaudio') {
    delWelcomeAudio(c)
    return conn.reply(m.chat, `🎧 *AUDIO* 🗑️ Audio de bienvenida eliminado`, m)
  }

  // ─── .delaudiobye - BORRA AUDIO DE SALIDA ───
  if (cmd === 'delaudiobye' || cmd === 'delbyeaudio') {
    delByeAudio(c)
    return conn.reply(m.chat, `🎧 *AUDIO* 🗑️ Audio de despedida eliminado`, m)
  }

  // ─── .veraudio - VER SI HAY AUDIO ───
  if (cmd === 'veraudio' || cmd === 'verwelcomeaudio') {
    return conn.reply(m.chat, `🎧 *WELCOME AUDIO*\n\n📥 Entrada: ${c.welcomeAudio || 'Sin audio'}\n📤 Salida: ${c.byeAudio || 'Sin audio'}`, m)
  }
}
handler.help = ['audio','welcomeaudio','audiobye','delaudio','veraudio']
handler.tags = ['grupo']
handler.command = ['audio','welcomeaudio','setaudio','setwelcomeaudio','audiobye','welcomebyeaudio','setbyeaudio','delaudio','delwelcomeaudio','delaudiobye','delbyeaudio','veraudio','verwelcomeaudio']
handler.group = true
handler.admin = true
export default handler