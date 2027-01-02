import test from 'node:test'
import assert from 'node:assert/strict'
import * as g from './game.ts'
import { CASES, PROPOSAL } from './cases.ts'
import { CHAPTERS } from './story.ts'
import { addDuel, decode, duelLand, encode, fightDuel } from './duel.ts'
import { existsSync, readdirSync } from 'node:fs'

function seeded(seed: number): g.Rng {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

test('ngũ hành là vòng khép kín', () => {
  let e: g.Element = 'kim'
  const seen = new Set<g.Element>()
  for (let i = 0; i < 5; i++) { seen.add(e); e = g.ELEMENTS[e].beats }
  assert.equal(seen.size, 5)
  assert.equal(e, 'kim')
  assert.equal(g.advantage('thuy', 'hoa'), 1)
  assert.equal(g.advantage('hoa', 'thuy'), -1)
})

test('luyện đan không tiêu quá số linh thảo, offline tối đa 12 giờ', () => {
  const s = g.newGame(0, seeded(1))
  s.nextEvent = 1e9
  g.assign(s, s.disciples[0].id, 'alchemy')
  g.tick(s, 3600_000)
  assert.equal(s.herb, 0)
  assert.equal(s.pill, 5 + 20 / g.HERB_PER_PILL)
  assert.equal(g.tick(s, 1e12).seconds, 12 * 3600)
  assert.equal(g.tick(s, 0).seconds, 0) // đồng hồ máy bị chỉnh lùi
})

test('hành động sai không trừ tài nguyên', () => {
  const s = g.newGame(0, seeded(2))
  s.stone = 10
  assert.ok(g.invite(s))
  assert.ok(g.upgrade(s, 'hall'))
  assert.ok(g.breakthrough(s, s.disciples[0].id).error)
  assert.equal(s.stone, 10)
})

test('công trình không nhận quá số chỗ', () => {
  const s = g.newGame(0, seeded(3))
  const [a, b, c] = s.disciples
  assert.equal(g.assign(s, a.id, 'mine'), null)
  assert.equal(g.assign(s, b.id, 'mine'), null)
  assert.ok(g.assign(s, c.id, 'mine'))
  assert.equal(c.job, null)
})

test('máu trong trận luôn nằm trong giới hạn, người chết không đánh', () => {
  for (let seed = 0; seed < 50; seed++) {
    const enemies = g.stageEnemies(seed % 10)
    const res = g.battle(enemies, enemies, seeded(seed))
    const hp = new Map<number, number>()
    for (const e of res.events) {
      assert.notEqual(hp.get(e.source), 0)
      for (const h of e.hits) {
        const max = enemies[h.target % 5].hp
        assert.ok(h.hp >= 0 && h.hp <= max && h.amount >= 0)
        hp.set(h.target, h.hp)
      }
    }
    assert.ok(res.rounds <= g.MAX_ROUNDS)
  }
})

test('cho xuống núi thì rời cả đội hình', () => {
  const s = g.newGame(0, seeded(4))
  const id = s.disciples[0].id
  g.dismiss(s, id)
  assert.ok(!s.team.includes(id))
})

test('bản lưu hỏng bị từ chối, bản tốt đọc lại y nguyên', () => {
  const s = g.newGame(0, seeded(5))
  assert.equal(g.parseSave('{'), null)
  assert.equal(g.parseSave('null'), null)
  assert.deepEqual(g.parseSave(JSON.stringify(s)), JSON.parse(JSON.stringify(s)))
})

test('bản lưu cũ chưa có pháp bảo, công pháp vẫn đọc được', () => {
  const s = g.newGame(0, seeded(6))
  const old = JSON.parse(JSON.stringify(s))
  delete old.artifacts
  delete old.weapons
  delete old.spirits
  delete old.seen
  delete old.tower
  delete old.trips
  for (const key of ['formation', 'bonds', 'couples', 'cases', 'heard', 'nextCase', 'mats', 'elixirs', 'antidote', 'orders', 'nextGuest', 'fame', 'side', 'ancestors', 'stars', 'sect', 'duels', 'daily', 'market']) delete old[key]
  delete old.buildings.inn
  old.stage = s.stage = 10
  s.stars = Array(10).fill(1)
  for (const d of s.disciples) d.extra = []
  s.seen = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, g.ENDING]
  for (const d of old.disciples) { delete d.artifact; delete d.weapon; delete d.spirit; delete d.running; delete d.extra; delete d.arts; delete d.quirk; delete d.mood; delete d.body }
  assert.deepEqual(g.parseSave(JSON.stringify(old)), JSON.parse(JSON.stringify(s)))
})

test('Phường Thị: mua đắt lên, bán rẻ xuống, mua đi bán lại trong phiên thì lỗ', () => {
  const r = seeded(9), s = g.newGame(0, r)
  s.stone = s.ore = s.herb = s.pill = 1e6
  assert.ok(g.buy(s, 'ore') && g.sell(s, 'ore') && g.buyRare(s) && s.stone === 1e6) // chưa mở
  s.stage = g.MARKET_STAGE
  g.tick(s, 1000, r)
  const m = s.market!, kinds = Object.keys(g.WARES) as g.Ware[]
  for (const k of kinds) {
    const price: number = g.buyPrice(s, m, k), stone: number = s.stone, had: number = s[k]
    for (const flip of [[g.buy, g.sell], [g.sell, g.buy]]) for (const act of flip) assert.equal(act(s, k), null)
    assert.ok(s.stone < stone && Math.abs(s[k] - had) < 1e-6)
    assert.equal(g.buy(s, k), null)
    assert.ok(g.buyPrice(s, m, k) > price)
    while (!g.buy(s, k));
    assert.ok(s.stone > 0 && g.buyBlock(s, k)) // hết hàng chứ không phải hết tiền
    while (!g.sell(s, k));
    assert.ok(g.sellPrice(s, m, k) > 0 && g.sellBlock(s, k))
  }
  const mat = m.rare!
  assert.equal(g.buyRare(s), null)
  assert.ok(s.mats[mat] === 1 && g.buyRare(s))
  // Phiên sau giá hồi về gần giá gốc và có món hiếm mới; vắng nửa ngày cũng không văng quá trần
  g.tick(s, 1000 + 301e3, r)
  assert.ok(m.rare && kinds.every(k => Math.abs(m.heat[k]) < 0.65))
  g.tick(s, 12 * 3600e3, r)
  assert.ok(m.next > 0 && kinds.every(k => Math.abs(m.heat[k]) <= 0.5))
  s.stone = s.ore = 0
  assert.deepEqual([g.buy(s, 'ore'), g.sell(s, 'ore'), s.stone, s.ore], [g.LACK.stone, g.LACK.ore, 0, 0])
})

test('pháp bảo không bị nhân đôi hay thất lạc', () => {
  const r = seeded(7), s = g.newGame(0, r)
  s.stone = s.ore = 1e6
  const a = g.forge(s, r).item!, b = g.forge(s, r).item!, [d, e] = s.disciples
  const count = () => g.allGear(s).length
  assert.equal(g.equip(s, d.id, a.id), null)
  assert.ok(g.equip(s, e.id, a.id)) // đang có người dùng
  assert.ok(g.melt(s, a.id))
  assert.equal(g.equip(s, d.id, b.id), null) // thay món cũ về kho
  assert.deepEqual([d.artifact?.id, s.artifacts.map(x => x.id), count()], [b.id, [a.id], 2])
  assert.equal(g.enhance(s, b.id), null)
  assert.equal(b.plus, 1)
  g.dismiss(s, d.id)
  assert.equal(count(), 2)
  // Nung không bao giờ lời so với công luyện
  while (!g.enhance(s, a.id));
  const ore = s.ore
  assert.equal(g.melt(s, a.id), null)
  assert.ok(s.ore - ore < 1e4 && count() === 1)
})

test('vũ khí: đúng tu phái mới dùng được, không nhân đôi hay thất lạc, bản lưu và chiến thư giữ nguyên', () => {
  const r = seeded(8), s = sect(8), d = s.disciples.find(x => x.role === 'kiem')!, bare = g.combatStats(d).atk
  assert.deepEqual((['the', 'kiem', 'phap', 'y'] as const).map(x => g.WEAPONS[g.weaponOf(x)].role), ['the', 'kiem', 'phap', 'y'])
  s.stone = s.ore = 0
  assert.ok(g.forgeWeapon(s, 'guom', r).error)
  s.stone = s.ore = 1e6
  const a = g.forgeWeapon(s, 'guom', r).item!, b = g.forgeWeapon(s, 'guom', r).item!, shield = g.forgeWeapon(s, 'thuan', r).item!, count = () => g.allGear(s).length
  assert.ok(g.arm(s, d.id, shield.id)) // khác tu phái
  assert.equal(g.arm(s, d.id, a.id), null)
  assert.ok(g.combatStats(d).atk > bare)
  assert.ok(g.melt(s, a.id)) // đang có người dùng
  assert.equal(g.arm(s, d.id, b.id), null)
  assert.deepEqual([d.weapon?.id, s.weapons.map(x => x.id), count()], [b.id, [shield.id, a.id], 3])
  assert.equal(g.enhance(s, b.id), null)
  assert.equal(b.plus, 1)
  assert.deepEqual(g.parseSave(JSON.stringify(s)), JSON.parse(JSON.stringify(s)))
  const code = encode(s), guest = decode(code)!
  assert.equal(d.spirit, null) // có vũ khí mà không có linh sủng
  assert.deepEqual([encode(guest), g.squad(guest)], [code, g.squad(s)])
  const other = s.disciples.find(x => x.role !== 'kiem')!
  other.weapon = { ...b }
  assert.equal(decode(encode(s)), null)
  other.weapon = null
  assert.equal(g.melt(s, a.id), null)
  g.dismiss(s, d.id)
  assert.deepEqual([count(), s.weapons.some(x => x.id === b.id)], [2, true])
  while (g.stored(s) < g.VAULT_SIZE) assert.equal(g.forgeWeapon(s, 'bau', r).error, null)
  assert.ok(g.forge(s, r).error && g.forgeWeapon(s, 'bau', r).error)
})

test('linh sủng: triệu hồi, giao, nuôi, phóng sinh không nhân đôi hay thất lạc', () => {
  const r = seeded(7), s = g.newGame(0, r), [d, e] = s.disciples, bare = g.power(g.combatStats(d))
  s.stone = s.herb = 0
  assert.ok(g.summon(s, r).error)
  s.stone = s.herb = 1e6
  const a = g.summon(s, r).item!, b = g.summon(s, r).item!, count = () => g.allSpirits(s).length
  assert.equal(g.bestow(s, d.id, a.id), null)
  assert.ok(g.power(g.combatStats(d)) > bare)
  assert.ok(g.bestow(s, e.id, a.id)) // đang theo người khác
  assert.ok(g.free(s, a.id))
  assert.equal(g.bestow(s, d.id, b.id), null) // con cũ về đài
  assert.deepEqual([d.spirit?.id, s.spirits.map(x => x.id), count()], [b.id, [a.id], 2])
  g.dismiss(s, d.id)
  assert.equal(count(), 2)
  const herb = s.herb
  while (!g.feed(s, a.id));
  assert.equal(a.level, g.MAX_SPIRIT)
  assert.equal(g.free(s, a.id), null)
  assert.ok(s.herb < herb && count() === 1)
  // Trái linh căn thì chỉ còn một nửa
  const x: g.Spirit = { id: 1, kind: 'ho', rarity: 0, level: 1 }
  e.extra = []
  e.element = 'kim'
  const full = g.spiritMods(x, e).atk!
  e.element = 'moc'
  assert.equal(g.spiritMods(x, e).atk, full / 2)
})

test('công pháp: phải vượt ải mới có, khác hệ còn nửa, đổi không mất tầng', () => {
  const s = g.newGame(0, seeded(8)), d = s.disciples[0]
  assert.ok(g.practice(s, d.id, 'thanhmoc'))
  s.stage = 2
  s.pill = 10
  d.element = 'moc'
  assert.equal(g.practice(s, d.id, 'thanhmoc'), null)
  d.extra = []
  assert.equal(g.deepen(s, d.id, 'thanhmoc'), null)
  assert.equal(s.pill, 0)
  assert.ok(g.deepen(s, d.id, 'thanhmoc'))
  g.practice(s, d.id, 'khovinh')
  g.practice(s, d.id, 'thanhmoc')
  assert.equal(d.arts.thanhmoc, 2)
  const own = g.artMods('thanhmoc', 2, d).hp!
  d.element = 'hoa'
  assert.equal(g.artMods('thanhmoc', 2, d).hp, own / 2)
})

