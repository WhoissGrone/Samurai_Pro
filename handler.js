import { generateWAMessageFromContent } from "@whiskeysockets/baileys"
import { smsg } from './lib/simple.js'
import { dbg } from './lib/debug.js'
import { format } from 'util'
import { fileURLToPath } from 'url'
import path, { join } from 'path'
import { unwatchFile, watchFile } from 'fs'
import chalk from 'chalk'

const { proto } = (await import('@whiskeysockets/baileys'))
const isNumber = x => typeof x === 'number' && !isNaN(x)
const delay = ms => isNumber(ms) && new Promise(resolve => setTimeout(function () {
    clearTimeout(this)
    resolve()
}, ms))

export async function handler(chatUpdate) {
    this.msgqueque = this.msgqueque || []
    if (!chatUpdate)
        return
    this.pushMessage(chatUpdate.messages).catch(console.error)
    let m = chatUpdate.messages[chatUpdate.messages.length - 1]
    if (!m)
        return
    if (global.db.data == null)
        await global.loadDatabase()
    try {
        m = smsg(this, m) || m
        if (!m)
            return
        m.exp = 0
        m.cookie = false
        try {
            let user = global.db.data.users[m.sender]
            if (typeof user !== 'object')
                global.db.data.users[m.sender] = {}
            if (user) {
                if (!isNumber(user.exp)) user.exp = 0
                if (!isNumber(user.cookie)) user.cookie = 10
                if (!isNumber(user.lastclaim)) user.lastclaim = 0
                if (!('registered' in user)) user.registered = false
                if (!user.registered) {
                    if (!('name' in user)) user.name = m.name
                    if (!isNumber(user.age)) user.age = -1
                    if (!isNumber(user.regTime)) user.regTime = -1
                }
                if (!isNumber(user.afk)) user.afk = -1
                if (!('afkReason' in user)) user.afkReason = ''
                if (!('banned' in user)) user.banned = false
                if (!isNumber(user.warn)) user.warn = 0
                if (!isNumber(user.level)) user.level = 0
                if (!('role' in user)) user.role = 'Novato'
                if (!('autolevelup' in user)) user.autolevelup = true
                if (!isNumber(user.money)) user.money = 0
                if (!isNumber(user.health)) user.health = 100
                if (!isNumber(user.cookie)) user.cookie = 20
                if (!isNumber(user.potion)) user.potion = 0
                if (!isNumber(user.trash)) user.trash = 0
                if (!isNumber(user.wood)) user.wood = 0
                if (!isNumber(user.rock)) user.rock = 0
                if (!isNumber(user.string)) user.string = 0
                if (!isNumber(user.petFood)) user.petFood = 0
                if (!isNumber(user.emerald)) user.emerald = 0
                if (!isNumber(user.diamond)) user.diamond = 0
                if (!isNumber(user.gold)) user.gold = 0
                if (!isNumber(user.iron)) user.iron = 0
                if (!isNumber(user.blowfish)) user.blowfish = 0
                if (!isNumber(user.tropicalfish)) user.tropicalfish = 0
                if (!isNumber(user.commonfish)) user.commonfish = 0
                if (!isNumber(user.crab)) user.crab = 0
                if (!isNumber(user.locust)) user.locust = 0
                if (!isNumber(user.shrimp)) user.shrimp = 0
                if (!isNumber(user.squid)) user.squid = 0
                if (!isNumber(user.octopus)) user.octopus = 0
                if (!isNumber(user.common)) user.common = 0
                if (!isNumber(user.uncommon)) user.uncommon = 0
                if (!isNumber(user.mythic)) user.mythic = 0
                if (!isNumber(user.legendary)) user.legendary = 0
                if (!isNumber(user.pet)) user.pet = 0
                if (!isNumber(user.horse)) user.horse = 0
                if (!isNumber(user.horseexp)) user.horseexp = 0
                if (!isNumber(user.cat)) user.cat = 0
                if (!isNumber(user.catexp)) user.catexp = 0
                if (!isNumber(user.fox)) user.fox = 0
                if (!isNumber(user.foxexp)) user.foxexp = 0
                if (!isNumber(user.dog)) user.dog = 0
                if (!isNumber(user.dogexp)) user.dogexp = 0
                if (!isNumber(user.loro)) user.loro = 0
                if (!isNumber(user.loroexp)) user.loroexp = 0
                if (!isNumber(user.horselastfeed)) user.horselastfeed = 0
                if (!isNumber(user.catlastfeed)) user.catlastfeed = 0
                if (!isNumber(user.foxlastfeed)) user.foxlastfeed = 0
                if (!isNumber(user.doglastfeed)) user.doglastfeed = 0
                if (!isNumber(user.lorolastfeed)) user.lorolastfeed = 0
                if (!isNumber(user.strawberry)) user.strawberry = 0
                if (!isNumber(user.watermelon)) user.watermelon = 0
                if (!isNumber(user.grape)) user.grape = 0
                if (!isNumber(user.kiwi)) user.kiwi = 0
                if (!isNumber(user.armor)) user.armor = 0
                if (!isNumber(user.armordurability)) user.armordurability = 0
                if (!isNumber(user.sword)) user.sword = 0
                if (!isNumber(user.sworddurability)) user.sworddurability = 0
                if (!isNumber(user.pickaxe)) user.pickaxe = 0
                if (!isNumber(user.pickaxedurability)) user.pickaxedurability = 0
                if (!isNumber(user.fishingrod)) user.fishingrod = 0
                if (!isNumber(user.fishingroddurability)) user.fishingroddurability = 0
                if (!isNumber(user.lastclaim)) user.lastclaim = 0
                if (!isNumber(user.lastadventure)) user.lastadventure = 0
                if (!isNumber(user.lastfishing)) user.lastfishing = 0
                if (!isNumber(user.lastdungeon)) user.lastdungeon = 0
                if (!isNumber(user.lastduel)) user.lastduel = 0
                if (!isNumber(user.lastmining)) user.lastmining = 0
                if (!isNumber(user.lasthunt)) user.lasthunt = 0
                if (!isNumber(user.lastweekly)) user.lastweekly = 0
                if (!isNumber(user.lastmonthly)) user.lastmonthly = 0
            } else
                global.db.data.users[m.sender] = {
                    exp: 0, cookie: 15, lastclaim: 0, registered: false, name: m.name, age: -1, regTime: -1, afk: -1, afkReason: '', banned: false, warn: 0, level: 0, role: 'Novato', autolevelup: true,
                    money: 0, health: 100, potion: 10, trash: 0, wood: 0, rock: 0, string: 0,
                    emerald: 0, diamond: 0, gold: 0, iron: 0,
                    common: 0, uncommon: 0, mythic: 0, legendary: 0, pet: 0,
                    horse: 0, horseexp: 0, cat: 0, catexp: 0, fox: 0, foxexp: 0, dog: 0, dogexp: 0, loro: 0, loroexp: 0,
                    horselastfeed: 0, catlastfeed: 0, foxlastfeed: 0, doglastfeed: 0, lorolastfeed: 0,
                    commonfish: 0, tropicalfish: 0, blowfish: 0, crab: 0, locust: 0, shrimp: 0, squid: 0, octopus: 0,
                    strawberry: 0, watermelon: 0, grape: 0, kiwi: 0,
                    armor: 0, armordurability: 0, sword: 0, sworddurability: 0, pickaxe: 0, pickaxedurability: 0, fishingrod: 0, fishingroddurability: 0,
                    lastclaim: 0, lastadventure: 0, lastfishing: 0, lastdungeon: 0, lastduel: 0, lastmining: 0, lasthunt: 0, lastweekly: 0, lastmonthly: 0,
                    premium: false, premiumTime: 0, limitjoin: 0,
                }
            let chat = global.db.data.chats[m.chat]
            if (typeof chat !== 'object')
                global.db.data.chats[m.chat] = {}
            if (chat) {
                if (!('isBanned' in chat)) chat.isBanned = false
                if (!('welcome' in chat)) chat.welcome = true
                if (!('detect' in chat)) chat.detect = true
                if (!('sWelcome' in chat)) chat.sWelcome = ''
                if (!('sBye' in chat)) chat.sBye = ''
                if (!('sPromote' in chat)) chat.sPromote = ''
                if (!('sDemote' in chat)) chat.sDemote = ''
                if (!('delete' in chat)) chat.delete = true
                if (!('nsfw' in chat)) chat.nsfw = false
                if (!('autosticker' in chat)) chat.autosticker = false
                if (!('antipriv' in chat)) chat.antipriv = false
                if (!('audios' in chat)) chat.audios = false
                if (!('chatbot' in chat)) chat.chatbot = false
                if (!('antiSticker' in chat)) chat.antiSticker = false
                if (!('antiLink' in chat)) chat.antiLink = false
                if (!('antiTraba' in chat)) chat.antiTraba = false
                if (!('antiLink2' in chat)) chat.antiLink2 = false
                if (!('antiviewonce' in chat)) chat.antiviewonce = false
                if (!('antiToxic' in chat)) chat.antiToxic = false
                if (!('antiRaid' in chat)) chat.antiRaid = false
                if (!isNumber(chat.expired)) chat.expired = 0
            } else
                global.db.data.chats[m.chat] = {
                    isBanned: false, welcome: true, detect: true, sWelcome: '', sBye: '', sPromote: '', sDemote: '', delete: true, nsfw: true, autosticker: false, antipriv: false, audios: true, antiLink: false, useDocuement: true, antiLink2: false, antiviewonce: false, antiToxic: false, chatbot: true, antiSticker: false, antiTraba: false, expired: 0,
                }
            let settings = global.db.data.settings[this.user.jid]
            if (typeof settings !== 'object') global.db.data.settings[this.user.jid] = {}
            if (settings) {
                if (!('self' in settings)) settings.self = false
                if (!('autoread' in settings)) settings.autoread = false
                if (!('restrict' in settings)) settings.restrict = false
                if (!('antiCall' in settings)) settings.antiCall = false
                if (!('antiPrivate' in settings)) settings.antiPrivate = false
            } else global.db.data.settings[this.user.jid] = {
                self: false, autoread: false, restrict: false, antiCall: false, antiPrivate: false,
            }
        } catch (e) {
            console.error(e)
        }
        if (global.opts['nyimak'])
            return
        if (!m.fromMe && global.opts['self'])
            return
        if (global.opts['pconly'] && m.chat.endsWith('g.us'))
            return
        if (global.opts['gconly'] && !m.chat.endsWith('g.us'))
            return
        if (global.opts['swonly'] && m.chat !== 'status@broadcast')
            return
        if (typeof m.text !== 'string')
            m.text = ''

        const numOf = j => String((j && typeof j === 'object' ? (j.phoneNumber || j.jid || j.id) : j) || '').split('@')[0].split(':')[0]
        const sameUser = (p, jid) => !!jid && [p.id, p.lid, p.phoneNumber, p.jid].some(x => x && numOf(x) === numOf(jid))
        const _meta = m.isGroup ? (this.chats[m.chat] || {}).metadata : null
        const _part = _meta?.participants?.find(p => sameUser(p, m.sender) || sameUser(p, m.senderLid))
        const senderNums = [m.sender, m.senderPn, _part?.phoneNumber, _part?.jid, _part?.id].filter(Boolean).map(numOf)
        const ownerNums = [this.decodeJid(global.conn.user.id), ...global.owner.map(([number]) => number)].map(v => String(v).replace(/[^0-9]/g, ''))
        const isROwner = ownerNums.some(n => senderNums.includes(n))
        const isOwner = isROwner || m.fromMe
        const isMods = isOwner || global.mods.map(v => String(v).replace(/[^0-9]/g, '')).some(n => senderNums.includes(n))
        const isPrems = isROwner || global.prems.map(v => String(v).replace(/[^0-9]/g, '')).some(n => senderNums.includes(n))

        if (global.opts['queque'] && m.text && !(isMods || isPrems)) {
            let queque = this.msgqueque, time = 1000 * 5
            const previousID = queque[queque.length - 1]
            queque.push(m.id || m.key.id)
            setInterval(async function () {
                if (queque.indexOf(previousID) === -1) clearInterval(this)
                await delay(time)
            }, time)
        }

        dbg(`msg de ${m.sender} en ${m.chat} fromMe=${m.fromMe} id=${m.id} texto=${JSON.stringify((m.text || '').slice(0, 40))}`)
        if (m.isBaileys) return
        m.exp += Math.ceil(Math.random() * 10)

        let usedPrefix
        let _user = global.db.data && global.db.data.users && global.db.data.users[m.sender]

        const groupMetadata = (m.isGroup ? ((this.chats[m.chat] || {}).metadata || await this.groupMetadata(m.chat).catch(_ => null)) : {}) || {}
        const participants = (m.isGroup ? groupMetadata.participants : []) || []
        const user = (m.isGroup ? participants.find(u => sameUser(u, m.sender) || sameUser(u, m.senderLid)) : {}) || {}
        const bot = (m.isGroup ? participants.find(u => sameUser(u, this.user.jid) || sameUser(u, this.user.lid)) : {}) || {}
        const isRAdmin = user?.admin == 'superadmin' || false
        const isAdmin = isRAdmin || user?.admin == 'admin' || false
        const isBotAdmin = bot?.admin || false

        const ___dirname = path.join(path.dirname(fileURLToPath(import.meta.url)), './plugins')
        for (let name in global.plugins) {
            let plugin = global.plugins[name]
            if (!plugin) continue
            if (plugin.disabled) continue
            const __filename = join(___dirname, name)
            if (typeof plugin.all === 'function') {
                try {
                    await plugin.all.call(this, m, { chatUpdate, __dirname: ___dirname, __filename })
                } catch (e) {
                    console.error(e)
                    for (let [jid] of global.owner.filter(([number, _, isDeveloper]) => isDeveloper && number)) {
                        let data = (await this.onWhatsApp(jid))[0] || {}
                        if (data.exists)
                            m.reply(`*_⚠️ Se ha detectado un comando con fallas._*\n\n*❑ Plugin:* ${name}\n*❑ Usuario:* ${m.sender}\n*❑ Comando:* ${m.text}\n\n*❑ Error:*\n\`\`\`${format(e)}\`\`\``, data.jid)
                    }
                }
            }
            if (!global.opts['restrict'])
                if (plugin.tags && plugin.tags.includes('admin')) {
                    continue
                }
            const str2Regex = str => str.replace(/[|\\{}()[\]^$+*?.]/g, '\\$&')
            let _prefix = plugin.customPrefix ? plugin.customPrefix : this.prefix ? this.prefix : global.prefix
            let match = (_prefix instanceof RegExp ?
                [[_prefix.exec(m.text), _prefix]] :
                Array.isArray(_prefix) ?
                    _prefix.map(p => {
                        let re = p instanceof RegExp ? p : new RegExp(str2Regex(p))
                        return [re.exec(m.text), re]
                    }) :
                    typeof _prefix === 'string' ?
                        [[new RegExp(str2Regex(_prefix)).exec(m.text), new RegExp(str2Regex(_prefix))]] :
                        [[[], new RegExp]]
            ).find(p => p[1])
            if (typeof plugin.before === 'function') {
                if (await plugin.before.call(this, m, { match, conn: this, participants, groupMetadata, user, bot, isROwner, isOwner, isRAdmin, isAdmin, isBotAdmin, isPrems, chatUpdate, __dirname: ___dirname, __filename }))
                    continue
            }
            if (typeof plugin !== 'function')
                continue
            if ((usedPrefix = (match[0] || '')[0])) {
                let noPrefix = m.text.replace(usedPrefix, '')
                let [command, ...args] = noPrefix.trim().split` `.filter(v => v)
                args = args || []
                let _args = noPrefix.trim().split` `.slice(1)
                let text = _args.join` `
                command = (command || '').toLowerCase()
                let fail = plugin.fail || global.dfail
                let isAccept = plugin.command instanceof RegExp ?
                    plugin.command.test(command) :
                    Array.isArray(plugin.command) ?
                        plugin.command.some(cmd => cmd instanceof RegExp ? cmd.test(command) : cmd === command) :
                        typeof plugin.command === 'string' ?
                            plugin.command === command :
                            false
                if (!isAccept) continue
                m.plugin = name
                dbg(`comando '${command}' -> plugin ${name}`)
                if (m.chat in global.db.data.chats || m.sender in global.db.data.users) {
                    let chat = global.db.data.chats[m.chat]
                    let user = global.db.data.users[m.sender]
                    if (name != 'owner-unbanchat.js' && chat?.isBanned) return
                    if (name != 'owner-unbanuser.js' && user?.banned) return
                }
                if (plugin.rowner && plugin.owner && !(isROwner || isOwner)) { fail('owner', m, this); continue }
                if (plugin.rowner && !isROwner) { fail('rowner', m, this); continue }
                if (plugin.owner && !isOwner) { fail('owner', m, this); continue }
                if (plugin.mods && !isMods) { fail('mods', m, this); continue }
                if (plugin.premium && !isPrems) { fail('premium', m, this); continue }
                if (plugin.group && !m.isGroup) { fail('group', m, this); continue }
                else if (plugin.botAdmin && !isBotAdmin) { fail('botAdmin', m, this); continue }
                else if (plugin.admin && !isAdmin) { fail('admin', m, this); continue }
                if (plugin.private && m.isGroup) { fail('private', m, this); continue }
                if (plugin.register == true && _user.registered == false) { fail('unreg', m, this); continue }
                m.isCommand = true
                let xp = 'exp' in plugin ? parseInt(plugin.exp) : 17
                if (xp > 200) m.reply('Ngecit -_-')
                else m.exp += xp
                if (!isPrems && plugin.cookie && global.db.data.users[m.sender].cookie < plugin.cookie * 1) {
                    this.reply(m.chat, `⚠️ Tus galletas se agotaron\nUsa *${usedPrefix}buy* para comprar más`, m)
                    continue
                }
                if (plugin.level > _user.level) { this.reply(m.chat, `⚠️ Nivel requerido ${plugin.level} para usar este comando.\nTu nivel ${_user.level}`, m); continue }
                let extra = { match, usedPrefix, noPrefix, _args, args, command, text, conn: this, participants, groupMetadata, user, bot, isROwner, isOwner, isRAdmin, isAdmin, isBotAdmin, isPrems, chatUpdate, __dirname: ___dirname, __filename }
                try {
                    await plugin.call(this, m, extra)
                    if (!isPrems) m.cookie = m.cookie || plugin.cookie || false
                } catch (e) {
                    m.error = e
                    console.error(e)
                    if (e) {
                        let text = format(e)
                        for (let key of Object.values(global.APIKeys || {})) text = text.replace(new RegExp(key, 'g'), '#HIDDEN#')
                        if (e.name)
                            for (let [jid] of global.owner.filter(([number, _, isDeveloper]) => isDeveloper && number)) {
                                let data = (await this.onWhatsApp(jid))[0] || {}
                                if (data.exists) m.reply(`*_⌜⚠️ Se ha detectado un comando con fallas.⌟_*\n\n*❑ Plugin:* ${m.plugin}\n*❑ Usuario:* ${m.sender}\n*❑ Comando:* ${usedPrefix}${command} ${args.join(' ')}\n\n\`\`\`${text}\`\`\``, data.jid)
                            }
                        m.reply(text)
                    }
                } finally {
                    if (typeof plugin.after === 'function') {
                        try { await plugin.after.call(this, m, extra) } catch (e) { console.error(e) }
                    }
                    if (m.cookie) m.reply(`*_Utilizaste ${+m.cookie} de tus galletas 🍪_*`)
                }
                break
            }
        }
    } catch (e) {
        console.error(e)
    } finally {
        if (global.opts['queque'] && m.text) {
            const quequeIndex = this.msgqueque.indexOf(m.id || m.key.id)
            if (quequeIndex !== -1) this.msgqueque.splice(quequeIndex, 1)
        }
        let user, stats = global.db.data.stats
        if (m) {
            if (m.sender && (user = global.db.data.users[m.sender])) {
                user.exp += m.exp
                user.cookie -= m.cookie * 1
            }
            let stat
            if (m.plugin) {
                let now = +new Date
                if (m.plugin in stats) {
                    stat = stats[m.plugin]
                    if (!isNumber(stat.total)) stat.total = 1
                    if (!isNumber(stat.success)) stat.success = m.error != null ? 0 : 1
                    if (!isNumber(stat.last)) stat.last = now
                    if (!isNumber(stat.lastSuccess)) stat.lastSuccess = m.error != null ? 0 : now
                } else stat = stats[m.plugin] = { total: 1, success: m.error != null ? 0 : 1, last: now, lastSuccess: m.error != null ? 0 : now }
                stat.total += 1
                stat.last = now
                if (m.error == null) { stat.success += 1; stat.lastSuccess = now }
            }
        }
        try {
            if (!global.opts['noprint']) await (await import(`./lib/print.js`)).default(m, this)
        } catch (e) { console.log(m, m.quoted, e) }
        if (global.opts['autoread']) await this.readMessages([m.key])
    }
}

