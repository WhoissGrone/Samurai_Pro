import fetch from 'node-fetch'
import axios from 'axios'
import yts from 'yt-search'

const APIKEY = 'proyectsV2'
const BASE = 'https://api.stellarwa.xyz'

const getAPI = async (path, params = {}) => {
  const url = `${BASE}${path}?${new URLSearchParams({ ...params, key: APIKEY }).toString()}`
  console.log('[Stellar] Pidiendo:', url)
  const res = await fetch(url)
  const txt = await res.text()
  if (txt.trim().startsWith('<') || txt.includes('<!DOCTYPE')) {
    throw new Error('La API Stellar está caída o te tiró Cloudflare. Intenta en unos minutos.')
  }
  let j
  try { j = JSON.parse(txt) } catch {
    throw new Error('La API no devolvió JSON: ' + txt.slice(0, 200))
  }
  if (!j.status && !j.result && !j.data) throw new Error(j.message || 'Error API Stellar')
  return j
}

let handler = async (m, { conn, command, text, usedPrefix }) => {
  const head = `⚔️ *SAMURAI BOT* ⚔️\n\n`
  const footer = `\n\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`

  if (!text) return conn.reply(m.chat, `${head}┏━━━━⊜ *USO*\n┃⋄ ${usedPrefix + command} diles - bad bunny\n┃⋄ ${usedPrefix + command} https://youtu.be/xxx\n${footer}`, m)

  try {
    try { await m.react('🎵') } catch {}

    let link = text.trim(), info = null
    if (!/^https?:\/\//.test(text)) {
      const s = await yts(text)
      if (!s.videos.length) throw new Error('No se encontró nada')
      info = s.videos[0]; link = info.url
    }

    // ✅ ENDPOINT DE TU DOC: /dl/youtubeplay
    const j = await getAPI('/dl/youtubeplay', { url: link })
    let data = j.result || j.data || j
    let dl = data?.download || data?.dl || data?.url || data?.audio || data?.media || data?.mp3 || data?.link || data?.audio_url
    if (Array.isArray(dl)) dl = dl[0]?.url || dl[0]
    if (typeof dl === 'object') dl = dl.url || dl.download

    let title = data?.title || info?.title || 'samurai'
    if (!dl) throw new Error('API no devolvió audio: ' + JSON.stringify(j).slice(0, 400))

    let thumb = info?.thumbnail || data?.thumbnail || data?.cover || data?.image
    if (!thumb) { let vid = link.match(/(?:v=|youtu\.be\/|shorts\/)([a-zA-Z0-9_-]{11})/)?.[1]; thumb = vid ? `https://i.ytimg.com/vi/${vid}/hqdefault.jpg` : null }

    if (thumb) {
      try {
        await conn.sendMessage(m.chat, { image: { url: thumb }, caption: `${head}┏━━━━⊜ *DESCARGANDO*\n┃⋄ 🎵 Título: ${title}\n┃⋄ 👑 Canal: ${info?.author?.name || data?.author || 'Desconocido'}\n┃⋄ ⏰ Duración: ${info?.timestamp || data?.duration || '?'}\n┃⋄ ⚔️ API: Stellar\n${footer}` }, { quoted: m })
      } catch {}
    }

    const buffer = Buffer.from((await axios.get(dl, { responseType: 'arraybuffer' })).data)
    const size = (buffer.length / 1024 / 1024).toFixed(2)
    title = String(title).replace(/[^\w\s-]/gi, '').trim() || 'samurai'

    await conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mpeg', fileName: `${title}.mp3` }, { quoted: m })
    await conn.reply(m.chat, `${head}┏━━━━⊜ *AUDIO LISTO*\n┃⋄ 🎵 ${title}\n┃⋄ 👑 Canal: ${info?.author?.name || data?.author || 'Desconocido'}\n┃⋄ ⏰ Duración: ${info?.timestamp || data?.duration || '?'}\n┃⋄ 📦 Peso: ${size} MB\n┃⋄ ⚔️ API: Stellar\n${footer}`, m)

  } catch (e) {
    console.log(e)
    return conn.reply(m.chat, `${head}┏━━━━⊜ *ERROR*\n┃⋄ ⚠️ ${e.message}\n${footer}`, m)
  }
}

handler.help = ['play <texto>']
handler.tags = ['descargas']
handler.command = /^(play|ytplay|youtubeplay)$/i
handler.register = false

export default handler