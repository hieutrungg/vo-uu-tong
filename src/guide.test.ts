import test from 'node:test'
import assert from 'node:assert/strict'
import * as g from './game.ts'
import { helpFor } from './guide.ts'

const rng = (seed: number): g.Rng => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }

/** Tông môn ngẫu nhiên: ải, cấp nhà và tài nguyên đủ kiểu, có đồ, có thú, có khách. */
function sect(seed: number): g.State {
  const r = rng(seed), s = g.newGame(0, r), n = (max: number) => Math.floor(r() * max)
  s.stage = n(13)
  for (const id of Object.keys(s.buildings) as g.BuildingId[]) s.buildings[id] = 1 + n(10)
  Object.assign(s, { stone: 1e6, ore: 1e6, herb: 1e6, pill: 1e6 })
  for (let i = 0; i < 3 + n(27); i++) { g.forge(s, r); g.forgeWeapon(s, 'guom', r); if (r() < 0.8) g.summon(s, r) }
  g.invite(s, r)
  if (s.stage >= 4) g.setFormation(s, null)
  for (const d of s.disciples) { d.level = n(10); d.exp = r() * 1.2 * g.expNeed(d.level); d.job = ([null, 'mine', 'field', 'alchemy'] as const)[n(4)]; d.running = g.knownArts(s).slice(0, 1).map(a => a.id); d.body = n(6) }
  g.tick(s, 3600_000, r)
  const rich = 10 ** n(6)
  Object.assign(s, { stone: r() * rich, ore: r() * rich, herb: r() * rich, pill: r() * rich / 5 })
  for (const id of Object.keys(g.ELIXIRS) as g.ElixirId[]) { s.mats[id] = n(2); s.elixirs[id] = n(2) }
  return s
}

test('hướng dẫn khớp với luật: báo thiếu thì đúng là không làm được, báo đủ thì không vấp vì thiếu đồ', () => {
  let short = 0, fine = 0
  for (let seed = 1; seed <= 150; seed++) {
    const base = sect(seed), d = base.disciples[seed % base.disciples.length], c = base.cases[0]
    const acts: [string, (s: g.State) => g.Result][] = [
      ...(Object.keys(g.BUILDINGS) as g.BuildingId[]).map(id => [`upgrade|${id}`, s => g.upgrade(s, id)] as [string, (s: g.State) => g.Result]),
      ...(['mine', 'field', 'alchemy'] as g.Job[]).map(j => [`assign|${d.id}|${j}`, s => g.assign(s, d.id, j)] as [string, (s: g.State) => g.Result]),
      ...(Object.keys(g.ELIXIRS) as g.ElixirId[]).map(id => [`brew|${id}`, s => g.brew(s, id)] as [string, (s: g.State) => g.Result]),
      ...(base.market ? (['ore', 'herb', 'pill'] as g.Ware[]).flatMap(k => [[`buy|${k}`, s => g.buy(s, k)], [`sell|${k}`, s => g.sell(s, k)]] as [string, (s: g.State) => g.Result][]) : []),
      ...base.orders.map(o => [`deliver|${o.guest}`, s => g.deliver(s, o.guest)] as [string, (s: g.State) => g.Result]),
      ...(c ? g.caseInfo(c).choices.map((_, i) => [`judge|${c.id}:${c.a}:${c.b}|${i}`, s => g.judge(s, 0, i).error] as [string, (s: g.State) => g.Result]) : []),
      ['invite', s => g.invite(s)], ['forge', s => g.forge(s).error], ['forge|guom', s => g.forgeWeapon(s, 'guom').error], ['summon', s => g.summon(s).error],
      [`accept|${base.candidates[0].id}`, s => g.accept(s, base.candidates[0].id)], [`break|${d.id}`, s => g.breakthrough(s, d.id).error],
      [`pill|${d.id}|1`, s => g.usePills(s, d.id, 1)], [`temper|${d.id}`, s => g.temper(s, d.id)], [`gamble|${d.id}`, s => g.gamble(s, d.id).error],
      ...g.allGear(base).slice(0, 2).map(x => [`enhance|${x.item.id}`, s => g.enhance(s, x.item.id)] as [string, (s: g.State) => g.Result]),
      ...g.allSpirits(base).slice(0, 2).map(x => [`feed|${x.item.id}`, s => g.feed(s, x.item.id)] as [string, (s: g.State) => g.Result]),
      ...d.running.map(a => [`deepen|${d.id}|${a}`, s => g.deepen(s, d.id, a)] as [string, (s: g.State) => g.Result]),
    ]
    for (const [act, go] of acts) {
      const h = helpFor(base, act)
      if (!h) continue
      const error = go(structuredClone(base)), where = `lượt ${seed}, ${act}: ${error}`
      if (h.ok) { fine++; assert.doesNotMatch(error ?? '', /Không đủ|Hết (linh|đan|chỗ|Luyện|Đổ)|Thiếu|Cần|đã đủ người|đã đầy, hãy nung/, where) }
      else {
        short++
        assert.ok(error, where)
        assert.ok(h.steps.length && h.steps.every(x => x.ways.length), `${where} mà không chỉ cách nào`)
      }
    }
  }
  assert.ok(short > 500 && fine > 500, `${short} thiếu, ${fine} đủ`)
})

test('hướng dẫn: người mới thiếu linh thạch thì được chỉ vào mỏ, và biết phải đợi bao lâu', () => {
  const s = g.newGame(0, rng(3))
  s.stone = 10
  let need = helpFor(s, 'invite')!.needs[0]
  assert.equal(need.wait, null) // chưa ai đào thì đợi mãi cũng không có
  assert.ok(need.how.some(x => x.go === 'building:mine'))
  g.assign(s, s.disciples[0].id, 'mine')
  need = helpFor(s, 'invite')!.needs[0]
  assert.ok(Math.abs(need.wait! * g.rates(s).stone - (g.RECRUIT_COST - 10)) < 1e-6)
})