// ─── ⚔️ WELCOME SAMURAI - VERSIÓN ARREGLADA ───
export async function participantsUpdate({ id, participants, action }) {
    if (global.opts && global.opts['self']) return
    if (this.isInit) return
    try {
        if (global.db.data == null) await global.loadDatabase()
        let chat = global.db.data.chats[id] || {}
        if (!chat.welcome) {
            console.log('[WELCOME] OFF en', id)
            return
        }
        if (!['add','remove','promote','demote'].includes(action)) return
        console.log('[WELCOME-REAL] Evento:', id, action, participants)

        let groupMetadata = await this.groupMetadata(id).catch(() => ({ participants: [], subject: 'Grupo', desc: '' }))
        let d = new Date(new Date + 3600000)
        let date = d.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })
        let time = d.toLocaleString('en-US', { hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: true })

        if (action === 'add' || action === 'remove') {
            for (let user of participants) {
                if (user === this.user?.jid) continue
                let pp = 'https://telegra.ph/file/24fa902ead26340f3df2c.png'
                try { pp = await this.profilePictureUrl(user, 'image') } catch {}
                let about = (await this.fetchStatus(user).catch(() => null) || {}).status || 'Sin bio'
                let base = action === 'add'
                    ? (chat.welcomeText || chat.sWelcome || this.welcome || 'Bienvenido, @user')
                    : (chat.byeText || chat.sBye || this.bye || 'Adiós, @user')
                let text = base
                    .replace(/@group/g, groupMetadata.subject || 'Grupo')
                    .replace(/@date/g, date)
                    .replace(/@bio/g, about)
                    .replace(/@time/g, time)
                    .replace(/@desc/g, groupMetadata.desc?.toString() || 'Sin descripción')
                    .replace(/@count/g, groupMetadata.participants?.length || 0)
                    .replace(/@user/g, '@' + user.split('@')[0])
                let titulo = action === 'add' ? '⚔️ ¡NUEVO SAMURAI!' : '💀 SAMURAI SE FUE'
                await this.sendMessage(id, {
                    image: { url: pp },
                    caption: `⚔️ *SAMURAI BOT* ⚔️\n\n┏━━━━⊜ *${titulo}*\n┃⋄\n${text}\n┗━━✪ Samurai ┃ ᴮᴼᵀ ✪━━`,
                    mentions: [user]
                })
                console.log('[WELCOME-REAL] Enviado a', user)
            }
            return
        }

        if (action === 'promote' || action === 'demote') {
            let text = action === 'promote'
                ? (chat.sPromote || this.spromote || '@user ahora es Admin')
                : (chat.sDemote || this.sdemote || '@user ya no es Admin')
            text = text.replace(/@user/g, '@' + participants[0].split('@')[0])
            if (chat.detect) await this.sendMessage(id, { text, mentions: [participants[0]] })
            return
        }
    } catch (e) {
        console.log('[WELCOME ERROR]', e)
    }
}

