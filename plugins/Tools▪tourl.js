import fetch from 'node-fetch'
import FormData from 'form-data'
import moment from 'moment-timezone'
moment.locale('es')

let handler = async (m, { conn, text, usedPrefix }) => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
  const head = `꒰⚔️꒱ 𝗦𝗔𝗠𝗨𝗥𝗔𝗜 𝗕𝗢𝗧 ꒰🗡️꒱\n\n꒰꒱ ${fecha}\n`
  const foot = `\n\n─── ꒰🗡️꒱ 𝗦𝗔𝗠𝗨𝗥𝗔𝗜 𝗕𝗢𝗧 ───\n꒰⚔️꒱ Número: +51 916 441 521`

  // ❌ NO armes el link así: `https://files.evogb.win/${id}.jpg` -> eso da la página principal
  // ✅ Usa SIEMPRE lo que te devuelve la API en data.url

  const getLink = (data) => {
    if (!data) return null
    if (typeof data === 'string') return data.startsWith('http') ? data : null
    // Todos los campos posibles que puede devolver evogb
    return data.url || data.link || data.fileUrl || data.file || data.path ||
           data.data?.url || data.data?.link || data.data?.fileUrl || data.data?.file ||
           data.result?.url || data.result?.link || null
  }

  try { await m.react('⚔️') } catch {}

  let q = m.quoted ? m.quoted : null
  let mime = q ? ((q.msg || q).mimetype || q.mimetype || '') : ''
  let urlMatch = (text || '').match(/https?:\/\/[^\s]+/i)

  if (!q && !urlMatch) {
    return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ USO ───\n\n꒰🗡️꒱ Responde a una imagen con *${usedPrefix}tourl*\n꒰🗡️꒱ O usa: *${usedPrefix}tourl https://tu-imagen.jpg*` + foot, m)
  }

  try {
    await conn.reply(m.chat, head + `\n꒰🗡️꒱ Subiendo...\n꒰⚔️꒱ Espera un momento` + foot, m)
    let data = null

    if (q && mime) {
      let media = await q.download()
      let ext = mime.split('/')[1]?.split(';')[0] || 'jpg'
      let form = new FormData()
      form.append('file', media, { filename: `samurai-${Date.now()}.${ext}`, contentType: mime })
      form.append('author', 'SamuraiBot')
      let res = await fetch('https://evogb.win/api/upload', { method: 'POST', headers: form.getHeaders(), body: form })
      data = await res.json()
    } else {
      let res = await fetch('https://evogb.win/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlMatch[0], author: 'SamuraiBot' })
      })
      data = await res.json()
    }

    console.log('=== EVOGB RESPUESTA ===', JSON.stringify(data, null, 2))

    let link = getLink(data)

    // Si solo te dio ID, pide el metadata para sacar el link REAL
    let id = data?.id || data?.data?.id || null
    if (!link && id) {
      try {
        let r2 = await fetch(`https://evogb.win/api/metadata/${id}`)
        let j2 = await r2.json()
        console.log('=== EVOGB METADATA ===', JSON.stringify(j2, null, 2))
        link = getLink(j2)
        // Si metadata tampoco da url, te muestro todo para ver qué da
        if (!link) return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ RESPUESTA API ───\n\n${JSON.stringify(j2, null, 2).slice(0, 1500)}` + foot, m)
      } catch {}
    }

    if (!link) {
      // Te muestro la respuesta cruda para que veas qué campo trae el link
      return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ RESPUESTA API ───\n\n${JSON.stringify(data, null, 2).slice(0, 1500)}` + foot, m)
    }

    // ✅ Link real de la API, sin inventar nada
    return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ SUBIDO ───\n\n꒰🗡️꒱ *Subido con éxito*\n\n꒰⚔️꒱ Link:\n${link}` + foot, m)

  } catch (e) {
    return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ ERROR ───\n\n꒰🗡️꒱ Error: ${e.message}` + foot, m)
  }
}

handler.help = ['tourl', 'upp']
handler.tags = ['tools']
handler.command = /^(tourl|upp)$/i
export default handler