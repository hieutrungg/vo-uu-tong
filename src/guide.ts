import * as g from './game.ts'
import type { BuildingId, ElixirId, Job, Result, State, Ware } from './game.ts'

/** Một việc vừa bấm còn thiếu gì, và đi đâu kiếm. Chỉ đọc luật trong game.ts, không đổi gì. */
export type Cash = 'stone' | 'ore' | 'herb' | 'pill'
type Price = Partial<Record<Cash, number>>
export interface Step { text: string; go: string; label: string }
/** wait: số giây tự có đủ nếu cứ để vậy; null là không tự tăng. */
export interface Need { pic: string; name: string; have: number; need: number; wait: number | null; how: Step[] }
export interface Help { title: string; ok: boolean; needs: Need[]; /** Từng bước theo thứ tự; trong mỗi bước chọn một cách */ steps: { name: string; ways: Step[] }[] }
interface Quote { title: string; price?: Price; needs?: Need[]; /** Cửa ải phải qua trước, có tiền cũng chưa được */ gates?: Step[] }

export const CASH: Record<Cash, string> = { stone: 'Linh thạch', ore: 'Khoáng thạch', herb: 'Linh thảo', pill: 'Đan dược' }
const JOB: Record<Cash, Job> = { stone: 'mine', ore: 'mine', herb: 'field', pill: 'alchemy' }
const keys = <K extends string>(o: Partial<Record<K, unknown>>) => Object.keys(o) as K[]
const vn = (n: number) => n.toLocaleString('vi-VN')

const clear = (s: State, stage: number): Step => ({ text: `Vượt ải ${stage}: ${g.STAGES[stage - 1].name}${stage > s.stage + 1 ? ` (đang ở ải ${s.stage + 1})` : ''}.`, go: 'battle', label: 'Đi đánh' })

/** Tăng thật mỗi giây, đã trừ phần linh thảo Luyện Đan Phòng dùng. */
function flow(s: State, k: Cash, miss = Infinity): number {
  const q = g.rates(s)
  if (k === 'herb') return Math.max(0, q.herb - q.pill * g.HERB_PER_PILL)
  return k === 'pill' && s.herb < miss * g.HERB_PER_PILL ? Math.min(q.pill, q.herb / g.HERB_PER_PILL) : q[k]
}

