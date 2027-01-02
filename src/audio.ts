// Toàn bộ âm thanh được tổng hợp bằng code: nhạc cụ là hàm thuần trả về mẫu âm, bản nhạc là chuỗi số ngũ cung.
export const RATE = 32000
const TAU = Math.PI * 2
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

// ---------- Nhạc cụ ----------
function hiss(seed: number) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; return seed / 2 ** 31 }
}
const blank = (sec: number) => new Float32Array(Math.ceil(sec * RATE))
/** Đưa đỉnh về 1 và vuốt êm đoạn cuối để không có tiếng lách tách. */
function finish(o: Float32Array, tail = 0.03): Float32Array {
  let peak = 1e-6
  for (const v of o) peak = Math.max(peak, Math.abs(v))
  const n = Math.min(o.length, Math.round(tail * RATE))
  for (let i = 0; i < o.length; i++) o[i] *= Math.min(1, (o.length - 1 - i) / n) / peak
  return o
}
/** Lọc dải thông; tần số tâm thay đổi theo thời gian (0 đến 1). */
function band(o: Float32Array, center: (p: number) => number, q: number, seed: number): Float32Array {
  const noise = hiss(seed)
  let low = 0, mid = 0
  for (let i = 0; i < o.length; i++) {
    const f = 2 * Math.sin(Math.PI * Math.min(0.16, center(i / o.length) / RATE))
    low += f * mid
    mid += f * (noise() - low - q * mid)
    o[i] = mid
  }
  return o
}