test('choáng, phản đòn, hồi máu hoạt động và không khóa cứng', () => {
  const base = g.stageEnemies(6), mods = { hp: 0, atk: 0, def: 0, spd: 0, regen: 0.05, stun: 1, reflect: 0.3, skill: 0, adv: 0, pierce: 0 }
  const { events } = g.battle(base.map(f => ({ ...f, mods })), base, seeded(9))
  assert.ok(events.some(e => e.kind === 'stun' && e.source >= 5))
  assert.ok(events.some(e => e.hits.some(h => h.type === 'reflect' && h.target === e.source)))
  for (let pos = 5; pos < 10; pos++) {
    const acts = events.filter(e => e.source === pos).map(e => e.kind)
    assert.ok(!acts.some((k, i) => k === 'stun' && acts[i + 1] === 'stun'))
  }
})

const fighter = (role: g.Role, over: Partial<g.Fighter> = {}): g.Fighter => ({ name: role, role, element: 'kim', hp: 1000, atk: 50, def: 20, spd: 10, ...over })

test('yêu hồ nhảy vào hàng sau, Thể Tu tiền tuyến chịu thay và khiêu khích', () => {
  const fox = fighter('kiem', { trick: 'leap', spd: 1 }), none = [null, null, null]
  const first = (team: (g.Fighter | null)[], round: number) => g.battle(team, [fox], seeded(1)).events.find(e => e.source === 5 && e.round === round)!.hits
  assert.deepEqual(first([fighter('kiem'), null, fighter('y'), null, null], 1).map(h => [h.type, h.target]), [['damage', 2]])
  assert.deepEqual(first([fighter('the', { atk: 1 }), null, fighter('y'), null, null], 1).map(h => [h.type, h.target]), [['damage', 2], ['cover', 0]])
  assert.deepEqual(first([null, null, fighter('y'), fighter('the', { atk: 1 }), null], 1).filter(h => h.type === 'cover'), []) // đứng sau thì không che được
  assert.equal(first([fighter('the', { atk: 1 }), null, fighter('y', { atk: 1 }), null, null], 3)[0].target, 0)
  assert.equal(first([fighter('the'), ...none, null], 1)[0].target, 0) // hàng sau trống thì đánh hàng trước
})

test('độc rút máu tới khi Y Tu giải; giáp đá chỉ sợ phép', () => {
  const ghost = fighter('kiem', { trick: 'poison', spd: 20, atk: 30 })
  const { events } = g.battle([fighter('kiem', { atk: 5 }), null, fighter('y', { spd: 1 }), null, null], [ghost], seeded(2))
  assert.equal(events[0].hits[0].status, 'poisoned')
  assert.ok(events.some(e => e.kind === 'poison' && e.source === 0))
  assert.ok(events.some(e => e.kind === 'heal' && e.hits.some(h => h.status === 'cured')))
  const hit = (role: g.Role, trick?: g.Trick) => g.battle([fighter(role)], [fighter('kiem', { trick, spd: 1 })], seeded(3)).events[0].hits[0].amount
  assert.ok(hit('kiem', 'shell') < hit('kiem') * 0.7)
  assert.equal(hit('phap', 'shell'), hit('phap'))
})

test('thủ lĩnh vận chiêu rồi đánh cả đội, bị choáng thì hụt', () => {
  const boss = fighter('the', { trick: 'charge', hp: 1e5, spd: 1 }), team = [fighter('kiem'), fighter('kiem'), fighter('kiem'), null, null]
  const acts = (r: g.BattleResult) => r.events.filter(e => e.source === 5)
  const calm = acts(g.battle(team, [boss], seeded(4))), i = calm.findIndex(e => e.kind === 'charge')
  assert.deepEqual([calm[i].round, calm[i + 1].kind, calm[i + 1].hits.length], [3, 'burst', 3])
  const mods: g.Mods = { hp: 0, atk: 0, def: 0, spd: 0, regen: 0, stun: 0.5, reflect: 0, skill: 0, adv: 0, pierce: 0 }
  let missed = 0
  for (let seed = 0; seed < 20; seed++) {
    const a = acts(g.battle(team.map(f => f && { ...f, mods }), [boss], seeded(seed)))
    a.forEach((e, k) => { if (e.kind === 'charge' && a[k + 1]?.kind === 'stun') { missed++; assert.notEqual(a[k + 2]?.kind, 'burst') } })
  }
  assert.ok(missed)
})

test('trận pháp: khóa theo ải, thiếu điều kiện thì vô hiệu', () => {
  const s = g.newGame(0, seeded(5)), team = g.seated(s), base = g.fighters(team, null)
  assert.ok(g.setFormation(s, 'quygiap'))
  assert.equal(s.formation, null)
  s.stage = 7
  for (const f of g.FORMATIONS) assert.equal(g.setFormation(s, f.id), null)
  assert.deepEqual(g.fighters(team, 'nguhanh'), base)
  assert.ok(g.fighters(team, 'tamtai')[0]!.atk > base[0]!.atk) // ba đệ tử đầu đủ Thể, Kiếm, Y
  const turtle = g.fighters(team, 'quygiap')
  assert.ok(turtle[0]!.hp > base[0]!.hp && turtle[2]!.hp === base[2]!.hp)
})

test('tự xếp đội có người đỡ, người hồi máu và biết khắc hệ', () => {
  const s = g.newGame(0, seeded(6)), foes = [fighter('kiem', { element: 'hoa' })]
  s.disciples = (['the', 'y', 'kiem', 'kiem', 'kiem', 'kiem', 'phap'] as g.Role[]).map(role => ({ ...g.makeDisciple(s, seeded(s.nextId), 1, role), element: 'kim' as g.Element, trait: 'hieuhoc' as g.Trait }))
  s.disciples[5].element = 'thuy'
  const team = g.autoTeam(s, foes).map(id => g.find(s, id)!)
  assert.equal(team[0].role, 'the')
  assert.ok(team.some(d => d.role === 'y') && team.includes(s.disciples[5]))
  assert.equal(new Set(team).size, 5)
})

test('không vai nào gánh được cả game, mỗi ải hợp một kiểu đội', () => {
  const roles: g.Role[] = ['the', 'kiem', 'phap', 'y'], squads: g.Role[][] = []
  const add = (from: number, squad: g.Role[]) => { if (squad.length === 5) squads.push(squad); else for (let i = from; i < 4; i++) add(i, [...squad, roles[i]]) }
  add(0, [])
  const best = new Set<string>(), r = seeded(20), s = { nextId: 1 }
  for (const stage of [5, 7, 8, 9]) {
    const wins = squads.map(squad => {
      let win = 0
      for (let i = 0; i < 100; i++) {
        const team = squad.map(role => ({ ...g.makeDisciple(s, r, 1, role), level: Math.floor(g.STAGES[stage].level) + +(stage > 5), trait: 'cuongviec' as g.Trait, extra: ['kim' as g.Element] }))
        win += +g.battle(g.fighters(team, null), g.stageEnemies(stage), r, g.STAGES[stage].land).win
      }
      return { squad: squad.join(' '), win, mono: new Set(squad).size === 1 }
    }).sort((a, b) => b.win - a.win)
    console.log(`ải ${stage + 1}:`, wins.slice(0, 3).map(w => `${w.squad} ${w.win}%`).join(' | '), '| một vai cao nhất', Math.max(...wins.filter(w => w.mono).map(w => w.win)))
    best.add(wins[0].squad)
    assert.ok(wins[0].win >= 60 && wins.every(w => !w.mono || w.win <= 60))
  }
  assert.ok(best.size >= 3)
})

test('chuyện phán xử: đủ 15 chuyện, không cách nào thua hẳn cách khác, luôn có cách không tốn gì', () => {
  assert.equal(CASES.filter(c => c.id !== PROPOSAL).length, 15)
  assert.equal(new Set(CASES.map(c => c.id)).size, CASES.length)
  const good = ['stone', 'ore', 'herb', 'pill', 'expA', 'expB', 'bond'] as const
  for (const { id, text, choices } of CASES) {
    assert.ok(choices.length >= 2 && choices.length <= 3 && text.includes('{a}') && text.includes('{b}'), id)
    assert.ok(choices.some(c => ['stone', 'ore', 'herb', 'pill'].every(k => (c.effect[k as 'stone'] ?? 0) >= 0)), id)
    for (const x of choices) for (const y of choices) {
      if (x === y || x.effect.marry || y.effect.marry) continue
      assert.ok(good.some(k => (x.effect[k] ?? 0) > (y.effect[k] ?? 0)), `${id}: "${x.label}" thua hẳn "${y.label}"`)
    }
  }
})

/** Tông môn có 5 đệ tử giống hệt nhau, chỉ khác vai. */
function sect(seed: number, roles: g.Role[] = ['the', 'kiem', 'phap', 'y', 'kiem']) {
  const s = g.newGame(0, seeded(seed))
  s.nextEvent = 1e9
  s.disciples = roles.map(role => ({ ...g.makeDisciple(s, seeded(seed), 1, role), element: 'kim' as g.Element, extra: [], trait: 'cantrong' as g.Trait }))
  s.team = s.disciples.map(d => d.id)
  return s
}

test('phán xử: chuyện mở sau ải 2, chờ không hết hạn, xử một lần thì xong', () => {
  const s = sect(30), r = seeded(30)
  g.tick(s, 11 * 3600_000, r)
  assert.equal(s.cases.length, 0)
  s.stage = g.CASE_STAGE
  g.tick(s, 22 * 3600_000, r)
  assert.equal(s.cases.length, 3)
  const c = s.cases[0], choices = g.caseInfo(c).choices
  const paid = choices.findIndex(x => g.stakes(s, x.effect).stone < 0)
  if (paid >= 0) { s.stone = 0; assert.ok(g.judge(s, 0, paid).error); assert.equal(s.cases.length, 3) }
  Object.assign(s, { stone: 1e4, ore: 1e4, herb: 1e4, pill: 1e4 })
  const [a, b] = [g.find(s, c.a)!, g.find(s, c.b)!], before = g.bondOf(s, a, b), stone = s.stone
  const { error, text } = g.judge(s, 0, 0)
  assert.equal(error, null)
  assert.ok(!/[{}]/.test(text))
  assert.equal(g.bondOf(s, a, b), before + choices[0].effect.bond!)
  assert.equal(s.stone, stone + g.stakes(s, choices[0].effect).stone)
  assert.equal(s.cases.length, 2)
  assert.ok(g.judge(s, 9, 0).error)
})

test('bênh hai lần thành kiêu ngạo, phạt hai lần thành lì đòn', () => {
  const s = sect(31), [a, b] = s.disciples
  const rule = (mood: number) => { const i = CASES.findIndex(c => c.choices.some(x => x.effect.moodA === mood)); s.cases = [{ id: CASES[i].id, a: a.id, b: b.id }]; assert.equal(g.judge(s, 0, CASES[i].choices.findIndex(x => x.effect.moodA === mood)).error, null) }
  const atk = g.combatStats(a).atk
  rule(1); rule(-1); rule(1)
  assert.equal(a.quirk, null)
  rule(1)
  assert.equal(a.quirk, 'kieungao')
  assert.ok(g.combatStats(a).atk > atk)
  rule(-1); rule(-1)
  assert.deepEqual([a.quirk, a.mood], ['lidon', 0])
})

test('oan gia làm chung thì giảm năng suất, đạo lữ cùng rảnh thì tu nhanh hơn', () => {
  const s = sect(32), [a, b] = s.disciples
  s.buildings.mine = 5
  g.assign(s, a.id, 'mine'); g.assign(s, b.id, 'mine')
  const stone = g.rates(s).stone
  g.changeBond(s, a, b, -40)
  assert.equal(g.bondKind(s, a, b), 'rival')
  assert.ok(Math.abs(g.rates(s).stone / stone - 0.85) < 1e-9)
  g.assign(s, a.id, null); g.assign(s, b.id, null)
  const learn = g.learnRate(s, a)
  g.changeBond(s, a, b, 200)
  assert.equal(g.bondOf(s, a, b), 100)
  s.cases = [{ id: PROPOSAL, a: a.id, b: b.id }]
  assert.equal(g.judge(s, 0, 0).error, null)
  assert.equal(g.bondKind(s, b, a), 'partner')
  assert.ok(Math.abs(g.learnRate(s, a) / learn - 1.3) < 1e-9)
  g.assign(s, b.id, 'mine')
  assert.equal(g.learnRate(s, a), learn)
  g.changeBond(s, a, b, -101)
  assert.equal(g.partnerOf(s, a), undefined) // hết tình thì chia tay
})

