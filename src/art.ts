// Tranh của game nằm trong assets/art, cắt từ art-src bằng npm run art. Dùng chung cho Phaser và giao diện HTML.
import { greatRealm } from './game.ts'
import type { ArtId, BuildingId, Disciple, Element, Enemy, Gear, Look, Role, Target } from './game.ts'

export const INK = '#1e1b1a'
export const ELEMENT_COLOR: Record<Element, string> = { kim: '#c9a24a', moc: '#5f9a5c', thuy: '#4f8fb5', hoa: '#c9543b', tho: '#a07a4c' }
export const PALE: Record<Element, string> = { kim: '#f2e3b3', moc: '#cfe3c0', thuy: '#cbe2ee', hoa: '#f3c9b8', tho: '#e3d0b0' }

const ART = import.meta.glob<string>('./assets/art/*.webp', { eager: true, query: '?url', import: 'default' })
/** URL tranh theo tên file. Đủ ảnh hay không do npm run art:check canh, lệnh build luôn chạy nó trước. */
export const artUrl = (name: string) => ART[`./assets/art/${name}.webp`]
/** Ảnh nhỏ được nhét thẳng vào mã, không cần tải riêng. */
export const ALL_ART = Object.values(ART).filter(u => !u.startsWith('data:'))

/** Tranh pháp bảo; vũ khí thì mỗi phẩm chất một tranh. */
export const gearArt = (a: Pick<Gear, 'kind' | 'rarity'>) => (artUrl(`art-${a.kind}`) ? `art-${a.kind}` : `wp-${a.kind}-${a.rarity}`)
export const tomeName = (id: ArtId) => `tome-${id}`

export type Mood = 'calm' | 'happy' | 'angry' | 'shock' | 'sad'
/** Tên tranh của đệ tử. Thêm kiểu mới chỉ cần thêm file. */
export function discipleName({ look, role }: { look: Look; role: Role }): string {
  const who = `char-${role}-${look.female ? 'nu' : 'nam'}-`, styles: string[] = []
  while (artUrl(`${who}${styles.length}-calm`)) styles.push(who + styles.length)
  return styles[look.hair % styles.length]
}
export type Pose = 'walk1' | 'walk2' | 'strike' | 'skill' | 'hurt' | 'sit'
/** Tranh cử động của đệ tử. Kiểu người chưa được vẽ dáng thì không có, cứ dùng ảnh đứng yên. */
export const poseName = (d: { look: Look; role: Role }, pose: Pose) => { const name = `${discipleName(d)}-${pose}`; return artUrl(name) ? name : undefined }
/** Sân ở Long Cung và Địa Phủ có nhạc cụ riêng. */
export const shore = (field: string) => (/-(ben|sanho|taudam|vumon|longcung)$/.test(field) ? '-bien' : /-(vongxuyen|bingan|naiha|sinhtu|diemla)$/.test(field) ? '-am' : '')
/** Khí tượng sau lưng, có từ Trúc Cơ. */
export const haloName = (d: Pick<Disciple, 'level'>) => (greatRealm(d.level) >= 2 ? `halo-${greatRealm(d.level)}` : undefined)
/** Chỗ đặt chân trên từng đồ bay, phần chiều cao ảnh tính từ trên. */
const FOOTHOLD: Record<Role, number> = { kiem: 0.49, the: 0.47, phap: 0.5, y: 0.36 }
/** Từ Kết Đan mỗi vai bay bằng một món riêng, trước đó cưỡi mây; Luyện Hư ngồi đài sen, Đại Thừa ngồi xa giá. Kèm chỗ đặt chân. */
export const mount = (d: Pick<Disciple, 'level' | 'role'>): [name: string, foot: number] => (greatRealm(d.level) >= 7 ? ['mount-7', 0.42] : greatRealm(d.level) === 6 ? ['mount-6', 0.4] : greatRealm(d.level) >= 3 ? [`mount-${d.role}`, FOOTHOLD[d.role]] : ['prop-cloud', 0.756])
export const monsterName = (e: Pick<Enemy, 'kind' | 'element' | 'boss'> & { elite?: boolean }) => `mon-${e.kind}${e.elite ? 2 : ''}-${e.element}${e.boss ? '-boss' : ''}`