/** Các cách kiếm, cách có ngay đứng trước. */
function earn(s: State, k: Cash, act: string): Step[] {
  const job = JOB[k], b = g.BUILDINGS[job], busy = g.workers(s, job).length, room = g.slots(s.buildings[job]), q = g.rates(s), name = CASH[k].toLowerCase(), out: Step[] = []
  const verb = act.split('|')[0]
  if (g.dailyDue(s).some(id => g.dailyGift(s, id)[k])) out.push({ text: `Nhận thưởng việc hôm nay, có ${name} đang chờ sẵn.`, go: 'daily', label: 'Nhận thưởng' })
  const order = k === 'stone' && s.orders.find(o => !g.orderBlock(s, o))
  if (order) out.push({ text: `Giao hàng cho ${g.guestInfo(order).name}, nhận ${vn(order.stone)} linh thạch.`, go: 'inn', label: 'Giao hàng' })
  if (k === 'pill' && q.pill && s.herb < g.HERB_PER_PILL && q.herb / g.HERB_PER_PILL < q.pill) out.push({ text: `Lò đang đói linh thảo, ${g.HERB_PER_PILL} linh thảo mới ra 1 đan dược. Cử thêm người ra Linh Điền.`, go: 'building:field', label: 'Tới Linh Điền' })
  if (k === 'herb' && q.pill && !flow(s, 'herb')) out.push({ text: 'Luyện Đan Phòng đang dùng hết linh thảo làm ra. Cho bớt người ở đó nghỉ tay.', go: 'building:alchemy', label: 'Tới đan phòng' })
  if (busy < room) out.push({ text: `Giao đệ tử vào ${b.name}, đang có ${busy}/${room} người làm.`, go: `building:${job}`, label: 'Giao việc' })
  else if (act !== `upgrade|${job}` && !g.upgradeBlock(s, job)) out.push({ text: `Nâng ${b.name} lên cấp ${s.buildings[job] + 1} để làm nhanh hơn.`, go: `building:${job}`, label: 'Nâng cấp' })
  if ((k === 'stone' || k === 'ore') && s.stage < g.STAGES.length) out.push({ text: `Vượt ải ${s.stage + 1}: ${g.STAGES[s.stage].name}, thưởng ${vn(g.stageReward(s.stage)[k])} ${name}.`, go: 'battle', label: 'Đi đánh' })
  else if (k !== 'herb' && s.stage >= g.TOWER_STAGE) out.push({ text: `Leo Tháp Trấn Yêu tầng ${s.tower + 1}, thưởng ${vn(g.towerReward(s.tower)[k])} ${name}.`, go: 'tower', label: 'Leo tháp' })
  const m = s.broken.market ? null : s.market
  if (m && k === 'stone') {
    const ware = keys(g.WARES).find(w => !g.sellBlock(s, w))
    if (ware) out.push({ text: `Bán ${g.WARES[ware].name.toLowerCase()} ở Phường Thị, một lô được ${vn(g.sellPrice(s, m, ware))} linh thạch.`, go: 'market', label: 'Ra chợ' })
  } else if (m && k !== 'stone' && verb !== 'sell') out.push({ text: `Mua ${name} ở Phường Thị, một lô ${vn(g.buyPrice(s, m, k))} linh thạch.`, go: 'market', label: 'Ra chợ' })
  const chore = g.DAILIES.find(x => x.gift === k && s.stage >= x.stage && !s.daily.got.includes(x.id) && !g.dailyDue(s).includes(x.id))
  if (chore) out.push({ text: `Làm việc hôm nay “${chore.name}”, thưởng ${vn(g.dailyGift(s, chore.id)[k]!)} ${name}.`, go: 'daily', label: 'Xem việc' })
  const realm = g.SECRET_REALMS.find((x, i) => x.loot[k] && s.stage >= x.stage && !s.trips.some(t => t.realm === i))
  if (realm) out.push({ text: `Cử một đoàn đi ${realm.name}, mang ${name} về.`, go: 'realm', label: 'Cử đoàn' })
  return out.slice(0, 4)
}

const cashNeed = (s: State, k: Cash, need: number, act: string): Need => {
  const miss = Math.max(0, need - s[k]), v = flow(s, k, miss)
  return { pic: `icon-${k}`, name: CASH[k], have: Math.floor(s[k]), need, wait: v > 0 ? miss / v : null, how: earn(s, k, act) }
}
const elixirNeed = (s: State, id: ElixirId): Need => ({ pic: `pill-${id}`, name: g.ELIXIRS[id].name, have: s.elixirs[id], need: 1, wait: null, how: s.stage < g.ELIXIRS[id].stage ? [clear(s, g.ELIXIRS[id].stage)]
  : [{ text: `Luyện ${g.ELIXIRS[id].name} từ đan dược và 1 ${g.ELIXIRS[id].mat}.`, go: 'building:alchemy', label: 'Mở lò luyện' }] })
function matNeed(s: State, id: ElixirId): Need {
  const order = s.orders.find(o => o.mats.includes(id)), how: Step[] = []
  if (s.market?.rare === id && !s.broken.market) how.push({ text: `Phường Thị phiên này đang bán, giá ${vn(g.rarePrice(s))} linh thạch.`, go: 'market', label: 'Ra chợ' })
  how.push({ text: order ? `Giao hàng cho ${g.guestInfo(order).name}, khách trả món này.` : 'Giao hàng cho khách Tiên Sạn, khách hay trả bằng nguyên liệu hiếm.', go: 'inn', label: 'Tới quán' })
  how.push({ text: 'Cử đoàn đi bí cảnh, dọc đường có thể nhặt được.', go: 'realm', label: 'Cử đoàn' })
  return { pic: `mat-${id}`, name: g.ELIXIRS[id].mat, have: s.mats[id], need: 1, wait: null, how }
}