test('hảo cảm đủ cao thì xin kết duyên, người đã có đạo lữ thì không', () => {
  const s = sect(33), [a, b, c] = s.disciples, r = seeded(33)
  s.stage = g.CASE_STAGE
  g.changeBond(s, a, b, 90)
  s.nextCase = 1
  g.tick(s, 2000, r)
  assert.deepEqual(s.cases, [{ id: PROPOSAL, a: a.id, b: b.id }])
  s.stone = 1e4
  g.judge(s, 0, 0)
  g.changeBond(s, a, c, 90)
  s.nextCase = 1
  g.tick(s, 4000, r)
  assert.ok(s.cases.length === 1 && s.cases[0].id !== PROPOSAL)
})

test('xuống núi thì dọn sạch quan hệ và chuyện đang chờ', () => {
  const s = sect(34), [a, b, c] = s.disciples
  g.changeBond(s, a, b, 60); g.changeBond(s, b, c, -60); g.changeBond(s, a, c, 10)
  s.couples = [[a.id, b.id]]
  s.cases = [{ id: 'aohong', a: b.id, b: c.id }, { id: 'aohong', a: a.id, b: c.id }]
  g.dismiss(s, b.id)
  assert.deepEqual([Object.keys(s.bonds), s.couples, s.cases.length], [[`${a.id}-${c.id}`], [], 1])
})

test('tri kỷ cùng hàng đỡ đòn cho nhau, đạo lữ gục thì người kia nổi giận', () => {
  const s = sect(35, ['kiem', 'kiem', 'phap', 'phap', 'phap']), [a, b, c] = s.disciples
  g.changeBond(s, a, b, 60); g.changeBond(s, a, c, 60)
  s.couples = [[a.id, c.id]]
  const team = g.squad(s)
  assert.deepEqual([team[0]!.friends, team[1]!.friends, team[2]!.friends, team[0]!.partner, team[1]!.partner], [[1], [0], [], 2, undefined])
  const foe = fighter('kiem', { spd: 100, atk: 200 })
  const [hit, cover] = g.battle([fighter('kiem', { friends: [1] }), fighter('kiem', { friends: [0] }), null, null, null], [foe], seeded(1)).events[0].hits
  assert.ok(cover.type === 'cover' && cover.target !== hit.target && cover.amount < hit.amount)
  const { events } = g.battle([fighter('kiem', { hp: 1, partner: 2 }), null, fighter('phap', { partner: 0, hp: 5000 }), null, null], [foe], seeded(1))
  assert.equal(events.filter(e => e.kind === 'rage' && e.source === 2).length, 1)
})

test('linh căn: đơn đánh đau hơn, tam vận hành ba công pháp và hợp cả ba hệ', () => {
  const s = sect(40), [a, b] = s.disciples, r = seeded(40)
  s.stage = 10
  Object.assign(b, { role: 'the', extra: ['moc', 'thuy'] })
  assert.ok(g.combatStats(a).atk > g.combatStats(b).atk)
  for (const id of ['thanhmoc', 'hanbang', 'vankiem', 'liethoa'] as g.ArtId[]) { g.practice(s, a.id, id); g.practice(s, b.id, id) }
  assert.deepEqual([a.running, b.running], [['liethoa'], ['hanbang', 'vankiem', 'liethoa']])
  g.practice(s, b.id, 'hanbang')
  assert.equal(b.running.length, 3)
  assert.equal(g.artMods('thanhmoc', 1, b).hp, 2 * g.artMods('thanhmoc', 1, a).hp!)
  const count = [0, 0, 0]
  for (let i = 0; i < 3000; i++) { const d = g.makeDisciple(s, r, 0); count[d.extra.length]++; assert.equal(new Set([d.element, ...d.extra]).size, d.extra.length + 1) }
  g.ROOTS.forEach((x, i) => assert.ok(Math.abs(count[i] / 3000 - x.chance) < 0.04))
})

test('bản lưu trước khi có linh căn: thành đơn linh căn, giữ công pháp đang học', () => {
  const old = JSON.parse(JSON.stringify(sect(41)))
  for (const d of old.disciples) { delete d.extra; delete d.running; d.art = null }
  Object.assign(old.disciples[0], { art: 'vankiem', arts: { vankiem: 3 } })
  const s = g.parseSave(JSON.stringify(old))!
  assert.deepEqual([s.disciples[0].running, s.disciples[1].running, s.disciples[0].extra], [['vankiem'], [], []])
  assert.ok(!('art' in s.disciples[0]) && g.combatStats(s.disciples[0]).mods!.skill > 0)
})

test('truyền công không nhân đôi tu vi, chỉ truyền từ cao xuống thấp', () => {
  const s = sect(42), [a, b, c] = s.disciples
  const total = () => s.disciples.reduce((n, d) => n + d.exp + Array.from({ length: d.level }, (_, i) => g.expNeed(i)).reduce((x, y) => x + y, 0), 0)
  Object.assign(a, { level: 7, exp: 500 }); Object.assign(b, { level: 2, exp: 30 }); a.arts.vankiem = 4
  const before = total()
  assert.ok(g.transfer(s, b.id, a.id) && g.transfer(s, a.id, a.id) && g.transfer(s, b.id, 999) && g.transfer(s, c.id, s.disciples[3].id))
  assert.equal(total(), before)
  assert.equal(g.transfer(s, a.id, b.id), null)
  assert.deepEqual([a.level, a.exp, b.level, b.exp, a.arts.vankiem], [0, 0, 7, 500, 4])
  assert.ok(total() < before)
  s.trips = [{ realm: 0, ids: [b.id], left: 9, finder: b.id, tale: 0, item: null, mats: [], rooms: [], step: 0, share: 1, note: '' }]
  assert.ok(g.transfer(s, b.id, a.id))
})

test('thiên kiếp: hộ pháp và pháp bảo tăng tỉ lệ, trả giá đúng một lần, sai thì không mất gì', () => {
  const s = sect(43), [a, b, c] = s.disciples, ready = () => Object.assign(a, { level: 6, exp: g.expNeed(6) })
  s.stone = 1e6
  a.trait = 'luoi'
  ready()
  Object.assign(b, { level: 6, exp: 100 })
  assert.ok(g.breakthrough(s, a.id, () => 0, { guard: b.id }).error) // chưa thân
  g.changeBond(s, a, b, 60); g.changeBond(s, a, c, 60)
  assert.ok(g.breakthrough(s, a.id, () => 0, { guard: c.id }).error) // còn yếu
  assert.ok(g.breakthrough(s, a.id, () => 0, { guard: a.id }).error && g.breakthrough(s, a.id, () => 0, { relic: 999 }).error)
  assert.deepEqual([s.stone, a.level, b.exp], [1e6, 6, 100])
  assert.deepEqual(g.breakthrough(s, a.id, () => 0.8, { guard: b.id }), { error: null, success: true }) // 60% + 25%
  assert.deepEqual([a.level, b.exp], [7, 50])
  ready()
  a.artifact = { id: 900, kind: 'kiem', rarity: 1, plus: 0 }
  s.artifacts = [{ id: 901, kind: 'giap', rarity: 4, plus: 0 }]
  assert.equal(g.breakthrough(s, a.id, () => 0.86, { relic: 900 }).success, false) // 60% + 25%
  assert.deepEqual([a.artifact, a.exp, s.artifacts.length], [null, g.expNeed(6) / 2, 1])
  ready()
  assert.equal(g.breakthrough(s, a.id, () => 0.999, { relic: 901 }).success, true)
  assert.equal(s.artifacts.length, 0)
  a.exp = g.expNeed(7)
  assert.ok(g.breakthrough(s, a.id, () => 0, { guard: b.id }).error) // không phải thiên kiếp
})

test('đan phương: khóa theo ải, thiếu thứ gì thì không mất gì, uống đúng tác dụng', () => {
  const s = sect(50), [a, b] = s.disciples
  s.pill = 1e4
  s.mats = { kiep: 1, the: 6, doc: 0, cuoc: 1 }
  s.stage = g.INN_STAGE - 1
  assert.ok(g.brew(s, 'the'))
  s.stage = 6
  assert.ok(g.brew(s, 'doc')) // thiếu nguyên liệu
  assert.equal(s.pill, 1e4)
  for (let i = 0; i < 6; i++) assert.equal(g.brew(s, 'the'), null)
  assert.equal(s.pill, 1e4 - 6 * g.brewCost(s, 'the'))
  const hp = g.combatStats(a).hp
  for (let i = 0; i < g.MAX_BODY; i++) assert.equal(g.temper(s, a.id), null)
  assert.ok(g.temper(s, a.id))
  assert.ok(Math.abs(g.combatStats(a).hp / hp - 1.15) < 0.01 && s.elixirs.the === 1)
  g.brew(s, 'kiep')
  s.stone = 1e6
  Object.assign(a, { trait: 'luoi', level: 6, exp: g.expNeed(6) })
  assert.equal(g.breakthrough(s, a.id, () => 0.79, { elixir: true }).success, true) // 60% + 20%
  Object.assign(a, { level: 6, exp: g.expNeed(6) })
  assert.ok(g.breakthrough(s, a.id, () => 0, { elixir: true }).error && s.elixirs.kiep === 0)
  g.brew(s, 'cuoc')
  Object.assign(b, { quirk: 'kieungao', mood: 1 })
  const was = b.trait
  assert.equal(g.gamble(s, b.id, () => 0.1).error, null)
  assert.ok(b.trait !== was && !b.quirk && !b.mood && g.gamble(s, b.id).error)
})

test('Giải Độc Đan chặn ba lần trúng độc đầu, mỗi trận một viên và chỉ khi địch có độc', () => {
  const ghost = fighter('kiem', { trick: 'poison', spd: 20, atk: 5 })
  const { events } = g.battle([fighter('kiem', { atk: 1, ward: 3 })], [ghost], seeded(2))
  assert.deepEqual(events.filter(e => e.source === 5).slice(0, 4).map(e => e.hits[0].status), ['warded', 'warded', 'warded', 'poisoned'])
  const s = sect(51)
  s.elixirs.doc = 1
  s.antidote = true
  g.fightStage(s, seeded(1)) // ải đầu chưa có độc
  assert.equal(s.elixirs.doc, 1)
  s.stage = 5
  g.fightStage(s, seeded(1))
  assert.equal(s.elixirs.doc, 0)
})

