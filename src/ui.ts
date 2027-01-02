import { ELEMENT_COLOR, PALE, PLOTS, ROAD, SIZE, artUrl, battlefield, buildingName, buildingTier, discipleName, foreground, gearArt, haloName, monsterName, tomeName, towerField } from './art.ts'
import type { Mood } from './art.ts'
import * as g from './game.ts'
import { overlay, play, prefs, setPrefs } from './audio.ts'
import type { Sound } from './audio.ts'
import { storeAll, stored } from './offline.ts'
import { CHAPTERS } from './story.ts'
import { GUESTS } from './guests.ts'
import { CASH, helpFor, stuck } from './guide.ts'
import type { Cash } from './guide.ts'
import { MAX_DUELS, addDuel, cleanName, decode, duelLand, encode } from './duel.ts'
import type { Choice, Effect } from './cases.ts'
import type { Aid, ArtId, BoonId, BuildingId, DailyId, Disciple, Element, ElixirId, FeatId, Gear, Job, Spirit, State, Target, TickReport, Ware, WeaponKind } from './game.ts'

interface Host { state(): State; changed(): void; reset(): void; restore(s: State): void; story(chapter: number): void; /** where: stage:<ải>, tower, siege, duel:<thứ tự>, door:<bí cảnh>:<cửa> */ fight(where: string): g.Result; ascend(d: Disciple, boon: BoonId): void; /** Đổi giữa ngắm cả quần đảo và đảo chính */ overview(): void }
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!