// ---------- Công trình và bản đồ ----------
export const buildingTier = (level: number) => (level >= 7 ? 3 : level >= 4 ? 2 : 1)
export const buildingName = (id: BuildingId, tier: number) => `bld-${id}-${tier}`
/** Gốc (0,0) của công trình nằm ở 50% ngang, 68% dọc của ảnh. */
export const BUILDING_ORIGIN = 0.68
/** Tỉ lệ công trình cho vừa bãi đất của nó. */
export const SIZE: Record<BuildingId, number> = { hall: 1.45, recruit: 0.68, mine: 0.68, field: 0.74, alchemy: 0.68, inn: 0.72 }
export const WORLD = { w: 11400, h: 7600 }

/** Đảo bay: tranh vuông isle-<art>, tâm và cạnh tính theo bản đồ. Bấm vào thì phóng to, có route thì bấm lần nữa mở trang đó. */
export interface Isle { art: string; x: number; y: number; size: number; flip?: boolean; route?: string; name?: string }
const HALL: Isle = { art: 'hall', x: 5700, y: 1760, size: 2200 }
export const HOME: Isle = { art: 'home', x: 5700, y: 4350, size: 2600 }
export const ISLES: Isle[] = [
  HALL, HOME,
  { art: 'thap', x: 2700, y: 1750, size: 1400, route: 'tower', name: 'Tháp Trấn Yêu' },
  { art: 'cong', x: 8750, y: 1800, size: 1400, route: 'realm', name: 'Cổng Bí Cảnh' },
  { art: 'dai', x: 2750, y: 4500, size: 1400, route: 'duel', name: 'Đài Khiêu Chiến' },
  { art: 'kho', x: 8750, y: 4550, size: 1300, route: 'vault', name: 'Bảo Khố' },
  { art: 'thang', x: 4150, y: 6550, size: 1300, route: 'path', name: 'Đài Phi Thăng' },
  { art: 'sach', x: 7400, y: 6600, size: 1200, route: 'log', name: 'Tàng Thư Các' },
  { art: 'sung', x: 5750, y: 6500, size: 1350, route: 'spirit', name: 'Ngự Sủng Đài' },
  { art: 'cho', x: 8850, y: 6500, size: 1250, route: 'market', name: 'Phường Thị' },
  { art: 'son', x: 10500, y: 3250, size: 1350, route: 'battle', name: 'Sơn Môn' },
  { art: 'loi', x: 950, y: 3150, size: 1350, route: 'altar', name: 'Độ Kiếp Đài' },
  { art: 'ren', x: 10450, y: 4900, size: 1350, route: 'smith', name: 'Luyện Khí Phong' },
  // Đảo hoang, chỉ để ngắm.
  { art: 'ruong', x: 1250, y: 6350, size: 1300 },
  { art: 'truc', x: 4050, y: 3000, size: 750 }, { art: 'tung', x: 7400, y: 3050, size: 800, flip: true },
  { art: 'nui', x: 7250, y: 800, size: 620, flip: true }, { art: 'mai', x: 4150, y: 800, size: 600, flip: true }, { art: 'tung', x: 900, y: 850, size: 850 }, { art: 'ruong', x: 10550, y: 850, size: 850, flip: true },
  { art: 'nui', x: 2700, y: 6900, size: 700 }, { art: 'ho', x: 1000, y: 4900, size: 600 }, { art: 'truc', x: 10400, y: 6400, size: 700 },
]
/** Thác trên từng tranh đảo, đơn vị là phần của cạnh tranh: tim, đỉnh, đáy, bề rộng. */
export const FALLS: Record<string, [x: number, top: number, bottom: number, width: number][]> = {
  hall: [[0.073, 0.42, 0.58, 0.04], [0.243, 0.555, 0.72, 0.05], [0.903, 0.43, 0.6, 0.045]], home: [[0.094, 0.545, 0.68, 0.034], [0.177, 0.585, 0.64, 0.024], [0.656, 0.665, 0.765, 0.022], [0.758, 0.6, 0.755, 0.042], [0.921, 0.55, 0.63, 0.026]],
  nui: [[0.18, 0.46, 0.83, 0.04], [0.8, 0.55, 0.82, 0.04]], ho: [[0.5, 0.47, 0.82, 0.18]], ruong: [[0.73, 0.53, 0.87, 0.08]], mai: [[0.857, 0.56, 0.68, 0.045]], truc: [[0.782, 0.45, 0.53, 0.035]], tung: [[0.703, 0.585, 0.78, 0.045]],
  thap: [[0.19, 0.74, 0.83, 0.035], [0.855, 0.74, 0.83, 0.035]], cong: [[0.19, 0.23, 0.375, 0.04], [0.835, 0.23, 0.375, 0.04]], dai: [[0.156, 0.665, 0.765, 0.05], [0.845, 0.665, 0.765, 0.05]], kho: [[0.883, 0.4, 0.47, 0.035]],
  thang: [[0.16, 0.435, 0.59, 0.05], [0.845, 0.435, 0.59, 0.05]], sung: [[0.148, 0.54, 0.71, 0.045]], cho: [[0.215, 0.67, 0.77, 0.04], [0.8, 0.67, 0.77, 0.04]], son: [[0.135, 0.51, 0.8, 0.055]],
}
/** Điểm (fx, fy) của một tranh đảo nằm ở đâu trên bản đồ. */
const on = (i: Isle, fx: number, fy: number) => ({ x: Math.round(i.x + (fx - 0.5) * i.size), y: Math.round(i.y + (fy - 0.5) * i.size) })
/** Chỗ đệ tử cưỡi mây đáp xuống và đi dạo, một dải ngang trên từng tranh đảo: tâm ngang, tâm dọc, nửa bề rộng. Tranh nui không có chỗ phẳng. */
const GROUNDS: Record<string, [fx: number, fy: number, half: number]> = {
  hall: [0.51, 0.615, 0.1], thap: [0.5, 0.725, 0.14], cong: [0.5, 0.565, 0.24], dai: [0.5, 0.43, 0.22], kho: [0.5, 0.63, 0.2], thang: [0.5, 0.275, 0.13], sach: [0.48, 0.6, 0.16], sung: [0.5, 0.705, 0.04], cho: [0.5, 0.47, 0.15],
  son: [0.5, 0.425, 0.15], loi: [0.52, 0.455, 0.1], ren: [0.47, 0.62, 0.13],
  ho: [0.5, 0.18, 0.12], ruong: [0.19, 0.505, 0.04], mai: [0.48, 0.565, 0.18], truc: [0.45, 0.545, 0.06], tung: [0.73, 0.42, 0.12],
}
const CONG = ISLES.find(i => i.art === 'cong')!
/** Lối vào Cổng Bí Cảnh: chân và đỉnh bậc thang dẫn lên vòng xoáy, đo trên tranh. */
export const GATE = { isle: CONG, foot: on(CONG, 0.507, 0.5), mouth: on(CONG, 0.507, 0.39) }
/** Các đảo ngoài đảo chính mà đệ tử bay tới được. */
export const LANDABLE = ISLES.filter(i => GROUNDS[i.art])
/** Chỗ linh sủng chưa theo ai đứng chơi trên Ngự Sủng Đài: hai con ở pháp trận, ba con trong chuồng, một con trên phiến đá, hai con bãi cỏ. */
export const PEN = [[0.44, 0.43], [0.565, 0.445], [0.797, 0.435], [0.87, 0.46], [0.9, 0.51], [0.2, 0.49], [0.69, 0.615], [0.32, 0.6]].map(([fx, fy]) => on(ISLES.find(i => i.art === 'sung')!, fx, fy))
/** Hai đầu dải đáp của một đảo trong LANDABLE. */
export function ground(i: Isle) {
  const [fx, fy, half] = GROUNDS[i.art], mid = i.flip ? 1 - fx : fx
  return [on(i, mid - half, fy), on(i, mid + half, fy)]
}
/** Tâm bãi đất trống của từng công trình, đo trên tranh đảo; vẽ lại đảo thì đo lại, cả FALLS, GROUNDS, COURT và PROPS. */
export const PLOTS: Record<BuildingId, { isle: Isle; fx: number; fy: number }> = {
  hall: { isle: HALL, fx: 0.5, fy: 0.345 }, mine: { isle: HOME, fx: 0.28, fy: 0.365 }, recruit: { isle: HOME, fx: 0.748, fy: 0.365 },
  field: { isle: HOME, fx: 0.182, fy: 0.472 }, alchemy: { isle: HOME, fx: 0.818, fy: 0.473 }, inn: { isle: HOME, fx: 0.488, fy: 0.59 },
}
export const SITES = Object.fromEntries(Object.entries(PLOTS).map(([id, p]) => [id, on(p.isle, p.fx, p.fy)])) as Record<BuildingId, { x: number; y: number }>
/** Sân giữa đảo chính, nơi đệ tử rảnh đi dạo: hai góc. */
export const COURT = [on(HOME, 0.41, 0.41), on(HOME, 0.575, 0.495)]
/** Nơi yêu ma kéo tới và phía chúng bay vào: 1 là từ bên phải. Người giữ đứng chắn giữa nơi đó và yêu ma. */
const front = (art: string, side: 1 | -1) => { const isle = ISLES.find(i => i.art === art)!; return { isle, x: isle.x, y: isle.y, side } }
export const FRONTS: Record<Target, { isle: Isle; x: number; y: number; side: 1 | -1 }> = {
  mine: { isle: HOME, ...SITES.mine, side: -1 }, field: { isle: HOME, ...SITES.field, side: -1 }, alchemy: { isle: HOME, ...SITES.alchemy, side: 1 },
  smith: front('ren', -1), market: front('cho', 1),
}
/** Cây đá đứng rời trên đảo chính, che và bị che theo y: tên, vị trí chân, tỉ lệ, lật ngang. */
export const PROPS: [name: string, fx: number, fy: number, scale: number, flip?: boolean][] = [
  ['prop-lantern', 0.385, 0.425, 0.18], ['prop-lantern', 0.6, 0.425, 0.18], ['prop-lantern', 0.395, 0.52, 0.18], ['prop-lantern', 0.585, 0.52, 0.18],
  ['tool-quang', 0.375, 0.45, 0.32], ['tool-xo', 0.272, 0.497, 0.28], ['tool-gio', 0.25, 0.505, 0.3], ['tool-choi', 0.6, 0.6, 0.32], ['tool-gio', 0.745, 0.502, 0.3],
]
export const propSpot = (fx: number, fy: number) => on(HOME, fx, fy)
/** Đồ cầm tay của người đang làm việc. */
export const TOOLS: Partial<Record<BuildingId, string>> = { mine: 'tool-cuocchim', field: 'tool-cuoc', alchemy: 'tool-quat' }
/** Con vật trên đảo chính: tên, chỗ đứng, tỉ lệ, cách cử động, và với con đi lại thì tầm đi. */
export const PETS: [name: string, fx: number, fy: number, scale: number, way: 'nam' | 'mo' | 'bo' | 'boi', roam?: number][] = [
  ['pet-ga', 0.4, 0.475, 0.3, 'mo', 110], ['pet-ga', 0.42, 0.49, 0.26, 'mo', 90], ['pet-se', 0.5, 0.405, 0.17, 'mo', 120], ['pet-se', 0.52, 0.412, 0.16, 'mo', 100],
  ['pet-rua', 0.575, 0.5, 0.24, 'bo', 60], ['pet-meo', 0.4, 0.62, 0.32, 'nam'], ['pet-cho', 0.575, 0.63, 0.36, 'nam'], ['pet-ca', 0.645, 0.51, 0.25, 'boi', 26],
]
/** Các mỏm đá ven suối hạc thay nhau đậu. */
export const PERCHES = [on(HOME, 0.612, 0.525), on(HOME, 0.56, 0.39), on(HOME, 0.452, 0.33)]