/** Đàn tranh: dây gảy theo thuật toán Karplus-Strong. */
export function pluck(freq: number, sec = 3): Float32Array {
  const o = blank(sec), noise = hiss(Math.round(freq * 7))
  // Bộ lọc trễ đúng `soft` mẫu; phần lẻ của chu kỳ bù bằng bộ lọc thông tất để không lệch cao độ.
  const soft = Math.min(0.5, Math.max(0.12, 90 / freq)), period = RATE / freq - soft
  const n = Math.floor(period - 0.3), frac = period - n, c = (1 - frac) / (1 + frac)
  const keep = 10 ** (-3 / (freq * Math.min(5, 900 / freq + 1.6)))
  const raw = Float32Array.from({ length: n }, noise), line = new Float32Array(n)
  // Gảy gần cầu đàn (1/7 dây) và làm mềm móng gảy
  for (let i = 0, y = 0; i < n; i++) { y += 0.38 * (raw[i] - raw[(i + n - Math.round(n / 7)) % n] - y); line[i] = y }
  let last = 0, ax = 0, ay = 0
  for (let i = 0; i < o.length; i++) {
    const x = line[i % n]
    o[i] = x
    const y = keep * ((1 - soft) * x + soft * last)
    last = x
    line[i % n] = ay = c * (y - ay) + ax
    ax = y
  }
  return finish(o, 0.3)
}
/** Sáo trúc: ít bồi âm, hơi thở ở đầu nốt, rung dần khi ngân. */
export function flute(freq: number, sec: number): Float32Array {
  const o = blank(sec + 0.14), air = band(blank(sec + 0.14), () => freq * 2, 0.35, Math.round(freq))
  let phase = 0
  for (let i = 0; i < o.length; i++) {
    const t = i / RATE, sway = Math.min(1, Math.max(0, (t - 0.3) / 0.6))
    const env = Math.min(1, t / 0.07) * Math.min(1, (sec + 0.14 - t) / 0.16) * (0.86 + 0.14 * Math.sin(Math.PI * Math.min(1, t / sec)))
    phase += (TAU * freq * (1 - 0.018 * Math.exp(-t / 0.03) + 0.006 * sway * Math.sin(TAU * 5.1 * t))) / RATE
    o[i] = env * (Math.sin(phase) + 0.26 * Math.sin(2 * phase) + 0.14 * Math.sin(3 * phase) + 0.04 * Math.sin(4 * phase) + air[i] * (0.05 + 0.3 * Math.exp(-t / 0.05)))
  }
  return finish(o)
}
/** Kim loại: mỗi bồi âm là [tỉ lệ, độ lớn, thời gian ngân, thời gian nở]. */
function metal(freq: number, sec: number, parts: number[][]): Float32Array {
  const o = blank(sec)
  parts.forEach(([ratio, amp, ring, bloom = 0], k) => {
    const w = (TAU * freq * ratio) / RATE
    if (w > 3) return
    // Nhân dồn thay cho gọi Math.exp và Math.sin ở từng mẫu, kẻo lần đầu phát một tiếng chuông là khựng cả trận đánh
    const fade = Math.exp(-1 / (ring * RATE)), open = Math.exp(-1 / ((bloom || 0.0007) * RATE)), turn = 2 * Math.cos(w)
    for (let i = 0, level = amp, shut = 1, past = Math.sin(k - w), wave = Math.sin(k); i < o.length && level > 1e-4; i++, level *= fade, shut *= open) {
      o[i] += level * (1 - shut) * wave
      const next = turn * wave - past
      past = wave
      wave = next
    }
  })
  return finish(o, 0.2)
}
const bell = (f: number) => metal(f, 5, [[0.5, 0.5, 2.6], [1, 1, 1.9], [1.006, 0.6, 1.8], [1.19, 0.45, 1.2], [1.5, 0.25, 0.9], [2, 0.5, 0.8], [2.74, 0.25, 0.4], [3.76, 0.12, 0.2]])
const chime = (f: number) => metal(f, 2.4, [[1, 1, 0.8], [2.76, 0.4, 0.35], [5.4, 0.15, 0.12]])
const gong = (f: number) => metal(f, 4.5, [[1, 1, 1.8], [1.47, 0.7, 1.5, 0.05], [2.09, 0.6, 1.3, 0.12], [2.56, 0.5, 1.1, 0.2], [3.41, 0.45, 0.9, 0.25], [4.3, 0.35, 0.8, 0.3], [5.77, 0.25, 0.6, 0.3], [7.1, 0.2, 0.5, 0.3]])
const clang = (f: number) => metal(f, 1.2, [[1, 1, 0.25], [1.83, 0.8, 0.2], [2.41, 0.7, 0.3], [3.9, 0.5, 0.12], [5.2, 0.3, 0.06]])
function drum(freq: number): Float32Array {
  const o = blank(0.9), skin = band(blank(0.9), () => freq * 5, 0.9, 11)
  let phase = 0
  for (let i = 0; i < o.length; i++) {
    const t = i / RATE
    phase += (TAU * freq * (1 + 0.9 * Math.exp(-t / 0.03))) / RATE
    o[i] = Math.min(1, t / 0.002) * ((Math.sin(phase) + 0.3 * Math.sin(1.59 * phase)) * Math.exp(-t / 0.2) + skin[i] * 1.2 * Math.exp(-t / 0.02))
  }
  return finish(o)
}
function wood(freq: number): Float32Array {
  const o = blank(0.16)
  for (let i = 0; i < o.length; i++) { const t = i / RATE; o[i] = Math.min(1, t / 0.001) * (Math.sin(TAU * freq * t) + 0.5 * Math.sin(TAU * freq * 2.57 * t) * Math.exp(-t / 0.01)) * Math.exp(-t / 0.03) }
  return finish(o)
}
function gust(sec: number, center: (p: number) => number, q: number, shape: (p: number) => number): Float32Array {
  const o = band(blank(sec), center, q, 5)
  for (let i = 0; i < o.length; i++) o[i] *= shape(i / o.length)
  return finish(o)
}
function bird(freq: number): Float32Array {
  const o = blank(0.75)
  let phase = 0
  for (let i = 0; i < o.length; i++) {
    const t = i / RATE, k = Math.floor(t / 0.15), p = (t % 0.15) / 0.15
    phase += (TAU * freq * (1 + 0.12 * Math.sin(k * 2.1) + 0.16 * Math.sin(Math.PI * p))) / RATE
    o[i] = k === 3 ? 0 : Math.sin(phase) * Math.sin(Math.PI * Math.min(1, p / 0.7)) ** 2 * (p < 0.7 ? 1 : 0)
  }
  return finish(o)
}
/** Nước bắn: tiếng ào ngắn rồi một chùm bọt, mỗi bọt là một nốt vút lên. */
function splash(freq: number): Float32Array {
  const o = gust(0.5, p => freq * (3 - 2 * p), 0.7, p => Math.exp(-7 * p) * Math.min(1, p * 60)), pick = hiss(Math.round(freq))
  for (let b = 0; b < 9; b++) {
    const from = Math.round((0.03 + 0.035 * b) * RATE), f = freq * (1.4 + 0.5 * pick()), n = Math.round(0.05 * RATE)
    for (let i = 0, phase = 0; i < n; i++) { phase += (TAU * f * (1 + 0.9 * (i / n))) / RATE; o[from + i] += 0.4 * Math.sin(phase) * Math.sin(Math.PI * (i / n)) }
  }
  return finish(o)
}
/** Tiếng nổ lép bép, thưa dần: lửa, đá lăn, sét. rough là số tiếng nổ mỗi giây lúc đầu. */
function crackle(sec: number, center: (p: number) => number, rough: number, fall: number): Float32Array {
  const o = band(blank(sec), center, 0.5, 23), chance = hiss(41)
  let pop = 0
  for (let i = 0; i < o.length; i++) {
    const p = i / o.length
    if (chance() * 0.5 + 0.5 < (rough / RATE) * (1 - p)) pop = 1
    pop *= 0.996
    o[i] *= Math.min(1, i / 60) * Math.exp(-fall * p) * (0.35 + 2 * pop)
  }
  return finish(o)
}
/** Tiếng gầm: âm trầm rè, cao độ vút lên rồi hạ xuống. */
function growl(freq: number): Float32Array {
  const o = band(blank(0.8), p => freq * (5 + 6 * Math.sin(Math.PI * p)), 0.4, 31)
  let phase = 0
  for (let i = 0; i < o.length; i++) {
    const p = i / o.length
    phase += (TAU * freq * (0.8 + 0.6 * Math.sin(Math.PI * p ** 0.7))) / RATE
    o[i] = Math.sin(Math.PI * p ** 0.6) * (Math.tanh(3 * Math.sin(phase) + 2 * Math.sin(phase * 0.5)) + 0.8 * o[i]) * (0.7 + 0.3 * Math.sin(TAU * 27 * (i / RATE)))
  }
  return finish(o)
}
/** Lưỡi kiếm ngân: sáng, dài, không trầm như chuông. */
const ring = (f: number) => metal(f, 1.6, [[1, 0.7, 0.5], [1.51, 0.5, 0.45, 0.01], [2.32, 0.6, 0.4], [3.14, 0.5, 0.3, 0.02], [4.61, 0.3, 0.2]])

