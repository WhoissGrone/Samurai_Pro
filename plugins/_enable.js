import fs from 'fs'
import path from 'path'

let handler = async (m, { conn, command, text, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  if (c.welcome == null) c.welcome = true
  let cmd = command.toLowerCase()
  let txt = (text || '').toLowerCase().trim()

  // ─── .audiowelcome ───
  if (cmd === 'audiowelcome') {
    if (text && text.startsWith('http')) {
      c.welcomeAudio = text
      return conn.reply(m.chat, `🎧 *AUDIO WELCOME* ✅ Guardado por link:\n${text}`, m)
    }
    let q = m.quoted ? m.quoted : null
    if (!q) return conn.reply(m.chat, `🎧 *AUDIO WELCOME*\n\n1️⃣ Manda un audio / nota de voz al grupo\n2️⃣ Responde ese audio con:\n.audiowelcome\n\nO también:\n.audiowelcome https://link.mp3`, m)
    try {
      let media = null
      if (q.download) media = await q.download().catch(() => null)
      if (!media && conn.downloadMediaMessage) media = await conn.downloadMediaMessage(q).catch(() => null)
      if (!media) return conn.reply(m.chat, `❌ No pude descargar ese audio`, m)
      let dir = './media/welcome-audio'
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
      let filePath = path.join(dir, `welcome-${m.chat.replace(/[^0-9]/g, '')}.ogg`)
      fs.writeFileSync(filePath, media)
      c.welcomeAudio = filePath
      return conn.reply(m.chat, `🎧 *AUDIO WELCOME* ✅ Audio guardado!\n${filePath}`, m)
    } catch (e) { return conn.reply(m.chat, `❌ Error: ${e.message}`, m) }
  }

  if (cmd === 'audiobye') {
    if (text && text.startsWith('http')) { c.byeAudio = text; return conn.reply(m.chat, `🎧 *BYE AUDIO* ✅ Guardado por link`, m) }
    let q = m.quoted ? m.quoted : null
    if (!q) return conn.reply(m.chat, `🎧 Responde a un audio con .audiobye`, m)
    let media = await q.download().catch(() => null)
    let dir = './media/welcome-audio'
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    let filePath = path.join(dir, `bye-${m.chat.replace(/[^0-9]/g, '')}.ogg`)
    fs.writeFileSync(filePath, media)
    c.byeAudio = filePath
    return conn.reply(m.chat, `🎧 *BYE AUDIO* ✅ Guardado!`, m)
  }

  if (cmd === 'delaudio') {
    if (c.welcomeAudio && !c.welcomeAudio.startsWith('http') && fs.existsSync(c.welcomeAudio)) { try { fs.unlinkSync(c.welcomeAudio) } catch {} }
    delete c.welcomeAudio
    return conn.reply(m.chat, `🎧 *AUDIO* 🗑️ Audio eliminado`, m)
  }
  if (cmd === 'veraudio') {
    return conn.reply(m.chat, `🎧 *AUDIO WELCOME*\n\n📥 Entrada: ${c.welcomeAudio || 'Sin audio'}\n📤 Salida: ${c.byeAudio || 'Sin audio'}`, m)
  }
  if (cmd === 'verwelcome') {
    return conn.reply(m.chat, `⚔️ *WELCOME ACTUAL*\n\nEstado: ${c.welcome ? '✅ ON' : '❌ OFF'}\n📥 Bienvenida: ${c.welcomeText || c.sWelcome || 'Por defecto'}\n📤 Despedida: ${c.byeText || c.sBye || 'Por defecto'}\n🎧 Audio: ${c.welcomeAudio || 'Sin audio'}`, m)
  }
  if (['on','off','activar','desactivar','1','0'].includes(txt)) {
    c.welcome = ['on','activar','1'].includes(txt)
    return conn.reply(m.chat, `⚔️ *WELCOME* ${c.welcome ? '✅ ACTIVADO' : '❌ DESACTIVADO'}`, m)
  }
  return conn.reply(m.chat, `⚔️ *WELCOME*\n\nEstado: ${c.welcome ? '✅ ACTIVADO' : '❌ DESACTIVADO'}\n\n📝 .welcome on / off\n📝 .setwelcome Tu texto\n📝 .verwelcome\n\n🎧 .audiowelcome (responde a un audio)\n🎧 .audiowelcome https://link.mp3\n🎧 .delaudio\n🎧 .veraudio`, m)
}
handler.help = ['welcome','verwelcome','audiowelcome','audiobye','delaudio','veraudio']
handler.tags = ['grupo']
handler.command = ['welcome','verwelcome','audiowelcome','audiobye','delaudio','veraudio']
handler.group = true
handler.admin = true
export default handler