test('việc hôm nay: làm mới đếm, mỗi phần thưởng nhận một lần, qua ngày thì làm lại', () => {
  const noon = new Date(2026, 0, 1, 12).getTime(), s = g.newGame(noon, seeded(53)), r = seeded(53)
  Object.assign(s, { stone: 1e5, ore: 1e5, herb: 1e5, pill: 100 })
  assert.ok(g.claimDaily(s, 'battle') && g.claimDaily(s, 'chest'))
  assert.ok(g.usePills(s, -1, 10)) // làm hỏng thì không tính
  assert.deepEqual(s.daily.done, {})
  // Người mới chưa vượt ải nào vẫn đủ việc để mở rương
  assert.ok(g.DAILIES.filter(x => x.stage === 0).length >= g.DAILY_NEED)
  for (const d of s.disciples) g.usePills(s, d.id, 10)
  g.invite(s, r)
  g.forgeWeapon(s, 'guom', r)
  g.summon(s, r)
  assert.deepEqual(g.dailyDue(s), ['pill', 'invite', 'forge', 'care'])
  for (let i = 0; i < 3; i++) g.fightStage(s, r, 0)
  assert.deepEqual(g.dailyDue(s), ['battle', 'pill', 'invite', 'forge', 'care', 'chest'])
  const herb = s.herb, gift = g.dailyGift(s, 'pill').herb!
  assert.equal(g.claimDaily(s, 'pill'), null)
  assert.ok(g.claimDaily(s, 'pill'))
  assert.equal(s.herb, herb + gift)
  s.stage = g.INN_STAGE
  const { stone, pill } = s, chest = g.dailyGift(s, 'chest')
  assert.equal(g.claimDaily(s, 'chest', r), null)
  assert.deepEqual([s.stone, s.pill, Object.values(s.mats).reduce((a, b) => a + b)], [stone + chest.stone!, pill + chest.pill!, chest.mats])
  assert.deepEqual(g.parseSave(JSON.stringify(s)), JSON.parse(JSON.stringify(s)))
  assert.deepEqual(g.ascend(s, s.disciples[0], 'phucdia', r).daily, s.daily) // phi thăng không được nhận lại
  g.tick(s, noon + 11 * 3600_000, r)
  assert.equal(s.daily.got.length, 2)
  g.tick(s, noon + 13 * 3600_000, r)
  assert.deepEqual([s.daily.done, s.daily.got], [{}, []])
})
test('việc hôm nay: phán xử, đón đoàn, giao hàng đều được đếm', () => {
  const s = sect(54), r = seeded(54), [a, b] = s.disciples
  s.stage = 6
  s.cases = [{ id: CASES[0].id, a: a.id, b: b.id }]
  g.judge(s, 0, g.caseInfo(s.cases[0]).choices.findIndex(c => !g.choiceBlock(s, c)))
  s.orders = [{ guest: 'ba', want: 'herb', n: 1, stone: 1, mats: [] }]
  s.herb = 10
  g.deliver(s, 'ba')
  g.depart(s, 0, [a.id], r)
  Object.assign(s.trips[0], { left: 0, rooms: [] })
  g.welcome(s, 0, true)
  assert.deepEqual([s.daily.done.judge, s.daily.done.deliver, s.daily.done.trip], [1, 1, 1])
})
test('Tiên Sạn: khách có hạn chỗ, giao đúng một lần, không lấy đồ đang đeo', () => {
  const s = sect(52), r = seeded(52), [a] = s.disciples
  s.nextEvent = s.nextCase = 1e9
  g.tick(s, 3600_000, r)
  assert.equal(s.orders.length, 0)
  s.stage = 6
  g.tick(s, 7200_000, r)
  assert.equal(s.orders.length, g.innSlots(1))
  assert.equal(new Set(s.orders.map(o => o.guest)).size, s.orders.length)
  s.orders = [{ guest: 'thuong', want: 'artifact', kind: 'kiem', n: 1, stone: 100, mats: ['doc', 'doc'] }, { guest: 'ba', want: 'herb', n: 50, stone: 30, mats: ['the'] }]
  a.artifact = { id: 900, kind: 'kiem', rarity: 2, plus: 0 }
  s.artifacts = [{ id: 901, kind: 'kiem', rarity: 0, plus: 0 }]
  s.herb = 49
  const stone = s.stone
  assert.ok(g.deliver(s, 'thuong') && g.deliver(s, 'ba'))
  s.artifacts.push({ id: 902, kind: 'kiem', rarity: 3, plus: 0 }, { id: 903, kind: 'kiem', rarity: 1, plus: 0 })
  assert.equal(g.deliver(s, 'thuong'), null)
  assert.ok(g.deliver(s, 'thuong'))
  assert.deepEqual([s.stone - stone, s.mats.doc, s.artifacts.map(x => x.id), a.artifact.id], [100, 2, [901, 902], 900])
  assert.equal(g.decline(s, 'ba'), null)
  assert.deepEqual([s.orders.length, s.herb], [0, 49])
})

test('bộ pháp bảo: ba người cùng bộ thì cả đội mạnh lên, hai người thì chưa', () => {
  const s = sect(53), team = g.seated(s), base = g.fighters(team, null)
  const wear = (kinds: g.ArtifactKind[]) => team.forEach((d, i) => { d!.artifact = kinds[i] ? { id: i, kind: kinds[i], rarity: 0, plus: 0 } : null })
  wear(['kiem', 'luan'])
  assert.equal(g.fighters(team, null)[4]!.atk, base[4]!.atk)
  wear(['kiem', 'luan', 'kiem'])
  assert.ok(Math.abs(g.fighters(team, null)[4]!.atk / base[4]!.atk - 1.08) < 0.02)
  wear(['kinh', 'linh', 'kinh'])
  assert.ok(Math.abs(g.fighters(team, null)[4]!.mods!.reflect - 0.05) < 1e-9)
})

test('danh tiếng: đủ ba nấc thì định phe một lần, có công pháp, khách và đoạn kết riêng', () => {
  for (const [want, side, other] of [[1, 'chinh', 'ma'], [-1, 'ma', 'chinh']] as const) {
    const s = sect(60), [a, b] = s.disciples, r = seeded(60)
    s.stone = s.ore = s.herb = s.pill = 1e6
    const rule = (fame: number) => { const c = CASES.find(x => x.choices.some(o => o.effect.fame === fame))!; s.cases = [{ id: c.id, a: a.id, b: b.id }]; assert.equal(g.judge(s, 0, c.choices.findIndex(o => o.effect.fame === fame)).error, null) }
    rule(want); rule(-want); rule(want); rule(want)
    assert.deepEqual([s.side, s.fame], [null, 2 * want])
    assert.ok(g.practice(s, a.id, g.SIDES[side].art.id))
    rule(want)
    assert.equal(s.side, side)
    for (let i = 0; i < 8; i++) rule(-want)
    assert.equal(s.side, side)
    assert.equal(g.practice(s, a.id, g.SIDES[side].art.id), null)
    assert.ok(g.practice(s, a.id, g.SIDES[other].art.id))
    assert.ok(g.combatStats(a).hp > 0)
    s.stage = 9
    assert.equal(g.dueEnding(s), null)
    const guests = new Set<string>()
    for (let i = 0; i < 60; i++) { s.orders = []; s.nextGuest = 1; g.tick(s, s.last + 2000, r); guests.add(s.orders[0].guest) }
    assert.ok(guests.has(side) && !guests.has(other))
    s.stage = 10
    assert.equal(g.dueEnding(s), g.SIDE_ENDING[side])
    s.seen.push(g.SIDE_ENDING[side])
    assert.equal(g.dueEnding(s), null)
  }
})

test('mọi chuyện đều có cách xử ngả chính, và phần lớn có cách ngả ma', () => {
  for (const c of CASES) assert.ok(c.choices.some(o => o.effect.fame === 1), c.id)
  assert.ok(CASES.filter(c => c.choices.some(o => o.effect.fame === -1)).length >= CASES.length - 1)
})

test('phi thăng: đủ điều kiện mới được, ván mới chỉ giữ tổ sư và truyện, ân huệ cộng dồn', () => {
  const s = sect(61), [a, b] = s.disciples, r = seeded(61)
  a.level = g.ASCEND_LEVEL
  s.seen = [0, 1, g.ENDING]
  assert.ok(g.ascendBlock(s, a))
  s.stage = 10
  assert.ok(g.ascendBlock(s, b) && g.ascendBlock(s, undefined))
  assert.equal(g.ascendBlock(s, a), null)
  s.stone = 1e6
  const one = g.ascend(s, a, 'phucdia', r)
  assert.deepEqual([one.stage, one.side, one.seen, one.ancestors.map(x => x.name), one.disciples.length], [0, null, [0, 1, g.ENDING], [a.name], 3])
  assert.ok(one.stone < 1000 && s.ancestors.length === 0)
  one.disciples[0].job = 'mine'
  const stone = g.rates(one).stone
  const two = g.ascend(one, one.disciples[0], 'phucdia', r)
  two.disciples = one.disciples
  assert.ok(Math.abs(g.rates(two).stone / stone - 1.5 / 1.25) < 1e-9)
  assert.ok(g.stageEnemies(0, g.hardness(two))[0].hp > g.stageEnemies(0)[0].hp * 1.25)
  assert.deepEqual(g.parseSave(JSON.stringify(two)), JSON.parse(JSON.stringify(two)))
  const war = g.ascend(s, a, 'chienhon', r)
  assert.ok(Math.abs(g.squad(war)[0]!.hp / g.fighters(g.seated(war), null)[0]!.hp - 1.1) < 0.01)
})

test('bí cảnh: thắng yêu thú được thêm nhiều, thua thì về ngay mà không mất phần đã có', () => {
  for (const strong of [true, false]) {
    const s = sect(70), r = seeded(70)
    s.stage = 6
    for (const d of s.disciples) d.level = strong ? 12 : 0
    assert.equal(g.depart(s, 1, s.disciples.slice(0, 3).map(d => d.id), r), null)
    const [t] = s.trips, before = t.share, mats = t.mats.length
    t.left = 0
    t.rooms = [['thu', 'ruong'], ['thu', 'ruong'], ['thu', 'ruong']]
    const { error, result } = g.enterDoor(s, 1, 0, r)
    assert.equal(error, null)
    assert.equal(result!.win, strong)
    assert.deepEqual([t.share > before, t.mats.length > mats, g.atDoors(t)], [strong, strong, strong])
    if (!strong) assert.equal(g.welcome(s, 1, true), null)
  }
})

test('sao: mỗi sao thưởng một lần, đánh lại không lên ải, mốc sao tặng pháp bảo', () => {
  const s = sect(71), r = seeded(71)
  for (const d of s.disciples) d.level = 12
  assert.ok(g.fightStage(s, r, 1).error)
  const a = g.fightStage(s, r)
  assert.deepEqual([a.first, a.gained, s.stage, s.stars], [true, 7, 1, [7]])
  const { stone } = s, again = g.fightStage(s, r, 0)
  assert.deepEqual([again.first, again.gained, s.stage, s.stone], [false, 0, 1, stone])
  s.stars = [1]
  assert.equal(g.fightStage(s, r, 0).gained, 6)
  assert.equal(s.stone, stone + 2 * g.starReward(0).stone)
  s.stars = [7, 7, 3]
  s.stage = 3
  const items = s.artifacts.length, { gift } = g.fightStage(s, r)
  assert.equal(gift, g.STAR_GIFTS[0][1])
  assert.equal(s.artifacts.length, items + 1)
  for (const d of s.disciples) d.level = 0
  s.stage = 9
  assert.deepEqual([g.fightStage(s, r).gained, s.stage], [0, 9])
})

test('địa thế: mỗi loại đổi trận đánh đúng như lời tả', () => {
  const duo = (land?: g.LandId, ours: Partial<g.Fighter> = {}, r = 1) => g.battle([fighter('kiem', { hp: 5000, spd: 5, ...ours })], [fighter('kiem', { hp: 5000, spd: 9 })], seeded(r), land)
  assert.equal(duo().events[0].source, 5)
  assert.equal(duo('cong').events[0].source, 0)
  const heat = duo('lua').events.filter(e => e.kind === 'land')
  assert.ok(heat.length > 5 && heat.every(e => e.hits.every(h => h.amount > 0 && h.hp >= 1)))
  const fog = duo('dam')
  assert.equal(fog.events.find(e => e.kind === 'land')!.round, 4)
  assert.ok(fog.events.some(e => e.kind === 'poison') && !duo().events.some(e => e.kind === 'poison'))
  const first = (land: g.LandId | undefined, kind: string, ours: Partial<g.Fighter>) => duo(land, ours).events.find(e => e.source === 0 && e.kind === kind)!.hits[0].amount
  assert.ok(first('kiem', 'skill', {}) > 1.2 * first(undefined, 'skill', {}))
  assert.ok(first('rung', 'skill', { role: 'phap' }) < 0.75 * first(undefined, 'skill', { role: 'phap' }))
  assert.ok(first('suoi', 'heal', { role: 'y', atk: 10 }) > 1.4 * first(undefined, 'heal', { role: 'y', atk: 10 }))
  const stuns = (land?: g.LandId) => Array.from({ length: 60 }, (_, i) => duo(land, { role: 'the' }, i).events.filter(e => e.kind === 'stun').length).reduce((a, b) => a + b)
  assert.ok(stuns('hang') > 1.4 * stuns())
  const total = (land?: g.LandId) => duo(land, { hp: 300 }).events.filter(e => e.source === 0).flatMap(e => e.hits).reduce((n, h) => n + h.amount, 0)
  assert.ok(total('dem') > total())
  assert.ok(g.STAGES.slice(1).every(x => x.land && g.LANDS[x.land]))
})

