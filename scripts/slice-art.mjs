// npm run art: đọc art-src/*.png, tách nền hồng, cắt từng hình, ghi WebP vào src/assets/art/.
// Chỉ cắt vài ảnh: npm run art -- tactics bg-thap. Công trình thì ghi đủ ba bậc để chung tỉ lệ.
import { mkdir, readdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'

const SRC = 'art-src', OUT = 'src/assets/art', FEET = 0.94
export const MOODS = ['calm', 'happy', 'angry', 'shock', 'sad']
/** Sáu dáng trong pose-*.png theo thứ tự đọc. */
export const POSES = ['walk1', 'walk2', 'strike', 'skill', 'hurt', 'sit']
const KINDS = { beast: ['moc', 'thuy', 'hoa', 'tho'], ghost: ['kim', 'moc', 'thuy', 'hoa', 'tho'], golem: ['kim', 'thuy', 'hoa', 'tho'] }
/** Đuôi 2 là yêu ma bậc hai của phần hai, cùng thứ tự hệ. Ba loài cuối đi công sơn và ở tháp tầng 11 tới 20, mỗi loài cùng hệ với loài nó thay (RAIDERS trong src/game.ts). */
export const MONSTERS = { ...KINDS, ...Object.fromEntries(Object.entries(KINDS).map(([kind, els]) => [`${kind}2`, els])), ...Object.fromEntries(Object.entries({ bird: KINDS.beast, snake: KINDS.ghost, crab: KINDS.golem }).flatMap(([kind, els]) => [[kind, els], [`${kind}2`, els]])) }
/** Ảnh lưới: số cột và tên từng ô theo thứ tự đọc. */
export const GRIDS = {
  artifacts: { cols: 3, size: 160, names: ['kiem', 'giap', 'kinh', 'linh', 'holo', 'luan'].map(n => `art-${n}`) },
  // Bìa bí kíp theo mã công pháp trong src/game.ts.
  tomes1: { cols: 3, size: 256, names: ['thanhmoc', 'khovinh', 'hanbang', 'liethoa', 'banthach', 'vankiem'].map(n => `tome-${n}`) },
  tomes2: { cols: 3, size: 256, names: ['thuynguyet', 'phanthien', 'kimcang', 'hautho', 'haonhien', 'huyetma'].map(n => `tome-${n}`) },
  // Mỗi hàng một loại vũ khí, từ Phàm phẩm tới Tiên phẩm.
  weapons1: { cols: 5, size: 256, names: ['thuan', 'guom'].flatMap(k => [0, 1, 2, 3, 4].map(n => `wp-${k}-${n}`)) },
  weapons2: { cols: 5, size: 256, names: ['truong', 'bau'].flatMap(k => [0, 1, 2, 3, 4].map(n => `wp-${k}-${n}`)) },
  icons: { cols: 5, size: 96, names: ['stone', 'ore', 'herb', 'pill', 'build', 'disciples', 'recruit', 'vault', 'battle', 'log'].map(n => `icon-${n}`) },
  effects: { cols: 3, size: 384, names: ['slash', 'slash-big', 'heal', 'guard', 'stun', 'reflect'].map(n => `fx-${n}`) },
  tactics: { cols: 4, size: 128, names: ['form-truongxa', 'form-quygiap', 'form-tamtai', 'form-nguhanh', 'trick-leap', 'trick-poison', 'trick-shell', 'trick-charge'] },
  effects2: { cols: 3, size: 384, names: ['poison', 'taunt', 'charge', 'burst', 'rage', 'thunder'].map(n => `fx-${n}`) },
  effects3: { cols: 3, size: 384, names: ['hit-kim', 'hit-moc', 'hit-thuy', 'hit-hoa', 'hit-tho', 'array'].map(n => `fx-${n}`) },
  effects4: { cols: 3, size: 384, names: ['sword', 'sweep', 'needles', 'lotus', 'quake', 'bell'].map(n => `fx-${n}`) },
  bonds: { cols: 4, size: 128, names: ['friend', 'rival', 'partner', 'judge', 'transfer', 'good', 'evil', 'ascend'].map(n => `bond-${n}`) },
  doors: { cols: 3, size: 192, names: ['ruong', 'coquan', 'suoi'].map(n => `door-${n}`) },
  lands: { cols: 5, size: 128, names: ['rung', 'suoi', 'lua', 'hang', 'kiem', 'dam', 'cong', 'dem', 'kiep', 'thap'].map(n => `land-${n}`) },
  lands2: { cols: 1, size: 128, names: ['land-trieu'] },
  lands3: { cols: 1, size: 128, names: ['land-quen'] },
  // Theo MOVES trong src/game.ts; thủ thế thì vai nào cũng giống nhau.
  moves: { cols: 4, size: 128, names: ['the-thuong', 'the-phu', 'the-tuyet', 'thu', 'kiem-thuong', 'kiem-phu', 'kiem-tuyet', 'phap-thuong', 'phap-phu', 'phap-tuyet', 'y-thuong', 'y-phu'].map(n => `move-${n}`) },
  moves2: { cols: 1, size: 128, names: ['move-y-tuyet'] },
  duties: { cols: 4, size: 128, names: [...['battle', 'pill', 'invite', 'forge', 'care', 'judge', 'trip', 'deliver'].map(n => `daily-${n}`), ...['phucdia', 'truyenthua', 'chienhon'].map(n => `boon-${n}`), 'icon-sound'] },
  logo: { cols: 1, size: 128, names: ['logo'] },
  // Đứng trên đất nên canh đáy ô.
  ...Object.fromEntries(['prop-lantern', 'prop-cloud'].map(n => [n, { cols: 1, size: 480, position: 'bottom', names: [n] }])),
  goods: { cols: 4, size: 160, names: ['pill', 'mat'].flatMap(k => ['kiep', 'the', 'doc', 'cuoc'].map(n => `${k}-${n}`)) },
  // Tiền cảnh trận đấu: hàng trên là cụm đất cho góc trái dưới, hàng dưới là hình rủ từ góc trái trên.
  ...Object.fromEntries([['nui', 'rung', 'suoi', 'lo'], ['hang', 'kiem', 'dam', 'lua'], ['cong', 'dem', 'thap', 'kiep'], ['ma', 'phithang', 'chinh'], ['set', 'choquy', 'day'], ['may', 'tiec'], ['bimoc', 'bitho', 'bikim'], ['bithuy', 'bihoa'], ['ben', 'sanho', 'taudam'], ['vumon', 'longcung'], ['vongxuyen', 'bingan', 'naiha'], ['sinhtu', 'diemla']].map((places, i) =>
    [`near${i + 1}`, { cols: places.length, size: 640, position: ['left bottom', 'left top'], names: ['near', 'ru'].flatMap(k => places.map(p => `${k}-${p}`)) }])),
  // Bệ đứng: mặt bệ ở trên, ảnh game đặt chân nhân vật lên đó.
  bases: { cols: 3, size: 400, position: 'top', names: ['0', '1', '2', '3', '4', 'ma'].map(n => `base-${n}`) },
  ornaments: { cols: 4, size: 400, names: ['thang', 'thua', 'sang', 'ruong', 'may', 'muc', 'tua', 'chieng'].map(n => `deco-${n}`) },
  critters: { cols: 4, size: 160, position: 'bottom', names: ['hac', 'hacbay', 'ga', 'meo', 'cho', 'ca', 'se', 'rua'].map(n => `pet-${n}`) },
  feats: { cols: 4, size: 160, names: ['ai', 'sao', 'thap', 'canh', 'dong', 'lu', 'tri', 'can', 'bao', 'su', 'phap', 'sung', 'khien', 'ngheo', 'giau', 'nha'].map(n => `feat-${n}`) },
  tools: { cols: 4, size: 160, position: 'bottom', names: ['cuocchim', 'cuoc', 'quat', 'choi', 'gio', 'xo', 'quang', 'chieu'].map(n => `tool-${n}`) },
  spirits: { cols: 4, size: 320, position: 'bottom', names: ['ho', 'quy', 'phung', 'long', 'cao', 'tho', 'ke', 'lan'].map(n => `spirit-${n}`) },
  // Khí tượng sau lưng theo cảnh giới lớn, từ Trúc Cơ (2) tới Đại Thừa (7), và đồ bay theo vai.
  auras: { cols: 2, size: 512, names: [2, 3, 4, 5].map(n => `halo-${n}`) },
  auras2: { cols: 2, size: 512, names: [6, 7].map(n => `halo-${n}`) },
  mounts: { cols: 2, size: 480, names: ['kiem', 'the', 'phap', 'y'].map(n => `mount-${n}`) },
  mounts2: { cols: 2, size: 480, names: [6, 7].map(n => `mount-${n}`) },
  // Đảo bay: khung vuông lũy thừa của 2 thì WebGL mới tạo được bản thu nhỏ khi nhìn từ xa.
  'isle-hall': { cols: 1, size: 2048, names: ['isle-hall'] },
  'isle-home': { cols: 1, size: 2048, names: ['isle-home'] },
  ...Object.fromEntries(['thap', 'cong', 'dai', 'kho', 'thang', 'sach', 'sung', 'son', 'loi', 'ren', 'cho', 'nui', 'ho', 'truc', 'tung', 'ruong', 'mai'].map(n => [`isle-${n}`, { cols: 1, size: 1024, names: [`isle-${n}`] }])),
  guests: { cols: 3, size: 480, names: ['thuong', 'ba', 'tieuthu', 'thusinh', 'chinh', 'ma'].map(n => `guest-${n}`) },
}
/** Chỉnh tay công trình theo tên file, đơn vị là điểm ảnh trong khung 840x700. */
const TUNE = {
  'bld-inn-1': { dy: -32, scale: 0.98 }, 'bld-inn-2': { dy: -32, scale: 0.98 }, 'bld-inn-3': { dy: -32, scale: 0.98 },
  // Cái túi văng xa làm hình rộng hơn khung
  'mon-bird2-hurt': { scale: 0.93 },
}

/** Tờ có đồ đỏ thẫm, sát màu nền hơn đồ đỏ thường. */
const RED = /^(mon-(bird|snake|crab)2|near9|near1\d)/

/** Các vùng liền nhau (8 hướng) của những điểm thỏa điều kiện. */
function regions(w, h, on) {
  const seen = new Uint8Array(w * h), out = []
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || !on(s)) continue
    const px = [s]
    let l = w, r = 0, t = h, b = 0
    seen[s] = 1
    for (let i = 0; i < px.length; i++) {
      const x = px[i] % w, y = (px[i] - x) / w
      l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y)
      for (let ny = Math.max(0, y - 1); ny <= Math.min(h - 1, y + 1); ny++)
        for (let nx = Math.max(0, x - 1); nx <= Math.min(w - 1, x + 1); nx++) {
          const n = ny * w + nx
          if (!seen[n] && on(n)) { seen[n] = 1; px.push(n) }
        }
    }
    out.push({ px, l, r, t, b })
  }
  return out
}

