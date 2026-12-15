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

async function myCloud(content) {
  const ft = await fileTypeFromBuffer(content)
  const mime = ft?.mime || 'audio/ogg'
  const ext = ft?.ext || 'opus'
  const filename = `${crypto.randomBytes(5).toString("hex")}.${ext}`
  const form = new FormData()
  form.append("file", new Blob([content], { type: mime }), filename)
  const r = await fetch("https://evogb.win/api/upload", { method: "POST", body: form, signal: AbortSignal.timeout(30000) })
  const txt = await r.text()
  let j
  try { j = JSON.parse(txt) } catch { throw new Error('evogb no devolvió JSON: ' + txt.slice(0,200)) }
  const url = j.url || j.data?.url || j.data || j.link
  if (!url) throw new Error('evogb no dio URL: ' + txt.slice(0,300))
  return url
}

const handler = async (m, { conn, command, text }) => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
  let q = m.quoted ? m.quoted : m
  let mime = (q.msg || q).mimetype || ''
  let query = (text || '').trim()

  if (!query && (!mime || !/audio|video/.test(mime))) {
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *SONG*
┃⋄ Detecta la canción de un audio/video
┃⋄ Y la descarga en MP3
┃⋄
┃⋄ Uso:
┃⋄ .song diles - bad bunny
┃⋄ .song (respondiendo a audio)
┃⋄ .song (respondiendo a video)
┃⋄ .song https://youtu.be/xxxx
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
⚔️ Número: +51 916 441 521`, m)
  }

  try {
    await conn.sendMessage(m.chat, { react: { text: '🎵', key: m.key } })
    let songDetectada = null

    if (!query && mime && /audio|video/.test(mime)) {
      let buffer = await q.download()
      if (!buffer || buffer.length < 1000) throw new Error('No pude descargar el audio')
      if (mime.includes('video')) { buffer = await extraerAudio(buffer); mime = 'audio/ogg' }
      let audioUrl = await myCloud(buffer)
      let song = await detectarStellar(audioUrl)
      if (!song) throw new Error('No reconocí la canción, intenta con audio más claro')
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
    } else {
      // Si mandó link directo, buscar info igual
      try {
        const s = await yts(link)
        if (s.videos.length) { info = s.videos[0]; link = info.url }
      } catch {}
    }

    const apiUrl = `https://api-faa.my.id/faa/ytmp3?url=${encodeURIComponent(link)}`
    const j = await fetch(apiUrl).then(r => r.json())
    if (!j.status || !j.result) throw new Error('API ytmp3 caída')
    const downloadUrl = j.result.mp3 || j.result.url || j.result.download
    const title = (j.result.title || info?.title || songDetectada?.title || 'samurai').replace(/[^\w\s-]/gi, '').trim()

    const res = await axios.get(downloadUrl, { responseType: 'arraybuffer' })
    const buffer = Buffer.from(res.data)
    const size = (buffer.length / 1024 / 1024).toFixed(2)

    // ─── CAPTION COMPLETO ───
    let caption = `⚔️ *SAMURAI BOT* ⚔️\n\n`
    caption += `┏━━━━⊜ *🎵 SONG*\n`
    caption += `┃⋄\n`

    if (songDetectada) {
      caption += `┃⋄ 🎵 *Título:* ${songDetectada.title}\n`
      caption += `┃⋄ 👤 *Artista:* ${songDetectada.artist}\n`
      caption += `┃⋄ 💿 *Álbum:* ${songDetectada.album}\n`
      caption += `┃⋄ 🎼 *Género:* ${songDetectada.genres}\n`
      caption += `┃⋄ ⏱️ *Duración:* ${songDetectada.duration}\n`
      caption += `┃⋄ 📅 *Lanzamiento:* ${songDetectada.release_date}\n`
      if (songDetectada.url) caption += `┃⋄ 🔗 *Link Oficial:* ${songDetectada.url}\n`
      caption += `┃⋄\n`
    }

    if (info) {
      caption += `┃⋄ 🎬 *En YouTube:* ${info.title}\n`
      caption += `┃⋄ 👤 *Artista / Canal:* ${info.author?.name || 'Desconocido'}\n`
      caption += `┃⋄ 🔗 *Link:* ${info.url}\n`
      caption += `┃⋄ ⏱️ *Duración:* ${info.timestamp || info.duration || 'N/A'}\n`
      caption += `┃⋄ 👀 *Vistas:* ${info.views ? info.views.toLocaleString() : 'N/A'}\n`
      caption += `┃⋄ 📅 *Subido:* ${info.ago || 'N/A'}\n`
      caption += `┃⋄ 📺 *Canal Link:* ${info.author?.url || 'N/A'}\n`
      caption += `┃⋄\n`
    } else {
      caption += `┃⋄ 🎵 *Título:* ${title}\n`
      caption += `┃⋄ 🔗 *Link:* ${link}\n`
      caption += `┃⋄\n`
    }

    caption += `┃⋄ 💾 *Peso:* ${size} MB\n`
    caption += `┃⋄ 🎧 *Calidad:* MP3 128kbps\n`
    caption += `┃⋄ ✅ *Estado:* Listo para escuchar\n`
    caption += `┃⋄ 🕒 *Fecha:* ${fecha}\n`
    caption += `┃⋄ 👤 *Pedido por:* @${m.sender.split('@')[0]}\n`
    caption += `┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━\n`
    caption += `⚔️ Número: +51 916 441 521`

    // Si hay thumbnail, la mandamos primero como imagen + luego audio
    if (info?.thumbnail) {
      try {
        await conn.sendMessage(m.chat, { image: { url: info.thumbnail }, caption: caption }, { quoted: m })
      } catch {
        await conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mpeg', fileName: `${title}.mp3`, caption: caption }, { quoted: m })
        return
      }
      // Luego el audio solo
      return conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mpeg', fileName: `${title}.mp3` }, { quoted: m })
    }

    return conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mpeg', fileName: `${title}.mp3`, caption: caption, contextInfo: { mentionedJid: [m.sender] } }, { quoted: m })

  } catch (e) {
    console.log('[SONG ERROR]', e)
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *ERROR*\n┃⋄ ❌ ${e.message}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━\n⚔️ Número: +51 916 441 521`, m)
  }
}

async function detectarStellar(audioUrl) {
  const apiUrl = `${STELLAR_WHATMUSIC}?url=${encodeURIComponent(audioUrl)}&key=${STELLAR_KEY}`
  let res = await fetch(apiUrl, { method: 'GET', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(35000) })
  let json = await res.json()
  if (!json?.status || !Array.isArray(json.data) || !json.data.length) return null
  let d = json.data[0]
  // Stellar a veces devuelve url como array
  let urlOficial = ''
  if (Array.isArray(d.url)) {
    let yt = d.url.find(u => u.includes('youtube'))
    let spot = d.url.find(u => u.includes('spotify'))
    urlOficial = yt || spot || d.url[0] || ''
  } else if (typeof d.url === 'string') urlOficial = d.url
  // También puede venir en external_urls
  if (!urlOficial && d.external_urls) urlOficial = d.external_urls.spotify || d.external_urls.youtube || ''

  return {
    title: d.title || 'Desconocido',
    artist: d.artist || d.artists?.join(', ') || 'Desconocido',
    album: d.album || d.album_name || 'No disponible',
    genres: Array.isArray(d.genres) ? d.genres.join(', ') : (d.genres || d.genre || 'No disponible'),
    duration: d.duration ? (typeof d.duration === 'number' ? `${Math.floor(d.duration/60)}:${String(d.duration%60).padStart(2,'0')}` : d.duration) : 'No disponible',
    release_date: d.release_date || d.releaseDate || 'No disponible',
    url: urlOficial
  }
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