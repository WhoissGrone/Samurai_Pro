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

// ─── MISMO myCloud DE TOANIME, SOLO evogb.win ───
async function myCloud(content) {
  const ft = await fileTypeFromBuffer(content)
  // Si no detecta tipo, es audio de WhatsApp = opus
  const mime = ft?.mime || 'audio/ogg'
  const ext = ft?.ext || 'opus'
  const filename = `${crypto.randomBytes(5).toString("hex")}.${ext}`

  console.log('[EVOG B] Subiendo:', filename, mime, content.length, 'bytes')

  const form = new FormData()
  form.append("file", new Blob([content], { type: mime }), filename)

  const r = await fetch("https://evogb.win/api/upload", { method: "POST", body: form, signal: AbortSignal.timeout(30000) })
  const txt = await r.text()
  console.log('[EVOG B] Status:', r.status)
  console.log('[EVOG B] Respuesta:', txt.slice(0, 500))

  let j
  try { j = JSON.parse(txt) } catch { throw new Error('evogb no devolvió JSON: ' + txt.slice(0,200)) }

  const url = j.url || j.data?.url || j.data || j.link
  if (!url || !String(url).startsWith('http')) {
    throw new Error('evogb no dio URL. Resp: ' + txt.slice(0,300))
  }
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
      if (!buffer || buffer.length < 1000) throw new Error('No pude descargar el audio / audio muy corto')
      console.log('[SONG] Descargado:', buffer.length, mime)

      if (mime.includes('video')) {
        buffer = await extraerAudio(buffer)
        mime = 'audio/ogg'
      }

      // SOLO EVOG B
      let audioUrl = await myCloud(buffer)
      console.log('[SONG] URL evogb:', audioUrl)

      let song = await detectarStellar(audioUrl)
      if (!song) throw new Error('No reconocí la canción')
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
    if (!j.status || !j.result) throw new Error('API ytmp3 caída')
    const downloadUrl = j.result.mp3 || j.result.url
    const title = (j.result.title || info?.title || 'samurai').replace(/[^\w\s-]/gi, '').trim()

    const res = await axios.get(downloadUrl, { responseType: 'arraybuffer' })
    const buffer = Buffer.from(res.data)
    const size = (buffer.length / 1024 / 1024).toFixed(2)

    let caption = `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *SONG*\n`
    if (songDetectada) {
      caption += `┃⋄ Título: ${songDetectada.title}\n┃⋄ Artista: ${songDetectada.artist}\n┃⋄ Álbum: ${songDetectada.album}\n┃⋄ Género: ${songDetectada.genres}\n┃⋄ Duración: ${songDetectada.duration}\n┃⋄ Lanzamiento: ${songDetectada.release_date}\n\n`
    } else if (info) {
      caption += `┃⋄ Título: ${info.title}\n┃⋄ Canal: ${info.author.name}\n┃⋄ Duración: ${info.timestamp}\n┃⋄ Vistas: ${info.views.toLocaleString()}\n\n`
    }
    caption += `┃⋄ Peso: ${size} MB\n┃⋄ Estado: Listo\n┃⋄ Fecha: ${fecha}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━\n⚔️ Número: +51 916 441 521`

    return conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mpeg', fileName: `${title}.mp3`, caption: caption }, { quoted: m })

  } catch (e) {
    console.log('[SONG ERROR]', e)
    return conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *ERROR*\n┃⋄ ❌ ${e.message}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━\n⚔️ Número: +51 916 441 521`, m)
  }
}

async function detectarStellar(audioUrl) {
  const apiUrl = `${STELLAR_WHATMUSIC}?url=${encodeURIComponent(audioUrl)}&key=${STELLAR_KEY}`
  let res = await fetch(apiUrl, { method: 'GET', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(35000) })
  let json = await res.json()
  console.log('[SONG] Stellar:', JSON.stringify(json).slice(0,500))
  if (!json?.status || !Array.isArray(json.data) || !json.data.length) return null
  let d = json.data[0]
  return { title: d.title || 'Desconocido', artist: d.artist || 'Desconocido', album: d.album || 'No disponible', genres: d.genres || 'No disponible', duration: d.duration || 'No disponible', release_date: d.release_date || 'No disponible' }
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