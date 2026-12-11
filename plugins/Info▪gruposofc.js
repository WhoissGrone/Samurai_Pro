let handler = async (m, { conn }) => {
let msg = `
⚔️ *SAMURAI BOT* ⚔️

👋 Hola @${m.sender.split`@`[0]}, aquí tienes el grupo y canal oficial:

*_╭━━━⊜ ⌊• GRUPO OFICIAL •⌉_*
*_┃🎋❏ https://chat.whatsapp.com/PEGA_AQUI_TU_LINK_DEL_GRUPO_*
*_╰━━━━━━━━━━━━━━━━⊜_*

📢 *CANAL OFICIAL:*
https://whatsapp.com/channel/0029Vb9a8znAu3aGrw1ZJ90V

🗡️ *Únete y no hagas spam.*
`

try { await m.react('⚔️') } catch {}

await conn.reply(m.chat, msg, m, { mentions: [m.sender] })
}

handler.command = handler.help = ['gruposofc', 'grupos', 'gruposoficiales']
handler.tags = ['info']
export default handler