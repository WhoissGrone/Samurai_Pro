// ─── LÓGICA DEL WELCOME - NO ES COMANDO, ES LA FUNCIÓN QUE ARMA TODO ───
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

// ─── TEST USA LA LÓGICA ───
let handler = async (m, { conn, command, isAdmin, isOwner }) => {
  if (!isAdmin && !isOwner) return conn.reply(m.chat, `❌ Solo admins`, m)
  if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {}
  let c = global.db.data.chats[m.chat]
  let isBye = command.toLowerCase() === 'byetest'
  let texto = isBye ? (c.byeText || c.sBye || conn.bye) : (c.welcomeText || c.sWelcome || conn.welcome)
  let { meta, pp, about } = await getWelcomeData(conn, m.chat, m.sender)
  let caption = buildWelcome({ texto, user: m.sender, meta, about, titulo: isBye ? '💀 SAMURAI SE FUE' : '⚔️ ¡NUEVO SAMURAI!' })
  await conn.sendMessage(m.chat, { image: { url: pp }, caption, mentions: [m.sender] }, { quoted: m })
}
handler.help = ['welcometest','byetest']
handler.tags = ['grupo']
handler.command = ['welcometest','byetest']
handler.group = true
handler.admin = true
export default handler