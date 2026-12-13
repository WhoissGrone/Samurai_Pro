import fetch from 'node-fetch'
import axios from 'axios'
import yts from 'yt-search'

const APIKEY = 'proyectsV2'
const BASE = 'https://api.stellarwa.xyz'

const getAPI = async (path, params = {}) => {
  const url = `${BASE}${path}?${new URLSearchParams({ ...params, key: APIKEY }).toString()}`
  const j = await fetch(url).then(r => r.json())
  if (!j.status && !j.result && !j.data) throw new Error(j.message || 'Error API Stellar')
  return j
}
const getBuffer = async (url) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error('No se pudo descargar')
  return Buffer.from(await res.arrayBuffer())
}
const formatNum = (n) => {
  n = Number(n)
  if (!n) return "0"
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`
  return n.toString()
}

let handler = async (m, { conn, command, text, args, usedPrefix }) => {
  command = command.toLowerCase()
  const head = `⚔️ *SAMURAI BOT* ⚔️\n\n`
  const footer = `\n\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`

  if (!text && ['play','spotify','apk','lyrics','letra','igdl','ig','tiktok','tt','ttmp3'].includes(command)) {
    return conn.reply(m.chat, `${head}┏━━━━⊜ *USO*\n┃⋄ ${usedPrefix + command} ${command === 'play' ? 'diles - bad bunny' : command === 'spotify' ? 'titi me pregunto' : command === 'apk' ? 'WhatsApp' : ['ig','igdl'].includes(command) ? 'https://www.instagram.com/reel/xxx/' : ['tiktok','tt','ttmp3'].includes(command) ? '<link tiktok>' : 'titi me pregunto'}\n${footer}`, m)
  }

  try {
    try { await m.react('⚔️') } catch {}

    // ═══════════ PLAY ═══════════
    if (command === 'play') {
      let link = text.trim(), info = null
      if (!/^https?:\/\//.test(text)) {
        const s = await yts(text)
        if (!s.videos.length) throw new Error('No se encontró nada')
        info = s.videos[0]; link = info.url
      }
      const j = await getAPI('/dl/ytmp3v2', { url: link })
      let data = j.result || j.data || j
      let dl = data?.download || data?.dl || data?.url || data?.audio || data?.media || data?.mp3 || data?.link
      if (Array.isArray(dl)) dl = dl[0]?.url || dl[0]
      if (typeof dl === 'object') dl = dl.url || dl.download
      let title = data?.title || info?.title || 'samurai'
      if (!dl) throw new Error('API no devolvió audio')
      let thumb = info?.thumbnail || data?.thumbnail
      if (!thumb) { let vid = link.match(/(?:v=|youtu\.be\/|shorts\/)([a-zA-Z0-9_-]{11})/)?.[1]; thumb = vid ? `https://i.ytimg.com/vi/${vid}/hqdefault.jpg` : null }
      if (thumb) { try { await conn.sendMessage(m.chat, { image: { url: thumb }, caption: `${head}┏━━━━⊜ *DESCARGANDO*\n┃⋄ 🎵 Título: ${title}\n┃⋄ ⚔️ API: Stellar\n${footer}` }, { quoted: m }) } catch {} }
      const buffer = Buffer.from((await axios.get(dl, { responseType: 'arraybuffer' })).data)
      const size = (buffer.length / 1024 / 1024).toFixed(2)
      title = String(title).replace(/[^\w\s-]/gi, '').trim() || 'samurai'
      await conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mpeg', fileName: `${title}.mp3` }, { quoted: m })
      await conn.reply(m.chat, `${head}┏━━━━⊜ *AUDIO LISTO*\n┃⋄ 🎵 ${title}\n┃⋄ 👑 Canal: ${info?.author?.name || 'Desconocido'}\n┃⋄ ⏰ Duración: ${info?.timestamp || '?'}\n┃⋄ 📦 Peso: ${size} MB\n┃⋄ ⚔️ API: Stellar\n${footer}`, m)
      return
    }

    // ═══════════ SPOTIFY ═══════════
    if (command === 'spotify') {
      let url = text.trim()
      if (!url.includes('spotify.com')) {
        const sj = await getAPI('/search/spotify', { query: url })
        let list = sj.result || sj.data || sj.results || sj
        if (Array.isArray(list)) list = list[0]
        let found = list?.url || list?.link || list?.external_url || list?.external_urls?.spotify
        if (!found) throw new Error(`No se encontró "${url}". Usa link directo`)
        url = found
      }
      const pre = await getAPI('/dl/spotify', { url })
      let data = pre.result || pre.data || pre
      let dl = data?.download || data?.dl || data?.url || data?.audio || data?.media || data?.mp3 || data?.link
      if (Array.isArray(dl)) dl = dl[0]?.url || dl[0]
      if (typeof dl === 'object') dl = dl.url || dl.download
      let title = data?.title || data?.name || text
      let artist = data?.artist || data?.artists || data?.author || ''
      if (Array.isArray(artist)) artist = artist.map(a => a.name || a).join(', ')
      let thumb = data?.thumbnail || data?.cover || data?.image || data?.album?.images?.[0]?.url || data?.artwork
      if (!dl) throw new Error('API no devolvió audio')
      if (thumb) { try { await conn.sendMessage(m.chat, { image: { url: thumb }, caption: `${head}┏━━━━⊜ *DESCARGANDO SPOTIFY*\n┃⋄ 🎵 ${title}\n┃⋄ 👑 ${artist || 'Desconocido'}\n${footer}` }, { quoted: m }) } catch {} }
      const buffer = Buffer.from((await axios.get(dl, { responseType: 'arraybuffer' })).data)
      await conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mpeg', fileName: `${String(title).replace(/[^\w\s-]/gi, '').trim() || 'spotify'}.mp3` }, { quoted: m })
      await conn.reply(m.chat, `${head}┏━━━━⊜ *SPOTIFY LISTO*\n┃⋄ 🎵 ${title}\n┃⋄ 👑 ${artist || 'Desconocido'}\n┃⋄ ⚔️ API: Stellar\n${footer}`, m)
      return
    }

    // ═══════════ IG ═══════════
    if (['igdl','ig','instagram','igreel'].includes(command)) {
      let url = text.trim()
      if (!url.includes('instagram.com')) throw new Error(`Usa: ${usedPrefix + command} https://www.instagram.com/reel/xxx/`)
      const j = await getAPI('/dl/instagram', { url })
      let data = j.result || j.data || j
      let mediaUrl = data?.download || data?.dl || data?.url || data?.video || data?.media || data?.link
      if (Array.isArray(mediaUrl)) mediaUrl = mediaUrl[0]?.url || mediaUrl[0]?.download || mediaUrl[0]
      if (typeof mediaUrl === 'object') mediaUrl = mediaUrl.url || mediaUrl.download
      if (!mediaUrl && Array.isArray(data)) mediaUrl = data[0]?.url || data[0]?.download
      let thumb = data?.thumbnail || data?.thumb || data?.cover || data?.image || data?.poster
      let title = data?.title || data?.caption || ''
      let author = data?.author?.username || data?.username || data?.owner || ''
      if (!mediaUrl) throw new Error('API no devolvió media')
      let isVideo = mediaUrl.includes('.mp4') || mediaUrl.includes('video')
      let caption = `${head}┏━━━━⊜ *INSTAGRAM*\n┃⋄ 👑 Autor: @${author || 'Desconocido'}\n┃⋄ 📝 ${String(title).slice(0, 100)}\n┃⋄ ⚔️ API: Stellar\n${footer}`
      await conn.sendMessage(m.chat, isVideo ? { video: { url: mediaUrl }, mimetype: 'video/mp4', caption } : { image: { url: mediaUrl }, caption }, { quoted: m })
      return
    }

    // ═══════════ TIKTOK ═══════════
    if (['tiktok','tt'].includes(command)) {
      let url = (args[0] || text).trim()
      if (!url.match(/(https?:\/\/)?(www\.)?(vm\.|vt\.|www\.)?tiktok\.com\//)) throw new Error('Eso no es TikTok')
      const j = await getAPI('/dl/tiktok', { url })
      let data = j.result || j.data || j
      let videoUrl = data?.download || data?.dl || data?.url || data?.video || data?.play || data?.media || data?.no_watermark || data?.wm || data?.hdplay
      if (Array.isArray(videoUrl)) videoUrl = videoUrl[0]?.url || videoUrl[0]
      if (typeof videoUrl === 'object') videoUrl = videoUrl.url || videoUrl.download
      let title = data?.title || data?.desc || data?.caption || 'Sin título'
      let author = data?.author?.nickname || data?.author?.username || data?.author || data?.nickname || 'Desconocido'
      let likes = data?.digg_count || data?.likes || data?.like || 0
      let comments = data?.comment_count || data?.comments || 0
      if (!videoUrl) throw new Error('API no devolvió video')
      let caption = `${head}┏━━━━⊜ *TIKTOK*\n┃⋄ 🎵 ${title}\n┃⋄ 👑 Autor: @${author}\n┃⋄ ❤️ Likes: ${formatNum(likes)}\n┃⋄ 💬 Comentarios: ${formatNum(comments)}\n┃⋄ ⚔️ API: Stellar\n${footer}`
      await conn.sendMessage(m.chat, { video: { url: videoUrl }, mimetype: 'video/mp4', fileName: 'tiktok.mp4', caption }, { quoted: m })
      return
    }

    // ═══════════ TTMP3 ═══════════
    if (command === 'ttmp3') {
      let url = (args[0] || text).trim()
      if (!url.match(/(https?:\/\/)?(www\.)?(vm\.|vt\.|www\.)?tiktok\.com\//)) throw new Error('Eso no es TikTok')
      const j = await getAPI('/dl/tiktokmp3', { url })
      let data = j.result || j.data || j
      let dl = data?.download || data?.dl || data?.music || data?.audio || data?.url || data?.media || data?.mp3
      if (Array.isArray(dl)) dl = dl[0]?.url || dl[0]
      if (typeof dl === 'object') dl = dl.url || dl.download
      let title = data?.title || data?.desc || 'TikTok'
      if (!dl) throw new Error('API no devolvió audio')
      const audioBuffer = await getBuffer(dl)
      await conn.sendMessage(m.chat, { audio: audioBuffer, mimetype: 'audio/mpeg', fileName: `${String(title).replace(/[^\w\s-]/gi,'').trim() || 'TikTok'}.mp3` }, { quoted: m })
      await conn.reply(m.chat, `${head}┏━━━━⊜ *TTMP3 LISTO*\n┃⋄ 🎵 ${title}\n┃⋄ ⚔️ API: Stellar\n${footer}`, m)
      return
    }

    // ═══════════ APK ═══════════
    if (['apk','apksearch','apkdl'].includes(command)) {
      const q = text.trim()
      const j = await getAPI('/search/apk', { query: q })
      let list = j.result || j.data || j.results || j
      if (!Array.isArray(list)) list = [list]
      list = list.flat().filter(Boolean)
      if (!list.length) throw new Error(`Sin resultados para "${q}"`)
      let v = list[0]
      let dl = v?.download || v?.dl || v?.url || v?.link || v?.apk
      if (Array.isArray(dl)) dl = dl[0]?.url || dl[0]
      if (typeof dl === 'object') dl = dl.url || dl.download
      let title = v?.name || v?.title || v?.app || q
      let icon = v?.icon || v?.image || v?.thumbnail || v?.logo || v?.cover
      let size = v?.size || v?.filesize || ''
      let version = v?.version || v?.ver || ''
      let developer = v?.developer || v?.author || ''
      if (!dl) throw new Error('API no devolvió APK')
      if (icon) { try { await conn.sendMessage(m.chat, { image: { url: icon }, caption: `${head}┏━━━━⊜ *DESCARGANDO APK*\n┃⋄ 📦 ${title}\n┃⋄ ⚔️ API: Stellar\n${footer}` }, { quoted: m }) } catch {} }
      let caption = `${head}┏━━━━⊜ *APK*\n┃⋄ 📦 ${title}\n${developer ? `┃⋄ 👑 Dev: ${developer}\n` : ''}${version ? `┃⋄ 🔖 Versión: ${version}\n` : ''}${size ? `┃⋄ 📦 Tamaño: ${size}\n` : ''}┃⋄ ⚔️ API: Stellar\n${footer}`
      await conn.sendMessage(m.chat, { document: { url: dl }, mimetype: 'application/vnd.android.package-archive', fileName: `${String(title).replace(/[^a-z0-9]/gi,'_')}.apk`, caption }, { quoted: m })
      return
    }

    // ═══════════ LYRICS ═══════════
    if (['lyrics','letra','lirica'].includes(command)) {
      const q = text.trim()
      const j = await getAPI('/tools/lyrics', { query: q })
      let data = j.result || j.data || j
      let lyrics = data?.lyrics || data?.letra || data?.lirica || data?.text || data?.result
      if (Array.isArray(lyrics)) lyrics = lyrics[0]?.lyrics || lyrics.join('\n')
      if (typeof lyrics === 'object') lyrics = lyrics.lyrics || lyrics.text
      let title = data?.title || data?.name || q
      let artist = data?.artist || data?.author || data?.artists || ''
      if (Array.isArray(artist)) artist = artist.map(a => a.name || a).join(', ')
      let thumb = data?.thumbnail || data?.cover || data?.image || data?.artwork
      if (!lyrics) throw new Error(`Sin letra para "${q}"`)
      if (thumb) { try { await conn.sendMessage(m.chat, { image: { url: thumb }, caption: `${head}┏━━━━⊜ *LETRA*\n┃⋄ 🎵 ${title}\n┃⋄ 👑 ${artist || 'Desconocido'}\n${footer}` }, { quoted: m }) } catch {} }
      let msg = `${head}┏━━━━⊜ *LETRA*\n┃⋄ 🎵 ${title}\n┃⋄ 👑 ${artist || 'Desconocido'}\n┃⋄ ⚔️ API: Stellar\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━\n\n${String(lyrics).slice(0, 3500)}`
      if (String(lyrics).length > 3500) {
        await conn.reply(m.chat, msg, m)
        await conn.reply(m.chat, String(lyrics).slice(3500, 7000), m)
      } else await conn.reply(m.chat, msg, m)
      return
    }

  } catch (e) {
    console.log(e)
    return conn.reply(m.chat, `${head}┏━━━━⊜ *ERROR*\n┃⋄ ⚠️ ${e.message}\n${footer}`, m)
  }
}

handler.help = ['play <texto>', 'spotify <texto>', 'ig <url>', 'tiktok <link>', 'ttmp3 <link>', 'apk <texto>', 'lyrics <texto>']
handler.tags = ['descargas']
handler.command = /^(play|spotify|apk|apksearch|apkdl|lyrics|letra|lirica|igdl|ig|instagram|igreel|tiktok|tt|ttmp3)$/i
handler.register = false

export default handler