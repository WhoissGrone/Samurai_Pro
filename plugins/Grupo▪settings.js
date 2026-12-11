let handler = async (m, { conn, args, usedPrefix, command }) => {
        let isClose = {
                'open': 'not_announcement',
                'on': 'not_announcement',
                'abrir': 'not_announcement',
                'close': 'announcement',
                'off': 'announcement',
                'cerrar': 'announcement',
        }[(args[0] || '')]
        if (isClose === undefined)
                throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_Elige una opción, samurai:_*

┏━━━━⊜ *GRUPO*
┃⋄ 🔒 ${usedPrefix + command} cerrar
┃⋄ 🔓 ${usedPrefix + command} abrir
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim()

        await conn.groupSettingUpdate(m.chat, isClose)

        try { await m.react(isClose === 'announcement' ? '🔒' : '🔓') } catch {}

        if (isClose === 'announcement') {
            await conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *GRUPO CERRADO*
┃⋄ 🔒 Solo los admins pueden hablar
┃⋄ 🗡️ Orden impuesta por el Samurai
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim(), m)
        } else {
            await conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *GRUPO ABIERTO*
┃⋄ 🔓 Todos pueden hablar
┃⋄ 🗡️ El dojo está abierto
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim(), m)
        }
}
handler.help = ['grupo <abrir/cerrar>']
handler.tags = ['group']
handler.command = /^(grupo)$/i
handler.register = false
handler.admin = true
handler.botAdmin = true

export default handler