let handler = async (m, { conn }) => {
    try {
        let revoke = await conn.groupRevokeInvite(m.chat)

        try { await m.react('🔗') } catch {}

        await conn.reply(m.chat, `
⚔️ *SAMURAI BOT* ⚔️

┏━━━━⊜ *LINK RESTABLECIDO*
┃⋄ 🔗 Se restableció con éxito el link del grupo
┃⋄ ♾️ Link Nuevo:
┃⋄ https://chat.whatsapp.com/${revoke}
┃⋄ 🗡️ El link anterior ya no sirve
┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━
`.trim(), m)

    } catch (e) {
        throw `
⚔️ *SAMURAI BOT* ⚔️

⚠️ *_No se pudo restablecer el link, samurai._*
`.trim()
    }
}

handler.tags = ['group']
handler.command = handler.help = ['resetlink', 'revoke']
handler.botAdmin = true
handler.admin = true
handler.group = true
handler.register = false

export default handler