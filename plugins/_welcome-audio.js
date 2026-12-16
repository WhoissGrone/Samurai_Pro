import fs from 'fs'
import path from 'path'
let handler = async (m, { conn, command, text, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  let cmd = command.toLowerCase()

  if (cmd === 'setwelcomeaudio' || cmd === 'setaudio') {
    if (text && text.startsWith('http')) {
      c.welcomeAudio = text
      return conn.reply(m.chat, `⚔️ *AUDIO WELCOME* ✅ Guardado por link:\n${text}`, m)
    }
    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || q.mimetype || ''
    if (!/audio|video/.test(mime) && !q.download) return conn.reply(m.chat, `⚔️ Responde a un audio / nota de voz con .setwelcomeaudio\nO: .setwelcomeaudio https://link-del-audio.mp3`, m)
    try {
      let media = await q.download()
      if (!media) return conn.reply(m.chat, `❌ No pude descargar ese audio`, m)
      let dir = './media/welcome-audio'
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
      let filePath = path.join(dir, `welcome-${m.chat.replace(/[^0-9]/g, '')}.ogg`)
      fs.writeFileSync(filePath, media)
      c.welcomeAudio = filePath
      return conn.reply(m.chat, `⚔️ *AUDIO WELCOME* ✅ Audio guardado!\nAhora cuando entre alguien sonará este audio`, m)
    } catch (e) { return conn.reply(m.chat, `❌ Error: ${e.message}`, m) }
  }
  if (cmd === 'setbyeaudio' || cmd === 'setaudiobye') {
    if (text && text.startsWith('http')) { c.byeAudio = text; return conn.reply(m.chat, `⚔️ *AUDIO BYE* ✅ Guardado por link`, m) }
    let q = m.quoted ? m.quoted : m
    try {
      let media = await q.download()
      let dir = './media/welcome-audio'
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
      let filePath = path.join(dir, `bye-${m.chat.replace(/[^0-9]/g, '')}.ogg`)
      fs.writeFileSync(filePath, media)
      c.byeAudio = filePath
      return conn.reply(m.chat, `⚔️ *AUDIO BYE* ✅ Audio de despedida guardado!`, m)
    } catch (e) { return conn.reply(m.chat, `❌ Error: ${e.message}`, m) }
  }
  if (cmd === 'delwelcomeaudio' || cmd === 'delaudio') {
    if (c.welcomeAudio && !c.welcomeAudio.startsWith('http') && fs.existsSync(c.welcomeAudio)) { try { fs.unlinkSync(c.welcomeAudio) } catch {} }
    delete c.welcomeAudio
    return conn.reply(m.chat, `⚔️ *AUDIO* 🗑️ Audio de bienvenida eliminado`, m)
  }
  if (cmd === 'delbyeaudio') {
    if (c.byeAudio && !c.byeAudio.startsWith('http') && fs.existsSync(c.byeAudio)) { try { fs.unlinkSync(c.byeAudio) } catch {} }
    delete c.byeAudio
    return conn.reply(m.chat, `⚔️ *AUDIO* 🗑️ Audio de despedida eliminado`, m)
  }
  if (cmd === 'verwelcomeaudio' || cmd === 'veraudio') {
    return conn.reply(m.chat, `⚔️ *AUDIO WELCOME*\n\n📥 Entrada: ${c.welcomeAudio || 'Sin audio'}\n📤 Salida: ${c.byeAudio || 'Sin audio'}`, m)
  }
}
handler.help = ['setwelcomeaudio','setbyeaudio','delwelcomeaudio','verwelcomeaudio']
handler.tags = ['grupo']
handler.command = ['setwelcomeaudio','setaudio','setbyeaudio','setaudiobye','delwelcomeaudio','delaudio','delbyeaudio','verwelcomeaudio','veraudio']
handler.group = true
handler.admin = true
export default handler