export async function groupsUpdate(groupsUpdate) {
    if (global.opts && global.opts['self']) return
    for (const groupUpdate of groupsUpdate) {
        const id = groupUpdate.id
        if (!id) continue
        let chats = global.db.data.chats[id], text = ''
        if (!chats?.detect) continue
        if (groupUpdate.desc) text = (chats.sDesc || this.sDesc || '```Descripción cambiada a```\n@desc').replace('@desc', groupUpdate.desc)
        if (groupUpdate.subject) text = (chats.sSubject || this.sSubject || '```Nombre cambiado a```\n@subject').replace('@subject', groupUpdate.subject)
        if (groupUpdate.icon) text = (chats.sIcon || this.sIcon || '```Foto cambiada```').replace('@icon', groupUpdate.icon)
        if (groupUpdate.revoke) text = (chats.sRevoke || this.sRevoke || '```Link cambiado a```\n@revoke').replace('@revoke', groupUpdate.revoke)
        if (!text) continue
        await this.sendMessage(id, { text, mentions: this.parseMention(text) })
    }
}

export async function callUpdate(callUpdate) {
    let isAnticall = global.db.data.settings[this.user.jid]?.antiCall
    if (!isAnticall) return
    for (let nk of callUpdate) {
        if (nk.isGroup == false) {
            if (nk.status == "offer") {
                await this.reply(nk.from, `Hola *@${nk.from.split('@')[0]}*, las ${nk.isVideo ? 'videollamadas' : 'llamadas'} no están permitidas, serás bloqueado.\nSi llamaste por error contacta a mi creador.`, false, { mentions: [nk.from] })
                await this.updateBlockStatus(nk.from, 'block')
            }
        }
    }
}

