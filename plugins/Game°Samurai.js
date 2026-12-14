import moment from 'moment-timezone'
moment.locale('es')

// Memoria de partidas
if (!global.samuraiGames) global.samuraiGames = {}

const head = () => {
  const fecha = moment.tz('America/Lima').format('DD/MM/YYYY hh:mm:ss a')
  return `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *JUEGOS*\n┃⋄ 🕒 ${fecha}\n`
}
const foot = `\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━\n⚔️ Número: +51 916 441 521`
const rand = (a) => a[Math.floor(Math.random() * a.length)]

let handler = async (m, { conn, command, text, args }) => {
  let cmd = command.toLowerCase()
  let chat = m.chat
  let sender = m.sender
  let name = m.pushName || 'Samurai'

  try { await conn.sendMessage(m.chat, { react: { text: '⚔️', key: m.key } }) } catch {}

  // ─── 🎲 DADOS ───
  if (cmd === 'dados' || cmd === 'dado') {
    let d1 = Math.floor(Math.random() * 6) + 1
    let d2 = Math.floor(Math.random() * 6) + 1
    let total = d1 + d2
    let msg = total === 12 ? '🔥 ¡DOBLE 6! ERES LEYENDA' : total === 2 ? '💀 ¡DOBLE 1! FATAL' : total >= 9 ? '🔥 ¡BUENA TIRADA!' : '😐 Tranqui...'
    return conn.reply(m.chat, head() + `\n┃⋄ 🎲 *DADOS DE ${name}*\n┃⋄ Dado 1: ${d1}\n┃⋄ Dado 2: ${d2}\n┃⋄ Total: *${total}*\n┃⋄ ${msg}` + foot, m)
  }

  // ─── 🪙 MONEDA ───
  if (cmd === 'moneda' || cmd === 'coin') {
    let res = rand(['CARA', 'SELLO'])
    let emoji = res === 'CARA' ? '🪙' : '👑'
    return conn.reply(m.chat, head() + `\n┃⋄ ${emoji} *MONEDA*\n┃⋄ Salió: *${res}*\n┃⋄ Jugador: ${name}` + foot, m)
  }

  // ─── ✂️ PPT ───
  if (cmd === 'ppt') {
    let eleccion = (text || '').toLowerCase().trim()
    if (!['piedra', 'papel', 'tijera'].includes(eleccion)) {
      return conn.reply(m.chat, head() + `\n┃⋄ ✂️ *PIEDRA, PAPEL O TIJERA*\n┃⋄ Usa: *.ppt piedra* / *.ppt papel* / *.ppt tijera*` + foot, m)
    }
    let bot = rand(['piedra', 'papel', 'tijera'])
    let emoji = { piedra: '🪨', papel: '📄', tijera: '✂️' }
    let win = (eleccion === 'piedra' && bot === 'tijera') || (eleccion === 'papel' && bot === 'piedra') || (eleccion === 'tijera' && bot === 'papel')
    let res = eleccion === bot ? '🤝 *EMPATE*' : win ? '🏆 *¡GANASTE, SAMURAI!*' : '💀 *PERDISTE*'
    return conn.reply(m.chat, head() + `\n┃⋄ Tú: ${emoji[eleccion]} ${eleccion}\n┃⋄ Bot: ${emoji[bot]} ${bot}\n┃⋄ ${res}` + foot, m)
  }

  // ─── 🎰 RULETA ───
  if (cmd === 'ruleta' || cmd === 'roulette') {
    let num = Math.floor(Math.random() * 37)
    let color = num === 0 ? '🟢 VERDE' : num % 2 === 0 ? '⚫ NEGRO' : '🔴 ROJO'
    let par = num === 0 ? 'CERO' : num % 2 === 0 ? 'PAR' : 'IMPAR'
    return conn.reply(m.chat, head() + `\n┃⋄ 🎰 *RULETA SAMURAI*\n┃⋄ Número: *${num}*\n┃⋄ Color: ${color}\n┃⋄ ${par}\n┃⋄ Jugador: ${name}` + foot, m)
  }

  // ─── 🔮 ADIVINA NÚMERO ───
  if (cmd === 'adivina') {
    if (!global.samuraiGames[chat]) {
      global.samuraiGames[chat] = { num: Math.floor(Math.random() * 100) + 1, intentos: 0 }
      return conn.reply(m.chat, head() + `\n┃⋄ 🔮 *ADIVINA EL NÚMERO*\n┃⋄ Pensé un número del 1 al 100\n┃⋄ Usa: *.adivina 50*` + foot, m)
    }
    let guess = parseInt(text)
    if (!guess) return conn.reply(m.chat, head() + `\n┃⋄ ⚠️ Pon un número: *.adivina 50*` + foot, m)
    let game = global.samuraiGames[chat]
    game.intentos++
    if (guess === game.num) {
      let intentos = game.intentos
      delete global.samuraiGames[chat]
      return conn.reply(m.chat, head() + `\n┃⋄ 🎉 *¡LO ADIVINASTE!*\n┃⋄ Número: *${guess}*\n┃⋄ Intentos: *${intentos}*\n┃⋄ Eres un samurai legendario ⚔️` + foot, m)
    }
    let pista = guess < game.num ? '📈 Más ARRIBA' : '📉 Más ABAJO'
    return conn.reply(m.chat, head() + `\n┃⋄ Tu número: ${guess}\n┃⋄ Pista: *${pista}*\n┃⋄ Intentos: ${game.intentos}` + foot, m)
  }

  // ─── 🧠 TRIVIA ───
  if (cmd === 'trivia' || cmd === 'pregunta') {
    let preguntas = [
      { q: '¿Cuál es la capital de Japón?', a: 'tokio', opts: ['Tokio', 'Seúl', 'Pekín'] },
      { q: '¿Cuánto es 7 x 8?', a: '56', opts: ['54', '56', '64'] },
      { q: '¿Qué animal es el símbolo de Perú?', a: 'vicuña', opts: ['Llama', 'Vicuña', 'Cóndor'] },
      { q: '¿En qué año llegó el hombre a la luna?', a: '1969', opts: ['1969', '1975', '1959'] },
      { q: '¿Cuál es el arma del samurai?', a: 'katana', opts: ['Katana', 'Espada', 'Shuriken'] },
      { q: '¿Cuántos días tiene un año bisiesto?', a: '366', opts: ['365', '366', '367'] },
      { q: '¿Qué color sale de mezclar azul + amarillo?', a: 'verde', opts: ['Verde', 'Morado', 'Naranja'] },
      { q: '¿Cuál es el río más largo del mundo?', a: 'amazonas', opts: ['Nilo', 'Amazonas', 'Yangtsé'] },
    ]
    let p = rand(preguntas)
    global.samuraiGames['trivia_' + chat] = p.a
    let opts = p.opts.sort(() => Math.random() - 0.5)
    return conn.reply(m.chat, head() + `\n┃⋄ 🧠 *TRIVIA SAMURAI*\n┃⋄ Pregunta: *${p.q}*\n┃⋄\n┃⋄ A) ${opts[0]}\n┃⋄ B) ${opts[1]}\n┃⋄ C) ${opts[2]}\n┃⋄\n┃⋄ Responde con *.resp ${p.a}* o solo el nombre` + foot, m)
  }

  // ─── ✅ RESPUESTA TRIVIA ───
  if (cmd === 'resp' || cmd === 'responder') {
    let correcta = global.samuraiGames['trivia_' + chat]
    if (!correcta) return conn.reply(m.chat, head() + `\n┃⋄ Primero juega *.trivia*` + foot, m)
    let r = (text || '').toLowerCase().trim()
    if (r === correcta) {
      delete global.samuraiGames['trivia_' + chat]
      return conn.reply(m.chat, head() + `\n┃⋄ 🏆 *¡CORRECTO!*\n┃⋄ Respuesta: *${correcta}*\n┃⋄ ${name} es un genio samurai` + foot, m)
    }
    return conn.reply(m.chat, head() + `\n┃⋄ ❌ Incorrecto, sigue intentando\n┃⋄ Pista: empieza con *${correcta[0].toUpperCase()}*` + foot, m)
  }

  // ─── 🎰 TRAGAMONEDAS ───
  if (cmd === 'slot' || cmd === 'tragamonedas') {
    let emojis = ['🍒', '🍋', '🍇', '💎', '⚔️', '👑', '🔥', '🍀']
    let s1 = rand(emojis), s2 = rand(emojis), s3 = rand(emojis)
    let win = s1 === s2 && s2 === s3
    let casi = s1 === s2 || s2 === s3 || s1 === s3
    let res = win ? '🎉 ¡JACKPOT! ¡TRIPLE!' : casi ? '😮 ¡CASI! Te faltó uno' : '💀 Nada, otra vez'
    return conn.reply(m.chat, head() + `\n┃⋄ 🎰 *TRAGAMONEDAS*\n┃⋄ | ${s1} | ${s2} | ${s3} |\n┃⋄ ${res}` + foot, m)
  }

  // ─── 📦 MENÚ JUEGOS ───
  if (cmd === 'juegos' || cmd === 'games') {
    return conn.reply(m.chat, head() + `
┃⋄ 🎮 *PACK DE JUEGOS SAMURAI*
┃⋄
┃⋄ 🎲 *.dados* - Tira 2 dados
┃⋄ 🪙 *.moneda* - Cara o sello
┃⋄ ✂️ *.ppt piedra* - Piedra papel tijera
┃⋄ 🎰 *.ruleta* - Ruleta 0-36
┃⋄ 🔮 *.adivina* - Adivina el número 1-100
┃⋄ 🔮 *.adivina 50* - Tu intento
┃⋄ 🧠 *.trivia* - Pregunta random
┃⋄ ✅ *.resp* - Responder trivia
┃⋄ 🎰 *.slot* - Tragamonedas
┃⋄ 🎮 *.juegos* - Ver este menú` + foot, m)
  }
}

handler.help = ['dados', 'moneda', 'ppt', 'ruleta', 'adivina', 'trivia', 'resp', 'slot', 'juegos']
handler.tags = ['game']
handler.command = ['dados', 'dado', 'moneda', 'coin', 'ppt', 'ruleta', 'roulette', 'adivina', 'trivia', 'pregunta', 'resp', 'responder', 'slot', 'tragamonedas', 'juegos', 'games']

export default handler