const INSTRUMENTS = {
  zheng: { gain: 0.44, make: (m: number) => pluck(hz(m)) },
  flute: { gain: 0.1, make: (m: number, sec: number) => flute(hz(m), sec) },
  bell: { gain: 0.2, make: (m: number) => bell(hz(m)) },
  chime: { gain: 0.13, make: (m: number) => chime(hz(m)) },
  gong: { gain: 0.32, make: (m: number) => gong(hz(m)) },
  clang: { gain: 0.16, make: (m: number) => clang(hz(m)) },
  drum: { gain: 0.5, make: (m: number) => drum(hz(m)) },
  wood: { gain: 0.2, make: (m: number) => wood(hz(m)) },
  bird: { gain: 0.03, make: (m: number) => bird(hz(m)) },
  wind: { gain: 0.05, make: () => gust(9, p => 260 + 240 * Math.sin(Math.PI * p), 0.15, p => Math.sin(Math.PI * p) ** 2) },
  slash: { gain: 0.3, make: (m: number) => gust(0.26, p => hz(m) * (0.5 + 1.6 * p), 0.45, p => Math.sin(Math.PI * p ** 0.6) ** 2) },
  paper: { gain: 0.16, make: () => gust(0.2, p => 2600 + 1500 * p, 0.9, p => Math.sin(Math.PI * p) * (0.6 + 0.4 * Math.sin(p * 40))) },
  sweep: { gain: 0.3, make: (m: number) => gust(0.55, p => hz(m) * (0.4 + 1.8 * Math.sin(Math.PI * p)), 0.4, p => Math.sin(Math.PI * p ** 0.7) ** 2) },
  ring: { gain: 0.12, make: (m: number) => ring(hz(m)) },
  water: { gain: 0.26, make: (m: number) => splash(hz(m)) },
  fire: { gain: 0.34, make: (m: number) => crackle(0.6, p => hz(m) * (1 + 2 * Math.exp(-6 * p)), 90, 4) },
  rock: { gain: 0.42, make: (m: number) => crackle(0.5, p => hz(m) * (1.6 - p), 50, 6) },
  thunder: { gain: 0.5, make: (m: number) => crackle(1.5, p => hz(m) * (0.5 + 9 * Math.exp(-14 * p)), 60, 4) },
  growl: { gain: 0.26, make: (m: number) => growl(hz(m)) },
}
export type Instrument = keyof typeof INSTRUMENTS
export const sample = (i: Instrument, midi: number, sec: number) => INSTRUMENTS[i].make(midi, sec)
export const loudness = (i: Instrument) => INSTRUMENTS[i].gain