// ---------- Nền trận và truyện tranh ----------
export type Place = 'san' | 'dien' | 'dem' | 'nui' | 'rung' | 'suoi' | 'lo' | 'hang' | 'kiem' | 'dam' | 'lua' | 'cong' | 'chinh' | 'ma' | 'phithang' | 'kiep' | 'thap' | 'set' | 'choquy' | 'day' | 'may' | 'tiec' | 'ben' | 'sanho' | 'taudam' | 'vumon' | 'longcung' | 'vongxuyen' | 'bingan' | 'naiha' | 'sinhtu' | 'diemla'
export type Drawn = { look: Look; role: Role; element: Element; mood: Mood; ladle?: boolean } | { kind: Enemy['kind']; element: Element; boss: boolean; elite?: boolean }
/** Nơi diễn ra từng ải, theo chỉ số ải. */
const STAGE_PLACE: Place[] = ['nui', 'rung', 'suoi', 'lo', 'hang', 'kiem', 'dam', 'lua', 'cong', 'dem', 'set', 'choquy', 'day', 'may', 'tiec', 'ben', 'sanho', 'taudam', 'vumon', 'longcung', 'vongxuyen', 'bingan', 'naiha', 'sinhtu', 'diemla']
export const battlefield = (stage: number) => `bg-${STAGE_PLACE[stage]}`
/** Chỗ đứng của từng ải: mười ải đầu trên tranh `bg-hanhtrinh`, năm ải sau trên `bg-hanhtrinh2`, rồi cứ năm ải một tranh, tới `bg-hanhtrinh4`, theo phần trăm bề rộng và bề cao. */
export const ROAD: [left: number, top: number][] = [[13, 89.2], [38.6, 82], [67.6, 84.4], [88.3, 75.3], [74.1, 52.3], [45, 52.3], [16.1, 48.6], [27.7, 28.6], [57, 25.7], [83.8, 20.4], [17.8, 85.4], [81.3, 74.8], [66.8, 49.9], [22.9, 52.1], [79.9, 19.3], [17.6, 85.4], [81.2, 74.6], [66.7, 49.7], [22.9, 51.7], [79.9, 19.5], [17.6, 85.4], [81.2, 74.6], [66.7, 49.7], [22.9, 51.7], [79.9, 19.5]]
/** Nền của từng tầng tháp (đếm từ 0): sảnh kín, từ tầng 21 là tầng mây, từ tầng 41 là đỉnh trời sao. */
export const towerField = (floor: number) => (floor < 20 ? 'bg-thap' : floor < 40 ? 'bg-thap2' : 'bg-thap3')
/** Lớp gần ống kính của một nền trận. Ba nền tháp dùng chung một bộ, Đại Hội mượn của bữa tiệc. */
export const foreground = (kind: 'near' | 'ru', field: string) => `${kind}-${field.slice(3).replace(/^thap\d$/, 'thap').replace('daihoi', 'tiec')}`
/** Đường chân trời của mọi tranh nền, phần chiều cao tính từ trên. */
export const HORIZON = 0.48

/** Lớp phủ sáng và vạch tốc độ của khung cận cảnh. */
export const SPEED_LINES = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#fff8e6" opacity=".55"/>${Array.from({ length: 34 }, (_, i) => {
  const t = (i / 34) * Math.PI * 2, r = 118 + (i % 3) * 26
  return `<path d="M${200 + Math.cos(t) * r * 1.25} ${165 + Math.sin(t) * r}L${200 + Math.cos(t) * 420} ${165 + Math.sin(t) * 420}" stroke="${INK}" stroke-width="${2 + (i % 3) * 2.5}" stroke-linecap="round"/>`
}).join('')}</svg>`)}`
