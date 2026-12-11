import fetch from 'node-fetch'
import FormData from 'form-data'
import moment from 'moment-timezone'
moment.locale('es')

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
  const react = async (t) => { try { await conn.sendMessage(m.chat, { react: { text: t, key: m.key } }) } catch {} }
  const head = `꒰⚔️꒱ 𝗦𝗔𝗠𝗨𝗥𝗔𝗜 𝗕𝗢𝗧 ꒰🗡️꒱\n\n꒰꒱ ${fecha}\n`
  const foot = `\n\n─── ꒰🗡️꒱ 𝗦𝗔𝗠𝗨𝗥𝗔𝗜 𝗕𝗢𝗧 ───\n꒰⚔️꒱ Número: +51 916 441 521`

  const getLink = (data) => {
    if (!data) return null
    if (typeof data === 'string') return data.startsWith('http') ? data : null
    return data.url || data.link || data.result?.url || data.data?.url || data.data?.link || data.result || null
  }

  const getLinkById = async (id) => {
    try {
      let r = await fetch(`https://evogb.win/api/metadata/${id}`)
      let j = await r.json()
      return getLink(j) || j.url || j.file || j.data?.url || null
    } catch { return null }
  }

  const sendLinkOnly = async (link, id) => {
    if (!link && id) link = await getLinkById(id)
    if (!link) return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ SUBIDO ───\n\n꒰🗡️꒱ Se subió pero no me dio link\n꒰⚔️꒱ ID: ${id || '?'}` + foot, m)
    let txt = head + `\n─── ꒰⚔️꒱ SUBIDO ───\n\n꒰🗡️꒱ *Subido con éxito*\n\n꒰⚔️꒱ Link:\n${link}\n\n꒰🗡️꒱ ID: ${id || '—'}` + foot
    await conn.reply(m.chat, txt, m)
  }

  const uso = head + `\n─── ꒰⚔️꒱ USO ───\n\n꒰🗡️꒱ Responde a una imagen / video con *${usedPrefix}upp*\n꒰🗡️꒱ O usa: *${usedPrefix}tourl https://tu-imagen.jpg*` + foot

  try {
    await react('⚔️')

    // 1️⃣ SI RESPONDISTE A UNA IMAGEN / VIDEO / ARCHIVO -> SUBE ESO (funciona con .upp y .tourl)
    let q = m.quoted ? m.quoted : null
    let mime = q ? ((q.msg || q).mimetype || q.mimetype || '') : ''
    if (q && mime) {
      await conn.reply(m.chat, head + `\n꒰🗡️꒱ Subiendo tu archivo...\n꒰⚔️꒱ Espera un momento` + foot, m)
      let media = await q.download()
      let ext = mime.split('/')[1]?.split(';')[0] || 'jpg'
      let form = new FormData()
      form.append('file', media, { filename: `samurai-${Date.now()}.${ext}`, contentType: mime })
      form.append('author', 'SamuraiBot')
      let res = await fetch('https://evogb.win/api/upload', { method: 'POST', headers: form.getHeaders(), body: form })
      let data = await res.json()
      console.log(data)
      await sendLinkOnly(getLink(data), data.id || data.data?.id)
      await react('⚔️')
      return
    }

    // 2️⃣ SI ESCRIBISTE UN LINK -> SUBE EL LINK (funciona con .upp y .tourl)
    let urlMatch = (text || '').match(/https?:\/\/[^\s]+/i)
    if (urlMatch) {
      await conn.reply(m.chat, head + `\n꒰🗡️꒱ Subiendo tu link...\n꒰⚔️꒱ Espera un momento` + foot, m)
      let res = await fetch('https://evogb.win/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlMatch[0], author: 'SamuraiBot' })
      })
      let data = await res.json()
      console.log(data)
      await sendLinkOnly(getLink(data), data.id || data.data?.id)
      await react('⚔️')
      return
    }

    // 3️⃣ SI NO RESPONDISTE NADA NI PUSISTE LINK -> USO
    await react('⚔️')
    return conn.reply(m.chat, uso, m)

  } catch (e) {
    console.error(e)
    await react('⚔️')
    await conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ ERROR ───\n\n꒰🗡️꒱ Error: ${e.message}` + foot, m)
  }
}

handler.help = ['upp', 'tourl <url>']
handler.tags = ['tools']
handler.command = /^(upp|tourl)$/i
export default handler