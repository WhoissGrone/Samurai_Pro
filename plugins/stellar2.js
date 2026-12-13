import fetch from 'node-fetch'
import axios from 'axios'
import yts from 'yt-search'

const APIKEY = 'stellarwxss-3LCwT'
const BASE = 'https://api.stellarwa.xyz'

const getAPI = async (path, params = {}) => {
  const url = `${BASE}${path}?${new URLSearchParams({ ...params, key: APIKEY }).toString()}`
  console.log('[Stellar] Pidiendo:', url)
  const res = await fetch(url)
  const txt = await res.text()
  if (txt.trim().startsWith('<') || txt.includes('<!DOCTYPE')) {
    throw new Error('La API Stellar está caída o te tiró Cloudflare.')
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

  if (!text) return conn.reply(m.chat, `${head}┏━━━━⊜ *USO*\n┃⋄ ${usedPrefix + command} diles - bad bunny\n┃⋄ ${usedPrefix + command} bad bunny\n${footer}`, m)

  try {
    try { await m.react('🎵') } catch {}

    // ✅ AHORA SI: query + type=mp3 como en tu link
    const j = await getAPI('/dl/youtubeplay', { type: 'mp3', query: text.trim() })

    let data = j.result || j.data || j
    let dl = data?.download || data?.dl || data?.url || data?.audio || data?.media || data?.mp3 || data?.link || data?.audio_url
    if (Array.isArray(dl)) dl = dl[0]?.url || dl[0]
    if (typeof dl === 'object') dl = dl.url || dl.download

    let title = data?.title || text
    if (!dl) throw new Error('API no devolvió audio: ' + JSON.stringify(j).slice(0, 400))

    let thumb = data?.thumbnail || data?.cover || data?.image
    // Si la API no da thumb, la sacamos con yts
    let info = null
    if (!thumb) {
      try {
        const s = await yts(text)
        info = s.videos[0]
        thumb = info?.thumbnail
        if (!title || title === text) title = info?.title || title
      } catch {}
    }

    if (thumb) {
      try {
        await conn.sendMessage(m.chat, { image: { url: thumb }, caption: `${head}┏━━━━⊜ *DESCARGANDO*\n┃⋄ 🎵 Título: ${title}\n┃⋄ 👑 Canal: ${info?.author?.name || data?.author || 'Desconocido'}\n┃⋄ ⚔️ API: Stellar\n${footer}` }, { quoted: m })
      } catch {}
    }

    const buffer = Buffer.from((await axios.get(dl, { responseType: 'arraybuffer' })).data)
    const size = (buffer.length / 1024 / 1024).toFixed(2)
    let cleanTitle = String(title).replace(/[^\w\s-]/gi, '').trim() || 'samurai'

    await conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mpeg', fileName: `${cleanTitle}.mp3` }, { quoted: m })
    await conn.reply(m.chat, `${head}┏━━━━⊜ *AUDIO LISTO*\n┃⋄ 🎵 ${title}\n┃⋄ 📦 Peso: ${size} MB\n┃⋄ ⚔️ API: Stellar\n${footer}`, m)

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