// ---------- Bản nhạc ----------
/** at và len tính bằng phách; vel là lực đánh. */
export interface Note { at: number; inst: Instrument; midi: number; len: number; vel: number }
const DEGREE: Record<string, number> = { 1: 0, 2: 2, 3: 4, 5: 7, 6: 9 }
const HOME = 62 // cung Rê
/** Đọc giản phổ ngũ cung: "6,:.5" là nốt 6 thấp một quãng tám, dài nửa phách; "0" là lặng. */
export function read(score: string, inst: Instrument, vel = 1, shift = 0): Note[] {
  let at = 0
  return score.split(/[\s|]+/).filter(Boolean).flatMap(token => {
    const [, d, marks, beats] = token.match(/^([012356])([',]*)(?::([\d.]+))?$/) ?? (() => { throw new Error(`Nốt sai: ${token}`) })()
    const len = +(beats ?? 1), start = at
    at += len
    if (d === '0') return []
    const octave = [...marks].reduce((n, m) => n + (m === "'" ? 12 : -12), 0)
    return [{ at: start, inst, midi: HOME + DEGREE[d] + octave + shift, len, vel }]
  })
}
/** Mỗi ký tự là một nốt móc kép: D mạnh, d nhẹ, dấu chấm là lặng. */
const beat = (pattern: string, inst: Instrument, midi: number, vel: number): Note[] =>
  [...pattern].flatMap((c, i) => (c === '.' ? [] : [{ at: i / 4, inst, midi, len: 1, vel: vel * (c === 'D' ? 1 : 0.5) }]))
const later = (notes: Note[], at: number) => notes.map(n => ({ ...n, at: n.at + at }))
/** Vuốt dây, ngón đặc trưng của đàn tranh. */
const sweep = (at: number, from: number, count: number, step: number, vel: number): Note[] =>
  Array.from({ length: Math.abs(count) }, (_, i) => {
    const k = from + (count < 0 ? -i : i), scale = [0, 2, 4, 7, 9]
    return { at: at + i * step, inst: 'zheng', midi: HOME + 12 * Math.floor(k / 5) + scale[((k % 5) + 5) % 5], len: 1, vel: vel * (0.6 + 0.4 * (i / Math.abs(count))) }
  })

export const SECT_MELODY = [
  "3:1.5 5:.5 6:1 1':1 | 5:3 0:1 | 6:1 5:.5 3:.5 2:1 3:1 | 2:3 0:1",
  "1:1.5 2:.5 3:1 5:1 | 6:3 0:1 | 5:1 3:.5 2:.5 1:1 6,:1 | 1:3 0:1",
  "6:1.5 1':.5 2':1 1':1 | 6:2 5:1 3:1 | 5:1 6:.5 5:.5 3:1 2:1 | 3:3 0:1",
  "2:1 3:.5 5:.5 3:1 2:1 | 1:1 2:1 6,:2 | 5,:1 6,:.5 1:.5 2:1 3:1 | 1:3 0:1",
].join(' | ')
const ARP = {
  I: '1,:.5 5,:.5 1:.5 2:.5 3:.5 2:.5 1:1', vi: '6,,:.5 3,:.5 6,:.5 1:.5 2:.5 1:.5 6,:1',
  V: '5,,:.5 2,:.5 5,:.5 6,:.5 2:.5 6,:.5 5,:1', ii: '2,:.5 6,:.5 2:.5 3:.5 5:.5 3:.5 2:1',
}
export const SECT_ARP = (['I', 'V', 'ii', 'V', 'I', 'vi', 'V', 'I', 'vi', 'I', 'V', 'vi', 'ii', 'vi', 'V', 'I'] as const).map(k => ARP[k]).join(' | ')
export const BATTLE_MELODY = [
  "6:1 6:.5 1':.5 2':1 1':.5 6:.5 | 5:.5 6:.5 5:.5 3:.5 2:1 3:1 | 6:1 1':.5 2':.5 3':1 2':.5 1':.5 | 2':1 1':.5 2':.5 6:2",
  "3':1 2':.5 3':.5 2':.5 1':.5 6:1 | 1':.5 2':.5 1':.5 6:.5 5:1 3:1 | 2:.5 3:.5 5:.5 6:.5 5:.5 3:.5 2:.5 3:.5 | 6,:1 3:1 6:2",
].join(' | ')
const RIFF = { a: '6,,:.5 6,:.5 6,,:.5 3,:.5 6,,:.5 6,:.5 5,:.5 3,:.5', b: '5,,:.5 5,:.5 5,,:.5 2,:.5 5,,:.5 5,:.5 3,:.5 2,:.5', c: '3,,:.5 3,:.5 3,,:.5 6,:.5 3,,:.5 3,:.5 5,:.5 6,:.5' }
export const BATTLE_RIFF = (['a', 'b', 'a', 'a', 'a', 'b', 'c', 'a'] as const).map(k => RIFF[k]).join(' | ')

const chords = (keys: string) => keys.split(' ').map(k => ARP[k as keyof typeof ARP]).join(' | ')
/** Truyện: sáo thủ thỉ. Phường Thị: đàn nhảy nhót. Độ kiếp: giai điệu trầm, chậm, chờ sét. */
export const STORY_MELODY = "3:2 5:1 6:1 | 5:3 0:1 | 6:1 1':1 6:1 5:1 | 3:3 0:1 | 2:2 3:1 5:1 | 3:2 2:1 1:1 | 6,:1 1:1 2:1 3:1 | 1:3 0:1"
export const STORY_ARP = chords('I V vi I ii I V I')
export const MARKET_MELODY = "5:.5 5:.5 6:.5 5:.5 3:1 5:1 | 6:.5 1':.5 6:.5 5:.5 3:2 | 2:.5 3:.5 5:.5 3:.5 2:1 1:1 | 2:.5 3:.5 2:.5 1:.5 6,:2 | 1:.5 1:.5 2:.5 3:.5 5:1 3:1 | 5:.5 6:.5 1':.5 6:.5 5:2 | 3:.5 5:.5 3:.5 2:.5 1:1 2:1 | 1:3 0:1"
export const MARKET_ARP = chords('I vi ii vi I V vi I')
export const KIEP_MELODY = '6,:3 1:1 | 3:2 2:2 | 6,:3 5,:1 | 6,:4 | 6:2 5:1 3:1 | 2:2 3:2 | 5,:1 6,:1 1:1 2:1 | 6,:4'

/** Trận ở Long Cung (bien) và Địa Phủ (am) cùng giai điệu, khác nhạc cụ. */
type Mood = '' | '-bien' | '-am'
export type Track = 'sect' | 'story' | 'market' | 'kiep' | 'finale' | `${'battle' | 'boss'}${Mood}`
const BPM: Record<string, number> = { sect: 66, story: 72, market: 112, kiep: 88, finale: 76, battle: 132, boss: 146 }
const bpm = (track: Track) => BPM[track.split('-')[0]]
/** Các nốt của một lượt; mỗi lượt đổi nhạc cụ để nghe lâu không chán. */
export function arrange(track: Track, pass: number): { beats: number; notes: Note[] } {
  const done = (beats: number, notes: Note[]) => ({ beats, notes: notes.sort((a, b) => a.at - b.at) })
  const bars = (n: number, pattern: string, inst: Instrument, midi: number, vel: number) => Array.from({ length: n }, (_, bar) => later(beat(pattern, inst, midi, vel), bar * 4)).flat()
  if (track === 'story') return done(32, [
    ...read(STORY_ARP, 'zheng', 0.3),
    ...read(STORY_MELODY, pass % 2 ? 'zheng' : 'flute', 0.75),
    ...[0, 16].map((at): Note => ({ at, inst: 'bell', midi: 50, len: 4, vel: 0.3 })),
  ])
  if (track === 'market') return done(32, [
    ...read(MARKET_ARP, 'zheng', 0.35),
    ...read(MARKET_MELODY, pass % 2 ? 'flute' : 'zheng', 0.8, pass % 2 ? 12 : 0),
    ...bars(8, 'D.d.D.ddD.d.D.d.', 'wood', 79, 0.6),
    ...bars(8, '....D.......D...', 'drum', 50, 0.3),
    ...[12, 28].map((at): Note => ({ at, inst: 'chime', midi: 86, len: 1, vel: 0.6 })),
  ])
  if (track === 'kiep') return done(32, [
    ...read(KIEP_MELODY, 'zheng', 0.7, -3),
    ...(pass % 2 ? read(KIEP_MELODY, 'flute', 0.6, 9) : []),
    ...[0, 1, 2, 3].flatMap(k => bars(1, ['D.......D.......', 'D...d...D...d...', 'D.d.D.d.D.d.D.d.', 'DdddDdddDdddDddd'][k], 'drum', 33, 0.75).flatMap(n => [n, { ...n, at: n.at + 16 }]).map(n => ({ ...n, at: n.at + k * 4 }))),
    ...[0, 16].map((at): Note => ({ at, inst: 'gong', midi: 43, len: 4, vel: 0.5 })),
    { at: 14 + (pass % 3) * 4, inst: 'thunder', midi: 45, len: 2, vel: 0.35 },
  ])
  if (track === 'finale') return done(64, [
    ...read(SECT_ARP, 'zheng', 0.45),
    ...read(SECT_MELODY, 'zheng', 0.75),
    ...read(SECT_MELODY, 'flute', 0.8, pass % 2 ? 0 : 12),
    ...bars(16, 'D.......d...d...', 'drum', 38, 0.45),
    ...[0, 16, 32, 48].map((at): Note => ({ at, inst: 'bell', midi: 50, len: 4, vel: 0.5 })),
    ...[0, 32].map((at): Note => ({ at, inst: 'gong', midi: 50, len: 4, vel: 0.35 })),
    ...sweep(63, -5, 11, 0.09, 0.45),
  ])
  if (track === 'sect') {
    const lead = pass % 3
    const notes = [
      ...read(SECT_ARP, 'zheng', lead === 2 ? 0.55 : 0.4),
      ...(lead === 0 ? read(SECT_MELODY, 'zheng', 0.9) : lead === 1 ? read(SECT_MELODY, 'flute', 0.95) : []),
      ...sweep(63, -5, 11, 0.09, 0.35),
      ...[0, 32].map((at): Note => ({ at, inst: 'bell', midi: 50, len: 4, vel: 0.5 })),
      ...[0, 8, 16, 24, 32, 40, 48, 56].map((at): Note => ({ at, inst: 'wind', midi: 60, len: 8, vel: 1 })),
      ...[6, 21, 27, 45, 58].map((at, i): Note => ({ at: at + pass % 2, inst: 'bird', midi: 96 + ((i * 5 + pass) % 7), len: 1, vel: 0.5 + (i % 3) * 0.25 })),
    ]
    return { beats: 64, notes: notes.sort((a, b) => a.at - b.at) }
  }
  const boss = track.startsWith('boss'), shift = boss ? -3 : 0, lead = pass % 2
  const notes = [
    ...read(BATTLE_RIFF, 'zheng', 0.42, shift),
    ...read(BATTLE_MELODY, 'zheng', lead ? 0.45 : 0.75, shift),
    ...(lead ? read(BATTLE_MELODY, 'flute', 0.8, shift + 12) : []),
    ...Array.from({ length: 8 }, (_, bar) => [
      ...later(beat(bar % 4 === 3 ? 'D..dD..dD.ddDddd' : 'D..d..D.d.D...d.', 'drum', 36, 0.75), bar * 4),
      ...later(beat('....D.......D..d', 'wood', 79, 0.6), bar * 4),
    ]).flat(),
    ...(boss || !lead ? [{ at: 0, inst: 'gong', midi: 48 + shift, len: 4, vel: 0.5 } satisfies Note] : []),
    ...(track.endsWith('-bien') ? [0, 1, 2, 3, 4, 5, 6, 7].flatMap(bar => [hit(bar * 4 + 1.5, 'chime', 86 + shift, 0.5), hit(bar * 4 + 3.5, 'water', 62 + (bar % 3) * 3, 0.3)]) : []),
    ...(track.endsWith('-am') ? [0, 1, 2, 3].flatMap(k => [hit(k * 8, 'gong', 38 + shift, 0.6), hit(k * 8 + 6, 'bell', 50 + shift, 0.35)]) : []),
  ]
  return { beats: 32, notes: notes.sort((a, b) => a.at - b.at) }
}

// ---------- Tiếng động (at và len tính bằng giây) ----------
const hit = (at: number, inst: Instrument, midi: number, vel = 1, len = 0.4): Note => ({ at, inst, midi, len, vel })
const SFX = {
  tap: [hit(0, 'wood', 84, 1.3)],
  no: [hit(0, 'wood', 67, 1.4), hit(0.1, 'wood', 62, 1.4)],
  page: [hit(0, 'paper', 60)],
  boom: [hit(0, 'drum', 36), hit(0, 'gong', 50, 0.35)],
  build: [hit(0, 'wood', 70), hit(0.16, 'wood', 70), hit(0.32, 'wood', 74), hit(0.5, 'chime', 86, 0.8)],
  pill: [hit(0, 'chime', 81, 0.6), hit(0.09, 'chime', 86, 0.7)],
  rise: [...sweep(0, -5, 16, 0.045, 0.9), hit(0.75, 'bell', 74, 0.9), hit(0.75, 'drum', 38, 0.7)],
  fail: [hit(0, 'zheng', 62), hit(0.18, 'zheng', 57), hit(0.36, 'zheng', 50), hit(0.36, 'drum', 34, 0.6)],
  invite: [hit(0, 'chime', 74), hit(0.12, 'chime', 78), hit(0.24, 'chime', 81), hit(0.36, 'chime', 86), hit(0.5, 'bell', 62, 0.5)],
  forge: [hit(0, 'clang', 76), hit(0.24, 'clang', 76, 0.8), hit(0.48, 'clang', 81), hit(0.66, 'chime', 90, 0.8)],
  melt: [hit(0, 'slash', 60, 0.7), hit(0.1, 'clang', 62, 0.5)],
  study: [hit(0, 'paper', 60), hit(0.15, 'zheng', 69, 0.8), hit(0.3, 'zheng', 74, 0.8)],
  // Mỗi chiêu một tiếng, tên theo moveOf trong src/strike.ts. Phát lúc xuất chiêu; tiếng trúng đòn là hit-<hệ>.
  'the-thuong': [hit(0, 'slash', 65, 0.5), hit(0.1, 'drum', 45, 0.7)],
  'the-phu': [hit(0, 'slash', 60, 0.7), hit(0.1, 'drum', 38), hit(0.19, 'drum', 33, 0.8), hit(0.12, 'rock', 57, 0.7)],
  'the-tuyet': [hit(0, 'bell', 50, 1.1), hit(0, 'drum', 36, 0.8), hit(0.12, 'gong', 45, 0.4)],
  'kiem-thuong': [hit(0, 'slash', 86, 0.8), hit(0.08, 'ring', 86, 0.5)],
  'kiem-phu': [hit(0, 'sweep', 79), hit(0.06, 'ring', 81, 0.6), hit(0.14, 'slash', 84, 0.5)],
  'kiem-tuyet': [hit(0, 'ring', 74, 1.2), hit(0, 'slash', 91, 0.7), hit(0.14, 'gong', 50, 0.5), hit(0.14, 'drum', 33)],
  'phap-thuong': [hit(0, 'zheng', 81, 0.5), hit(0.06, 'zheng', 86, 0.5), hit(0, 'sweep', 74, 0.4)],
  'phap-phu': [hit(0, 'flute', 93, 0.9, 0.12), hit(0.08, 'slash', 96, 0.9), hit(0.1, 'ring', 93, 0.4)],
  'phap-tuyet': [...sweep(0, 0, 9, 0.022, 0.7), hit(0.02, 'sweep', 67, 0.8), hit(0.2, 'thunder', 48, 0.5)],
  'y-thuong': [hit(0, 'chime', 81, 0.7), hit(0.08, 'chime', 86, 0.7), hit(0.16, 'chime', 90, 0.7)],
  'y-phu': [hit(0, 'ring', 98, 0.4), hit(0.06, 'ring', 100, 0.4), hit(0.12, 'ring', 103, 0.4), hit(0.2, 'water', 60, 0.5)],
  'y-tuyet': [hit(0, 'chime', 74, 0.7), hit(0.07, 'chime', 78, 0.7), hit(0.14, 'chime', 81, 0.7), hit(0.21, 'chime', 86, 0.8), hit(0.1, 'flute', 86, 1, 0.7)],
  'hit-kim': [hit(0, 'clang', 79, 0.9), hit(0, 'drum', 45, 0.4)],
  'hit-moc': [hit(0, 'wood', 58, 1.6), hit(0.05, 'wood', 63, 1.2), hit(0, 'paper', 60, 0.8)],
  'hit-thuy': [hit(0, 'water', 64), hit(0, 'drum', 43, 0.35)],
  'hit-hoa': [hit(0, 'fire', 69), hit(0, 'drum', 41, 0.4)],
  'hit-tho': [hit(0, 'rock', 60), hit(0, 'drum', 36, 0.6)],
  crit: [hit(0, 'ring', 91, 0.7), hit(0.03, 'gong', 62, 0.35)],
  cover: [hit(0, 'clang', 67, 0.8), hit(0, 'drum', 43, 0.5)],
  thunder: [hit(0, 'thunder', 52, 1.2), hit(0.02, 'drum', 31, 0.8)],
  poison: [hit(0, 'water', 52, 0.7), hit(0.12, 'water', 57, 0.5)],
  charge: [hit(0, 'sweep', 55), hit(0.1, 'drum', 36, 0.5), hit(0.26, 'drum', 38, 0.7), hit(0.42, 'drum', 41, 0.9)],
  rage: [hit(0, 'growl', 45), hit(0.05, 'drum', 33, 0.8)],
  start: [hit(0, 'gong', 48, 0.8), hit(0, 'drum', 36), hit(0.2, 'drum', 36, 0.7), hit(0.35, 'drum', 38)],
  guard: [hit(0, 'bell', 57, 0.7), hit(0, 'drum', 43, 0.4)],
  stun: [hit(0, 'bell', 86, 0.5), hit(0.1, 'bell', 85, 0.4)],
  reflect: [hit(0, 'clang', 88, 0.7)],
  fall: [hit(0, 'drum', 31, 0.9)],
  win: [...sweep(0, -5, 18, 0.05, 1), hit(0.9, 'gong', 50, 0.9), hit(0.9, 'drum', 38), hit(0.95, 'flute', 81, 1, 0.3), hit(1.28, 'flute', 83, 1, 0.3), hit(1.6, 'flute', 86, 1, 1.3)],
  lose: [hit(0, 'gong', 45, 0.6), hit(0.2, 'flute', 71, 1, 0.5), hit(0.75, 'flute', 69, 1, 0.5), hit(1.3, 'flute', 64, 1, 1.4)],
} satisfies Record<string, Note[]>
export type Sound = keyof typeof SFX
export const SOUNDS: Record<Sound, Note[]> = SFX

// ---------- Phát ----------
const KEY = 'vo-uu-tong-am-thanh'
/** Mức chung, chọn để mở hết cỡ cũng không vỡ tiếng. */
export const LEVEL = 0.95
export const prefs = { music: 0.7, sfx: 0.85, place: 0.5, mute: false }
let ctx: AudioContext | undefined, buses: Record<'music' | 'sfx' | 'place' | 'master', GainNode>
const buffers = new Map<string, AudioBuffer>()
let wanted: Track = 'sect', over: Track | undefined, song: { track: Track; out: GainNode; start: number; pass: number; i: number; beats: number; notes: Note[] } | undefined
const lastPlayed = new Map<Sound, number>()
/** Chỗ bài tông môn đang dở, để mở Phường Thị một lát rồi quay lại thì nghe tiếp chứ không nghe lại từ đầu. */
let rest = { pass: 0, i: 0 }

/** Dựng dây nối âm thanh; tách riêng để kiểm tra được bằng OfflineAudioContext. */
export function wire(c: BaseAudioContext): typeof buses {
  const gain = (to: AudioNode) => { const g = c.createGain(); g.connect(to); return g }
  const limiter = c.createDynamicsCompressor()
  limiter.threshold.value = -12
  limiter.ratio.value = 12
  limiter.attack.value = 0.001
  limiter.connect(c.destination)
  const master = gain(limiter), hall = c.createConvolver()
  // Tiếng vang sơn cốc
  const echo = c.createBuffer(2, Math.ceil(c.sampleRate * 2.6), c.sampleRate)
  for (const side of [0, 1]) {
    const data = echo.getChannelData(side), noise = hiss(side + 3)
    for (let i = 0, y = 0; i < data.length; i++) { y += 0.35 * (noise() - y); data[i] = y * Math.exp((-5.5 * i) / data.length) }
  }
  hall.buffer = echo
  hall.connect(master)
  const out = { master, music: gain(master), sfx: gain(master), place: gain(master) }
  for (const [bus, amount] of [[out.music, 0.5], [out.sfx, 0.22]] as const) { const send = gain(hall); send.gain.value = amount; bus.connect(send) }
  return out
}
function bufferOf(c: BaseAudioContext, n: Note, sec: number): AudioBuffer {
  const key = `${n.inst}-${n.midi}-${n.inst === 'flute' ? sec.toFixed(2) : ''}`
  let buffer = buffers.get(key)
  if (!buffer) {
    const data = sample(n.inst, n.midi, sec)
    buffer = c.createBuffer(1, data.length, RATE)
    buffer.getChannelData(0).set(data)
    buffers.set(key, buffer)
  }
  return buffer
}
export function strike(c: BaseAudioContext, out: AudioNode, n: Note, when: number, sec: number) {
  const src = c.createBufferSource(), g = c.createGain()
  src.buffer = bufferOf(c, n, sec)
  g.gain.value = n.vel * INSTRUMENTS[n.inst].gain
  // Nốt đàn dài thì nhấn dây cho rung
  if (n.inst === 'zheng' && sec > 1.2) for (let i = 0; i < 6; i++) src.playbackRate.linearRampToValueAtTime(i % 2 ? 1 : 1.012, when + 0.45 + i * 0.1)
  src.connect(g).connect(out)
  src.start(when)
}

function applyVolume() {
  if (!ctx) return
  buses.music.gain.setTargetAtTime(prefs.music ** 1.5, ctx.currentTime, 0.03)
  buses.sfx.gain.setTargetAtTime(prefs.sfx ** 1.5, ctx.currentTime, 0.03)
  buses.place.gain.setTargetAtTime(prefs.place ** 1.5, ctx.currentTime, 0.03)
  buses.master.gain.setTargetAtTime(prefs.mute ? 0 : LEVEL, ctx.currentTime, 0.03)
}
export function setPrefs(change: Partial<typeof prefs>) {
  Object.assign(prefs, change)
  localStorage.setItem(KEY, JSON.stringify(prefs))
  applyVolume()
  showMute()
}
function showMute() {
  for (const b of document.querySelectorAll<HTMLElement>('[data-mute]')) b.textContent = muteLabel()
}

function pump() {
  if (ctx?.state !== 'running') return
  const now = ctx.currentTime, next = over ?? wanted
  if (song?.track !== next) {
    if (song) {
      const old = song.out
      if (song.track === 'sect') rest = song
      old.gain.setTargetAtTime(0, now, 0.35)
      setTimeout(() => old.disconnect(), 3000)
    }
    const out = ctx.createGain(), { pass, i } = next === 'sect' ? rest : { pass: 0, i: 0 }, part = arrange(next, pass)
    out.connect(buses.music)
    song = { track: next, out, start: now + 0.25 - (part.notes[i]?.at ?? 0) * (60 / bpm(next)), pass, i, ...part }
  }
  const spb = 60 / bpm(song.track)
  for (;;) {
    if (song.i >= song.notes.length) {
      if (now + 0.5 < song.start + song.beats * spb) return
      song.start += song.beats * spb
      song.i = 0
      Object.assign(song, arrange(song.track, ++song.pass))
    }
    const n = song.notes[song.i], when = song.start + n.at * spb
    if (when > now + 0.5) return
    song.i++
    // Trang bị khựng lâu thì bỏ nốt trễ, không dồn lại đánh một lượt
    if (when > now - 0.1) strike(ctx, song.out, { ...n, vel: n.vel * (0.88 + Math.random() * 0.24) }, Math.max(now, when + Math.random() * 0.012), n.len * spb)
  }
}

export function music(track: Track) { wanted = track; pump() }
/** Nhạc riêng của một trang hay một chương truyện, đè lên nhạc nền. Gọi không kèm bài thì trả lại nhạc nền. */
export function overlay(track?: Track) { over = track; pump() }

// ---------- Tiếng nơi chốn ----------
const PLACES = {
  water: () => band(blank(5), p => 900 + 250 * Math.sin(TAU * 3 * p), 1.1, 71),
  fire: () => crackle(5, () => 420, 14, 0),
}
export type Place = keyof typeof PLACES
/** Đoạn lặp được: hòa phần đuôi vào phần đầu để chỗ nối không nghe thấy. */
export function loop(place: Place): Float32Array {
  const o = PLACES[place](), n = RATE, body = o.slice(n)
  for (let i = 0; i < n; i++) { const k = i / n; body[body.length - n + i] = body[body.length - n + i] * Math.sqrt(1 - k) + o[i] * Math.sqrt(k) }
  let peak = 1e-6
  for (const v of body) peak = Math.max(peak, Math.abs(v))
  return body.map(v => v / peak)
}
const places = new Map<Place, GainNode>()
/** Đứng gần thác hay lò lửa bao nhiêu thì nghe rõ bấy nhiêu, từ 0 tới 1. */
export function near(levels: Record<Place, number>) {
  if (ctx?.state !== 'running') return
  for (const place of Object.keys(levels) as Place[]) {
    let g = places.get(place)
    if (!g) {
      if (!levels[place]) continue
      const data = loop(place), src = ctx.createBufferSource()
      src.buffer = ctx.createBuffer(1, data.length, RATE)
      src.buffer.getChannelData(0).set(data)
      src.loop = true
      g = ctx.createGain()
      g.gain.value = 0
      src.connect(g).connect(buses.place)
      src.start()
      places.set(place, g)
    }
    g.gain.setTargetAtTime(levels[place] * (place === 'water' ? 0.16 : 0.3), ctx.currentTime, 0.4)
  }
}
export function play(name: Sound) {
  if (ctx?.state !== 'running' || prefs.mute || !prefs.sfx) return
  const now = ctx.currentTime
  if (now - (lastPlayed.get(name) ?? -1) < 0.05) return
  lastPlayed.set(name, now)
  for (const n of SOUNDS[name]) strike(ctx, buses.sfx, n, now + n.at, n.len)
}

/** Tổng hợp sẵn các tiếng, mỗi nhịp một nốt, để lần đầu ra chiêu không khựng hình. */
export function warm(names: Sound[]) {
  const c = ctx, notes = names.flatMap(n => SOUNDS[n])
  const next = () => { const n = notes.pop(); if (!c || !n) return; bufferOf(c, n, n.len); setTimeout(next, 8) }
  next()
}

/** Trình duyệt chỉ cho phát tiếng sau cú chạm đầu tiên của người chơi. */
export function initAudio() {
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) ?? '{}')) } catch { /* cài đặt hỏng thì dùng mặc định */ }
  const wake = () => {
    if (!ctx) { ctx = new AudioContext(); buses = wire(ctx); applyVolume() }
    if (ctx.state !== 'running') void ctx.resume().then(pump)
  }
  for (const e of ['pointerup', 'keydown']) addEventListener(e, wake, true)
  document.addEventListener('visibilitychange', () => { if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume()) })
  document.addEventListener('click', e => { if ((e.target as HTMLElement).closest?.('[data-mute]')) setPrefs({ mute: !prefs.mute }) })
  setInterval(pump, 120)
  showMute()
}
export const muteLabel = () => (prefs.mute ? 'Bật tiếng' : 'Tắt tiếng')
/** Chỉ để kiểm tra trên trình duyệt. */
export const audioState = () => ({ state: ctx?.state, track: song?.track, pass: song?.pass, i: song?.i, buffers: buffers.size })