test('chiến thư: gói rồi mở ra đúng đội cũ, mã hỏng hay bị sửa thì từ chối', () => {
  const s = sect(72), r = seeded(72), [a, b] = s.disciples
  s.stone = s.ore = 1e6
  s.stage = 10
  s.sect = 'Thanh Vân Môn'
  s.formation = 'tamtai'
  s.couples = [[a.id, b.id]]
  g.equip(s, a.id, g.forge(s, r).item!.id)
  g.practice(s, b.id, 'vankiem')
  a.level = 9
  a.body = 2
  s.team[4] = null
  const code = encode(s), guest = decode(code)!
  assert.ok(code.length < 1500 && /^VUT1-[\w-]+$/.test(code))
  assert.deepEqual(g.squad(guest), g.squad(s))
  assert.equal(guest.sect, s.sect)
  assert.equal(encode(guest), code)
  assert.ok(decode(`  ${code.slice(0, 50)}\n${code.slice(50)} `))
  const data = () => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.slice(5).replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0))))
  const pack = (x: unknown) => `VUT1-${btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(x))))}`
  assert.ok(decode(pack(data())))
  const bad: ((x: any) => void)[] = [
    x => { x[0] = '<img src=x onerror=alert(1)>' }, x => { x[1][0][0] = '"><b>' }, x => { x[1][0][11] = 999 }, x => { x[1][0][6] = 1.5 }, x => { x[1][0][5] = 'toString' }, x => { x[1][0][13] = ['kiem', 9, 0] },
    x => { x[1][1][14] = [['vankiem', 1], ['vankiem', 1]] }, x => { x[1] = [null, null, null, null, null] }, x => { x[1].push(x[1][0]) }, x => { x[2] = 'la' }, x => { x[3] = [] }, x => { x[4] = -1 },
  ]
  bad.forEach((f, i) => { const x = data(); f(x); assert.equal(decode(pack(x)), null, `mã sửa thứ ${i}`) })
  for (const x of ['', 'VUT1-', 'chào', code.slice(0, -20), 'VUT1-' + 'A'.repeat(9000)]) assert.equal(decode(x), null)
  const mine = g.newGame(0, r), { stone } = mine
  assert.equal(addDuel(mine, code), null)
  assert.ok(addDuel(mine, code) && addDuel(mine, 'x'))
  const { result } = fightDuel(mine, 0, r)
  assert.deepEqual([result!.win, mine.duels[0].loss, mine.stone], [false, 1, stone])
  assert.ok(fightDuel(mine, 5, r).error)
})

/** Người chơi máy: cứ 10 giây làm hết những việc hợp lý. Trả về phút vượt từng ải. trade: buôn bán ở Tiên Sạn, không thì giữ hết để tự dùng. */
function play(seed: number, hours: number, stages = 10, trade = true, start?: g.State) {
  const r = seeded(seed), s = start ?? g.newGame(0, r), cleared: number[] = [], floors: number[] = []
  let lastTry = -1e9
  for (let t = 10; t < hours * 3600 && s.stage < stages; t += 10) {
    g.tick(s, t * 1000, r)
    if (s.disciples.length < Math.min(9, g.capacity(s)) && s.stone >= g.RECRUIT_COST) {
      g.invite(s, r)
      g.accept(s, [...s.candidates].sort((a, b) => b.rarity - a.rarity)[0].id)
    }
    if (s.stone >= 3000) { // dư dả thì thay người phẩm thấp nhất
      g.invite(s, r)
      const best = [...s.candidates].sort((a, b) => b.rarity - a.rarity)[0]
      const worst = [...s.disciples].sort((a, b) => a.rarity - b.rarity)[0]
      if (best.rarity > worst.rarity && !g.isAway(s, worst.id)) {
        if (g.accept(s, best.id)) { g.dismiss(s, worst.id); g.accept(s, best.id) } // hết chỗ thì đành mất cảnh giới
        else { g.transfer(s, worst.id, best.id); g.dismiss(s, worst.id) }
      }
    }
    if (s.siege && !s.siege.ids.length) g.postBest(s)
    while (s.cases.length) { const free = g.caseInfo(s.cases[0]).choices.flatMap((c, i) => (g.choiceBlock(s, c) ? [] : [i])); g.judge(s, 0, free[Math.floor(r() * free.length)]) }
    s.team = g.autoTeam(s, s.stage < g.STAGES.length ? g.stageEnemies(s.stage, g.hardness(s)) : g.towerEnemies(s.tower, g.hardness(s)))
    s.formation = [...g.FORMATIONS].reverse().find(f => s.stage >= f.stage && (!f.ok || f.ok(g.seated(s))))?.id ?? null
    const jobs: g.Job[] = ['mine', 'field', 'alchemy']
    for (const d of [...s.disciples].sort((a, b) => a.rarity - b.rarity)) {
      if (d.job || g.isAway(s, d.id)) continue
      const job = jobs.filter(j => g.workers(s, j).length < g.slots(s.buildings[j])).sort((a, b) => g.workers(s, a).length - g.workers(s, b).length)[0]
      if (job) g.assign(s, d.id, job)
    }
    if (trade) for (const o of [...s.orders]) {
      if (o.want in g.ELIXIRS && g.orderBlock(s, o)) g.brew(s, o.want as g.ElixirId)
      g.deliver(s, o.guest)
    }
    if (trade && s.market) {
      const c = g.buildCost('hall', s.buildings.hall)
      for (const k of ['ore', 'herb', 'pill'] as g.Ware[]) {
        if (s.stone > 2 * c.stone && s.market.heat[k] <= 0) g.buy(s, k)
        else if (s.stone < c.stone && s.market.heat[k] >= 0 && s[k] > 4 * g.lotOf(s, k) && (k !== 'ore' || s.ore > 2 * c.ore)) g.sell(s, k)
      }
      if (s.stone > 4 * g.rarePrice(s)) g.buyRare(s)
    }
    for (const id of g.recipes(s)) if (id !== 'cuoc' && s.elixirs[id] < 2) g.brew(s, id)
    s.antidote = true
    for (const id of s.team) if (id) g.temper(s, id)
    const saving = trade && s.orders.some(o => o.want === 'pill' && s.pill < o.n)
    for (const id of s.team) if (id) { if (!saving) g.usePills(s, id, 10); const d = g.find(s, id)!; if (g.canBreak(d)) { const x = g.isKiep(d) && s.disciples.find(x => !g.guardBlock(s, d, x)); g.breakthrough(s, id, r, x ? { guard: x.id } : g.isKiep(d) && s.elixirs.kiep ? { elixir: true } : null) } }
    for (const id of s.team) {
      const d = g.find(s, id)
      if (!d) continue
      const arts = g.knownArts(s)
      if (d.running.length < g.artSlots(d)) {
        const rest = arts.filter(a => !d.running.includes(a.id)), fit = rest.find(a => a.element === d.element || d.extra.includes(a.element)) ?? rest[0]
        if (fit) g.practice(s, d.id, fit.id)
      }
      if (s.pill > 200) for (const a of d.running) g.deepen(s, d.id, a)
      if (!d.artifact) { const item = s.artifacts[0] ?? g.forge(s, r).item; if (item) g.equip(s, d.id, item.id) }
      else if (s.ore > 4 * g.enhanceCost(d.artifact)) g.enhance(s, d.artifact.id)
      if (!d.weapon) { const kind = g.weaponOf(d.role), item = s.weapons.find(x => x.kind === kind) ?? g.forgeWeapon(s, kind, r).item; if (item) g.arm(s, d.id, item.id) }
      else if (s.ore > 4 * g.enhanceCost(d.weapon)) g.enhance(s, d.weapon.id)
      if (s.stage && !d.spirit) { const x = s.spirits[0] ?? g.summon(s, r).item; if (x) g.bestow(s, d.id, x.id) }
      else if (d.spirit && s.herb > 4 * g.feedCost(d.spirit)) g.feed(s, d.spirit.id)
    }
    for (const b of ['hall', ...jobs, 'recruit', ...(trade ? ['inn'] : [])] as g.BuildingId[]) g.upgrade(s, b)
    if (t - lastTry >= 60) { lastTry = t; if (g.fightStage(s, r).result?.win) cleared.push(Math.round(t / 60)); if (g.fightTower(s, r).result?.win) floors.push(Math.round(t / 60)) }
    g.SECRET_REALMS.forEach((_, i) => {
      const t = s.trips.find(t => t.realm === i)
      while (t && g.atDoors(t)) {
        const might = (list: (g.Fighter | null)[]) => list.reduce((n, f) => n + (f ? g.power(f) : 0), 0)
        const rank = (d: g.DoorId) => (d === 'thu' ? (might(g.squad({ ...s, team: g.tripTeam(s, t) })) > might(g.doorFoes(s, t)) ? 3 : -1) : d === 'coquan' ? 2 : d === 'ruong' ? 1 : 0)
        const [a, b] = t.rooms[t.step]
        g.enterDoor(s, i, rank(a) >= rank(b) ? 0 : 1, r)
      }
      g.welcome(s, i, s.artifacts.length < 5)
      g.depart(s, i, s.disciples.filter(d => !s.team.includes(d.id) && !g.isAway(s, d.id)).slice(0, 2).map(d => d.id), r)
    })
  }
  return { cleared, floors, s }
}

test('cân bằng: chơi đều tay thì phá đảo được, không quá nhanh cũng không kẹt', () => {
  const ends: number[] = []
  for (const seed of [1, 2, 3, 4, 5, 6]) for (const trade of [true, false]) {
    const m = play(seed, 8, 10, trade).cleared
    console.log(`seed ${seed}, ${trade ? 'buôn bán' : 'tự dùng'}: phút vượt ải`, m.join(' '))
    assert.equal(m.length, 10)
    assert.ok(m[0] <= 10)
    ends.push(m[9])
  }
  // Xét ván ở giữa: đo 800 ván thì giữa là phút 40, nhưng cứ mười ván có hơn một ván may mắn xong trước phút 25.
  assert.ok(ends.sort((a, b) => a - b)[ends.length >> 1] >= 30)
})
test('cân bằng: phần hai dài hơn phần một nhưng vẫn vượt hết được', () => {
  for (const seed of [2, 51]) {
    const m = play(seed, 14, g.PART2).cleared
    assert.equal(m.length, g.PART2)
    assert.ok(m[14] > m[9] + 20)
  }
})
test('cân bằng: phần ba vượt được, nhưng không đi một mạch ngay sau phần hai', () => {
  // Cứ tám ván thì có một ván gặp may đi liền một mạch, nên chỉ đòi đa số
  const runs = [2, 3, 4].map(seed => play(seed, 14, g.PART3).cleared)
  assert.ok(runs.every(m => m.length === g.PART3))
  assert.ok(runs.filter(m => m[19] > m[14] + 20).length >= 2, runs.map(m => m.slice(14).join(' ')).join(' | '))
})

test('truyện có đủ mở đầu, một chương cho mỗi ải và đoạn kết', () => {
  assert.equal(CHAPTERS.length, g.HELL_ENDING + 1)
  // Mã chương nằm trong bản lưu, không được dịch chỗ
  assert.deepEqual([g.ENDING, g.SIDE_ENDING.ma, g.ASCENSION, g.chapterOf(0), g.chapterOf(9), g.chapterOf(10)], [11, 13, 14, 1, 10, 15])
  for (const { title, frames } of CHAPTERS) {
    assert.equal(frames.length, 4, title)
    for (const f of frames) assert.ok(f.cast.length >= 1 && f.cast.length <= 3 && f.cast.some(l => l.text), title)
  }
})

/** Đánh cả trận theo cách chọn chiêu của order; every xem mọi lần được hỏi. */
function command(ours: (g.Fighter | null)[], theirs: (g.Fighter | null)[], seed: number, order: (a: g.Ask) => g.Command | undefined) {
  const turns = g.fight(ours, theirs, seeded(seed))
  let step = turns.next()
  while (!step.done) step = turns.next(order(step.value))
  return step.value
}

