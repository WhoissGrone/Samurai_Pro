import fetch from 'node-fetch'
import FormData from 'form-data'
import moment from 'moment-timezone'
moment.locale('es')

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
  const react = async (t) => { try { await conn.sendMessage(m.chat, { react: { text: t, key: m.key } }) } catch {} }
  const head = `꒰⚔️꒱ 𝗦𝗔𝗠𝗨𝗥𝗔𝗜 𝗕𝗢𝗧 ꒰🗡️꒱\n\n꒰꒱ ${fecha}\n`
  const foot = `\n\n─── ꒰🗡️꒱ 𝗦𝗔𝗠𝗨𝗥𝗔𝗜 𝗕𝗢𝗧 ───\n꒰⚔️꒱ Número: +51 916 441 521`

  // Sube a Catbox - https://catbox.moe
  const subirCatbox = async (buffer, filename) => {
    let form = new FormData()
    form.append('reqtype', 'fileupload')
    form.append('fileToUpload', buffer, { filename })
    let res = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: form })
    let txt = (await res.text()).trim()
    if (!txt.startsWith('https://')) throw new Error('Catbox falló: ' + txt)
    return txt
  }

  // Sube a 0x0.st - respaldo
  const subir0x0 = async (buffer, filename) => {
    let form = new FormData()
    form.append('file', buffer, { filename })
    let res = await fetch('https://0x0.st', { method: 'POST', body: form })
    let txt = (await res.text()).trim()
    if (!txt.startsWith('https://')) throw new Error('0x0 falló: ' + txt)
    return txt
  }

  const subir = async (buffer, filename) => {
    try { return await subirCatbox(buffer, filename) } catch (e1) {
      console.log('Catbox falló, intento 0x0:', e1.message)
      return await subir0x0(buffer, filename)
    }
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
      // Respondiste a imagen / video / sticker / audio
      buffer = await q.download()
      let ext = mime.split('/')[1]?.split(';')[0] || 'jpg'
      if (ext === 'jpeg') ext = 'jpg'
      filename = `samurai-${Date.now()}.${ext}`
    } else {
      // Pusiste un link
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