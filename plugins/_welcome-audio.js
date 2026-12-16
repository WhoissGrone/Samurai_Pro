import fs from 'fs'
import path from 'path'

let handler = async (m, { conn, command, text, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  let cmd = command.toLowerCase()

  // ─── .setwelcomeaudio - responde a un audio / nota de voz ───
  if (cmd === 'setwelcomeaudio' || cmd === 'setaudio') {
    // Caso 1: pusiste un link de YouTube o link de audio
    if (text && text.startsWith('http')) {
      c.welcomeAudio = text
      return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *AUDIO WELCOME*\n┃⋄ ✅ Audio guardado por link:\n${text}\n┃⋄\n┃⋄ Ahora cuando entre alguien, se mandará este audio\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
    }
    // Caso 2: respondiste a un audio / nota de voz / video
    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || q.mimetype || ''
    if (!/audio|video|voice/.test(mime) && !q.isQuoted) {
      return conn.reply(m.chat, `⚔️ *COMO PONER EL AUDIO*\n\n1️⃣ Manda un audio / nota de voz al grupo\n2️⃣ Responde ese audio con:\n.setwelcomeaudio\n\nO también:\n.setwelcomeaudio https://youtube.com/...\n.setwelcomeaudio https://link-directo-del-audio.mp3`, m)
    }
    try {
      let media = await q.download()
      if (!media) return conn.reply(m.chat, `❌ No pude descargar ese audio, intenta de nuevo`, m)
      let dir = './media/welcome-audio'
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
      let fileName = `welcome-${m.chat.replace(/[^0-9]/g, '')}.ogg`
      let filePath = path.join(dir, fileName)
      fs.writeFileSync(filePath, media)
      c.welcomeAudio = filePath
      return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *AUDIO WELCOME*\n┃⋄ ✅ Audio guardado!\n┃⋄ Ahora cuando entre alguien, se mandará este audio + el mensaje\n┃⋄\n┃⋄ Para borrar: .delwelcomeaudio\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
    } catch (e) {
      console.log(e)
      return conn.reply(m.chat, `❌ Error guardando audio: ${e.message}`, m)
    }
  }

  // ─── .delwelcomeaudio - borra el audio ───
  if (cmd === 'delwelcomeaudio' || cmd === 'delaudio') {
    if (c.welcomeAudio && !c.welcomeAudio.startsWith('http') && fs.existsSync(c.welcomeAudio)) {
      try { fs.unlinkSync(c.welcomeAudio) } catch {}
    }
    delete c.welcomeAudio
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *AUDIO WELCOME*\n┃⋄ 🗑️ Audio eliminado\n┃⋄ Ya no se mandará audio cuando entre alguien\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
  }

  // ─── .verwelcomeaudio - ver si hay audio ───
  if (cmd === 'verwelcomeaudio' || cmd === 'veraudio') {
    if (!c.welcomeAudio) return conn.reply(m.chat, `⚔️ No hay audio de bienvenida guardado\nPon uno con .setwelcomeaudio respondiendo a un audio`, m)
    return conn.reply(m.chat, `⚔️ *AUDIO WELCOME*\n\n✅ Sí hay audio guardado:\n${c.welcomeAudio}\n\nPara probar, mete a alguien o usa .verwelcomeaudio`, m)
  }
}
handler.help = ['setwelcomeaudio','delwelcomeaudio','verwelcomeaudio']
handler.tags = ['grupo']
handler.command = ['setwelcomeaudio','setaudio','delwelcomeaudio','delaudio','verwelcomeaudio','veraudio']
handler.group = true
handler.admin = true
export default handler