import moment from 'moment-timezone'
moment.locale('es')

if (!global.samuraiGames) global.samuraiGames = {}

const head = () => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
  return `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *JUEGOS*\n┃⋄ 🕒 ${fecha}\n`
}
const foot = `\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━\n⚔️ Número: +51 916 441 521`
const rand = (a) => a[Math.floor(Math.random() * a.length)]

// ─── ECONOMÍA ───
function getUser(m) {
  if (!global.db.data.users[m.sender]) global.db.data.users[m.sender] = {}
  let u = global.db.data.users[m.sender]
  if (u.coins == null) u.coins = 0
  if (u.xp == null) u.xp = 0
  if (u.nivel == null) u.nivel = 1
  if (!u.titulos) u.titulos = []
  if (!u.tituloActivo) u.tituloActivo = 'Novato'
  if (!u.inventario) u.inventario = []
  return u
}

function darRecompensa(m, monedas, xp) {
  let u = getUser(m)
  u.coins += monedas
  u.xp += xp
  // Subir de nivel cada 100 XP
  let nuevoNivel = Math.floor(u.xp / 100) + 1
  let subio = nuevoNivel > u.nivel
  if (subio) {
    u.nivel = nuevoNivel
    u.coins += 50 // Bonus por subir nivel
  }
  return { monedas, xp, subio, nivel: u.nivel, total: u.coins }
}

function txtRecompensa(r) {
  let t = `\n┃⋄ 💰 +${r.monedas} monedas | ✨ +${r.xp} XP`
  if (r.subio) t += `\n┃⋄ 🎉 ¡SUBISTE A NIVEL ${r.nivel}! +50 bonus`
  t += `\n┃⋄ Saldo: *${r.total} monedas*`
  return t
}

// ─── TIENDA ───
const TIENDA = [
  { id: 'novato', nombre: 'Título: Novato', precio: 0, tipo: 'titulo', desc: 'Para empezar' },
  { id: 'guerrero', nombre: 'Título: Guerrero ⚔️', precio: 200, tipo: 'titulo', desc: 'Ya no eres novato' },
  { id: 'leyenda', nombre: 'Título: Leyenda 👑', precio: 500, tipo: 'titulo', desc: 'Solo para pros' },
  { id: 'dios', nombre: 'Título: Dios Samurai 🔥', precio: 1000, tipo: 'titulo', desc: 'El máximo honor' },
  { id: 'katana', nombre: 'Katana Dorada 🗡️', precio: 300, tipo: 'item', desc: '+10% suerte en juegos' },
  { id: 'armadura', nombre: 'Armadura Samurai 🛡️', precio: 400, tipo: 'item', desc: 'Te protege de perder' },
  { id: 'amuleto', nombre: 'Amuleto de Suerte 🍀', precio: 150, tipo: 'item', desc: 'Doble recompensa 1 vez' },
]

