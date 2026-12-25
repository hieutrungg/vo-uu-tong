import { ELEMENT_COLOR, artifactSvg, buildingSvg, buildingTier, dataUri, iconSvg, monsterSvg, portraitSvg } from './art.ts'
import type { IconName } from './art.ts'
import * as g from './game.ts'
import { CHAPTERS } from './story.ts'
import type { ArtId, Artifact, BuildingId, Disciple, Element, Job, State, TickReport } from './game.ts'

interface Host { state(): State; changed(): void; reset(): void; story(chapter: number): void; fight(): g.Result }
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!

const num = (n: number) => n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',')}Tr` : n >= 1e4 ? `${(n / 1e3).toFixed(1).replace('.', ',')}K` : Math.floor(n).toLocaleString('vi-VN')
const rate = (n: number) => n.toFixed(1).replace('.', ',')
const cache = new Map<string, string>()
const image = (key: string, svg: () => string) => { if (!cache.has(key)) cache.set(key, dataUri(svg())); return cache.get(key)! }
const icon = (n: IconName) => `<img class="icon" src="${image(n, () => iconSvg(n))}" alt="">`
const portrait = (d: Disciple) => `<img class="face r${d.rarity}" src="${image(`p${JSON.stringify([d.look, d.role, d.element])}`, () => portraitSvg(d))}" alt="">`
const elementTag = (e: Element) => `<span class="tag" style="--c:${ELEMENT_COLOR[e]}">${g.ELEMENTS[e].name}</span>`
const cost = (c: { stone: number; ore?: number }) => `${icon('stone')}${num(c.stone)}${c.ore ? ` ${icon('ore')}${num(c.ore)}` : ''}`
const button = (act: string, label: string, cls = '', extra = '') => `<button type="button" class="btn ${cls}" data-act="${act}" ${extra}>${label}</button>`
const percent = (v: number) => `${(v * 100).toFixed(1).replace('.0', '').replace('.', ',')}%`
const modText = (m: Partial<g.Mods>) => (Object.entries(m) as [keyof g.Mods, number][]).map(([k, v]) => g.MODS[k](percent(v))).join(' · ')
const relicFace = (a: Artifact) => `<img class="face relic r${a.rarity}" src="${image(`a${a.kind}`, () => artifactSvg(a.kind))}" alt="">`
const relicName = (a: Artifact) => `<b>${g.ARTIFACTS[a.kind].name}${a.plus ? ` +${a.plus}` : ''}</b> <small class="t${a.rarity} inline">${g.RARITIES[a.rarity].name}</small>`
const power = (d: Disciple) => g.power(g.combatStats(d))
const expBar = (d: Disciple) => {
  const need = g.expNeed(d.level), p = d.level >= g.MAX_LEVEL ? 100 : (d.exp / need) * 100
  return `<span class="bar" role="img" aria-label="Tu vi ${Math.floor(p)}%"><i style="width:${p.toFixed(1)}%"></i></span>`
}

export function createUi(host: Host) {
  const hud = $('#hud'), panel = $<HTMLDialogElement>('#panel'), toastBox = $('#toast')
  let route = '', slot = 0, armed = '', lastForged = 0, pointerDown = false, lastHud = '', lastPanel = '', offline: TickReport | null = null, toastTimer = 0

  const say = (text: string) => {
    toastBox.textContent = text
    // Mở lại để nổi trên dialog
    if (toastBox.matches(':popover-open')) toastBox.hidePopover()
    toastBox.showPopover()
    clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => toastBox.hidePopover(), 2800)
  }

  // ---------- Khung chính ----------
  function hudHtml(s: State) {
    const q = g.rates(s), goal = g.nextGoal(s), ready = s.disciples.filter(g.canBreak).length
    const res = (n: IconName, label: string, v: number, r: number) => `<li title="${label}">${icon(n)}<span class="sr">${label}</span><b>${num(v)}</b><small>+${rate(r)}/s</small></li>`
    const nav = (r: g.Panel, n: IconName, label: string, badge = 0) => `<button type="button" data-act="open|${r}">${icon(n)}<span>${label}</span>${badge ? `<em>${badge}<span class="sr"> sẵn sàng đột phá</span></em>` : ''}</button>`
    return `<header><h1>Vô Ưu Tông <small>cấp ${s.buildings.hall}</small></h1>
      <ul class="res">${res('stone', 'Linh thạch', s.stone, q.stone)}${res('ore', 'Khoáng thạch', s.ore, q.ore)}${res('herb', 'Linh thảo', s.herb, q.herb)}${res('pill', 'Đan dược', s.pill, s.herb >= 1 || q.herb > 0 ? q.pill : 0)}</ul></header>
      <button type="button" class="goal" data-act="open|${goal.panel}"><small>Việc nên làm</small>${goal.text}</button>
      <button type="button" class="feed" data-act="open|log"><span class="sr">Mở nhật ký phái. </span>${s.log.slice(0, 2).map(e => `<span>${e.text}</span>`).join('')}</button>
      <nav aria-label="Menu chính">${nav('build', 'build', 'Xây dựng')}${nav('disciples', 'disciples', 'Đệ tử', ready)}${nav('recruit', 'recruit', 'Chiêu mộ')}${nav('vault', 'vault', 'Bảo khố')}${nav('battle', 'battle', 'Xuất chiến')}${nav('log', 'log', 'Nhật ký')}</nav>`
  }

  // ---------- Các bảng ----------
  const upgradeBox = (s: State, id: BuildingId) => {
    const block = g.upgradeBlock(s, id), lv = s.buildings[id]
    return `<div class="row between"><span>Cấp ${lv}${block ? '' : ` → ${lv + 1}`}</span>${block ? `<span class="muted">${block}</span>` : button(`upgrade|${id}`, `Nâng cấp ${cost(g.buildCost(id, lv))}`, 'main')}</div>`
  }
  const output = (s: State, job: Job) => {
    const q = g.rates(s)
    return job === 'mine' ? `${rate(q.stone)} linh thạch và ${rate(q.ore)} khoáng thạch mỗi giây` : job === 'field' ? `${rate(q.herb)} linh thảo mỗi giây` : `tối đa ${q.pill.toFixed(2).replace('.', ',')} đan dược mỗi giây`
  }
  const jobLabel = (d: Disciple) => (d.job ? g.JOB_NAMES[d.job] : 'Đang tu luyện')

  const views: Record<string, (s: State, arg: string, arg2: string) => [title: string, body: string]> = {
    build: s => ['Xây dựng', `<div class="list">${(Object.keys(g.BUILDINGS) as BuildingId[]).map(id =>
      `<button type="button" class="card wide" data-act="open|${id === 'recruit' ? 'recruit' : `building:${id}`}"><img class="house" src="${image(`b${id}${buildingTier(s.buildings[id])}`, () => buildingSvg(id, buildingTier(s.buildings[id])))}" alt=""><span><b>${g.BUILDINGS[id].name} · cấp ${s.buildings[id]}</b><small>${g.BUILDINGS[id].desc}</small>${g.isJob(id) ? `<small>${g.workers(s, id).length}/${g.slots(s.buildings[id])} người làm</small>` : ''}</span></button>`).join('')}</div>`],

    building(s, arg) {
      const id = arg as BuildingId, b = g.BUILDINGS[id]
      let body = `<p>${b.desc}</p>${upgradeBox(s, id)}`
      if (g.isJob(id)) {
        const ws = g.workers(s, id), full = ws.length >= g.slots(s.buildings[id])
        const rest = s.disciples.filter(d => d.job !== id).sort((a, c) => c.work[id] - a.work[id])
        const line = (d: Disciple, inside: boolean) => `<li class="row">${portrait(d)}<span class="grow"><b>${d.name}</b><small>${g.JOB_NAMES[id]} ${d.work[id]} · ${g.TRAITS[d.trait].name}${inside ? '' : ` · ${jobLabel(d)}`}</small></span>${inside ? button(`assign|${d.id}|`, 'Cho nghỉ') : button(`assign|${d.id}|${id}`, 'Giao việc', '', full ? 'disabled' : '')}</li>`
        body += `<h3>Đang làm ${ws.length}/${g.slots(s.buildings[id])}</h3><p class="muted">Sản lượng: ${output(s, id)}.</p><ul class="rows">${ws.map(d => line(d, true)).join('') || '<li class="muted">Chưa có ai làm ở đây.</li>'}</ul>`
        if (rest.length) body += `<h3>Có thể giao việc</h3>${full ? '<p class="muted">Đã đủ người. Nâng cấp để có thêm chỗ.</p>' : ''}<ul class="rows">${rest.map(d => line(d, false)).join('')}</ul>`
      } else body += `<p>Chỗ ở: ${s.disciples.length}/${g.capacity(s)} đệ tử.</p><p class="muted">Mỗi cấp thêm 2 chỗ ở và mở thêm một cấp cho mọi công trình.</p>`
      return [b.name, body]
    },

    disciples: s => [`Đệ tử ${s.disciples.length}/${g.capacity(s)}`, `<div class="grid">${[...s.disciples].sort((a, b) => power(b) - power(a)).map(d =>
      `<button type="button" class="card" data-act="open|disciple:${d.id}">${portrait(d)}<b>${d.name}</b><small>${g.ROLES[d.role].name} ${elementTag(d.element)}</small><small>${g.REALMS[d.level]}</small>${expBar(d)}<small>${g.canBreak(d) ? '<strong class="hot">Có thể đột phá</strong>' : jobLabel(d)}</small></button>`).join('')}</div>`],

    disciple(s, arg) {
      const d = g.find(s, +arg)
      if (!d) return views.disciples(s, '', '')
      const c = g.combatStats(d), t = g.TRAITS[d.trait], top = d.level >= g.MAX_LEVEL
      const jobs = ([null, 'mine', 'field', 'alchemy'] as (Job | null)[]).map(j => button(`assign|${d.id}|${j ?? ''}`, j ? `${g.JOB_NAMES[j]} ${d.work[j]}` : 'Tu luyện', d.job === j ? 'on' : '', `aria-pressed="${d.job === j}"`)).join('')
      return [d.name, `<div class="row top">${portrait(d).replace('face', 'face big')}<div class="grow"><p><strong class="t${d.rarity}">${g.RARITIES[d.rarity].name}</strong> · ${g.ROLES[d.role].name} ${elementTag(d.element)}</p><p class="muted">${g.ROLES[d.role].desc}</p><p><b>${t.name}:</b> ${t.desc}</p></div></div>
        <dl class="stats"><div><dt>Lực chiến</dt><dd>${num(power(d))}</dd></div><div><dt>Máu</dt><dd>${num(c.hp)}</dd></div><div><dt>Công</dt><dd>${num(c.atk)}</dd></div><div><dt>Thủ</dt><dd>${num(c.def)}</dd></div><div><dt>Tốc</dt><dd>${Math.round(c.spd)}</dd></div></dl>
        <h3>${g.REALMS[d.level]}</h3>${expBar(d)}<p class="muted">${top ? 'Đã tới đỉnh cảnh giới.' : `Tu vi ${num(d.exp)}/${num(g.expNeed(d.level))}, +${rate(g.learnRate(d))}/s. Mỗi đan dược +${g.PILL_EXP}.`}</p>
        ${top ? '' : `<div class="row wrap">${button(`pill|${d.id}|1`, `${icon('pill')}Dùng 1`)}${button(`pill|${d.id}|10`, `${icon('pill')}Dùng 10`)}${button(`break|${d.id}`, `Đột phá ${Math.round(g.breakChance(d) * 100)}% ${cost({ stone: g.breakCost(d.level) })}`, 'main', g.canBreak(d) ? '' : 'disabled')}</div>`}
        <h3>Pháp bảo và công pháp</h3><ul class="rows">
          <li class="row">${d.artifact ? `${relicFace(d.artifact)}<span class="grow">${relicName(d.artifact)}<small>${modText(g.artifactMods(d.artifact))}</small></span>` : '<span class="grow muted">Chưa có pháp bảo.</span>'}${button(`open|equip:${d.id}`, d.artifact ? 'Đổi' : 'Trao')}</li>
          <li class="row">${d.art ? `<span class="grow"><b>${g.artInfo(d.art).name}</b> ${elementTag(g.artInfo(d.art).element)}<small>Tầng ${d.arts[d.art]}/${g.MAX_ART} · ${modText(g.artMods(d.art, d.arts[d.art] ?? 1, d))}</small></span>` : '<span class="grow muted">Chưa học công pháp.</span>'}${button(`open|arts:${d.id}`, d.art ? 'Đổi, luyện' : 'Truyền')}</li></ul>
        <h3>Công việc</h3><div class="row wrap">${jobs}</div>
        <div class="foot">${button('open|disciples', 'Về danh sách')}${button(`dismiss|${d.id}`, armed === `dismiss|${d.id}` ? 'Bấm lần nữa để xác nhận' : 'Cho xuống núi', 'danger')}</div>`]
    },

    recruit(s) {
      const odds = g.rarityOdds(s.buildings.recruit)
      const cards = s.candidates.map(d => `<div class="card">${portrait(d)}<b>${d.name}</b><small class="t${d.rarity}">${g.RARITIES[d.rarity].name}</small><small>${g.ROLES[d.role].name} ${elementTag(d.element)}</small><small>Lực chiến ${num(power(d))}</small><small>Khoáng ${d.work.mine} · Trồng ${d.work.field} · Đan ${d.work.alchemy}</small><small title="${g.TRAITS[d.trait].desc}"><b>${g.TRAITS[d.trait].name}</b><br>${g.TRAITS[d.trait].desc}</small>${button(`accept|${d.id}`, 'Thu nhận', 'main')}</div>`).join('')
      return ['Dẫn Tiên Đài', `<p>Mỗi lần mời có 3 người đến, bạn chọn 1. Chỗ ở: ${s.disciples.length}/${g.capacity(s)}.</p>
        ${cards ? `<div class="grid three">${cards}</div>` : ''}
        <div class="row">${button('invite', `${cards ? 'Mời nhóm khác' : 'Mời tiên duyên'} ${cost({ stone: g.RECRUIT_COST })}`, cards ? '' : 'main')}</div>
        <h3>Tỉ lệ phẩm chất</h3><p class="odds">${g.RARITIES.map((r, i) => `<span class="t${i}">${r.name} ${(odds[i] * 100).toFixed(1).replace('.', ',')}%</span>`).join('')}</p>${upgradeBox(s, 'recruit')}`]
    },

    equip(s, arg) {
      const d = g.find(s, +arg)
      if (!d) return views.disciples(s, '', '')
      const items = [...s.artifacts].sort((a, b) => b.rarity - a.rarity || b.plus - a.plus)
      return [`Pháp bảo của ${d.name}`, `${d.artifact ? `<h3>Đang dùng</h3><div class="row">${relicFace(d.artifact)}<span class="grow">${relicName(d.artifact)}<small>${modText(g.artifactMods(d.artifact))}</small></span>${button(`equip|${d.id}|`, 'Tháo')}</div>` : ''}
        <h3>Trong bảo khố</h3><ul class="rows">${items.map(a => `<li class="row">${relicFace(a)}<span class="grow">${relicName(a)}<small>${modText(g.artifactMods(a))}</small></span>${button(`equip|${d.id}|${a.id}`, 'Trao', 'main')}</li>`).join('') || '<li class="muted">Chưa có món nào rảnh.</li>'}</ul>
        <div class="foot">${button(`open|disciple:${d.id}`, `Về ${d.name}`)}${button('open|vault', 'Luyện thêm')}</div>`]
    },

    arts(s, arg) {
      const d = g.find(s, +arg)
      if (!d) return views.disciples(s, '', '')
      const known = g.knownArts(s), next = g.ARTS[known.length]
      // Hợp hệ lên đầu
      const sorted = [...known].sort((a, b) => +(b.element === d.element) - +(a.element === d.element))
      return [`Công pháp của ${d.name}`, `<p>Mỗi người vận hành một công pháp. ${d.name} thuộc hệ ${elementTag(d.element)}; công pháp khác hệ chỉ phát huy một nửa. Đổi công pháp không mất tầng đã luyện.</p>
        <ul class="rows">${sorted.map(a => {
          const tier = d.arts[a.id] ?? 1, on = d.art === a.id
          return `<li class="row ${on ? 'active' : ''}"><span class="grow"><b>${a.name}</b> ${elementTag(a.element)}<small>Tầng ${tier}/${g.MAX_ART} · ${a.element === d.element ? 'Hợp hệ' : 'Khác hệ'}</small><small>${modText(g.artMods(a.id, tier, d))}</small>${on && tier < g.MAX_ART ? `<small>Tầng ${tier + 1}: ${modText(g.artMods(a.id, tier + 1, d))}</small>` : ''}</span>${!on ? button(`practice|${d.id}|${a.id}`, 'Học', 'main') : tier < g.MAX_ART ? button(`deepen|${d.id}`, `Lên tầng ${icon('pill')}${g.artCost(tier)}`, 'main') : '<b class="hot">Viên mãn</b>'}</li>`
        }).join('') || '<li class="muted">Tông môn chưa có công pháp nào.</li>'}</ul>
        ${next ? `<p class="muted">Vượt ải ${known.length + 1} để nhận ${next.name}.</p>` : ''}
        <div class="foot">${button(`open|disciple:${d.id}`, `Về ${d.name}`)}</div>`]
    },

    vault(s) {
      const odds = g.rarityOdds(s.buildings.hall)
      const list = g.allArtifacts(s).sort((a, b) => +!!b.owner - +!!a.owner || b.item.rarity - a.item.rarity || b.item.plus - a.item.plus)
      const forged = list.find(x => x.item.id === lastForged)?.item
      return ['Bảo khố', `<p>Luyện ra một pháp bảo ngẫu nhiên. Đại Điện càng cao, phẩm chất càng tốt và càng tốn nguyên liệu.</p>
        ${forged ? `<div class="row between fresh">${relicFace(forged)}<span class="grow">${relicName(forged)}<small>${modText(g.artifactMods(forged))}</small></span></div>` : ''}
        <div class="row">${button('forge', `Luyện khí ${cost(g.forgeCost(s))}`, 'main')}<span class="muted">Kho ${s.artifacts.length}/${g.VAULT_SIZE}</span></div>
        <p class="odds">${g.RARITIES.map((x, i) => `<span class="t${i}">${x.name} ${percent(odds[i])}</span>`).join('')}</p>
        <h3>Pháp bảo</h3><ul class="rows">${list.map(({ item: a, owner }) => `<li class="row wrap">${relicFace(a)}<span class="grow">${relicName(a)}<small>${modText(g.artifactMods(a))}</small><small>${owner ? `${owner.name} đang dùng` : 'Chưa ai dùng'}</small></span><span class="row">${a.plus < g.MAX_PLUS ? button(`enhance|${a.id}`, `+${a.plus + 1} ${icon('ore')}${num(g.enhanceCost(a))}`, '', `aria-label="Cường hóa ${g.ARTIFACTS[a.kind].name} lên +${a.plus + 1}, tốn ${g.enhanceCost(a)} khoáng thạch"`) : '<b class="hot">Tối đa</b>'}${owner ? '' : button(`melt|${a.id}`, armed === `melt|${a.id}` ? `Chắc chắn? Nhận ${icon('ore')}${num(g.meltValue(a))}` : 'Nung', 'danger')}</span></li>`).join('') || '<li class="muted">Chưa có pháp bảo nào.</li>'}</ul>
        <h3>Công pháp ${g.knownArts(s).length}/${g.ARTS.length}</h3><p class="muted">Truyền cho từng người trong trang đệ tử.</p><ul class="rows">${g.ARTS.map((a, i) => i < s.stage ? `<li><b>${a.name}</b> ${elementTag(a.element)}<br><small>${modText(a.mods)}</small></li>` : `<li class="muted">Bí kíp ẩn, nhận khi vượt ải ${i + 1}</li>`).join('')}</ul>`]
    },

    battle(s) {
      const done = s.stage >= g.STAGES.length, st = g.STAGES[s.stage]
      const seat = (i: number) => {
        const d = g.find(s, s.team[i])
        return `<button type="button" class="seat ${slot === i ? 'on' : ''}" aria-pressed="${slot === i}" data-act="slot|${i}">${d ? `${portrait(d)}<b>${d.name}</b><small>${g.ROLES[d.role].name} ${elementTag(d.element)}</small>` : '<span class="empty">Trống</span>'}<small class="muted">${i < 2 ? 'Tiền tuyến' : 'Hậu phương'}</small></button>`
      }
      const mine = s.team.reduce((n: number, id) => { const d = g.find(s, id); return n + (d ? power(d) : 0) }, 0)
      const foes = done ? [] : g.stageEnemies(s.stage), w = g.stageReward(s.stage)
      const bench = s.disciples.filter(d => !s.team.includes(d.id))
      return ['Xuất chiến', `${done ? '<p>Yêu ma quanh vùng đã dẹp yên cả mười ải. Đệ tử giờ chỉ đánh nhau giành đùi gà.</p>' : `<h3>Ải ${s.stage + 1}/${g.STAGES.length}: ${st.name}${st.boss ? ' (thủ lĩnh)' : ''}</h3><p class="muted">${st.story}</p>
        <div class="foes">${foes.map(e => `<div>${`<img src="${image(`m${e.kind}${e.element}${e.boss}`, () => monsterSvg(e))}" alt="">`}<small>${e.name}</small><small>${g.ROLES[e.role].name.replace(' Tu', '')} ${elementTag(e.element)}</small></div>`).join('')}</div>
        <p>Lực chiến địch <b>${num(foes.reduce((n, e) => n + g.power(e), 0))}</b> · Thưởng ${cost(w)} và ${num(w.exp)} tu vi mỗi người, bí kíp ${g.ARTS[s.stage].name}</p>`}
        <h3>Đội hình · ${num(mine)}</h3><p class="muted">Chọn một ô rồi chọn người. Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim.</p>
        <div class="seats">${[0, 1, 2, 3, 4].map(seat).join('')}</div>
        ${bench.length ? `<h3>Người dự bị</h3><div class="row wrap">${bench.map(d => `<button type="button" class="chip" data-act="seat|${d.id}">${portrait(d)}<span>${d.name}<small>${g.ROLES[d.role].name} ${elementTag(d.element)} ${num(power(d))}</small></span></button>`).join('')}</div>` : ''}
        <div class="foot">${button('auto', 'Tự xếp đội')}${done ? '' : button('fight', 'Khai chiến', 'main')}</div>`]
    },

    log: s => ['Nhật ký phái', `${s.seen.length ? `<h3>Xem lại truyện</h3><div class="row wrap">${[...s.seen].sort((a, b) => a - b).map(i => button(`story|${i}`, CHAPTERS[i].title)).join('')}</div><h3>Chuyện trong phái</h3>` : ''}<ol class="log">${s.log.map(e => `<li><time>${new Date(e.t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</time>${e.text}</li>`).join('')}</ol>
      <div class="foot">${button('reset', armed === 'reset' ? 'Bấm lần nữa để xóa hết và chơi lại' : 'Chơi lại từ đầu', 'danger')}</div>`],

    result(_s, arg, i) {
      const win = arg === 'win', w = g.stageReward(+i)
      return [win ? 'Đại thắng!' : 'Tạm lui', win
        ? `<p>Đã vượt ải ${+i + 1}: ${g.STAGES[+i].name}.</p><p class="prize">${cost(w)} <span>+${num(w.exp)} tu vi mỗi người</span></p><p>Nhận bí kíp <b>${g.ARTS[+i].name}</b> ${elementTag(g.ARTS[+i].element)}</p>${+i + 1 === g.STAGES.length ? '<p>Ma Tôn cúi đầu nhận lỗi vụ mất gà. Vô Ưu Tông từ nay vang danh thiên hạ!</p>' : `<p>Đại Điện giờ có thể lên cấp ${+i + 2}.</p>`}<div class="foot">${button('close', 'Về tông môn', 'main')}</div>`
        : `<p>Không mất gì ngoài chút thể diện. Vài cách để mạnh hơn:</p><ul class="tips"><li>Dùng đan dược và đột phá cảnh giới.</li><li>Luyện pháp bảo và truyền công pháp hợp hệ.</li><li>Xếp người có ngũ hành khắc chế địch.</li><li>Đặt Thể Tu ở tiền tuyến, mang theo một Y Tu.</li><li>Nâng Dẫn Tiên Đài để mời được người phẩm chất cao hơn.</li></ul><div class="foot">${button('open|disciples', 'Xem đệ tử')}${button('open|battle', 'Xếp lại đội', 'main')}</div>`]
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
    if (h !== lastHud) paint(hud, (lastHud = h))
    if (!route) return
    const [name, a = '', b = ''] = route.split(':'), [title, body] = views[name](s, a, b)
    const html = `<div class="head"><h2 id="panel-title">${title}</h2><button type="button" class="x" data-act="close" aria-label="Đóng">×</button></div><div class="body">${body}</div>`
    if (html === lastPanel) return
    const top = panel.querySelector('.body')?.scrollTop ?? 0
    paint(panel, (lastPanel = html))
    panel.querySelector('.body')!.scrollTop = top
  }
  function open(r: string) {
    route = r
    armed = lastPanel = ''
    panel.innerHTML = ''
    panel.className = r.startsWith('result') || r === 'offline' ? 'center' : ''
    render()
    if (!panel.open) panel.showModal()
  }
  const close = () => { if (panel.open) panel.close() }
  panel.addEventListener('close', () => { route = lastPanel = armed = '' })

  function run(act: string) {
    const s = host.state(), [name, a, b] = act.split('|')
    const attempt = (r: g.Result, ok = '') => { if (r) say(r); else { if (ok) say(ok); host.changed() } }
    if ((name === 'dismiss' || name === 'reset' || name === 'melt') && armed !== act) { armed = act; render(); return }
    armed = ''
    switch (name) {
      case 'open': open(a); return
      case 'close': close(); return
      case 'upgrade': attempt(g.upgrade(s, a as BuildingId), `${g.BUILDINGS[a as BuildingId].name} đã lên cấp`); break
      case 'assign': attempt(g.assign(s, +a, (b || null) as Job | null)); break
      case 'pill': attempt(g.usePills(s, +a, +b)); break
      case 'break': { const r = g.breakthrough(s, +a); attempt(r.error, r.success ? 'Đột phá thành công!' : 'Đột phá thất bại, mất nửa tu vi'); break }
      case 'invite': attempt(g.invite(s)); break
      case 'accept': attempt(g.accept(s, +a), 'Thêm một miệng ăn, à nhầm, một nhân tài'); break
      case 'dismiss': attempt(g.dismiss(s, +a)); open('disciples'); return
      case 'forge': { const f = g.forge(s); if (f.item) lastForged = f.item.id; attempt(f.error); break }
      case 'enhance': attempt(g.enhance(s, +a)); break
      case 'melt': attempt(g.melt(s, +a), 'Đã nung chảy, thu lại khoáng thạch'); break
      case 'equip': attempt(g.equip(s, +a, b ? +b : null)); if (b) { open(`disciple:${a}`); return } break
      case 'practice': attempt(g.practice(s, +a, b as ArtId)); break
      case 'deepen': attempt(g.deepen(s, +a), 'Công pháp tinh tiến một tầng'); break
      case 'auto': s.team = g.autoTeam(s); host.changed(); break
      case 'slot': {
        // Bấm lại ô đang chọn để cho người đó nghỉ
        if (slot === +a && s.team[slot] !== null) { s.team[slot] = null; host.changed() }
        slot = +a
        break
      }
      case 'seat': s.team[slot] = +a; slot = (slot + 1) % 5; host.changed(); break
      case 'fight': { const e = host.fight(); if (e) say(e); return }
      case 'story': host.story(+a); return
      case 'reset': host.reset(); close(); break
    }
    render()
  }
  addEventListener('pointerdown', () => { pointerDown = true }, true)
  for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => { pointerDown = false }), true)
  document.addEventListener('click', e => {
    pointerDown = false
    if (e.target === panel) { close(); return }
    const act = (e.target as HTMLElement).closest?.<HTMLElement>('[data-act]')?.dataset.act
    if (act) run(act)
  })

  return { render, open, close, showOffline(r: TickReport) { offline = r; open('offline') } }
}
