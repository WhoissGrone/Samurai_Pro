import fs from 'fs'
import path from 'path'

let handler = async (m, { conn, command, text, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  if (c.welcome == null) c.welcome = true
  let cmd = command.toLowerCase()
  let txt = (text || '').toLowerCase().trim()

  const guardarAudio = async (tipo) => {
    if (text && text.startsWith('http')) {
      if (tipo === 'welcome') { c.welcomeAudio = text; c.welcomeAudioMime = 'audio/mpeg' }
      else { c.byeAudio = text; c.byeAudioMime = 'audio/mpeg' }
      return conn.reply(m.chat, `🎧 *${tipo === 'welcome' ? 'AUDIO WELCOME' : 'AUDIO BYE'}* ✅ Guardado por link`, m)
    }
    let q = m.quoted ? m.quoted : null
    if (!q) {
      let nombre = tipo === 'welcome' ? '.audiowelcome' : '.audiobye'
      return conn.reply(m.chat, `🎧 *${tipo === 'welcome' ? 'AUDIO WELCOME' : 'AUDIO BYE'}*\n\n1️⃣ Manda un audio / o pon .play algo\n2️⃣ Responde ese audio con:\n${nombre}\n\nO también:\n${nombre} https://link.mp3`, m)
    }
    try {
      let mime = q.mimetype || q.msg?.mimetype || 'audio/mpeg'
      let ext = 'mp3'
      if (mime.includes('ogg') || mime.includes('opus')) ext = 'ogg'
      if (mime.includes('wav')) ext = 'wav'
      if (mime.includes('mp4') || mime.includes('m4a') || mime.includes('mpeg') || mime.includes('mp3')) ext = 'mp3'
      let media = null
      if (q.download) media = await q.download().catch(() => null)
      if (!media && conn.downloadMediaMessage) media = await conn.downloadMediaMessage(q).catch(() => null)
      if (!media) return conn.reply(m.chat, `❌ No pude descargar ese audio`, m)
      let dir = './media/welcome-audio'
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
      let id = m.chat.replace(/[^0-9]/g, '') || Date.now()
      let fileName = tipo === 'welcome' ? `welcome-${id}.${ext}` : `bye-${id}.${ext}`
      let filePath = path.join(dir, fileName)
      fs.writeFileSync(filePath, media)
      if (tipo === 'welcome') { c.welcomeAudio = filePath; c.welcomeAudioMime = mime }
      else { c.byeAudio = filePath; c.byeAudioMime = mime }
      return conn.reply(m.chat, `🎧 *${tipo === 'welcome' ? 'AUDIO WELCOME' : 'AUDIO BYE'}* ✅ Audio guardado!\n\nFormato: ${mime}\nArchivo: ${filePath}\n\n${tipo === 'welcome' ? 'Ahora cuando entre alguien sonará este audio' : 'Ahora cuando se salga alguien sonará este audio'}`, m)
    } catch (e) { return conn.reply(m.chat, `❌ Error: ${e.message}`, m) }
  }

  if (cmd === 'audiowelcome') return guardarAudio('welcome')
  if (cmd === 'audiobye') return guardarAudio('bye')

  if (cmd === 'delaudio') {
    if (c.welcomeAudio && !c.welcomeAudio.startsWith('http') && fs.existsSync(c.welcomeAudio)) { try { fs.unlinkSync(c.welcomeAudio) } catch {} }
    delete c.welcomeAudio; delete c.welcomeAudioMime
    return conn.reply(m.chat, `🎧 *AUDIO WELCOME* 🗑️ Audio de entrada eliminado`, m)
  }
  if (cmd === 'delaudiobye') {
    if (c.byeAudio && !c.byeAudio.startsWith('http') && fs.existsSync(c.byeAudio)) { try { fs.unlinkSync(c.byeAudio) } catch {} }
    delete c.byeAudio; delete c.byeAudioMime
    return conn.reply(m.chat, `🎧 *AUDIO BYE* 🗑️ Audio de salida eliminado`, m)
  }
  if (cmd === 'veraudio') {
    return conn.reply(m.chat, `🎧 *AUDIO WELCOME + AUDIO BYE*\n\n📥 Entrada (.audiowelcome):\n${c.welcomeAudio || 'Sin audio'}\nFormato: ${c.welcomeAudioMime || '-'}\n\n📤 Salida (.audiobye):\n${c.byeAudio || 'Sin audio'}\nFormato: ${c.byeAudioMime || '-'}`, m)
  }
  if (cmd === 'verwelcome') {
    return conn.reply(m.chat, `⚔️ *WELCOME ACTUAL*\n\nEstado: ${c.welcome ? '✅ ON' : '❌ OFF'}\n📥 Bienvenida: ${c.welcomeText || c.sWelcome || 'Por defecto'}\n📤 Despedida: ${c.byeText || c.sBye || 'Por defecto'}\n🎧 Audio Welcome: ${c.welcomeAudio || 'Sin audio'}\n🎧 Audio Bye: ${c.byeAudio || 'Sin audio'}`, m)
  }
  if (['on','off','activar','desactivar','1','0'].includes(txt)) {
    c.welcome = ['on','activar','1'].includes(txt)
    return conn.reply(m.chat, `⚔️ *WELCOME* ${c.welcome ? '✅ ACTIVADO' : '❌ DESACTIVADO'}`, m)
  }
  return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *WELCOME*\n┃⋄ Estado: ${c.welcome ? '✅ ACTIVADO' : '❌ DESACTIVADO'}\n┃⋄\n┃⋄ 📝 TEXTO\n┃⋄ .welcome on / off\n┃⋄ .setwelcome Tu texto\n┃⋄ .setbye Tu texto\n┃⋄ .verwelcome\n┃⋄\n┃⋄ 🎧 AUDIO WELCOME (ENTRADA)\n┃⋄ .audiowelcome (responde a un audio)\n┃⋄ .delaudio\n┃⋄\n┃⋄ 🎧 AUDIO BYE (SALIDA)\n┃⋄ .audiobye (responde a un audio)\n┃⋄ .delaudiobye\n┃⋄\n┃⋄ 🎧 VER\n┃⋄ .veraudio\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
}
handler.help = ['welcome','verwelcome','audiowelcome','audiobye','delaudio','delaudiobye','veraudio']
handler.tags = ['grupo']
handler.command = ['welcome','verwelcome','audiowelcome','audiobye','delaudio','delaudiobye','veraudio']
handler.group = true
handler.admin = true
export default handler