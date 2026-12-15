import fetch from 'node-fetch'
import axios from 'axios'
import yts from 'yt-search'
import moment from 'moment-timezone'
moment.locale('es')

import { FormData, Blob } from 'formdata-node'
import { fileTypeFromBuffer } from 'file-type'
import { spawn } from 'child_process'
import crypto from 'crypto'
import fs from 'fs'
import os from 'os'
import path from 'path'

const STELLAR_KEY = 'proyectsV2'
const STELLAR_WHATMUSIC = 'https://api.stellarwa.xyz/tools/whatmusic'

const handler = async (m, { conn, command, text }) => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
  let q = m.quoted ? m.quoted : m
  let mime = (q.msg || q).mimetype || ''
  let query = (text || '').trim()

  if (!query && (!mime || !/audio|video/.test(mime))) {
    return conn.reply(m.chat, 
`⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *SONG*
┃⋄ Detecta qué canción es de un audio/video
┃⋄ La descarga en MP3
┃⋄
┃⋄ Uso:
┃⋄ .song diles - bad bunny
┃⋄ .song (respondiendo a audio)
┃⋄ .song (respondiendo a video)
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
⚔️ Número: +51 916 441 521`, m)
  }

  try {
    await conn.sendMessage(m.chat, { react: { text: '⚔️', key: m.key } })

    let songDetectada = null

    if (!query && mime && /audio|video/.test(mime)) {
      let buffer = await q.download()
      if (!buffer) throw new Error('No pude descargar el audio/video')
      console.log('[SONG] Buffer descargado:', buffer.length, 'bytes, mime:', mime)
      if (mime.includes('video')) {
        buffer = await extraerAudio(buffer)
        mime = 'audio/ogg'
        console.log('[SONG] Audio extraído:', buffer.length)
      }
      let audioUrl = await subir(buffer, mime)
      if (!audioUrl) throw new Error('No se pudo subir el audio - todos los servidores fallaron')
      console.log('[SONG] Audio subido:', audioUrl)

      let song = await detectarStellar(audioUrl)
      if (!song) throw new Error('No reconocí la canción, intenta con un audio más claro / más largo')
      query = `${song.title} ${song.artist}`
      songDetectada = song
    }

    let link = query
    let info = null
    if (!/^https?:\/\//.test(query)) {
      const s = await yts(query)
      if (!s.videos.length) throw new Error('No se encontró nada')
      info = s.videos[0]
      link = info.url
    }

    const apiUrl = `https://api-faa.my.id/faa/ytmp3?url=${encodeURIComponent(link)}`
    const j = await fetch(apiUrl).then(r => r.json())
    if (!j.status || !j.result) throw new Error('API ytmp3 caída - Resp: ' + JSON.stringify(j).slice(0,200))

    const downloadUrl = j.result.mp3 || j.result.url || j.result.download
    if (!downloadUrl) throw new Error('API ytmp3 no dio mp3')
    const title = (j.result.title || info?.title || 'samurai').replace(/[^\w\s-]/gi, '').trim()

    const res = await axios.get(downloadUrl, { responseType: 'arraybuffer' })
    const buffer = Buffer.from(res.data)
    const size = (buffer.length / 1024 / 1024).toFixed(2)

    let caption = `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *SONG*\n`

    if (songDetectada) {
      caption += `┃⋄ Título: ${songDetectada.title}\n`
      caption += `┃⋄ Artista: ${songDetectada.artist}\n`
      caption += `┃⋄ Álbum: ${songDetectada.album}\n`
      caption += `┃⋄ Género: ${songDetectada.genres}\n`
      caption += `┃⋄ Duración: ${songDetectada.duration}\n`
      caption += `┃⋄ Lanzamiento: ${songDetectada.release_date}\n\n`
    } else if (info) {
      caption += `┃⋄ Título: ${info.title}\n`
      caption += `┃⋄ Canal: ${info.author.name}\n`
      caption += `┃⋄ Duración: ${info.timestamp}\n`
      caption += `┃⋄ Vistas: ${info.views.toLocaleString()}\n\n`
    } else {
      caption += `┃⋄ Título: ${title}\n\n`
    }

    caption += `┃⋄ Peso: ${size} MB\n`
    caption += `┃⋄ Estado: Listo\n`
    caption += `┃⋄ Fecha: ${fecha}\n`
    caption += `┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━\n⚔️ Número: +51 916 441 521`

    return conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mpeg', fileName: `${title}.mp3`, caption: caption }, { quoted: m })

  } catch (e) {
    console.log('[SONG ERROR]', e)
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *ERROR*\n┃⋄ ❌ ${e.message}\n┃⋄ No se encontró la canción\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━\n⚔️ Número: +51 916 441 521`, m)
  }
}

async function detectarStellar(audioUrl) {
  const apiUrl = `${STELLAR_WHATMUSIC}?url=${encodeURIComponent(audioUrl)}&key=${STELLAR_KEY}`
  let res = await fetch(apiUrl, { method: 'GET', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(35000) })
  let json = await res.json()
  console.log('[SONG] Stellar resp:', JSON.stringify(json).slice(0,500))
  if (!json?.status || !Array.isArray(json.data) || !json.data.length) return null
  let d = json.data[0]
  return {
    title: d.title || 'Desconocido',
    artist: d.artist || 'Desconocido',
    album: d.album || 'No disponible',
    genres: d.genres || 'No disponible',
    duration: d.duration || 'No disponible',
    release_date: d.release_date || 'No disponible',
    url: Array.isArray(d.url) ? d.url : (d.url ? [d.url] : [])
  }
}

// ─── SUBIR CON 5 RESPALDOS ───
async function subir(buffer, whatsappMime = '') {
  let ext = 'opus', mime = 'audio/ogg'
  if (whatsappMime.includes('ogg') || whatsappMime.includes('opus')) { ext = 'opus'; mime = 'audio/ogg' }
  else if (whatsappMime.includes('mp3')) { ext = 'mp3'; mime = 'audio/mpeg' }
  else if (whatsappMime.includes('mp4') || whatsappMime.includes('m4a')) { ext = 'm4a'; mime = 'audio/mp4' }
  else if (whatsappMime.includes('video')) { ext = 'mp4'; mime = 'video/mp4' }
  else { let det = await fileTypeFromBuffer(buffer); if (det) { ext = det.ext; mime = det.mime } }
  let filename = crypto.randomBytes(5).toString('hex') + '.' + ext

  // 1. evogb - el mismo que usa toanime y sí funciona
  try {
    let form = new FormData()
    form.append("file", new Blob([buffer], { type: mime }), filename)
    let res = await fetch('https://evogb.win/api/upload', { method: 'POST', body: form, signal: AbortSignal.timeout(30000) })
    let j = await res.json().catch(() => ({}))
    let url = j.url || j.data?.url || j.data
    if (url && String(url).startsWith('http')) { console.log('[SUBIR] OK evogb:', url); return url }
    console.log('[SUBIR] evogb falló:', JSON.stringify(j).slice(0,200))
  } catch (e) { console.log('[SUBIR] evogb error:', e.message) }

  // 2. catbox
  try {
    let form = new FormData()
    form.append('reqtype', 'fileupload')
    form.append('fileToUpload', new Blob([buffer], { type: mime }), filename)
    let res = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: form, signal: AbortSignal.timeout(20000) })
    let url = (await res.text()).trim()
    if (url.startsWith('https://')) { console.log('[SUBIR] OK catbox:', url); return url }
  } catch (e) { console.log('[SUBIR] catbox error:', e.message) }

  // 3. tmpfiles
  try {
    let form = new FormData()
    form.append('file', new Blob([buffer], { type: mime }), filename)
    let res = await fetch('https://tmpfiles.org/api/v1/upload', { method: 'POST', body: form, signal: AbortSignal.timeout(20000) })
    let j = await res.json().catch(() => ({}))
    let url = j.data?.url || j.url
    if (url) { console.log('[SUBIR] OK tmpfiles:', url); return url.replace('tmpfiles.org/', 'tmpfiles.org/dl/') }
  } catch (e) { console.log('[SUBIR] tmpfiles error:', e.message) }

  // 4. uguu
  try {
    let form = new FormData()
    form.append('files[]', new Blob([buffer], { type: mime }), filename)
    let res = await fetch('https://uguu.se/upload', { method: 'POST', body: form, signal: AbortSignal.timeout(20000) })
    let j = await res.json().catch(() => ({}))
    if (j?.files?.[0]?.url) { console.log('[SUBIR] OK uguu:', j.files[0].url); return j.files[0].url }
  } catch (e) { console.log('[SUBIR] uguu error:', e.message) }

  // 5. 0x0.st
  try {
    let form = new FormData()
    form.append('file', new Blob([buffer], { type: mime }), filename)
    let res = await fetch('https://0x0.st', { method: 'POST', body: form, signal: AbortSignal.timeout(20000) })
    let url = (await res.text()).trim()
    if (url.startsWith('https://')) { console.log('[SUBIR] OK 0x0:', url); return url }
  } catch (e) { console.log('[SUBIR] 0x0 error:', e.message) }

  return null
}

function extraerAudio(buffer) {
  return new Promise(resolve => {
    let tmpIn = path.join(os.tmpdir(), `vid_${Date.now()}.mp4`)
    fs.writeFileSync(tmpIn, buffer)
    let ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', tmpIn, '-t', '20', '-vn', '-c:a', 'libopus', '-b:a', '128k', '-f', 'ogg', 'pipe:1'])
    let chunks = []
    ff.stdout.on('data', c => chunks.push(c))
    ff.on('error', () => { try { fs.unlinkSync(tmpIn) } catch {}; resolve(buffer) })
    ff.on('close', (code) => {
      try { fs.unlinkSync(tmpIn) } catch {}
      if (code === 0 && chunks.length && Buffer.concat(chunks).length > 10000) resolve(Buffer.concat(chunks))
      else resolve(buffer)
    })
  })
}

handler.help = ['song <texto>']
handler.tags = ['descargas']
handler.command = ['song']
export default handler