test('chọn chiêu: không ra lệnh hoặc lệnh sai luật thì y như tự đánh', () => {
  const ours = [fighter('the'), fighter('kiem'), fighter('phap'), fighter('y'), null], foes = g.stageEnemies(8)
  const auto = g.battle(ours, foes, seeded(5))
  assert.deepEqual(command(ours, foes, 5, () => undefined), auto)
  assert.deepEqual(command(ours, foes, 5, () => ({ move: 'thuong', target: 99 })), auto)
  assert.deepEqual(command(ours, foes, 5, a => ({ move: 'tuyet', target: a.moves[2].wait ? 5 : 42 })), command(ours, foes, 5, a => a.moves[2].targets || a.moves[2].wait ? undefined : { move: 'tuyet' }))
})

test('chọn chiêu: đúng mục tiêu, tuyệt kỹ hồi ba lượt và để dành được', () => {
  const wall = [fighter('kiem', { hp: 1e5, atk: 1, name: 'x' }), fighter('kiem', { hp: 1e5, atk: 1 }), fighter('kiem', { hp: 1e5, atk: 1 })]
  const mine = (e: g.BattleEvent) => e.source === 0
  const waits: number[] = [], res = command([fighter('kiem')], wall, 1, a => { waits.push(a.moves[2].wait); assert.deepEqual(a.moves[0].targets, [5, 6]); return waits.length === 5 ? { move: 'tuyet', target: 6 } : { move: 'thuong', target: 6 } })
  assert.deepEqual(waits.slice(0, 8), [2, 1, 0, 0, 0, 2, 1, 0])
  assert.ok(res.events.filter(mine).every(e => e.hits[0].target === 6))
  assert.equal(res.events.filter(mine).findIndex(e => e.kind === 'skill'), 4)
  const sweep = command([fighter('kiem')], wall, 1, () => ({ move: 'phu', target: 5 })).events.find(mine)!
  assert.deepEqual([sweep.title, sweep.hits.map(h => h.target)], ['Quét kiếm', [5, 6]])
})

test('chọn chiêu: thủ thế, xuyên tâm, châm độc, hồi máu làm đúng như mô tả', () => {
  const brute = [fighter('kiem', { hp: 1e5, atk: 60, spd: 1 })], lost = (move: g.MoveId) => command([fighter('the', { hp: 1e4, def: 0 })], brute, 3, () => ({ move, target: 5 })).events.find(e => e.source === 5 && e.kind === 'attack')!.hits[0].amount
  assert.ok(lost('thu') < 0.6 * lost('thuong'))
  // Thể Tu đứng trước đỡ thay được đòn thường, không đỡ được Xuyên tâm
  const guarded = [fighter('the', { hp: 1e5 }), null, fighter('kiem', { hp: 1e5 })], shot = (move: g.MoveId) => command([fighter('phap', { spd: 99 })], guarded, 2, () => ({ move, target: 7 })).events[0].hits
  assert.ok(shot('thuong').some(h => h.type === 'cover') && !shot('phu').some(h => h.type === 'cover'))
  const needle = command([fighter('y', { spd: 99 })], guarded, 2, a => { assert.deepEqual(a.moves[0].targets, a.units[0].hp < 1 ? [0] : []); return { move: 'phu', target: 5 } }).events[0]
  assert.equal(needle.hits.find(h => h.target === 5)!.status, 'poisoned')
  // Hồi đúng người được chọn, dù người đó không phải người yếu nhất
  const asked: number[] = [], doctors = command([fighter('y'), fighter('y')], [fighter('kiem', { hp: 1e5 })], 4, a => { const to = a.moves[0].targets!.at(-1); if (to === undefined || a.moves[0].wait) return { move: 'thu' }; asked.push(to); return { move: 'thuong', target: to } })
  assert.ok(asked.length > 3)
  assert.deepEqual(doctors.events.filter(e => e.kind === 'heal').map(e => e.hits[0].target), asked)
})

test('địa thế mới: sét đánh người nhiều máu nhất mỗi bên, bùa trấn làm yếu hồi máu', () => {
  const team = [fighter('the'), fighter('kiem', { hp: 1500 })], bolt = g.battle(team, team, seeded(1), 'kiep').events.find(e => e.kind === 'land')!
  assert.deepEqual(bolt.hits.map(h => h.target).sort(), [1, 6])
  const healed = (land?: g.LandId) => g.battle([fighter('the', { hp: 5000 }), null, fighter('y', { hp: 5000 })], [fighter('kiem', { hp: 5000, atk: 200, spd: 20 })], seeded(2), land).events.find(e => e.kind === 'heal')!.hits[0].amount
  assert.ok(Math.abs(healed('thap') / healed() - 0.6) < 0.02)
})

test('thủy triều: hiệp lẻ lợi Pháp Tu và Y Tu, hiệp chẵn lợi Kiếm Tu và Thể Tu, hai bên như nhau', () => {
  for (const role of ['the', 'kiem', 'phap', 'y'] as g.Role[]) {
    const run = (land?: g.LandId) => g.battle([fighter(role, { hp: 1e6, spd: 9 })], [fighter(role, { hp: 1e6, spd: 5 })], () => 0.5, land).events.flatMap(e => e.hits.filter(h => h.type === 'damage').map(h => ({ round: e.round, amount: h.amount })))
    const calm = run(), tide = run('trieu'), caster = role === 'phap' || role === 'y'
    assert.ok(calm.length > 10 && calm.length === tide.length)
    calm.forEach((h, i) => assert.ok(Math.abs(tide[i].amount / h.amount - ((h.round % 2 === 1) === caster ? 1.2 : 1)) < 0.03, `${role} hiệp ${h.round}: ${h.amount} thành ${tide[i].amount}`))
  }
})

test('phần hai: xong ải 10 là có đoạn kết và phi thăng, các ải sau tặng pháp bảo', () => {
  const s = sect(5), r = seeded(5)
  s.stage = g.CORE
  s.stars = Array(g.CORE).fill(1)
  for (const d of s.disciples) { d.level = g.MAX_LEVEL; d.rarity = 4; d.body = 5 }
  s.team = g.autoTeam(s)
  assert.equal(g.ascendBlock(s, s.disciples[0]), null)
  assert.equal(g.nextGoal(s).panel !== 'tower', true)
  // Chưa đánh xong thì chưa ghi gì
  const bout = g.stageBout(s, r) as g.Bout<g.Fought>, before = JSON.stringify(s)
  const result = g.battle(bout.ours, bout.theirs, r, bout.land)
  assert.equal(JSON.stringify(s), before)
  assert.ok(result.win && bout.settle(result).first)
  assert.deepEqual([s.stage, s.artifacts.length, s.artifacts[0].rarity], [11, 1, g.stageGift(10)])
  assert.ok(typeof g.stageBout(s, r, 14) === 'string')
  s.stage = g.STAGES.length
  assert.ok(g.fightStage(s, r).error)
  assert.ok(g.STAR_GIFTS.every(([n]) => n <= 3 * g.STAGES.length))
})

test('phần ba nối vào mà không đụng bản lưu cũ: mã chương, sân khiêu chiến, sao và quà', () => {
  // Người đã xem kết phần hai (mã 20) không mất chương đó, và mã nào cũng chỉ thuộc một chương
  const codes = g.STAGES.map((_, i) => g.chapterOf(i))
  assert.deepEqual([g.FINALE, codes[14], codes[15], codes[19], g.SEA_ENDING], [20, 19, 21, 25, 26])
  assert.equal(new Set([0, ...codes, g.ENDING, ...Object.values(g.SIDE_ENDING), g.ASCENSION, g.FINALE, g.SEA_ENDING, g.HELL_ENDING]).size, g.HELL_ENDING + 1)
  // Sân của chiến thư ghi lại từ trước khi có Thủy triều
  assert.deepEqual([...'abcdefghij'].map(c => duelLand(`VUT1-${c}`)), ['thap', 'rung', 'suoi', 'lua', 'hang', 'kiem', 'dam', 'cong', 'dem', 'kiep'])
  const old = sect(5), r = seeded(5)
  Object.assign(old, { stage: 15, stars: Array(15).fill(7), seen: [...Array(21).keys()], stone: 1e6, ore: 1e6 })
  assert.ok(g.forge(old, r).item)
  for (const d of old.disciples) { d.level = g.MAX_LEVEL; d.rarity = 4; d.body = 5 }
  old.team = g.autoTeam(old)
  const s = g.parseSave(JSON.stringify(old))!
  assert.deepEqual([s.stage, g.starCount(s), s.artifacts.length], [15, 45, 1])
  // Ai đã đủ 45 sao của hai phần đầu vẫn còn một mốc quà phía trước
  assert.ok(g.STAR_GIFTS.at(-1)![0] > 3 * g.PART2)
  const f = g.fightStage(s, r)
  assert.ok(f.first && f.index === 15)
})

test('phần bốn nối vào mà không đụng bản lưu cũ: mã chương, sao, quà, và thưởng không làm vọt cảnh giới', () => {
  // Người đã xem kết phần ba (mã 26) không mất chương đó
  assert.deepEqual([g.SEA_ENDING, g.chapterOf(20), g.chapterOf(24), g.HELL_ENDING], [26, 27, 31, 32])
  assert.ok(!g.COURTS.includes('quen'))
  const old = sect(5), r = seeded(5)
  Object.assign(old, { stage: 20, stars: Array(20).fill(7), seen: [...Array(27).keys()] })
  for (const d of old.disciples) { d.level = g.MAX_LEVEL; d.rarity = 4; d.body = 5 }
  old.team = g.autoTeam(old)
  const s = g.parseSave(JSON.stringify(old))!
  assert.deepEqual([s.stage, g.starCount(s)], [20, 60])
  assert.ok(g.STAR_GIFTS.at(-1)![0] > 3 * g.PART3)
  const f = g.fightStage(s, r)
  assert.ok(f.first && f.index === 20)
  // Cả năm ải cộng lại chưa đủ tu vi cho cấp cuối Luyện Hư
  const gift = [20, 21, 22, 23, 24].reduce((n, i) => n + g.stageReward(i).exp, 0)
  assert.ok(gift < g.expNeed(18), String(gift))
  assert.ok([20, 21, 22, 23, 24].every(i => g.stageReward(i).exp > g.stageReward(i - 1).exp))
})
test('canh quên: cứ ba hiệp thì độc, khiêu khích, vận chiêu của cả hai bên bị xóa', () => {
  const team = [fighter('the', { hp: 1e6, spd: 9 }), fighter('kiem', { hp: 1e6, trick: 'charge', spd: 8 })], foes = [fighter('kiem', { hp: 1e6, trick: 'poison', spd: 5 }), fighter('the', { hp: 1e6, spd: 1 })]
  const wiped = g.battle(team, foes, seeded(3), 'quen').events.filter(e => e.kind === 'land')
  assert.ok(wiped.length >= 3 && wiped.every(e => e.round % 3 === 0 && e.hits.every(h => h.status === 'cured' && h.amount === 0)))
  // Trúng độc ở hiệp 2 thì hiệp 3 không mất máu vì độc nữa
  const poisonAt = (land?: g.LandId) => g.battle(team, foes, seeded(3), land).events.filter(e => e.kind === 'poison').map(e => e.round)
  assert.ok(poisonAt().includes(3) && !poisonAt('quen').includes(3))
})

test('bí cảnh và địa thế đều có đủ nền và tiền cảnh; bí cảnh đủ năm hệ', () => {
  for (const place of [...g.SECRET_REALMS.map(x => x.place), ...g.COURTS]) for (const k of ['bg', 'near', 'ru']) assert.ok(existsSync(new URL(`./assets/art/${k}-${place}.webp`, import.meta.url)), `${k}-${place}`)
  assert.equal(new Set(g.SECRET_REALMS.map(x => x.element)).size, 5)
  assert.ok(g.SECRET_REALMS.every(x => x.tales.length === 4))
})

test('tháp: khóa trước ải 3, càng lên càng khó, vượt tầng nào nhận thưởng tầng đó một lần', () => {
  const r = seeded(11), s = g.newGame(0, r)
  assert.ok(g.fightTower(s, r).error)
  s.stage = g.TOWER_STAGE
  for (const d of s.disciples) d.level = 12
  const might = (f: number) => g.towerEnemies(f).reduce((n, e) => n + g.power(e), 0)
  for (let f = 0; f < 60; f++) assert.ok(might(f + 5) > might(f))
  for (let f = 0; f < 5; f++) assert.equal(g.fightTower(s, r).result?.win, true)
  assert.deepEqual([s.tower, s.stage, s.artifacts.length, s.pill], [5, g.TOWER_STAGE, 1, 5 + 3 + 4 + 5 + 6 + 7])
  s.tower = 200
  assert.equal(g.fightTower(s, r).result?.win, false)
  assert.equal(s.tower, 200)
})

