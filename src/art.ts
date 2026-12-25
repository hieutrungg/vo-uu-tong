// Toàn bộ hình ảnh là SVG sinh bằng code, dùng chung cho Phaser và giao diện HTML.
import type { ArtifactKind, BuildingId, Element, Enemy, Look, Role } from './game.ts'

export const INK = '#1e1b1a'
export const ELEMENT_COLOR: Record<Element, string> = { kim: '#c9a24a', moc: '#5f9a5c', thuy: '#4f8fb5', hoa: '#c9543b', tho: '#a07a4c' }
const PALE: Record<Element, string> = { kim: '#f2e3b3', moc: '#cfe3c0', thuy: '#cbe2ee', hoa: '#f3c9b8', tho: '#e3d0b0' }
const HAIR = ['#2a2424', '#4a3228', '#6b6f7a', '#7a2f2a', '#ded8cc', '#2f3b56']

/** Bộ lọc làm nét viền rung nhẹ như nét cọ. */
const svg = (w: number, h: number, body: string, defs = '', view = `0 0 ${w} ${h}`, wobble = 2.4) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${view}"><defs><filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="${wobble}"/></filter>${defs}</defs><g filter="url(#ink)" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`

export const dataUri = (s: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`

const P = (d: string, fill = 'none', w = 2.4, stroke = INK, extra = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`
const wash = (d: string, fill: string, opacity = 0.3) => `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`
const oval = (x: number, y: number, rx: number, ry: number, fill: string, w = 0, extra = '') =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${w ? `stroke="${INK}" stroke-width="${w}"` : ''} ${extra}/>`

// ---------- Nhân vật chibi (khung 120x160, chân ở y=150) ----------
const HAIR_BACK = [
  'M28 52C20 92 26 112 36 118L84 118C94 112 100 92 92 52Z',
  'M30 50C24 78 30 88 40 90L80 90C90 88 96 78 90 50Z',
  'M34 50C28 70 32 80 42 82L78 82C88 80 92 70 86 50ZM78 30C104 34 112 70 98 112C94 92 90 70 76 48Z',
  'M30 54C16 80 18 106 26 122C34 112 36 100 40 86L80 86C84 100 86 112 94 122C102 106 104 80 90 54Z',
]
const BANGS = [
  'M28 60C24 26 46 14 60 14C76 14 96 26 92 60C88 50 82 44 76 40C74 48 68 50 62 40C56 50 48 52 44 42C36 46 32 52 28 60Z',
  'M28 60C24 26 46 14 60 14C76 14 96 26 92 60C86 46 74 38 54 36C44 40 34 48 28 60Z',
  'M28 58C26 24 46 14 60 14C76 14 94 24 92 58C88 44 78 38 66 34L60 48L54 34C42 38 32 44 28 58Z',
  'M28 62C22 26 46 12 60 14C78 12 98 26 92 62L84 46L76 52L68 40L58 50L50 40L42 52L36 46Z',
]
const WEAPON: Record<Role, string> = {
  the: P('M84 104C84 96 110 96 110 104C110 124 104 134 97 138C90 134 84 124 84 104Z', '#8c6a4b', 2.6) + P('M97 101L97 132M88 112L106 112', 'none', 1.8, '#e3c98f'),
  kiem: P('M92 118L112 58L117 54L117 61L98 120Z', '#e4ecec', 2) + P('M88 114L103 120', 'none', 4.5, '#8a5a32') + P('M94 118L90 130', 'none', 4, INK),
  phap: P('M99 138L99 72', 'none', 3.6, '#5e4030') + P('M99 72C90 68 90 56 99 48C108 56 108 68 99 72Z', '#7fd0c4', 2) + oval(97, 60, 2.4, 4, '#e8fffa'),
  y: P('M99 98C92 98 92 107 97 109C86 112 86 130 99 130C112 130 112 112 101 109C106 107 106 98 99 98Z', '#d6a24a', 2.2) + P('M91 111C97 114 103 113 107 111', 'none', 2.4, '#b3402e') + P('M99 98L99 93', 'none', 3, '#5e4030'),
}
export type Mood = 'calm' | 'happy' | 'angry' | 'shock' | 'sad'
const LADLE = P('M99 138L99 84', 'none', 4, '#8a5a32') + P('M88 74C88 90 110 90 110 74Z', '#b9c2c4', 2.4)
function chibi(look: Look, role: Role, element: Element, mood: Mood = 'calm', prop = WEAPON[role]): string {
  const hair = HAIR[look.hairColor], robe = ELEMENT_COLOR[element], pale = PALE[element]
  const lashes = look.female ? P('M41 62L37 59M79 62L83 59', 'none', 1.8) : ''
  const eye = (x: number) =>
    mood === 'happy' ? P(`M${x - 6} 68Q${x} 58 ${x + 6} 68`, 'none', 2.6)
    : mood === 'shock' ? oval(x, 65, 7.5, 8.5, '#fff', 2) + oval(x, 65, 2, 2.4, INK) :
    oval(x, 66, 4.6, 6.4, INK) + oval(x + 1.4, 63.4, 1.7, 2.1, '#fff') + oval(x, 69, 2.4, 1.6, robe, 0, 'opacity=".8"')
  const topper = [
    look.female ? P('M46 18C38 4 50 2 54 14M74 18C82 4 70 2 66 14', hair, 2.2) : P('M52 16C50 2 70 2 68 16Z', hair, 2.2) + P('M50 15L70 15', 'none', 4, robe),
    P('M50 16C46 0 74 0 70 16Z', hair, 2.2) + P('M42 8L78 12', 'none', 2.6, '#d6a24a'),
    P('M32 40Q60 28 88 40', 'none', 4.5, robe) + P('M88 40C98 44 100 54 96 62', 'none', 3, robe),
    look.female ? oval(84, 32, 5, 5, '#e79aa2', 1.6) + oval(90, 38, 4, 4, '#f3c4c4', 1.6) + oval(84, 32, 1.6, 1.6, '#d6a24a') : P('M54 16C48 4 60 6 60 12C62 2 72 6 66 16Z', hair, 2.2),
  ][look.accessory]
  return oval(60, 150, 30, 6, INK, 0, 'opacity=".16"')
    + P(HAIR_BACK[look.hair], hair, 2.4)
    + P('M50 134L48 149L58 149L58 134M62 134L62 149L72 149L70 134', '#3a3230', 2)
    + P('M46 92C38 108 32 126 30 140C44 146 76 146 90 140C88 126 82 108 74 92Z', robe, 2.6)
    + wash('M46 92C38 108 32 126 30 140C38 143 46 144 52 144C48 126 48 108 54 92Z', '#fff', 0.24)
    + wash('M34 130C46 137 74 137 87 130L90 140C76 146 44 146 30 140Z', INK, 0.14)
    + P('M54 92L60 110L66 92L62 90L58 90Z', '#fbf7ee', 1.8)
    + P('M60 110L58 142', 'none', 1.6)
    + P('M42 112Q60 120 78 112L79 119Q60 127 41 119Z', pale, 1.8)
    + P('M56 119C52 128 52 134 54 138M61 119C64 126 65 132 64 136', 'none', 2.4, pale)
    + prop
    + P('M46 94C36 98 26 112 24 126C30 131 38 130 42 126C44 116 48 108 50 102Z', robe, 2.4)
    + P('M74 94C84 98 94 108 100 120C96 128 88 130 82 126C78 116 74 108 70 102Z', robe, 2.4)
    + oval(32, 128, 4.6, 4.2, '#fbe3d0', 1.8) + oval(92, 124, 4.6, 4.2, '#fbe3d0', 1.8)
    + P('M30 56C28 80 42 92 60 92C78 92 92 80 90 56C90 34 76 24 60 24C44 24 30 34 30 56Z', '#fdeadb', 2.4)
    + oval(41, 76, 6, 3.4, '#f2a08c', 0, 'opacity=".55"') + oval(79, 76, 6, 3.4, '#f2a08c', 0, 'opacity=".55"')
    + eye(47) + eye(73) + lashes
    + (mood === 'shock' ? P('M99 46C95 52 95 57 99 58C103 57 103 52 99 46Z', '#9fd4ea', 1.6) : mood === 'sad' ? P('M42 74C39 79 39 84 42 85C45 84 45 79 42 74Z', '#9fd4ea', 1.4) : '')
    + P(mood === 'angry' ? 'M39 53L53 59M81 53L67 59' : mood === 'sad' ? 'M40 58L52 54M80 58L68 54' : mood === 'shock' ? 'M41 51Q47 47 52 50M79 51Q73 47 68 50' : role === 'the' ? 'M40 55L52 57M80 55L68 57' : 'M41 55Q47 52 52 55M79 55Q73 52 68 55', 'none', 2)
    + (mood === 'shock' ? oval(60, 83, 4.5, 5.5, '#8d3a32', 2) : mood === 'happy' ? P('M52 78Q60 90 68 78Z', '#8d3a32', 2) : mood === 'angry' ? P('M53 85L57 81L63 81L67 85Z', '#fff', 1.8) : mood === 'sad' ? P('M55 84Q60 79 65 84', 'none', 2) : '')
    + P(mood !== 'calm' ? 'M60 0' : role === 'y' || look.female ? 'M55 80Q60 85 65 80' : 'M56 81L64 80', 'none', 2)
    + P(BANGS[look.hair], hair, 2.4)
    + wash('M40 26C46 19 54 18 60 18C52 22 46 28 42 38Z', '#fff', 0.22)
    + topper
}
export const discipleSvg = (d: { look: Look; role: Role; element: Element }) => svg(240, 320, chibi(d.look, d.role, d.element), '', '0 0 120 160', 1.6)
export const portraitSvg = (d: { look: Look; role: Role; element: Element }) =>
  svg(160, 160, `<rect x="0" y="-10" width="120" height="130" fill="${PALE[d.element]}"/>` + chibi(d.look, d.role, d.element), '', '14 -4 92 92', 1.6)

// ---------- Yêu thú (khung 160x160, nhìn sang trái) ----------
function monster(kind: Enemy['kind'], el: Element, boss: boolean): string {
  const c = ELEMENT_COLOR[el], p = PALE[el], eye = boss ? '#ffd34d' : '#fff6d8'
  const shadow = oval(80, 150, 46, 7, INK, 0, 'opacity=".18"')
  const angry = (x1: number, x2: number, y: number, r = 6) =>
    oval(x1, y, r, r, eye, 2) + oval(x2, y, r, r, eye, 2) + oval(x1 - 1.5, y + 1, 2.2, 3.4, INK) + oval(x2 - 1.5, y + 1, 2.2, 3.4, INK)
    + P(`M${x1 - 8} ${y - 9}L${x1 + 6} ${y - 5}M${x2 + 8} ${y - 9}L${x2 - 6} ${y - 5}`, 'none', 3)
  if (kind === 'beast') {
    const tail = (a: number) => P('M108 122C140 118 154 88 142 60C136 78 124 88 106 100Z', c, 2.6, INK, `transform="rotate(${a} 108 118)"`) + wash('M142 60C138 74 132 80 126 86C136 88 146 78 142 60Z', '#fff', 0.7).replace('/>', ` transform="rotate(${a} 108 118)"/>`)
    return shadow + (boss ? [-62, -42, -22, 18, 34] : []).map(tail).join('') + tail(0)
      + P('M58 104C52 120 52 138 54 149L66 149L70 132L98 132L102 149L114 149C122 128 122 108 108 98C94 90 70 90 58 104Z', c, 2.8)
      + wash('M60 120C74 130 98 130 114 120L112 134C98 138 74 138 58 134Z', INK, 0.14)
      + P('M30 48L36 16L58 38C64 36 72 36 78 38L98 16L104 50C110 76 94 100 66 104C40 100 24 76 30 48Z', c, 2.8)
      + P('M38 40L41 27L51 39ZM96 40L93 27L83 39Z', p, 1.6)
      + P('M32 72C44 70 54 78 62 86C70 78 84 70 102 72C96 92 82 102 66 104C48 102 36 90 32 72Z', '#fbf4e6', 1.8)
      + angry(48, 82, 62) + P('M57 84L69 84L63 90Z', INK, 1) + P('M63 90L63 95M52 95Q63 102 74 95M55 97L57 102L60 98', 'none', 2)
      + (boss ? P('M60 48L64 36L68 48L64 54Z', '#ffd34d', 1.8) : '')
  }
  if (kind === 'ghost') {
    return shadow
      + P('M40 74C34 30 62 14 82 16C108 18 126 42 120 78C118 100 132 112 140 128C126 126 120 134 112 142C104 132 98 134 90 146C82 134 74 134 66 142C62 130 52 128 38 132C46 116 42 100 40 74Z', p, 2.8)
      + wash('M96 20C118 34 122 60 116 86C116 104 126 114 136 126C120 122 110 128 104 134C108 96 112 56 96 20Z', c, 0.55)
      + P('M44 88C28 90 18 100 16 114C28 112 38 108 46 106Z', p, 2.4) + P('M118 88C130 92 136 100 136 108C126 108 120 106 116 102Z', p, 2.4)
      + angry(60, 88, 60, 7) + P('M62 82C66 76 82 76 86 82C86 96 62 96 62 82Z', INK, 2) + wash('M68 90Q74 86 80 90Q74 95 68 90Z', '#c9543b', 0.9)
      + P('M58 16C56 4 66 2 66 10C72 0 82 2 78 14', 'none', 2.6, c)
  }
  return shadow
    + P('M36 118L28 140L34 149L62 149L64 128L96 128L98 149L126 149L132 138L124 116Z', c, 3)
    + P('M34 62L20 82L14 114L26 124L40 116L44 90ZM122 60L140 80L148 112L136 124L120 114L116 90Z', c, 3)
    + P('M50 28L34 60L36 104L54 126L104 126L124 106L126 62L108 28L78 18Z', c, 3)
    + wash('M50 28L78 18L70 60L36 66Z', '#fff', 0.28) + wash('M126 62L124 106L104 126L92 96Z', INK, 0.2)
    + P('M70 60L60 74M92 96L108 84M36 66L48 72M20 96L34 98M132 94L144 96', 'none', 1.8)
    + angry(62, 94, 58, 7) + P('M60 84L68 80L76 86L84 80L94 84L88 94L66 94Z', INK, 2)
    + P('M52 28C48 16 60 10 66 20C74 8 88 10 88 20C96 12 108 18 106 28C90 34 66 34 52 28Z', '#6c9a5e', 2.2)
    + (boss ? P('M54 22L50 2L66 14L78 -4L90 14L106 2L102 22Z', '#e0b04a', 2.6) : '')
}
export const monsterSvg = (e: Pick<Enemy, 'kind' | 'element' | 'boss'>) => svg(320, 336, monster(e.kind, e.element, e.boss), '', '0 -8 160 168', 2)

// ---------- Công trình đẳng giác ----------
type Pt = [number, number]
const iso = (x: number, y: number, z: number): Pt => [(x - y) * 0.866, (x + y) * 0.5 - z]
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const f = (p: Pt) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`
const poly = (...p: Pt[]) => `M${p.map(f).join('L')}Z`
/** Điểm trên đường cong võng xuống một đoạn sag ở giữa. */
const sagPoint = (a: Pt, b: Pt, t: number, sag: number): Pt => { const m = mix(a, b, t); return [m[0], m[1] + 4 * t * (1 - t) * sag] }
const curve = (a: Pt, b: Pt, sag: number, first = true) => {
  const m = mix(a, b, 0.5)
  return `${first ? `M${f(a)}` : `L${f(a)}`}Q${(m[0]).toFixed(1)} ${(m[1] + sag * 2).toFixed(1)} ${f(b)}`
}
interface Colors { roof: string; wall: string; wood: string }
const HALL: Colors = { roof: '#5d6b6e', wall: '#efe4cd', wood: '#8a4b32' }
const JADE: Colors = { roof: '#4f9a86', wall: '#f1e8d3', wood: '#6d4a34' }
const SLATE: Colors = { roof: '#55748c', wall: '#f1e6d6', wood: '#8a4b32' }

/** Nhà mái cong: a, b là nửa cạnh; z là độ cao sàn; h là cao tường; r là cao mái. */
function house(a: number, b: number, z: number, h: number, r: number, c: Colors, door = true): string {
  let o = ''
  const L = (z2: number) => iso(-a, b, z2), F = (z2: number) => iso(a, b, z2), R = (z2: number) => iso(a, -b, z2)
  o += P(poly(L(z), F(z), F(z + h), L(z + h)), c.wall, 2.4) + P(poly(F(z), R(z), R(z + h), F(z + h)), c.wall, 2.4)
  o += wash(poly(F(z), R(z), R(z + h), F(z + h)), INK, 0.16)
  const wallPt = (left: boolean, t: number, zz: number) => left ? mix(L(zz), F(zz), t) : mix(F(zz), R(zz), t)
  for (const left of [true, false]) {
    const n = Math.max(2, Math.round((left ? a : b) / 17))
    for (let i = 0; i <= n; i++) o += P(`M${f(wallPt(left, i / n, z))}L${f(wallPt(left, i / n, z + h))}`, 'none', 4, c.wood)
    for (let i = 0; i < n; i++) {
      const t0 = (i + 0.22) / n, t1 = (i + 0.78) / n, isDoor = door && left && i === Math.floor(n / 2)
      const lo = isDoor ? z : z + h * 0.35, hi = z + h * 0.78
      o += P(poly(wallPt(left, t0, lo), wallPt(left, t1, lo), wallPt(left, t1, hi), wallPt(left, t0, hi)), isDoor ? '#5a3324' : '#f6d58a', 1.6)
      const m = (t0 + t1) / 2
      o += P(`M${f(wallPt(left, m, lo))}L${f(wallPt(left, m, hi))}`, 'none', 1.2)
      if (!isDoor) o += P(`M${f(wallPt(left, t0, (lo + hi) / 2))}L${f(wallPt(left, t1, (lo + hi) / 2))}`, 'none', 1.2)
    }
  }
  const e = 13, zr = z + h - 2, lift = 9, sag = 6
  const EL = iso(-a - e, b + e, zr + lift), EF = iso(a + e, b + e, zr + lift), ER = iso(a + e, -b - e, zr + lift), EB = iso(-a - e, -b - e, zr + lift)
  const long = a >= b, k = 0.45
  const R1 = long ? iso(-a * k, 0, zr + r) : iso(0, b * k, zr + r), R2 = long ? iso(a * k, 0, zr + r) : iso(0, -b * k, zr + r)
  // Mái sau, chỉ lộ một dải mỏng
  o += P(`${curve(EL, EB, 2)}${curve(EB, ER, 2, false)}L${f(R2)}L${f(R1)}Z`, c.roof, 2.2)
  const slope = (p: Pt, q: Pt, tp: Pt, tq: Pt, shade: number) => {
    const d = `${curve(p, q, sag)}${curve(q, tq, 4, false)}L${f(tp)}${curve(tp, p, 4, false)}Z`
    let s = P(d, c.roof, 2.6) + wash(d, shade < 0 ? INK : '#ffffff', Math.abs(shade))
    const n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 9)
    for (let i = 1; i < n; i++) s += P(curve(sagPoint(p, q, i / n, sag), mix(tp, tq, i / n), 3), 'none', 1.1, INK, 'opacity=".5"')
    return s + P(curve(p, q, sag), 'none', 4.4, INK) + P(curve(p, q, sag), 'none', 1.8, '#d9b36c')
  }
  if (long) o += slope(EL, EF, R1, R2, 0.16) + slope(EF, ER, R2, R2, -0.14)
  else o += slope(EF, ER, R1, R2, -0.14) + slope(EL, EF, R1, R1, 0.16)
  o += P(`M${f(R1)}L${f(R2)}`, 'none', 6.5, INK) + P(`M${f(R1)}L${f(R2)}`, 'none', 2.6, c.roof)
  for (const [q, dx] of [[EL, -6], [EF, 0], [ER, 6]] as [Pt, number][]) o += P(`M${f(q)}q${dx} -2 ${dx * 1.2} -9`, 'none', 3.4)
  return o
}
function base(a: number, b: number, h: number, fill = '#d8cfbd'): string {
  const [L, F, R, K] = [iso(-a, b, h), iso(a, b, h), iso(a, -b, h), iso(-a, -b, h)]
  return wash(poly(iso(-a - 14, b + 14, 0), iso(a + 14, b + 14, 0), iso(a + 14, -b - 14, 0), iso(-a - 14, -b - 14, 0)), INK, 0.1)
    + P(poly(L, F, iso(a, b, 0), iso(-a, b, 0)), '#b9ae99', 2.2) + P(poly(F, R, iso(a, -b, 0), iso(a, b, 0)), '#a3988a', 2.2) + P(poly(L, F, R, K), fill, 2.2)
}
function steps(b: number, h: number): string {
  let o = ''
  for (let i = 3; i >= 0; i--) {
    const y0 = b + i * 7, z = h - ((i + 1) * h) / 4.5
    o = P(poly(iso(-16, y0 + 7, z), iso(16, y0 + 7, z), iso(16, y0, z), iso(-16, y0, z)), '#e6dfcf', 1.6) + P(poly(iso(-16, y0 + 7, z), iso(16, y0 + 7, z), iso(16, y0 + 7, 0), iso(-16, y0 + 7, 0)), '#bdb3a0', 1.6) + o
  }
  return o
}
const bush = (x: number, y: number, s: number, c = '#7fae8c') =>
  `<g transform="translate(${x} ${y}) scale(${s})">${P('M-22 0C-32 -12 -20 -24 -12 -20C-8 -34 12 -34 14 -20C26 -24 32 -8 22 0Z', c, 2.2)}${wash('M-18 -6C-8 0 10 0 20 -6L20 0L-20 0Z', INK, 0.16)}${P('M-10 -12q4 -5 8 -1M6 -10q4 -5 8 -1', 'none', 1.5)}</g>`
const crystal = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${P('M-8 0L-12 -18L-4 -34L6 -20L4 0Z', '#8fd6d8', 2.2)}${P('M4 0L6 -16L14 -24L18 -10L14 0Z', '#6fb9c9', 2.2)}${wash('M-8 -2L-10 -18L-4 -32L-3 -2Z', '#fff', 0.5)}</g>`
const smoke = (x: number, y: number) => P(`M${x} ${y}c-10 -8 8 -14 0 -24c-6 -8 6 -12 2 -20`, 'none', 5, '#ffffff', 'opacity=".75"') + P(`M${x} ${y}c-10 -8 8 -14 0 -24c-6 -8 6 -12 2 -20`, 'none', 1.4, INK, 'opacity=".35"')

export const buildingTier = (level: number) => (level >= 7 ? 3 : level >= 4 ? 2 : 1)
function building(id: BuildingId, tier: number): string {
  if (id === 'hall') {
    let o = base(98, 74, 14) + steps(74, 14) + house(78, 54, 14, 40, 46, HALL)
    if (tier >= 2) o += house(44, 30, 80, 24, 34, HALL, false)
    if (tier >= 3) o += house(26, 18, 128, 20, 30, { ...HALL, roof: '#4f9a86' }, false)
    return bush(-128, 4, 1) + o + bush(140, 28, 1.1) + bush(114, 48, 0.8, '#94bb86')
  }
  if (id === 'alchemy') {
    let o = base(58, 58, 8) + house(42, 42, 8, 32, 38, JADE)
    if (tier >= 2) o += house(27, 27, 66, 22, 30, JADE, false)
    if (tier >= 3) o += house(17, 17, 108, 18, 28, JADE, false)
    const [x, y] = iso(20, 84, 0)
    return bush(-92, -6, 0.9) + o + smoke(x, y - 40)
      + P(`M${x - 20} ${y - 26}C${x - 26} ${y - 2} ${x - 14} ${y + 4} ${x} ${y + 4}C${x + 14} ${y + 4} ${x + 26} ${y - 2} ${x + 20} ${y - 26}Z`, '#a4743c', 2.6)
      + P(`M${x - 24} ${y - 28}L${x + 24} ${y - 28}M${x - 14} ${y + 2}l-4 10M${x + 14} ${y + 2}l4 10`, 'none', 5) + oval(x, y - 12, 7, 6, '#f0a03c', 2) + bush(94, 26, 0.7)
  }
  if (id === 'field') {
    let o = ''
    for (const [cx, cy] of [[-54, -54], [54, -54], [-54, 54], [54, 54]]) {
      const c = (dx: number, dy: number, z = 0) => iso(cx + dx, cy + dy, z)
      o += P(poly(c(-46, 46, 5), c(46, 46, 5), c(46, -46, 5), c(-46, -46, 5)), '#a98a62', 2.4) + P(poly(c(-46, 46, 5), c(46, 46, 5), c(46, 46), c(-46, 46)), '#806343', 2) + P(poly(c(46, 46, 5), c(46, -46, 5), c(46, -46), c(46, 46)), '#6f5539', 2)
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const [x, y] = c(i * 28, j * 28, 5), n = (i + j + cx / 54 + 6) % 3
        o += P(`M${x} ${y}q-9 -3 -10 -13q9 1 10 13q-1 -12 0 -18q2 8 0 18q1 -11 11 -13q-2 11 -11 13Z`, tier > 1 && n === 0 ? '#7cc7b0' : '#6fa05a', 1.6)
        if (n === 1) o += oval(x, y - 19, 3.4, 3.4, tier > 2 ? '#e8b23a' : '#e08a92', 1.4)
      }
    }
    return o + bush(-206, 6, 0.8)
  }
  if (id === 'mine') {
    return wash('M-150 30C-90 60 90 62 150 26C130 0 -120 0 -150 30Z', INK, 0.12)
      + P('M-140 24C-140 -20 -112 -30 -104 -64C-92 -108 -62 -100 -50 -134C-36 -164 4 -160 18 -126C28 -100 58 -112 74 -76C84 -44 128 -34 138 22C90 46 -90 48 -140 24Z', '#a9b3ab', 3)
      + wash('M18 -126C28 -100 58 -112 74 -76C84 -44 128 -34 138 22C110 36 70 40 40 40C60 -10 40 -70 18 -126Z', INK, 0.18)
      + wash('M-104 -64C-92 -108 -62 -100 -50 -134C-36 -164 4 -160 18 -126C-10 -120 -30 -90 -50 -84C-70 -78 -90 -74 -104 -64Z', '#7fae8c', 0.75)
      + P('M-50 -84C-44 -60 -66 -44 -60 -20M40 -90C36 -66 60 -56 62 -30M-106 -30l10 16M100 -20l-10 18', 'none', 1.8)
      + P('M-34 40C-38 -6 -18 -28 4 -28C28 -28 42 -4 40 40Z', '#2b2625', 3) + P('M-38 42L-32 -14M42 42L38 -14M-40 -14L46 -16', 'none', 8, '#7a5335')
      + crystal(-78, 38, 1.1) + crystal(74, 42, 0.9) + (tier > 1 ? crystal(-112, 22, 1.3) + crystal(104, 20, 1.2) : '') + (tier > 2 ? crystal(-50, -98, 1.2) + crystal(30, -92, 1.4) : '')
      + P('M-6 46l40 14l0 -16l-40 -14Z', '#8a5f3c', 2.2) + oval(4, 56, 5, 5, '#544a44', 2) + oval(26, 63, 5, 5, '#544a44', 2) + crystal(12, 40, 0.5)
  }
  const pillar = (x: number) => P(`M${x - 8} 6L${x - 7} -112L${x + 7} -112L${x + 8} 6Z`, '#8a4b32', 2.4) + P(`M${x - 13} 8l26 0l0 -10l-26 0Z`, '#cfc5b2', 2.2)
  return base(76, 76, 12) + oval(0, -12, 62, 32, '#cfe8df', 2) + oval(0, -12, 44, 22, 'none', 1.6) + `<path d="M-34 -14C-30 -84 -18 -104 0 -104C18 -104 30 -84 34 -14C16 -2 -16 -2 -34 -14Z" fill="#7fe0d2" opacity=".6"/>`
    + P('M0 -22C-14 -34 16 -46 0 -60C-12 -72 8 -80 2 -92', 'none', 3, '#ffffff', 'opacity=".9"')
    + `<g transform="translate(0 -8)">${pillar(-48)}${pillar(48)}${P('M-66 -104Q0 -88 66 -104L62 -92Q0 -78 -62 -92Z', '#8a4b32', 2.4)}${P('M-84 -122Q-60 -108 0 -110Q60 -108 84 -122L62 -140Q0 -132 -62 -140Z', JADE.roof, 2.8)}${P('M-50 -136L-56 -113M-25 -134L-28 -110M0 -134L0 -110M25 -134L28 -110M50 -136L56 -113', 'none', 1.2)}</g>`
    + (tier > 1 ? crystal(-88, 14, 0.9) + crystal(84, 14, 0.9) : '') + (tier > 2 ? oval(0, -164, 11, 11, '#ffe08a', 2.2) : '') + bush(-104, 2, 0.6)
}
/** Gốc (0,0) của công trình nằm ở 50% ngang, 68% dọc của ảnh. */
export const BUILDING_ORIGIN = 0.68
export const buildingSvg = (id: BuildingId, tier: number) => svg(840, 700, building(id, tier), '', '-210 -238 420 350', 2)

// ---------- Phong cảnh ----------
const gradient = (id: string, a: string, b: string, oa = 1, ob = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}" stop-opacity="${oa}"/><stop offset="1" stop-color="${b}" stop-opacity="${ob}"/></linearGradient>`
/** Dãy núi thủy mặc, chân núi tan vào sương. */
function ridge(w: number, y: number, h: number, fill: string, seed: number, line = 2): string {
  let d = `M-40 ${y}`, x = -40, i = 0
  while (x < w + 40) {
    const n = Math.abs(Math.sin(seed + i * 12.9898) * 43758.5453) % 1, m = Math.abs(Math.sin(seed * 3 + i * 78.233) * 12543.123) % 1
    const step = 90 + n * 130, peak = y - h * (0.35 + m * 0.65)
    d += `C${x + step * 0.25} ${y} ${x + step * 0.36} ${peak + h * 0.12} ${x + step * 0.46} ${peak}Q${x + step * 0.5} ${peak - h * 0.05} ${x + step * 0.55} ${peak + h * 0.04}C${x + step * 0.66} ${peak + h * 0.2} ${x + step * 0.75} ${y} ${x + step} ${y}`
    x += step
    i++
  }
  return `<path d="${d}L${x} ${y + 120}L-40 ${y + 120}Z" fill="${fill}"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${line}" opacity=".45"/>`
}
const pine = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${P('M0 0C-6 -30 8 -50 -2 -92', 'none', 8, '#5e4030')}${[[-26, -58, 1], [24, -70, 0.9], [-4, -96, 1.15], [30, -40, 0.7]].map(([a, b, k]) => bush(a, b, k, '#6fa387')).join('')}</g>`
const cloud = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})" opacity=".85">${P('M-70 0C-92 -4 -84 -28 -62 -22C-56 -44 -22 -46 -16 -26C-4 -40 30 -36 30 -16C50 -26 76 -10 62 0Z', '#fffdf6', 1.8, '#8d877c')}</g>`

export const WORLD = { w: 1800, h: 1160 }
export const SITES: Record<BuildingId, { x: number; y: number }> = {
  hall: { x: 900, y: 480 }, recruit: { x: 1330, y: 420 }, mine: { x: 440, y: 470 }, field: { x: 520, y: 800 }, alchemy: { x: 1290, y: 760 },
}
export function sectSvg(): string {
  const { w, h } = WORLD
  const road = (a: Pt, b: Pt) => P(`M${f(a)}L${f(b)}`, 'none', 46, '#c9bfae') + P(`M${f(a)}L${f(b)}`, 'none', 41, '#e9e2d2') + P(`M${f(a)}L${f(b)}`, 'none', 41, '#cfc5b3', 'stroke-dasharray="2 26" stroke-linecap="butt"')
  const c: Pt = [900, 660]
  let grass = ''
  for (let i = 0; i < 70; i++) {
    const x = (i * 397) % w, y = 380 + ((i * 263) % 760)
    grass += P(`M${x} ${y}q-3 -8 -6 -10M${x} ${y}q0 -9 1 -13M${x} ${y}q4 -7 8 -8`, 'none', 1.5, '#7b9a7a')
  }
  return svg(w, h,
    `<rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" fill="url(#ground)"/><rect x="-20" y="-20" width="${w + 40}" height="330" fill="url(#sky)"/>`
    + ridge(w, 230, 200, 'url(#m1)', 1.7, 0) + cloud(300, 130, 1.1) + ridge(w, 285, 150, 'url(#m2)', 4.2, 0) + cloud(1220, 200, 1.4) + cloud(700, 250, 1)
    + [[140, 560, 240, 90], [900, 720, 380, 130], [1560, 640, 230, 90], [520, 960, 340, 90], [1300, 960, 330, 90]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#a9c49a" opacity=".32"/>`).join('')
    + road(c, [900, 560]) + road(c, [470, 560]) + road(c, [1330, 480]) + road(c, [620, 830]) + road(c, [1240, 830]) + road(c, [900, 1130])
    + oval(900, 672, 118, 60, '#efe9da', 2.4) + oval(900, 672, 88, 44, 'none', 1.6) + P('M812 672C840 640 880 700 900 672C920 644 960 704 988 672', 'none', 1.8)
    + P('M1480 960C1420 930 1470 890 1540 900C1600 880 1690 900 1680 950C1690 1000 1560 1010 1480 960Z', '#a7cfd0', 2.6) + P('M1510 940q20 -8 40 0M1580 960q20 -8 40 0', 'none', 1.8, '#ffffff')
    + oval(1610, 928, 13, 6, '#6fa05a', 1.6) + oval(1540, 972, 11, 5, '#6fa05a', 1.6) + oval(1610, 922, 5, 4, '#e79aa2', 1.4)
    + grass + [[150, 480, 1.2], [80, 760, 1.4], [230, 1010, 1.3], [1660, 520, 1.3], [1730, 760, 1.2], [1620, 1120, 1.3], [660, 420, 0.9], [1130, 400, 0.8], [760, 1110, 1], [1080, 1120, 1.1]].map(([x, y, s]) => pine(x, y, s)).join('')
    + [[330, 650], [1080, 880], [780, 930], [1460, 620], [330, 1100], [1240, 1100]].map(([x, y]) => bush(x, y, 0.9)).join(''),
    gradient('ground', '#e6e1cf', '#dcd2bd') + gradient('sky', '#a9cfca', '#e6e1cf') + gradient('m1', '#8fb9b4', '#dfe3d6') + gradient('m2', '#5f9488', '#e2dfcd'), undefined, 3)
}

export function battlefieldSvg(): string {
  return svg(1600, 900,
    `<rect x="-20" y="-20" width="1640" height="940" fill="url(#sky)"/>`
    + `<circle cx="1180" cy="150" r="58" fill="#f6ead0" opacity=".9"/>` + ridge(1600, 400, 330, 'url(#m1)', 2.6, 1.6) + cloud(330, 200, 1.6) + ridge(1600, 460, 210, 'url(#m2)', 8.1, 2.4) + cloud(980, 330, 1.7)
    + `<path d="M-20 470Q400 430 800 450T1620 465L1620 920L-20 920Z" fill="#b9cfae"/>`
    + oval(800, 660, 720, 190, '#cbc7a0', 3) + oval(800, 655, 640, 160, '#d8d2b0')
    + P('M340 640c60 -14 90 10 150 -4M960 740c70 -14 120 12 190 -4M700 590c40 -8 70 6 110 0M620 780c40 -8 60 6 100 0', 'none', 2, '#8f8a66')
    + pine(90, 640, 2) + pine(1530, 610, 1.9) + bush(210, 850, 2) + bush(1430, 860, 2.2) + bush(60, 880, 2.4, '#5f8f78') + bush(1580, 890, 2.4, '#5f8f78'),
    gradient('sky', '#9ccac8', '#f1ead6') + gradient('m1', '#8bb8b6', '#e4e6d8') + gradient('m2', '#4f8a7e', '#c6d6bd'), undefined, 3)
}

// ---------- Khung truyện tranh (400x300) ----------
export type Place = 'san' | 'dien' | 'dem' | 'nui' | 'rung' | 'suoi' | 'lo' | 'hang' | 'kiem' | 'dam' | 'lua' | 'cong'
export type Drawn = { look: Look; role: Role; element: Element; mood: Mood; ladle?: boolean } | { kind: Enemy['kind']; element: Element; boss: boolean }

const at = (x: number, y: number, s: number, body: string, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${body}</g>`
const ground = (y: number, fill: string) => P(`M-10 ${y}Q100 ${y - 10} 200 ${y - 2}T410 ${y - 4}L410 310L-10 310Z`, fill, 2.2)
const many = (n: number, f2: (i: number) => string) => Array.from({ length: n }, (_, i) => f2(i)).join('')
const PLACES: Record<Place, { sky: [string, string]; far?: string; body: string }> = {
  san: { sky: ['#b5d9d3', '#f1ead6'], far: '#7fb0a6', body: ground(205, '#dfd8c2') + at(205, 168, 0.72, building('hall', 1)) },
  dien: { sky: ['#6b4a38', '#8f6547'], body: many(6, i => P(`M${i * 78} 0L${i * 78} 215`, 'none', 12, '#4d3226')) + P('M120 40L280 40L280 130L120 130Z', '#f2e6c8', 3) + P('M140 100C160 50 180 110 200 70C215 50 235 110 262 82', 'none', 3) + P('M-10 212L410 212L410 310L-10 310Z', '#b98d62', 2.4) + P('M-10 240L410 240M-10 272L410 272M90 212L70 310M200 212L200 310M310 212L330 310', 'none', 1.4) },
  dem: { sky: ['#26304f', '#6d6f93'], far: '#36456b', body: `<circle cx="318" cy="58" r="30" fill="#f7edcb"/>` + many(14, i => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 120}" r="1.6" fill="#fff"/>`) + ground(212, '#54607c') + pine(30, 235, 1.1) },
  nui: { sky: ['#a9d0cc', '#f1ead6'], far: '#5f9488', body: ground(205, '#b9cfae') + pine(45, 225, 1.2) + pine(365, 222, 1) + bush(200, 218, 0.9) },
  rung: { sky: ['#9fc8a4', '#e3ecc9'], body: many(13, i => { const x = i * 33 + (i % 3) * 7, c = i % 2 ? '#5f9a5c' : '#84b578'; return P(`M${x} -10L${x + (i % 3) * 3} 230`, 'none', 9, INK) + P(`M${x} -10L${x + (i % 3) * 3} 230`, 'none', 5.5, c) + P(`M${x - 4} 60l9 0M${x - 3} 125l9 0M${x + 4} 90q16 -14 28 -4q-14 8 -28 4`, c, 1.5) }) + ground(222, '#a5c08c') },
  suoi: { sky: ['#b7dbe3', '#eef0e0'], far: '#7aa9b8', body: ground(200, '#c3d3b4') + P('M150 200C120 230 250 245 200 310L410 310L410 214C330 220 240 226 220 200Z', '#8fc6d8', 2.4) + P('M250 240q20 -8 40 0M300 270q22 -8 44 0M240 285q16 -6 32 0', 'none', 2, '#ffffff') + oval(70, 222, 32, 15, '#a9b3ab', 2.2) + oval(385, 215, 30, 16, '#98a39c', 2.2) },
  lo: { sky: ['#c9a58a', '#efdcc0'], body: ground(205, '#c0976f') + P('M110 205C110 110 150 70 200 70C250 70 290 110 290 205Z', '#a8593f', 3) + P('M170 205C170 160 182 146 200 146C218 146 230 160 230 205Z', '#2b2220', 2.6) + P('M185 205C182 185 195 182 198 168C206 182 220 186 214 205Z', '#f0903c', 2) + P('M124 140L166 140M236 140L276 140M116 172L160 172M240 172L284 172M150 105L250 105M145 140l0 32M255 105l0 35', 'none', 1.5) + smoke(200, 68) + smoke(215, 50) },
  hang: { sky: ['#2f3340', '#565a66'], body: P('M-10 -10L410 -10L410 40L372 92L345 34L300 70L276 22L220 52L190 16L140 66L112 28L70 88L42 34L-10 70Z', '#20232c', 2.4) + ground(212, '#6f7078') + crystal(48, 232, 1.4) + crystal(352, 230, 1.5) + crystal(200, 214, 0.9) },
  kiem: { sky: ['#b9b3a6', '#ece0c4'], far: '#8f8d86', body: ground(200, '#c4b594') + many(9, i => at(20 + i * 46, 206 + (i % 3) * 9, 0.9 + (i % 3) * 0.2, `<g transform="rotate(${(i % 5) * 9 - 18})">${P('M-3 0L-3 -46L2 -56L4 -44L3 0Z', '#d9e0e0', 1.8)}${i % 2 ? P('M-9 -46L10 -46M0 -47L0 -62', 'none', 4, '#7a5335') : ''}</g>`)) },
  dam: { sky: ['#8ea88c', '#cdd6b8'], body: ground(200, '#7f9470') + oval(110, 250, 100, 22, '#5f7f78', 2.2) + oval(320, 236, 80, 17, '#5f7f78', 2.2) + P('M60 205C66 150 40 130 52 80M52 130C30 118 26 100 20 92M56 150C80 138 84 118 92 108', 'none', 9, '#4a4238') + P('M345 205C338 160 362 130 350 90M350 135C370 126 376 108 384 100', 'none', 8, '#4a4238') + many(5, i => `<ellipse cx="${i * 95}" cy="${130 + (i % 2) * 60}" rx="85" ry="15" fill="#fff" opacity=".38"/>`) },
  lua: { sky: ['#7d3a34', '#e59a5c'], body: P('M20 215L140 60Q170 74 210 60L380 215Z', '#5d4540', 3) + P('M140 60Q170 74 210 60C200 100 216 130 200 215L172 215C180 150 150 110 140 60Z', '#f08a34', 2.2) + P('M150 56C140 30 168 30 164 6C186 20 180 36 202 50Z', '#ffc65a', 2) + ground(212, '#6d5048') + P('M20 245q30 -10 60 0q30 10 60 0M260 262q30 -10 60 0q30 10 60 0', 'none', 5, '#f08a34') },
  cong: { sky: ['#4b4668', '#a394a8'], body: ground(208, '#86809a') + many(2, i => at(110 + i * 180, 215, 1, P('M-12 0L-10 -165L10 -165L12 0Z', i ? '#e9e4da' : '#2b2933', 2.6))) + P('M60 52Q200 78 340 52L322 26Q200 46 78 26Z', '#6f4bab', 3) + P('M150 70L250 70L250 104L150 104Z', '#f2e6c8', 2.6) + P('M165 87L235 87M178 78L178 96M200 78L200 96M222 78L222 96', 'none', 2.6) + `<ellipse cx="200" cy="165" rx="66" ry="48" fill="#cfc3f0" opacity=".4"/>` },
}
/** Vẽ một khung: bối cảnh và 1 đến 3 nhân vật; close là cận cảnh có vạch tốc độ. */
export function frameSvg(place: Place, actors: Drawn[], close: boolean): string {
  const bg = PLACES[place], xs = [[200], [105, 295], [70, 200, 330]][actors.length - 1]
  const cast = actors.map((a, i) => {
    const flip = !('kind' in a) && i > 0 && i === actors.length - 1
    const body = 'kind' in a ? monster(a.kind, a.element, a.boss) : chibi(a.look, a.role, a.element, a.mood, a.ladle ? LADLE : undefined)
    const mid = 'kind' in a ? 80 : 60, s = (close ? 1.75 : actors.length > 2 ? 1 : 1.2) * ('kind' in a && a.boss && !close ? 1.12 : 1)
    return at(xs[i] - (flip ? -mid : mid) * s, (close ? 350 : 290) - 150 * s, s, body, flip)
  }).join('')
  const lines = close ? many(34, i => { const t = (i / 34) * Math.PI * 2, r = 118 + (i % 3) * 26; return P(`M${200 + Math.cos(t) * r * 1.25} ${165 + Math.sin(t) * r}L${200 + Math.cos(t) * 420} ${165 + Math.sin(t) * 420}`, 'none', 2 + (i % 3) * 2.5) }) : ''
  return svg(800, 600, `<rect x="-10" y="-10" width="420" height="320" fill="url(#sky)"/>${bg.far ? ridge(400, 205, 130, 'url(#far)', place.length + place.charCodeAt(0), 1.6) : ''}${bg.body}${close ? '<rect x="-10" y="-10" width="420" height="320" fill="#fff8e6" opacity=".55"/>' : ''}${lines}${cast}`,
    gradient('sky', ...bg.sky) + (bg.far ? gradient('far', bg.far, bg.sky[1]) : ''), '0 0 400 300', 1.6)
}

