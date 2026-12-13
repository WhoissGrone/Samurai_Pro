import axios from 'axios'
import FormData from 'form-data'
import moment from 'moment-timezone'
moment.locale('es')

async function stellarUpscale(buffer, scale, key) {
  let form = new FormData()
  form.append('file', buffer, { filename: `upscale-${scale}.jpg`, contentType: 'image/jpeg' })
  let url = `https://api.stellarwa.xyz/tools/upscale?method=local&scale=${scale}&key=${key}`
  let { data } = await axios.post(url, form, {
    headers: form.getHeaders(),
    responseType: 'arraybuffer',
    timeout: 180000
  })
  let str = data.toString('utf8').slice(0, 500)
  if (str.trim().startsWith('{')) {
    try {
      let json = JSON.parse(data.toString())
      let resultUrl = json.result || json.data || json.url
      if (resultUrl) {
        let img = await axios.get(resultUrl, { responseType: 'arraybuffer' })
        return Buffer.from(img.data)
      }
    } catch {}
  }
  return Buffer.from(data)
}

let handler = async (m, { conn, usedPrefix }) => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
  const head = `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *HD*\n┃⋄ 🕒 ${fecha}\n`
  const foot = `\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━\n⚔️ Número: +51 916 441 521`

  let q = m.quoted ? m.quoted : m
  let mime = (q.msg || q).mimetype || ''
  if (!/image/.test(mime)) {
    return conn.reply(m.chat, head + `\n┃⋄ ⚠️ Responde a una imagen con *${usedPrefix}hd*\n┃⋄ ⚔️ Hará: x2 y luego automático a x4` + foot, m)
  }

  let key = 'proyectsV2'

  try {
    await conn.sendMessage(m.chat, { react: { text: '⚔️', key: m.key } })
    let media = await q.download()

    let isHeavy = media.length > 2500000
    let statusMsg = await conn.sendMessage(m.chat, { text: head + `\n┃⋄ ${isHeavy ? 'PASO 1/1' : 'PASO 1/2'}\n┃⋄ ${isHeavy ? 'Imagen pesada, hago solo 1 paso x2...' : 'Mejorando a x2...'}` + foot }, { quoted: m })

    let firstHD = await stellarUpscale(media, 2, key)

    let finalHD = firstHD
    if (!isHeavy) {
      try {
        await conn.sendMessage(m.chat, { text: head + `\n┃⋄ PASO 2/2\n┃⋄ Mejorando a x4 automático...` + foot, edit: statusMsg.key })
      } catch {}
      finalHD = await stellarUpscale(firstHD, 2, key)
    }

    // ✅ FIX ENOENT - No usamos sendFile, mandamos el buffer directo
    await conn.sendMessage(m.chat, {
      image: finalHD,
      caption: head + `\n┃⋄ ✅ *${isHeavy ? 'HD x2 completado' : 'HD x4 completado'}* ⚔️\n┃⋄ ${isHeavy ? '1 paso x2 - imagen pesada' : 'x2 → x4 automático'}\n┃⋄ ⚔️ Stellar API` + foot
    }, { quoted: m })

    await conn.sendMessage(m.chat, { react: { text: '⚔️', key: m.key } })

  } catch (e) {
    console.error(e)
    await conn.sendMessage(m.chat, { react: { text: '⚔️', key: m.key } })
    conn.reply(m.chat, head + `\n┃⋄ ❌ Error: ${e.message}` + foot, m)
  }
}

handler.help = ['hd']
handler.tags = ['tools']
handler.command = ['hd', 'upscale', 'mejorar', 'remini']
export default handler