// ⚔️ SAMURAI BOT - AntiRaid
// code by G4TITO - limpio, sin tocar lógica

import { WAMessageStubType } from '@whiskeysockets/baileys'
import moment from 'moment-timezone'
import fetch from 'node-fetch'

export async function before(m, { conn, participants }) {
  if (!m.messageStubType || !m.isGroup) return true

  let chat = db.data.chats[m.chat]
  let groupName = (await conn.groupMetadata(m.chat)).subject
  let admins = participants.filter(p => p.admin)
  let groupPp = await conn.profilePictureUrl(m.chat, 'image').catch(() => './src/avatar_contact.png')

  let fakePromote = {
    key: { fromMe: false, participant: '0@s.whatsapp.net', ...false ? { remoteJid: 'status@broadcast' } : {} },
    message: {
      productMessage: {
        product: {
          productImage: { mimetype: 'image/jpeg', jpegThumbnail: catalogo },
          title: '⚔️ Demote Detectado - Samurai Bot',
          retailerId: '⚔️ Samurai Bot',
          productImageCount: 1
        },
        businessOwnerJid: '0@s.whatsapp.net'
      }
    }
  }

  let fakeDemote = {
    key: { fromMe: false, participant: '0@s.whatsapp.net', ...false ? { remoteJid: 'status@broadcast' } : {} },
    message: {
      productMessage: {
        product: {
          productImage: { mimetype: 'image/jpeg', jpegThumbnail: catalogo },
          title: '⚔️ Promote Detectado - Samurai Bot',
          retailerId: '⚔️ Samurai Bot',
          productImageCount: 1
        },
        businessOwnerJid: '0@s.whatsapp.net'
      }
    }
  }

  let thumb = await (await fetch(groupPp)).buffer()

  // 29 = PROMOTE - Subieron a admin
  if (chat.antiRaid && m.messageStubType == 29) {
    let text = `⚔️ *SAMURAI BOT* ⚔️\n\n`
    text += 'Recientemente se ha promovido un miembro a administrador, Para evitar raid, Este mensaje aparece.\n\n'
    text += '🪴 ◦ *Grupo* : ' + groupName + '\n'
    text += '🧃 ◦ *Usuario* : @' + m.messageStubParameters[0].split`@`[0] + '\n'
    text += '🪪 ◦ *De* : @' + m.sender.split`@`[0] + '\n'
    text += '🗓️ ◦ *Fecha* : ' + moment().format('DD/MM/YY - HH:mm:ss') + '\n\n'
    text += 'Este mensaje ha mencionado a todos los Admins.'
    text += `\n\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`

    await conn.sendUrl(m.chat, text, fakePromote, {
      mentionedJid: [m.sender, m.messageStubParameters[0], ...admins.map(a => a.id)],
      externalAdReply: { mediaType: 1, renderLargerThumbnail: true, thumbnail: thumb, thumbnailUrl: thumb, title: botname }
    })
  }

  // 30 = DEMOTE - Bajaron a admin
  if (chat.antiRaid && m.messageStubType == 30) {
    let text = `⚔️ *SAMURAI BOT* ⚔️\n\n`
    text += 'Recientemente se ha degradado un administrador a miembro, Para evitar raid, Este mensaje aparece.\n\n'
    text += '🪴 ◦ *Grupo* : ' + groupName + '\n'
    text += '🧃 ◦ *Usuario* : @' + m.messageStubParameters[0].split`@`[0] + '\n'
    text += '🪪 ◦ *De* : @' + m.sender.split`@`[0] + '\n'
    text += '🗓️ ◦ *Fecha* : ' + moment().format('DD/MM/YY - HH:mm:ss') + '\n\n'
    text += 'Este mensaje ha mencionado a todos los Admins.'
    text += `\n\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`

    await conn.sendUrl(m.chat, text, fakeDemote, {
      mentionedJid: [m.sender, m.messageStubParameters[0], ...admins.map(a => a.id)],
      externalAdReply: { mediaType: 1, renderLargerThumbnail: true, thumbnail: thumb, thumbnailUrl: thumb, title: botname }
    })
  }
}