// ---------- Pháp bảo (khung 40x40) ----------
const ARTIFACT_ART: Record<ArtifactKind, string> = {
  kiem: P('M31 3L35 5L34 10L17 28L12 23Z', '#dff0f2', 2.2) + P('M31 8L16 24', 'none', 1.3) + P('M8 21L19 32', 'none', 4.5, '#c08a34') + P('M12 28L5 35', 'none', 5, '#2f7566') + P('M5 35q-3 -4 0 -8', 'none', 2, '#c9543b'),
  giap: P('M20 3C30 3 35 10 35 19C35 29 28 36 20 37C12 36 5 29 5 19C5 10 10 3 20 3Z', '#5f9a6c', 2.6) + P('M20 11L27 15L27 24L20 28L13 24L13 15Z', '#a8cf98', 2) + P('M20 11L20 3M27 15L33 11M27 24L33 28M20 28L20 37M13 24L7 28M13 15L7 11', 'none', 1.7),
  kinh: P('M20 2L33 7L38 20L33 33L20 38L7 33L2 20L7 7Z', '#c08a34', 2.4) + oval(20, 20, 11, 11, '#d6f0f0', 2) + P('M13 23L23 12M18 27L27 17', 'none', 2, '#ffffff'),
  linh: P('M20 8C11 8 11 20 9 27L5 31L35 31L31 27C29 20 29 8 20 8Z', '#e0b04a', 2.4) + oval(20, 34, 4, 3.4, '#a83f28', 1.8) + P('M16 7C14 1 26 1 24 7', 'none', 2.6) + P('M11 24L29 24', 'none', 1.8),
  holo: P('M20 5C14 5 14 13 17 15C6 18 6 37 20 37C34 37 34 18 23 15C26 13 26 5 20 5Z', '#7fb58a', 2.4) + P('M14 17Q20 21 26 17', 'none', 3, '#a83f28') + P('M20 5L23 1', 'none', 3, '#5e4030') + wash('M12 24C11 30 14 33 17 34C15 30 15 26 16 22Z', '#fff', 0.55),
  luan: oval(20, 20, 16, 16, '#c9543b', 2.4) + oval(20, 20, 9, 9, '#f6ecd4', 2.2) + P('M20 4L25 11M36 20L29 25M20 36L15 29M4 20L11 15', 'none', 2.4, '#ffd98a') + oval(20, 20, 3, 3, '#e0b04a', 1.6),
}
export const artifactSvg = (kind: ArtifactKind) => svg(80, 80, ARTIFACT_ART[kind], '', '0 0 40 40', 1)