test('tháp: địa thế từ tầng 11, một thủ lĩnh không gặp mãi một nơi, yêu ma nào cũng có tranh', () => {
  const lands = (from: number, step = 1, n = 10) => Array.from({ length: n }, (_, i) => g.towerLand(from + i * step))
  assert.deepEqual(new Set(lands(0)), new Set([undefined]))
  for (const from of [10, 20, 70]) assert.equal(new Set(lands(from)).size, 10)
  for (const boss of [14, 19]) assert.equal(new Set(lands(boss, 10, 10)).size, 10)
  const art = new Set(readdirSync(new URL('./assets/art/', import.meta.url)))
  for (let f = 0; f < 100; f++) for (const e of g.towerEnemies(f)) {
    const name = `mon-${e.kind}${e.elite ? 2 : ''}-${e.element}${e.boss ? '-boss' : ''}`
    assert.ok(art.has(`${name}.webp`) && art.has(`${name}-hurt.webp`), `tầng ${f + 1} thiếu ${name}`)
  }
  const kinds = (from: number, to: number) => { const out = new Set<string>(); for (let f = from; f < to; f++) for (const e of g.towerEnemies(f)) out.add(e.kind + (e.elite ? 2 : '')); return out }
  assert.equal(kinds(0, 9).size, 3)
  const bosses = [9, 19, 29, 39, 49].map(f => g.towerEnemies(f).find(e => e.boss)!.name)
  assert.ok(new Set(bosses).size === 4 && bosses[4] === bosses[0])
  assert.equal(kinds(10, 20).size, 6)
  assert.ok(kinds(20, 29).size === 6 && [...kinds(20, 29)].every(k => k.endsWith('2')))
  const s = sect(5), r = seeded(5)
  s.stage = g.TOWER_STAGE
  s.team = g.autoTeam(s)
  s.tower = 12
  assert.equal((g.towerBout(s, r) as g.Bout<g.Fought>).land, g.towerLand(12))
})

test('bí cảnh: người đi vắng không làm việc, không ra trận, về mới có thưởng', () => {
  const r = seeded(12), s = g.newGame(0, r), [a, b, c] = s.disciples.map(d => d.id)
  assert.ok(g.depart(s, 0, [a], r)) // chưa mở
  s.stage = 2
  s.nextEvent = 1e9
  assert.ok(g.depart(s, 0, [], r))
  assert.ok(g.depart(s, 0, [a, b, c], r)) // phải có người ở nhà
  g.assign(s, a, 'mine')
  assert.equal(g.depart(s, 0, [a, b], r), null)
  assert.ok(g.depart(s, 0, [c], r)) // đã có đoàn
  assert.ok(g.assign(s, a, 'mine'))
  assert.ok(g.dismiss(s, a))
  assert.equal(g.rates(s).stone, 0)
  assert.ok(!s.team.includes(a) && !g.autoTeam(s).includes(a))
  g.tick(s, 599_000, r)
  assert.ok(g.welcome(s, 0, true))
  assert.equal(g.tick(s, 601_000, r).events.length, 1)
  const [trip] = s.trips, herb = s.herb, pill = s.pill
  assert.ok(g.welcome(s, 0, true)) // còn ngã rẽ
  assert.ok(g.enterDoor(s, 0, 2, r).error)
  trip.rooms = [['ruong', 'thu'], ['coquan', 'suoi'], ['suoi', 'thu']]
  assert.equal(g.enterDoor(s, 0, 0, r).error, null)
  assert.equal(g.enterDoor(s, 0, 0, () => 0).error, null)
  assert.ok(Math.abs(trip.share - 1) < 1e-9)
  for (const d of s.disciples) d.exp = 0
  const exp = s.disciples.map(d => d.exp)
  assert.equal(g.enterDoor(s, 0, 0, r).error, null)
  assert.deepEqual(s.disciples.map((d, i) => d.exp > exp[i]), [true, true, false])
  assert.ok(g.enterDoor(s, 0, 0, r).error) // hết ngã rẽ
  const w = g.tripLoot(s, 0, s.disciples.filter(d => d.id !== c), trip.share)
  trip.item = null
  assert.ok(!/[{}]/.test(g.tripTale(s, trip)))
  assert.equal(g.welcome(s, 0, true), null)
  assert.deepEqual([s.herb, s.pill, s.trips.length], [herb + w.herb!, pill + w.pill! + g.pouch(s), 0])
  assert.ok(g.welcome(s, 0, true)) // không nhận hai lần
  assert.ok(s.team.includes(a) && s.team.includes(b))
})

test('bí cảnh: không đuổi được người cuối cùng ở nhà, và nhà trống thì thời gian vẫn trôi', () => {
  const s = g.newGame(0, seeded(5))
  s.stage = 2
  while (s.disciples.length < 2) s.disciples.push(g.makeDisciple(s, seeded(6), 0))
  s.disciples.length = 2
  const [a, b] = s.disciples
  assert.equal(g.depart(s, 0, [a.id], seeded(7)), null)
  assert.equal(g.dismiss(s, b.id), 'Phải có người ở nhà trông cửa')
  s.disciples = [a]
  g.tick(s, 3_600_000, seeded(8))
})

test('nhật ký: ở nhà một mình thì không có chuyện tự cãi nhau, tự giảng đạo cho mình', () => {
  const r = seeded(9), s = g.newGame(0, r)
  s.stage = 2
  const [solo, ...rest] = s.disciples
  assert.equal(g.depart(s, 0, rest.map(d => d.id), r), null)
  s.trips[0].left = 1e9
  for (const trait of Object.keys(g.TRAITS) as g.Trait[]) for (let i = 0; i < 40; i++) {
    solo.trait = trait
    s.nextEvent = 0
    for (const e of g.tick(s, s.last + 1000, r).events) assert.equal(e.text.split(solo.name).length, 2, e.text)
  }
})

test('gợi ý: bảo khố đầy thì không khuyên luyện thêm', () => {
  const r = seeded(3), s = g.newGame(0, r)
  while (s.disciples.length < 5) s.disciples.push(g.makeDisciple(s, r, 0))
  s.team = g.autoTeam(s)
  s.disciples[0].job = 'mine'
  s.stone = s.ore = 1e6
  assert.match(g.nextGoal(s).text, /^Luyện pháp bảo/)
  // Kho toàn khiên, trong đội không còn ai cần khiên
  s.weapons = Array.from({ length: g.VAULT_SIZE }, (_, i) => ({ id: 900 + i, kind: 'thuan', rarity: 0, plus: 0 }))
  for (const d of s.disciples) if (d.role === 'the') d.weapon = s.weapons[0]
  assert.doesNotMatch(g.nextGoal(s).text, /^(Luyện pháp bảo|Sắm vũ khí)/)
})

test('bí cảnh: yêu thú giữ của không có ai hồi máu, kẻo ba người đánh mãi tới hết hiệp', () => {
  for (const p of g.SECRET_REALMS) assert.ok(p.foes.every(([, role]) => role !== 'y'), p.name)
})

/** Tông môn đủ mạnh để có yêu ma kéo tới, đang có một đợt ở nơi cho trước. */
function besieged(at: g.Target, seed = 5) {
  const r = seeded(seed), s = g.newGame(0, r)
  s.stage = 5
  g.tick(s, 1000, r)
  s.siege = { at, left: g.WARN, pack: 0, ids: [] }
  return { s, r }
}
test('công sơn: báo trước, đi vắng cả buổi thì yêu ma vẫn đứng đợi, bản lưu cũ đọc được', () => {
  const r = seeded(3), s = g.newGame(0, r)
  g.tick(s, 3600_000, r)
  assert.equal(s.siege, null) // chưa tới ải SIEGE_STAGE
  s.stage = g.SIEGE_STAGE
  g.tick(s, 7200_000, r)
  assert.equal(s.siege!.left, g.WARN)
  assert.equal(g.nextGoal(s).panel, 'siege')
  g.tick(s, 12 * 3600_000, r)
  assert.ok(s.siege!.left >= g.WARN - 10)
  const { siege, nextSiege, broken, ...old } = s, back = g.parseSave(JSON.stringify(old))!
  assert.deepEqual([back.siege, back.broken], [null, {}])
  assert.ok(siege && nextSiege <= 0 && broken)
})
test('công sơn: yêu ma nào kéo tới cũng là loài riêng và có tranh đúng hệ', () => {
  const { s } = besieged('mine')
  g.STAGES.forEach((_, pack) => {
    for (const e of g.siegeFoes(s, { ...s.siege!, pack })) {
      assert.ok(['bird', 'snake', 'crab'].includes(e.kind) && !e.elite)
      for (const pose of ['', '-hurt']) assert.ok(existsSync(new URL(`./assets/art/mon-${e.kind}-${e.element}${pose}.webp`, import.meta.url)), `thiếu tranh ${e.kind} ${e.element}${pose}`)
    }
  })
})

test('công sơn: bỏ mặc thì nơi đó bị phá, làm chậm đúng một lúc rồi tự lành', () => {
  const { s, r } = besieged('mine')
  g.assign(s, s.disciples[0].id, 'mine')
  const { stone } = g.rates(s)
  s.siege!.left = 1
  g.tick(s, s.last + 1000, r)
  assert.equal(s.siege, null)
  assert.ok(s.broken.mine! > 0 && s.nextSiege > 0)
  assert.ok(Math.abs(g.rates(s).stone / stone - (1 - g.HURT)) < 1e-9)
  // Đi vắng gấp đôi thời gian sửa thì chỉ chậm trong nửa đầu
  const span = s.broken.mine! * 2
  assert.ok(Math.abs(g.rates(s, span).stone / stone - (1 - g.HURT / 2)) < 1e-9)
  s.nextSiege = 1e9
  g.tick(s, s.last + span * 1000, r)
  assert.deepEqual(s.broken, {})
  assert.equal(g.rates(s).stone, stone)
})
test('công sơn: lò rèn và chợ bị phá thì đóng cửa, không trừ tiền', () => {
  const { s, r } = besieged('smith')
  Object.assign(s, { stone: 1e6, ore: 1e6 })
  s.broken = { smith: 60, market: 60 }
  assert.ok(g.forge(s, r).error && g.forgeWeapon(s, 'guom', r).error && g.buy(s, 'ore') && g.sell(s, 'ore') && g.buyRare(s))
  assert.deepEqual([s.stone, s.ore], [1e6, 1e6])
  s.broken = {}
  assert.equal(g.forge(s, r).error, null)
  assert.equal(g.buy(s, 'ore'), null)
})
test('công sơn: cử người giữ thì tới giờ tự đánh, thắng có thưởng đúng một lần', () => {
  const { s, r } = besieged('field'), [a, b] = s.disciples
  for (const d of s.disciples) d.level = 9
  assert.ok(g.siegeBout(s, r) === 'Chưa cử ai ra giữ' && g.post(s, 999))
  for (const d of s.disciples) assert.equal(g.post(s, d.id), null)
  assert.equal(g.post(s, b.id), null) // bấm lần nữa là cho về
  assert.deepEqual([g.isGuard(s, a.id), g.isGuard(s, b.id)], [true, false])
  // Đang giữ mà đi bí cảnh thì không còn tính là người giữ
  assert.equal(g.depart(s, 0, [a.id], r), null)
  assert.equal(g.siegeTeam(s).includes(a.id), false)
  s.trips = []
  assert.equal(g.postBest(s), null)
  const { stone } = s, prize = g.siegeReward(s), mats = Object.values(s.mats).reduce((n, x) => n + x)
  s.siege!.left = 1
  g.tick(s, s.last + 1000, r)
  assert.equal(s.siege, null)
  assert.deepEqual(s.broken, {})
  assert.ok(Math.abs(s.stone - stone - prize.stone) < 1e-6)
  assert.equal(Object.values(s.mats).reduce((n, x) => n + x), mats + 1)
  assert.ok(g.post(s, a.id) && g.postBest(s))
})

