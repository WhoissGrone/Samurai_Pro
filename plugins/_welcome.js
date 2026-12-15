import moment from 'moment-timezone'
moment.locale('es')

let registrado = false

function getChat(db, chatId) {
  if (!db.data.chats[chatId]) db.data.chats[chatId] = {}
  let c = db.data.chats[chatId]
  if (c.welcome == null) c.welcome = false
  if (!c.welcomeText) c.welcomeText = '⚔️ ¡Bienvenido/a @user al dojo!\n\n👥 Somos @count samurais\n📜 Lee las reglas con .reglas'
  if (!c.byeText) c.byeText = '💀 @user abandonó el dojo...\n\n👥 Quedamos @count samurais'
  return c
}

function reemplazar(texto, user, participants, groupName) {
  return texto
    .replace(/@user/g, `@${user.split('@')[0]}`)
    .replace(/@count/g, participants.length)
    .replace(/@group/g, groupName || 'este grupo')
    .replace(/@date/g, moment.tz('America/Lima').format('DD/MM/YYYY'))
    .replace(/@time/g, moment.tz('America/Lima').format('hh:mm a'))
}

async function enviarWelcome(conn, id, participants, action) {
  try {
    if (!global.db?.data?.chats?.[id]) return
    let c = getChat(global.db, id)
    if (!c.welcome) {
      console.log('[WELCOME] Grupo con welcome OFF, no saludo:', id)
      return
    }
    if (action !== 'add' && action !== 'remove') return

    let metadata = await conn.groupMetadata(id).catch(() => ({ participants: [], subject: 'Grupo' }))
    console.log('[WELCOME] Acción:', action, 'en', metadata.subject, 'usuarios:', participants)

    for (let user of participants) {
      let texto = action === 'add' ? c.welcomeText : c.byeText
      let final = reemplazar(texto, user, metadata.participants, metadata.subject)
      let pp = await conn.profilePictureUrl(user, 'image').catch(() => 'https://telegra.ph/file/24fa902ead26340f3df2c.png')
      let titulo = action === 'add' ? '⚔️ ¡NUEVO SAMURAI!' : '💀 SAMURAI SE FUE'
      try {
        await conn.sendMessage(id, { image: { url: pp }, caption: `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *${titulo}*\n┃⋄\n${final}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`, mentions: [user] })
      } catch (e) {
        console.log('[WELCOME] Falló con imagen, mando texto:', e.message)
        await conn.sendMessage(id, { text: final, mentions: [user] })
      }
    }
  } catch (e) { console.log('[WELCOME ERROR]', e) }
}

let handler = async (m) => {}

// ─── ESTO ES LA CLAVE: Se registra solo al primer mensaje ───
handler.before = async function (m, { conn }) {
  if (!registrado) {
    registrado = true
    console.log('[WELCOME] Registrando evento group-participants.update...')

    // Forma 1: Baileys nuevo
    if (conn.ev) {
      conn.ev.on('group-participants.update', async (update) => {
        console.log('[WELCOME] Evento detectado:', update)
        await enviarWelcome(conn, update.id, update.participants, update.action)
      })
      console.log('[WELCOME] Registrado con conn.ev ✅')
    }

    // Forma 2: Algunas bases usan conn.ev ya, otras usan ws
    // Si tu base usa otro sistema, el log de arriba te lo dirá
  }
  return true
}

export default handler