const num = (n: number) => n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',')}Tr` : n >= 1e4 ? `${(n / 1e3).toFixed(1).replace('.', ',')}K` : Math.floor(n).toLocaleString('vi-VN')
const clock = (s: number) => [s / 3600, (s / 60) % 60, s % 60].map(x => String(Math.floor(x)).padStart(2, '0')).join(':')
const rate = (n: number) => n.toFixed(1).replace('.', ',')
type IconName = 'stone' | 'ore' | 'herb' | 'pill' | 'build' | 'disciples' | 'recruit' | 'vault' | 'battle' | 'log'
const icon = (n: IconName) => `<img class="icon" src="${artUrl(`icon-${n}`)}" alt="">`
const portrait = (d: Disciple) => `<img class="face r${d.rarity}" style="background:${PALE[d.element]}" src="${artUrl(`${discipleName(d)}-face`)}" alt="">`
/** Chân dung có khí tượng của cảnh giới phía sau. */
const haloed = (d: Disciple, face = portrait(d)) => { const ring = haloName(d); return ring ? `<span class="halo" style="background-image:url(${artUrl(ring)})">${face}</span>` : face }
/** Nguyên người, đứng trong khung .scene. */
const standing = (d: Disciple, mood: Mood, cls = '', base = '') => `<img class="who ${cls}" src="${artUrl(`${discipleName(d)}-${mood}`)}" alt=""${base && ` style="background-image:url(${artUrl(base)})"`}>`
/** Cụm cảnh sát ống kính ở hai góc dưới. */
const corners = (field: string) => `<img class="near" src="${artUrl(foreground('near', field))}" alt="">`.repeat(2)
/** Dải tranh trong bảng: đang ở đâu, ai hay món gì đang ở đó. */
const banner = (field: string, inside = '') => `<div class="scene strip" style="background-image:url(${artUrl(field)})">${inside}</div>`
/** Công trình đứng đúng chỗ của nó trên đảo. */
const siteBanner = (id: BuildingId, level: number) => {
  const { isle, fx, fy } = PLOTS[id], size = isle.size / (700 * SIZE[id])
  return `<div class="scene strip site" style="background-image:url(${artUrl(`isle-${isle.art}`)}),url(${artUrl('sea')});--size:${size};--x:${fx * 100}%;--y:${fy * size}"><img src="${artUrl(buildingName(id, buildingTier(level)))}" alt=""></div>`
}
/** Pháp bảo bày trên bệ hợp phẩm chất. */
const treasure = (a: Gear) => `<img class="treasure" src="${artUrl(gearArt(a))}" alt="" style="background-image:url(${artUrl(`base-${a.rarity}`)})">`
/** Cả đội ở nơi vừa đánh: tiền tuyến đứng gần, hậu phương đứng xa. */
const afterBattle = (s: State, field: string, win: boolean, ids = s.team) => {
  const team = g.seated({ ...s, team: ids })
  return `<div class="scene ${win ? '' : 'lost'}" style="background-image:url(${artUrl(field)})">${[2, 0, 3, 1, 4].map(i => { const d = team[i]; return d ? standing(d, win ? 'happy' : 'sad', i < 2 ? 'front' : '') : '' }).join('')}${corners(field)}<b class="ribbon" style="background-image:url(${artUrl(win ? 'deco-thang' : 'deco-thua')})">${win ? 'Thắng' : 'Thua'}</b></div>`
}
const elementTag = (e: Element) => `<span class="tag" style="--c:${ELEMENT_COLOR[e]}">${g.ELEMENTS[e].name}</span>`
/** Hệ chính trước, linh căn phụ sau. */
const rootTags = (d: Disciple) => [d.element, ...d.extra].map(elementTag).join(' ')
const cost = (c: { stone: number; ore?: number; herb?: number }) => `${icon('stone')}${num(c.stone)}${c.ore ? ` ${icon('ore')}${num(c.ore)}` : ''}${c.herb ? ` ${icon('herb')}${num(c.herb)}` : ''}`
const button = (act: string, label: string, cls = '', extra = '') => `<button type="button" class="btn ${cls}" data-act="${act}" ${extra}>${label}</button>`
const percent = (v: number) => `${(v * 100).toFixed(1).replace('.0', '').replace('.', ',')}%`
const modText = (m: Partial<g.Mods>) => (Object.entries(m) as [keyof g.Mods, number][]).map(([k, v]) => g.MODS[k](percent(v))).join(' · ')
const relicFace = (a: Gear) => `<img class="face relic r${a.rarity}" src="${artUrl(gearArt(a))}" alt="">`
const tome = (id: ArtId) => `<img class="face relic" style="--r:${ELEMENT_COLOR[g.artInfo(id).element]}" src="${artUrl(tomeName(id))}" alt="">`
/** Bí kíp chưa có: chỉ thấy bóng sách. */
const hiddenTome = (id: ArtId, text: string) => `<li class="row muted"><img class="face relic unknown" src="${artUrl(tomeName(id))}" alt=""><span class="grow">${text}</span></li>`
const relicName = (a: Gear) => `<b>${g.gearName(a)}${a.plus ? ` +${a.plus}` : ''}</b> <small class="t${a.rarity} inline">${g.RARITIES[a.rarity].name}</small> <small class="inline">${g.isWeapon(a) ? g.ROLES[g.WEAPONS[a.kind].role].name : g.setOf(a.kind).name}</small>`
const spiritFace = (x: Spirit) => `<img class="face relic r${x.rarity}" src="${artUrl(`spirit-${x.kind}`)}" alt="">`
const spiritName = (x: Spirit) => `<b>${g.SPIRITS[x.kind].name}</b> <small class="t${x.rarity} inline">${g.RARITIES[x.rarity].name}</small> <small class="inline">Cấp ${x.level}</small> ${elementTag(g.SPIRITS[x.kind].element)}`
/** Linh sủng nằm trên bệ hợp phẩm chất. */
const perched = (x: Spirit) => `<img class="treasure" src="${artUrl(`spirit-${x.kind}`)}" alt="" style="background-image:url(${artUrl(`base-${x.rarity}`)})">`
/** Hình đan đặc biệt (pill) hoặc nguyên liệu hiếm (mat). */
const goods = (kind: 'pill' | 'mat', id: ElixirId) => `<img class="icon" src="${artUrl(`${kind}-${id}`)}" alt="">`
const matList = (ids: ElixirId[]) => (Object.keys(g.ELIXIRS) as ElixirId[]).flatMap(id => { const n = ids.filter(x => x === id).length; return n ? `<span>${goods('mat', id)}${n} ${g.ELIXIRS[id].mat}</span>` : [] }).join(' ')
const power = (d: Disciple) => g.power(g.combatStats(d))
const expBar = (d: Disciple) => {
  const need = g.expNeed(d.level), p = d.level >= g.MAX_LEVEL ? 100 : (d.exp / need) * 100
  return `<span class="bar" role="img" aria-label="Tu vi ${Math.floor(p)}%"><i style="width:${p.toFixed(1)}%"></i></span>`
}

const bigPic = (name: string) => `<img class="bond" src="${artUrl(name)}" alt="">`
/** Mọi thứ đếm được trong kho, để so trước và sau một việc. */
const stock = (s: State) => ({ cash: { stone: s.stone, ore: s.ore, herb: s.herb, pill: s.pill }, mat: { ...s.mats }, elixir: { ...s.elixirs } })
/** Dòng "Đã tốn … Nhận được …" dưới mỗi thông báo. */
function ledger(a: ReturnType<typeof stock>, b: ReturnType<typeof stock>) {
  const moved = [
    ...(Object.keys(CASH) as Cash[]).map(k => [Math.round(b.cash[k] - a.cash[k]), icon(k), CASH[k].toLowerCase()] as const),
    ...(Object.keys(g.ELIXIRS) as ElixirId[]).flatMap(k => [[b.mat[k] - a.mat[k], goods('mat', k), g.ELIXIRS[k].mat] as const, [b.elixir[k] - a.elixir[k], goods('pill', k), g.ELIXIRS[k].name] as const]),
  ]
  const line = (label: string, list: typeof moved) => list.length ? `<small>${label} ${list.map(([n, pic, name]) => `<span class="sum">${pic}${num(Math.abs(n))} ${name}</span>`).join(', ')}</small>` : ''
  return line('Nhận được', moved.filter(x => x[0] > 0)) + line('Đã tốn', moved.filter(x => x[0] < 0))
}

/** Lúc sét đánh, tính bằng mili giây; khớp với animation-delay của .bolt trong style.css */
const BOLTS = [200, 800, 1400], REVEAL = 1900

export function createUi(host: Host) {
  const hud = $('#hud'), panel = $<HTMLDialogElement>('#panel'), toastBox = $('#toast')
  let route = '', slot = 0, party: number[] = [], armed = '', lastForged = 0, lastSummoned = 0, pointerDown = false, lastHud = '', lastPanel = '', offline: TickReport | null = null, verdict: { text: string; faces: Disciple[] } | null = null, strike: { success: boolean; scene: string; level: number } | null = null, toastTimer = 0, hudHold = 0, fought: g.Fought | null = null, draft = '', incoming: State | null = null
  /** Việc đang gom đồ để làm, và bảng đã bấm nó. */
  let wish = '', from = '', lastPurse = ''

  const hush = () => { if (toastBox.matches(':popover-open')) toastBox.hidePopover() }
  /** pic và note là HTML tự dựng; text luôn được coi là chữ thường. */
  const say = (text: string, pic = '', note = '') => {
    toastBox.innerHTML = `${pic}<span><b></b>${note}</span>`
    toastBox.querySelector('b')!.textContent = text
    // Mở lại để nổi trên dialog
    hush()
    toastBox.showPopover()
    clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => toastBox.hidePopover(), note ? 5000 : 3200)
  }

  // ---------- Khung chính ----------
  function purse(s: State) {
    const q = g.rates(s), res = (k: Cash, r: number) => `<li title="${CASH[k]}">${icon(k)}<span class="sr">${CASH[k]}</span><b>${num(s[k])}</b><small>+${rate(r)}/s</small></li>`
    return `<ul class="res">${res('stone', q.stone)}${res('ore', q.ore)}${res('herb', q.herb)}${res('pill', s.herb >= 1 || q.herb > 0 ? q.pill : 0)}</ul>`
  }
  function hudHtml(s: State) {
    const goal = g.nextGoal(s), ready = s.disciples.filter(g.canBreak).length, due = g.dailyDue(s).length + g.featsDue(s).length
    const nav = (r: g.Panel, n: IconName, label: string, badge = 0, hint = '') => `<button type="button" data-act="open|${r}">${icon(n)}<span>${label}</span>${badge ? `<em>${badge}<span class="sr"> ${hint}</span></em>` : ''}</button>`
    return `<header><h1>Vô Ưu Tông <small>cấp ${s.buildings.hall}</small></h1>
      <button type="button" class="sound" data-act="open|sound"><img class="icon" src="${artUrl('icon-sound')}" alt="">Cài đặt</button>${purse(s)}</header>
      <button type="button" class="goal" data-act="open|${goal.panel}"><small>Việc nên làm</small>${goal.text}</button>
      ${button('open|daily', due ? `Nhận thưởng (${due})` : `Việc hôm nay ${Math.min(g.dailyDone(s).length, g.DAILY_NEED)}/${g.DAILY_NEED}`, `today ${due ? 'main' : ''}`)}
      <button type="button" class="far" data-act="overview" title="Toàn cảnh quần đảo"><span class="sr">Toàn cảnh quần đảo</span><img src="${artUrl('isle-nui')}" alt=""></button>
      <button type="button" class="feed" data-act="open|log"><span class="sr">Mở nhật ký phái. </span>${s.log.slice(0, 2).map(e => `<span>${e.text}</span>`).join('')}</button>
      <nav aria-label="Menu chính">${nav('build', 'build', 'Xây dựng', s.orders.filter(o => !g.orderBlock(s, o)).length, 'đơn hàng giao được')}${nav('disciples', 'disciples', 'Đệ tử', ready, 'sẵn sàng đột phá')}${nav('recruit', 'recruit', 'Chiêu mộ')}${nav('vault', 'vault', 'Bảo khố')}${nav('battle', 'battle', 'Xuất chiến', s.trips.filter(t => t.left <= 0).length, 'đoàn bí cảnh đã về')}${nav('log', 'log', 'Nhật ký', s.cases.length, 'chuyện chờ phán xử')}</nav>`
  }

  // ---------- Các bảng ----------
  const spiritText = (x: Spirit, d?: Disciple) => `${modText(g.spiritMods(x, d))}${d && !g.suits(x, d) ? ' · Khác linh căn, còn một nửa' : ''}`
  const gearList = (s: State) => g.allGear(s).sort((a, b) => +!!b.owner - +!!a.owner || b.item.rarity - a.item.rarity || b.item.plus - a.item.plus)
  const featTabs = (on: 'daily' | 'feats', s: State) => `<div class="tabs">${([['daily', 'Hôm nay', g.dailyDue(s).length], ['feats', 'Bia Công Đức', g.featsDue(s).length]] as const).map(([id, label, n]) => button(`open|${id}`, `${label}${n ? ` (${n})` : ''}`, id === on ? 'on' : '', `aria-pressed="${id === on}"`)).join('')}</div>`
  const upgradeBox = (s: State, id: BuildingId) => {
    const block = g.upgradeBlock(s, id), lv = s.buildings[id]
    return `<div class="row between"><span>Cấp ${lv}${block ? '' : ` → ${lv + 1}`}</span>${block ? `<span class="muted grow">${block}</span>${lv < g.MAX_BUILDING ? button(`upgrade|${id}`, 'Xem cách làm') : ''}` : button(`upgrade|${id}`, `Nâng cấp ${cost(g.buildCost(id, lv))}`, 'main')}</div>`
  }
  const output = (s: State, job: Job) => {
    const q = g.rates(s)
    return job === 'mine' ? `${rate(q.stone)} linh thạch và ${rate(q.ore)} khoáng thạch mỗi giây` : job === 'field' ? `${rate(q.herb)} linh thảo mỗi giây` : `tối đa ${q.pill.toFixed(2).replace('.', ',')} đan dược mỗi giây`
  }
  /** Dòng báo nơi này đang sửa sau khi bị yêu ma phá. */
  const wreck = (s: State, at: Target) => s.broken[at] ? `<p class="land"><span><b class="hot">Yêu ma vừa phá nơi này.</b> ${at === 'smith' || at === 'market' ? 'Đóng cửa' : `Sản lượng giảm ${percent(g.HURT)}`} tới khi sửa xong, còn ${clock(s.broken[at])}.</span></p>` : ''
  const jobLabel = (s: State, d: Disciple) => (g.isAway(s, d.id) ? 'Đang đi bí cảnh' : g.isGuard(s, d.id) ? 'Đang giữ đảo' : d.job ? g.JOB_NAMES[d.job] : 'Đang tu luyện')

  const tabs = (on: string) => `<div class="tabs">${([['battle', 'Vượt ải'], ['tower', 'Tháp'], ['realm', 'Bí cảnh'], ['duel', 'Khiêu chiến'], ['meet', 'Đại Hội']]).map(([r, label]) => button(`open|${r}`, label, r === on ? 'on' : '', `aria-pressed="${r === on}"`)).join('')}</div>`
  const tricksOf = (foes: g.Enemy[]) => [...new Set(foes.flatMap(e => e.trick ?? []))]
  const foesBox = (foes: g.Enemy[]) => `<div class="foes">${foes.map(e => `<div><img src="${artUrl(monsterName(e))}" alt=""><small>${e.name}</small><small>${g.ROLES[e.role].name.replace(' Tu', '')} ${elementTag(e.element)}</small><small>Sợ ${elementTag(g.counter(e.element))}</small>${e.trick ? `<small class="trick"><img src="${artUrl(`trick-${e.trick}`)}" alt="">${g.TRICKS[e.trick].name}</small>` : ''}</div>`).join('')}</div>${tricksOf(foes).length ? `<ul class="tricks">${tricksOf(foes).map(k => `<li><img src="${artUrl(`trick-${k}`)}" alt=""><span><b>${g.TRICKS[k].name}:</b> ${g.TRICKS[k].desc}</span></li>`).join('')}</ul>` : ''}`
  const landBox = (id?: g.LandId) => id ? `<p class="land row"><img class="bond" src="${artUrl(`land-${id}`)}" alt=""><span><b>${g.LANDS[id].name}:</b> ${g.LANDS[id].desc}</span></p>` : ''
  const foesPower = (foes: g.Fighter[]) => `Lực chiến địch <b>${num(foes.reduce((n, e) => n + g.power(e), 0))}</b>`
  /** Đội hình và nút khai chiến, dùng chung cho ải và tháp. */
  function lineup(s: State, fight: string, foes: g.Fighter[]) {
    const team = g.seated(s), squad = g.squad(s), now = g.FORMATIONS.find(f => f.id === s.formation)
    /** Người này khắc và bị khắc bởi mấy tên địch. */
    const edge = (d: Disciple) => {
      const good = foes.filter(e => g.advantage(d.element, e.element) > 0).length, bad = foes.filter(e => g.advantage(e.element, d.element) > 0).length
      return `${good ? `<small class="good">Khắc ${good} địch</small>` : ''}${bad ? `<small class="hot">Bị ${bad} khắc</small>` : ''}`
    }
    const forms = g.FORMATIONS.map(f => { const on = f === now, locked = s.stage < f.stage; return `<button type="button" class="form ${on ? 'on' : ''}" aria-pressed="${on}" data-act="formation|${f.id}" ${locked ? 'disabled' : ''}><img src="${artUrl(`form-${f.id}`)}" alt=""><b>${f.name.replace(' Trận', '')}</b>${locked ? `<small>Vượt ải ${f.stage}</small>` : f.ok && !f.ok(team) ? '<small>Chưa đủ người</small>' : on ? '<small>Đang bày</small>' : '<small>Dùng được</small>'}</button>` }).join('')
    const seat = (i: number) => {
      const d = g.find(s, s.team[i])
      return `<button type="button" class="seat ${slot === i ? 'on' : ''}" aria-pressed="${slot === i}" data-act="slot|${i}">${d ? `${portrait(d)}<b>${d.name}</b><small>${g.ROLES[d.role].name} ${elementTag(d.element)}</small>${edge(d)}` : '<span class="empty">Trống</span>'}<small class="muted">${i < 2 ? 'Tiền tuyến' : 'Hậu phương'}</small></button>`
    }
    const mine = squad.reduce((n, f) => n + (f ? g.power(f) : 0), 0)
    const bench = s.disciples.filter(d => !s.team.includes(d.id) && !g.isAway(s, d.id))
    const venom = foes.some(e => e.trick === 'poison') && s.stage >= g.INN_STAGE
    const sets = g.SETS.map(x => { const n = g.setCount(team, x); return `<li><b class="${n >= g.SET_SIZE ? 'good' : ''}">${x.name} ${Math.min(n, g.SET_SIZE)}/${g.SET_SIZE}</b> <small>${x.kinds.map(k => g.ARTIFACTS[k].name).join(', ')}. Cả đội: ${modText(x.mods)}</small></li>` }).join('')
    return `<div class="row wrap mode"><span class="grow"><b>Cách đánh</b><small>${s.manual ? 'Tới lượt ai thì bạn chọn chiêu và mục tiêu cho người đó.' : 'Đệ tử tự ra đòn, tuyệt kỹ dùng ngay khi hồi xong.'}</small></span>${button('manual|', 'Tự đánh', s.manual ? '' : 'on', `aria-pressed="${!s.manual}"`)}${button('manual|1', 'Tự chọn chiêu', s.manual ? 'on' : '', `aria-pressed="${s.manual}"`)}</div><h3>Đội hình · ${num(mine)}</h3><p class="muted">Chọn một ô rồi chọn người. Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim.</p>
        <div class="seats">${[0, 1, 2, 3, 4].map(seat).join('')}</div>${kinship(s)}
        <h3>Trận pháp</h3><div class="forms">${forms}</div>
        <p class="muted">${now ? `<b>${now.name}:</b> ${now.desc}.${now.need ? ` ${now.need}.` : ''}${now.ok && !now.ok(team) ? ' <strong class="hot">Đội này chưa đủ điều kiện, trận chưa có tác dụng.</strong>' : ''}` : 'Chưa bày trận. Chọn một trận để xem công dụng.'}</p>
        <h3>Bộ pháp bảo</h3><p class="muted">${g.SET_SIZE} người trong đội mang cùng bộ thì cả đội được hưởng.</p><ul>${sets}</ul>
        ${venom ? `<div class="row between"><span class="grow">${goods('pill', 'doc')}<b>Giải Độc Đan</b> còn ${s.elixirs.doc}<small>${g.ELIXIRS.doc.desc}</small></span>${button('antidote', s.antidote ? 'Đang mang' : 'Mang theo', s.antidote ? 'on' : '', `aria-pressed="${s.antidote}"`)}</div>` : ''}
        ${bench.length ? `<h3>Người dự bị</h3><div class="row wrap">${bench.map(d => `<button type="button" class="chip" data-act="seat|${d.id}">${portrait(d)}<span>${d.name}<small>${g.ROLES[d.role].name} ${elementTag(d.element)} ${num(power(d))}</small>${edge(d)}</span></button>`).join('')}</div>` : ''}
        <div class="foot">${button('auto', 'Tự xếp đội')}${fight && button(fight, 'Khai chiến', 'main')}</div>`
  }
  const bondIcon = (k: g.BondKind) => `<img class="bond" src="${artUrl(`bond-${k}`)}" alt="">`
  const signed = (n: number) => `${n > 0 ? '+' : '−'}${num(Math.abs(n))}`
  /** Tri kỷ, đạo lữ trong đội hình có tác dụng gì với cách đứng hiện tại. */
  function kinship(s: State) {
    const team = g.seated(s), lines: string[] = []
    team.forEach((a, i) => team.forEach((b, j) => {
      const k = a && b && i < j ? g.bondKind(s, a, b) : null
      if (!k || k === 'rival') return
      const near = (i < 2) === (j < 2)
      lines.push(`<li>${bondIcon(k)}<span><b>${a!.name} và ${b!.name}</b>: ${near ? 'đang đỡ đòn cho nhau' : 'đứng cùng hàng thì mới đỡ đòn cho nhau'}${k === 'partner' ? ', một người gục thì người kia nổi giận' : ''}.</span></li>`)
    }))
    return lines.length ? `<ul class="tricks">${lines.join('')}</ul>` : ''
  }
  /** Danh tiếng đang nghiêng về đâu, từng nấc một. */
  function fameBar(s: State) {
    const seal = (k: g.Side, on: boolean) => `<div class="${on ? '' : 'dim'}"><img class="bond" src="${artUrl(k === 'chinh' ? 'bond-good' : 'bond-evil')}" alt=""><b>${g.SIDES[k].name}</b></div>`
    const pips = Array.from({ length: 2 * g.SIDE_NEED }, (_, i) => { const n = i < g.SIDE_NEED ? i - g.SIDE_NEED : i - g.SIDE_NEED + 1; return `<i class="${n < 0 ? (s.fame <= n ? 'evil' : '') : s.fame >= n ? 'just' : ''}"></i>` }).join('')
    return `<div class="fame" role="img" aria-label="Danh tiếng: ${s.side ? g.SIDES[s.side].name : s.fame ? `${g.SIDES[s.fame > 0 ? 'chinh' : 'ma'].name} ${Math.abs(s.fame)}/${g.SIDE_NEED}` : 'chưa nghiêng về đâu'}">${seal('ma', s.side !== 'chinh')}<span class="pips">${pips}</span>${seal('chinh', s.side !== 'ma')}</div>`
  }
  function effectText(s: State, e: Effect, a: Disciple, b: Disciple) {
    const w = g.stakes(s, e), out: string[] = (['stone', 'ore', 'herb', 'pill'] as const).filter(k => w[k]).map(k => `<span>${icon(k)}${signed(w[k])}</span>`)
    for (const [d, exp] of [[a, e.expA], [b, e.expB]] as const) if (exp) out.push(`<span>${d.name} ${d.level >= g.MAX_LEVEL ? 'đã tới đỉnh cảnh giới' : `+${num(g.insight(d, exp))} tu vi`}</span>`)
    if (e.marry) out.push('<span class="good">Kết thành đạo lữ</span>')
    if (e.bond) out.push(`<span class="${e.bond > 0 ? 'good' : 'hot'}">Hảo cảm ${signed(e.bond)}</span>`)
    for (const [d, m] of [[a, e.moodA], [b, e.moodB]] as const) if (m) out.push(`<span>${d.name} ${m > 0 ? 'được bênh' : 'bị phạt'}</span>`)
    if (e.fame && !s.side) out.push(`<span class="${e.fame > 0 ? 'good' : 'hot'}">${g.SIDES[e.fame > 0 ? 'chinh' : 'ma'].name} +1</span>`)
    return out.join('')
  }
  const moodText = (d: Disciple) => d.mood ? `${d.mood > 0 ? 'Được bênh' : 'Bị phạt'} ${Math.abs(d.mood)}/${g.MOOD_LIMIT}, đủ thì thành ${g.QUIRKS[d.mood > 0 ? 'kieungao' : 'lidon'].name.toLowerCase()}` : ''
  /** Những người có quan hệ rõ nhất với đệ tử này. */
  function bondsBox(s: State, d: Disciple) {
    const list = s.disciples.filter(x => x !== d && g.bondOf(s, d, x)).sort((x, y) => +(g.partnerOf(s, d) === y) - +(g.partnerOf(s, d) === x) || Math.abs(g.bondOf(s, d, y)) - Math.abs(g.bondOf(s, d, x))).slice(0, 5)
    return `<h3>Quan hệ</h3>${list.length ? `<ul class="rows">${list.map(x => {
      const n = g.bondOf(s, d, x), k = g.bondKind(s, d, x)
      return `<li class="row">${portrait(x)}<span class="grow"><b>${x.name}</b><small>${k ? `<b class="${k === 'rival' ? 'hot' : 'good'}">${g.BONDS[k].name}.</b> ${g.BONDS[k].desc}` : n > 0 ? 'Khá thân' : 'Hay lườm nhau'}</small></span>${k ? bondIcon(k) : ''}<b class="${n > 0 ? 'good' : 'hot'}">${signed(n)}</b></li>`
    }).join('')}</ul>` : '<p class="muted">Chưa thân với ai, cũng chưa ghét ai.</p>'}<p class="muted">Hảo cảm từ ${g.FRIEND} thành tri kỷ, từ ${signed(g.RIVAL)} trở xuống thành oan gia, từ ${g.PROPOSE} có thể xin kết đạo lữ.</p>`
  }
  /** Cảnh thiên kiếp. Có kết quả thì sét đánh ba lần rồi mới hiện nét mặt cuối. */
  function kiepScene(d: Disciple, helper: string, success?: boolean) {
    const body = (mood: string, cls = '') => `<img class="who ${cls}" src="${artUrl(`${discipleName(d)}-${mood}`)}" alt="">`
    const done = success !== undefined, ring = success && haloName(d)
    return `<div class="kiep ${done ? 'struck' : ''}" style="background-image:url(${artUrl(g.greatRealm(d.level + (success ? 0 : 1)) >= 6 ? 'bg-kiep2' : 'bg-kiep')})">${ring ? `<img class="ring after" src="${artUrl(ring)}" alt="">` : ''}${done ? body('shock', 'before') + body(success ? 'happy' : 'sad', 'after') : body('calm')}${helper}${done ? [0, 1, 2].map(i => `<img class="bolt b${i}" src="${artUrl('fx-thunder')}" alt="">`).join('') : ''}</div>`
  }
  const helperArt = (s: State, d: Disciple, aid: Aid) => {
    if (!aid) return ''
    if ('guard' in aid) { const x = g.find(s, aid.guard); return x ? `<img class="helper" src="${artUrl(`${discipleName(x)}-angry`)}" alt="">` : '' }
    if ('elixir' in aid) return `<img class="helper relic" src="${artUrl('pill-kiep')}" alt="">`
    const a = g.wards(s, d).find(w => w.id === aid.relic)
    return a ? `<img class="helper relic" src="${artUrl(`art-${a.kind}`)}" alt="">` : ''
  }
  /** Đan phương trong Luyện Đan Phòng. */
  const recipeBox = (s: State) => `<h3>Đan phương</h3>${s.stage < g.INN_STAGE ? `<p class="muted">Vượt ải ${g.INN_STAGE} để học luyện các loại đan khác.</p>` : `<p class="muted">Luyện từ đan dược và nguyên liệu hiếm. Nguyên liệu do khách Tiên Sạn trả hoặc nhặt ở bí cảnh.</p><ul class="rows">${(Object.keys(g.ELIXIRS) as ElixirId[]).map(id => {
    const e = g.ELIXIRS[id], locked = s.stage < e.stage
    return `<li class="row"><img class="bond" src="${artUrl(`pill-${id}`)}" alt=""><span class="grow"><b>${e.name}</b> · có ${s.elixirs[id]}<small>${e.desc}</small><small>${goods('mat', id)}${e.mat}: có ${s.mats[id]}</small>${locked ? `<small class="muted">Vượt ải ${e.stage}</small>` : button(`brew|${id}`, `Luyện ${icon('pill')}${num(g.brewCost(s, id))} ${goods('mat', id)}1`, 'main')}</span></li>`
  }).join('')}</ul>`}`
  /** Đan đặc biệt uống thẳng ở trang đệ tử. */
  const elixirBox = (s: State, d: Disciple) => s.stage < g.INN_STAGE ? '' : `<h3>Đan đặc biệt</h3><ul class="rows">
    <li class="row">${goods('pill', 'the')}<span class="grow"><b>${g.ELIXIRS.the.name}</b> · còn ${s.elixirs.the}<small>Đã uống ${d.body}/${g.MAX_BODY}. Mỗi viên máu và thủ +3% vĩnh viễn.</small></span>${button(`temper|${d.id}`, 'Uống', '', d.body < g.MAX_BODY ? '' : 'disabled')}</li>
    ${s.stage < g.ELIXIRS.cuoc.stage ? '' : `<li class="row">${goods('pill', 'cuoc')}<span class="grow"><b>${g.ELIXIRS.cuoc.name}</b> · còn ${s.elixirs.cuoc}<small>${g.ELIXIRS.cuoc.desc}</small></span>${button(`gamble|${d.id}`, 'Uống liều')}</li>`}</ul>`
  const wantText = (o: g.Order) => o.want === 'artifact' ? `${g.ARTIFACTS[o.kind!].name}, <span class="t${o.n}">${g.RARITIES[o.n].name}</span> trở lên` : o.want === 'herb' || o.want === 'pill' ? `${icon(o.want)}${num(o.n)} ${o.want === 'herb' ? 'linh thảo' : 'đan dược'}` : `${goods('pill', o.want)}${o.n} ${g.ELIXIRS[o.want].name}`
  const loot = (l: ReturnType<typeof g.tripLoot>) => (['stone', 'ore', 'herb', 'pill'] as const).filter(k => l[k]).map(k => `<span>${icon(k)}${num(l[k]!)}</span>`).join(' ') + (l.exp ? ` <span>+${num(l.exp)} tu vi mỗi người</span>` : '')
  const members = (s: State, ids: number[]) => ids.flatMap(id => g.find(s, id) ?? [])

  /** Món quà lớn của lần đầu vượt một ải. */
  const spoils = (i: number) => { const n = g.stageGift(i); return n === null ? `bí kíp <img class="icon" src="${artUrl(tomeName(g.ARTS[i].id))}" alt=""> <b>${g.ARTS[i].name}</b> ${elementTag(g.ARTS[i].element)}` : `pháp bảo <b class="t${n}">${g.RARITIES[n].name}</b>` }
  const stars = [0, 1, 2]
  const starRow = (mask: number) => `<span class="stars">${stars.map(k => `<i class="star ${mask >> k & 1 ? 'on' : ''}"></i>`).join('')}</span>`
  const starText = (mask: number) => `${stars.filter(k => mask >> k & 1).length} trên 3 sao`
  /** Ải đang xem: theo đường dẫn, không thì ải kế tiếp. */
  const stageAt = (s: State, arg: string) => Math.min(arg === '' ? s.stage : +arg, s.stage, g.STAGES.length - 1)
  /** Đội hình của bảng đang mở, để sửa từng ô. */
  const roster = (s: State) => (route === 'meet' ? (s.meet.team = g.meetTeam(s)) : s.team)
  /** Địch của bảng đang mở, để tự xếp đội khắc hệ. */
  function foesOf(s: State): g.Fighter[] {
    const [name, a = ''] = route.split(':'), duel = name === 'duel' ? s.duels[+a] : undefined, guest = duel && decode(duel.code)
    return guest ? g.squad(guest).filter(f => f !== null) : name === 'tower' ? g.towerEnemies(s.tower, g.hardness(s)) : name === 'meet' ? g.meetEnemies(s) : g.stageEnemies(stageAt(s, name === 'battle' ? a : ''), g.hardness(s))
  }

  const views: Record<string, (s: State, arg: string, arg2: string) => [title: string, body: string]> = {
    build: s => ['Xây dựng', `<div class="list">${(Object.keys(g.BUILDINGS) as BuildingId[]).map(id =>
      `<button type="button" class="card wide" data-act="open|${id === 'recruit' || id === 'inn' ? id : `building:${id}`}"><img class="house" src="${artUrl(buildingName(id, buildingTier(s.buildings[id])))}" alt=""><span><b>${g.BUILDINGS[id].name} · cấp ${s.buildings[id]}</b><small>${g.BUILDINGS[id].desc}</small>${g.isJob(id) ? `<small>${g.workers(s, id).length}/${g.slots(s.buildings[id])} người làm</small>` : ''}${id === 'inn' && s.orders.length ? `<small>${s.orders.length} khách đang đợi</small>` : ''}</span></button>`).join('')}</div>`],

    building(s, arg) {
      const id = arg as BuildingId, b = g.BUILDINGS[id]
      let body = `${siteBanner(id, s.buildings[id])}${g.isJob(id) ? wreck(s, id) : ''}${upgradeBox(s, id)}<p>${b.desc}</p>`
      if (g.isJob(id)) {
        const ws = g.workers(s, id), full = ws.length >= g.slots(s.buildings[id])
        const rest = s.disciples.filter(d => d.job !== id).sort((a, c) => c.work[id] - a.work[id])
        const foe = (d: Disciple) => { const x = ws.find(w => g.bondKind(s, d, w) === 'rival'); return x ? `<small class="hot">Oan gia với ${x.name}, làm chung thì năng suất −15%</small>` : '' }
        const line = (d: Disciple, inside: boolean) => `<li class="row">${portrait(d)}<span class="grow"><b>${d.name}</b><small>${g.JOB_NAMES[id]} ${d.work[id]} · ${g.TRAITS[d.trait].name}${inside ? '' : ` · ${jobLabel(s, d)}`}</small>${foe(d)}</span>${inside ? button(`assign|${d.id}|`, 'Cho nghỉ') : button(`assign|${d.id}|${id}`, 'Giao việc')}</li>`
        if (id === 'alchemy') body += recipeBox(s)
        body += `<h3>Đang làm ${ws.length}/${g.slots(s.buildings[id])}</h3><p class="muted">Sản lượng: ${output(s, id)}.</p><ul class="rows">${ws.map(d => line(d, true)).join('') || '<li class="muted">Chưa có ai làm ở đây.</li>'}</ul>`
        if (rest.length) body += `<h3>Có thể giao việc</h3>${full ? '<p class="muted">Đã đủ người. Nâng cấp để có thêm chỗ.</p>' : ''}<ul class="rows">${rest.map(d => line(d, false)).join('')}</ul>`
      } else body += `<p>Chỗ ở: ${s.disciples.length}/${g.capacity(s)} đệ tử.</p><p class="muted">Mỗi cấp thêm 2 chỗ ở và mở thêm một cấp cho mọi công trình.</p><div class="row between"><span class="grow">Danh tiếng: <b>${s.side ? g.SIDES[s.side].name : 'chưa định'}</b></span>${button('open|path', 'Danh tiếng, phi thăng')}</div>`
      return [b.name, body]
    },

    disciples: s => [`Đệ tử ${s.disciples.length}/${g.capacity(s)}`, `<div class="grid">${[...s.disciples].sort((a, b) => power(b) - power(a)).map(d =>
      `<button type="button" class="card" data-act="open|disciple:${d.id}">${portrait(d)}<b>${d.name}</b><small>${g.ROLES[d.role].name} ${rootTags(d)}</small><small>${g.REALMS[d.level]}</small>${expBar(d)}<small>${g.canBreak(d) ? '<strong class="hot">Có thể đột phá</strong>' : g.needsDao(d) ? '<strong class="hot">Chờ chọn đạo</strong>' : jobLabel(s, d)}</small></button>`).join('')}</div>`],

    disciple(s, arg) {
      const d = g.find(s, +arg)
      if (!d) return views.disciples(s, '', '')
      const c = g.combatStats(d), t = g.TRAITS[d.trait], top = d.level >= g.MAX_LEVEL
      const jobs = ([null, 'mine', 'field', 'alchemy'] as (Job | null)[]).map(j => button(`assign|${d.id}|${j ?? ''}`, j ? `${g.JOB_NAMES[j]} ${d.work[j]}` : 'Tu luyện', d.job === j ? 'on' : '', `aria-pressed="${d.job === j}"`)).join('')
      return [d.name, `<div class="row top">${haloed(d, portrait(d).replace('face', 'face big'))}<div class="grow"><p><strong class="t${d.rarity}">${g.RARITIES[d.rarity].name}</strong> · ${g.ROLES[d.role].name}</p><p class="muted">${g.ROLES[d.role].desc}</p><p><b>${g.rootInfo(d).name}</b> ${rootTags(d)}: ${g.rootInfo(d).desc}${d.extra.length ? `. Hệ chính ${g.ELEMENTS[d.element].name} dùng để khắc chế` : ''}</p><p><b>${t.name}:</b> ${t.desc}</p>${d.quirk ? `<p><b class="hot">${g.QUIRKS[d.quirk].name}:</b> ${g.QUIRKS[d.quirk].desc}</p>` : ''}${d.mood ? `<p class="muted">${moodText(d)}.</p>` : ''}</div></div>
        <dl class="stats"><div><dt>Lực chiến</dt><dd>${num(power(d))}</dd></div><div><dt>Máu</dt><dd>${num(c.hp)}</dd></div><div><dt>Công</dt><dd>${num(c.atk)}</dd></div><div><dt>Thủ</dt><dd>${num(c.def)}</dd></div><div><dt>Tốc</dt><dd>${Math.round(c.spd)}</dd></div></dl>
        <h3>${g.REALMS[d.level]}</h3>${expBar(d)}<p class="muted">${top ? 'Đã tới đỉnh cảnh giới.' : `Tu vi ${num(d.exp)}/${num(g.expNeed(d.level))}, +${rate(g.learnRate(s, d))}/s. Mỗi đan dược +${g.PILL_EXP}.`}</p>
        ${top ? '' : `<div class="row wrap">${button(`pill|${d.id}|1`, `${icon('pill')}Dùng 1`)}${button(`pill|${d.id}|10`, `${icon('pill')}Dùng 10`)}${button(g.isKiep(d) && g.canBreak(d) ? `open|kiep:${d.id}` : `break|${d.id}`, `${g.isKiep(d) ? 'Độ thiên kiếp' : 'Đột phá'} ${cost({ stone: g.breakCost(d.level) })}`, 'main')}</div>`}
        ${d.dao ? `<p><b>${g.DAOS[d.dao].name}:</b> ${g.DAOS[d.dao].desc}</p>` : g.needsDao(d) ? `<h3>Chọn đạo</h3><p class="muted">Chỉ chọn một lần, không đổi lại được.</p>${(Object.keys(g.DAOS) as g.DaoId[]).map(id => { const act = `dao|${d.id}|${id}`; return `<button type="button" class="verdict" data-act="${act}"><b class="${armed === act ? 'hot' : ''}">${armed === act ? 'Bấm lần nữa để chọn ' : ''}${g.DAOS[id].name}</b><span>${g.DAOS[id].desc}</span></button>` }).join('')}` : ''}
        <div class="row between"><span class="muted">Chuyển cảnh giới giữa hai người.</span>${button(`open|truyen:${d.id}`, 'Truyền công')}</div>
        <h3>Vũ khí, pháp bảo, linh sủng và công pháp</h3><ul class="rows">
          <li class="row">${d.weapon ? `${relicFace(d.weapon)}<span class="grow">${relicName(d.weapon)}<small>${modText(g.gearMods(d.weapon))}</small></span>` : '<span class="grow muted">Chưa có vũ khí.</span>'}${button(`open|weapon:${d.id}`, d.weapon ? 'Đổi' : 'Sắm')}</li>
          <li class="row">${d.artifact ? `${relicFace(d.artifact)}<span class="grow">${relicName(d.artifact)}<small>${modText(g.gearMods(d.artifact))}</small></span>` : '<span class="grow muted">Chưa có pháp bảo.</span>'}${button(`open|equip:${d.id}`, d.artifact ? 'Đổi' : 'Trao')}</li>
          <li class="row">${d.spirit ? `${spiritFace(d.spirit)}<span class="grow">${spiritName(d.spirit)}<small>${spiritText(d.spirit, d)}</small></span>` : '<span class="grow muted">Chưa có linh sủng.</span>'}${button(`open|bestow:${d.id}`, d.spirit ? 'Đổi' : 'Giao')}</li>
          ${d.running.map(id => `<li class="row">${tome(id)}<span class="grow"><b>${g.artInfo(id).name}</b> ${elementTag(g.artInfo(id).element)}<small>Tầng ${d.arts[id]}/${g.MAX_ART} · ${modText(g.artMods(id, d.arts[id] ?? 1, d))}</small></span></li>`).join('')}
          <li class="row"><span class="grow muted">${d.running.length ? `Đang vận hành ${d.running.length}/${g.artSlots(d)} công pháp.` : 'Chưa học công pháp.'}</span>${button(`open|arts:${d.id}`, d.running.length ? 'Đổi, luyện' : 'Học')}</li></ul>
        ${elixirBox(s, d)}
        <h3>Công việc</h3><div class="row wrap">${jobs}</div>
        ${bondsBox(s, d)}
        <div class="foot">${button('open|disciples', 'Về danh sách')}${button(`dismiss|${d.id}`, armed === `dismiss|${d.id}` ? 'Bấm lần nữa để xác nhận' : 'Cho xuống núi', 'danger')}</div>`]
    },

    recruit(s) {
      const odds = g.rarityOdds(s.buildings.recruit)
      const cards = s.candidates.map(d => `<div class="card"><b>${d.name}</b><small><b>${g.rootInfo(d).name}</b><br>${g.rootInfo(d).desc}</small><small>Lực chiến ${num(power(d))}</small><small>Khoáng ${d.work.mine} · Trồng ${d.work.field} · Đan ${d.work.alchemy}</small><small title="${g.TRAITS[d.trait].desc}"><b>${g.TRAITS[d.trait].name}</b><br>${g.TRAITS[d.trait].desc}</small></div>`).join('')
      return ['Dẫn Tiên Đài', `<div class="scene three" style="background-image:url(${artUrl('bg-dai')})">${s.candidates.map(d => standing(d, 'calm', '', `base-${d.rarity}`)).join('')}</div>
        ${cards ? `<div class="three picks">${s.candidates.map(d => `<div><b>${d.name}</b><small class="t${d.rarity}">${g.RARITIES[d.rarity].name}</small><small>${g.ROLES[d.role].name} ${rootTags(d)}</small>${button(`accept|${d.id}`, 'Thu nhận', 'main', `aria-label="Thu nhận ${d.name}"`)}</div>`).join('')}</div>` : ''}
        <p>Mỗi lần mời có 3 người đến, bạn chọn 1. Chỗ ở: ${s.disciples.length}/${g.capacity(s)}.</p>
        ${cards ? `<div class="grid three">${cards}</div>` : ''}
        <div class="row">${button('invite', `${cards ? 'Mời nhóm khác' : 'Mời tiên duyên'} ${cost({ stone: g.RECRUIT_COST })}`, cards ? '' : 'main')}</div>
        <h3>Tỉ lệ phẩm chất</h3><p class="odds">${g.RARITIES.map((r, i) => `<span class="t${i}">${r.name} ${(odds[i] * 100).toFixed(1).replace('.', ',')}%</span>`).join('')}</p>${upgradeBox(s, 'recruit')}`]
    },

    equip(s, arg) {
      const d = g.find(s, +arg)
      if (!d) return views.disciples(s, '', '')
      const items = [...s.artifacts].sort((a, b) => b.rarity - a.rarity || b.plus - a.plus)
      return [`Pháp bảo của ${d.name}`, `${banner('bg-kho', standing(d, d.artifact ? 'happy' : 'calm') + (d.artifact ? treasure(d.artifact) : ''))}${d.artifact ? `<div class="row active">${relicFace(d.artifact)}<span class="grow">${relicName(d.artifact)}<small>${modText(g.gearMods(d.artifact))}</small></span>${button(`equip|${d.id}|`, 'Tháo')}</div><h3>Trong bảo khố</h3>` : ''}
        <ul class="rows">${items.map(a => `<li class="row">${relicFace(a)}<span class="grow">${relicName(a)}<small>${modText(g.gearMods(a))}</small></span>${button(`equip|${d.id}|${a.id}`, 'Trao', 'main')}</li>`).join('') || '<li class="muted">Chưa có món nào rảnh.</li>'}</ul>
        <div class="foot">${button(`open|disciple:${d.id}`, `Về ${d.name}`)}${button('open|smith', 'Luyện thêm')}</div>`]
    },

    weapon(s, arg) {
      const d = g.find(s, +arg)
      if (!d) return views.disciples(s, '', '')
      const kind = g.weaponOf(d.role), items = s.weapons.filter(a => a.kind === kind).sort((a, b) => b.rarity - a.rarity || b.plus - a.plus)
      return [`Vũ khí của ${d.name}`, `${banner('bg-kho', standing(d, d.weapon ? 'happy' : 'calm') + (d.weapon ? treasure(d.weapon) : ''))}${d.weapon ? `<div class="row active">${relicFace(d.weapon)}<span class="grow">${relicName(d.weapon)}<small>${modText(g.gearMods(d.weapon))}</small></span>${button(`arm|${d.id}|`, 'Cất')}</div>` : ''}
        <div class="row">${button(`forge|${kind}`, `Rèn ${g.WEAPONS[kind].name.toLowerCase()} ${cost(g.forgeCost(s))}`, 'main')}<span class="muted">Kho ${g.stored(s)}/${g.VAULT_SIZE}</span></div>
        <p>${g.ROLES[d.role].name} chỉ dùng ${g.WEAPONS[kind].name.toLowerCase()}. Cường hóa và nung ở Luyện Khí Phong.</p>
        <h3>Trong bảo khố</h3><ul class="rows">${items.map(a => `<li class="row ${a.id === lastForged ? 'active' : ''}">${relicFace(a)}<span class="grow">${relicName(a)}<small>${modText(g.gearMods(a))}</small></span>${button(`arm|${d.id}|${a.id}`, 'Trao', 'main')}</li>`).join('') || '<li class="muted">Chưa có món nào rảnh.</li>'}</ul>
        <div class="foot">${button(`open|disciple:${d.id}`, `Về ${d.name}`)}${button('open|smith', 'Luyện Khí Phong')}</div>`]
    },

    arts(s, arg) {
      const d = g.find(s, +arg)
      if (!d) return views.disciples(s, '', '')
      const known = g.knownArts(s), next = g.ARTS[s.stage]
      // Hợp hệ lên đầu
      const fits = (a: { element: Element }) => a.element === d.element || d.extra.includes(a.element), slots = g.artSlots(d)
      const sorted = [...known].sort((a, b) => +fits(b) - +fits(a))
      return [`Công pháp của ${d.name}`, `${banner('bg-sach', standing(d, 'calm'))}
        <ul class="rows">${sorted.map(a => {
          const tier = d.arts[a.id] ?? 1, on = d.running.includes(a.id)
          return `<li class="row ${on ? 'active' : ''}">${tome(a.id)}<span class="grow"><b>${a.name}</b> ${elementTag(a.element)}<small>Tầng ${tier}/${g.MAX_ART} · ${fits(a) ? 'Hợp hệ' : 'Khác hệ'}</small><small>${modText(g.artMods(a.id, tier, d))}</small>${on && tier < g.MAX_ART ? `<small>Tầng ${tier + 1}: ${modText(g.artMods(a.id, tier + 1, d))}</small>` : ''}</span>${!on ? button(`practice|${d.id}|${a.id}`, 'Học', 'main') : tier < g.MAX_ART ? button(`deepen|${d.id}|${a.id}`, `Lên tầng ${icon('pill')}${g.artCost(tier)}`, 'main') : '<b class="hot">Viên mãn</b>'}</li>`
        }).join('') || '<li class="muted">Tông môn chưa có công pháp nào.</li>'}</ul>
        <p>${g.rootInfo(d).name} ${rootTags(d)}: đang vận hành ${d.running.length}/${slots} công pháp. Công pháp khác hệ chỉ phát huy một nửa. ${slots > 1 ? 'Đủ chỗ mà học thêm thì công pháp học lâu nhất nghỉ. ' : ''}Đổi công pháp không mất tầng đã luyện.</p>
        ${next ? `<p class="muted">Vượt ải ${s.stage + 1} để nhận ${next.name}.</p>` : ''}
        <div class="foot">${button(`open|disciple:${d.id}`, `Về ${d.name}`)}</div>`]
    },

    kiep(s, arg) {
      const d = g.find(s, +arg)
      if (!d || !g.isKiep(d) || !g.canBreak(d)) return views.disciple(s, arg, '')
      const pc = (aid: Aid) => `${Math.round(g.breakChance(s, d, aid) * 100)}%`
      const way = (act: string, title: string, note: string, block: g.Result = null) => `<button type="button" class="verdict" data-act="break|${d.id}|${act}" ${block ? 'disabled' : ''}><b>${title}</b><span>${note}</span>${block ? `<small class="hot">${block}</small>` : ''}</button>`
      const kin = s.disciples.filter(x => ['friend', 'partner'].includes(g.bondKind(s, d, x) ?? '')), items = g.wards(s, d).sort((a, b) => g.relicWard(a) - g.relicWard(b))
      return [`Thiên kiếp của ${d.name}`, `${kiepScene(d, '')}
        <p>Mây đen kéo tới, sét đang chọn chỗ. Qua được thì lên <b>${g.REALMS[d.level + 1]}</b>, không qua thì mất nửa tu vi. Lần này tốn ${cost({ stone: g.breakCost(d.level) })}.</p>
        ${way('', `Tự gánh: ${pc(null)}`, 'Không mất gì thêm.')}
        ${s.stage < g.ELIXIRS.kiep.stage ? '' : way('elixir:', `Uống Độ Kiếp Đan: ${pc({ elixir: true })}`, `Tốn 1 viên, còn ${s.elixirs.kiep}.`)}
        <h3>Nhờ hộ pháp</h3>${kin.map(x => way(`guard:${x.id}`, `${x.name}: ${pc({ guard: x.id })}`, `${x.name} mất nửa tu vi đang có (${num(x.exp / 2)}).`, g.guardBlock(s, d, x))).join('') || '<p class="muted">Chưa có tri kỷ hay đạo lữ nào để nhờ.</p>'}
        <h3>Hy sinh pháp bảo</h3>${items.map(a => way(`relic:${a.id}`, `${g.ARTIFACTS[a.kind].name}${a.plus ? ` +${a.plus}` : ''}: ${pc({ relic: a.id })}`, `${g.RARITIES[a.rarity].name}${a === d.artifact ? ', đang đeo' : ''}. Mất hẳn, dù qua hay không.`)).join('') || '<p class="muted">Bảo khố không còn món nào rảnh.</p>'}
        <div class="foot">${button(`open|disciple:${d.id}`, 'Để sau')}</div>`]
    },
    dokiep(s, arg) {
      const d = g.find(s, +arg)
      if (!d || !strike) return views.disciples(s, '', '')
      return ['Thiên kiếp', `${strike.scene}<div class="after">${strike.success ? `<p><b class="good">${d.name} đã bước vào ${g.REALMS[strike.level]}!</b> Tóc còn bốc khói, nhưng bốc rất có khí chất.</p>` : `<p><b class="hot">${d.name} chưa qua được thiên kiếp.</b> Mất nửa tu vi, dưỡng thương xong lại thử tiếp.</p>`}<div class="foot">${button('close', 'Về tông môn')}${button(`open|disciple:${d.id}`, `Xem ${d.name}`, 'main')}</div></div>`]
    },
    truyen(s, arg) {
      const d = g.find(s, +arg)
      if (!d) return views.disciples(s, '', '')
      const row = (x: Disciple) => {
        const give = d.level > x.level, [from, to] = give ? [d, x] : [x, d], block = g.transferBlock(s, from, to), act = `transfer|${from.id}|${to.id}`
        const after = power({ ...to, level: from.level, exp: from.exp, dao: from.dao })
        return `<li class="row">${portrait(x)}<span class="grow"><b>${x.name}</b> <small class="t${x.rarity} inline">${g.RARITIES[x.rarity].name}</small><small>${g.ROLES[x.role].name} · ${g.REALMS[x.level]}</small>${block ? `<small class="muted">${x.level === d.level ? 'Cùng cảnh giới' : block}</small>` : `<small>Lực chiến ${to.name}: ${num(power(to))} → <b class="good">${num(after)}</b></small>`}</span>${block ? '' : button(act, armed === act ? 'Bấm lần nữa để xác nhận' : give ? 'Truyền cho' : 'Nhận từ', armed === act ? 'danger' : 'main')}</li>`
      }
      return [`Truyền công: ${d.name}`, `<div class="row top"><img class="bond" src="${artUrl('bond-transfer')}" alt=""><p class="grow">Người truyền trao hết cảnh giới, tu vi và đạo đã chọn rồi về <b>Phàm Nhân</b>. Tu vi và đạo cũ của người nhận mất đi. Pháp bảo, công pháp và luyện thể ai giữ của người nấy.</p></div>
        <p>${d.name} đang ở <b>${g.REALMS[d.level]}</b>.</p><ul class="rows">${s.disciples.filter(x => x !== d).sort((a, b) => +!!(a.level === d.level) - +!!(b.level === d.level) || b.rarity - a.rarity || b.level - a.level).map(row).join('') || '<li class="muted">Tông môn chưa có ai khác.</li>'}</ul>
        <div class="foot">${button(`open|disciple:${d.id}`, `Về ${d.name}`)}</div>`]
    },

    spirit(s) {
      const odds = g.rarityOdds(s.buildings.hall)
      const list = g.allSpirits(s).sort((a, b) => +!!b.owner - +!!a.owner || b.item.rarity - a.item.rarity || b.item.level - a.item.level)
      const fresh = list.find(x => x.item.id === lastSummoned)?.item
      const best = [...(fresh ? [fresh] : []), ...list.map(x => x.item).filter(x => x !== fresh).sort((a, b) => b.rarity - a.rarity)].slice(0, 3)
      return ['Ngự Sủng Đài', `${banner('bg-sung', best.map(perched).join(''))}
        ${fresh ? `<div class="row between fresh">${spiritFace(fresh)}<span class="grow">${spiritName(fresh)}<small>${g.SPIRITS[fresh.kind].desc}</small><small>${spiritText(fresh)}</small></span>${button('open|disciples', 'Giao đệ tử')}</div>` : ''}
        <div class="row">${button('summon', `Triệu hồi ${cost(g.summonCost(s))}`, 'main')}<span class="muted">Chỗ ở ${s.spirits.length}/${g.PEN_SIZE}</span></div>
        <p>Gọi về một linh sủng ngẫu nhiên rồi giao cho đệ tử mang ra trận. Theo người có cùng linh căn thì phát huy đủ sức, khác linh căn chỉ còn một nửa. Đại Điện càng cao, phẩm chất càng tốt và càng tốn nguyên liệu.</p>
        <p class="odds">${g.RARITIES.map((x, i) => `<span class="t${i}">${x.name} ${percent(odds[i])}</span>`).join('')}</p>
        <h3>Linh sủng</h3><ul class="rows">${list.map(({ item: x, owner }) => `<li class="row wrap">${spiritFace(x)}<span class="grow">${spiritName(x)}<small>${spiritText(x, owner)}</small><small>${owner ? `Đang theo ${owner.name}` : 'Chưa theo ai'}</small></span><span class="row">${x.level < g.MAX_SPIRIT ? button(`feed|${x.id}`, `Cho ăn ${icon('herb')}${num(g.feedCost(x))}`, '', `aria-label="Cho ${g.SPIRITS[x.kind].name} ăn để lên cấp ${x.level + 1}, tốn ${g.feedCost(x)} linh thảo"`) : '<b class="hot">Tối đa</b>'}${owner ? '' : button(`free|${x.id}`, armed === `free|${x.id}` ? `Chắc chắn? Nhận ${icon('herb')}${num(g.freeValue(x))}` : 'Phóng sinh', 'danger')}</span></li>`).join('') || '<li class="muted">Đài còn trống, chỉ có gió và một cái bát.</li>'}</ul>
        <h3>Các loài</h3><ul class="rows">${Object.entries(g.SPIRITS).map(([k, x]) => `<li class="row"><img class="bond" src="${artUrl(`spirit-${k}`)}" alt=""><span class="grow"><b>${x.name}</b> ${elementTag(x.element)}<small>${x.desc}</small><small>${modText(x.mods)}</small></span></li>`).join('')}</ul>
        <div class="foot">${button('open|disciples', 'Chọn đệ tử để giao')}</div>`]
    },

    bestow(s, arg) {
      const d = g.find(s, +arg)
      if (!d) return views.disciples(s, '', '')
      const items = [...s.spirits].sort((a, b) => +g.suits(b, d) - +g.suits(a, d) || b.rarity - a.rarity || b.level - a.level)
      return [`Linh sủng của ${d.name}`, `${banner('bg-sung', standing(d, d.spirit ? 'happy' : 'calm') + (d.spirit ? perched(d.spirit) : ''))}${d.spirit ? `<div class="row active">${spiritFace(d.spirit)}<span class="grow">${spiritName(d.spirit)}<small>${spiritText(d.spirit, d)}</small></span>${button(`bestow|${d.id}|`, 'Về đài')}</div>` : ''}
        <h3>Đang ở Ngự Sủng Đài</h3><p class="muted">Linh căn của ${d.name}: ${rootTags(d)}</p><ul class="rows">${items.map(x => `<li class="row">${spiritFace(x)}<span class="grow">${spiritName(x)}<small>${spiritText(x, d)}</small></span>${button(`bestow|${d.id}|${x.id}`, 'Giao', 'main', `aria-label="Giao ${g.SPIRITS[x.kind].name} cho ${d.name}"`)}</li>`).join('') || '<li class="muted">Chưa có linh sủng nào rảnh.</li>'}</ul>
        <div class="foot">${button(`open|disciple:${d.id}`, `Về ${d.name}`)}${button('open|spirit', 'Triệu hồi thêm')}</div>`]
    },

    vault(s) {
      const list = gearList(s)
      const best = list.reduce<Gear | undefined>((top, { item }) => !top || item.rarity > top.rarity ? item : top, undefined)
      return ['Bảo khố', `${banner('bg-kho', best && treasure(best))}
        <div class="row"><span class="muted grow">Kho ${g.stored(s)}/${g.VAULT_SIZE}. Luyện, cường hóa và nung ở Luyện Khí Phong.</span>${button('open|smith', 'Luyện Khí Phong', 'main')}</div>
        <h3>Pháp bảo và vũ khí</h3><ul class="rows">${list.map(({ item: a, owner }) => `<li class="row wrap">${relicFace(a)}<span class="grow">${relicName(a)}<small>${modText(g.gearMods(a))}</small><small>${owner ? `${owner.name} đang dùng` : 'Chưa ai dùng'}</small></span></li>`).join('') || '<li class="muted">Chưa có pháp bảo nào.</li>'}</ul>
        <h3>Công pháp ${g.knownArts(s).length}/${g.ARTS.length + 1}</h3><p class="muted">Truyền cho từng người trong trang đệ tử.</p><ul class="rows">${g.ARTS.map((a, i) => i < s.stage ? `<li class="row">${tome(a.id)}<span class="grow"><b>${a.name}</b> ${elementTag(a.element)}<small>${modText(a.mods)}</small></span></li>` : hiddenTome(a.id, `Bí kíp ẩn, nhận khi vượt ải ${i + 1}`)).join('')}${s.side ? `<li class="row">${tome(g.SIDES[s.side].art.id)}<span class="grow"><b>${g.SIDES[s.side].art.name}</b> ${elementTag(g.SIDES[s.side].art.element)}<small>${modText(g.SIDES[s.side].art.mods)} · ${g.SIDES[s.side].name}</small></span></li>` : hiddenTome('haonhien', 'Bí kíp ẩn, nhận khi tông môn định chính hay ma')}</ul>`]
    },

    smith(s) {
      const odds = g.rarityOdds(s.buildings.hall), list = gearList(s)
      const forged = list.find(x => x.item.id === lastForged)?.item
      return ['Luyện Khí Phong', `${banner('bg-ren', forged && treasure(forged))}${wreck(s, 'smith')}
        ${forged ? `<div class="row between fresh">${relicFace(forged)}<span class="grow">${relicName(forged)}<small>${modText(g.gearMods(forged))}</small></span>${button('open|disciples', 'Trao đệ tử')}</div>` : ''}
        <div class="row">${button('forge', `Luyện khí ${cost(g.forgeCost(s))}`, 'main')}<span class="muted">Kho ${g.stored(s)}/${g.VAULT_SIZE}</span></div>
        <div class="row wrap"><span class="muted">Rèn vũ khí, cùng giá:</span>${(Object.keys(g.WEAPONS) as WeaponKind[]).map(k => button(`forge|${k}`, g.WEAPONS[k].name, '', `aria-label="Rèn ${g.WEAPONS[k].name} cho ${g.ROLES[g.WEAPONS[k].role].name}"`)).join('')}</div>
        <p>Luyện khí ra một pháp bảo ngẫu nhiên, rèn vũ khí thì chọn được loại. Đại Điện càng cao, phẩm chất càng tốt và càng tốn nguyên liệu.</p>
        <p class="odds">${g.RARITIES.map((x, i) => `<span class="t${i}">${x.name} ${percent(odds[i])}</span>`).join('')}</p>
        <h3>Cường hóa và nung</h3><ul class="rows">${list.map(({ item: a, owner }) => `<li class="row wrap">${relicFace(a)}<span class="grow">${relicName(a)}<small>${modText(g.gearMods(a))}</small><small>${owner ? `${owner.name} đang dùng` : 'Chưa ai dùng'}</small></span><span class="row">${a.plus < g.MAX_PLUS ? button(`enhance|${a.id}`, `+${a.plus + 1} ${icon('ore')}${num(g.enhanceCost(a))}`, '', `aria-label="Cường hóa ${g.gearName(a)} lên +${a.plus + 1}, tốn ${g.enhanceCost(a)} khoáng thạch"`) : '<b class="hot">Tối đa</b>'}${owner ? '' : button(`melt|${a.id}`, armed === `melt|${a.id}` ? `Chắc chắn? Nhận ${icon('ore')}${num(g.meltValue(a))}` : 'Nung', 'danger')}</span></li>`).join('') || '<li class="muted">Chưa có pháp bảo nào.</li>'}</ul>
        <div class="foot">${button('open|vault', 'Về Bảo Khố')}</div>`]
    },

    altar(s) {
      const near = s.disciples.filter(g.isKiep).sort((a, b) => +g.canBreak(b) - +g.canBreak(a) || b.exp / g.expNeed(b.level) - a.exp / g.expNeed(a.level))
      return ['Độ Kiếp Đài', `${banner('bg-kiep', near.filter(g.canBreak).slice(0, 3).map(d => standing(d, 'calm')).join('') + corners('bg-kiep'))}
        <p>Tới cửa một đại cảnh giới thì trời giáng sét. Ai tu vi đầy là lên đài được, sét không cần hẹn trước.</p>
        <ul class="rows">${near.map(d => `<li class="row">${portrait(d)}<span class="grow"><b>${d.name}</b><small>${g.REALMS[d.level]} → ${g.REALMS[d.level + 1]}, tự gánh qua ${Math.round(g.breakChance(s, d, null) * 100)}%</small>${expBar(d)}</span>${g.canBreak(d) ? button(`open|kiep:${d.id}`, 'Lên đài', 'main', `aria-label="Đưa ${d.name} lên Độ Kiếp Đài"`) : button(`open|disciple:${d.id}`, 'Bồi dưỡng', '', `aria-label="Bồi dưỡng ${d.name}"`)}</li>`).join('') || '<li class="muted">Chưa ai tới cửa thiên kiếp. Sét đang ngồi chơi.</li>'}</ul>`]
    },

    battle(s, arg) {
      const i = stageAt(s, arg), st = g.STAGES[i], foes = g.stageEnemies(i, g.hardness(s)), w = g.stageReward(i), half = g.starReward(i), mask = s.stars[i] ?? 0, next = i === s.stage
      const total = g.starCount(s), gift = g.STAR_GIFTS.find(([need]) => total < need)
      const stop = (k: number) => { const locked = k > s.stage; return `<button type="button" class="stop ${k === i ? 'on' : ''}" ${spot(k)} aria-pressed="${k === i}" aria-label="Ải ${k + 1}: ${g.STAGES[k].name}${locked ? ', chưa mở' : `, ${starText(s.stars[k] ?? 0)}`}" data-act="open|battle:${k}" ${locked ? 'disabled' : ''}><b>${k + 1}</b>${locked ? '' : starRow(s.stars[k] ?? 0)}</button>` }
      const spot = (k: number) => `style="--x:${ROAD[k][0]}%;--y:${ROAD[k][1]}%"`
      const team = s.team.map(id => g.find(s, id)).filter(d => d !== undefined)
      // Mỗi phần truyện một bản đồ, mở theo ải đang xem.
      const maps: [from: number, to: number, name: string, art: string][] = [[0, g.CORE, 'đường núi', 'bg-hanhtrinh'], [g.CORE, g.PART2, 'đường mây', 'bg-hanhtrinh2'], [g.PART2, g.PART3, 'đường biển', 'bg-hanhtrinh3'], [g.PART3, g.STAGES.length, 'đường Hoàng Tuyền', 'bg-hanhtrinh4']]
      const now = maps.findIndex(([, to]) => i < to), [from, to, , map] = maps[now], here = s.stage >= from && s.stage < to
      const road = ROAD.map((_, k) => k >= from && k < to ? stop(k) : '').join('') + (here ? `<div class="camp" ${spot(s.stage)}>${team.map(d => standing(d, 'calm')).join('')}</div>` : '')
      const beyond = s.stage < g.CORE ? '' : `<div class="row wrap">${maps.map(([a, b, name], k) => k === now || s.stage < a ? '' : button(`open|battle:${Math.min(s.stage, b - 1)}`, `${k < now ? 'Về' : 'Tới'} ${name}, ải ${a + 1} đến ${b}`)).join('')}</div>`
      return ['Xuất chiến', `${tabs('battle')}<div class="trail"><div class="road" style="background-image:url(${artUrl(map)})">${road}</div></div>${beyond}
        <p class="muted">Đã có <b>${total}/${3 * g.STAGES.length} sao</b>.${gift ? ` Đủ ${gift[0]} sao được tặng pháp bảo <b class="t${gift[1]}">${g.RARITIES[gift[1]].name}</b>.` : ' Đã nhận hết quà mốc sao.'}</p>
        ${banner(battlefield(i), `${corners(battlefield(i))}<h3>Ải ${i + 1}/${g.STAGES.length}: ${st.name}${st.boss ? ' (thủ lĩnh)' : ''}</h3>`)}<div class="row"><p class="muted grow">${st.story}</p>${next ? '' : button(`story|${g.chapterOf(i)}`, 'Đọc lại chuyện')}</div>${landBox(st.land)}
        ${foesBox(foes)}
        <ul class="goals">${g.STARS.map((x, k) => `<li class="${mask >> k & 1 ? 'got' : ''}"><i class="star"></i>${x}${mask >> k & 1 ? ' <small>đã đạt</small>' : k ? ` <small>${cost(half)}</small>` : ''}</li>`).join('')}</ul>
        <p>${foesPower(foes)}${next ? ` · Vượt ải thưởng ${cost(w)} và ${num(w.exp)} tu vi mỗi người, ${spoils(i)}` : mask === 7 ? ' · Đã đủ ba sao, đánh lại không có thưởng' : ' · Đánh lại chỉ thưởng cho sao mới'}</p>
        ${lineup(s, `fight|stage:${i}`, foes)}`]
    },

    tower(s) {
      if (s.stage < g.TOWER_STAGE) return ['Xuất chiến', `${tabs('tower')}${banner('bg-thap', '<h3>Tháp Trấn Yêu</h3>')}<p>Cửa tháp khóa bằng một ổ khóa và một tờ giấy: "Vượt ải ${g.TOWER_STAGE} rồi hãy quay lại".</p>`]
      const foes = g.towerEnemies(s.tower, g.hardness(s)), w = g.towerReward(s.tower), { boss, story } = g.towerStage(s.tower)
      return ['Xuất chiến', `${tabs('tower')}${banner(towerField(s.tower), `${corners('bg-thap')}<h3>Tầng ${s.tower + 1}${w.rarity === null ? '' : ' (thủ lĩnh)'}</h3>`)}<p class="muted">${s.tower % 10 === 9 ? `${boss}: "${story}"` : 'Tháp không có tầng cuối, người xây tháp quên mất chỗ dừng. Cứ 5 tầng gặp một thủ lĩnh giữ pháp bảo.'}</p>${landBox(g.towerLand(s.tower))}
        ${foesBox(foes)}
        <p>${foesPower(foes)} · Thưởng ${cost(w)} ${icon('pill')}${num(w.pill)} và ${num(w.exp)} tu vi mỗi người${w.rarity === null ? '' : `, một pháp bảo <b class="t${w.rarity}">${g.RARITIES[w.rarity].name}</b>`}</p>
        ${lineup(s, 'fight|tower', foes)}`]
    },

    meet(s) {
      const { week, won, cups } = s.meet, rule = g.meetRule(week), head = (t: string) => `${tabs('meet')}${banner('bg-daihoi', `${corners('bg-daihoi')}<h3>${t}</h3>`)}`
      if (s.stage < g.MEET_STAGE) return ['Xuất chiến', `${head('Đại Hội')}<p>Thiệp mời ghi: "Vượt ải ${g.MEET_STAGE} rồi hãy tới, kẻo bị khiêng về". Lời lẽ rất quan tâm.</p>`]
      const row = g.RIVALS.map((name, i) => `<li class="${i < won ? 'got' : ''}"><i class="star"></i>${name}${i < won ? ' <small>đã thắng</small>' : i === won ? ' <small>đang chờ trên sân</small>' : ''}</li>`).join('')
      const top = `<p class="muted">Mỗi tuần một kỳ, thứ Hai đổi luật và đổi sân. Thua thì đấu lại, không mất gì.${cups ? ` Đã vô địch <b>${cups} kỳ</b>.` : ''}</p><p class="land row"><span><b>Luật tuần này, ${rule.name}:</b> ${rule.desc}</span></p>${landBox(g.meetLand(week))}<ul class="goals">${row}</ul>`
      if (won >= g.MEET_ROUNDS) { const next = g.meetRule(week + 1); return ['Xuất chiến', `${head('Vô địch tuần này')}${top}<p>Cúp đã mang về. Kỳ sau đấu theo luật <b>${next.name}</b>: ${next.desc}</p>`] }
      const foes = g.meetEnemies(s), w = g.meetReward(s, won), side = { ...s, team: g.meetTeam(s) }, block = g.meetBlock(rule, g.seated(side).flatMap(d => d ?? []))
      return ['Xuất chiến', `${head(`Vòng ${won + 1}/${g.MEET_ROUNDS}: ${g.RIVALS[won]}`)}${top}${foesBox(foes)}
        <p>${foesPower(foes)} · Thưởng ${cost(w)} ${icon('pill')}${num(w.pill)} và ${num(w.exp)} tu vi mỗi người${w.rarity === null ? '' : `, ba nguyên liệu và một pháp bảo <b class="t${w.rarity}">${g.RARITIES[w.rarity].name}</b>`}</p>
        ${block ? `<p class="hot">${block}. Bấm Tự xếp đội để xếp đúng luật.</p>` : ''}<p class="muted">Đội này chỉ đấu Đại Hội, đội vượt ải vẫn giữ nguyên.</p>${lineup(side, 'fight|meet', foes)}`]
    },

    siege(s) {
      const x = s.siege
      if (!x) return ['Yêu Ma Công Sơn', `${banner('bg-may', corners('bg-may'))}<p>Trời quang mây tạnh, không thấy yêu ma nào. Trận vừa rồi ra sao thì xem trong nhật ký.</p><div class="foot">${button('open|log', 'Xem nhật ký')}${button('close', 'Về tông môn', 'main')}</div>`]
      const foes = g.siegeFoes(s, x), w = g.siegeReward(s), crew = g.seated({ ...s, team: g.siegeTeam(s) }).filter(d => d !== null), full = crew.length >= g.GUARDS
      const mine = g.squad({ ...s, team: g.siegeTeam(s) }).reduce((n, f) => n + (f ? g.power(f) : 0), 0), name = g.targetName(x.at)
      const free = s.disciples.filter(d => !g.isAway(s, d.id)).sort((a, b) => power(b) - power(a))
      const line = (d: Disciple) => {
        const on = crew.includes(d), good = foes.filter(e => g.advantage(d.element, e.element) > 0).length, bad = foes.filter(e => g.advantage(e.element, d.element) > 0).length
        return `<li class="row ${on ? 'active' : ''}">${portrait(d)}<span class="grow"><b>${d.name}</b> ${elementTag(d.element)}<small>${g.ROLES[d.role].name} · Lực chiến ${num(power(d))} · ${jobLabel(s, d)}</small>${good ? `<small class="good">Khắc ${good} địch</small>` : ''}${bad ? `<small class="hot">Bị ${bad} khắc</small>` : ''}</span>${button(`post|${d.id}`, on ? 'Cho về' : 'Cử đi', on ? 'on' : '', `aria-pressed="${on}" ${!on && full ? 'disabled' : ''}`)}</li>`
      }
      return ['Yêu Ma Công Sơn', `${banner('bg-may', `${crew.map(d => standing(d, 'angry')).join('')}${corners('bg-may')}`)}
        <div class="row between"><span class="grow">Mây đen đang kéo tới <b>${name}</b></span><b class="hot">Còn ${clock(x.left)}</b></div>
        <p>Cử người bay ra chặn. Hết giờ thì họ tự đánh, hoặc bạn bấm nghênh chiến để đánh ngay và xem trận.</p>
        ${foesBox(foes)}
        <p>${foesPower(foes)} · Thắng thưởng ${cost(w)} và ${num(w.exp)} tu vi mỗi người${s.stage >= g.INN_STAGE ? ', một nguyên liệu hiếm' : ''}</p>
        <p class="muted">Thua hoặc không có ai giữ thì ${name} ${x.at === 'smith' || x.at === 'market' ? 'phải đóng cửa' : `giảm ${percent(g.HURT)} sản lượng`} ${g.REPAIR / 60} phút để sửa. Người đi giữ vẫn được tính công việc đang làm.</p>
        <h3>Người giữ ${crew.length}/${g.GUARDS}${crew.length ? ` · Lực chiến ${num(mine)}` : ''}</h3><ul class="rows">${free.map(line).join('')}</ul>
        <div class="foot">${button('postBest', 'Tự chọn người', crew.length ? '' : 'main')}${button('fight|siege', 'Nghênh chiến', crew.length ? 'main' : '', crew.length ? '' : 'disabled')}</div>`]
    },
    held(s, arg, at) {
      const win = arg === 'win', w = g.siegeReward(s), name = g.targetName(at as Target), mats = fought?.mats ?? []
      return [win ? 'Giữ được rồi!' : 'Bị phá mất rồi', `${afterBattle(s, 'bg-may', win, fought?.crew)}${win ? `<p>${name} không sứt một viên ngói. Yêu ma rút lui, vừa bay vừa đổ lỗi cho nhau.</p><p class="prize">${cost(w)} <span>+${num(w.exp)} tu vi mỗi người</span> ${matList(mats)}</p>`
        : `<p>${name} bị phá, sửa mất ${g.REPAIR / 60} phút. Yêu ma đi rồi mới thấy chúng bỏ quên một chiếc dép.</p><p class="muted">Lần sau chọn người khắc hệ với địch, và nhớ có người hồi máu.</p>`}<div class="foot">${button('close', 'Về tông môn', 'main')}</div>`]
    },

    realm: s => ['Xuất chiến', `${tabs('realm')}<p>Phái tối đa ${g.PARTY} người đi tìm đồ. Người đi vắng không làm việc và không ra trận được.</p><div class="list">${g.SECRET_REALMS.map((p, i) => {
      const trip = s.trips.find(t => t.realm === i), locked = s.stage < p.stage
      const time = p.minutes < 60 ? `${p.minutes} phút` : p.minutes % 60 ? `${p.minutes} phút` : `${p.minutes / 60} giờ`
      const state = locked ? `<small>Vượt ải ${p.stage} để tìm ra lối vào.</small>`
        : !trip ? `<small>Đi ${time} · Hợp hệ ${elementTag(p.element)}</small>${button(`party|${i}`, 'Chọn người', 'main')}`
        : `<span class="faces">${members(s, trip.ids).map(portrait).join('')}</span>${trip.left > 0 ? `<b>Còn ${clock(trip.left)}</b>` : button(`open|return:${i}`, g.atDoors(trip) ? 'Dẫn đường' : 'Đón về', 'main')}`
      return `<section class="realm ${locked ? 'locked' : ''}"><img src="${artUrl(`bg-${p.place}`)}" alt=""><div><h3>${p.name}</h3><small>${p.desc}</small>${state}</div></section>`
    }).join('')}</div>`],

    party(s, arg) {
      const i = +arg, p = g.SECRET_REALMS[i], chosen = members(s, party)
      const free = s.disciples.filter(d => !g.isAway(s, d.id)).sort((x, y) => +s.team.includes(x.id) - +s.team.includes(y.id) || g.scouting(i, y) - g.scouting(i, x))
      return [p.name, `${banner(`bg-${p.place}`, chosen.map(d => standing(d, 'calm')).join('') + corners(`bg-${p.place}`))}
        <div class="row between"><span>Đã chọn <b>${chosen.length}/${g.PARTY}</b></span><span class="prize">${chosen.length ? loot(g.tripLoot(s, i, chosen)) : '<small class="muted">Chọn người để xem phần thưởng</small>'}</span></div><p class="muted">Đi hết đường được khoảng chừng ấy. Tới nơi có ba ngã rẽ, chọn lối nào thì được thêm nhiều hay ít.</p>
        <ul class="rows">${free.map(d => { const on = party.includes(d.id); return `<li class="row ${on ? 'active' : ''}">${portrait(d)}<span class="grow"><b>${d.name}</b> ${elementTag(d.element)}<small>${g.RARITIES[d.rarity].name} · ${s.team.includes(d.id) ? 'Trong đội hình' : jobLabel(s, d)}</small></span>${button(`choose|${d.id}`, on ? 'Bỏ chọn' : 'Chọn', on ? 'on' : '', `aria-pressed="${on}" ${!on && party.length >= g.PARTY ? 'disabled' : ''}`)}</li>` }).join('')}</ul>
        <p>${p.desc} Người phẩm cao và người hệ ${elementTag(p.element)} mang về nhiều hơn.</p>
        <div class="foot">${button('open|realm', 'Quay lại')}${button(`depart|${i}`, 'Lên đường', 'main')}</div>`]
    },

    return(s, arg) {
      const i = +arg, trip = s.trips.find(t => t.realm === i)
      if (!trip || trip.left > 0) return views.realm(s, '', '')
      const party = members(s, trip.ids), field = `bg-${g.SECRET_REALMS[i].place}`, note = trip.note ? `<p class="land">${trip.note}</p>` : ''
      const carry = `${loot(g.tripLoot(s, i, party, trip.share))} ${matList(trip.mats)}`
      if (g.atDoors(trip)) {
        const foes = trip.rooms[trip.step].includes('thu') ? g.doorFoes(s, trip) : [], extra = (d: g.DoorId) => loot(g.tripLoot(s, i, party, g.DOORS[d].share))
        const mine = g.squad({ ...s, team: g.tripTeam(s, trip) }).reduce((n, f) => n + (f ? g.power(f) : 0), 0)
        const door = (d: g.DoorId, k: number) => {
          const [art, text] = d === 'thu' ? [monsterName(foes[0]), `<span class="effects">Thắng thì thêm ${extra(d)}${s.stage >= g.INN_STAGE ? ' <span>1 nguyên liệu hiếm</span>' : ''}</span><small>Lực chiến đoàn <b>${num(mine)}</b>, yêu thú <b>${num(foes.reduce((n, e) => n + g.power(e), 0))}</b>. Thua thì phải về ngay, giữ những gì đã có.</small>`]
            : d === 'coquan' ? ['door-coquan', `<span class="effects">${percent(g.lockChance(party))} mở được, thêm ${extra(d)}</span><small>Càng nhiều vai khác nhau càng dễ mở. Hỏng thì không mất gì.</small>`]
            : d === 'suoi' ? ['door-suoi', `<span class="effects">${party.map(x => `<span>${x.name} +${num(g.springExp(i, x))} tu vi</span>`).join(' ')}</span><small>Không có thêm đồ.</small>`]
            : ['door-ruong', `<span class="effects">Chắc chắn thêm ${extra(d)}</span>`]
          return `<button type="button" class="verdict door" data-act="fight|door:${i}:${k}"><img src="${artUrl(art)}" alt=""><b>${g.DOORS[d].name}</b>${text}</button>`
        }
        return [`${g.SECRET_REALMS[i].name}: ngã rẽ ${trip.step + 1}/${trip.rooms.length}`, `${banner(field, party.map(d => standing(d, 'calm')).join('') + corners(field))}${note}<p>Trước mặt có hai lối. Tông Sư truyền âm chỉ lối nào?</p>
          ${trip.rooms[trip.step].map(door).join('')}<h3>Đang mang theo</h3><p class="prize">${carry}</p><p class="muted">Món đồ lạ nhặt dọc đường sẽ mở ra khi đi hết.</p>`]
      }
      const finder = g.find(s, trip.finder)!, item = trip.item, exp = g.keepExp(finder)
      return ['Đoàn đã về', `${banner(field, party.map(d => standing(d, 'happy')).join('') + corners(field))}${note}<p>${g.tripTale(s, trip)}</p>
        <h3>Cả đoàn mang về</h3><p class="prize">${carry}</p>
        <h3>${finder.name} nhặt được</h3><div class="row between fresh">${item ? `${relicFace(item)}<span class="grow">${relicName(item)}<small>${modText(g.gearMods(item))}</small></span>` : `<span class="grow prize">${icon('pill')}${num(g.pouch(s))} đan dược trong túi cũ</span>`}</div>
        <p>Tông Sư xử lý món này thế nào?</p>
        <div class="foot">${button(`welcome|${i}|`, exp ? `Cho giữ, +${num(exp)} tu vi` : 'Cho giữ lấy thảo')}${button(`welcome|${i}|1`, 'Tịch thu', 'main')}</div>`]
    },

    duel(s, arg) {
      const now = arg === '' ? undefined : s.duels[+arg], guest = now && decode(now.code)
      if (now && guest) {
        const foes = g.squad(guest), land = duelLand(now.code), form = g.FORMATIONS.find(f => f.id === guest.formation)
        const seat = (d: Disciple | null, i: number) => `<div class="seat">${d ? `${portrait(d)}<b>${d.name}</b><small>${g.ROLES[d.role].name} ${elementTag(d.element)}</small><small>${g.REALMS[d.level]}</small>` : '<span class="empty">Trống</span>'}<small class="muted">${i < 2 ? 'Tiền tuyến' : 'Hậu phương'}</small></div>`
        const line = foes.filter(f => f !== null)
        return [`Khiêu chiến ${guest.sect}`, `${banner(`bg-${land}`, corners(`bg-${land}`))}<div class="seats">${g.seated(guest).map(seat).join('')}</div><p>${foesPower(line)}${form ? ` · Bày ${form.name}` : ''}</p>${landBox(land)}
          <p class="muted">Đấu giao hữu, không có thưởng. Hết ${g.MAX_ROUNDS} hiệp chưa phân thắng bại thì bên giữ sân thắng.</p>${lineup(s, `fight|duel:${+arg}`, line)}`]
      }
      const full = s.team.some(id => g.find(s, id))
      return ['Xuất chiến', `${tabs('duel')}<p>Gửi mã đội hình cho bạn bè, hoặc dán mã của họ vào đây để đấu. Người giữ mã không cần đang chơi.</p>
        ${banner('bg-san', '<h3>Chiến thư của bạn</h3>')}<label class="field">Tên trên chiến thư<input type="text" maxlength="24" value="${s.sect}" data-field="sect" data-act="field|sect"></label>
        ${full ? `<label class="field">Mã đội hình hiện tại<textarea readonly rows="3" data-field="mine" data-act="field|mine">${encode(s)}</textarea></label><div class="row">${button('copy', 'Sao chép mã', 'main')}</div>` : '<p class="muted">Xếp ít nhất một người vào đội hình để có mã.</p>'}
        <h3>Nhận chiến thư</h3><label class="field">Mã của tông môn khác<textarea rows="3" placeholder="VUT1-..." spellcheck="false" data-field="code" data-act="field|code"></textarea></label><div class="row">${button('receive', 'Nhận chiến thư', 'main')}</div>
        <h3>Đối thủ ${s.duels.length}/${MAX_DUELS}</h3><ul class="rows">${s.duels.map((d, i) => { const x = decode(d.code); return x ? `<li class="row wrap rival"><span class="grow"><b>${x.sect}</b><small>Lực chiến ${num(g.squad(x).reduce((n, f) => n + (f ? g.power(f) : 0), 0))} · Thắng ${d.win}, thua ${d.loss}</small><span class="faces">${x.disciples.map(portrait).join('')}</span></span><span class="row">${button(`open|duel:${i}`, 'Vào sân', 'main')}${button(`forget|${i}`, armed === `forget|${i}` ? 'Chắc chắn?' : 'Bỏ', 'danger')}</span></li>` : '' }).join('') || '<li class="muted">Chưa nhận chiến thư nào.</li>'}</ul>`]
    },
    dueled(s, arg, i) {
      const duel = s.duels[+i], guest = duel && decode(duel.code)
      if (!guest) return views.duel(s, '', '')
      const win = arg === 'win'
      return [win ? 'Thắng khiêu chiến!' : 'Thua khiêu chiến', `${afterBattle(s, `bg-${duelLand(duel.code)}`, win)}<p>${win ? `Đã thắng ${guest.sect}. Nhớ khoe với chủ nhân của mã này.` : `${guest.sect} cao tay hơn một bậc. Đổi trận pháp hoặc người khắc hệ rồi thử lại.`}</p><p class="muted">Thắng ${duel.win}, thua ${duel.loss}.</p><div class="foot">${button('open|duel', 'Danh sách đối thủ')}${button(`open|duel:${+i}`, 'Đấu lại', 'main')}</div>`]
    },

    inn(s) {
      const lv = s.buildings.inn, top = s.orders.length >= g.innSlots(lv)
      if (s.stage < g.INN_STAGE) return ['Tiên Sạn', `${banner('bg-quan')}<p>Quán đã dựng, trà đã pha, nhưng đường lên núi còn yêu ma nên chưa có khách. Vượt ải ${g.INN_STAGE} thì mở quán.</p>`]
      const mats = (Object.keys(g.ELIXIRS) as ElixirId[]).map(id => `<span title="${g.ELIXIRS[id].mat}">${goods('mat', id)}<span class="sr">${g.ELIXIRS[id].mat} </span>${s.mats[id]}</span>`).join(' ')
      return ['Tiên Sạn', `${banner('bg-quan', s.orders.map(o => `<img class="who" src="${artUrl(`guest-${o.guest}`)}" alt="">`).join(''))}
        <div class="row between"><span>Khách <b>${s.orders.length}/${g.innSlots(lv)}</b></span><span class="prize">${mats}</span></div>
        <div class="list">${s.orders.map(o => {
          const who = g.guestInfo(o), block = g.orderBlock(s, o), item = o.want === 'artifact' ? g.orderItem(s, o) : undefined
          return `<section class="guest"><img src="${artUrl(`guest-${o.guest}`)}" alt=""><div><h3>${who.name}</h3><p class="muted">“${who.asks[o.want]}”</p><p>Cần: <b>${wantText(o)}</b></p><p class="effects">Trả: <b>${icon('stone')}${num(o.stone)}</b> ${matList(o.mats)}</p>${item ? `<small>Sẽ giao: ${relicName(item)}</small>` : ''}${block ? `<small class="hot">${block}</small>` : ''}</div><div class="row">${button(`deliver|${o.guest}`, 'Giao hàng', 'main')}${button(`decline|${o.guest}`, 'Từ chối')}</div></section>`
        }).join('') || '<p class="muted">Chưa có ai ghé.</p>'}</div>
        <p>Khách đặt hàng rồi ngồi đợi, không hối. Giao đúng món thì nhận linh thạch và nguyên liệu hiếm để luyện đan.</p>
        <p class="muted">${top ? 'Quán đã kín chỗ. Giao hàng hoặc từ chối thì khách khác mới vào.' : 'Khoảng 5 phút có một khách ghé.'}</p>
        <h3>Nâng cấp quán</h3><p class="muted">Mỗi cấp khách trả thêm 10%. Cấp 5 và cấp 9 thêm một chỗ ngồi.</p>${upgradeBox(s, 'inn')}
        <div class="foot">${button('open|building:alchemy', 'Xem đan phương')}${button('open|market', 'Ra Phường Thị')}</div>`]
    },

    market(s) {
      const m = s.market, title = 'Phường Thị'
      if (!m) return [title, `${banner('bg-cho')}<p>Sạp đã dựng nhưng chưa ai dám dọn hàng ra, vì dưới chân núi còn yêu ma. ${s.stage < g.MARKET_STAGE ? `Vượt ải ${g.MARKET_STAGE} thì chợ họp.` : 'Chợ sắp họp.'}</p><div class="foot">${button('close', 'Về tông môn', 'main')}</div>`]
      const trend = (heat: number) => { const p = Math.round((Math.exp(heat) - 1) * 100); return Math.abs(p) < 3 ? '<span class="muted">Giá thường</span>' : p > 0 ? `<span class="hot">Đắt hơn thường ${p}%</span>` : `<span class="good">Rẻ hơn thường ${-p}%</span>` }
      const rare = m.rare && g.ELIXIRS[m.rare]
      return [title, `${banner('bg-cho', `<img class="who" src="${artUrl('guest-thuong')}" alt="">`)}${wreck(s, 'market')}
        <div class="row between"><span>Đổi giá sau <b>${clock(m.next)}</b></span></div>
        <div class="list">${(Object.keys(g.WARES) as Ware[]).map(k => {
          const n = num(g.lotOf(s, k)), noBuy = stuck(g.buyBlock(s, k)), noSell = stuck(g.sellBlock(s, k))
          return `<section class="guest ware"><img src="${artUrl(`icon-${k}`)}" alt=""><div><h3>${g.WARES[k].name}</h3><p>${trend(m.heat[k])}</p><p class="muted">Đang có ${num(s[k])}</p>${[noBuy, noSell].map(x => x ? `<small class="hot">${x}</small>` : '').join('')}</div><div class="row">${button(`buy|${k}`, `Mua ${n} <span>${icon('stone')}${num(g.buyPrice(s, m, k))}</span>`, 'main', noBuy ? 'disabled' : '')}${button(`sell|${k}`, `Bán ${n} <span>${icon('stone')}${num(g.sellPrice(s, m, k))}</span>`, '', noSell ? 'disabled' : '')}</div></section>`
        }).join('')}
        <section class="guest ware">${rare ? `<img src="${artUrl(`mat-${m.rare}`)}" alt=""><div><h3>${rare.mat}</h3><p>Hàng hiếm, mỗi phiên một món. Để luyện ${rare.name}.</p><p class="muted">Đang có ${s.mats[m.rare!]}</p></div><div class="row">${button('buyRare', `Mua 1 <span>${icon('stone')}${num(g.rarePrice(s))}</span>`, 'main')}</div>` : `<img class="unknown" src="${artUrl('mat-the')}" alt=""><div><h3>Hàng hiếm</h3><p class="muted">Đã bán. Phiên sau có món khác.</p></div>`}</section></div>
        <p>Mua nhiều thì giá lên, bán nhiều thì giá xuống. Mỗi phiên giá đổi một lần, canh lúc rẻ mà mua, lúc đắt mà bán.</p>
        <p class="muted">Chợ thu thuế 10% cả chiều mua lẫn chiều bán, nên mua rồi bán lại ngay thì lỗ.</p>
        <div class="foot">${button('open|inn', 'Về Tiên Sạn')}${button('open|building:alchemy', 'Xem đan phương')}</div>`]
    },

    case(s) {
      const c = s.cases[0]
      if (!c) return ['Phán xử', `${banner('bg-dien')}<p>Trong phái đang yên ổn, không ai kiện ai. ${s.stage < g.CASE_STAGE ? `Vượt ải ${g.CASE_STAGE} thì mới có chuyện.` : 'Cứ khoảng 10 phút lại có một chuyện.'}</p><div class="foot">${button('close', 'Về tông môn', 'main')}</div>`]
      const info = g.caseInfo(c), a = g.find(s, c.a)!, b = g.find(s, c.b)!, k = g.bondKind(s, a, b), n = g.bondOf(s, a, b)
      const person = (d: Disciple) => `<div><b>${d.name}</b><small>${g.TRAITS[d.trait].name}${d.quirk ? `, ${g.QUIRKS[d.quirk].name.toLowerCase()}` : ''}</small>${d.mood ? `<small class="muted">${moodText(d)}</small>` : ''}</div>`
      const option = (o: Choice, i: number) => { const block = g.choiceBlock(s, o); return `<button type="button" class="verdict" data-act="judge|${c.id}:${c.a}:${c.b}|${i}"><b>${g.tell(o.label, a, b)}</b><span class="effects">${effectText(s, o.effect, a, b)}</span>${block ? `<small class="hot">${block}</small>` : ''}</button>` }
      return [info.title, `${banner('bg-dien', standing(a, 'angry') + standing(b, 'angry', 'flip'))}<div class="duo">${person(a)}<div>${k ? bondIcon(k) : `<img class="bond" src="${artUrl('bond-judge')}" alt="">`}<small>${k ? g.BONDS[k].name : 'Hảo cảm'} ${n ? signed(n) : 0}</small></div>${person(b)}</div>
        <p>${g.tell(info.text, a, b)}</p><h3>Tông Sư xử thế nào?</h3>${info.choices.map(option).join('')}${s.cases.length > 1 ? `<p class="muted">Còn ${s.cases.length - 1} chuyện nữa đang đợi. Chuyện không hết hạn.</p>` : '<p class="muted">Chưa muốn xử thì cứ để đó, chuyện không hết hạn.</p>'}${s.side ? '' : `${fameBar(s)}<p class="muted">Nghiêng đủ ${g.SIDE_NEED} nấc về một phía thì thành danh, giữ nguyên tới khi có người phi thăng.</p>`}`]
    },
    verdict(s) {
      if (!verdict) return views.case(s, '', '')
      return ['Đã phán xử', `${banner('bg-dien', verdict.faces.map((d, i) => standing(d, 'calm', i ? 'flip' : '')).join(''))}<p>${verdict.text}</p><div class="foot">${button('close', 'Về tông môn')}${s.cases.length ? button('open|case', 'Chuyện tiếp theo', 'main') : ''}</div>`]
    },

    path(s) {
      const due = g.dueEnding(s), done = s.stage >= g.CORE, n = s.ancestors.length
      const near = [...s.disciples].sort((a, b) => b.level - a.level || b.exp - a.exp).slice(0, 3)
      const side = (k: g.Side) => { const x = g.SIDES[k], guest = GUESTS.find(q => q.side === k)!; return `<li class="row ${s.side === k ? 'active' : ''}"><img class="bond" src="${artUrl(k === 'chinh' ? 'bond-good' : 'bond-evil')}" alt=""><span class="grow"><b>${x.name}</b>${s.side === k ? ' <b class="good">đã định</b>' : ''}<small>${x.desc}</small><small>Công pháp ${x.art.name}: ${modText(x.art.mods)}</small><small>${guest.name} ghé Tiên Sạn, trả giá cao hơn. Có đoạn kết riêng.</small></span></li>` }
      return ['Danh tiếng và phi thăng', `${fameBar(s)}<p>${s.side ? `Vô Ưu Tông đã nổi danh <b>${g.SIDES[s.side].name.toLowerCase()}</b>. Danh này giữ tới khi có người phi thăng.` : `Mỗi lần phán xử có thể nghiêng danh tiếng một nấc. Đủ ${g.SIDE_NEED} nấc thì định phe, không đổi lại được.`}</p>
        ${due !== null ? `<div class="row between fresh"><span class="grow"><b>Đoạn kết của tông môn đã mở.</b></span>${button(`story|${due}`, 'Xem đoạn kết', 'main')}</div>` : done && !s.side ? '<p class="muted">Đã vượt mười ải. Định phe xong sẽ mở đoạn kết riêng.</p>' : ''}
        <ul class="rows">${side('chinh')}${side('ma')}</ul>
        <h3>Phi thăng</h3><div class="row top"><img class="bond" src="${artUrl('bond-ascend')}" alt=""><p class="grow">Vượt đủ ${g.CORE} ải thì một đệ tử từ <b>${g.REALMS[g.ASCEND_LEVEL]}</b> có thể phi thăng thành tổ sư, để lại một ân huệ. Tông môn làm lại từ đầu, yêu ma mạnh hơn trước.</p></div>
        <ul class="rows">${near.map(d => { const block = g.ascendBlock(s, d); return `<li class="row">${portrait(d)}<span class="grow"><b>${d.name}</b><small>${g.REALMS[d.level]}</small>${block ? `<small class="muted">${block}</small>` : ''}</span>${button(`open|phithang:${d.id}`, 'Phi thăng', 'main', block ? 'disabled' : '')}</li>` }).join('')}</ul>
        ${n ? `<h3>Tổ sư các đời</h3><ul class="rows">${s.ancestors.map((a, i) => `<li class="row"><img class="face r${a.rarity}" style="background:${PALE[a.element]}" src="${artUrl(`${discipleName(a)}-face`)}" alt=""><span class="grow"><b>${a.name}</b><small>Đời thứ ${i + 1}. ${g.BOONS[a.boon].name}: ${g.BOONS[a.boon].desc}</small></span></li>`).join('')}</ul><p class="muted">Yêu ma đang mạnh hơn ván đầu ${percent(g.hardness(s) - 1)}.</p>` : ''}`]
    },
    phithang(s, arg) {
      const d = g.find(s, +arg)
      if (!d || g.ascendBlock(s, d)) return views.path(s, '', '')
      return [`${d.name} phi thăng`, `<div class="kiep" style="background-image:url(${artUrl('bg-phithang')})"><img src="${artUrl(`${discipleName(d)}-happy`)}" alt=""></div>
        <p><b class="hot">Tông môn sẽ làm lại từ đầu:</b> mất hết đệ tử, công trình, tài nguyên, pháp bảo, ải và tầng tháp. Còn lại chân dung tổ sư, các ân huệ và truyện đã xem.</p>
        <p>Yêu ma sẽ mạnh hơn ván đầu ${percent(g.hardness(s) - 1 + g.HARDER)}.</p><h3>${d.name} để lại ân huệ gì?</h3>
        ${(Object.keys(g.BOONS) as BoonId[]).map(id => { const act = `ascend|${d.id}|${id}`; return `<button type="button" class="verdict door" data-act="${act}"><img src="${artUrl(`boon-${id}`)}" alt=""><b class="${armed === act ? 'hot' : ''}">${armed === act ? 'Bấm lần nữa để phi thăng và làm lại từ đầu' : g.BOONS[id].name}</b><span>${g.BOONS[id].desc}</span></button>` }).join('')}
        <p class="muted">Ân huệ giữ mãi và cộng dồn qua các đời.</p><div class="foot">${button('open|path', 'Để sau')}</div>`]
    },

    daily(s) {
      const done = g.dailyDone(s).length, due = g.dailyDue(s)
      const gift = (id: DailyId | 'chest') => { const w = g.dailyGift(s, id); return `<span class="effects">${loot(w)}${w.mats ? ` <span>${w.mats} nguyên liệu hiếm</span>` : ''}</span>` }
      const claim = (id: DailyId | 'chest', wait: string) => (s.daily.got.includes(id) ? '<b class="good">Đã nhận</b>' : due.includes(id) ? button(`daily|${id}`, 'Nhận', 'main') : wait)
      return ['Việc hôm nay', `${featTabs('daily', s)}<div class="row between ${due.includes('chest') ? 'fresh' : ''}"><img class="bond" src="${artUrl('deco-ruong')}" alt=""><span class="grow"><b>Rương thưởng: xong ${Math.min(done, g.DAILY_NEED)}/${g.DAILY_NEED} việc</b>${gift('chest')}</span>${claim('chest', '')}</div>
        <p class="muted">Chọn ${g.DAILY_NEED} việc bất kỳ là đủ mở rương. Nửa đêm danh sách làm lại từ đầu, thưởng chưa nhận sẽ mất.</p>
        <ul class="rows">${g.DAILIES.map(x => `<li class="row"><img class="bond" src="${artUrl(`daily-${x.id}`)}" alt=""><span class="grow"><b>${x.name}</b> <small class="inline">${Math.min(s.daily.done[x.id] ?? 0, x.need)}/${x.need}</small><small>${x.desc}</small>${gift(x.id)}</span>${claim(x.id, s.stage < x.stage ? `<small class="muted">Vượt ải ${x.stage} để mở</small>` : button(`open|${x.panel}`, 'Đi làm', '', `aria-label="Đi làm: ${x.name}"`))}</li>`).join('')}</ul>`]
    },
    feats(s) {
      const due = g.featsDue(s), all = g.FEATS.reduce((n, f) => n + f.steps.length, 0), got = Object.values(s.feats).reduce((n, x) => n + x, 0)
      // Cái nhận được lên đầu, cái đã xong hết xuống cuối
      const rank = (f: (typeof g.FEATS)[number]) => (due.includes(f) ? 0 : g.featStep(s, f) === null ? 2 : 1)
      return ['Bia Công Đức', `${featTabs('feats', s)}<p class="muted">Đã khắc ${got}/${all} dòng. Công đức ghi trên đá nên phi thăng rồi vẫn còn.</p>
        <ul class="rows">${[...g.FEATS].sort((a, b) => rank(a) - rank(b)).map(f => {
          const need = g.featStep(s, f), tier = s.feats[f.id] ?? 0, have = f.have(s)
          return `<li class="row"><img class="bond" src="${artUrl(`feat-${f.id}`)}" alt=""><span class="grow"><b>${f.name}</b>${f.steps.length > 1 ? ` <small class="inline">bậc ${tier}/${f.steps.length}</small>` : ''}<small>${f.desc}</small>${need === null ? '' : `${need > 1 ? `<small>${num(Math.min(have, need))}/${num(need)}</small>` : ''}<span class="effects">${loot(g.featGift(s, f.id))}</span>`}</span>${need === null ? '<b class="good">Đã khắc đủ</b>' : due.includes(f) ? button(`feat|${f.id}`, 'Nhận', 'main') : ''}</li>`
        }).join('')}</ul>`]
    },
    sound: () => ['Cài đặt', `<h3>Âm thanh</h3>${([['music', 'Nhạc nền'], ['sfx', 'Tiếng động'], ['place', 'Thác nước, lò lửa']] as const).map(([k, label]) => `<label class="volume"><span>${label}</span><input type="range" min="0" max="1" step="0.05" value="${prefs[k]}" data-volume="${k}" data-act="volume|${k}"></label>`).join('')}
      <div class="row">${button('mute', prefs.mute ? 'Bật tiếng' : 'Tắt tiếng', 'main')}</div>
      <h3>Sao lưu</h3><p class="muted">Tông môn nằm trong trình duyệt này. Xóa dữ liệu trình duyệt là mất, nên thỉnh thoảng cất một bản.</p>
      ${incoming ? `<div class="row between"><span class="grow"><b>${incoming.sect}</b><small>${incoming.disciples.length} đệ tử, qua ${incoming.stage} ải, tháp tầng ${incoming.tower}</small></span>${button('restore', 'Thay tông môn hiện tại', 'danger')}</div>`
        : `<div class="row wrap">${button('backup', 'Tải bản sao lưu về máy')}<label class="btn">Nạp bản sao lưu<input type="file" accept=".json,application/json" data-field="backup"></label></div>`}
      ${stored.ready ? `<h3>Chơi khi mất mạng</h3>${stored.have < stored.total ? `<p class="muted">Đã có ${stored.have}/${stored.total} tranh trong máy. Tải nốt thì không có mạng vẫn chơi được, cả bộ khoảng 45 MB.</p><div class="row">${button('store', stored.busy ? 'Đang tải…' : 'Tải sẵn cả game')}</div>` : '<p>Đã tải đủ, không có mạng vẫn chơi được.</p>'}` : ''}`],
    log: s => ['Nhật ký phái', `${s.cases.length ? `<div class="row between"><span>${s.cases.length} chuyện chờ phán xử</span>${button('open|case', 'Phán xử', 'main')}</div>` : ''}${s.seen.length ? `<h3>Xem lại truyện</h3><div class="row wrap">${[...s.seen].sort((a, b) => a - b).map(i => button(`story|${i}`, CHAPTERS[i].title)).join('')}</div><h3>Chuyện trong phái</h3>` : ''}<ol class="log">${s.log.map(e => `<li><time>${new Date(e.t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</time>${e.text}</li>`).join('')}</ol>
      <div class="foot">${button('reset', armed === 'reset' ? 'Bấm lần nữa để xóa hết và chơi lại' : 'Chơi lại từ đầu', 'danger')}</div>`],

    met(s, arg, i) {
      if (arg !== 'win') return views.result({ ...s, team: g.meetTeam(s) }, 'meet', i)
      const last = +i === g.MEET_ROUNDS - 1, w = g.meetReward(s, +i)
      return [last ? 'Vô địch!' : 'Thắng vòng này!', `${afterBattle(s, 'bg-daihoi', true, g.meetTeam(s))}<p>${last ? `Vô địch Đại Hội lần thứ ${s.meet.cups}. Cúp to quá, không lọt cửa Đại Điện.` : `Đã thắng ${g.RIVALS[+i]}.`}</p><p class="prize">${cost(w)} ${icon('pill')}${num(w.pill)} <span>+${num(w.exp)} tu vi mỗi người</span></p>${w.rarity === null ? '' : `<p>Nhận ba nguyên liệu và một pháp bảo <b class="t${w.rarity}">${g.RARITIES[w.rarity].name}</b>, đã cất vào bảo khố.</p>`}<div class="foot">${button('close', 'Về tông môn')}${button('open|meet', last ? 'Xem bảng đấu' : 'Vòng tiếp', 'main')}</div>`]
    },

    climb(s, arg, i) {
      const w = g.towerReward(+i)
      if (arg !== 'win') return views.result(s, 'tower', i)
      return ['Lên tầng!', `${afterBattle(s, towerField(+i), true)}<p>Đã vượt tầng ${+i + 1} Tháp Trấn Yêu.</p><p class="prize">${cost(w)} ${icon('pill')}${num(w.pill)} <span>+${num(w.exp)} tu vi mỗi người</span></p>${w.rarity === null ? '' : `<p>Nhận một pháp bảo <b class="t${w.rarity}">${g.RARITIES[w.rarity].name}</b>, đã cất vào bảo khố.</p>`}<div class="foot">${button('close', 'Về tông môn')}${button('open|tower', 'Lên tầng tiếp', 'main')}</div>`]
    },

    result(s, arg, i) {
      const win = arg === 'win', w = g.stageReward(+i), f = arg === 'tower' || arg === 'meet' ? null : fought, half = g.starReward(+i), gained = f?.gained ?? 0, x = fought?.result
      // Còn người đứng mà vẫn thua thì chỉ có thể vì hết hiệp.
      const late = x && !x.win && x.fallen < x.size
      const fresh = [2, 4].filter(b => gained & b).length, mask = s.stars[+i] ?? 0
      const starBox = `<ul class="goals">${g.STARS.map((x, k) => `<li class="${mask >> k & 1 ? 'got' : ''}"><i class="star"></i>${x}${gained >> k & 1 ? ' <small class="good">mới đạt</small>' : ''}</li>`).join('')}</ul>${fresh ? `<p class="prize">Thưởng sao ${cost({ stone: half.stone * fresh, ore: half.ore * fresh })}</p>` : ''}${f?.gift === undefined ? '' : `<p>Đủ mốc sao, nhận một pháp bảo <b class="t${f.gift}">${g.RARITIES[f.gift].name}</b>, đã cất vào bảo khố.</p>`}`
      return [win ? 'Đại thắng!' : 'Tạm lui', afterBattle(s, arg === 'tower' ? towerField(+i) : arg === 'meet' ? 'bg-daihoi' : battlefield(+i), win) + (win
        ? `<p>Đã vượt ải ${+i + 1}: ${g.STAGES[+i].name}.</p>${starBox}${f?.first === false ? '' : `<p class="prize">${cost(w)} <span>+${num(w.exp)} tu vi mỗi người</span></p><p>Nhận ${spoils(+i)}</p>${+i + 1 === g.STAGES.length ? '<p>Long Vương ở lại ăn cơm, bếp phải kê thêm một cái chum. Vụ quả trứng khép lại, trong chuồng cũng hết trứng rồi.</p>' : +i + 1 === g.PART2 ? '<p>Tiểu Hoa đã về chuồng, béo hơn trước. Vụ án khép lại, lần này là thật.</p>' : +i >= g.CORE ? '' : +i + 1 === g.CORE ? '<p>Ma Tôn cúi đầu nhận lỗi vụ mất gà. Vô Ưu Tông từ nay vang danh thiên hạ!</p><p class="muted">Tháp Trấn Yêu vẫn còn tầng, nghe nói có người sắp phi thăng, còn chuồng gà thì lại vắng thêm một con.</p>' : `<p>Đại Điện giờ có thể lên cấp ${+i + 2}.</p>`}`}<div class="foot">${button('close', 'Về tông môn', 'main')}${mask === 7 ? '' : button(`open|battle:${+i}`, 'Đánh lại lấy sao')}${+i + 1 >= g.CORE ? button('open|path', 'Danh tiếng, phi thăng') : ''}</div>`
        : `${late ? `<p class="land">Hết ${g.MAX_ROUNDS} hiệp mà địch vẫn còn đứng nên tính là thua. Đội trụ được nhưng thiếu sát thương: thêm Kiếm Tu hoặc Pháp Tu, và hạ Y Tu địch trước.</p>` : ''}<p>Không mất gì ngoài chút thể diện. Vài cách để mạnh hơn:</p><ul class="tips"><li>Dùng đan dược và đột phá cảnh giới.</li><li>Ba người mang cùng bộ pháp bảo thì cả đội mạnh thêm.</li><li>Luyện pháp bảo và truyền công pháp hợp hệ.</li><li>Xếp người có ngũ hành khắc chế địch.</li><li>Đọc địa thế của ải, có đội hợp chỗ này mà không hợp chỗ kia.</li><li>Đọc chiêu của địch: Thể Tu chặn nhảy hàng, Y Tu giải độc, Pháp Tu phá giáp đá.</li><li>Đổi trận pháp cho hợp đội.</li><li>Nâng Dẫn Tiên Đài để mời được người phẩm chất cao hơn.</li></ul><div class="foot">${button('open|disciples', 'Xem đệ tử')}${button(`open|${arg === 'tower' ? 'tower' : `battle:${+i}`}`, 'Xếp lại đội', 'main')}</div>`)]
    },

    lack(s) {
      const h = helpFor(s, wish)
      if (!h) return ['Cách làm', `<p>Việc này không còn làm được nữa.</p><div class="foot">${button('forgo', 'Quay lại', 'main')}</div>`]
      const full = (n: number) => n.toLocaleString('vi-VN'), wait = (sec: number) => sec < 60 ? 'chưa tới 1 phút' : sec < 5400 ? `khoảng ${Math.ceil(sec / 60)} phút` : `khoảng ${Math.ceil(sec / 3600)} giờ`
      const needs = h.needs.map(n => {
        const ok = n.have >= n.need
        return `<li class="row need">${n.pic ? `<img class="bond" src="${artUrl(n.pic)}" alt="">` : ''}<span class="grow"><b>${n.name}</b> <span class="${ok ? 'good' : 'hot'}">${full(n.have)}/${full(n.need)}</span><span class="bar"><i style="width:${Math.min(100, n.have / n.need * 100).toFixed(1)}%"></i></span><small>${ok ? 'Đã đủ' : `Thiếu <b class="hot">${full(n.need - n.have)}</b>. ${n.wait === null ? n.how.length && n.need > 1 ? 'Hiện không tự tăng, làm theo các bước dưới.' : 'Làm theo các bước dưới.' : `Cứ để vậy thì ${wait(n.wait)} nữa là đủ.`}`}</small></span></li>`
      }).join('')
      return [h.ok ? 'Đã đủ rồi!' : 'Cách làm', `<div class="row between ${h.ok ? 'fresh' : ''}"><span class="grow"><small>Bạn đang muốn</small><b>${h.title}</b></span></div>
        ${needs ? `<h3>${h.ok ? 'Đủ cả' : 'Cần có'}</h3><ul class="rows">${needs}</ul>` : ''}
        ${h.ok ? '<p>Quay lại bấm lần nữa là xong.</p>' : `<ol class="steps">${h.steps.map(x => `<li><h3>${x.name}</h3>${x.ways.length > 1 ? '<p class="muted">Chọn một trong các cách:</p>' : ''}<ul class="rows">${x.ways.map(w => `<li class="row"><span class="grow">${w.text}</span>${button(`open|${w.go}`, w.label, 'main')}</li>`).join('')}</ul></li>`).join('')}<li><h3>Quay lại bấm lần nữa là xong</h3></li></ol><p class="muted">Đi đâu cũng được, dòng “Đang gom cho” ở đầu bảng sẽ đưa bạn về đây.</p>`}
        <div class="foot">${button('forgo', 'Thôi, để sau')}${button(`open|${from}`, h.ok ? 'Quay lại làm tiếp' : 'Quay lại', h.ok ? 'main' : '')}</div>`]
    },

    offline() {
      const o = offline!, h = Math.floor(o.seconds / 3600), m = Math.floor((o.seconds % 3600) / 60)
      const part = (n: IconName, label: string, v: number) => Math.floor(v) > 0 ? `<li>${icon(n)} ${label} <b>+${num(v)}</b></li>` : ''
      return ['Tông Sư đã về', `<p>Trong ${h ? `${h} giờ ` : ''}${m} phút bạn vắng mặt:</p><ul class="gain">${part('stone', 'Linh thạch', o.stone)}${part('ore', 'Khoáng thạch', o.ore)}${part('herb', 'Linh thảo', o.herb)}${part('pill', 'Đan dược', o.pill)}</ul>${o.events.length ? `<h3>Chuyện trong phái</h3><ol class="log">${o.events.map(e => `<li>${e.text}</li>`).join('')}</ol>` : ''}<div class="foot">${button('close', 'Tiếp tục', 'main')}</div>`]
    },
  }

  /** Vẽ lại phần tử nếu nội dung đổi, giữ nguyên tiêu điểm bàn phím. */
  function paint(el: HTMLElement, html: string) {
    const active = document.activeElement as HTMLElement | null
    const act = active && el.contains(active) ? active.dataset.act : undefined
    el.innerHTML = html
    if (act) [...el.querySelectorAll<HTMLElement>('[data-act]')].find(b => b.dataset.act === act)?.focus({ preventScroll: true })
  }
  function render() {
    // Không thay nút giữa lúc người chơi đang bấm, nếu không cú bấm sẽ mất.
    if (pointerDown) return
    const s = host.state(), h = hudHtml(s)
    // Đang độ kiếp thì chưa cập nhật, kẻo nhật ký phía sau lộ kết quả
    if (h !== lastHud && performance.now() >= hudHold) paint(hud, (lastHud = h))
    if (!route) return
    paintPanel(s)
    // Thanh tiền vẽ riêng: số nhảy mỗi giây mà cả bảng không phải vẽ lại
    const aim = route === 'lack' || !wish ? null : helpFor(s, wish), strip = purse(s) + (aim ? `<button type="button" class="aim ${aim.ok ? 'ok' : ''}" data-act="open|lack">${aim.ok ? 'Đã đủ để làm' : 'Đang gom cho'}: <b>${aim.title}</b></button>` : ''), box = panel.querySelector<HTMLElement>('.purse')!
    if (strip !== lastPurse || !box.firstChild) paint(box, (lastPurse = strip))
    for (const el of panel.querySelectorAll<HTMLElement>('.body [data-act]')) el.classList.toggle('short', helpFor(s, el.dataset.act!)?.ok === false)
  }
  function paintPanel(s: State) {
    const [name, a = '', b = ''] = route.split(':'), [title, body] = views[name](s, a, b)
    const html = `<div class="head"><h2 id="panel-title">${title}</h2><button type="button" class="x" data-act="close" aria-label="Đóng">×</button></div><div class="purse"></div><div class="body">${body}</div>`
    if (html === lastPanel) return
    const top = panel.querySelector('.body')?.scrollTop ?? 0, along = panel.querySelector('.trail')?.scrollLeft ?? 0
    paint(panel, (lastPanel = html))
    const code = panel.querySelector<HTMLTextAreaElement>('[data-field="code"]')
    if (code) code.value = draft
    panel.querySelector('.body')!.scrollTop = top
    const trail = panel.querySelector('.trail')
    if (trail) trail.scrollLeft = along
  }
  function open(r: string) {
    route = r
    overlay(/^(market|inn)\b/.test(r) ? 'market' : /^(kiep|dokiep)\b/.test(r) ? 'kiep' : undefined)
    armed = lastPanel = ''
    // Phaser gọi mở bảng ngay trong pointerup, lúc cờ đang bấm chưa kịp hạ.
    pointerDown = false
    panel.innerHTML = ''
    panel.className = /^(result|climb|met|dueled|held|return|offline|verdict|dokiep)/.test(r) ? 'center' : ''
    // Bảng giữa màn hình nằm đúng chỗ thông báo cũ
    if (panel.className) hush()
    render()
    if (!panel.open) panel.showModal()
    panel.querySelector('.stop.on')?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }
  const close = () => { if (panel.open) panel.close() }
  panel.addEventListener('close', () => { if (panel.open) return; route = lastPanel = armed = ''; overlay() })

  function run(act: string) {
    const s = host.state(), [name, a, b] = act.split('|'), had = stock(s), d = g.find(s, +a)
    const attempt = (r: g.Result, ok = '', sound: Sound = 'tap', pic = '', note = '') => {
      play(r ? 'no' : sound)
      if (r) { say(r); return }
      if (act === wish) wish = ''
      if (ok) say(ok, pic, (note && `<small>${note}</small>`) + ledger(had, stock(s)))
      host.changed()
    }
    if (['dismiss', 'reset', 'melt', 'free', 'transfer', 'ascend', 'forget', 'dao'].includes(name) && armed !== act) { armed = act; render(); return }
    armed = ''
    // Còn thiếu gì thì chỉ đường đi kiếm, thay vì chỉ báo là không được
    if (helpFor(s, act)?.ok === false) { play('no'); hush(); wish = act; from = route; open('lack'); return }
    if (['open', 'close', 'auto', 'slot', 'seat', 'party', 'choose', 'antidote', 'manual', 'overview'].includes(name)) play('tap')
    switch (name) {
      case 'open': open(a); return
      case 'close': close(); return
      case 'forgo': wish = ''; if (from) open(from); else close(); return
      case 'upgrade': attempt(g.upgrade(s, a as BuildingId), `${g.BUILDINGS[a as BuildingId].name} đã lên cấp ${s.buildings[a as BuildingId]}`, 'build', bigPic(buildingName(a as BuildingId, buildingTier(s.buildings[a as BuildingId]))), a === 'hall' ? `Đủ chỗ cho ${g.capacity(s)} đệ tử, công trình khác được lên tới cấp ${s.buildings.hall}.` : g.isJob(a as BuildingId) ? `Sản lượng: ${output(s, a as Job)}.` : ''); break
      case 'assign': attempt(g.assign(s, +a, (b || null) as Job | null), d && `${d.name} ${b ? `vào làm ở ${g.BUILDINGS[b as Job].name}` : 'nghỉ việc, về tu luyện'}`, 'tap', d && portrait(d), b && `Sản lượng: ${output(s, b as Job)}.`); break
      case 'pill': attempt(g.usePills(s, +a, +b), d && `${d.name} đã dùng đan dược`, 'pill', d && portrait(d), d && (g.canBreak(d) ? 'Tu vi đã đầy, có thể đột phá.' : `Tu vi ${num(d.exp)}/${num(g.expNeed(d.level))}.`)); break
      case 'break': {
        const kiep = !!d && g.isKiep(d), [kind, id] = (b ?? '').split(':')
        const aid: Aid = kind === 'guard' ? { guard: +id } : kind === 'relic' ? { relic: +id } : kind === 'elixir' ? { elixir: true } : null
        // Pháp bảo hy sinh sẽ biến mất, nên lấy hình trước khi sét đánh
        const helper = d ? helperArt(s, d, aid) : '', r = g.breakthrough(s, +a, Math.random, aid)
        if (!kiep || r.error) { attempt(r.error, d && `${d.name} đột phá thành ${g.REALMS[d.level]}`, 'rise', d && haloed(d), d && `Lực chiến giờ là ${num(power(d))}.`); break }
        if (act === wish) wish = ''
        host.changed()
        hudHold = performance.now() + REVEAL
        strike = { success: r.success, scene: kiepScene(d, helper, r.success), level: d.level }
        for (const at of BOLTS) setTimeout(() => play('boom'), at)
        setTimeout(() => { play(r.success ? 'rise' : 'fail'); render() }, REVEAL)
        open(`dokiep:${a}`)
        return
      }
      case 'transfer': { const e = g.transfer(s, +a, +b); attempt(e, 'Truyền công xong, tóc bạc thêm vài sợi', 'rise'); if (!e) { open(`disciple:${b}`); return } break }
      case 'dao': attempt(g.chooseDao(s, +a, b as g.DaoId), d && `${d.name} theo ${g.DAOS[b as g.DaoId].name}`, 'rise', d && haloed(d), g.DAOS[b as g.DaoId].desc); break
      case 'invite': attempt(g.invite(s), 'Ba người có tiên duyên đã tới', 'invite', bigPic('icon-recruit'), 'Xem kỹ rồi chọn một người để thu nhận.'); break
      case 'accept': { const x = s.candidates.find(c => c.id === +a); attempt(g.accept(s, +a), `${x?.name} đã vào tông môn`, 'invite', x && portrait(x), `Thêm một miệng ăn, à nhầm, một nhân tài. Chỗ ở ${s.disciples.length}/${g.capacity(s)}.`); break }
      case 'dismiss': attempt(g.dismiss(s, +a), d && `${d.name} đã xuống núi`); open('disciples'); return
      case 'forge': { const f = a ? g.forgeWeapon(s, a as WeaponKind) : g.forge(s); if (f.item) lastForged = f.item.id; attempt(f.error, f.item && `${a ? 'Rèn' : 'Luyện'} được ${g.gearName(f.item)}`, 'forge', f.item && relicFace(f.item), f.item && `${g.RARITIES[f.item.rarity].name} · ${modText(g.gearMods(f.item))}<br>Đã cất vào bảo khố, giờ trao cho đệ tử dùng.`); break }
      case 'enhance': { const e = g.enhance(s, +a), x = g.allGear(s).find(y => y.item.id === +a)?.item; attempt(e, x && `${g.gearName(x)} đã lên +${x.plus}`, 'forge', x && relicFace(x), x && modText(g.gearMods(x))); break }
      case 'melt': attempt(g.melt(s, +a), 'Đã nung chảy', 'melt', bigPic('icon-ore')); break
      case 'equip': attempt(g.equip(s, +a, b ? +b : null), d && (d.artifact ? `${d.name} đã đeo ${g.gearName(d.artifact)}` : `${d.name} đã tháo pháp bảo`), 'reflect', d?.artifact ? relicFace(d.artifact) : '', d && `${d.artifact ? '' : 'Món đó đã về bảo khố. '}Lực chiến giờ là ${num(power(d))}.`); if (b) { open(`disciple:${a}`); return } break
      case 'arm': attempt(g.arm(s, +a, b ? +b : null), d && (d.weapon ? `${d.name} đã cầm ${g.gearName(d.weapon)}` : `${d.name} đã cất vũ khí`), 'reflect', d?.weapon ? relicFace(d.weapon) : '', d && `${d.weapon ? '' : 'Món đó đã về bảo khố. '}Lực chiến giờ là ${num(power(d))}.`); if (b) { open(`disciple:${a}`); return } break
      case 'summon': { const f = g.summon(s); if (f.item) lastSummoned = f.item.id; attempt(f.error, f.item && `${g.SPIRITS[f.item.kind].name} đã theo về`, 'invite', f.item && spiritFace(f.item), f.item && `${g.RARITIES[f.item.rarity].name} · ${spiritText(f.item)}<br>Đang ở Ngự Sủng Đài, giờ giao cho đệ tử.`); break }
      case 'feed': { const e = g.feed(s, +a), x = g.allSpirits(s).find(y => y.item.id === +a)?.item; attempt(e, x && `${g.SPIRITS[x.kind].name} lên cấp ${x.level}`, 'pill', x && spiritFace(x), x && `Ăn no, vẫy đuôi. ${spiritText(x)}`); break }
      case 'free': attempt(g.free(s, +a), 'Đã phóng sinh', 'melt', bigPic('icon-herb'), 'Nó ngoái lại nhìn ba lần rồi đi.'); break
      case 'bestow': attempt(g.bestow(s, +a, b ? +b : null), d && (d.spirit ? `${g.SPIRITS[d.spirit.kind].name} đã theo ${d.name}` : 'Linh sủng đã về đài'), 'invite', d?.spirit ? spiritFace(d.spirit) : '', d && `Lực chiến của ${d.name} giờ là ${num(power(d))}.`); if (b) { open(`disciple:${a}`); return } break
      case 'practice': attempt(g.practice(s, +a, b as ArtId), d && `${d.name} đã học ${g.artInfo(b as ArtId).name}`, 'study', tome(b as ArtId), d && `Lực chiến giờ là ${num(power(d))}. Đang vận hành ${d.running.length}/${g.artSlots(d)} công pháp.`); break
      case 'deepen': attempt(g.deepen(s, +a, b as ArtId), d && `${g.artInfo(b as ArtId).name} lên tầng ${d.arts[b as ArtId]}`, 'study', tome(b as ArtId), d && modText(g.artMods(b as ArtId, d.arts[b as ArtId] ?? 1, d))); break
      case 'brew': attempt(g.brew(s, a as ElixirId), `Luyện được 1 ${g.ELIXIRS[a as ElixirId].name}`, 'pill', bigPic(`pill-${a}`), `Đang có ${s.elixirs[a as ElixirId]} viên.`); break
      case 'temper': attempt(g.temper(s, +a), d && `${d.name} luyện thể thành công`, 'pill', bigPic('pill-the'), d && `Da dày thêm một lớp, máu và thủ +3%. Đã uống ${d.body}/${g.MAX_BODY}.`); break
      case 'gamble': { const x = g.gamble(s, +a); attempt(x.error, x.text, 'pill', bigPic('pill-cuoc')); break }
      case 'overview': host.overview(); break
      case 'manual': s.manual = !!a; host.changed(); break
      case 'antidote': s.antidote = !s.antidote; host.changed(); break
      case 'deliver': attempt(g.deliver(s, a), 'Khách nhận hàng, trả tiền sòng phẳng', 'invite', bigPic('icon-stone')); break
      case 'feat': attempt(g.claimFeat(s, a as FeatId), 'Bia Công Đức khắc thêm một dòng', 'invite', bigPic(`feat-${a}`)); break
      case 'daily': attempt(g.claimDaily(s, a as DailyId | 'chest'), a === 'chest' ? 'Mở rương, cả phái được nghỉ sớm' : 'Đã nhận thưởng', 'invite', bigPic(a === 'chest' ? 'deco-ruong' : `daily-${a}`)); break
      case 'buy': attempt(g.buy(s, a as Ware), `Đã mua ${g.WARES[a as Ware].name.toLowerCase()}`, 'invite', bigPic(`icon-${a}`)); break
      case 'sell': attempt(g.sell(s, a as Ware), `Đã bán ${g.WARES[a as Ware].name.toLowerCase()}`, 'invite', bigPic('icon-stone')); break
      case 'buyRare': { const m = s.market?.rare; attempt(g.buyRare(s), m ? `Đã mua ${g.ELIXIRS[m].mat}` : '', 'invite', m ? bigPic(`mat-${m}`) : '', 'Chủ sạp gói ba lớp lá, dặn đừng hỏi nguồn gốc.'); break }
      case 'decline': attempt(g.decline(s, a), 'Khách đã ra về'); break
      case 'judge': {
        // Tìm theo người trong cuộc chứ không theo thứ tự, để bấm hai lần không xử nhầm chuyện sau.
        const i = s.cases.findIndex(c => `${c.id}:${c.a}:${c.b}` === a), c = s.cases[i]
        const faces = c ? [g.find(s, c.a)!, g.find(s, c.b)!] : [], done = g.judge(s, i, +b)
        attempt(done.error, '', 'page')
        if (!done.error) { wish = ''; verdict = { text: done.text, faces }; open('verdict'); return }
        break
      }
      case 'auto': if (route === 'meet') s.meet.team = null; else s.team = g.autoTeam(s, foesOf(s)); host.changed(); break
      case 'formation': attempt(g.setFormation(s, s.formation === a ? null : a as g.FormationId)); break
      case 'slot': {
        // Bấm lại ô đang chọn để cho người đó nghỉ
        if (slot === +a && roster(s)[slot] !== null) { roster(s)[slot] = null; host.changed() }
        slot = +a
        break
      }
      case 'seat': roster(s)[slot] = +a; slot = (slot + 1) % 5; host.changed(); break
      case 'fight': { const e = host.fight(a); if (e) { play('no'); say(e) } return }
      case 'party': party = []; open(`party:${a}`); return
      case 'post': attempt(g.post(s, +a)); break
      case 'postBest': attempt(g.postBest(s)); break
      case 'choose': party = party.includes(+a) ? party.filter(id => id !== +a) : [...party, +a]; break
      case 'depart': { const e = g.depart(s, +a, party); attempt(e, 'Đoàn đã lên đường', 'invite'); if (!e) { open('realm'); return } break }
      case 'welcome': { const e = g.welcome(s, +a, !!b); attempt(e, b ? 'Đã tịch thu, à nhầm, giữ hộ' : 'Người nhặt được mừng rơi nước mắt', b ? 'forge' : 'rise'); if (!e) { open('realm'); return } break }
      case 'ascend': { const e = g.ascendBlock(s, d); if (e || !d) { play('no'); say(e!); break } play('rise'); host.ascend(d, b as BoonId); return }
      case 'volume': case 'field': return
      case 'copy': {
        const box = panel.querySelector<HTMLTextAreaElement>('[data-field="mine"]')!
        // Trang mở qua http hoặc bị chặn quyền thì không chép hộ được
        navigator.clipboard?.writeText(box.value).then(() => say('Đã sao chép, gửi cho bạn bè đi'), () => { box.select(); say('Trình duyệt không cho chép hộ, hãy tự chép đoạn đang bôi đen') }) ?? (box.select(), say('Hãy tự chép đoạn đang bôi đen'))
        return
      }
      case 'receive': { const e = addDuel(s, draft); if (!e) draft = ''; attempt(e, 'Đã nhận chiến thư', 'page'); break }
      case 'forget': s.duels.splice(+a, 1); host.changed(); break
      case 'backup': {
        const link = document.createElement('a'), day = new Date(s.last).toLocaleDateString('sv-SE')
        link.href = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' }))
        link.download = `vo-uu-tong-${day}.json`
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 10000)
        say('Đã cất một bản sao lưu')
        return
      }
      case 'restore': if (incoming) { host.restore(incoming); incoming = null; wish = ''; say('Đã về lại tông môn cũ') } close(); break
      case 'store': void storeAll().then(() => say('Đã tải đủ, không có mạng vẫn chơi được'), () => say('Mạng đứt giữa chừng hoặc máy hết chỗ. Phần đã tải vẫn còn, bấm lại để tải tiếp')).then(render); break
      case 'mute': setPrefs({ mute: !prefs.mute }); break
      case 'story': host.story(+a); return
      case 'reset': wish = ''; host.reset(); close(); break
    }
    render()
  }
  panel.addEventListener('input', e => {
    const el = e.target as HTMLInputElement, key = el.dataset.volume as 'music' | 'sfx' | 'place' | undefined
    if (key) setPrefs({ [key]: +el.value, mute: false })
    if (el.dataset.field === 'code') draft = el.value
  })
  panel.addEventListener('change', e => {
    const el = e.target as HTMLInputElement
    if (el.dataset.volume === 'sfx') play('pill')
    if (el.dataset.field === 'backup') {
      void el.files?.[0]?.text().then(text => { incoming = g.parseBackup(text); if (!incoming) { play('no'); say('Tệp này không phải bản sao lưu của Vô Ưu Tông, hoặc đã hỏng') } render() })
      return
    }
    if (el.dataset.field !== 'sect') return
    const s = host.state(), name = cleanName(el.value)
    if (name) { s.sect = name; host.changed(); render() }
    else { el.value = s.sect; say('Tên chỉ gồm chữ, số và khoảng trắng') }
  })
  addEventListener('pointerdown', () => { pointerDown = true }, true)
  for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => { pointerDown = false }), true)
  document.addEventListener('click', e => {
    pointerDown = false
    if (e.target === panel) { close(); return }
    const act = (e.target as HTMLElement).closest?.<HTMLElement>('[data-act]')?.dataset.act
    if (act) run(act)
  })

  return { render, open, close, showOffline(r: TickReport) { offline = r; open('offline') }, showFought(r: string, f: g.Fought) { fought = f; open(r) } }
}