// ---------- Biểu tượng ----------
const ICONS = {
  stone: P('M20 4L33 15L27 35L13 35L7 15Z', '#7fd0d4', 2.4) + P('M7 15L33 15M20 4L15 15L20 35L25 15Z', 'none', 1.5),
  ore: P('M6 28L11 13L22 7L34 15L35 29L22 35Z', '#9a8d84', 2.4) + P('M11 13L20 20L35 29M20 20L22 35', 'none', 1.5) + P('M23 12l5 3l-3 4l-5 -2Z', '#e0b04a', 1.4),
  herb: P('M20 36C20 24 20 14 21 5M20 26C10 26 6 19 5 12C14 12 20 17 20 26ZM20 21C29 21 34 14 35 7C26 8 20 13 20 21Z', '#6fa05a', 2.4),
  pill: P('M20 5C15 5 15 11 18 13C7 16 7 35 20 35C33 35 33 16 22 13C25 11 25 5 20 5Z', '#d6a24a', 2.4) + P('M12 17Q20 21 28 17', 'none', 3, '#b3402e'),
  build: P('M4 18Q20 14 36 18L29 8Q20 11 11 8Z', '#4f9a86', 2.4) + P('M9 19L9 35L31 35L31 19M17 35L17 25L23 25L23 35', '#f1e8d3', 2.4),
  disciples: P('M7 36C7 26 13 23 20 23C27 23 33 26 33 36Z', '#c9543b', 2.4) + oval(20, 15, 9, 9, '#fdeadb', 2.4) + P('M11 14C10 4 30 4 29 14C24 10 16 10 11 14ZM17 5Q20 0 23 5', '#2a2424', 2),
  recruit: P('M8 36L8 10M32 36L32 10M12 34C10 20 14 12 20 12C26 12 30 20 28 34Z', '#7fe0d2', 3) + P('M3 9Q20 14 37 9L31 3Q20 6 9 3Z', '#4f9a86', 2.4),
  vault: P('M4 16L8 6L32 6L36 16Z', '#a86a3a', 2.4) + P('M4 16L36 16L36 34L4 34Z', '#c98a4c', 2.4) + P('M4 23L36 23', 'none', 2.2) + P('M16 19L24 19L24 28L16 28Z', '#e0b04a', 2),
  battle: P('M7 5L28 27L25 30L5 9ZM33 5L12 27L15 30L35 9Z', '#e4ecec', 2.2) + P('M22 32L31 23M28 30L34 36M18 32L9 23M12 30L6 36', 'none', 3, '#8a5a32'),
  log: P('M9 7C9 3 33 3 33 7L33 30C33 36 9 36 9 32Z', '#f6ecd4', 2.4) + P('M14 13L28 13M14 19L28 19M14 25L23 25', 'none', 2),
}
export type IconName = keyof typeof ICONS
export const iconSvg = (name: IconName) => svg(40, 40, ICONS[name], '', undefined, 1.2)