let handler = async (m, { conn, command, text }) => {
  let cmd = command.toLowerCase()
  let name = m.pushName || 'Samurai'
  let u = getUser(m)

  try { await conn.sendMessage(m.chat, { react: { text: '⚔️', key: m.key } }) } catch {}

  // ─── 💰 PERFIL / CARTERA ───
  if (cmd === 'perfil' || cmd === 'cartera' || cmd === 'balance' || cmd === 'coins') {
    return conn.reply(m.chat, head() + `\n┃⋄ 👤 *PERFIL DE ${name}*\n┃⋄ 🏷️ Título: *${u.tituloActivo}*\n┃⋄ ⭐ Nivel: *${u.nivel}* | ✨ XP: *${u.xp}*\n┃⋄ 💰 Monedas: *${u.coins}*\n┃⋄ 🎒 Inventario: ${u.inventario.length ? u.inventario.join(', ') : 'Vacío'}\n┃⋄ 🏆 Títulos: ${u.titulos.length ? u.titulos.join(', ') : 'Novato'}\n┃⋄\n┃⋄ Usa *.tienda* para gastar` + foot, m)
  }

  // ─── 🏪 TIENDA ───
  if (cmd === 'tienda' || cmd === 'shop') {
    let lista = TIENDA.map((t, i) => `┃⋄ ${i + 1}. ${t.nombre}\n┃⋄    💰 ${t.precio} | ${t.desc}\n┃⋄    Compra: *.comprar ${t.id}*`).join('\n')
    return conn.reply(m.chat, head() + `\n┃⋄ 🏪 *TIENDA SAMURAI*\n┃⋄ Tu saldo: *${u.coins} monedas*\n┃⋄\n${lista}` + foot, m)
  }

  // ─── 🛒 COMPRAR ───
  if (cmd === 'comprar' || cmd === 'buy') {
    let id = (text || '').toLowerCase().trim()
    let item = TIENDA.find(t => t.id === id)
    if (!item) return conn.reply(m.chat, head() + `\n┃⋄ ⚠️ Usa *.tienda* y luego *.comprar guerrero*` + foot, m)
    if (u.coins < item.precio) return conn.reply(m.chat, head() + `\n┃⋄ ❌ Te faltan monedas\n┃⋄ Tienes: ${u.coins} | Necesitas: ${item.precio}` + foot, m)
    if (item.tipo === 'titulo' && u.titulos.includes(item.nombre)) return conn.reply(m.chat, head() + `\n┃⋄ Ya tienes ese título` + foot, m)
    if (item.tipo === 'item' && u.inventario.includes(item.nombre)) return conn.reply(m.chat, head() + `\n┃⋄ Ya tienes ese item` + foot, m)

    u.coins -= item.precio
    if (item.tipo === 'titulo') {
      u.titulos.push(item.nombre)
      u.tituloActivo = item.nombre
    } else {
      u.inventario.push(item.nombre)
    }
    return conn.reply(m.chat, head() + `\n┃⋄ ✅ *¡COMPRA EXITOSA!*\n┃⋄ Compraste: *${item.nombre}*\n┃⋄ Saldo restante: *${u.coins} monedas*` + foot, m)
  }

  // ─── 🏆 TOP RICOS ───
  if (cmd === 'top' || cmd === 'topricos' || cmd === 'ranking') {
    let users = Object.entries(global.db.data.users || {})
      .map(([id, data]) => ({ id, coins: data.coins || 0, nivel: data.nivel || 1 }))
      .sort((a, b) => b.coins - a.coins)
      .slice(0, 10)
    let lista = users.map((x, i) => `┃⋄ ${i + 1}. @${x.id.split('@')[0]} - 💰 ${x.coins} | ⭐ Nv.${x.nivel}`).join('\n')
    return conn.reply(m.chat, head() + `\n┃⋄ 🏆 *TOP 10 MÁS RICOS*\n┃⋄\n${lista || '┃⋄ Nadie tiene monedas aún'}` + foot, m, { mentions: users.map(x => x.id) })
  }

  // ─── 🎁 DIARIO ───
  if (cmd === 'diario' || cmd === 'daily') {
    let hoy = moment.tz('America/Lima').format('YYYY-MM-DD')
    if (u.ultimoDaily === hoy) return conn.reply(m.chat, head() + `\n┃⋄ ⏳ Ya reclamaste hoy, vuelve mañana` + foot, m)
    u.ultimoDaily = hoy
    let bonus = 100 + (u.nivel * 10)
    u.coins += bonus
    return conn.reply(m.chat, head() + `\n┃⋄ 🎁 *RECOMPENSA DIARIA*\n┃⋄ +${bonus} monedas por ser fiel\n┃⋄ Saldo: *${u.coins}*` + foot, m)
  }

  // ─── 🎲 DADOS ───
  if (cmd === 'dados' || cmd === 'dado') {
    let d1 = Math.floor(Math.random() * 6) + 1
    let d2 = Math.floor(Math.random() * 6) + 1
    let total = d1 + d2
    let r = total === 12 ? darRecompensa(m, 50, 20) : total >= 9 ? darRecompensa(m, 20, 10) : total === 2 ? darRecompensa(m, 5, 5) : darRecompensa(m, 10, 5)
    return conn.reply(m.chat, head() + `\n┃⋄ 🎲 *DADOS DE ${name}*\n┃⋄ Dado 1: ${d1} | Dado 2: ${d2} | Total: *${total}*` + txtRecompensa(r) + foot, m)
  }

  // ─── 🪙 MONEDA ───
  if (cmd === 'moneda' || cmd === 'coin') {
    let res = rand(['CARA', 'SELLO'])
    let r = darRecompensa(m, 10, 5)
    return conn.reply(m.chat, head() + `\n┃⋄ 🪙 Salió: *${res}*` + txtRecompensa(r) + foot, m)
  }

  // ─── ✂️ PPT ───
  if (cmd === 'ppt') {
    let eleccion = (text || '').toLowerCase().trim()
    if (!['piedra', 'papel', 'tijera'].includes(eleccion)) return conn.reply(m.chat, head() + `\n┃⋄ Usa: *.ppt piedra* / *.ppt papel* / *.ppt tijera*` + foot, m)
    let bot = rand(['piedra', 'papel', 'tijera'])
    let win = (eleccion === 'piedra' && bot === 'tijera') || (eleccion === 'papel' && bot === 'piedra') || (eleccion === 'tijera' && bot === 'papel')
    let r = eleccion === bot ? darRecompensa(m, 10, 5) : win ? darRecompensa(m, 30, 15) : darRecompensa(m, 5, 2)
    let res = eleccion === bot ? '🤝 EMPATE' : win ? '🏆 ¡GANASTE!' : '💀 PERDISTE'
    return conn.reply(m.chat, head() + `\n┃⋄ Tú: ${eleccion} | Bot: ${bot}\n┃⋄ ${res}` + txtRecompensa(r) + foot, m)
  }

  // ─── 🎰 RULETA ───
  if (cmd === 'ruleta' || cmd === 'roulette') {
    let num = Math.floor(Math.random() * 37)
    let r = num === 0 ? darRecompensa(m, 100, 30) : darRecompensa(m, 15, 5)
    return conn.reply(m.chat, head() + `\n┃⋄ 🎰 Número: *${num}*` + txtRecompensa(r) + (num === 0 ? `\n┃⋄ 🟢 ¡CERO! JACKPOT` : '') + foot, m)
  }

  // ─── 🔮 ADIVINA ───
  if (cmd === 'adivina') {
    if (!global.samuraiGames[m.chat]) {
      global.samuraiGames[m.chat] = { num: Math.floor(Math.random() * 100) + 1, intentos: 0 }
      return conn.reply(m.chat, head() + `\n┃⋄ 🔮 Pensé un número 1-100\n┃⋄ Usa: *.adivina 50*` + foot, m)
    }
    let guess = parseInt(text)
    if (!guess) return conn.reply(m.chat, head() + `\n┃⋄ Pon un número: *.adivina 50*` + foot, m)
    let game = global.samuraiGames[m.chat]
    game.intentos++
    if (guess === game.num) {
      let intentos = game.intentos
      delete global.samuraiGames[m.chat]
      let premio = intentos <= 3 ? 100 : intentos <= 5 ? 50 : 25
      let r = darRecompensa(m, premio, 25)
      return conn.reply(m.chat, head() + `\n┃⋄ 🎉 *¡LO ADIVINASTE!* Número: ${guess} en ${intentos} intentos` + txtRecompensa(r) + foot, m)
    }
    return conn.reply(m.chat, head() + `\n┃⋄ ${guess < game.num ? '📈 Más ARRIBA' : '📉 Más ABAJO'} | Intentos: ${game.intentos}` + foot, m)
  }

  // ─── 🧠 TRIVIA ───
  if (cmd === 'trivia' || cmd === 'pregunta') {
    let preguntas = [
      { q: '¿Capital de Japón?', a: 'tokio', opts: ['Tokio', 'Seúl', 'Pekín'] },
      { q: '¿Cuánto es 7 x 8?', a: '56', opts: ['54', '56', '64'] },
      { q: '¿Arma del samurai?', a: 'katana', opts: ['Katana', 'Espada', 'Shuriken'] },
      { q: '¿Año que llegó el hombre a la luna?', a: '1969', opts: ['1969', '1975', '1959'] },
      { q: '¿Azul + amarillo = ?', a: 'verde', opts: ['Verde', 'Morado', 'Naranja'] },
    ]
    let p = rand(preguntas)
    global.samuraiGames['trivia_' + m.chat] = p.a
    let opts = p.opts.sort(() => Math.random() - 0.5)
    return conn.reply(m.chat, head() + `\n┃⋄ 🧠 *TRIVIA*\n┃⋄ ${p.q}\n┃⋄ A) ${opts[0]} | B) ${opts[1]} | C) ${opts[2]}\n┃⋄ Responde: *.resp ${p.a}*` + foot, m)
  }

  if (cmd === 'resp' || cmd === 'responder') {
    let correcta = global.samuraiGames['trivia_' + m.chat]
    if (!correcta) return conn.reply(m.chat, head() + `\n┃⋄ Primero *.trivia*` + foot, m)
    if ((text || '').toLowerCase().trim() === correcta) {
      delete global.samuraiGames['trivia_' + m.chat]
      let r = darRecompensa(m, 40, 20)
      return conn.reply(m.chat, head() + `\n┃⋄ 🏆 *¡CORRECTO!* Respuesta: ${correcta}` + txtRecompensa(r) + foot, m)
    }
    return conn.reply(m.chat, head() + `\n┃⋄ ❌ Incorrecto, pista: empieza con ${correcta[0].toUpperCase()}` + foot, m)
  }

  // ─── 🎰 SLOT ───
  if (cmd === 'slot' || cmd === 'tragamonedas') {
    let emojis = ['🍒', '🍋', '🍇', '💎', '⚔️', '👑', '🔥', '🍀']
    let s1 = rand(emojis), s2 = rand(emojis), s3 = rand(emojis)
    let r = s1 === s2 && s2 === s3 ? darRecompensa(m, 150, 30) : (s1 === s2 || s2 === s3) ? darRecompensa(m, 20, 10) : darRecompensa(m, 5, 2)
    return conn.reply(m.chat, head() + `\n┃⋄ 🎰 | ${s1} | ${s2} | ${s3} |\n┃⋄ ${s1 === s2 && s2 === s3 ? '🎉 ¡JACKPOT!' : 'Suerte la próxima'}` + txtRecompensa(r) + foot, m)
  }

  // ─── 🎮 MENÚ ───
  if (cmd === 'juegos' || cmd === 'games') {
    return conn.reply(m.chat, head() + `
┃⋄ 🎮 *PACK JUEGOS + ECONOMÍA*
┃⋄
┃⋄ 💰 *.perfil* - Ver monedas / nivel
┃⋄ 🎁 *.diario* - Recompensa diaria
┃⋄ 🏪 *.tienda* - Ver qué comprar
┃⋄ 🛒 *.comprar guerrero* - Comprar
┃⋄ 🏆 *.top* - Top 10 ricos
┃⋄
┃⋄ 🎲 *.dados* | 🪙 *.moneda*
┃⋄ ✂️ *.ppt piedra* | 🎰 *.ruleta*
┃⋄ 🔮 *.adivina* | 🧠 *.trivia*
┃⋄ ✅ *.resp* | 🎰 *.slot*
┃⋄ 🎮 *.juegos*` + foot, m)
  }
}

handler.help = ['dados', 'moneda', 'ppt', 'ruleta', 'adivina', 'trivia', 'resp', 'slot', 'juegos', 'perfil', 'tienda', 'comprar', 'top', 'diario']
handler.tags = ['game']
handler.command = ['dados', 'dado', 'moneda', 'coin', 'ppt', 'ruleta', 'roulette', 'adivina', 'trivia', 'pregunta', 'resp', 'responder', 'slot', 'tragamonedas', 'juegos', 'games', 'perfil', 'cartera', 'balance', 'coins', 'tienda', 'shop', 'comprar', 'buy', 'top', 'topricos', 'ranking', 'diario', 'daily']

export default handler