test('hai mươi hai cấp chia vào tám cảnh giới lớn, đúng theo tên', () => {
  const names = ['Phàm Nhân', 'Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần', 'Luyện Hư', 'Đại Thừa']
  g.REALMS.forEach((realm, level) => assert.ok(realm.startsWith(names[g.greatRealm(level)]), realm))
})

test('Luyện Hư: bản lưu cũ đã chạm đỉnh thì tu tiếp được, tu vi các cấp cũ không đổi', () => {
  const s = sect(61), [d] = s.disciples, r = () => 0
  Object.assign(d, { level: 15, exp: 0 })
  const raw = JSON.parse(JSON.stringify(s))
  for (const x of raw.disciples) delete x.dao
  const old = g.parseSave(JSON.stringify(raw))!, x = old.disciples[0]
  assert.deepEqual([x.level, x.exp, x.dao], [15, 0, null])
  old.pill = 5
  assert.equal(g.usePills(old, x.id, 5), null)
  assert.equal(x.exp, 5 * g.PILL_EXP)
  x.exp = g.expNeed(15)
  old.stone = g.breakCost(15)
  assert.ok(g.isKiep(x) && g.breakthrough(old, x.id, r).success)
  assert.equal(g.REALMS[x.level], 'Luyện Hư sơ kỳ')
  for (let l = 0; l < 15; l++) assert.equal(g.expNeed(l), Math.round(60 * 1.9 ** l))
  assert.equal(g.insight({ ...x, level: 14 }, 0.4), g.expNeed(14) * 0.4)
  assert.ok(g.insight(x, 0.4) < g.expNeed(16) * 0.4 / 2)
})
test('đạo: tới Đại Thừa mới chọn, chọn một lần, truyền công thì đi theo cảnh giới', () => {
  const s = sect(62), [a, b] = s.disciples
  a.level = g.DAO_LEVEL - 1
  assert.ok(g.chooseDao(s, a.id, 'cong') && !a.dao)
  a.level = g.DAO_LEVEL
  s.disciples.forEach(d => { if (!d.job) d.job = 'mine' })
  assert.match(g.nextGoal(s).text, /chọn đạo/)
  assert.equal(g.chooseDao(s, a.id, 'thu'), null)
  assert.ok(g.chooseDao(s, a.id, 'cong'))
  assert.equal(a.dao, 'thu')
  assert.equal(g.transfer(s, a.id, b.id), null)
  assert.deepEqual([a.level, a.dao, b.level, b.dao], [0, null, g.DAO_LEVEL, 'thu'])
})
test('tu luyện cấp cao: một đêm ngồi không được phần đáng kể của cấp, cấp thấp giữ nguyên', () => {
  const s = g.newGame(0, seeded(1)), d = Object.assign(s.disciples[0], { rarity: 0, trait: 'cantrong', job: null, level: 0 }), low = g.learnRate(s, d)
  d.level = 12
  assert.equal(g.learnRate(s, d), low)
  for (const level of [15, 18, 20]) {
    Object.assign(d, { level, exp: 0 })
    const share = (g.learnRate(s, d) * 12 * 3600) / g.expNeed(level)
    assert.ok(share > 0.2 && share < 0.45, `cấp ${level}: ${share}`)
  }
})
test('đạo trong trận: Thủ đỡ thay ở tiền tuyến, Tâm hồi cả đội khi ra tuyệt kỹ, Công chỉ mạnh tuyệt kỹ', () => {
  const fox = fighter('kiem', { trick: 'leap', spd: 1, atk: 500 })
  const cover = (role: g.Role, dao: g.DaoId | null, front = true) => {
    const x = fighter(role, { dao, atk: 1, hp: 9000 }), y = fighter('y', { atk: 1, hp: 9000 })
    const hits = g.battle(front ? [x, null, y, null, null] : [null, null, y, x, null], [fox], seeded(1)).events.find(e => e.source === 5)!.hits
    const got = hits.find(h => h.type === 'cover')?.amount ?? 0
    return Math.round(100 * got / (got + hits.find(h => h.type === 'damage')!.amount))
  }
  assert.deepEqual([cover('the', null), cover('the', 'thu'), cover('kiem', 'thu'), cover('kiem', null), cover('kiem', 'thu', false)], [45, 65, 20, 0, 0])
  const heals = (dao: g.DaoId | null) => g.battle([fighter('kiem', { dao }), fighter('kiem')], [fighter('kiem', { hp: 9000 })], seeded(2)).events.filter(e => e.source === 0 && e.hits.some(h => h.type === 'heal')).map(e => e.kind)
  assert.equal(heals(null).length, 0)
  assert.ok(heals('tam').length > 0 && heals('tam').every(k => k === 'skill'))
  const s = sect(63), d = s.disciples[1], base = g.combatStats(d), sharp = g.combatStats({ ...d, dao: 'cong' })
  assert.deepEqual([sharp.atk, sharp.hp, Math.round(100 * (sharp.mods!.skill - base.mods!.skill))], [base.atk, base.hp, 50])
})
test('chiến thư mang theo đạo; đội chưa có đạo thì mã y như bản cũ, đạo sai cấp thì từ chối', () => {
  const s = sect(64), [a, b] = s.disciples, plain = encode(s)
  const data = (code: string) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.slice(5).replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0))))
  const pack = (x: unknown) => `VUT1-${btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(x))))}`
  assert.ok(data(plain)[1].every((x: unknown[]) => x.length === 15))
  Object.assign(a, { level: 20, dao: 'tam' })
  Object.assign(b, { level: 19, dao: 'cong', weapon: { id: 9, kind: g.weaponOf(b.role), rarity: 1, plus: 0 } })
  const code = encode(s), guest = decode(code)!
  assert.deepEqual([guest.disciples[0].dao, guest.disciples[1].dao, guest.disciples[1].weapon?.rarity, guest.disciples[2].dao], ['tam', 'cong', 1, null])
  assert.deepEqual(g.squad(guest), g.squad(s))
  assert.equal(encode(guest), code)
  for (const f of [(x: any) => { x[1][0][11] = 18 }, (x: any) => { x[1][0][17] = 'toString' }, (x: any) => { x[1][0][11] = 22 }]) { const x = data(code); f(x); assert.equal(decode(pack(x)), null) }
})
test('cân bằng: sau phần ba vẫn còn cảnh giới để tu, chưa chạm đỉnh trong 16 giờ', () => {
  const top = Math.max(...play(2, 16, 99).s.disciples.map(d => d.level))
  assert.ok(top > 16 && top < g.MAX_LEVEL, `cao nhất cấp ${top}`)
})

test('bản sao lưu: đọc lại đúng như cũ, từ chối tệp hỏng và chữ lẫn mã trang', () => {
  const r = seeded(9), s = sect(9)
  s.stage = 6
  s.team = g.autoTeam(s)
  for (let i = 0; i < 6; i++) { g.fightStage(s, r); g.fightTower(s, r); g.tick(s, s.last + 600_000, r) }
  const text = JSON.stringify(s)
  assert.deepEqual(g.parseBackup(text), JSON.parse(text))
  for (const bad of ['', '{}', 'null', text.slice(0, -5)]) assert.equal(g.parseBackup(bad), null)
  const forged = (change: (x: any) => void) => { const x = JSON.parse(text); change(x); return g.parseBackup(JSON.stringify(x)) }
  assert.equal(forged(x => { x.disciples[0].name = '<img src=x onerror=alert(1)>' }), null)
  assert.equal(forged(x => { x.log[0].text = '<b>hả' }), null)
  assert.equal(forged(x => { x.disciples[0].id = '" onclick="alert(1)' }), null)
  assert.equal(forged(x => { x.bonds = { '"><script>': 1 } }), null)
  assert.equal(forged(x => { x.disciples[0].role = 'khong-co' }), null)
})

test('đại hội: mỗi tuần một luật, đội phạm luật không vào sân, thắng đủ năm vòng mới có cúp, sang tuần thì làm lại', () => {
  const mon = new Date(2027, 0, 4, 0, 1).getTime(), sun = new Date(2027, 0, 3, 23, 59).getTime()
  assert.equal(g.weekOf(mon), g.weekOf(sun) + 1)
  assert.equal(g.weekOf(mon), g.weekOf(new Date(2027, 0, 10, 23, 59).getTime()))
  const s = sect(5), r = seeded(9)
  assert.ok(typeof g.meetBout({ ...s, stage: 2 }, r) === 'string')
  s.stage = 12
  for (let week = 100; week < 110; week++) {
    s.meet = { week, won: 0, cups: 0, team: null }
    const rule = g.meetRule(week), team = () => g.seated({ ...s, team: g.meetTeam(s) }).flatMap(d => d ?? [])
    assert.notEqual(rule, g.meetRule(week + 1))
    for (let k = 0; k < g.MEET_ROUNDS; k++) assert.ok(g.meetEnemies(s, k).length >= 3)
    assert.ok(team().length && !g.meetBlock(rule, team()), rule.id)
  }
  s.meet = { week: 100, won: 0, cups: 0, team: null } // 100 chia hết cho 5: luật ba người
  s.team = s.disciples.slice(0, 5).map(d => d.id)
  const main = [...s.team]
  assert.equal(main.length, 5)
  s.meet.team = [...main]
  assert.match(g.meetBout(s, r) as string, /phạm luật/)
  s.meet.team = [...main.slice(0, 2), 99999, null, null] // người đã rời phái thì để trống
  const had = s.artifacts.length, win = () => (g.meetBout(s, r) as g.Bout<g.Fought>).settle({ win: true, events: [], rounds: 1, fallen: 0, size: 2 })
  for (let k = 0; k < g.MEET_ROUNDS; k++) { assert.equal(s.meet.cups, 0); win() }
  assert.deepEqual([s.meet.won, s.meet.cups, s.artifacts.length], [5, 1, had + 1])
  assert.deepEqual(s.team, main) // đấu Đại Hội không đụng đội vượt ải
  assert.deepEqual(s.meet.team, [...main.slice(0, 2), null, null, null])
  s.disciples[0].level = g.ASCEND_LEVEL
  assert.equal(g.ascend(s, s.disciples[0], 'phucdia', seeded(1)).meet.team, null) // đời sau đánh số lại từ đầu
  const old = JSON.parse(JSON.stringify(s))
  delete old.meet.team
  assert.equal(g.parseSave(JSON.stringify(old))!.meet.team, null)
  assert.equal(typeof g.meetBout(s, r), 'string')
  s.trips = []
  g.tick(s, s.last + 1000, r)
  assert.deepEqual([s.meet.won, s.meet.cups, s.meet.week, s.meet.team], [0, 1, g.weekOf(s.last), null])
})

test('bia công đức: đủ mốc mới nhận, mỗi bậc một lần, bản lưu cũ nhận được ngay, phi thăng không mất', () => {
  const s = sect(5)
  for (const f of g.FEATS) assert.ok(f.steps.every((n, i) => n > (f.steps[i - 1] ?? 0)), f.id)
  assert.equal(new Set(g.FEATS.map(f => f.id)).size, g.FEATS.length)
  assert.ok(g.claimFeat(s, 'ai'))
  s.stage = 11
  const gift = g.featGift(s, 'ai'), { stone, herb } = s
  assert.equal(g.claimFeat(s, 'ai'), null)
  assert.deepEqual([s.stone - stone, s.herb - herb], [gift.stone, gift.herb])
  assert.equal(g.claimFeat(s, 'ai'), null)
  assert.ok(g.claimFeat(s, 'ai')) // mới qua ải 11, bậc ba cần ải 15
  s.disciples[0].level = g.ASCEND_LEVEL
  const next = g.ascend(s, s.disciples[0], 'phucdia', seeded(1))
  assert.equal(next.feats.ai, 2)
  const old = JSON.parse(JSON.stringify(s))
  delete old.feats
  assert.ok(g.featsDue(g.parseSave(JSON.stringify(old))!).some(f => f.id === 'ai'))
  // Mốc cuối phải có thật trong game
  const last = (id: g.FeatId) => g.FEATS.find(f => f.id === id)!.steps.at(-1)!
  assert.ok(last('ai') === g.STAGES.length && last('sao') === 3 * g.STAGES.length && last('canh') === g.MAX_LEVEL && last('sung') <= Object.keys(g.SPIRITS).length && last('nha') === Object.keys(g.BUILDINGS).length)
})
