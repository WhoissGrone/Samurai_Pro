import fetch from 'node-fetch'
import FormData from 'form-data'
import moment from 'moment-timezone'
moment.locale('es')

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
  const react = async (t) => { try { await conn.sendMessage(m.chat, { react: { text: t, key: m.key } }) } catch {} }
  const head = `꒰⚔️꒱ 𝗦𝗔𝗠𝗨𝗥𝗔𝗜 𝗕𝗢𝗧 ꒰🗡️꒱\n\n꒰꒱ ${fecha}\n`
  const foot = `\n\n─── ꒰🗡️꒱ 𝗦𝗔𝗠𝗨𝗥𝗔𝗜 𝗕𝗢𝗧 ───\n꒰⚔️꒱ Número: +51 916 441 521`

  // 1️⃣ CATBOX - con headers arreglados
  const subirCatbox = async (buffer, filename) => {
    let form = new FormData()
    form.append('reqtype', 'fileupload')
    form.append('fileToUpload', buffer, { filename })
    let res = await fetch('https://catbox.moe/user/api.php', {
      method: 'POST',
      headers: form.getHeaders(),
      body: form
    })
    let txt = (await res.text()).trim()
    console.log('CATBOX:', txt)
    if (!txt.startsWith('https://')) throw new Error('Catbox: ' + txt)
    return txt
  }

  // 2️⃣ TMPFILES - respaldo que sí está activo
  const subirTmpfiles = async (buffer, filename) => {
    let form = new FormData()
    form.append('file', buffer, { filename })
    let res = await fetch('https://tmpfiles.org/api/v1/upload', {
      method: 'POST',
      headers: form.getHeaders(),
      body: form
    })
    let j = await res.json()
    console.log('TMPFILES:', JSON.stringify(j))
    let url = j?.data?.url
    if (!url) throw new Error('Tmpfiles: ' + JSON.stringify(j))
    return url
  }

  // 3️⃣ UGUU - tercer respaldo
  const subirUguu = async (buffer, filename) => {
    let form = new FormData()
    form.append('files[]', buffer, { filename })
    let res = await fetch('https://uguu.se/upload.php', {
      method: 'POST',
      headers: form.getHeaders(),
      body: form
    })
    let j = await res.json()
    console.log('UGUU:', JSON.stringify(j))
    let url = j?.files?.[0]?.url
    if (!url) throw new Error('Uguu: ' + JSON.stringify(j))
    return url
  }

  const subir = async (buffer, filename) => {
    let errores = []
    for (let fn of [subirCatbox, subirTmpfiles, subirUguu]) {
      try { return await fn(buffer, filename) } catch (e) { errores.push(e.message) }
    }
    throw new Error(errores.join(' | '))
  }

  try { await react('⚔️') } catch {}

  let q = m.quoted ? m.quoted : null
  let mime = q ? ((q.msg || q).mimetype || q.mimetype || '') : ''
  let urlMatch = (text || '').match(/https?:\/\/[^\s]+/i)

  if (!q && !urlMatch) {
    return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ USO ───\n\n꒰🗡️꒱ Responde a una imagen con *${usedPrefix}tourl*\n꒰🗡️꒱ O usa: *${usedPrefix}tourl https://tu-imagen.jpg*` + foot, m)
  }

  try {
    await conn.reply(m.chat, head + `\n꒰🗡️꒱ Subiendo...\n꒰⚔️꒱ Espera un momento` + foot, m)
    let buffer, filename

    if (q && mime) {
      buffer = await q.download()
      let ext = mime.split('/')[1]?.split(';')[0] || 'jpg'
      if (ext === 'jpeg') ext = 'jpg'
      filename = `samurai-${Date.now()}.${ext}`
    } else {
      let r = await fetch(urlMatch[0])
      buffer = Buffer.from(await r.arrayBuffer())
      let ext = urlMatch[0].split('.').pop().split('?')[0] || 'jpg'
      if (ext.length > 5) ext = 'jpg'
      filename = `samurai-${Date.now()}.${ext}`
    }

    let link = await subir(buffer, filename)

    return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ SUBIDO ───\n\n꒰🗡️꒱ *Subido con éxito*\n\n꒰⚔️꒱ Link:\n${link}` + foot, m)

  } catch (e) {
    console.error(e)
    return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ ERROR ───\n\n꒰🗡️꒱ Error: ${e.message}` + foot, m)
  }
}

handler.help = ['tourl', 'upp']
handler.tags = ['tools']
handler.command = /^(tourl|upp)$/i
export default handler