/** Xóa nền hồng tại chỗ và khử viền hồng. Ảnh đã trong suốt sẵn thì giữ nguyên. */
export function cutout({ data, w, h }, red = false) {
  let clear = 0
  for (let i = 3; i < data.length; i += 4) if (data[i] < 10) clear++
  if (clear > w * h * 0.05) return
  // AI hiếm khi tô đúng #FF00FF nên lấy màu nền thật ở mép ảnh.
  const edge = [[], [], []]
  for (let x = 0; x < w; x++) for (const y of [0, h - 1]) for (let c = 0; c < 3; c++) edge[c].push(data[(y * w + x) * 4 + c])
  const bg = edge.map(v => v.sort((a, b) => a - b)[v.length >> 1])
  const pink = i => Math.min(data[i * 4], data[i * 4 + 2]) - data[i * 4 + 1]
  const full = Math.min(bg[0], bg[2]) - bg[1]
  if (full < 120) throw Error(`nền không phải màu hồng (đo được rgb ${bg})`)
  // AI hay tô khe hở giữa tóc bằng hồng nhạt hơn nền; prompt cấm màu hồng trong hình nên xóa luôn.
  // Tờ có áo choàng, ngọc đỏ thẫm (`red`): chỉ xóa khi ngả hẳn sang tím hồng, kẻo khoét thủng đồ đỏ.
  const tint = i => !red || data[i * 4 + 2] > data[i * 4] * 0.7
  const leftover = i => tint(i) && pink(i) > 18 && data[i * 4] > 150 && data[i * 4] - data[i * 4 + 1] > 60 && data[i * 4 + 2] <= data[i * 4] * 1.05
  const near = i => Math.hypot(data[i * 4] - bg[0], data[i * 4 + 1] - bg[1], data[i * 4 + 2] - bg[2]) < 90 || leftover(i)
  const unmix = i => {
    const mix = Math.min(0.99, Math.max(0, pink(i) / full)), a = 1 - mix
    for (let c = 0; c < 3; c++) data[i * 4 + c] = Math.min(255, Math.max(0, (data[i * 4 + c] - mix * bg[c]) / a))
    data[i * 4 + 3] = Math.round(a * 255)
  }
  const depth = new Uint8Array(w * h)
  let ring = []
  for (const g of regions(w, h, near)) if (g.px.length >= 20) for (const i of g.px) { depth[i] = 1; ring.push(i) }
  const gone = ring
  // 3 điểm sát nền là viền pha màu: tách phần hồng ra khỏi màu thật.
  for (let step = 2; step <= 4; step++) {
    const next = []
    for (const i of ring) {
      const x = i % w
      for (const n of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (n >= 0 && n < w * h && !depth[n]) { depth[n] = step; next.push(n) }
    }
    ring = next
    next.forEach(unmix)
  }
  // Nét mảnh lọt giữa nền (tua kiếm, sợi tóc) ám tím hồng đậm: màu mà áo tím thật không có.
  for (let i = 0; i < w * h; i++) if (!depth[i] && tint(i) && pink(i) > 25 && data[i * 4 + 1] < 0.5 * Math.min(data[i * 4], data[i * 4 + 2])) unmix(i)
  for (const i of gone) data.fill(0, i * 4, i * 4 + 4)
}

const gap = (a, b) => Math.hypot(Math.max(0, a.l - b.r, b.l - a.r), Math.max(0, a.t - b.b, b.t - a.b))
/** Tách từng hình, gộp mảnh rời vào hình gần nhất, xếp theo thứ tự đọc. */
export function figures({ data, w, h }, expected) {
  const all = regions(w, h, i => data[i * 4 + 3] > 40).filter(g => g.px.length >= 12)
  const biggest = Math.max(0, ...all.map(g => g.px.length))
  const main = all.filter(g => g.px.length >= biggest * 0.2)
  if (main.length !== expected) throw Error(`cần ${expected} hình nhưng tìm được ${main.length}`)
  for (const g of all) {
    if (main.includes(g)) continue
    const to = main.reduce((a, b) => (gap(g, b) < gap(g, a) ? b : a))
    for (const i of g.px) to.px.push(i)
    to.l = Math.min(to.l, g.l); to.r = Math.max(to.r, g.r); to.t = Math.min(to.t, g.t); to.b = Math.max(to.b, g.b)
  }
  const rows = []
  for (const g of main.sort((a, b) => a.t + a.b - b.t - b.b)) {
    const row = rows.at(-1)
    if (row && (g.t + g.b) / 2 < row[0].b) row.push(g); else rows.push([g])
  }
  return rows.flatMap(row => row.sort((a, b) => a.l - b.l)).map(g => {
    const gw = g.r - g.l + 1, gh = g.b - g.t + 1, out = Buffer.alloc(gw * gh * 4)
    let mass = 0
    for (const i of g.px) {
      const x = i % w - g.l, y = (i - i % w) / w - g.t
      data.copy(out, (y * gw + x) * 4, i * 4, i * 4 + 4)
      mass += x
    }
    return { data: out, w: gw, h: gh, cx: mass / g.px.length }
  })
}

const near = (g, cell) => Math.min(...cell.map(part => gap(g, part)))
/** Hình lớn nhất có tâm trong ô là hình của ô đó; mảnh rời về hình gần nhất, nên giọt mực văng sang ô bên không bị lạc. */
export function cells({ data, w, h }, cols, rows) {
  const out = Array.from({ length: cols * rows }, () => [])
  const all = regions(w, h, i => data[i * 4 + 3] > 40).filter(g => g.px.length >= 12).sort((a, b) => b.px.length - a.px.length), rest = []
  for (const g of all) {
    const cell = out[Math.floor((g.t + g.b) / 2 / h * rows) * cols + Math.floor((g.l + g.r) / 2 / w * cols)]
    // Mảnh lớn thuộc về ô chứa nó, như từng nét của vòng nắng.
    if (cell.length && g.px.length < cell[0].px.length * 0.2) rest.push(g); else cell.push(g)
  }
  for (const g of rest) out.filter(c => c.length).reduce((a, b) => (near(g, b) < near(g, a) ? b : a)).push(g)
  return out.map((parts, n) => {
    if (!parts.length) throw Error(`ô ${n + 1} trống`)
    const l = Math.min(...parts.map(g => g.l)), t = Math.min(...parts.map(g => g.t))
    const cw = Math.max(...parts.map(g => g.r)) - l + 1, ch = Math.max(...parts.map(g => g.b)) - t + 1, cell = Buffer.alloc(cw * ch * 4)
    for (const g of parts) for (const i of g.px) data.copy(cell, (((i - i % w) / w - t) * cw + i % w - l) * 4, i * 4, i * 4 + 4)
    const px = parts.flatMap(g => g.px)
    return { data: cell, w: cw, h: ch, cx: px.reduce((sum, i) => sum + i % w, 0) / px.length - l }
  })
}

const load = async file => {
  const { data, info } = await sharp(`${SRC}/${file}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const img = { data, w: info.width, h: info.height }
  cutout(img, RED.test(file))
  return img
}
const raw = f => sharp(f.data, { raw: { width: f.w, height: f.h, channels: 4 } })
const save = (img, name) => img.webp({ quality: 82, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(`${OUT}/${name}.webp`)

/** Tỉ lệ lớn nhất để mọi hình nằm gọn trong khung, tim hình ở giữa. */
const fitScale = (figs, W, room) => Math.min(...figs.map(f => Math.min(room / f.h, (W / 2 - 4) / Math.max(f.cx, f.w - f.cx))))
async function place(f, W, H, scale, bottom, name, dx = 0) {
  const w = Math.round(f.w * scale), h = Math.round(f.h * scale)
  const left = Math.round(W / 2 - f.cx * scale + dx), top = Math.round(bottom - h)
  if (left < 0 || top < 0 || left + w > W || top + h > H) throw Error(`${name} tràn khung ${W}x${H}, giảm scale hoặc dx, dy trong TUNE`)
  const input = await raw(f).resize(w, h, { fit: 'fill' }).png().toBuffer()
  await save(sharp({ create: { width: W, height: H, channels: 4, background: '#0000' } }).composite([{ input, left, top }]), name)
}

const calmScale = figs => Math.min(576 / figs[0].h, fitScale(figs, 480, 640 * FEET - 4))
async function character(file) {
  const figs = figures(await load(file), 5), [calm] = figs, scale = calmScale(figs)
  await Promise.all(figs.map((f, i) => place(f, 480, 640, scale, 640 * FEET, `${file}-${MOODS[i]}`)))
  // Nhân vật cao 2,5 đầu: phần đầu nằm trong 45% trên cùng.
  const side = Math.round(calm.h * 0.45)
  let sum = 0, n = 0
  for (let y = 0; y < side; y++) for (let x = 0; x < calm.w; x++) if (calm.data[(y * calm.w + x) * 4 + 3] > 40) { sum += x; n++ }
  const input = await raw(calm).extend({ left: side, right: side, background: '#0000' }).png().toBuffer()
  await save(sharp(input).extract({ left: Math.round(sum / n - side / 2) + side, top: 0, width: side, height: side }).resize(320, 320), `${file}-face`)
}

/** Dáng cử động: người trong dáng đi cao bằng ảnh đứng yên. Khung 800x800 cho đủ chỗ vung kiếm, cùng mật độ điểm ảnh với khung 480x640. */
async function poses(file) {
  const who = file.replace('pose', 'char'), still = figures(await load(who), 5)
  const figs = cells(await load(file), 3, 2), scale = still[0].h * calmScale(still) / figs[0].h
  // Kiếm đâm thẳng thò quá mép khung thì lùi cả người lại cho vừa.
  await Promise.all(figs.map((f, i) => place(f, 800, 800, scale, 800 * FEET, `${who}-${POSES[i]}`, Math.min(0, 396 - (f.w - f.cx) * scale))))
}

async function monsters(file, names) {
  const figs = figures(await load(file), names.length), scale = fitScale(figs, 640, 672 * 0.9)
  await Promise.all(figs.map((f, i) => place(f, 640, 672, scale, 672 * FEET, names[i])))
}

/** Dáng trúng đòn vẽ cùng khổ giấy với tờ gốc nên lấy tỉ lệ của tờ gốc. Khung to gấp 1,25 cho đủ chỗ ngã, cùng mật độ điểm ảnh. */
async function hurtMonsters(file, names) {
  const base = await load(file.replace('-hurt', '')), img = await load(file)
  const scale = fitScale(figures(base, names.length), 640, 672 * 0.9) * base.w / img.w * (TUNE[file]?.scale ?? 1)
  await Promise.all(figures(img, names.length).map((f, i) => place(f, 800, 840, scale, 840 * FEET, `${names[i]}-hurt`)))
}

async function building(files) {
  const figs = await Promise.all(files.map(async f => {
    const img = await load(f), [fig] = figures(img, 1)
    return { ...fig, cx: fig.w / 2, full: img.w }
  }))
  // Nền thoi 2:1 rộng 700 thì tâm rơi đúng BUILDING_ORIGIN trong src/art.ts.
  // Các bậc chung khung hình nhưng có thể khác độ phân giải, nên tính tỉ lệ theo bề rộng ảnh gốc.
  const width = Math.min(...figs.map(f => f.full * fitScale([f], 700, 700 * 0.9)))
  await Promise.all(figs.map((f, i) => {
    const { dx = 0, dy = 0, scale: k = 1 } = TUNE[files[i]] ?? {}
    return place(f, 840, 700, width / f.full * k, 700 * 0.93 + dy, files[i], dx)
  }))
}

async function grid(file) {
  const { cols, size, names, position } = GRIDS[file], img = await load(file)
  // Dây leo mảnh ở mép đảo còn ám hồng của nền; trên đảo không có màu hồng thật nên hạ hẳn xuống.
  if (names[0].startsWith('isle-')) for (let i = 0; i < img.data.length; i += 4) {
    const top = img.data[i + 1] + 8
    if (Math.min(img.data[i], img.data[i + 2]) > top) { img.data[i] = Math.min(img.data[i], top + 6); img.data[i + 2] = top }
  }
  await Promise.all(cells(img, cols, names.length / cols).map((f, i) => save(raw(f).resize(size, size, { fit: 'contain', position: Array.isArray(position) ? position[Math.floor(i / cols)] : position, background: '#0000' }), names[i])))
}

/** Biển mây lát được: mép phải và mép dưới tan dần vào mép đối diện. */
async function sea(name) {
  const W = 2048, H = 1024, X = 384, Y = 256, w = W + X
  const { data } = await sharp(`${SRC}/${name}.png`).resize(w, H + Y, { position: 'top' }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const out = Buffer.alloc(W * H * 3), at = (x, y, c) => data[(y * w + x) * 3 + c], mix = (a, b, k) => a * k + b * (1 - k)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) {
    const kx = Math.min(1, x / X), row = v => (kx < 1 ? mix(at(x, v, c), at(x + W, v, c), kx) : at(x, v, c))
    out[(y * W + x) * 3 + c] = y < Y ? mix(row(y), row(y + H), y / Y) : row(y)
  }
  await save(sharp(out, { raw: { width: W, height: H, channels: 3 } }), name)
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const only = process.argv.slice(2)
  const names = (await readdir(SRC)).filter(f => f.endsWith('.png')).map(f => f.slice(0, -4)).filter(n => !only.length || only.includes(n)).sort()
  const jobs = new Map(), houses = {}
  for (const n of names) {
    const part = n.split('-')
    if (part[0] === 'char') jobs.set(n, () => character(n))
    else if (part[0] === 'pose') jobs.set(n, () => poses(n))
    else if (part[0] === 'mon') {
      const base = n.replace('-hurt', ''), who = base.endsWith('-boss') ? [base] : MONSTERS[part[1]].map(el => `${base}-${el}`)
      jobs.set(n, () => (n === base ? monsters : hurtMonsters)(n, who))
    }
    else if (part[0] === 'bld') (houses[part[1]] ??= []).push(n)
    else if (part[0] === 'bg') jobs.set(n, () => save(sharp(`${SRC}/${n}.png`).resize(1600), n))
    else if (n === 'sea') jobs.set(n, () => sea(n))
    else if (n === 'paper') jobs.set(n, () => save(sharp(`${SRC}/${n}.png`).resize(512, 512), n))
    else if (GRIDS[n]) jobs.set(n, () => grid(n))
    else console.log(`bỏ qua ${n}.png`)
  }
  for (const files of Object.values(houses)) jobs.set(files.join(', '), () => building(files))
  let failed = false
  for (const [name, job] of jobs) {
    try { await job(); console.log(`xong ${name}`) } catch (e) { failed = true; console.error(`LỖI ${name}: ${e.message}`) }
  }
  if (failed) process.exitCode = 1
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) await main()
