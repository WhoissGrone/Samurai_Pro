let handler = async (m, { conn }) => {
  try { await m.react('⚔️') } catch {}
  await conn.reply(m.chat, `⚔️ *SAMURAI BOT* ⚔️\n\n👑 *Creador:* Samurai\n🗡️ *Número:* wa.me/51916441521\n\n_Escribele para soporte, no spam._`, m)
}

handler.help = ['creador']
handler.tags = ['info']
handler.command = ['owner', 'creator', 'creador', 'dueño']
export default handler