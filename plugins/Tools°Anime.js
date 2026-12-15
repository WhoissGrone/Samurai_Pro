import crypto from "crypto"
import { FormData, Blob } from "formdata-node"
import { fileTypeFromBuffer } from "file-type"
import fetch from 'node-fetch'
import axios from 'axios'

async function myCloud(content) {
  const ft = await fileTypeFromBuffer(content)
  const form = new FormData()
  form.append("file", new Blob([content], { type: ft?.mime || 'image/jpeg' }), `${crypto.randomBytes(5).toString("hex")}.${ft?.ext || 'jpg'}`)
  const r = await fetch("https://evogb.win/api/upload", { method: "POST", body: form })
  const j = await r.json()
  const url = j.url || j.data?.url || j.data
  if (!url) throw new Error('myCloud no devolvió URL: ' + JSON.stringify(j).slice(0,200))
  return url
}

async function faaBuffer(apiUrl) {
  const res = await fetch(apiUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } })
  const ct = res.headers.get('content-type') || ''

  // 1. Si ya viene imagen directa
  if (ct.includes('image')) {
    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.length < 1000) throw new Error('Imagen muy pequeña / API vacía')
    return buf
  }

  const txt = await res.text()
  let j
  try { j = JSON.parse(txt) } catch {
    if (txt.trim().startsWith('<!DOCTYPE')) throw new Error('API caída - devolvió HTML')
    throw new Error('Respuesta no JSON: ' + txt.slice(0,200))
  }

  console.log('[TOANIME] Respuesta API:', JSON.stringify(j).slice(0,500))

  // 2. Buscar URL en TODAS las formas posibles
  let url =
    j?.result?.image ||
    j?.result?.url ||
    j?.result?.link ||
    j?.data?.image ||
    j?.data?.url ||
    j?.data?.link ||
    j?.image ||
    j?.url ||
    j?.link ||
    (typeof j?.result === 'string' ? j.result : null) ||
    (typeof j?.data === 'string' ? j.data : null)

  // Si result es objeto con otra key
  if (!url && typeof j?.result === 'object') {
    url = Object.values(j.result).find(v => typeof v === 'string' && v.startsWith('http'))
  }
  if (!url && typeof j?.data === 'object') {
    url = Object.values(j.data).find(v => typeof v === 'string' && v.startsWith('http'))
  }

  if (!url || !String(url).startsWith('http')) {
    throw new Error('API no dio url. Keys: ' + Object.keys(j || {}).join(',') + ' | Resp: ' + JSON.stringify(j).slice(0,300))
  }

  const { data } = await axios.get(String(url).trim(), { responseType: 'arraybuffer', headers: { 'User-Agent': 'Mozilla/5.0' } })
  return Buffer.from(data)
}

let handler = async (m, { conn, text, command }) => {
  let link = text?.trim()
  let q = m.quoted ? m.quoted : m
  let mime = (q.msg || q).mimetype || ''

  if (!/image/.test(mime) && !link) {
    return conn.sendMessage(m.chat, { text: `⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *TOANIME*
┃⋄ ⚠️ Responde a una foto con .${command}
┃⋄ O manda .${command} + link de imagen
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
⚔️ Número: +51 916 441 521` }, { quoted: m })
  }

  try {
    await conn.sendMessage(m.chat, { react: { text: '⚔️', key: m.key } })

    if (/image/.test(mime) && !link) {
      let media = await q.download()
      link = await myCloud(media)
    }

    console.log('[TOANIME] Link a convertir:', link)
    const buf = await faaBuffer(`https://api-faa.my.id/faa/toanime?url=${encodeURIComponent(link)}`)

    await conn.sendMessage(m.chat, { image: buf, caption: `⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *TOANIME*
┃⋄ ✅ Anime listo
┃⋄ 🖼️ Peso: ${(buf.length/1024).toFixed(0)} KB
┃⋄ 🗡️ Nuevo estilo del dojo
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
⚔️ Número: +51 916 441 521` }, { quoted: m })

  } catch (e) {
    console.log('[TOANIME ERROR]', e)
    return conn.sendMessage(m.chat, { text: `⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *ERROR*
┃⋄ ❌ ${e.message}
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
⚔️ Número: +51 916 441 521` }, { quoted: m })
  }
}

handler.command = ['toanime', 'anime']
handler.tags = ['ai']
handler.help = ['toanime']
handler.group = true
export default handler