function quote(s: State, act: string): Quote | null {
  const [name, a = '', b = ''] = act.split('|'), d = g.find(s, +a)
  const gear = (id: number) => g.allGear(s).find(x => x.item.id === id)?.item
  switch (name) {
    case 'upgrade': {
      const id = a as BuildingId, lv = s.buildings[id]
      if (lv >= g.MAX_BUILDING) return null
      const gates = !g.upgradeBlock(s, id) ? [] : id === 'inn' && s.stage < g.INN_STAGE ? [clear(s, g.INN_STAGE)] : id === 'hall' ? [clear(s, lv)]
        : [{ text: `Nâng Đại Điện lên cấp ${lv + 1}. Không công trình nào được cao cấp hơn Đại Điện.`, go: 'building:hall', label: 'Tới Đại Điện' }]
      return { title: `Nâng ${g.BUILDINGS[id].name} lên cấp ${lv + 1}`, price: g.buildCost(id, lv), gates }
    }
    case 'assign': {
      const job = b as Job, full = d && job && d.job !== job && !g.isAway(s, d.id) && g.workers(s, job).length >= g.slots(s.buildings[job])
      return d && job ? { title: `${d.name} vào ${g.BUILDINGS[job].name}`, gates: full ? [
        { text: `Nâng ${g.BUILDINGS[job].name} để có thêm chỗ làm, đang kín ${g.slots(s.buildings[job])} người.`, go: `building:${job}`, label: 'Nâng cấp' },
        { text: 'Hoặc cho một người đang làm ở đó nghỉ, rồi giao lại.', go: `building:${job}`, label: 'Chọn người' }] : [] } : null
    }
    case 'pill': return d && { title: `${d.name} dùng đan dược`, price: { pill: 1 } } || null
    case 'break': {
      if (!d || d.level >= g.MAX_LEVEL) return null
      const need = g.expNeed(d.level), v = g.learnRate(s, d), how: Step[] = [{ text: `Uống đan dược, mỗi viên +${g.PILL_EXP} tu vi. Đang có ${vn(Math.floor(s.pill))} viên.`, go: `disciple:${a}`, label: 'Dùng đan' }]
      if (d.job) how.push({ text: `Cho ${d.name} nghỉ việc để tu luyện, tu vi tăng nhanh gấp 5.`, go: `disciple:${a}`, label: 'Đổi việc' })
      if (s.stage < g.STAGES.length) how.push({ text: `Vượt ải ${s.stage + 1}, mỗi người trong đội được ${vn(g.stageReward(s.stage).exp)} tu vi.`, go: 'battle', label: 'Đi đánh' })
      const exp: Need = { pic: '', name: 'Tu vi', have: Math.floor(d.exp), need, wait: v > 0 ? Math.max(0, need - d.exp) / v : null, how }
      return { title: `${d.name} đột phá lên ${g.REALMS[d.level + 1]}`, price: { stone: g.breakCost(d.level) }, needs: [exp, ...(b.startsWith('elixir') ? [elixirNeed(s, 'kiep')] : [])] }
    }
    case 'invite': return { title: 'Mời tiên duyên', price: { stone: g.RECRUIT_COST } }
    case 'accept': return { title: 'Thu nhận đệ tử mới', gates: s.disciples.length < g.capacity(s) ? [] : [
      { text: `Nâng Đại Điện, mỗi cấp thêm 2 chỗ ở. Đang kín ${g.capacity(s)} chỗ.`, go: 'building:hall', label: 'Tới Đại Điện' },
      { text: 'Hoặc cho một đệ tử xuống núi, nút ở cuối trang của người đó.', go: 'disciples', label: 'Chọn người' }] }
    case 'forge': return { title: a ? `Rèn ${g.WEAPONS[a as g.WeaponKind].name.toLowerCase()}` : 'Luyện pháp bảo', price: g.forgeCost(s), gates: g.stored(s) < g.VAULT_SIZE ? [] : [{ text: `Bảo khố kín ${g.VAULT_SIZE} chỗ. Nung bớt món chưa ai dùng, còn thu lại được khoáng thạch.`, go: 'smith', label: 'Chọn món nung' }] }
    case 'enhance': { const x = gear(+a); return x && x.plus < g.MAX_PLUS ? { title: `Cường hóa ${g.gearName(x)} lên +${x.plus + 1}`, price: { ore: g.enhanceCost(x) } } : null }
    case 'summon': return { title: 'Triệu hồi linh sủng', price: g.summonCost(s), gates: s.spirits.length < g.PEN_SIZE ? [] : [{ text: `Đài kín ${g.PEN_SIZE} chỗ. Giao bớt linh sủng cho đệ tử hoặc phóng sinh.`, go: 'spirit', label: 'Chọn linh sủng' }] }
    case 'feed': { const x = g.allSpirits(s).find(x => x.item.id === +a)?.item; return x && x.level < g.MAX_SPIRIT ? { title: `Cho ${g.SPIRITS[x.kind].name} ăn để lên cấp ${x.level + 1}`, price: { herb: g.feedCost(x) } } : null }
    case 'deepen': { const id = b as g.ArtId, tier = d?.arts[id] ?? 1; return d?.running.includes(id) && tier < g.MAX_ART ? { title: `${g.artInfo(id).name} lên tầng ${tier + 1}`, price: { pill: g.artCost(tier) } } : null }
    case 'brew': { const id = a as ElixirId, e = g.ELIXIRS[id]; return { title: `Luyện ${e.name}`, price: { pill: g.brewCost(s, id) }, needs: [matNeed(s, id)], gates: s.stage < e.stage ? [clear(s, e.stage)] : [] } }
    case 'temper': return d && d.body < g.MAX_BODY ? { title: `${d.name} luyện thể`, needs: [elixirNeed(s, 'the')] } : null
    case 'gamble': return d ? { title: `${d.name} uống Đổ Mệnh Đan`, needs: [elixirNeed(s, 'cuoc')] } : null
    case 'antidote': return { title: 'Mang Giải Độc Đan ra trận', needs: s.antidote ? [] : [elixirNeed(s, 'doc')] }
    case 'buy': return s.market && { title: `Mua ${g.WARES[a as Ware].name.toLowerCase()}`, price: { stone: g.buyPrice(s, s.market, a as Ware) } }
    case 'sell': return s.market && { title: `Bán ${g.WARES[a as Ware].name.toLowerCase()}`, price: { [a]: g.lotOf(s, a as Ware) } }
    case 'buyRare': return s.market?.rare ? { title: `Mua ${g.ELIXIRS[s.market.rare].mat}`, price: { stone: g.rarePrice(s) } } : null
    case 'deliver': {
      const o = s.orders.find(x => x.guest === a)
      if (!o) return null
      const title = `Giao hàng cho ${g.guestInfo(o).name}`
      if (o.want === 'herb' || o.want === 'pill') return { title, price: { [o.want]: o.n } }
      if (o.want !== 'artifact') return { title, needs: [elixirNeed(s, o.want)] }
      return { title, needs: [{ pic: `art-${o.kind}`, name: `${g.ARTIFACTS[o.kind!].name}, ${g.RARITIES[o.n].name} trở lên`, have: g.orderItem(s, o) ? 1 : 0, need: 1, wait: null, how: [
        { text: 'Luyện pháp bảo, ra ngẫu nhiên nên có thể phải thử vài lần.', go: 'smith', label: 'Tới lò luyện' },
        { text: 'Nếu đã có mà đệ tử đang đeo thì vào trang người đó tháo ra.', go: 'disciples', label: 'Xem đệ tử' }] }] }
    }
    case 'judge': {
      const c = s.cases.find(c => `${c.id}:${c.a}:${c.b}` === a), choice = c && g.caseInfo(c).choices[+b]
      if (!choice) return null
      const x = g.stakes(s, choice.effect)
      return { title: 'Xử theo cách này', price: Object.fromEntries(keys(x).filter(k => x[k] < 0).map(k => [k, -x[k]])) }
    }
  }
  return null
}

/** null là việc này không có gì để kiếm thêm (hoặc không còn làm được nữa). */
export function helpFor(s: State, act: string): Help | null {
  const q = quote(s, act)
  if (!q) return null
  const price = q.price ?? {}, needs = [...(q.needs ?? []), ...keys(price).map(k => cashNeed(s, k, price[k]!, act))], gates = q.gates ?? []
  const short = needs.filter(n => n.have < n.need)
  const steps = [...(gates.length ? [{ name: 'Việc phải làm trước', ways: gates }] : []), ...short.map(n => ({ name: `Kiếm thêm ${/^(mat|pill|art)-/.test(n.pic) ? n.name : `${vn(n.need - n.have)} ${n.name.toLowerCase()}`}`, ways: n.how }))]
  return { title: q.title, ok: !gates.length && !short.length, needs, steps }
}
/** Lý do bị chặn mà không kiếm thêm được gì, ví dụ chợ hết phiên. */
export const stuck = (block: Result) => block && !Object.values(g.LACK).includes(block) ? block : null
