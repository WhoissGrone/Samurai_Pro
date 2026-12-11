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
    return data.url || data.link || data.fileUrl || data.file || data.path ||
           data.data?.url || data.data?.link || data.data?.fileUrl || data.data?.file ||
           data.result?.url || data.result?.link || null
  }

  // ✅ Verifica si el link SÍ es imagen/video y NO es la página principal
  const linkSirve = async (url) => {
    try {
      let r = await fetch(url, { method: 'HEAD', redirect: 'manual' })
      let ct = r.headers.get('content-type') || ''
      // Si es text/html es la página principal, NO sirve
      if (ct.includes('text/html')) return false
      if (ct.startsWith('image/') || ct.startsWith('video/') || ct.startsWith('audio/') || ct.startsWith('application/')) return true
      // Si da 200 y no es html, también sirve
      if (r.status === 200) return true
      return false
    } catch { return false }
  }

  const buscarLinkBueno = async (data, id) => {
    let candidatos = []
    let base = getLink(data)
    if (base) candidatos.push(base)
    if (id) {
      // Todas las formas posibles que usa evogb
      candidatos.push(
        `https://files.evogb.win/${id}`,
        `https://files.evogb.win/${id}.jpg`,
        `https://evogb.win/files/${id}`,
        `https://evogb.win/files/${id}.jpg`,
        `https://evogb.win/file/${id}`,
        `https://evogb.win/api/file/${id}`,
        `https://evogb.win/api/files/${id}`,
        `https://evogb.win/api/download/${id}`,
        `https://evogb.win/${id}`
      )
      // Metadata por si ahí está el link real
      try {
        let r = await fetch(`https://evogb.win/api/metadata/${id}`)
        let j = await r.json()
        let l2 = getLink(j)
        if (l2) candidatos.unshift(l2)
        console.log('METADATA:', JSON.stringify(j))
      } catch {}
    }
    console.log('CANDIDATOS:', candidatos)
    for (let url of [...new Set(candidatos)]) {
      if (await linkSirve(url)) return url
    }
    return null
  }

  const sendLinkOnly = async (data, id) => {
    let link = await buscarLinkBueno(data, id)
    if (!link) {
      return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ SUBIDO ───\n\n꒰🗡️꒱ Se subió pero ningún link abre la imagen\n꒰⚔️꒱ ID: ${id || '?'}\n\n꒰🗡️꒱ Respuesta API:\n${JSON.stringify(data).slice(0, 1000)}` + foot, m)
    }
    return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ SUBIDO ───\n\n꒰🗡️꒱ *Subido con éxito*\n\n꒰⚔️꒱ Link:\n${link}\n\n꒰🗡️꒱ ID: ${id || '—'}` + foot, m)
  }

  // ============ .tourl https://... ============
  if (command === 'tourl') {
    let urlMatch = (text || '').match(/https?:\/\/[^\s]+/i)
    // Si respondiste a imagen con .tourl, pásalo a .upp
    let q = m.quoted ? m.quoted : null
    let mimeQ = q ? ((q.msg || q).mimetype || q.mimetype || '') : ''
    if (!urlMatch && q && mimeQ) {
      command = 'upp' // cae abajo a subir archivo
    } else if (!urlMatch) {
      await react('⚔️')
      return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ USO ───\n\n꒰🗡️꒱ Responde a una imagen con *${usedPrefix}tourl*\n꒰🗡️꒱ O usa: *${usedPrefix}tourl https://tu-imagen.jpg*` + foot, m)
    } else {
      try {
        await react('⚔️')
        await conn.reply(m.chat, head + `\n꒰🗡️꒱ Subiendo tu link...\n꒰⚔️꒱ Espera un momento` + foot, m)
        let res = await fetch('https://evogb.win/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: urlMatch[0], author: 'SamuraiBot' })
        })
        let data = await res.json()
        console.log(data)
        await sendLinkOnly(data, data.id || data.data?.id)
        await react('⚔️')
      } catch (e) {
        await react('⚔️')
        await conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ ERROR ───\n\n꒰🗡️꒱ Error: ${e.message}` + foot, m)
      }
      return
    }
  }

  // ============ .upp responde a archivo ============
  if (command === 'upp' || command === 'tourl') {
    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || q.mimetype || ''
    if (!mime) {
      await react('⚔️')
      return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ USO ───\n\n꒰🗡️꒱ Responde a una imagen / video / archivo con *${usedPrefix}upp*` + foot, m)
    }
    try {
      await react('⚔️')
      await conn.reply(m.chat, head + `\n꒰🗡️꒱ Subiendo tu archivo...\n꒰⚔️꒱ Espera un momento` + foot, m)
      let media = await q.download()
      let ext = mime.split('/')[1]?.split(';')[0] || 'jpg'
      let form = new FormData()
      form.append('file', media, { filename: `samurai-${Date.now()}.${ext}`, contentType: mime })
      form.append('author', 'SamuraiBot')

      let res = await fetch('https://evogb.win/api/upload', {
        method: 'POST',
        headers: form.getHeaders(),
        body: form
      })
      let data = await res.json()
      console.log(data)
      await sendLinkOnly(data, data.id || data.data?.id)
      await react('⚔️')
    } catch (e) {
      console.error(e)
      await react('⚔️')
      await conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ ERROR ───\n\n꒰🗡️꒱ Error: ${e.message}` + foot, m)
    }
    return
  }
}

handler.help = ['upp', 'tourl <url>']
handler.tags = ['tools']
handler.command = /^(upp|tourl)$/i
export default handler