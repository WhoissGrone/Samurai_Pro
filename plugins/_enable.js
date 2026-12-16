import fs from 'fs'
import path from 'path'

let handler = async (m, { conn, command, text, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  if (c.welcome == null) c.welcome = true
  let cmd = command.toLowerCase()
  let txt = (text || '').toLowerCase().trim()

  // ─── FUNCIÓN BORRAR AUDIO ───
  const borrarAudio = (tipo) => {
    let ruta = tipo === 'welcome' ? c.welcomeAudio : c.byeAudio
    if (ruta && !ruta.startsWith('http') && fs.existsSync(ruta)) { try { fs.unlinkSync(ruta) } catch {} }
    if (tipo === 'welcome') { delete c.welcomeAudio; delete c.welcomeAudioMime }
    else { delete c.byeAudio; delete c.byeAudioMime }
  }

  // ─── .set0 - ELIMINA TODO LO DE SETWELCOME / SETBYE ───
  if (cmd === 'set0') {
    // .set0 welcome -> solo borra setwelcome
    if (txt === 'welcome' || txt === 'bienvenida') {
      delete c.welcomeText; c.sWelcome = ''
      return conn.reply(m.chat, `⚔️ *SET0* 🗑️ Setwelcome eliminado\n\nYa volvió al mensaje por defecto`, m)
    }
    // .set0 bye -> solo borra setbye
    if (txt === 'bye' || txt === 'despedida') {
      delete c.byeText; c.sBye = ''
      return conn.reply(m.chat, `⚔️ *SET0* 🗑️ Setbye eliminado\n\nYa volvió al mensaje por defecto`, m)
    }
    // .set0 audiowelcome -> solo borra audio de entrada
    if (txt === 'audiowelcome' || txt === 'audio welcome' || txt === 'audiow') {
      borrarAudio('welcome')
      return conn.reply(m.chat, `🎧 *SET0* 🗑️ Audiowelcome eliminado`, m)
    }
    // .set0 audiobye -> solo borra audio de salida
    if (txt === 'audiobye' || txt === 'audio bye' || txt === 'audiob') {
      borrarAudio('bye')
      return conn.reply(m.chat, `🎧 *SET0* 🗑️ Audiobye eliminado`, m)
    }
    // .set0 audio -> borra los 2 audios
    if (txt === 'audio' || txt === 'audios') {
      borrarAudio('welcome'); borrarAudio('bye')
      return conn.reply(m.chat, `🎧 *SET0* 🗑️ Audiowelcome + Audiobye eliminados`, m)
    }
    // .set0 texto -> borra solo textos, deja audios
    if (txt === 'texto' || txt === 'textos' || txt === 'text') {
      delete c.welcomeText; c.sWelcome = ''
      delete c.byeText; c.sBye = ''
      return conn.reply(m.chat, `⚔️ *SET0* 🗑️ Setwelcome + Setbye eliminados\n\nAudios intactos`, m)
    }
    // .set0 solo -> borra TODO
    delete c.welcomeText; c.sWelcome = ''
    delete c.byeText; c.sBye = ''
    borrarAudio('welcome'); borrarAudio('bye')
    return conn.reply(m.chat, `⚔️ *SET0* 🗑️ TODO ELIMINADO\n\n✅ Setwelcome eliminado\n✅ Setbye eliminado\n✅ Audiowelcome eliminado\n✅ Audiobye eliminado\n\nYa volvió todo a por defecto`, m)
  }

  // ─── FUNCIÓN GUARDAR AUDIO ───
  const guardarAudio = async (tipo) => {
    if (text && text.startsWith('http')) {
      if (tipo === 'welcome') { c.welcomeAudio = text; c.welcomeAudioMime = 'audio/mpeg' }
      else { c.byeAudio = text; c.byeAudioMime = 'audio/mpeg' }
      return conn.reply(m.chat, `🎧 *${tipo === 'welcome' ? 'AUDIO WELCOME' : 'AUDIO BYE'}* ✅ Guardado por link`, m)
    }
    let q = m.quoted ? m.quoted : null
    if (!q) {
      let nombre = tipo === 'welcome' ? '.audiowelcome' : '.audiobye'
      return conn.reply(m.chat, `🎧 *${tipo === 'welcome' ? 'AUDIO WELCOME' : 'AUDIO BYE'}*\n\n1️⃣ Manda un audio / o pon .play algo\n2️⃣ Responde ese audio con:\n${nombre}`, m)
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
      return conn.reply(m.chat, `🎧 *${tipo === 'welcome' ? 'AUDIO WELCOME' : 'AUDIO BYE'}* ✅ Audio guardado!\n\nFormato: ${mime}\nArchivo: ${filePath}`, m)
    } catch (e) { return conn.reply(m.chat, `❌ Error: ${e.message}`, m) }
  }

  if (cmd === 'audiowelcome') return guardarAudio('welcome')
  if (cmd === 'audiobye') return guardarAudio('bye')

  if (cmd === 'delaudio') {
    borrarAudio('welcome')
    return conn.reply(m.chat, `🎧 *AUDIO WELCOME* 🗑️ Audio de entrada eliminado`, m)
  }
  if (cmd === 'delaudiobye') {
    borrarAudio('bye')
    return conn.reply(m.chat, `🎧 *AUDIO BYE* 🗑️ Audio de salida eliminado`, m)
  }
  if (cmd === 'veraudio') {
    return conn.reply(m.chat, `🎧 *AUDIO WELCOME + AUDIO BYE*\n\n📥 Entrada (.audiowelcome):\n${c.welcomeAudio || 'Sin audio'}\n\n📤 Salida (.audiobye):\n${c.byeAudio || 'Sin audio'}`, m)
  }
  if (cmd === 'verwelcome') {
    return conn.reply(m.chat, `⚔️ *WELCOME ACTUAL*\n\nEstado: ${c.welcome ? '✅ ON' : '❌ OFF'}\n📥 Bienvenida: ${c.welcomeText || c.sWelcome || 'Por defecto'}\n📤 Despedida: ${c.byeText || c.sBye || 'Por defecto'}\n🎧 Audio Welcome: ${c.welcomeAudio || 'Sin audio'}\n🎧 Audio Bye: ${c.byeAudio || 'Sin audio'}`, m)
  }
  if (['on','off','activar','desactivar','1','0'].includes(txt)) {
    c.welcome = ['on','activar','1'].includes(txt)
    return conn.reply(m.chat, `⚔️ *WELCOME* ${c.welcome ? '✅ ACTIVADO' : '❌ DESACTIVADO'}`, m)
  }
  return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *WELCOME*\n┃⋄ Estado: ${c.welcome ? '✅ ACTIVADO' : '❌ DESACTIVADO'}\n┃⋄\n┃⋄ 📝 TEXTO\n┃⋄ .welcome on / off\n┃⋄ .setwelcome Tu texto\n┃⋄ .setbye Tu texto\n┃⋄ .verwelcome\n┃⋄\n┃⋄ 🎧 AUDIO\n┃⋄ .audiowelcome (responde a un audio)\n┃⋄ .audiobye (responde a un audio)\n┃⋄ .veraudio\n┃⋄\n┃⋄ 🗑️ ELIMINAR - SET0\n┃⋄ .set0 (borra TODO)\n┃⋄ .set0 welcome (solo setwelcome)\n┃⋄ .set0 bye (solo setbye)\n┃⋄ .set0 texto (setwelcome + setbye)\n┃⋄ .set0 audiowelcome (solo audio entrada)\n┃⋄ .set0 audiobye (solo audio salida)\n┃⋄ .set0 audio (los 2 audios)\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, m)
}
handler.help = ['welcome','verwelcome','audiowelcome','audiobye','set0','veraudio']
handler.tags = ['grupo']
handler.command = ['welcome','verwelcome','audiowelcome','audiobye','delaudio','delaudiobye','veraudio','set0']
handler.group = true
handler.admin = true
export default handler