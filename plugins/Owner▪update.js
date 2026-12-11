import { execSync } from 'child_process'

let handler = async (m, { conn, text, command }) => {
  if (global.conn.user.jid != conn.user.jid) return
  if (!m.fromMe && !global.owner.map(v => v[0] + '@s.whatsapp.net').includes(m.sender)) return

  let isFix = /^(fix|reparar|arreglar)$/i.test(command)
  let cmd = isFix ? 'git pull && npm install' : 'git pull' + (m.fromMe && text ? ' ' + text : '')

  try { await m.react(isFix ? '🔧' : '⚔️') } catch {}

  await conn.reply(m.chat, `⚔️ *SAMURAI BOT*\n\n${isFix ? '🔧 Reparando...' : '🔄 Actualizando...'}\n\n_Espera un momento_`, m)

  try {
    let stdout = execSync(cmd, { timeout: 120000, maxBuffer: 1024 * 1024 * 5 }).toString()
    if (!stdout.trim()) stdout = isFix ? '✅ Reparado, sin cambios nuevos.' : '✅ Actualizado, ya estás en la última versión.'
    // WhatsApp corta mensajes muy largos, lo recortamos
    if (stdout.length > 3000) stdout = stdout.slice(0, 3000) + '\n... (recortado)'
    await conn.reply(m.chat, `⚔️ *SAMURAI BOT - ${isFix ? 'FIX' : 'UPDATE'}*\n\n${stdout}\n\n${isFix ? '🔧 Reinicia el bot para aplicar los cambios.' : '🔄 Reinicia el bot para aplicar los cambios.'}`, m)
  } catch (e) {
    await conn.reply(m.chat, `⚔️ *SAMURAI BOT*\n\n❌ Error en ${isFix ? 'fix' : 'update'}:\n${(e.stdout?.toString() || e.message || 'Error desconocido').slice(0, 2000)}`, m)
  }
}

handler.help = ['update', 'fix']
handler.tags = ['owner']
handler.command = /^(update|actualizar|fix|reparar|arreglar)$/i
handler.rowner = true
export default handler