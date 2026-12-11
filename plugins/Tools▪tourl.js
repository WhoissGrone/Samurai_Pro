import moment from 'moment-timezone'
moment.locale('es')

let handler = async (m, { conn, text, usedPrefix }) => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
  const react = async (t) => { try { await conn.sendMessage(m.chat, { react: { text: t, key: m.key } }) } catch {} }
  const head = `꒰⚔️꒱ 𝗦𝗔𝗠𝗨𝗥𝗔𝗜 𝗕𝗢𝗧 ꒰🗡️꒱\n\n꒰꒱ ${fecha}\n`
  const foot = `\n\n─── ꒰🗡️꒱ 𝗦𝗔𝗠𝗨𝗥𝗔𝗜 𝗕𝗢𝗧 ───\n꒰⚔️꒱ Número: +51 916 441 521`

  try { await react('⚔️') } catch {}

  let q = m.quoted ? m.quoted : null
  let mime = q ? ((q.msg || q).mimetype || q.mimetype || '') : ''
  let urlMatch = (text || '').match(/https?:\/\/[^\s]+/i)

  if (!q && !urlMatch) {
    return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ USO ───\n\n꒰🗡️꒱ Responde a una imagen con *${usedPrefix}tourl*\n꒰🗡️꒱ O usa: *${usedPrefix}tourl https://tu-imagen.jpg*` + foot, m)
  }

  try {
    await conn.reply(m.chat, head + `\n꒰🗡️꒱ Subiendo a Catbox...\n꒰⚔️꒱ Espera un momento` + foot, m)
    let buffer, filename, fileType

    if (q && mime) {
      buffer = await q.download()
      let ext = mime.split('/')[1]?.split(';')[0] || 'jpg'
      if (ext === 'jpeg') ext = 'jpg'
      filename = `samurai-${Date.now()}.${ext}`
      fileType = mime
    } else {
      let r = await fetch(urlMatch[0], { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36' } })
      buffer = Buffer.from(await r.arrayBuffer())
      let ext = urlMatch[0].split('.').pop().split('?')[0] || 'jpg'
      if (ext.length > 5) ext = 'jpg'
      filename = `samurai-${Date.now()}.${ext}`
      fileType = 'image/jpeg'
    }

    // ✅ FormData NATIVO + Blob + User-Agent de navegador
    // Así Catbox te reconoce como uploader válido, no como bot de Node
    let form = new FormData()
    form.append('reqtype', 'fileupload')
    form.append('userhash', '')
    form.append('fileToUpload', new Blob([buffer], { type: fileType }), filename)

    let res = await fetch('https://catbox.moe/user/api.php', {
      method: 'POST',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36',
        'Referer': 'https://catbox.moe/',
        'Origin': 'https://catbox.moe'
      },
      body: form
    })
    let link = (await res.text()).trim()
    console.log('CATBOX:', link)
    if (!link.startsWith('https://')) throw new Error(link)

    return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ SUBIDO ───\n\n꒰🗡️꒱ *Subido con éxito*\n\n꒰⚔️꒱ Link:\n${link}\n\n꒰🗡️꒱ ✅ Permanente, no caduca` + foot, m)

  } catch (e) {
    return conn.reply(m.chat, head + `\n─── ꒰⚔️꒱ ERROR ───\n\n꒰🗡️꒱ Error: ${e.message}` + foot, m)
  }
}

handler.help = ['tourl', 'upp']
handler.tags = ['tools']
handler.command = /^(tourl|upp)$/i
export default handler