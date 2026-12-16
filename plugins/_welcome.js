// ─── LÓGICA - SOLO ARMA EL MENSAJE, SIN COMANDO DE TEST ───
export function buildWelcome({ texto, user, meta, about, titulo }) {
  let date = new Date().toLocaleDateString('es-PE', { timeZone: 'America/Lima' })
  let time = new Date().toLocaleTimeString('es-PE', { timeZone: 'America/Lima', hour: '2-digit', minute: '2-digit' })
  let final = texto
    .replace(/@user/g, `@${user.split('@')[0]}`)
    .replace(/@count/g, meta.participants.length)
    .replace(/@group/g, meta.subject)
    .replace(/@desc/g, meta.desc || 'Sin descripción')
    .replace(/@date/g, date)
    .replace(/@time/g, time)
    .replace(/@bio/g, about || 'Sin bio')
  return `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *${titulo}*\n┃⋄\n${final}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`
}
export async function getWelcomeData(conn, chatId, user) {
  let meta = await conn.groupMetadata(chatId).catch(() => ({ participants: [], subject: 'Grupo', desc: '' }))
  let pp = await conn.profilePictureUrl(user, 'image').catch(() => 'https://telegra.ph/file/24fa902ead26340f3df2c.png')
  let about = (await conn.fetchStatus(user).catch(() => null) || {}).status || 'Sin bio'
  return { meta, pp, about }
}
// Para que el loader no lo marque como error, default es la función de lógica
export default buildWelcome