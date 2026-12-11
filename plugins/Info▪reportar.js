let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) throw `⚔️ *_Ingresa el error que deseas reportar._*\n\n_Ejemplo: ${usedPrefix}report El menú no manda texto_`
    if (text.length < 10) throw '⚔️ *_Especifique bien el error, mínimo 10 caracteres._*'
    if (text.length > 1000) throw '⚔️ *_Máximo 1000 caracteres para enviar el error._*'

    let ownerNumber = global.owner?.[0]?.[0]
    if (!ownerNumber) throw '⚔️ *_No tengo creador configurado para enviar el reporte._*'
    let ownerJid = String(ownerNumber).replace(/[^0-9]/g, '') + '@s.whatsapp.net'

    let teks = `⚔️ *[ REPORTE - SAMURAI BOT ]* ⚔️\n\n` +
    `👑 *Usuario:* @${m.sender.split`@`[0]}\n` +
    `💬 *Chat:* ${m.isGroup ? (await conn.getName(m.chat).catch(() => 'Grupo')) : 'Privado'}\n` +
    `🗡️ *Comando:* ${usedPrefix}${command}\n` +
    `📝 *Texto:* ${text}`

    // Manda al creador
    await conn.reply(ownerJid, m.quoted ? teks + `\n\n📩 *Mensaje citado:*\n${m.quoted.text || m.quoted.caption || ''}` : teks, m, { mentions: conn.parseMention(teks) })

    // Confirma al usuario
    await conn.reply(m.chat, '⚔️ *_El reporte se envió a mi creador, cualquier informe falso puede ocasionar baneo._*', m)
}

handler.help = ['reportar']
handler.tags = ['info']
handler.command = /^(report|reportar|bug|error)$/i
export default handler