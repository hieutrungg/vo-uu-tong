import test from 'node:test'
import assert from 'node:assert/strict'
import { BATTLE_MELODY, BATTLE_RIFF, KIEP_MELODY, MARKET_ARP, MARKET_MELODY, RATE, SECT_ARP, SECT_MELODY, SOUNDS, STORY_ARP, STORY_MELODY, arrange, flute, loop, pluck, read, sample } from './audio.ts'
const TRACKS = ['sect', 'story', 'market', 'kiep', 'finale', 'battle', 'boss', 'battle-bien', 'boss-bien', 'battle-am', 'boss-am'] as const

/** Cao độ đo bằng tự tương quan, nội suy parabol. */
function pitch(o: Float32Array, guess: number): number {
  const from = Math.round(RATE * 0.25), size = 6000, lo = Math.floor(RATE / guess * 0.8), hi = Math.ceil(RATE / guess * 1.25)
  const score = (lag: number) => { let s = 0; for (let i = 0; i < size; i++) s += o[from + i] * o[from + i + lag]; return s }
  let best = lo
  const all = new Map<number, number>()
  for (let l = lo - 1; l <= hi + 1; l++) { all.set(l, score(l)); if (l >= lo && l <= hi && all.get(l)! > all.get(best)!) best = l }
  const a = all.get(best - 1)!, b = all.get(best)!, c = all.get(best + 1) ?? score(best + 1)
  return RATE / (best + (a - c) / (2 * (a - 2 * b + c)))
}

test('đàn tranh và sáo đúng cao độ', () => {
  for (const f of [110, 146.8, 293.7, 440, 587.3, 740, 987.8]) for (const [name, o] of [['đàn', pluck(f)], ['sáo', flute(f, 1)]] as const) {
    const cents = 1200 * Math.log2(pitch(o, f) / f)
    assert.ok(Math.abs(cents) < 12, `${name} ${f}Hz lệch ${cents.toFixed(1)} cent`)
  }
})

test('mỗi ô nhịp đủ 4 phách và các bè dài bằng nhau', () => {
  for (const [score, bars] of [[SECT_MELODY, 16], [SECT_ARP, 16], [BATTLE_MELODY, 8], [BATTLE_RIFF, 8], [STORY_MELODY, 8], [STORY_ARP, 8], [MARKET_MELODY, 8], [MARKET_ARP, 8], [KIEP_MELODY, 8]] as const) {
    const list = score.split('|')
    assert.equal(list.length, bars)
    for (const bar of list) assert.equal(bar.trim().split(/\s+/).reduce((s, t) => s + +(t.split(':')[1] ?? 1), 0), 4, bar)
  }
  assert.throws(() => read('4:1', 'zheng'))
  for (const track of TRACKS) for (let p = 0; p < 3; p++) {
    const { beats, notes } = arrange(track, p)
    assert.ok(notes.every((n, i) => n.at >= (notes[i - 1]?.at ?? 0) && n.at < beats), track)
  }
})

test('mọi âm đều sạch: không NaN, không vỡ, không lách tách ở hai đầu', () => {
  const notes = [...Object.values(SOUNDS).flat(), ...TRACKS.flatMap(t => [0, 1].flatMap(p => arrange(t, p).notes))]
  for (const key of new Set(notes.map(n => `${n.inst}|${n.midi}`))) {
    const [inst, midi] = key.split('|'), o = sample(inst as 'zheng', +midi, 0.5)
    assert.ok(o.every(v => Math.abs(v) <= 1.0001), key)
    assert.ok(Math.abs(o[o.length - 1]) < 0.01, `${key} cuối ${o[o.length - 1]}`)
  }
})

test('tiếng thác và lò lửa lặp không hở chỗ nối', () => {
  for (const place of ['water', 'fire'] as const) {
    const o = loop(place), jump = Math.abs(o[0] - o[o.length - 1]), most = o.reduce((m, v, i) => Math.max(m, Math.abs(v - (o[i - 1] ?? v))), 0)
    assert.ok(o.every(v => Math.abs(v) <= 1.0001) && jump <= most, place)
  }
})
