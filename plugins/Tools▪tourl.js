import fetch from 'node-fetch'
import FormData from 'form-data'
import moment from 'moment-timezone'
moment.locale('es')

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
  const head = `꒰⚔️꒱ 𝗦𝗔𝗠𝗨𝗥𝗔𝗜 𝗕𝗢𝗧 ꒰🗡️꒱\n\n꒰꒱ ${fecha}\n`
  const foot = `\n\n─── ꒰🗡️꒱ 𝗦𝗔𝗠𝗨𝗥𝗔𝗜 𝗕𝗢𝗧 ───\n꒰⚔️꒱ Número: +51 916 441 521`

  const getLink = (data) => {
    if (!data) return null
    if (typeof data === 'string') return data.startsWith('http') ? data : null
    return data.url || data.link || data.result?.url || data.data?.url || data.data?.link || data.result || null
  }

  try { await m.react('⚔️') } catch {}

  // 1️⃣ SI RESPONDES A IMAGEN / VIDEO / ARCHIVO
  let q = m.quoted ? m.quoted : null
  let mime = q ? ((q.msg || q).mimetype || q.mimetype || '') : ''
  if (q && mime) {
    try {
      await conn.reply(m.chat, head + `\n꒰🗡️꒱ Subiendo tu archivo...\n꒰⚔️꒱ Espera un momento` + foot, m)
      let media = await q.download()
      let ext = mime.split('/')[1]?.split(';')[0] || 'jpg'
      let form = new FormData()
      form.append('file', media, { filename: `samurai-${Date.now()}.${ext}`, contentType: mime })
      form.append('author', 'SamuraiBot')

      // POST multipart/form-data
      let res = await fetch('https://evogb.win/api/upload', {
        method: 'POST',
        headers: form.getHeaders(),
        body: form
      })
      let data = await res.json()
      console.log(data)

      let link = getLink(data)
      if (!link && data.id) {
        // GET /api/metadata/:id
        try {
          let r2 = await fetch(`https://evogb.win/api/metadata/${data.id}`)
          let j2 = await r2.json()
          link = getLink(j2)
        } catch {}
      }
      if (!link) return conn.reply(m.chat, head + `\n꒰🗡️꒱ Se subió pero no me dio link` + foot, m)

      return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ SUBIDO ───\n\n꒰🗡️꒱ *Subido con éxito*\n\n꒰⚔️꒱ Link:\n${link}` + foot, m)
    } catch (e) {
      return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ ERROR ───\n\n꒰🗡️꒱ Error: ${e.message}` + foot, m)
    }
  }

  // 2️⃣ SI PONES UN LINK: .tourl https://...
  let urlMatch = (text || '').match(/https?:\/\/[^\s]+/i)
  if (urlMatch) {
    try {
      await conn.reply(m.chat, head + `\n꒰🗡️꒱ Subiendo tu link...\n꒰⚔️꒱ Espera un momento` + foot, m)

      // POST application/json
      let res = await fetch('https://evogb.win/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlMatch[0], author: 'SamuraiBot' })
      })
      let data = await res.json()
      console.log(data)

      let link = getLink(data)
      if (!link && data.id) {
        try {
          let r2 = await fetch(`https://evogb.win/api/metadata/${data.id}`)
          let j2 = await r2.json()
          link = getLink(j2)
        } catch {}
      }
      if (!link) return conn.reply(m.chat, head + `\n꒰🗡️꒱ Se subió pero no me dio link` + foot, m)

      return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ SUBIDO ───\n\n꒰🗡️꒱ *Subido con éxito*\n\n꒰⚔️꒱ Link:\n${link}` + foot, m)
    } catch (e) {
      return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ ERROR ───\n\n꒰🗡️꒱ Error: ${e.message}` + foot, m)
    }
  }

  // 3️⃣ SI NO PUSISTE NADA
  return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ USO ───\n\n꒰🗡️꒱ Responde a una imagen con *${usedPrefix}tourl*\n꒰🗡️꒱ O usa: *${usedPrefix}tourl https://tu-imagen.jpg*` + foot, m)
}

handler.help = ['tourl', 'upp']
handler.tags = ['tools']
handler.command = /^(tourl|upp)$/i
export default handler