export async function deleteUpdate(message) {
    let d = new Date(new Date + 3600000)
    let date = d.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })
    let time = d.toLocaleString('en-US', { hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: true })
    try {
        const { fromMe, id, participant } = message
        if (fromMe) return
        let msg = this.serializeM(this.loadMessage(id))
        if (!msg) return
        let chat = global.db.data.chats[msg.chat] || {}
        if (chat.delete) return
        await this.sendMessage(msg.chat, { text: `┏━━━━⬣ ANTI DELETE ⬣━━━━⬣\n┃🐢 *Nombre:* @${participant.split`@`[0]}\n┃🕒 *Hora:* ${time}\n┃📅 *Fecha:* ${date}\n┃🥗 *Enviando mensaje...*\n┗━━━━━━━━━━━━━━━━━⬣`, mentions: [participant] })
        this.copyNForward(msg.chat, msg).catch(e => console.log(e, msg))
    } catch (e) {
        console.error(e)
    }
}

global.dfail = async (type, m, conn) => {
    let msg = {
        rowner: '⚠️ *_Este comando solo puede ser utilizado por el -Creador del bot-_*',
        owner: '⚠️ *_Este comando solo puede ser utilizado por el -Dueño del Bot-_*',
        mods: '⚠️ *_Esta función es solo para -moderadores del Bot-_*',
        premium: '⚠️ *_Este comando es solo para miembros -Premium-_*',
        group: '⚠️ *_¡Este comando solo se puede usar en grupos!_*',
        private: '⚠️ *_Este comando solo se puede usar en el chat -privado del Bot-_*',
        admin: '⚠️ *_Este comando es solo para -Admins- del grupo_*',
        botAdmin: '⚠️ *_¡Para usar este comando debo ser -Administrador!-_*',
        unreg: '⚠️ *_Regístrese para usar esta función Escribiendo:_*\n\n• */reg nombre.edad*\n\n*_📌Ejemplo_* : */reg Alberto.16*',
        restrict: '*_¡Esta característica está -deshabilitada-_*'
    }[type]
    conn.sendMessage(m.chat, { text: msg }, { quoted: m })
}

let file = global.__filename(import.meta.url, true)
watchFile(file, async () => {
    unwatchFile(file)
    console.log(chalk.magenta(" ⤿ Actualizado • 'handler.js'"))
    if (global.reloadHandler) console.log(await global.reloadHandler())
})