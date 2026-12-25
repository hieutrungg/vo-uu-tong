import test from 'node:test'
import assert from 'node:assert/strict'
import * as g from './game.ts'
import { CHAPTERS } from './story.ts'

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
  delete old.seen
  old.stage = s.stage = 10
  s.seen = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, g.ENDING]
  for (const d of old.disciples) { delete d.artifact; delete d.art; delete d.arts }
  assert.deepEqual(g.parseSave(JSON.stringify(old)), JSON.parse(JSON.stringify(s)))
})

test('pháp bảo không bị nhân đôi hay thất lạc', () => {
  const r = seeded(7), s = g.newGame(0, r)
  s.stone = s.ore = 1e6
  const a = g.forge(s, r).item!, b = g.forge(s, r).item!, [d, e] = s.disciples
  const count = () => g.allArtifacts(s).length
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

test('công pháp: phải vượt ải mới có, khác hệ còn nửa, đổi không mất tầng', () => {
  const s = g.newGame(0, seeded(8)), d = s.disciples[0]
  assert.ok(g.practice(s, d.id, 'thanhmoc'))
  s.stage = 2
  s.pill = 10
  d.element = 'moc'
  assert.equal(g.practice(s, d.id, 'thanhmoc'), null)
  assert.equal(g.deepen(s, d.id), null)
  assert.equal(s.pill, 0)
  assert.ok(g.deepen(s, d.id))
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

/** Người chơi máy: cứ 10 giây làm hết những việc hợp lý. Trả về phút vượt từng ải. */
function play(seed: number, hours: number): number[] {
  const r = seeded(seed), s = g.newGame(0, r), cleared: number[] = []
  let lastTry = -1e9
  for (let t = 10; t < hours * 3600 && s.stage < 10; t += 10) {
    g.tick(s, t * 1000, r)
    if (s.disciples.length < Math.min(9, g.capacity(s)) && s.stone >= g.RECRUIT_COST) {
      g.invite(s, r)
      g.accept(s, [...s.candidates].sort((a, b) => b.rarity - a.rarity)[0].id)
    }
    if (s.stone >= 3000) { // dư dả thì thay người phẩm thấp nhất
      g.invite(s, r)
      const best = [...s.candidates].sort((a, b) => b.rarity - a.rarity)[0]
      const worst = [...s.disciples].sort((a, b) => a.rarity - b.rarity)[0]
      if (best.rarity > worst.rarity) { g.dismiss(s, worst.id); g.accept(s, best.id) }
    }
    s.team = g.autoTeam(s)
    const jobs: g.Job[] = ['mine', 'field', 'alchemy']
    for (const d of [...s.disciples].sort((a, b) => a.rarity - b.rarity)) {
      if (d.job) continue
      const job = jobs.filter(j => g.workers(s, j).length < g.slots(s.buildings[j])).sort((a, b) => g.workers(s, a).length - g.workers(s, b).length)[0]
      if (job) g.assign(s, d.id, job)
    }
    for (const id of s.team) if (id) { g.usePills(s, id, 10); if (g.canBreak(g.find(s, id)!)) g.breakthrough(s, id, r) }
    for (const id of s.team) {
      const d = g.find(s, id)
      if (!d) continue
      const arts = g.knownArts(s)
      if (arts.length && !d.art) g.practice(s, d.id, (arts.find(a => a.element === d.element) ?? arts[0]).id)
      if (s.pill > 200) g.deepen(s, d.id)
      if (!d.artifact) { const item = s.artifacts[0] ?? g.forge(s, r).item; if (item) g.equip(s, d.id, item.id) }
      else if (s.ore > 4 * g.enhanceCost(d.artifact)) g.enhance(s, d.artifact.id)
    }
    for (const b of ['hall', ...jobs, 'recruit'] as g.BuildingId[]) g.upgrade(s, b)
    if (t - lastTry >= 60) { lastTry = t; if (g.fightNext(s, r).result?.win) cleared.push(Math.round(t / 60)) }
  }
  return cleared
}

test('cân bằng: chơi đều tay thì phá đảo được, không quá nhanh cũng không kẹt', () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const m = play(seed, 8)
    console.log(`seed ${seed}: phút vượt ải`, m.join(' '))
    assert.equal(m.length, 10)
    assert.ok(m[0] <= 10 && m[9] >= 25)
  }
})

test('truyện có đủ mở đầu, một chương cho mỗi ải và đoạn kết', () => {
  assert.equal(CHAPTERS.length, g.ENDING + 1)
  for (const { title, frames } of CHAPTERS) {
    assert.equal(frames.length, 4, title)
    for (const f of frames) assert.ok(f.cast.length >= 1 && f.cast.length <= 3 && f.cast.some(l => l.text), title)
  }
})
