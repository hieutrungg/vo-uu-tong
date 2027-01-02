// Luật chơi thuần: không đụng DOM hay Phaser, để chạy test được bằng node.

import { CASES, PROPOSAL } from './cases.ts'
import type { CaseInfo, Choice, Effect } from './cases.ts'
import { GUESTS } from './guests.ts'
import type { Guest, Want } from './guests.ts'

export type Rng = () => number
export type Element = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho'
export type Role = 'the' | 'kiem' | 'phap' | 'y'
export type Job = 'field' | 'mine' | 'alchemy'
export type BuildingId = 'hall' | 'recruit' | 'inn' | Job
export type Trait = 'cuongviec' | 'luoi' | 'nhatgan' | 'bocdong' | 'cantrong' | 'hieuhoc' | 'thaman'

export type Quirk = 'kieungao' | 'lidon'
export type FormationId = 'truongxa' | 'quygiap' | 'tamtai' | 'nguhanh'
/** Đan đặc biệt; mỗi loại cần một nguyên liệu hiếm riêng nên nguyên liệu dùng chung mã này. */
export type ElixirId = 'kiep' | 'the' | 'doc' | 'cuoc'
export type ArtifactKind = 'kiem' | 'giap' | 'kinh' | 'linh' | 'holo' | 'luan'
export type WeaponKind = 'thuan' | 'guom' | 'truong' | 'bau'
export type ArtId = 'thanhmoc' | 'khovinh' | 'hanbang' | 'liethoa' | 'banthach' | 'vankiem' | 'thuynguyet' | 'phanthien' | 'kimcang' | 'hautho' | 'haonhien' | 'huyetma'
export type SpiritKind = 'ho' | 'quy' | 'phung' | 'long' | 'cao' | 'tho' | 'ke' | 'lan'
export type Side = 'chinh' | 'ma'
export type Ware = 'ore' | 'herb' | 'pill'
export type LandId = 'rung' | 'suoi' | 'lua' | 'hang' | 'kiem' | 'dam' | 'cong' | 'dem' | 'kiep' | 'thap' | 'trieu' | 'quen'
export type DoorId = 'ruong' | 'thu' | 'coquan' | 'suoi'
export type BoonId = 'phucdia' | 'truyenthua' | 'chienhon'
/** Nơi yêu ma kéo tới phá */
export type Target = Job | 'smith' | 'market'
export type DailyId = 'battle' | 'pill' | 'invite' | 'forge' | 'care' | 'judge' | 'trip' | 'deliver'

export interface Look { female: boolean; hair: number; hairColor: number; accessory: number }
export interface Disciple {
  id: number; name: string; look: Look
  role: Role; rarity: number; trait: Trait
  /** Hệ chính: quyết định khắc chế, trận Ngũ Hành và bí cảnh */
  element: Element
  /** Linh căn phụ, 0 tới 2 hệ khác hệ chính: chỉ để hợp hệ công pháp */
  extra: Element[]
  work: Record<Job, number>
  level: number; exp: number; job: Job | null
  artifact: Artifact | null
  weapon: Weapon | null
  /** Linh sủng đang theo */
  spirit: Spirit | null
  /** Công pháp đang vận hành, nhiều nhất bằng số linh căn; người vào trước đứng trước */
  running: ArtId[]
  /** Tầng của từng công pháp đã học; đổi qua lại không mất */
  arts: Partial<Record<ArtId, number>>
  /** Tật sinh ra từ cách Tông Sư phán xử */
  quirk: Quirk | null
  /** Dương là được bênh nhiều, âm là bị phạt nhiều; chạm MOOD_LIMIT thì thành tật và đếm lại */
  mood: number
  /** Số Luyện Thể Đan đã uống */
  body: number
  /** Đạo đã chọn khi lên Đại Thừa; đi theo cảnh giới nên truyền công thì sang người nhận */
  dao: DaoId | null
}
export type FeatId = 'ai' | 'sao' | 'thap' | 'canh' | 'dong' | 'lu' | 'tri' | 'can' | 'bao' | 'su' | 'phap' | 'sung' | 'khien' | 'ngheo' | 'giau' | 'nha'
export type RuleId = 'ba' | 'khongy' | 'khongthe' | 'nguhanh' | 'bonvai'
/** Đại Hội: week là số tuần tính từ thứ Hai theo giờ máy, won là số vòng đã thắng tuần này, cups là số kỳ vô địch, team là đội hình riêng (null là để máy xếp). */
export interface Meet { week: number; won: number; cups: number; team: (number | null)[] | null }
export type DaoId = 'cong' | 'thu' | 'tam'
export interface Artifact { id: number; kind: ArtifactKind; rarity: number; plus: number }
export interface Weapon { id: number; kind: WeaponKind; rarity: number; plus: number }
export type Gear = Artifact | Weapon
export interface Spirit { id: number; kind: SpiritKind; rarity: number; level: number }
/** Chuyến đi bí cảnh. Người và vật nhặt được đã định lúc lên đường, về tới nơi mới kể. */
export interface Trip { realm: number; ids: number[]; left: number; finder: number; tale: number; item: Artifact | null; mats: ElixirId[]
  /** Các ngã rẽ đã định sẵn, mỗi ngã hai cửa; step là số ngã đã qua, share là phần thưởng tích được */
  rooms: [DoorId, DoorId][]; step: number; share: number; note: string }
/** Đơn đặt hàng ở Tiên Sạn, mỗi khách một đơn. n là số lượng; với pháp bảo là phẩm chất thấp nhất chịu nhận. */
export interface Order { guest: Guest['id']; want: Want; n: number; kind?: ArtifactKind; stone: number; mats: ElixirId[] }
/** Chuyện chờ phán xử: mã chuyện và hai người trong cuộc. */
export interface Case { id: string; a: number; b: number }
/** Người đã phi thăng và ân huệ để lại cho các đời sau. */
export interface Ancestor { name: string; look: Look; role: Role; element: Element; rarity: number; boon: BoonId }
/** Đội hình của tông môn khác, giữ nguyên dạng mã; xem duel.ts */
export interface Duel { code: string; win: number; loss: number }
/** Việc trong ngày: day là ngày theo giờ máy, done đếm số lần đã làm, got là những phần thưởng đã nhận. */
export interface Daily { day: string; done: Partial<Record<DailyId, number>>; got: (DailyId | 'chest')[] }
/** Phiên chợ đang mở. heat là độ nóng của giá: 0 là giá gốc, dương là đắt. */
export interface Market { heat: Record<Ware, number>; rare: ElixirId | null; next: number }
/** Yêu ma đang kéo tới: left là số giây còn lại, pack là ải cho mượn đội hình yêu ma, ids là những người được cử ra giữ. */
export interface Siege { at: Target; left: number; pack: number; ids: number[] }
export interface LogEntry { t: number; text: string; who?: number }
export interface State {
  v: 1; last: number
  stone: number; ore: number; herb: number; pill: number
  buildings: Record<BuildingId, number>
  disciples: Disciple[]
  /** 2 ô đầu là tiền tuyến, 3 ô sau là hậu phương */
  team: (number | null)[]
  formation: FormationId | null
  candidates: Disciple[]
  /** Pháp bảo chưa ai dùng */
  artifacts: Artifact[]
  /** Vũ khí chưa ai dùng, chung chỗ với pháp bảo trong bảo khố */
  weapons: Weapon[]
  /** Linh sủng đang ở Ngự Sủng Đài, chưa theo ai */
  spirits: Spirit[]
  /** Các chương truyện đã xem: 0 là mở đầu, 1-10 đi trước từng ải, 11 là đoạn kết; phần sau xem chapterOf */
  seen: number[]
  /** Người chơi tự chọn chiêu trong trận; không thì đệ tử tự đánh */
  manual: boolean
  /** Số ải đã vượt */
  stage: number
  /** Sao của từng ải đã vượt, mỗi sao một bit theo thứ tự STARS */
  stars: number[]
  /** Số tầng tháp đã vượt */
  tower: number
  trips: Trip[]
  /** Hảo cảm từng cặp, khóa là bondKey; cặp chưa có thì là 0 */
  bonds: Record<string, number>
  /** Các cặp đạo lữ */
  couples: [number, number][]
  cases: Case[]
  /** Mã những chuyện vừa xảy ra, để không lặp lại sớm */
  heard: string[]
  /** Giây còn lại tới chuyện cần phán xử kế tiếp */
  nextCase: number
  mats: Record<ElixirId, number>
  elixirs: Record<ElixirId, number>
  /** Có mang Giải Độc Đan khi gặp địch gieo độc không */
  antidote: boolean
  orders: Order[]
  /** Giây còn lại tới vị khách kế tiếp */
  nextGuest: number
  /** Phường Thị; null là chưa mở */
  market: Market | null
  /** Danh tiếng: dương là chính đạo, âm là ma đạo; chạm SIDE_NEED thì định phe */
  fame: number
  /** Phe đã định, giữ tới khi phi thăng */
  side: Side | null
  ancestors: Ancestor[]
  /** Tên trên chiến thư */
  sect: string
  /** Chiến thư đã nhận */
  duels: Duel[]
  siege: Siege | null
  /** Giây còn lại tới lần yêu ma kéo tới kế tiếp */
  nextSiege: number
  /** Nơi đang sửa vì bị yêu ma phá, và số giây còn lại */
  broken: Partial<Record<Target, number>>
  daily: Daily
  /** Số bậc đã nhận thưởng trên Bia Công Đức; giữ qua các đời phi thăng */
  feats: Partial<Record<FeatId, number>>
  meet: Meet
  nextId: number
  log: LogEntry[]
  /** Giây còn lại tới sự kiện nhật ký kế tiếp */
  nextEvent: number
}

export const ELEMENTS: Record<Element, { name: string; beats: Element }> = {
  kim: { name: 'Kim', beats: 'moc' },
  moc: { name: 'Mộc', beats: 'tho' },
  tho: { name: 'Thổ', beats: 'thuy' },
  thuy: { name: 'Thủy', beats: 'hoa' },
  hoa: { name: 'Hỏa', beats: 'kim' },
}
export const ROLES: Record<Role, { name: string; desc: string; hp: number; atk: number; def: number; spd: number }> = {
  the: { name: 'Thể Tu', desc: 'Đứng tiền tuyến thì chịu thay đồng đội 45% đòn đánh đơn, đòn thường dễ làm choáng. Tuyệt kỹ: khiêu khích địch, hồi máu, chỉ nhận nửa sát thương.', hp: 150, atk: 18, def: 12, spd: 8 },
  kiem: { name: 'Kiếm Tu', desc: 'Đánh đơn rất đau nhưng mỏng manh. Tuyệt kỹ: một kiếm gấp 2,2 lần.', hp: 72, atk: 19, def: 6, spd: 12 },
  phap: { name: 'Pháp Tu', desc: 'Đánh xuyên hàng, xuyên giáp đá. Tuyệt kỹ: sát thương toàn địch.', hp: 77, atk: 20.5, def: 4, spd: 10 },
  y: { name: 'Y Tu', desc: 'Hồi máu và giải độc cho người yếu nhất. Tuyệt kỹ: hồi máu, giải độc cả đội.', hp: 80, atk: 18.5, def: 5, spd: 9 },
}
export const RARITIES = [
  { name: 'Phàm phẩm', mult: 1 },
  { name: 'Lương phẩm', mult: 1.2 },
  { name: 'Thượng phẩm', mult: 1.45 },
  { name: 'Cực phẩm', mult: 1.75 },
  { name: 'Tiên phẩm', mult: 2.1 },
]
interface TraitInfo { name: string; desc: string; work?: number; learn?: number; atk?: number; def?: number; spd?: number; hp?: number; luck?: number }
export const TRAITS: Record<Trait, TraitInfo> = {
  cuongviec: { name: 'Cuồng việc', desc: 'Làm việc +50%, tu luyện −20%', work: 1.5, learn: 0.8 },
  luoi: { name: 'Lười biếng', desc: 'Làm việc −30%, máu +15%', work: 0.7, hp: 1.15 },
  nhatgan: { name: 'Nhát gan', desc: 'Tốc độ +40%, công −10%', spd: 1.4, atk: 0.9 },
  bocdong: { name: 'Bốc đồng', desc: 'Công +20%, thủ −20%', atk: 1.2, def: 0.8 },
  cantrong: { name: 'Cẩn trọng', desc: 'Thủ +20%, tỉ lệ đột phá +15%', def: 1.2, luck: 0.15 },
  hieuhoc: { name: 'Hiếu học', desc: 'Tu luyện +50%', learn: 1.5 },
  thaman: { name: 'Tham ăn', desc: 'Máu +25%, hay ăn vụng đan dược', hp: 1.25 },
}
export const QUIRKS: Record<Quirk, TraitInfo> = {
  kieungao: { name: 'Kiêu ngạo', desc: 'Được bênh nhiều nên sinh kiêu: công +12%, thủ −10%', atk: 1.12, def: 0.9 },
  lidon: { name: 'Lì đòn', desc: 'Bị phạt nhiều nên quen: thủ +15%, tu luyện −10%', def: 1.15, learn: 0.9 },
}
/** Hệ số từ tính cách và tật gộp lại. */
const nature = (d: Disciple, key: 'work' | 'learn' | 'atk' | 'def' | 'spd' | 'hp') => (TRAITS[d.trait][key] ?? 1) * ((d.quirk && QUIRKS[d.quirk][key]) ?? 1)
/** Theo số linh căn. Càng ít hệ càng mạnh sớm, càng nhiều hệ càng nhiều công pháp. */
export const ROOTS = [
  { name: 'Đơn linh căn', desc: 'Công +15%, vận hành 1 công pháp', atk: 1.15, chance: 0.35 },
  { name: 'Song linh căn', desc: 'Vận hành 2 công pháp', atk: 1, chance: 0.4 },
  { name: 'Tam linh căn', desc: 'Công −8%, vận hành 3 công pháp', atk: 0.92, chance: 0.25 },
]
export const rootInfo = (d: Disciple) => ROOTS[d.extra.length]
const hasRoot = (d: Disciple, e: Element) => d.element === e || d.extra.includes(e)
function rollRoots(r: Rng): Element[] {
  const x = r(), count = x < ROOTS[0].chance ? 1 : x < ROOTS[0].chance + ROOTS[1].chance ? 2 : 3
  const left = keys(ELEMENTS), out: Element[] = []
  while (out.length < count) out.push(left.splice(Math.floor(r() * left.length), 1)[0])
  return out
}
export const REALMS = [
  'Phàm Nhân',
  'Luyện Khí sơ kỳ', 'Luyện Khí trung kỳ', 'Luyện Khí hậu kỳ',
  'Trúc Cơ sơ kỳ', 'Trúc Cơ trung kỳ', 'Trúc Cơ hậu kỳ',
  'Kết Đan sơ kỳ', 'Kết Đan trung kỳ', 'Kết Đan hậu kỳ',
  'Nguyên Anh sơ kỳ', 'Nguyên Anh trung kỳ', 'Nguyên Anh hậu kỳ',
  'Hóa Thần sơ kỳ', 'Hóa Thần trung kỳ', 'Hóa Thần hậu kỳ',
  'Luyện Hư sơ kỳ', 'Luyện Hư trung kỳ', 'Luyện Hư hậu kỳ',
  'Đại Thừa sơ kỳ', 'Đại Thừa trung kỳ', 'Đại Thừa hậu kỳ',
]
export const MAX_LEVEL = REALMS.length - 1
/** Cảnh giới lớn: 0 Phàm Nhân, 1 Luyện Khí, 2 Trúc Cơ, 3 Kết Đan, 4 Nguyên Anh, 5 Hóa Thần, 6 Luyện Hư, 7 Đại Thừa. */
export const greatRealm = (level: number) => Math.ceil(level / 3)
export const MAX_BUILDING = 10
export const PILL_EXP = 30
export const HERB_PER_PILL = 2
export const RECRUIT_COST = 60
const OFFLINE_CAP = 12 * 3600

export const BUILDINGS: Record<BuildingId, { name: string; desc: string; cost: number }> = {
  hall: { name: 'Đại Điện', desc: 'Trung tâm tông môn. Quyết định số đệ tử và cấp tối đa của công trình khác.', cost: 90 },
  field: { name: 'Linh Điền', desc: 'Trồng linh thảo để luyện đan.', cost: 50 },
  mine: { name: 'Mỏ Linh Thạch', desc: 'Đào linh thạch và khoáng thạch.', cost: 60 },
  alchemy: { name: 'Luyện Đan Phòng', desc: `Luyện ${HERB_PER_PILL} linh thảo thành 1 đan dược.`, cost: 70 },
  recruit: { name: 'Dẫn Tiên Đài', desc: 'Mời người có tiên duyên. Cấp càng cao, phẩm chất càng tốt.', cost: 60 },
  inn: { name: 'Tiên Sạn', desc: 'Khách ghé đặt đan dược, linh thảo, pháp bảo. Trả linh thạch và nguyên liệu hiếm.', cost: 60 },
}
export const JOB_NAMES: Record<Job, string> = { field: 'Trồng trọt', mine: 'Khai khoáng', alchemy: 'Luyện đan' }
export const isJob = (id: BuildingId): id is Job => id === 'field' || id === 'mine' || id === 'alchemy'

/** Hiệu ứng cộng thêm, dạng tỉ lệ: 0.1 là 10%. */
export interface Mods { hp: number; atk: number; def: number; spd: number; regen: number; stun: number; reflect: number; skill: number; adv: number; pierce: number }
export const MODS: Record<keyof Mods, (v: string) => string> = {
  hp: v => `Máu +${v}`, atk: v => `Công +${v}`, def: v => `Thủ +${v}`, spd: v => `Tốc độ +${v}`,
  regen: v => `Mỗi lượt hồi ${v} máu`, stun: v => `Đòn đánh có ${v} làm choáng`, reflect: v => `Phản lại ${v} sát thương`,
  skill: v => `Tuyệt kỹ mạnh thêm ${v}`, adv: v => `Đòn khắc hệ mạnh thêm ${v}`, pierce: v => `Bỏ qua ${v} thủ của địch`,
}
export const ARTIFACTS: Record<ArtifactKind, { name: string; mods: Partial<Mods> }> = {
  kiem: { name: 'Thanh Sương Kiếm', mods: { atk: 0.1, pierce: 0.05 } },
  giap: { name: 'Quy Bối Giáp', mods: { def: 0.15, hp: 0.08 } },
  kinh: { name: 'Hoàn Ảnh Kính', mods: { reflect: 0.07, def: 0.06 } },
  linh: { name: 'Nhiếp Tâm Linh', mods: { stun: 0.05, spd: 0.03 } },
  holo: { name: 'Dưỡng Nguyên Hồ', mods: { regen: 0.015, hp: 0.06 } },
  luan: { name: 'Truy Phong Luân', mods: { spd: 0.08, atk: 0.05 } },
}
/** Yếu bằng nửa pháp bảo, vì là ô đeo thêm; đo bằng mô phỏng. Mỗi tu phái một loại, mỗi phẩm chất một món có tên và tranh riêng. */
export const WEAPONS: Record<WeaponKind, { name: string; role: Role; names: string[]; mods: Partial<Mods> }> = {
  thuan: { name: 'Khiên', role: 'the', names: ['Nắp Vung Gia Truyền', 'Khiên Gỗ Đai Sắt', 'Vân Văn Thuẫn', 'Sư Hống Thuẫn', 'Kim Long Thần Thuẫn'], mods: { hp: 0.03, def: 0.04 } },
  guom: { name: 'Kiếm', role: 'kiem', names: ['Kiếm Gỗ Sứt Mẻ', 'Thiết Kiếm', 'Thanh Vân Kiếm', 'Liệt Diễm Kiếm', 'Phượng Vũ Thần Kiếm'], mods: { atk: 0.03, pierce: 0.02 } },
  truong: { name: 'Trượng', role: 'phap', names: ['Cành Cây Nhặt Được', 'Trượng Gỗ Xoắn', 'Ngọc Thiềm Trượng', 'Nguyệt Luân Trượng', 'Long Châu Thần Trượng'], mods: { atk: 0.02, skill: 0.03 } },
  bau: { name: 'Hồ lô', role: 'y', names: ['Bầu Nứt Dán Cao', 'Hồ Lô Dây Đỏ', 'Bích Diệp Hồ Lô', 'Liên Hoa Hồ Lô', 'Bạch Hạc Tiên Hồ'], mods: { atk: 0.02, regen: 0.003 } },
}
export const weaponOf = (role: Role) => keys(WEAPONS).find(k => WEAPONS[k].role === role)!
export const isWeapon = (a: Gear): a is Weapon => a.kind in WEAPONS
export const gearName = (a: Gear) => (isWeapon(a) ? WEAPONS[a.kind].names[a.rarity] : ARTIFACTS[a.kind].name)
/** Linh sủng yếu hơn pháp bảo cùng phẩm chất, và chỉ phát huy đủ khi theo người hợp linh căn. */
export const SPIRITS: Record<SpiritKind, { name: string; element: Element; desc: string; mods: Partial<Mods> }> = {
  ho: { name: 'Bạch Hổ', element: 'kim', desc: 'Chúa tể rừng xanh, sợ sấm.', mods: { atk: 0.05, pierce: 0.03 } },
  quy: { name: 'Huyền Quy', element: 'thuy', desc: 'Nghìn tuổi, đi tới bát cơm vẫn kịp giờ.', mods: { def: 0.08, hp: 0.04 } },
  phung: { name: 'Hỏa Phượng', element: 'hoa', desc: 'Mỗi lần hắt hơi là cháy một cái rèm.', mods: { skill: 0.06, atk: 0.03 } },
  long: { name: 'Thanh Long', element: 'moc', desc: 'Tự nhận là rồng, bị gọi là thằn lằn thì dỗi.', mods: { spd: 0.04, atk: 0.03 } },
  cao: { name: 'Cửu Vĩ Hồ', element: 'moc', desc: 'Chín cái đuôi, chải lông hết nửa ngày.', mods: { stun: 0.03, spd: 0.015 } },
  tho: { name: 'Nguyệt Thỏ', element: 'thuy', desc: 'Giã thuốc rất chăm, ăn vụng cũng chăm.', mods: { regen: 0.008, hp: 0.03 } },
  ke: { name: 'Kim Kê', element: 'kim', desc: 'Gáy đúng giờ, kể cả giờ không ai cần.', mods: { adv: 0.09, atk: 0.02 } },
  lan: { name: 'Kỳ Lân', element: 'tho', desc: 'Điềm lành biết đi, thích được gãi cằm.', mods: { hp: 0.06, reflect: 0.02 } },
}
export const MAX_SPIRIT = 10
export const PEN_SIZE = 20
export const MAX_PLUS = 10
export const VAULT_SIZE = 30
/** Vượt ải thứ i thì tông môn nhận công pháp thứ i. */
export const ARTS: { id: ArtId; name: string; element: Element; mods: Partial<Mods> }[] = [
  { id: 'thanhmoc', name: 'Thanh Mộc Trường Sinh Quyết', element: 'moc', mods: { hp: 0.12 } },
  { id: 'khovinh', name: 'Khô Vinh Tâm Kinh', element: 'moc', mods: { regen: 0.015 } },
  { id: 'hanbang', name: 'Hàn Băng Chưởng', element: 'thuy', mods: { stun: 0.05 } },
  { id: 'liethoa', name: 'Liệt Hỏa Công', element: 'hoa', mods: { atk: 0.1 } },
  { id: 'banthach', name: 'Bàn Thạch Công', element: 'tho', mods: { def: 0.18 } },
  { id: 'vankiem', name: 'Vạn Kiếm Quyết', element: 'kim', mods: { skill: 0.16 } },
  { id: 'thuynguyet', name: 'Thủy Nguyệt Bộ', element: 'thuy', mods: { spd: 0.1, atk: 0.04 } },
  { id: 'phanthien', name: 'Phần Thiên Quyết', element: 'hoa', mods: { adv: 0.2 } },
  { id: 'kimcang', name: 'Phá Giáp Kiếm Ý', element: 'kim', mods: { pierce: 0.2, atk: 0.04 } },
  { id: 'hautho', name: 'Hậu Thổ Phản Chấn Công', element: 'tho', mods: { reflect: 0.08, hp: 0.05 } },
]
type ArtInfo = (typeof ARTS)[number]
export const SIDE_NEED = 3
/** Phe định theo cách phán xử; mỗi phe có công pháp, khách Tiên Sạn và đoạn kết riêng. */
export const SIDES: Record<Side, { name: string; desc: string; art: ArtInfo }> = {
  chinh: { name: 'Chính đạo', desc: 'Xử công bằng, biết nghĩ cho đệ tử.', art: { id: 'haonhien', name: 'Hạo Nhiên Chính Khí', element: 'tho', mods: { hp: 0.09, def: 0.1, regen: 0.006 } } },
  ma: { name: 'Ma đạo', desc: 'Lợi trước, tình nghĩa tính sau.', art: { id: 'huyetma', name: 'Huyết Ma Đại Pháp', element: 'hoa', mods: { atk: 0.09, skill: 0.08 } } },
}
export const MAX_ART = 5
const ART_PILLS = [10, 25, 60, 140]

type EnemyKind = 'beast' | 'ghost' | 'golem' | 'bird' | 'snake' | 'crab'
interface Stage { name: string; story: string; level: number; /** Tên thủ lĩnh, là con đầu tiên */ boss?: string; land?: LandId; enemies: [EnemyKind, Role, Element][] }
export const STAGES: Stage[] = [
  { name: 'Chuồng gà sau núi', story: 'Có thứ gì đó ăn vụng gà của tông môn.', level: 0, enemies: [['beast', 'kiem', 'moc'], ['beast', 'the', 'moc'], ['beast', 'kiem', 'tho']] },
  { name: 'Rừng Trúc Rậm', story: 'Tiếng trúc xào xạc, mà trời không có gió.', level: 1, land: 'rung', enemies: [['ghost', 'the', 'moc'], ['ghost', 'phap', 'moc'], ['beast', 'kiem', 'moc']] },
  { name: 'Suối Lạnh', story: 'Dân làng bảo nước suối biết nói lời khó nghe.', level: 1.7, land: 'suoi', enemies: [['golem', 'the', 'thuy'], ['ghost', 'phap', 'thuy'], ['ghost', 'y', 'thuy'], ['beast', 'kiem', 'thuy']] },
  { name: 'Lò Gạch Hoang', story: 'Lò tắt đã trăm năm, sao vẫn còn khói?', level: 2.9, land: 'lua', enemies: [['golem', 'the', 'hoa'], ['beast', 'kiem', 'hoa'], ['ghost', 'phap', 'hoa'], ['ghost', 'phap', 'hoa']] },
  { name: 'Hang Thạch Vương', story: 'Thạch Vương ngủ ngàn năm, vừa bị đánh thức vì tiếng đào mỏ của bạn.', level: 3.15, boss: 'Thạch Vương', land: 'hang', enemies: [['golem', 'the', 'tho'], ['golem', 'the', 'kim'], ['ghost', 'y', 'tho']] },
  { name: 'Bãi Kiếm Gãy', story: 'Kiếm gãy vẫn còn giận chủ cũ.', level: 5.1, land: 'kiem', enemies: [['golem', 'the', 'kim'], ['ghost', 'kiem', 'kim'], ['ghost', 'kiem', 'kim'], ['ghost', 'phap', 'kim'], ['ghost', 'phap', 'kim']] },
  { name: 'Đầm Sương Độc', story: 'Đi vào thì dễ, nhớ đường ra mới khó.', level: 5.7, land: 'dam', enemies: [['beast', 'the', 'moc'], ['beast', 'the', 'thuy'], ['ghost', 'phap', 'moc'], ['ghost', 'phap', 'thuy'], ['ghost', 'y', 'moc']] },
  { name: 'Núi Lửa Nhỏ', story: 'Gọi là nhỏ vì ngọn bên cạnh còn to hơn.', level: 6.6, land: 'lua', enemies: [['golem', 'the', 'hoa'], ['golem', 'the', 'tho'], ['beast', 'kiem', 'hoa'], ['beast', 'kiem', 'hoa'], ['ghost', 'phap', 'hoa']] },
  { name: 'Cổng Âm Dương', story: 'Bảng ghi: "Người sống vui lòng quay lại".', level: 7.7, land: 'cong', enemies: [['golem', 'the', 'thuy'], ['ghost', 'kiem', 'hoa'], ['ghost', 'phap', 'kim'], ['ghost', 'phap', 'moc'], ['ghost', 'y', 'tho']] },
  { name: 'Cửu Vĩ Ma Tôn', story: 'Kẻ đứng sau mọi chuyện, kể cả vụ mất gà.', level: 8, boss: 'Cửu Vĩ Ma Tôn', land: 'dem', enemies: [['beast', 'the', 'hoa'], ['golem', 'the', 'kim'], ['ghost', 'kiem', 'thuy'], ['ghost', 'phap', 'hoa'], ['ghost', 'y', 'moc']] },
  // Từ đây là phần hai: vụ con gà cuối cùng
  { name: 'Đồi Sét Đánh', story: 'Lông gà rơi suốt dọc đường, cọng nào cũng cháy xém.', level: 9.4, land: 'kiep', enemies: [['golem', 'the', 'kim'], ['beast', 'the', 'hoa'], ['ghost', 'phap', 'kim'], ['ghost', 'phap', 'hoa'], ['ghost', 'y', 'tho']] },
  { name: 'Chợ Quỷ', story: 'Thứ gì cũng bán, trừ hóa đơn.', level: 10.5, land: 'dem', enemies: [['beast', 'the', 'moc'], ['beast', 'kiem', 'thuy'], ['ghost', 'kiem', 'moc'], ['ghost', 'phap', 'thuy'], ['ghost', 'y', 'moc']] },
  { name: 'Đáy Tháp Trấn Yêu', story: 'Tầng này không có trong sơ đồ. Có người đã tẩy đi.', level: 11, land: 'thap', enemies: [['golem', 'the', 'thuy'], ['golem', 'the', 'hoa'], ['ghost', 'kiem', 'tho'], ['ghost', 'phap', 'thuy'], ['ghost', 'phap', 'tho']] },
  { name: 'Đường Mây', story: 'Biển báo: "Người phàm đi chậm, kẻo thủng mây".', level: 11.8, land: 'cong', enemies: [['beast', 'the', 'tho'], ['golem', 'kiem', 'kim'], ['ghost', 'kiem', 'hoa'], ['ghost', 'phap', 'kim'], ['ghost', 'y', 'hoa']] },
  { name: 'Yến Tiệc Trên Mây', story: 'Bàn đã bày, khách đã đủ. Món chính thì còn kêu cục tác.', level: 12.4, boss: 'Thạch Vương Thần Tướng', land: 'kiem', enemies: [['golem', 'the', 'tho'], ['golem', 'the', 'kim'], ['ghost', 'kiem', 'kim'], ['ghost', 'phap', 'moc'], ['ghost', 'y', 'thuy']] },
  // Từ đây là phần ba: quả trứng thứ ba
  { name: 'Bến Biển Mây', story: 'Lái đò đòi vé cho cả con rồng con.', level: 13.4, land: 'trieu', enemies: [['crab', 'the', 'thuy'], ['bird', 'kiem', 'tho'], ['bird', 'kiem', 'thuy'], ['snake', 'phap', 'moc'], ['snake', 'y', 'thuy']] },
  { name: 'Rừng San Hô', story: 'Lính tuần đi ngang, nên đuổi mãi không kịp.', level: 13.6, land: 'rung', enemies: [['crab', 'the', 'hoa'], ['crab', 'the', 'kim'], ['crab', 'kiem', 'thuy'], ['snake', 'phap', 'thuy'], ['snake', 'phap', 'moc']] },
  { name: 'Tàu Đắm', story: 'Kho báu có người canh. Trong kho toàn hóa đơn.', level: 14.4, land: 'hang', enemies: [['crab', 'the', 'kim'], ['snake', 'kiem', 'kim'], ['snake', 'kiem', 'tho'], ['snake', 'phap', 'kim'], ['snake', 'y', 'tho']] },
  { name: 'Vũ Môn', story: 'Cá chép xếp hàng đợi hóa rồng. Số đang gọi: 9981.', level: 14.5, land: 'kiep', enemies: [['bird', 'the', 'moc'], ['crab', 'the', 'tho'], ['bird', 'kiem', 'thuy'], ['snake', 'phap', 'hoa'], ['snake', 'phap', 'thuy']] },
  { name: 'Long Cung', story: 'Long Vương đòi con. Con thì lại gọi con gà là mẹ.', level: 14.5, boss: 'Đông Hải Long Vương', land: 'trieu', enemies: [['snake', 'the', 'thuy'], ['crab', 'the', 'kim'], ['bird', 'kiem', 'thuy'], ['snake', 'phap', 'moc'], ['snake', 'y', 'thuy']] },
  // Từ đây là phần bốn: nồi cơm ra tòa
  { name: 'Bến Vong Xuyên', story: 'Chỉ bán vé một chiều. Xưa nay chưa ai đòi về.', level: 17.4, land: 'trieu', enemies: [['ghost', 'the', 'thuy'], ['snake', 'the', 'moc'], ['ghost', 'kiem', 'kim'], ['ghost', 'phap', 'thuy'], ['ghost', 'y', 'moc']] },
  { name: 'Đồi Bỉ Ngạn', story: 'Ma trải chiếu kín cả đồi, chờ cơm từ hôm qua.', level: 18.5, land: 'dem', enemies: [['golem', 'the', 'hoa'], ['ghost', 'kiem', 'hoa'], ['ghost', 'kiem', 'tho'], ['ghost', 'phap', 'hoa'], ['ghost', 'phap', 'moc']] },
  { name: 'Cầu Nại Hà', story: 'Canh ế cả nồi. Muốn qua cầu thì mua giúp một bát.', level: 18.7, land: 'quen', enemies: [['golem', 'the', 'thuy'], ['ghost', 'the', 'moc'], ['bird', 'kiem', 'thuy'], ['ghost', 'phap', 'thuy'], ['ghost', 'phap', 'tho']] },
  { name: 'Thư Khố Sinh Tử', story: 'Sổ sinh tử không bao giờ sai. Người chép thì có.', level: 19, land: 'thap', enemies: [['golem', 'the', 'kim'], ['golem', 'the', 'tho'], ['snake', 'kiem', 'kim'], ['ghost', 'phap', 'kim'], ['ghost', 'phap', 'tho']] },
  { name: 'Điện Diêm La', story: 'Bị cáo là một nồi cơm. Quan tòa thì đang đói.', level: 19.6, boss: 'Diêm Vương', land: 'quen', enemies: [['ghost', 'the', 'kim'], ['golem', 'the', 'hoa'], ['ghost', 'kiem', 'hoa'], ['ghost', 'phap', 'moc'], ['ghost', 'y', 'thuy']] },
]
/** Số ải của phần một: đủ chừng này thì có đoạn kết và được phi thăng. */
export const CORE = 10
/** Số ải tới hết phần hai. */
export const PART2 = 15
/** Số ải tới hết phần ba. */
export const PART3 = 20
/** Hết bí kíp để tặng thì các ải phần hai tặng pháp bảo có phẩm chất này. */
export const stageGift = (index: number) => (index < CORE ? null : index < CORE + 2 ? 3 : 4)

/** Địa thế tác động lên cả hai phe như nhau. */
const DIM = 0.7, SPRING = 1.5, HEAT = 0.03, ECHO = 2, SHARP = 1.25, FOG = 4, BROTH = 3, BLOOD = 1.25, BOLT = 0.1, SEAL = 0.6, TIDE = 1.2
export const LANDS: Record<LandId, { name: string; desc: string }> = {
  rung: { name: 'Rừng rậm', desc: 'Cây che chắn, đòn đánh cả đội yếu đi 30%.' },
  suoi: { name: 'Linh tuyền', desc: 'Mọi lượt hồi máu mạnh thêm 50%.' },
  lua: { name: 'Đất nóng', desc: 'Cuối mỗi hiệp ai cũng mất 3% máu, nhưng không gục vì nóng. Đánh nhanh thì lợi.' },
  hang: { name: 'Hang vọng', desc: 'Tiếng vang inh tai, tỉ lệ làm choáng tăng gấp đôi.' },
  kiem: { name: 'Kiếm khí', desc: 'Mọi tuyệt kỹ mạnh thêm 25%.' },
  dam: { name: 'Chướng khí', desc: 'Cứ 4 hiệp một lần, tất cả đều trúng độc. Y Tu giải được.' },
  cong: { name: 'Nghịch âm dương', desc: 'Ai chậm hơn thì được đánh trước.' },
  dem: { name: 'Huyết nguyệt', desc: 'Ai còn dưới nửa máu thì công tăng 25%.' },
  kiep: { name: 'Lôi vân', desc: 'Cuối mỗi hiệp, sét đánh người còn nhiều máu nhất mỗi bên, mất 10% máu. Sét không làm ai gục.' },
  thap: { name: 'Bùa trấn', desc: 'Bùa dán khắp nơi, mọi lượt hồi máu yếu đi 40%.' },
  trieu: { name: 'Thủy triều', desc: 'Hiệp lẻ triều lên, đòn của Pháp Tu và Y Tu mạnh thêm 20%. Hiệp chẵn triều rút, tới lượt Kiếm Tu và Thể Tu.' },
  quen: { name: 'Canh quên', desc: 'Cứ 3 hiệp một lần, ai cũng quên sạch: độc, khiêu khích và vận chiêu đều biến mất.' },
}
/** Sân khiêu chiến và địa thế trong tháp chọn theo số thứ tự ở đây. Thêm bớt thì chiến thư cũ đổi sân. */
export const COURTS: LandId[] = ['rung', 'suoi', 'lua', 'hang', 'kiem', 'dam', 'cong', 'dem', 'kiep', 'thap']

const pick = <T>(r: Rng, a: readonly T[]): T => a[Math.floor(r() * a.length)]
const keys = <K extends string>(o: Record<K, unknown>) => Object.keys(o) as K[]

// ---------- Đệ tử ----------
const FAMILY = ['Lục', 'Tô', 'Mạc', 'Cố', 'Thẩm', 'Vân', 'Diệp', 'Tiêu', 'Ôn', 'Bùi', 'Kha', 'Đinh', 'Hồ', 'Trịnh']
const MALE = ['Trường Ca', 'Vô Sự', 'Đại Ngưu', 'Tử Mặc', 'Nhất Phàm', 'Bất Bình', 'Hoài An', 'Thiết Trụ', 'Minh Viễn', 'Tam Bảo']
const FEMALE = ['Như Tuyết', 'Tiểu Mãn', 'Thanh Trà', 'Nguyệt Nhi', 'Lạc Yên', 'Bán Hạ', 'Sơ Tình', 'Cẩm Lý', 'Thu Thủy', 'Đào Hoa']

export function makeDisciple(s: Pick<State, 'nextId'>, r: Rng, rarity: number, role = pick(r, keys(ROLES))): Disciple {
  const female = r() < 0.5
  const stat = () => Math.round((5 + r() * 10) * RARITIES[rarity].mult)
  const [element, ...extra] = rollRoots(r)
  return {
    id: s.nextId++, name: `${pick(r, FAMILY)} ${pick(r, female ? FEMALE : MALE)}`,
    look: { female, hair: Math.floor(r() * 4), hairColor: Math.floor(r() * 6), accessory: Math.floor(r() * 4) },
    role, rarity, element, extra, trait: pick(r, keys(TRAITS)),
    work: { field: stat(), mine: stat(), alchemy: stat() },
    level: 0, exp: 0, job: null, artifact: null, weapon: null, spirit: null, running: [], arts: {}, quirk: null, mood: 0, body: 0, dao: null,
  }
}

export function newGame(now: number, r: Rng = Math.random): State {
  const s: State = {
    v: 1, last: now, stone: 100, ore: 20, herb: 20, pill: 5,
    buildings: { hall: 1, field: 1, mine: 1, alchemy: 1, recruit: 1, inn: 1 },
    disciples: [], team: [null, null, null, null, null], formation: null, candidates: [], artifacts: [], weapons: [], spirits: [], seen: [], manual: false,
    stage: 0, stars: [], tower: 0, trips: [], bonds: {}, couples: [], cases: [], heard: [], nextCase: 120,
    mats: noElixirs(), elixirs: noElixirs(), antidote: false, orders: [], nextGuest: 30, market: null, fame: 0, side: null, ancestors: [], sect: 'Vô Ưu Tông', duels: [], siege: null, nextSiege: 600, broken: {}, daily: newDaily(now), feats: {}, meet: { week: weekOf(now), won: 0, cups: 0, team: null }, nextId: 1, log: [], nextEvent: 20,
  }
  s.disciples = (['the', 'kiem', 'y'] as Role[]).map(role => makeDisciple(s, r, 0, role))
  s.team = autoTeam(s)
  addLog(s, 'Tông môn mở cửa. Mái điện dột, kho trống trơn, nhưng ba đệ tử đầu tiên đã đến.')
  return s
}

/** Từ đỉnh Hóa Thần trở đi mỗi cấp đắt hơn hẳn, để hai cảnh giới cuối kéo dài khoảng ba mươi giờ. */
export const expNeed = (level: number) => Math.round(60 * 1.9 ** Math.min(level, PEAK) * 2.3 ** Math.max(0, level - PEAK))
/** Tu vi ngộ ra từ chuyện trong ngày, tính theo phần của cấp đang tu. Từ đỉnh Hóa Thần chỉ được LATE phần, vì ở đó gần hết tu vi đến từ tháp và mấy chuyện này. */
const LATE = 0.25, PEAK = 15
export const insight = (d: Disciple, share: number) => expNeed(d.level) * share * (d.level < PEAK ? 1 : LATE)
export const breakCost = (level: number) => Math.round(20 * 1.8 ** level)
/** Lên đại cảnh giới (Luyện Khí → Trúc Cơ → Kết Đan → Nguyên Anh → Hóa Thần → Luyện Hư → Đại Thừa) phải qua thiên kiếp, có thể thất bại. */
const KIEP: Record<number, number> = { 3: 0.75, 6: 0.6, 9: 0.5, 12: 0.4, 15: 0.35, 18: 0.3 }
export const isKiep = (d: Disciple) => d.level in KIEP
/** Cách đỡ sét: guard là mã người hộ pháp, relic là mã pháp bảo hy sinh, elixir là uống Độ Kiếp Đan; không có gì là tự gánh. */
export type Aid = { guard: number } | { relic: number } | { elixir: true } | null
const GUARD = 0.25
export const relicWard = (a: Artifact) => 0.15 + 0.1 * a.rarity + 0.015 * a.plus
/** Pháp bảo dùng đỡ sét được: đồ trong kho và món đang đeo. */
export const wards = (s: State, d: Disciple) => [...(d.artifact ? [d.artifact] : []), ...s.artifacts]
export function breakChance(s: State, d: Disciple, aid: Aid = null): number {
  const relic = aid && 'relic' in aid ? wards(s, d).find(a => a.id === aid.relic) : undefined
  return Math.min(1, (KIEP[d.level] ?? 1) + (TRAITS[d.trait].luck ?? 0) + (aid && 'guard' in aid ? GUARD : 0) + (aid && 'elixir' in aid ? KIEP_PILL : 0) + (relic ? relicWard(relic) : 0))
}
/** Lý do x chưa hộ pháp cho d được. */
export function guardBlock(s: State, d: Disciple, x: Disciple): Result {
  const k = bondKind(s, d, x)
  if (k !== 'friend' && k !== 'partner') return 'Phải là tri kỷ hoặc đạo lữ'
  if (isAway(s, x.id)) return AWAY
  return x.level < d.level ? `Cần tới ${REALMS[d.level]}` : null
}

export interface Fighter { name: string; role: Role; element: Element; hp: number; atk: number; def: number; spd: number; mods?: Mods; trick?: Trick; /** Ô của tri kỷ và đạo lữ đứng cùng hàng */ friends?: number[]; /** Ô của đạo lữ */ partner?: number; /** Số lần trúng độc còn chặn được nhờ Giải Độc Đan */ ward?: number; dao?: DaoId | null }
export function combatStats(d: Disciple): Fighter {
  const x = totalMods(d)
  const b = ROLES[d.role], m = RARITIES[d.rarity].mult * 1.35 ** d.level, body = 1 + BODY * d.body
  return {
    name: d.name, role: d.role, element: d.element,
    hp: Math.round(b.hp * m * nature(d, 'hp') * body * (1 + x.hp)), atk: Math.round(b.atk * m * nature(d, 'atk') * rootInfo(d).atk * (1 + x.atk)),
    def: Math.round(b.def * m * nature(d, 'def') * body * (1 + x.def)), spd: b.spd * nature(d, 'spd') * (1 + x.spd), mods: x, dao: d.dao,
  }
}
/** Lực chiến chỉ để tham khảo và tự xếp đội, nên hiệu ứng đặc biệt được quy đổi ước lượng. */
export function power(f: Fighter): number {
  const m = f.mods
  const extra = m ? m.stun + m.reflect + m.regen * 5 + (m.skill + m.adv + m.pierce) * 0.3 + (f.dao === 'tam' ? 0.15 : 0) : 0
  return Math.round((f.hp + f.atk * 8 + f.def * 6) * (1 + extra))
}

// ---------- Pháp bảo, công pháp ----------
const scaleMods = (m: Partial<Mods>, k: number): Partial<Mods> => Object.fromEntries(Object.entries(m).map(([key, v]) => [key, v * k]))
export const gearMods = (a: Gear) => scaleMods((isWeapon(a) ? WEAPONS[a.kind] : ARTIFACTS[a.kind]).mods, RARITIES[a.rarity].mult * (1 + 0.12 * a.plus))
export const artInfo = (id: ArtId) => [...ARTS, SIDES.chinh.art, SIDES.ma.art].find(a => a.id === id)!
/** Không hợp linh căn nào thì chỉ phát huy được một nửa. */
export const artMods = (id: ArtId, tier: number, d: Disciple) => scaleMods(artInfo(id).mods, (1 + 0.25 * (tier - 1)) * (hasRoot(d, artInfo(id).element) ? 1 : 0.5))
function totalMods(d: Disciple): Mods {
  const sum: Mods = { hp: 0, atk: 0, def: 0, spd: 0, regen: 0, stun: 0, reflect: 0, skill: 0, adv: 0, pierce: 0 }
  for (const m of [d.dao && DAOS[d.dao].mods, d.artifact && gearMods(d.artifact), d.weapon && gearMods(d.weapon), d.spirit && spiritMods(d.spirit, d), ...d.running.map(id => artMods(id, d.arts[id] ?? 1, d))])
    if (m) for (const k of keys(sum)) sum[k] += m[k] ?? 0
  return sum
}

// ---------- Ngự Sủng Đài ----------
/** Không có chủ thì tính như hợp linh căn, để xem trước. */
export const spiritMods = (x: Spirit, d?: Disciple) => scaleMods(SPIRITS[x.kind].mods, RARITIES[x.rarity].mult * (1 + 0.1 * (x.level - 1)) * (!d || hasRoot(d, SPIRITS[x.kind].element) ? 1 : 0.5))
export const suits = (x: Spirit, d: Disciple) => hasRoot(d, SPIRITS[x.kind].element)
export const allSpirits = (s: State): { item: Spirit; owner?: Disciple }[] =>
  [...s.disciples.flatMap(d => (d.spirit ? [{ item: d.spirit, owner: d }] : [])), ...s.spirits.map(item => ({ item }))]
export const summonCost = (s: State) => { const k = 1.45 ** (s.buildings.hall - 1); return { stone: Math.round(30 * k), herb: Math.round(30 * k) } }
export function summon(s: State, r: Rng = Math.random): { error: Result; item?: Spirit } {
  const c = summonCost(s)
  if (s.spirits.length >= PEN_SIZE) return { error: 'Ngự Sủng Đài hết chỗ, hãy phóng sinh bớt' }
  if (s.stone < c.stone) return { error: LACK.stone }
  if (s.herb < c.herb) return { error: LACK.herb }
  s.stone -= c.stone
  s.herb -= c.herb
  const item: Spirit = { id: s.nextId++, kind: pick(r, keys(SPIRITS)), rarity: rollRarity(s.buildings.hall, r), level: 1 }
  s.spirits.push(item)
  tally(s, 'care')
  return { error: null, item }
}
export const feedCost = (x: Spirit) => Math.round(20 * 1.7 ** (x.level - 1))
export function feed(s: State, id: number): Result {
  const x = allSpirits(s).find(x => x.item.id === id)?.item
  if (!x) return 'Không tìm thấy linh sủng'
  if (x.level >= MAX_SPIRIT) return 'Linh sủng đã lớn hết cỡ'
  const c = feedCost(x)
  if (s.herb < c) return LACK.herb
  s.herb -= c
  x.level++
  tally(s, 'care')
  return null
}
/** Phóng sinh trả lại một ít linh thảo và nửa công nuôi. */
export function freeValue(x: Spirit): number {
  let spent = 0
  for (let level = 1; level < x.level; level++) spent += feedCost({ ...x, level })
  return Math.round(8 * (x.rarity + 1) + spent / 2)
}
export function free(s: State, id: number): Result {
  const x = s.spirits.find(x => x.id === id)
  if (!x) return 'Chỉ phóng sinh được linh sủng chưa theo ai'
  s.spirits = s.spirits.filter(y => y !== x)
  s.herb += freeValue(x)
  return null
}
/** spiritId = null để đón về đài. */
export function bestow(s: State, id: number, spiritId: number | null): Result {
  const d = find(s, id), x = s.spirits.find(x => x.id === spiritId)
  if (!d) return 'Không tìm thấy đệ tử'
  if (spiritId !== null && !x) return 'Linh sủng này đang theo người khác'
  s.spirits = s.spirits.filter(y => y !== x)
  if (d.spirit) s.spirits.push(d.spirit)
  d.spirit = x ?? null
  return null
}

// ---------- Trận pháp ----------
type Team = (Disciple | null)[]
const people = (team: Team) => team.filter(d => d !== null)
export const FORMATIONS: { id: FormationId; name: string; stage: number; desc: string; need?: string; ok?: (team: Team) => boolean; all?: Partial<Mods>; front?: Partial<Mods> }[] = [
  { id: 'truongxa', name: 'Trường Xà Trận', stage: 1, desc: 'Cả đội tốc độ +25%, công +8%, thủ −25%', all: { spd: 0.25, atk: 0.08, def: -0.25 } },
  { id: 'quygiap', name: 'Quy Giáp Trận', stage: 3, desc: 'Tiền tuyến máu +30%, thủ +50%, cả đội công −3%', all: { atk: -0.03 }, front: { hp: 0.3, def: 0.5 } },
  { id: 'tamtai', name: 'Tam Tài Trận', stage: 5, desc: 'Cả đội công, máu +4%, mỗi lượt hồi 0,5% máu', need: 'Cần Thể Tu, Y Tu và một Kiếm Tu hoặc Pháp Tu',
    ok: team => { const has = (x: Role) => people(team).some(d => d.role === x); return has('the') && has('y') && (has('kiem') || has('phap')) }, all: { atk: 0.04, hp: 0.04, regen: 0.005 } },
  { id: 'nguhanh', name: 'Ngũ Hành Trận', stage: 7, desc: 'Cả đội công, máu, thủ +8%', need: 'Cần đủ năm hệ Kim, Mộc, Thủy, Hỏa, Thổ',
    ok: team => new Set(people(team).map(d => d.element)).size === 5, all: { atk: 0.08, hp: 0.08, def: 0.08 } },
]
/** Bộ pháp bảo: đủ SET_SIZE người trong đội mang thì cả đội được hưởng. Đội có 5 người nên chỉ đủ được một bộ. */
export const SETS: { name: string; kinds: ArtifactKind[]; mods: Partial<Mods> }[] = [
  { name: 'Bộ Sương Phong', kinds: ['kiem', 'luan'], mods: { atk: 0.08, spd: 0.05 } },
  { name: 'Bộ Quy Nguyên', kinds: ['giap', 'holo'], mods: { hp: 0.1, def: 0.1 } },
  { name: 'Bộ Huyễn Tâm', kinds: ['kinh', 'linh'], mods: { reflect: 0.05, stun: 0.04 } },
]
export const SET_SIZE = 3
export const setOf = (kind: ArtifactKind) => SETS.find(x => x.kinds.includes(kind))!
export const setCount = (team: Team, set: (typeof SETS)[number]) => people(team).filter(d => d.artifact && set.kinds.includes(d.artifact.kind)).length
/** Chỉ số ra trận của cả đội, đã tính trận pháp và bộ pháp bảo. Trận chưa đủ điều kiện thì không có tác dụng. */
export function fighters(team: Team, id: FormationId | null): (Fighter | null)[] {
  const f = FORMATIONS.find(x => x.id === id), on = f && (!f.ok || f.ok(team)) ? f : undefined
  const set = SETS.find(x => setCount(team, x) >= SET_SIZE)
  return team.map((d, i) => {
    if (!d) return null
    const c = combatStats(d)
    if (!on && !set) return c
    const k = (key: keyof Mods) => (on?.all?.[key] ?? 0) + (i < 2 ? on?.front?.[key] ?? 0 : 0) + (set?.mods[key] ?? 0), mods = { ...c.mods! }
    for (const key of keys(mods)) mods[key] += k(key)
    return { ...c, hp: Math.round(c.hp * (1 + k('hp'))), atk: Math.round(c.atk * (1 + k('atk'))), def: Math.round(c.def * (1 + k('def'))), spd: c.spd * (1 + k('spd')), mods }
  })
}
export const seated = (s: State): Team => s.team.map(id => find(s, id) ?? null)
/** Đội ra trận đầy đủ: trận pháp và quan hệ. */
export function squad(s: State): (Fighter | null)[] {
  const team = seated(s), row = (i: number) => i < 2, soul = boon(s, 'chienhon')
  return fighters(team, s.formation).map((f, i) => {
    const me = team[i]
    if (!f || !me) return null
    const kin = (kinds: BondKind[]) => [0, 1, 2, 3, 4].filter(j => { const x = team[j]; return x && j !== i && kinds.includes(bondKind(s, me, x)!) })
    return { ...f, hp: Math.round(f.hp * soul), atk: Math.round(f.atk * soul), friends: kin(['friend', 'partner']).filter(j => row(j) === row(i)), partner: kin(['partner'])[0] }
  })
}
export function setFormation(s: State, id: FormationId | null): Result {
  const f = FORMATIONS.find(x => x.id === id)
  if (f && s.stage < f.stage) return `Vượt ải ${f.stage} để học ${f.name}`
  s.formation = id
  return null
}

const makeArtifact = (s: State, r: Rng, rarity: number): Artifact => ({ id: s.nextId++, kind: pick(r, keys(ARTIFACTS)), rarity, plus: 0 })
export const forgeCost = (s: State) => { const k = 1.45 ** (s.buildings.hall - 1); return { stone: Math.round(20 * k), ore: Math.round(30 * k) } }
export const stored = (s: State) => s.artifacts.length + s.weapons.length
/** Trả tiền một lần luyện; trả về lỗi nếu chưa luyện được. */
function payForge(s: State): Result {
  if (s.broken.smith) return SHUT
  const c = forgeCost(s)
  if (stored(s) >= VAULT_SIZE) return 'Bảo khố đã đầy, hãy nung chảy bớt'
  if (s.stone < c.stone) return 'Không đủ linh thạch'
  if (s.ore < c.ore) return 'Không đủ khoáng thạch'
  s.stone -= c.stone
  s.ore -= c.ore
  tally(s, 'forge')
  return null
}
export function forge(s: State, r: Rng = Math.random): { error: Result; item?: Artifact } {
  const error = payForge(s)
  if (error) return { error }
  const item = makeArtifact(s, r, rollRarity(s.buildings.hall, r))
  s.artifacts.push(item)
  return { error: null, item }
}
/** Vũ khí thì chọn được loại, chỉ phẩm chất là hên xui. */
export function forgeWeapon(s: State, kind: WeaponKind, r: Rng = Math.random): { error: Result; item?: Weapon } {
  const error = payForge(s)
  if (error) return { error }
  const item: Weapon = { id: s.nextId++, kind, rarity: rollRarity(s.buildings.hall, r), plus: 0 }
  s.weapons.push(item)
  return { error: null, item }
}
/** Mọi pháp bảo và vũ khí, cả đồ đang đeo. */
export const allGear = (s: State): { item: Gear; owner?: Disciple }[] =>
  [...s.disciples.flatMap(d => [d.artifact, d.weapon].flatMap(item => (item ? [{ item, owner: d }] : []))), ...[...s.artifacts, ...s.weapons].map(item => ({ item }))]
export const enhanceCost = (a: Gear) => Math.round(20 * 1.7 ** a.plus)
export function enhance(s: State, id: number): Result {
  const a = allGear(s).find(x => x.item.id === id)?.item
  if (!a) return 'Không tìm thấy món này'
  if (a.plus >= MAX_PLUS) return 'Đã cường hóa tối đa'
  const c = enhanceCost(a)
  if (s.ore < c) return 'Không đủ khoáng thạch'
  s.ore -= c
  a.plus++
  return null
}
/** Trả lại một ít khoáng và nửa công cường hóa. */
export function meltValue(a: Gear): number {
  let spent = 0
  for (let plus = 0; plus < a.plus; plus++) spent += enhanceCost({ ...a, plus })
  return Math.round(10 * (a.rarity + 1) + spent / 2)
}
export function melt(s: State, id: number): Result {
  const a = [...s.artifacts, ...s.weapons].find(x => x.id === id)
  if (!a) return 'Chỉ nung được đồ chưa ai dùng'
  s.artifacts = s.artifacts.filter(x => x !== a)
  s.weapons = s.weapons.filter(x => x !== a)
  s.ore += meltValue(a)
  return null
}
/** itemId = null để tháo ra. */
export function equip(s: State, id: number, itemId: number | null): Result {
  const d = find(s, id), item = s.artifacts.find(a => a.id === itemId)
  if (!d) return 'Không tìm thấy đệ tử'
  if (itemId !== null && !item) return 'Pháp bảo này đang có người dùng'
  s.artifacts = s.artifacts.filter(a => a !== item)
  if (d.artifact) s.artifacts.push(d.artifact)
  d.artifact = item ?? null
  return null
}
/** itemId = null để cất đi. */
export function arm(s: State, id: number, itemId: number | null): Result {
  const d = find(s, id), item = s.weapons.find(a => a.id === itemId)
  if (!d) return 'Không tìm thấy đệ tử'
  if (itemId !== null && !item) return 'Vũ khí này đang có người dùng'
  if (item && WEAPONS[item.kind].role !== d.role) return `Chỉ ${ROLES[WEAPONS[item.kind].role].name} dùng được`
  s.weapons = s.weapons.filter(a => a !== item)
  if (d.weapon) s.weapons.push(d.weapon)
  d.weapon = item ?? null
  return null
}

export const knownArts = (s: State) => [...ARTS.slice(0, s.stage), ...(s.side ? [SIDES[s.side].art] : [])]
export const artSlots = (d: Disciple) => 1 + d.extra.length
/** Đủ chỗ rồi thì công pháp vận hành lâu nhất nhường chỗ. */
export function practice(s: State, id: number, art: ArtId): Result {
  const d = find(s, id)
  if (!d) return 'Không tìm thấy đệ tử'
  if (!knownArts(s).some(a => a.id === art)) return 'Tông môn chưa có công pháp này'
  if (d.running.includes(art)) return null
  d.running = [...d.running, art].slice(-artSlots(d))
  d.arts[art] ??= 1
  return null
}
export const artCost = (tier: number) => ART_PILLS[tier - 1]
export function deepen(s: State, id: number, art: ArtId): Result {
  const d = find(s, id)
  if (!d?.running.includes(art)) return 'Chưa vận hành công pháp này'
  const tier = d.arts[art] ?? 1
  if (tier >= MAX_ART) return 'Đã luyện tới tầng cao nhất'
  if (s.pill < artCost(tier)) return 'Không đủ đan dược'
  s.pill -= artCost(tier)
  d.arts[art] = tier + 1
  return null
}

// ---------- Kinh tế ----------
export const capacity = (s: State) => 4 + 2 * s.buildings.hall
export const slots = (level: number) => Math.min(5, 1 + Math.ceil(level / 2))
export const workers = (s: State, job: Job) => s.disciples.filter(d => d.job === job)

/** span: tính trung bình trên chừng này giây, vì đi vắng lâu thì nơi bị phá đã sửa xong từ giữa chừng. */
const effort = (s: State, job: Job, span: number) =>
  (1 - HURT * Math.min(1, (s.broken[job] ?? 0) / span)) * boon(s, 'phucdia') * workers(s, job).reduce((n, d) => n + (d.work[job] / 10) * nature(d, 'work') * GRUDGE ** rivalsAt(s, d, job), 0) * (1 + 0.3 * (s.buildings[job] - 1))

/** Sản lượng mỗi giây; đan dược là công suất tối đa khi đủ linh thảo. */
export const rates = (s: State, span = 1) => ({
  stone: 0.6 * effort(s, 'mine', span), ore: 0.3 * effort(s, 'mine', span),
  herb: 0.5 * effort(s, 'field', span), pill: 0.15 * effort(s, 'alchemy', span),
})
/** Từ cuối Nguyên Anh, một giây tu luyện đáng giá bằng một phần cố định của cấp, không thì ngồi cả năm cũng không lên nổi. */
const RETREAT = 40 * 3600
/** Tu vi mỗi giây khi rảnh; đang làm việc chỉ được 1/5. Đạo lữ cùng rảnh ở nhà thì tu chung. */
export const learnRate = (s: State, d: Disciple) => Math.max(1, expNeed(d.level) / RETREAT) * (d.job ? 0.2 : 1) * RARITIES[d.rarity].mult * nature(d, 'learn') * boon(s, 'truyenthua') * (together(s, d) ? 1 + DUET : 1)

function gainExp(d: Disciple, amount: number) {
  d.exp = d.level >= MAX_LEVEL ? 0 : Math.min(expNeed(d.level), d.exp + amount)
}

export interface TickReport { seconds: number; stone: number; ore: number; herb: number; pill: number; events: LogEntry[] }
export function tick(s: State, now: number, r: Rng = Math.random): TickReport {
  const seconds = Math.min(OFFLINE_CAP, Math.max(0, (now - s.last) / 1000))
  s.last = now
  if (s.daily.day !== newDaily(now).day) s.daily = newDaily(now)
  if (s.meet.week !== weekOf(now)) s.meet = { ...s.meet, week: weekOf(now), won: 0, team: null }
  const before = { stone: s.stone, ore: s.ore, herb: s.herb, pill: s.pill }
  const q = rates(s, Math.max(1, seconds))
  s.stone += q.stone * seconds
  s.ore += q.ore * seconds
  s.herb += q.herb * seconds
  const brewed = Math.min(q.pill * seconds, s.herb / HERB_PER_PILL)
  s.pill += brewed
  s.herb -= brewed * HERB_PER_PILL
  for (const d of s.disciples) gainExp(d, learnRate(s, d) * seconds)

  const events: LogEntry[] = []
  for (const trip of s.trips) {
    if (trip.left <= 0) continue
    trip.left = Math.max(0, trip.left - seconds)
    if (!trip.left) events.push(addLog(s, `Đoàn đi ${SECRET_REALMS[trip.realm].name} đã tới ngã rẽ, đang đứng đợi Tông Sư chỉ đường.`, trip.finder))
  }
  for (const at of Object.keys(s.broken) as Target[]) if ((s.broken[at]! -= seconds) <= 0) {
    delete s.broken[at]
    events.push(addLog(s, `${targetName(at)} đã sửa xong, chỉ còn thiếu một viên gạch mà không ai nhận là mình lấy.`))
  }
  if (s.siege) {
    // Đi vắng thì yêu ma cũng đứng đợi, không ai mất gì khi không có mặt.
    s.siege.left -= Math.min(seconds, SIEGE_STEP)
    if (s.siege.left <= 0) {
      const bout = siegeBout(s, r)
      if (typeof bout === 'string') endSiege(s, s.siege.at, false, r)
      else resolve(bout, r)
      events.push(s.log[0])
    }
  } else if (s.stage >= SIEGE_STAGE && (s.nextSiege -= seconds) <= 0) {
    s.siege = newSiege(s, r)
    events.push(addLog(s, `Mây đen đang kéo tới ${targetName(s.siege.at)}, trong mây có tiếng cãi nhau xem ai được phá trước.`))
  }
  if (s.stage >= CASE_STAGE) {
    s.nextCase -= seconds
    while (s.nextCase <= 0) {
      if (s.cases.length < MAX_CASES) {
        const c = newCase(s, r)
        if (c) events.push(addLog(s, `Có chuyện cần Tông Sư phán xử: ${caseInfo(c).title}.`, c.a))
      }
      s.nextCase += 480 + r() * 240
    }
  }
  if (s.stage >= INN_STAGE) {
    s.nextGuest -= seconds
    while (s.nextGuest <= 0) {
      if (s.orders.length < innSlots(s.buildings.inn)) {
        const o = newOrder(s, r)
        s.orders.push(o)
        events.push(addLog(s, `${guestInfo(o).name} ghé Tiên Sạn hỏi mua hàng, gọi một ấm trà rồi ngồi đợi.`))
      }
      s.nextGuest += 240 + r() * 120
    }
  }
  if (s.stage >= MARKET_STAGE) {
    if (!s.market) {
      s.market = { heat: { ore: 0, herb: 0, pill: 0 }, rare: null, next: 0 }
      events.push(addLog(s, 'Phường Thị dựng sạp ngay dưới chân núi. Ai cũng nói bán giá vốn, và ai cũng có nhà ba gian.'))
    }
    s.market.next -= seconds
    while (s.market.next <= 0) { newSession(s, s.market, r); s.market.next += SESSION }
  }
  s.nextEvent -= seconds
  // Vắng mặt lâu chỉ kể lại tối đa 5 chuyện.
  for (let i = 0; s.nextEvent <= 0 && i < 5; i++) {
    events.push(randomEvent(s, r))
    s.nextEvent += 25 + r() * 25
  }
  if (s.nextEvent < 0) s.nextEvent = 30
  return { seconds, stone: s.stone - before.stone, ore: s.ore - before.ore, herb: s.herb - before.herb, pill: s.pill - before.pill, events }
}

export const buildCost = (id: BuildingId, level: number) => {
  const c = BUILDINGS[id].cost * 1.75 ** (level - 1)
  return { stone: Math.round(c), ore: Math.round(c * 0.4) }
}

/** Mọi hành động trả về null nếu thành công, hoặc lý do thất bại. */
export type Result = string | null

/** Lý do chưa nâng được mà không phải do thiếu tài nguyên. */
export function upgradeBlock(s: State, id: BuildingId): Result {
  const lv = s.buildings[id]
  if (lv >= MAX_BUILDING) return 'Đã đạt cấp tối đa'
  if (id === 'inn' && s.stage < INN_STAGE) return `Vượt ải ${INN_STAGE} để mở quán`
  if (id === 'hall') return s.stage < lv ? `Cần vượt ải ${lv}: ${STAGES[lv - 1].name}` : null
  return lv >= s.buildings.hall ? `Cần Đại Điện cấp ${lv + 1}` : null
}
export function upgrade(s: State, id: BuildingId): Result {
  const block = upgradeBlock(s, id)
  if (block) return block
  const c = buildCost(id, s.buildings[id])
  if (s.stone < c.stone) return 'Không đủ linh thạch'
  if (s.ore < c.ore) return 'Không đủ khoáng thạch'
  s.stone -= c.stone
  s.ore -= c.ore
  s.buildings[id]++
  addLog(s, `${BUILDINGS[id].name} được nâng lên cấp ${s.buildings[id]}.`)
  return null
}

export function assign(s: State, id: number, job: Job | null): Result {
  const d = find(s, id)
  if (!d) return 'Không tìm thấy đệ tử'
  if (isAway(s, id)) return AWAY
  if (job && d.job !== job && workers(s, job).length >= slots(s.buildings[job])) return `${BUILDINGS[job].name} đã đủ người`
  d.job = job
  return null
}
export const find = (s: State, id: number | null) => s.disciples.find(d => d.id === id)

export function usePills(s: State, id: number, count: number): Result {
  const d = find(s, id)
  if (!d) return 'Không tìm thấy đệ tử'
  if (d.level >= MAX_LEVEL) return 'Đã tới đỉnh cảnh giới'
  const room = Math.ceil((expNeed(d.level) - d.exp) / PILL_EXP)
  if (room <= 0) return 'Tu vi đã đầy, hãy đột phá'
  const n = Math.min(count, room, Math.floor(s.pill))
  if (n <= 0) return 'Hết đan dược'
  s.pill -= n
  gainExp(d, n * PILL_EXP)
  tally(s, 'pill', n)
  return null
}

export const canBreak = (d: Disciple) => d.level < MAX_LEVEL && d.exp >= expNeed(d.level)
export function breakthrough(s: State, id: number, r: Rng = Math.random, aid: Aid = null): { error: Result; success: boolean } {
  const d = find(s, id)
  if (!d || !canBreak(d)) return { error: 'Chưa đủ tu vi', success: false }
  const cost = breakCost(d.level), chance = breakChance(s, d, aid)
  if (s.stone < cost) return { error: 'Không đủ linh thạch', success: false }
  if (aid) {
    if (!isKiep(d)) return { error: 'Lần này không có thiên kiếp', success: false }
    if ('guard' in aid) {
      const x = find(s, aid.guard), block = x && x !== d ? guardBlock(s, d, x) : 'Không tìm thấy người hộ pháp'
      if (!x || block) return { error: block, success: false }
      x.exp /= 2
      addLog(s, `${x.name} che cho ${d.name} mấy đạo sét, cháy mất nửa tu vi và cả hàng lông mày.`, x.id)
    } else if ('elixir' in aid) {
      if (s.elixirs.kiep < 1) return { error: 'Hết Độ Kiếp Đan', success: false }
      s.elixirs.kiep--
      addLog(s, `${d.name} nuốt Độ Kiếp Đan, sét đánh vào kêu "bốp" như vỗ trống.`, d.id)
    } else {
      const item = wards(s, d).find(a => a.id === aid.relic)
      if (!item) return { error: 'Không còn pháp bảo này', success: false }
      s.artifacts = s.artifacts.filter(a => a !== item)
      if (d.artifact === item) d.artifact = null
      addLog(s, `${ARTIFACTS[item.kind].name} bay lên đỡ sét cho ${d.name}, rơi xuống thành một nắm tro thơm.`, d.id)
    }
  }
  s.stone -= cost
  if (r() < chance) {
    d.level++
    d.exp = 0
    addLog(s, `${d.name} đột phá thành công, bước vào ${REALMS[d.level]}!`, d.id)
    return { error: null, success: true }
  }
  d.exp /= 2
  addLog(s, `${d.name} đột phá thất bại, tóc dựng đứng vì sét, mất nửa tu vi.`, d.id)
  return { error: null, success: false }
}

// ---------- Đạo ----------
export const DAO_LEVEL = 19
const DAO_COVER = 0.2, DAO_HEAL = 0.06
/** Lên Đại Thừa được chọn một đạo, không đổi lại. */
export const DAOS: Record<DaoId, { name: string; desc: string; mods: Partial<Mods> }> = {
  cong: { name: 'Đạo Công', desc: 'Tuyệt kỹ mạnh hơn 50%.', mods: { skill: 0.5 } },
  thu: { name: 'Đạo Thủ', desc: `Máu +30%. Đứng tiền tuyến thì đỡ thay đồng đội ${100 * DAO_COVER}% đòn đánh đơn, Thể Tu thì đỡ được 65%.`, mods: { hp: 0.3 } },
  tam: { name: 'Đạo Tâm', desc: `Mỗi lần ra tuyệt kỹ, cả đội hồi ${100 * DAO_HEAL}% máu.`, mods: {} },
}
/** Đã tới Đại Thừa mà chưa chọn đạo. */
export const needsDao = (d: Disciple) => d.level >= DAO_LEVEL && !d.dao
export function chooseDao(s: State, id: number, dao: DaoId): Result {
  const d = find(s, id)
  if (!d) return 'Không tìm thấy đệ tử'
  if (d.dao) return `Đã theo ${DAOS[d.dao].name}, không đổi được`
  if (!needsDao(d)) return `Cần tới ${REALMS[DAO_LEVEL]}`
  d.dao = dao
  addLog(s, `${d.name} ngồi nghĩ ba ngày rồi chọn ${DAOS[dao].name}. Hai ngày đầu là ngủ.`, d.id)
  return null
}

// ---------- Đan phương ----------
export const INN_STAGE = 4
/** WARD quá 1 thì đội toàn Pháp Tu thắng hơn 60% ở ải 8 và 10, Y Tu mất chỗ dùng. */
const KIEP_PILL = 0.2, BODY = 0.03, WARD = 1
export const MAX_BODY = 5
/** pill là số đan dược dùng làm cốt, tăng theo cấp Đại Điện. */
export const ELIXIRS: Record<ElixirId, { name: string; mat: string; desc: string; pill: number; stage: number }> = {
  the: { name: 'Luyện Thể Đan', mat: 'Thiết Cốt Căn', desc: `Uống vào máu và thủ +3% vĩnh viễn, mỗi người tối đa ${MAX_BODY} viên.`, pill: 8, stage: INN_STAGE },
  doc: { name: 'Giải Độc Đan', mat: 'Tuyết Liên', desc: 'Mang theo khi gặp địch gieo độc: cả đội, mỗi người chặn được lần trúng độc đầu tiên. Mỗi trận tốn 1 viên.', pill: 4, stage: INN_STAGE },
  kiep: { name: 'Độ Kiếp Đan', mat: 'Lôi Kích Mộc', desc: 'Uống lúc độ thiên kiếp, tỉ lệ qua +20%.', pill: 10, stage: 5 },
  cuoc: { name: 'Đổ Mệnh Đan', mat: 'Nấm Hai Mặt', desc: '45% đổi sang tính cách khác và xóa tật, 30% tăng mạnh tu vi, 25% mất nửa tu vi.', pill: 8, stage: 6 },
}
function noElixirs(): Record<ElixirId, number> { return { kiep: 0, the: 0, doc: 0, cuoc: 0 } }
export const recipes = (s: State) => keys(ELIXIRS).filter(id => s.stage >= ELIXIRS[id].stage)
export const brewCost = (s: State, id: ElixirId) => Math.round(ELIXIRS[id].pill * 1.35 ** (s.buildings.hall - 1))
export function brew(s: State, id: ElixirId): Result {
  if (!recipes(s).includes(id)) return `Vượt ải ${ELIXIRS[id].stage} để có đan phương này`
  if (s.mats[id] < 1) return `Thiếu ${ELIXIRS[id].mat}`
  if (s.pill < brewCost(s, id)) return LACK.pill
  s.pill -= brewCost(s, id)
  s.mats[id]--
  s.elixirs[id]++
  return null
}
export function temper(s: State, id: number): Result {
  const d = find(s, id)
  if (!d) return 'Không tìm thấy đệ tử'
  if (d.body >= MAX_BODY) return 'Đã luyện thể tới giới hạn'
  if (s.elixirs.the < 1) return 'Hết Luyện Thể Đan'
  s.elixirs.the--
  d.body++
  return null
}
/** Đổ Mệnh Đan; người đã tới đỉnh cảnh giới thì chỉ còn đổi tính. */
export function gamble(s: State, id: number, r: Rng = Math.random): { error: Result; text: string } {
  const d = find(s, id)
  if (!d) return { error: 'Không tìm thấy đệ tử', text: '' }
  if (s.elixirs.cuoc < 1) return { error: 'Hết Đổ Mệnh Đan', text: '' }
  s.elixirs.cuoc--
  const x = d.level >= MAX_LEVEL ? 0 : r()
  let text: string
  if (x < 0.45) {
    d.trait = pick(r, keys(TRAITS).filter(t => t !== d.trait))
    d.quirk = null
    d.mood = 0
    text = `${d.name} ngủ một giấc, tỉnh dậy thành người khác: ${TRAITS[d.trait].name.toLowerCase()}.`
  } else if (x < 0.75) {
    gainExp(d, insight(d, 0.5))
    text = `${d.name} cười ha hả ba tiếng, tu vi tăng vọt. Hỏi cười gì thì không nhớ.`
  } else {
    d.exp /= 2
    text = `${d.name} khóc hu hu cả buổi chiều, mất nửa tu vi. Viên đan thì vẫn cười.`
  }
  addLog(s, text, d.id)
  return { error: null, text }
}

// ---------- Tiên Sạn ----------
export const innSlots = (level: number) => 2 + Math.floor((level - 1) / 4)
export const guestInfo = (o: Order) => GUESTS.find(x => x.id === o.guest)!
const rollMats = (s: State, r: Rng, n: number) => Array.from({ length: n }, () => pick(r, recipes(s)))
function newOrder(s: State, r: Rng): Order {
  const guest = pick(r, GUESTS.filter(x => (!x.side || x.side === s.side) && !s.orders.some(o => o.guest === x.id)))
  const known = recipes(s), want = pick(r, (Object.keys(guest.asks) as Want[]).filter(w => !(w in ELIXIRS) || known.includes(w as ElixirId)))
  const small = 1.35 ** s.stage, price = (k: number) => Math.round(stageReward(s.stage).stone * k * (guest.side ? 1.4 : 1) * (1 + 0.1 * (s.buildings.inn - 1)))
  if (want === 'artifact') {
    const rarity = (s.stage < 7 ? 0 : 1) + Math.floor(r() * 2)
    return { guest: guest.id, want, n: rarity, kind: pick(r, keys(ARTIFACTS)), stone: price(0.38 + 0.22 * rarity), mats: rollMats(s, r, 2) }
  }
  const [n, k] = want === 'herb' ? [Math.round(30 * small), 0.26] : want === 'pill' ? [Math.round(15 * small), 0.34] : [1, 0.45]
  return { guest: guest.id, want, n, stone: price(k), mats: rollMats(s, r, 1) }
}
/** Món sẽ giao nếu khách đặt pháp bảo: món kém nhất vẫn đạt yêu cầu, không đụng tới đồ đang đeo. */
export const orderItem = (s: State, o: Order) => s.artifacts.filter(a => a.kind === o.kind && a.rarity >= o.n).sort((a, b) => a.rarity - b.rarity || a.plus - b.plus)[0]
export function orderBlock(s: State, o: Order): Result {
  if (o.want === 'artifact') return orderItem(s, o) ? null : 'Bảo khố chưa có món rảnh nào đạt yêu cầu'
  if (o.want === 'herb' || o.want === 'pill') return s[o.want] < o.n ? LACK[o.want] : null
  return s.elixirs[o.want] < o.n ? `Chưa có ${ELIXIRS[o.want].name}` : null
}
export function deliver(s: State, guest: string): Result {
  const o = s.orders.find(x => x.guest === guest)
  if (!o) return 'Khách đã về rồi'
  const block = orderBlock(s, o)
  if (block) return block
  if (o.want === 'artifact') { const item = orderItem(s, o); s.artifacts = s.artifacts.filter(a => a !== item) }
  else if (o.want === 'herb' || o.want === 'pill') s[o.want] -= o.n
  else s.elixirs[o.want] -= o.n
  s.stone += o.stone
  for (const m of o.mats) s.mats[m]++
  s.orders = s.orders.filter(x => x !== o)
  tally(s, 'deliver')
  addLog(s, guestInfo(o).thanks)
  return null
}
export function decline(s: State, guest: string): Result {
  const o = s.orders.find(x => x.guest === guest)
  if (!o) return 'Khách đã về rồi'
  s.orders = s.orders.filter(x => x !== o)
  addLog(s, `${guestInfo(o).name} ra về tay không, uống nốt ấm trà cho đỡ phí.`)
  return null
}

// ---------- Phường Thị ----------
export const MARKET_STAGE = 5
/** Giây mỗi phiên. */
const SESSION = 300
/** Giá mỗi món tính theo công làm ra nó, nên không nghề nào bỏ được để chỉ đi mua. lot là số lượng một lần mua bán, lớn dần theo ải. */
export const WARES: Record<Ware, { name: string; base: number; lot: number }> = {
  ore: { name: 'Khoáng thạch', base: 1.5, lot: 20 },
  herb: { name: 'Linh thảo', base: 1.6, lot: 20 },
  pill: { name: 'Đan dược', base: 7, lot: 4 },
}
/** Mỗi lần mua bán đẩy giá thêm STEP; TAX thu cả hai chiều, nên mua rồi bán lại trong cùng phiên luôn lỗ. */
const STEP = 0.05, TAX = 0.1, HOT = 0.7
function newSession(s: State, m: Market, r: Rng) {
  for (const k of keys(WARES)) m.heat[k] = m.heat[k] / 2 + (r() - 0.5) * 0.5
  m.rare = pick(r, recipes(s))
}
export const lotOf = (s: State, k: Ware) => Math.round(WARES[k].lot * 1.35 ** s.stage)
/** Linh thạch phải trả khi mua, hoặc nhận về khi bán, một lô. */
export const buyPrice = (s: State, m: Market, k: Ware) => Math.ceil(lotOf(s, k) * WARES[k].base * Math.exp(m.heat[k] + STEP) * (1 + TAX))
export const sellPrice = (s: State, m: Market, k: Ware) => Math.floor(lotOf(s, k) * WARES[k].base * Math.exp(m.heat[k] - STEP) * (1 - TAX))
export const rarePrice = (s: State) => Math.round(stageReward(s.stage).stone * 0.5)
const CLOSED = `Vượt ải ${MARKET_STAGE} để mở Phường Thị`
export function buyBlock(s: State, k: Ware): Result {
  if (!s.market) return CLOSED
  if (s.broken.market) return SHUT
  if (s.market.heat[k] + STEP > HOT) return 'Sạp hết hàng, đợi phiên sau'
  return s.stone < buyPrice(s, s.market, k) ? LACK.stone : null
}
export function sellBlock(s: State, k: Ware): Result {
  if (!s.market) return CLOSED
  if (s.broken.market) return SHUT
  if (s.market.heat[k] - STEP < -HOT) return 'Chợ đầy hàng, đợi phiên sau'
  return s[k] < lotOf(s, k) ? LACK[k] : null
}
export function buy(s: State, k: Ware): Result {
  const block = buyBlock(s, k)
  if (block || !s.market) return block
  s.stone -= buyPrice(s, s.market, k)
  s[k] += lotOf(s, k)
  s.market.heat[k] += STEP
  return null
}
export function sell(s: State, k: Ware): Result {
  const block = sellBlock(s, k)
  if (block || !s.market) return block
  s.stone += sellPrice(s, s.market, k)
  s[k] -= lotOf(s, k)
  s.market.heat[k] -= STEP
  return null
}
/** Mỗi phiên chỉ có một món nguyên liệu hiếm. */
export function buyRare(s: State): Result {
  if (!s.market) return CLOSED
  if (s.broken.market) return SHUT
  if (!s.market.rare) return 'Món này đã bán, đợi phiên sau'
  if (s.stone < rarePrice(s)) return LACK.stone
  s.stone -= rarePrice(s)
  s.mats[s.market.rare]++
  s.market.rare = null
  return null
}

// ---------- Truyền công ----------
/** Cảnh giới của người truyền thay hẳn cảnh giới của người nhận, nên tổng tu vi chỉ có mất chứ không thêm. */
export function transferBlock(s: State, from: Disciple, to: Disciple): Result {
  if (from === to) return 'Không thể tự truyền cho mình'
  if (isAway(s, from.id) || isAway(s, to.id)) return AWAY
  return from.level <= to.level ? 'Cảnh giới người truyền phải cao hơn người nhận' : null
}
export function transfer(s: State, fromId: number, toId: number): Result {
  const from = find(s, fromId), to = find(s, toId)
  if (!from || !to) return 'Không tìm thấy đệ tử'
  const block = transferBlock(s, from, to)
  if (block) return block
  Object.assign(to, { level: from.level, exp: from.exp, dao: from.dao })
  Object.assign(from, { level: 0, exp: 0, dao: null })
  addLog(s, `${from.name} truyền hết công lực cho ${to.name}, trở về ${REALMS[0]}. Việc đầu tiên là hỏi bữa tối có gì.`, from.id)
  return null
}

// ---------- Chiêu mộ ----------
export function rarityOdds(level: number): number[] {
  const w = [60, 28, 8 + level * 2, 2 + level * 1.5, 0.3 + level * 0.5]
  w[0] = Math.max(8, w[0] - level * 5)
  const sum = w.reduce((a, b) => a + b)
  return w.map(x => x / sum)
}
function rollRarity(level: number, r: Rng): number {
  const odds = rarityOdds(level)
  let x = r(), i = 0
  while (i < odds.length - 1 && x >= odds[i]) x -= odds[i++]
  return i
}
export function invite(s: State, r: Rng = Math.random): Result {
  if (s.stone < RECRUIT_COST) return 'Không đủ linh thạch'
  s.stone -= RECRUIT_COST
  s.candidates = [0, 1, 2].map(() => makeDisciple(s, r, rollRarity(s.buildings.recruit, r)))
  tally(s, 'invite')
  return null
}
export function accept(s: State, id: number): Result {
  if (s.disciples.length >= capacity(s)) return 'Hết chỗ ở. Nâng Đại Điện hoặc cho bớt người xuống núi'
  const d = s.candidates.find(c => c.id === id)
  if (!d) return 'Người này đã rời đi'
  s.candidates = []
  s.disciples.push(d)
  const empty = s.team.indexOf(null)
  if (empty >= 0) s.team[empty] = d.id
  addLog(s, `${d.name} bái nhập tông môn. Hành lý gồm một chiếc chiếu và rất nhiều ước mơ.`, d.id)
  return null
}
export function dismiss(s: State, id: number): Result {
  if (s.disciples.length <= 1) return 'Tông môn không thể không còn ai'
  const d = find(s, id)
  if (!d) return 'Không tìm thấy đệ tử'
  if (isAway(s, id)) return AWAY
  if (s.disciples.every(x => x === d || isAway(s, x.id))) return LONELY
  if (d.artifact) s.artifacts.push(d.artifact)
  if (d.weapon) s.weapons.push(d.weapon)
  if (d.spirit) s.spirits.push(d.spirit)
  s.disciples = s.disciples.filter(x => x !== d)
  s.team = s.team.map(x => (x === id ? null : x))
  s.cases = s.cases.filter(c => c.a !== id && c.b !== id)
  s.couples = s.couples.filter(c => !c.includes(id))
  for (const key of Object.keys(s.bonds)) if (key.split('-').includes(String(id))) delete s.bonds[key]
  addLog(s, `${d.name} xuống núi. Mọi người vẫy tay rất lâu.`)
  return null
}

// ---------- Nhật ký ----------
export function addLog(s: State, text: string, who?: number): LogEntry {
  const e: LogEntry = { t: s.last, text, who }
  s.log.unshift(e)
  s.log.length = Math.min(s.log.length, 60)
  return e
}
type Story = (s: State, d: Disciple, o: Disciple) => string
const TRAIT_STORIES: Record<Trait, Story[]> = {
  cuongviec: [
    (s, d) => { s.stone += 15; return `${d.name} tăng ca tới nửa đêm, mang về 15 linh thạch rồi hỏi mai có được làm sớm hơn không.` },
    (s, d, o) => { gainExp(d, 15); changeBond(s, d, o, -4); return `${d.name} lập bảng chấm công cho cả tông môn. ${o.name} lặng lẽ đi đường vòng.` },
  ],
  luoi: [
    (_s, d) => { gainExp(d, 20); return `${d.name} ngủ quên dưới gốc cây, trong mơ lại ngộ ra một câu tâm pháp. (+20 tu vi)` },
    (s, d, o) => { changeBond(s, d, o, 3); return `${d.name} treo bù nhìn mặc áo mình ngoài ruộng. ${o.name} trò chuyện với nó cả buổi sáng.` },
  ],
  nhatgan: [
    (_s, d) => `${d.name} bị bóng của chính mình dọa, chạy một mạch ba vòng quanh núi. Khinh công tiến bộ rõ rệt.`,
    (s, d, o) => { gainExp(o, 15); changeBond(s, d, o, 5); return `${o.name} kể chuyện ma, ${d.name} xin ngủ nhờ suốt ba đêm. (${o.name} +15 tu vi)` },
  ],
  bocdong: [
    (s, d) => { const n = Math.min(10, Math.floor(s.stone)); s.stone -= n; return `${d.name} thách đấu với cột cờ và thắng. Tiền sửa cột hết ${n} linh thạch.` },
    (s, d, o) => { gainExp(d, 15); gainExp(o, 15); changeBond(s, d, o, -6); return `${d.name} và ${o.name} cãi nhau xem ai mạnh hơn, đánh xong cả hai cùng tiến bộ. (+15 tu vi)` },
  ],
  cantrong: [
    (s, d) => { s.ore += 8; return `${d.name} kiểm kê kho ba lần, tìm lại được 8 khoáng thạch rơi sau kệ.` },
    (_s, d) => `${d.name} viết di chúc trước khi đi hái nấm. Hái xong về nhà, sửa lại một dấu phẩy.`,
  ],
  hieuhoc: [
    (_s, d) => { gainExp(d, 30); return `${d.name} vừa đi vừa đọc sách, đâm đầu vào cột đình và khai ngộ. (+30 tu vi)` },
    (s, d, o) => { gainExp(o, 20); changeBond(s, d, o, 4); return `${d.name} giảng đạo cho ${o.name} suốt hai canh giờ. Kỳ lạ là có tác dụng. (${o.name} +20 tu vi)` },
  ],
  thaman: [
    (s, d) => {
      if (s.pill < 1) return `${d.name} lẻn vào đan phòng, phát hiện lọ rỗng, buồn bã liếm nắp lọ.`
      s.pill--
      gainExp(d, PILL_EXP)
      return `${d.name} ăn vụng một viên đan dược, khen vị quế rất đậm. (−1 đan dược)`
    },
    (s, d) => { s.herb += 10; return `${d.name} đi tìm đồ ăn khuya, lại đào được 10 linh thảo.` },
  ],
}
const COMMON_STORIES: Story[] = [
  (s, d, o) => { changeBond(s, d, o, 5); return `${d.name} và ${o.name} thi xem ai ngồi thiền lâu hơn. Cả hai đều ngủ gật.` },
  (s, d) => { s.stone += 10; return `${d.name} nhặt được 10 linh thạch trước cổng, đợi mãi không ai nhận.` },
  (s, d, o) => { changeBond(s, d, o, 4); return `${o.name} khen ${d.name} dạo này tiên khí ngời ngời. Hóa ra là mồ hôi.` },
  (_s, d) => `Một con mèo hoang nhận ${d.name} làm đệ tử. Bối phận hiện rất khó xử.`,
]
const DUEL_STORIES: Story[] = [
  (_s, d, o) => `${d.name} và ${o.name} lại tỉ thí, lần này vì tranh nhau một chiếc ghế. Cả hai cùng tiến bộ, chiếc ghế thì không.`,
  (_s, d, o) => `${d.name} luyện công tới khuya chỉ vì thấy phòng ${o.name} còn sáng đèn. ${o.name} cũng vậy.`,
]
function randomEvent(s: State, r: Rng): LogEntry {
  // Bản lưu cũ có thể không còn ai ở nhà.
  const stay = s.disciples.filter(x => !isAway(s, x.id)), home = stay.length ? stay : s.disciples
  const d = pick(r, home)
  const others = home.filter(x => x !== d)
  const o = others.length ? companion(s, d, others, r) : d
  if (bondKind(s, d, o) === 'rival') {
    for (const x of [d, o]) gainExp(x, insight(x, 0.04))
    return addLog(s, pick(r, DUEL_STORIES)(s, d, o), d.id)
  }
  // Ở nhà một mình thì chỉ kể chuyện một người, tức hàm không nhận tham số o.
  const own = TRAIT_STORIES[d.trait], story = !others.length ? pick(r, own.filter(f => f.length < 3)) : pick(r, r() < 0.35 ? COMMON_STORIES : own)
  return addLog(s, story(s, d, o), d.id)
}

// ---------- Quan hệ ----------
export type BondKind = 'partner' | 'friend' | 'rival'
export const FRIEND = 40, RIVAL = -30, PROPOSE = 70, MOOD_LIMIT = 2, CASE_STAGE = 2
/** Mỗi oan gia làm chung bớt 15% năng suất; đạo lữ tu chung thêm 30%. */
const GRUDGE = 0.85, DUET = 0.3, MAX_CASES = 3
export const BONDS: Record<BondKind, { name: string; desc: string }> = {
  partner: { name: 'Đạo lữ', desc: 'Cùng rảnh ở nhà thì tu luyện +30%. Đứng cùng hàng thì đỡ đòn cho nhau. Người này gục, người kia nổi giận, công +40%.' },
  friend: { name: 'Tri kỷ', desc: 'Đứng cùng hàng trong trận thì đỡ giúp nhau một phần đòn đánh đơn.' },
  rival: { name: 'Oan gia', desc: 'Làm chung một nơi thì năng suất −15%, nhưng hay tỉ thí nên cả hai tăng tu vi.' },
}
export const bondKey = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`
export const bondOf = (s: State, a: Disciple, b: Disciple) => s.bonds[bondKey(a.id, b.id)] ?? 0
export const partnerOf = (s: State, d: Disciple) => find(s, s.couples.find(c => c.includes(d.id))?.find(id => id !== d.id) ?? null)
export function bondKind(s: State, a: Disciple, b: Disciple): BondKind | null {
  const n = bondOf(s, a, b)
  return a !== b && partnerOf(s, a) === b ? 'partner' : n >= FRIEND ? 'friend' : n <= RIVAL ? 'rival' : null
}
export function changeBond(s: State, a: Disciple, b: Disciple, by: number) {
  if (a === b || !by) return
  const before = bondKind(s, a, b), n = Math.max(-100, Math.min(100, bondOf(s, a, b) + by))
  s.bonds[bondKey(a.id, b.id)] = n
  if (before === 'partner' && n < 0) {
    s.couples = s.couples.filter(c => !c.includes(a.id))
    addLog(s, `${a.name} và ${b.name} chia tay, mỗi người giữ một nửa gốc đào.`, a.id)
  }
  const now = bondKind(s, a, b)
  if (now !== before && now === 'friend') addLog(s, `${a.name} và ${b.name} đã thành tri kỷ, giờ có hẳn kiểu chào riêng.`, a.id)
  if (now !== before && now === 'rival') addLog(s, `${a.name} và ${b.name} đã thành oan gia, đi đường cũng phải đi nhanh hơn người kia.`, a.id)
}
const pairs = <T>(list: T[]) => list.flatMap((a, i) => list.slice(i + 1).map(b => [a, b] as const))
const rivalsAt = (s: State, d: Disciple, job: Job) => workers(s, job).filter(x => bondKind(s, d, x) === 'rival').length
const together = (s: State, d: Disciple) => { const p = partnerOf(s, d); return !!p && !d.job && !p.job && !isAway(s, d.id) && !isAway(s, p.id) }
/** Người đã thân hoặc đã ghét thì hay dính vào nhau hơn, nhờ vậy quan hệ rõ dần. */
function companion(s: State, d: Disciple, others: Disciple[], r: Rng): Disciple {
  return r() < 0.6 ? others.reduce((a, b) => (Math.abs(bondOf(s, d, b)) > Math.abs(bondOf(s, d, a)) ? b : a)) : pick(r, others)
}

export const caseInfo = (c: Case): CaseInfo => CASES.find(x => x.id === c.id)!
function newCase(s: State, r: Rng): Case | null {
  const home = s.disciples.filter(d => !isAway(s, d.id))
  if (home.length < 2) return null
  const single = home.filter(d => !partnerOf(s, d))
  const lovers = s.cases.some(c => c.id === PROPOSAL) ? undefined : pairs(single).find(([a, b]) => bondOf(s, a, b) >= PROPOSE)
  let c: Case
  if (lovers) c = { id: PROPOSAL, a: lovers[0].id, b: lovers[1].id }
  else {
    const info = pick(r, CASES.filter(x => x.id !== PROPOSAL && !s.heard.includes(x.id) && (!x.trait || home.some(d => d.trait === x.trait))))
    const able = home.filter(d => !info.trait || d.trait === info.trait)
    // Người từng được xử thì hay gây chuyện tiếp, để cách xử của Tông Sư thành nếp.
    const a = r() < 0.6 ? able.reduce((x, y) => (Math.abs(y.mood) > Math.abs(x.mood) ? y : x)) : pick(r, able)
    c = { id: info.id, a: a.id, b: companion(s, a, home.filter(d => d !== a), r).id }
    s.heard = [info.id, ...s.heard].slice(0, 6)
  }
  s.cases.push(c)
  return c
}
/** Đổi hệ số của một cách xử thành con số thật theo tiến độ hiện tại. */
export function stakes(s: State, e: Effect): Required<Record<'stone' | 'ore' | 'herb' | 'pill', number>> {
  const w = stageReward(s.stage), small = 1.35 ** s.stage
  const n = (k: number | undefined, unit: number) => Math.round((k ?? 0) * unit)
  return { stone: n(e.stone, w.stone / 4), ore: n(e.ore, w.ore / 4), herb: n(e.herb, 5 * small), pill: n(e.pill, 2 * small) }
}
export const LACK = { stone: 'Không đủ linh thạch', ore: 'Không đủ khoáng thạch', herb: 'Không đủ linh thảo', pill: 'Không đủ đan dược' }
export function choiceBlock(s: State, choice: Choice): Result {
  const cost = stakes(s, choice.effect)
  for (const k of keys(cost)) if (s[k] + cost[k] < 0) return LACK[k]
  return null
}
export const tell = (text: string, a: Disciple, b: Disciple) => text.replaceAll('{a}', a.name).replaceAll('{b}', b.name)
function sway(s: State, d: Disciple, by: number) {
  d.mood += by
  if (Math.abs(d.mood) < MOOD_LIMIT) return
  const quirk: Quirk = d.mood > 0 ? 'kieungao' : 'lidon'
  d.mood = 0
  if (d.quirk === quirk) return
  d.quirk = quirk
  addLog(s, quirk === 'kieungao' ? `${d.name} được bênh mãi thành ra kiêu ngạo, soi gương trước khi luyện công.` : `${d.name} bị phạt mãi thành ra lì đòn, còn góp ý cách phạt cho hiệu quả hơn.`, d.id)
}
function spread(s: State, by: number) {
  if (s.side) return
  s.fame += by
  if (Math.abs(s.fame) < SIDE_NEED) return
  s.side = s.fame > 0 ? 'chinh' : 'ma'
  addLog(s, `${s.side === 'chinh' ? 'Giang hồ đồn Vô Ưu Tông là chính đạo, tới xin chữ đông như hội.' : 'Giang hồ đồn Vô Ưu Tông là ma đạo, trẻ con dưới làng nghe tên là nín khóc.'} Tông môn ngộ ra ${SIDES[s.side].art.name}.`)
}
/** Xử chuyện thứ index theo cách thứ option; trả về lời kể kết quả. */
export function judge(s: State, index: number, option: number): { error: Result; text: string } {
  const c = s.cases[index], choice = c && caseInfo(c).choices[option]
  if (!choice) return { error: 'Chuyện này đã xử xong', text: '' }
  const error = choiceBlock(s, choice)
  if (error) return { error, text: '' }
  const a = find(s, c.a)!, b = find(s, c.b)!, e = choice.effect, gain = stakes(s, e)
  for (const k of keys(gain)) s[k] += gain[k]
  gainExp(a, insight(a, e.expA ?? 0))
  gainExp(b, insight(b, e.expB ?? 0))
  s.cases.splice(index, 1)
  tally(s, 'judge')
  const text = tell(choice.outcome, a, b)
  addLog(s, text, a.id)
  if (e.marry && !partnerOf(s, a) && !partnerOf(s, b)) s.couples.push([a.id, b.id])
  changeBond(s, a, b, e.bond ?? 0)
  if (e.fame) spread(s, e.fame)
  if (e.moodA) sway(s, a, e.moodA)
  if (e.moodB) sway(s, b, e.moodB)
  return { error: null, text }
}

// ---------- Chiến đấu ----------
/** Lực chiến có tính khắc hệ với địch; mỗi bậc khắc đáng 30%. */
function match(d: Disciple, foes: Fighter[]): number {
  const edge = foes.reduce((n, e) => n + advantage(d.element, e.element) - advantage(e.element, d.element), 0) / Math.max(1, foes.length)
  return power(combatStats(d)) * (1 + 0.15 * edge)
}
/** Đội cơ bản dễ dùng: một người đỡ, một người hồi máu, còn lại ưu tiên sát thương. Muốn tối ưu thì tự xếp. */
export function autoTeam(s: State, foes: Fighter[] = [], join: Rule['join'] = () => true): (number | null)[] {
  const order: Role[] = ['the', 'kiem', 'phap', 'y'], best: Disciple[] = []
  const pool = s.disciples.filter(d => !isAway(s, d.id)).sort((a, b) => match(b, foes) - match(a, foes))
  for (const roles of [['the'], ['y'], ['kiem', 'phap'], ['kiem', 'phap'], ['kiem', 'phap']] as Role[][]) {
    const free = pool.filter(d => join(best, d))
    if (!free.length) break
    const want = free.find(d => roles.includes(d.role))
    // Đúng vai mà yếu hơn hẳn thì nhường người mạnh nhất còn lại.
    const d = want && match(want, foes) >= 0.5 * match(free[0], foes) ? want : free[0]
    best.push(d)
    pool.splice(pool.indexOf(d), 1)
  }
  best.sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role))
  return [0, 1, 2, 3, 4].map(i => best[i]?.id ?? null)
}

/** Chiêu riêng của yêu ma, có từ ải TRICK_LEVEL trở đi để các ải đầu chỉ học luật cơ bản. */
export type Trick = 'leap' | 'poison' | 'shell' | 'charge'
export const TRICKS: Record<Trick, { name: string; desc: string }> = {
  leap: { name: 'Nhảy hàng', desc: 'Bỏ qua tiền tuyến, cắn thẳng hậu phương. Cần Thể Tu ở tiền tuyến chịu thay.' },
  poison: { name: 'Gieo độc', desc: 'Trúng đòn thì mất máu mỗi lượt. Cần Y Tu giải độc.' },
  shell: { name: 'Giáp đá', desc: 'Chỉ nhận 60% sát thương, trừ đòn của Pháp Tu.' },
  charge: { name: 'Vận chiêu', desc: 'Dồn lực một lượt rồi đánh rất mạnh cả đội. Làm choáng lúc dồn lực thì hụt.' },
}
const TRICK_LEVEL = 2.9
const KIND_TRICK: Record<EnemyKind, Trick> = { beast: 'leap', ghost: 'poison', golem: 'shell', bird: 'leap', snake: 'poison', crab: 'shell' }
export type Enemy = Fighter & { kind: EnemyKind; boss: boolean; /** Yêu ma phần hai, chỉ khác tranh */ elite: boolean }
/** Loài thay cho loài trong ải khi công sơn và trong tháp: cùng chiêu, cùng đủ hệ nên chỉ khác tranh và tên. */
const RAIDERS: Partial<Record<EnemyKind, EnemyKind>> = { beast: 'bird', ghost: 'snake', golem: 'crab' }
const raid = (st: Stage): Stage => ({ ...st, boss: undefined, enemies: st.enemies.map(([kind, role, e]) => [RAIDERS[kind] ?? kind, role, e]) })
/** hard: xem hardness */
export const stageEnemies = (index: number, hard = 1) => spawn(STAGES[index], STAGES[index].level, hard, index >= CORE)
function spawn(st: Stage, level: number, hard: number, elite = false): Enemy[] {
  const names: Record<EnemyKind, string> = { beast: 'Yêu Hồ', ghost: 'Oán Linh', golem: 'Thạch Yêu', bird: 'Ưng Yêu', snake: 'Xà Yêu', crab: 'Cua Tinh' }
  return st.enemies.map(([kind, role, element], i) => {
    const boss = !!st.boss && i === 0
    const b = ROLES[role], m = 0.9 * 1.4 ** level * hard
    return {
      kind, boss, elite, role, element, trick: level < TRICK_LEVEL ? undefined : boss ? 'charge' : KIND_TRICK[kind], name: boss ? st.boss! : names[kind],
      hp: Math.round(b.hp * m * (boss ? 1.6 : 1)), atk: Math.round(b.atk * m * (boss ? 1.2 : 1)),
      def: Math.round(b.def * m), spd: b.spd,
    }
  })
}

export const advantage = (a: Element, b: Element): -1 | 0 | 1 =>
  ELEMENTS[a].beats === b ? 1 : ELEMENTS[b].beats === a ? -1 : 0

/** Hệ khắc được hệ này. */
export const counter = (e: Element) => keys(ELEMENTS).find(k => ELEMENTS[k].beats === e)!

export interface Hit { type: 'damage' | 'heal' | 'reflect' | 'cover' | 'poison'; target: number; amount: number; hp: number; adv: -1 | 0 | 1; /** Vừa trúng độc, vừa chặn được độc, hoặc vừa được giải độc */ status?: 'poisoned' | 'warded' | 'cured' }
export interface BattleEvent { round: number; source: number; /** Tên chiêu phụ người chơi chọn */ title?: string; /** Tuyệt kỹ: Hồi xuân khi chỉ một người bị thương vẫn khác Hồi máu */ ult?: true; kind: 'attack' | 'skill' | 'heal' | 'guard' | 'stun' | 'poison' | 'charge' | 'burst' | 'rage' | 'brace' | 'land'; hits: Hit[] }
/** Chiêu người chơi chọn được khi tự điều khiển: đòn thường, chiêu phụ, tuyệt kỹ, thủ thế. */
export type MoveId = 'thuong' | 'phu' | 'tuyet' | 'thu'
export interface Command { move: MoveId; target?: number }
export interface Move { id: MoveId; /** Số lượt còn phải chờ */ wait: number; /** Không có thì chiêu không cần chọn mục tiêu; rỗng thì chưa dùng được */ targets?: number[] }
/** Tới lượt một người phe ta. events là mọi chuyện đã xảy ra tới lúc này. */
export interface Ask { pos: number; events: BattleEvent[]; moves: Move[]; units: { pos: number; hp: number; poison: boolean; charging: boolean; stunned: boolean }[] }
export const MOVES: Record<Role, Record<MoveId, { name: string; desc: string }>> = {
  the: { thuong: { name: 'Đấm', desc: 'Đánh một địch, 12% làm choáng.' }, phu: { name: 'Húc ngã', desc: 'Đánh 70%, thêm 50% cơ hội làm choáng.' }, tuyet: { name: 'Khiêu khích', desc: 'Hồi máu, bắt địch đánh mình, chỉ nhận nửa sát thương.' }, thu: { name: 'Thủ thế', desc: 'Chỉ nhận nửa sát thương tới lượt sau.' } },
  kiem: { thuong: { name: 'Đâm', desc: 'Đánh một địch.' }, phu: { name: 'Quét kiếm', desc: 'Đánh 55% cả hàng của địch được chọn, không ai đỡ thay được.' }, tuyet: { name: 'Nhất kiếm', desc: 'Một kiếm gấp 2,2 lần.' }, thu: { name: 'Thủ thế', desc: 'Chỉ nhận nửa sát thương tới lượt sau.' } },
  phap: { thuong: { name: 'Phóng phép', desc: 'Đánh một địch ở bất cứ hàng nào.' }, phu: { name: 'Xuyên tâm', desc: 'Đánh 85%, bỏ qua khiêu khích, không ai đỡ thay được.' }, tuyet: { name: 'Vạn pháp', desc: 'Đánh 45% mọi địch.' }, thu: { name: 'Thủ thế', desc: 'Chỉ nhận nửa sát thương tới lượt sau.' } },
  y: { thuong: { name: 'Hồi máu', desc: 'Hồi máu và giải độc cho một người.' }, phu: { name: 'Châm độc', desc: 'Đánh 40% và gieo độc ba lượt.' }, tuyet: { name: 'Hồi xuân', desc: 'Hồi máu, giải độc cả đội.' }, thu: { name: 'Thủ thế', desc: 'Chỉ nhận nửa sát thương tới lượt sau.' } },
}
export interface BattleResult { win: boolean; events: BattleEvent[]; rounds: number; /** Số người phe ta gục */ fallen: number; /** Số người phe ta ra trận */ size: number }
export const MAX_ROUNDS = 20
/** Các hệ số này dò bằng mô phỏng để mỗi ải hợp một kiểu đội; đổi thì chạy lại kiểm thử cân bằng. */
const COVER = 0.45, THE_STUN = 0.12, POISON_TURNS = 3, REST = 3, BASH = 0.7, BASH_STUN = 0.5, SWEEP = 0.55, SNIPE = 0.85, NEEDLE = 0.4, POISON = 0.06, SHELL = 0.6, BURST = 0.8
/** Tri kỷ đỡ một phần tư đòn, và chỉ chịu nửa phần mình đỡ. */
const FRIEND_COVER = 0.25, FRIEND_EASE = 0.5, RAGE = 1.4
/** Đánh hết trận không cần người chọn chiêu. */
export function battle(ours: (Fighter | null)[], theirs: (Fighter | null)[], r: Rng = Math.random, land?: LandId): BattleResult {
  const turns = fight(ours, theirs, r, land)
  for (;;) { const step = turns.next(); if (step.done) return step.value }
}
/** Phe ta ở ô 0-4, phe địch ở ô 5-9; trong mỗi phe, 2 ô đầu là tiền tuyến.
 *  Dừng lại hỏi ở mỗi lượt của phe ta; không trả lời hoặc trả lời sai luật thì người đó tự đánh. */
export function* fight(ours: (Fighter | null)[], theirs: (Fighter | null)[], r: Rng = Math.random, land?: LandId): Generator<Ask, BattleResult, Command | undefined> {
  const units = [...ours, ...theirs].flatMap((f, i) => {
    if (!f) return []
    const pos = i < ours.length ? i : 5 + i - ours.length
    return [{ f, pos, side: pos < 5 ? 0 : 1, hp: f.hp, turns: 0, rest: 0, guard: false, brace: false, stunned: false, immune: false, poison: 0, charging: false, rage: false, ward: f.ward ?? 0 }]
  })
  type Unit = (typeof units)[number]
  const alive = (side: number) => units.filter(u => u.side === side && u.hp > 0)
  const events: BattleEvent[] = []
  let round = 0
  const over = () => !alive(0).length || !alive(1).length
  /** Phần đòn đánh đơn mà người này đỡ thay đồng đội. */
  const covering = (x: Unit) => (x.pos % 5 < 2 ? (x.f.role === 'the' ? COVER : 0) + (x.f.dao === 'thu' ? DAO_COVER : 0) : 0)

  while (round < MAX_ROUNDS && !over()) {
    round++
    if (land === 'dam' && round % FOG === 0) {
      events.push({ round, source: -1, kind: 'land', hits: units.filter(u => u.hp > 0).map(u => {
        const warded = u.ward > 0
        if (warded) u.ward--
        else u.poison = POISON_TURNS
        return { type: 'poison', target: u.pos, amount: 0, hp: u.hp, adv: 0, status: warded ? 'warded' : 'poisoned' }
      }) })
    }
    if (land === 'quen' && round % BROTH === 0) {
      const lost = units.filter(u => u.hp > 0 && (u.poison || u.guard || u.charging))
      for (const u of lost) { u.poison = 0; u.guard = u.charging = false }
      if (lost.length) events.push({ round, source: -1, kind: 'land', hits: lost.map(u => ({ type: 'poison', target: u.pos, amount: 0, hp: u.hp, adv: 0, status: 'cured' })) })
    }
    for (const u of [...units].sort((a, b) => (b.f.spd - a.f.spd) * (land === 'cong' ? -1 : 1))) {
      if (u.hp <= 0) continue
      if (over()) break
      if (u.poison) {
        u.poison--
        const amount = Math.min(u.hp, Math.round(u.f.hp * POISON))
        u.hp -= amount
        events.push({ round, source: u.pos, kind: 'poison', hits: [{ type: 'poison', target: u.pos, amount, hp: u.hp, adv: 0 }] })
        if (!u.hp) continue
      }
      if (u.stunned) {
        // Vừa choáng xong thì miễn choáng tới hết lượt sau, tránh bị khóa cứng.
        u.stunned = false
        u.immune = true
        u.charging = false
        events.push({ round, source: u.pos, kind: 'stun', hits: [] })
        continue
      }
      u.turns++
      u.rest++
      u.guard = u.brace = false
      if (!u.rage && u.f.partner !== undefined && units.some(x => x.side === u.side && x.pos % 5 === u.f.partner && x.hp <= 0)) {
        u.rage = true
        events.push({ round, source: u.pos, kind: 'rage', hits: [] })
      }
      const atk = u.f.atk * (u.rage ? RAGE : 1) * (land === 'dem' && u.hp < u.f.hp / 2 ? BLOOD : 1)
      const burst = u.charging
      u.charging = false
      if (u.f.trick === 'charge' && !burst && u.turns % 3 === 0) {
        u.charging = true
        u.rest = 0
        u.immune = false
        events.push({ round, source: u.pos, kind: 'charge', hits: [] })
        continue
      }
      const foes = alive(1 - u.side), allies = alive(u.side)
      const taunt = foes.find(t => t.guard), front = foes.filter(t => t.pos % 5 < 2), back = foes.filter(t => t.pos % 5 >= 2)
      const near = u.f.trick === 'leap' && back.length ? back : front.length ? front : foes
      let order: Command | undefined
      if (u.side === 0) {
        const at = (list: Unit[]) => list.map(t => t.pos), reach = at(taunt ? [taunt] : u.f.role === 'phap' ? foes : near), needy = at(allies.filter(a => a.hp < a.f.hp || a.poison))
        const healer = u.f.role === 'y'
        const moves: Move[] = [
          { id: 'thuong', wait: 0, targets: healer ? needy : reach }, { id: 'phu', wait: 0, targets: u.f.role === 'phap' ? at(foes) : reach },
          { id: 'tuyet', wait: Math.max(0, REST - u.rest), targets: u.f.role === 'kiem' ? reach : healer && !needy.length ? [] : undefined }, { id: 'thu', wait: 0 },
        ]
        const said = yield { pos: u.pos, events, moves, units: units.filter(x => x.hp > 0).map(x => ({ pos: x.pos, hp: x.hp / x.f.hp, poison: x.poison > 0, charging: x.charging, stunned: x.stunned })) }
        const move = said && moves.find(m => m.id === said.move)
        if (move && !move.wait && (!move.targets || move.targets.includes(said.target!))) order = said
      }
      const skill = order ? order.move === 'tuyet' : u.rest >= REST
      if (skill) u.rest = 0
      const mods = u.f.mods, boost = skill ? (1 + (mods?.skill ?? 0)) * (land === 'kiem' ? SHARP : 1) : 1, wide = land === 'rung' ? DIM : 1
      const tide = land !== 'trieu' ? 1 : (u.f.role === 'phap' || u.f.role === 'y') === (round % 2 === 1) ? TIDE : 1
      let recoil = 0
      const covers: Hit[] = []
      const stun = ((mods?.stun ?? 0) + (u.f.role === 'the' ? THE_STUN : 0)) * (land === 'hang' ? ECHO : 1)
      const strike = (t: Unit, mult: number, single = false, daze = stun, toxic = u.f.trick === 'poison'): Hit => {
        const adv = advantage(u.f.element, t.f.element)
        const raw = (1.15 * atk * atk) / (atk + t.f.def * Math.max(0, 1 - (mods?.pierce ?? 0)))
        const shell = t.f.trick === 'shell' && u.f.role !== 'phap' ? SHELL : 1
        const full = raw * mult * shell * tide * [0.75, 1, 1.35 + (mods?.adv ?? 0)][adv + 1] * (0.9 + r() * 0.2)
        const tank = single && t.f.role !== 'the' ? foes.filter(x => x !== t && x.hp > 0 && covering(x)).sort((a, b) => covering(b) - covering(a))[0] : undefined
        const friend = single && !tank ? foes.find(x => x.hp > 0 && t.f.friends?.includes(x.pos % 5)) : undefined
        const saver = tank ?? friend, part = tank ? covering(tank) : friend ? FRIEND_COVER : 0
        if (saver) {
          const share = Math.max(1, Math.round(full * part * (tank ? 1 : FRIEND_EASE) * (saver.guard || saver.brace ? 0.5 : 1)))
          saver.hp = Math.max(0, saver.hp - share)
          covers.push({ type: 'cover', target: saver.pos, amount: share, hp: saver.hp, adv: 0 })
        }
        const amount = Math.max(1, Math.round(full * (1 - part) * (t.guard || t.brace ? 0.5 : 1)))
        t.hp = Math.max(0, t.hp - amount)
        recoil += amount * (t.f.mods?.reflect ?? 0)
        if (t.hp > 0 && !t.immune && r() < daze) t.stunned = true
        const venom = toxic && t.hp > 0, poisoned = venom && !t.ward
        if (poisoned) t.poison = POISON_TURNS
        else if (venom) t.ward--
        return { type: 'damage', target: t.pos, amount, hp: t.hp, adv, status: poisoned ? 'poisoned' : venom ? 'warded' : undefined }
      }
      const heal = (t: Unit, amount: number): Hit => {
        const n = Math.min(Math.round(amount * (land === 'suoi' ? SPRING : land === 'thap' ? SEAL : 1)), t.f.hp - t.hp)
        t.hp += n
        const cured = u.f.role === 'y' && t.poison > 0
        if (cured) t.poison = 0
        return { type: 'heal', target: t.pos, amount: n, hp: t.hp, adv: 0, status: cured ? 'cured' : undefined }
      }
      const before = mods?.regen && u.hp < u.f.hp ? [heal(u, u.f.hp * mods.regen)] : []
      const emit = (kind: BattleEvent['kind'], hits: Hit[]) => {
        hits.push(...covers)
        if (skill && u.f.dao === 'tam') hits.push(...allies.filter(a => a.hp > 0 && a.hp < a.f.hp).map(a => heal(a, a.f.hp * DAO_HEAL)))
        const returned = Math.round(recoil)
        if (returned > 0) {
          u.hp = Math.max(0, u.hp - returned)
          hits.push({ type: 'reflect', target: u.pos, amount: returned, hp: u.hp, adv: 0 })
        }
        events.push({ round, source: u.pos, kind, hits: [...before, ...hits], ...(skill && { ult: true }), ...(order?.move === 'phu' && { title: MOVES[u.f.role].phu.name }) })
      }
      const hurt = allies.filter(a => a.hp < a.f.hp)
      // Chỗ ngắm của người chơi; chiêu phụ và thủ thế chỉ có khi có lệnh.
      const aim = order?.target === undefined ? undefined : units.find(x => x.pos === order.target)

      if (order?.move === 'thu') {
        u.brace = true
        emit('brace', [])
      } else if (order?.move === 'phu') {
        const t = aim!, role = u.f.role
        emit(role === 'kiem' ? 'skill' : 'attack', role === 'the' ? [strike(t, BASH, true, stun + BASH_STUN)]
          : role === 'kiem' ? foes.filter(x => (x.pos % 5 < 2) === (t.pos % 5 < 2)).map(x => strike(x, SWEEP * wide))
          : role === 'phap' ? [strike(t, SNIPE)] : [strike(t, NEEDLE, true, stun, true)])
      } else if (burst) emit('burst', foes.map(t => strike(t, BURST * wide)))
      else if (u.f.role === 'the' && skill) {
        u.guard = true
        emit('guard', [heal(u, u.f.hp * 0.2 * boost)])
      } else if (u.f.role === 'y' && (hurt.length || order)) {
        if (skill) emit('heal', allies.filter(a => a.hp < a.f.hp || (order && a.poison)).map(a => heal(a, atk * 0.65 * boost)))
        else emit('heal', [heal(aim ?? hurt.reduce((a, b) => (a.hp / a.f.hp < b.hp / b.f.hp ? a : b)), atk * 1.25)])
      } else if (u.f.role === 'phap') {
        emit(skill ? 'skill' : 'attack', skill ? foes.map(t => strike(t, 0.45 * boost * wide)) : [strike(aim ?? taunt ?? pick(r, foes), 1, true)])
      } else {
        const t = aim ?? taunt ?? pick(r, near)
        const big = skill && u.f.role === 'kiem'
        emit(big ? 'skill' : 'attack', [strike(t, big ? 2.2 * boost : 1, true)])
      }
      u.immune = false
    }
    if (land === 'lua' && !over()) {
      events.push({ round, source: -1, kind: 'land', hits: units.filter(u => u.hp > 0).map(u => {
        const amount = Math.min(u.hp - 1, Math.round(u.f.hp * HEAT))
        u.hp -= amount
        return { type: 'poison', target: u.pos, amount, hp: u.hp, adv: 0 }
      }) })
    }
    if (land === 'kiep' && !over()) {
      events.push({ round, source: -1, kind: 'land', hits: [0, 1].map(side => {
        const u = alive(side).reduce((a, b) => (b.hp > a.hp ? b : a)), amount = Math.min(u.hp - 1, Math.round(u.f.hp * BOLT))
        u.hp -= amount
        return { type: 'poison', target: u.pos, amount, hp: u.hp, adv: 0 }
      }) })
    }
  }
  return { win: alive(0).length > 0 && !alive(1).length, events, rounds: round, fallen: units.filter(u => u.side === 0 && u.hp <= 0).length, size: units.filter(u => u.side === 0).length }
}

/** Từ phần bốn tu vi thưởng tăng chậm lại, không thì một mạch năm ải là vọt lên Đại Thừa. */
export const stageReward = (index: number) => ({ stone: Math.round(80 * 1.6 ** index), ore: Math.round(40 * 1.6 ** index), exp: Math.round(40 * 1.7 ** Math.min(index, PART3 - 1) * 1.25 ** Math.max(0, index - PART3 + 1)) })

/** Ba sao của mỗi ải; vượt ải là có sao đầu, hai sao sau có thể lấy ở những lần đánh khác nhau. */
export const FAST = 8
export const STARS = ['Vượt ải', 'Không ai gục', `Thắng trong ${FAST} hiệp`]
const starsOf = (x: BattleResult) => (x.win ? 1 : 0) | (x.win && !x.fallen ? 2 : 0) | (x.win && x.rounds <= FAST ? 4 : 0)
export const starCount = (s: State) => s.stars.reduce((n, m) => n + (m & 1) + ((m >> 1) & 1) + (m >> 2), 0)
/** Mốc sao tặng pháp bảo: số sao và phẩm chất. Chỉ trao lúc vừa vượt mốc, nên mốc mới phải cao hơn số sao tối đa của bản trước. */
export const STAR_GIFTS: [need: number, rarity: number][] = [[10, 2], [20, 3], [30, 4], [40, 4], [50, 4], [65, 4]]
export const starReward = (index: number) => { const w = stageReward(index); return { stone: Math.round(w.stone / 2), ore: Math.round(w.ore / 2) } }

export interface Fought { error: Result; result?: BattleResult; index: number; /** Lần đầu vượt ải này */ first?: boolean; /** Các sao mới, cùng kiểu với State.stars */ gained?: number; /** Phẩm chất pháp bảo tặng khi chạm mốc sao */ gift?: number; /** Những người giữ đảo và nguyên liệu hiếm thu được */ crew?: (number | null)[]; mats?: ElixirId[] }
/** Trận đã bày xong nhưng chưa đánh; settle ghi kết quả và trao thưởng, gọi đúng một lần khi đánh xong. */
export interface Bout<T> { ours: (Fighter | null)[]; theirs: (Fighter | null)[]; land?: LandId; settle(x: BattleResult): T }
/** Đánh luôn cho xong, không ai chọn chiêu. */
export const resolve = <T>(b: Bout<T>, r: Rng) => b.settle(battle(b.ours, b.theirs, r, b.land))
function engage(s: State, enemies: Enemy[], w: { stone: number; ore: number; exp: number } | null, land: LandId | undefined, settle: (x: BattleResult) => Fought, ids = s.team): Bout<Fought> | string {
  const side = { ...s, team: ids }, team = seated(side)
  if (!team.some(Boolean)) return 'Đội hình đang trống'
  const ward = s.antidote && s.elixirs.doc >= 1 && enemies.some(e => e.trick === 'poison') ? WARD : 0
  return { ours: squad(side).map(f => f && { ...f, ward }), theirs: enemies, land, settle(result) {
    if (ward) s.elixirs.doc--
    tally(s, 'battle')
    if (result.win && w) {
      s.stone += w.stone
      s.ore += w.ore
      team.forEach(d => d && gainExp(d, w.exp))
      for (const [a, b] of pairs(people(team))) changeBond(s, a, b, 1)
    }
    return settle(result)
  } }
}
/** Đánh ải kế tiếp, hoặc đánh lại ải cũ để kiếm sao còn thiếu; đánh lại không có thưởng gì khác. */
export function stageBout(s: State, r: Rng = Math.random, index = s.stage): Bout<Fought> | string {
  if (!STAGES[index]) return 'Đã vượt mọi ải'
  if (index > s.stage) return `Phải vượt ải ${index} trước`
  const first = index === s.stage
  return engage(s, stageEnemies(index, hardness(s)), first ? stageReward(index) : null, STAGES[index].land, result => settleStage(s, r, index, first, result))
}
export function fightStage(s: State, r: Rng = Math.random, index = s.stage): Fought {
  const b = stageBout(s, r, index)
  return typeof b === 'string' ? { error: b, index } : resolve(b, r)
}
function settleStage(s: State, r: Rng, index: number, first: boolean, result: BattleResult): Fought {
  const gained = starsOf(result) & ~(s.stars[index] ?? 0), before = starCount(s)
  if (gained) s.stars[index] = (s.stars[index] ?? 0) | gained
  for (const bit of [2, 4]) if (gained & bit) { s.stone += starReward(index).stone; s.ore += starReward(index).ore }
  const gift = STAR_GIFTS.find(([need]) => before < need && starCount(s) >= need)?.[1]
  if (gift !== undefined) {
    s.artifacts.push(makeArtifact(s, r, gift))
    addLog(s, `Tông môn gom đủ ${starCount(s)} sao, được tặng một pháp bảo ${RARITIES[gift].name}.`)
  }
  if (!first) return { error: null, result, index, first, gained, gift }
  if (result.win) {
    s.stage++
    const relic = stageGift(index)
    if (relic !== null) s.artifacts.push(makeArtifact(s, r, relic))
    addLog(s, `Vượt ải "${STAGES[index].name}", mang về ${relic === null ? `bí kíp ${ARTS[index].name}` : `một pháp bảo ${RARITIES[relic].name}`}.`)
  } else {
    addLog(s, `Thua ở "${STAGES[index].name}". Cả đội thống nhất rằng hôm nay gió ngược.`)
  }
  return { error: null, result, index, first, gained, gift }
}

// ---------- Tháp Trấn Yêu ----------
export const TOWER_STAGE = 3
const towerLevel = (floor: number) => 3 + 0.2 * floor
/** Bốn trùm riêng của tháp, canh tầng 10, 20, 30, 40 rồi xoay vòng. */
export const TOWER_BOSSES: Stage[] = [
  { name: 'Cua Tướng Quân', boss: 'Cua Tướng Quân', story: 'Xông thẳng vào đây! À không, đi ngang thôi.', level: 0, enemies: [['crab', 'the', 'kim'], ['golem', 'the', 'thuy'], ['crab', 'kiem', 'thuy'], ['ghost', 'phap', 'hoa'], ['ghost', 'y', 'moc']] },
  { name: 'Xà Hậu', boss: 'Xà Hậu', story: 'Quỳ xuống. Bổn cung không có chân nên khỏi phải đáp lễ.', level: 0, enemies: [['snake', 'phap', 'moc'], ['golem', 'the', 'tho'], ['snake', 'the', 'thuy'], ['snake', 'kiem', 'kim'], ['ghost', 'y', 'hoa']] },
  { name: 'Ưng Đế', boss: 'Ưng Đế', story: 'Trẫm bay được, chỉ là hôm nay mặc áo nặng.', level: 0, enemies: [['bird', 'kiem', 'hoa'], ['golem', 'the', 'kim'], ['bird', 'the', 'moc'], ['bird', 'kiem', 'thuy'], ['ghost', 'y', 'tho']] },
  { name: 'Oán Linh Thư Lại', boss: 'Oán Linh Thư Lại', story: 'Đánh nhanh giùm, ta còn ba trăm năm sổ sách chưa ghi.', level: 0, enemies: [['ghost', 'phap', 'thuy'], ['golem', 'the', 'hoa'], ['beast', 'the', 'tho'], ['ghost', 'kiem', 'kim'], ['ghost', 'y', 'moc']] },
]
/** Cứ 5 tầng có một thủ lĩnh; bốn tầng thường mượn đội hình đủ năm yêu ma của ải 6 tới ải 9. */
export const towerStage = (floor: number): Stage => floor % 5 < 4 ? STAGES[5 + (floor % 5)] : floor % 10 === 9 ? TOWER_BOSSES[Math.floor(floor / 10) % TOWER_BOSSES.length]
  : { ...STAGES[4], enemies: [...STAGES[4].enemies, ...STAGES[5].enemies.slice(3)] } // Thạch Vương chỉ có 3 quân, thêm cho đủ 5
/** Từ tầng 11 xen kẽ loài mới. Từ tầng 21 là yêu ma bậc hai, trừ tầng của bốn trùm riêng vì chưa có tranh bậc hai. */
export const towerEnemies = (floor: number, hard = 1) => {
  const st = towerStage(floor), fresh = floor >= 10 && floor % 2 === 1 && !st.boss
  return spawn(fresh ? raid(st) : st, towerLevel(floor), hard, floor >= 20 && floor % 10 !== 9)
}
/** Mười tầng đầu không có địa thế. Mỗi mười tầng xoay lệch ba bước, để một thủ lĩnh không gặp mãi một địa thế. */
export const towerLand = (floor: number): LandId | undefined => (floor < 10 ? undefined : COURTS[(floor + 3 * Math.floor(floor / 10)) % 10])
/** Tầng thủ lĩnh tặng thêm pháp bảo, cứ 10 tầng tăng một phẩm. */
export function towerReward(floor: number) {
  const w = stageReward(towerLevel(floor))
  return { stone: Math.round(w.stone / 5), ore: Math.round(w.ore / 5), exp: Math.round(w.exp / 5), pill: 3 + floor, rarity: floor % 5 === 4 ? Math.min(RARITIES.length - 1, 1 + Math.floor(floor / 10)) : null }
}
export function towerBout(s: State, r: Rng = Math.random): Bout<Fought> | string {
  const index = s.tower, w = towerReward(index)
  if (s.stage < TOWER_STAGE) return `Vượt ải ${TOWER_STAGE} để mở tháp`
  return engage(s, towerEnemies(index, hardness(s)), w, towerLand(index), result => {
    if (result.win) {
      s.tower++
      s.pill += w.pill
      if (w.rarity !== null) s.artifacts.push(makeArtifact(s, r, w.rarity))
      addLog(s, w.rarity === null ? `Vượt tầng ${index + 1} Tháp Trấn Yêu. Yêu quái tầng trên bắt đầu dọn đồ.` : `Hạ thủ lĩnh tầng ${index + 1} Tháp Trấn Yêu, mang về một pháp bảo ${RARITIES[w.rarity].name}.`)
    } else {
      addLog(s, `Bị ném khỏi tầng ${index + 1} Tháp Trấn Yêu. May mà tháp có trồng bụi cây ở dưới.`)
    }
    return { error: null, result, index }
  })
}
export function fightTower(s: State, r: Rng = Math.random): Fought {
  const b = towerBout(s, r)
  return typeof b === 'string' ? { error: b, index: s.tower } : resolve(b, r)
}

// ---------- Đại Hội ----------
export const MEET_STAGE = 5, MEET_ROUNDS = 5
/** Tuần bắt đầu từ thứ Hai; 1/1/1970 là thứ Năm nên cộng 3. */
export function weekOf(now: number): number {
  const d = new Date(now)
  return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7)
}
/** join: d có được vào đội đang có những người này không. */
export interface Rule { id: RuleId; name: string; desc: string; join(team: Disciple[], d: Disciple): boolean }
export const RULES: Rule[] = [
  { id: 'ba', name: 'Tam Anh', desc: 'Mỗi bên chỉ ra ba người. Ban tổ chức thiếu ghế.', join: t => t.length < 3 },
  { id: 'khongy', name: 'Y Tu nghỉ phép', desc: 'Không được dùng Y Tu. Cả giới Y Tu đi dưỡng sinh tập thể.', join: (_, d) => d.role !== 'y' },
  { id: 'khongthe', name: 'Cấm đỡ hộ', desc: 'Không được dùng Thể Tu. Khán giả phàn nàn là toàn nghe tiếng khiên.', join: (_, d) => d.role !== 'the' },
  { id: 'nguhanh', name: 'Ngũ sắc', desc: 'Không ai được trùng hệ với ai. Cho hợp màu cờ.', join: (t, d) => t.every(x => x.element !== d.element) },
  { id: 'bonvai', name: 'Mỗi nghề một người', desc: 'Không ai được trùng vai với ai, nên nhiều nhất bốn người.', join: (t, d) => t.every(x => x.role !== d.role) },
]
export const RIVALS = ['Phái Ngủ Nướng', 'Liên Minh Nợ Cơm', 'Hội Mất Gà Toàn Quốc', 'Tông Tới Trễ', 'Ban Tổ Chức']
/** Luật và địa thế xoay theo tuần nên hai tuần liền không trùng nhau. */
export const meetRule = (week: number) => RULES[week % RULES.length]
export const meetLand = (week: number) => COURTS[(3 * week) % COURTS.length]
export const meetBlock = (rule: Rule, team: Disciple[]): Result => (team.every((d, i) => rule.join(team.slice(0, i), d)) ? null : `Đội hình phạm luật "${rule.name}"`)
/** Năm vòng lấy năm ải khác nhau đã qua, mạnh dần quanh sức hiện tại. */
export function meetEnemies(s: State, round = s.meet.won): Enemy[] {
  const known = Math.min(s.stage, STAGES.length), index = (s.meet.week * 7 + round) % known, rule = meetRule(s.meet.week)
  const peak = Math.max(STAGES[known - 1].level, towerLevel(Math.max(0, s.tower - 1)))
  const foes = spawn(STAGES[index], peak + MEET_STEPS[round], hardness(s), index >= CORE)
  return rule.id === 'ba' ? foes.slice(0, 3) : rule.id === 'bonvai' ? foes.slice(0, 4) : foes
}
const MEET_STEPS = [-2, -1.5, -1, -0.6, -0.2]
/** Đội ra sân, không đụng tới đội vượt ải. Chưa xếp thì máy xếp đúng luật; ai đã rời phái hoặc đi vắng thì để trống. */
export const meetTeam = (s: State): (number | null)[] => s.meet.team?.map(id => (find(s, id) && !isAway(s, id!) ? id : null)) ?? autoTeam(s, meetEnemies(s), meetRule(s.meet.week).join)
/** Vòng cuối tặng thêm một pháp bảo và ba nguyên liệu. */
export function meetReward(s: State, round: number): { stone: number; ore: number; exp: number; pill: number; rarity: number | null } {
  const w = stageReward(s.stage)
  return { stone: Math.round(w.stone * 0.3), ore: Math.round(w.ore * 0.3), exp: Math.round(w.exp * 0.3), pill: pouch(s), rarity: round === MEET_ROUNDS - 1 ? (s.stage >= 20 ? 4 : s.stage >= 10 ? 3 : 2) : null }
}
export function meetBout(s: State, r: Rng = Math.random): Bout<Fought> | string {
  const index = s.meet.won, { week } = s.meet
  if (s.stage < MEET_STAGE) return `Vượt ải ${MEET_STAGE} mới được mời`
  if (index >= MEET_ROUNDS) return 'Tuần này đã vô địch rồi'
  const ids = meetTeam(s), block = meetBlock(meetRule(week), seated({ ...s, team: ids }).flatMap(d => d ?? []))
  if (block) return block
  const w = meetReward(s, index)
  return engage(s, meetEnemies(s), w, meetLand(week), result => {
    // Giữ nguyên đội vừa đấu cho vòng sau và cho trang kết quả
    if (s.meet.week === week) s.meet.team = ids
    if (result.win) {
      // Đánh vắt qua nửa đêm Chủ Nhật thì vẫn tính cho tuần đã vào sân.
      if (s.meet.week === week) s.meet.won = index + 1
      s.pill += w.pill
      if (w.rarity !== null) {
        s.meet.cups++
        s.artifacts.push(makeArtifact(s, r, w.rarity))
        for (const m of rollMats(s, r, 3)) s.mats[m]++
      }
      addLog(s, w.rarity === null ? `Thắng ${RIVALS[index]} ở Đại Hội. Hai bên bắt tay, rồi cùng đi tìm chỗ bán nước.` : `Vô địch Đại Hội lần thứ ${s.meet.cups}. Cúp to quá, không lọt cửa Đại Điện.`)
    } else addLog(s, `Thua ${RIVALS[index]} ở Đại Hội. Khán giả vỗ tay vì lịch sự.`)
    return { error: null, result, index }
  }, ids)
}

// ---------- Yêu Ma Công Sơn ----------
export const SIEGE_STAGE = 3, GUARDS = 5
/** Báo trước mấy giây, nghỉ ít nhất bao lâu giữa hai lần, và sửa bao lâu nếu bị phá. */
export const WARN = 300, REPAIR = 600
const LULL = 1500, SIEGE_STEP = 10
/** Nơi làm việc bị phá thì mất chừng này sản lượng; lò rèn và chợ thì đóng cửa. */
export const HURT = 0.5
const SHUT = 'Yêu ma vừa phá, đang sửa'
export const targetName = (at: Target) => (at === 'smith' ? 'Luyện Khí Phong' : at === 'market' ? 'Phường Thị' : BUILDINGS[at].name)
const newSiege = (s: State, r: Rng): Siege => ({ at: pick(r, ['mine', 'field', 'alchemy', 'smith', ...(s.market ? ['market' as const] : [])]), left: WARN, pack: Math.floor(r() * s.stage), ids: [] })
/** Yếu hơn ải vừa vượt một chút; ai đã leo tháp cao thì gặp yêu ma mạnh theo tháp. */
export const siegeFoes = (s: State, x: Siege) => spawn(raid(STAGES[x.pack]), Math.max(STAGES[s.stage - 1].level, towerLevel(s.tower) - 1) - 0.5, hardness(s))
export const siegeReward = (s: State) => { const w = stageReward(s.stage - 1); return { stone: Math.round(w.stone / 2), ore: Math.round(w.ore / 2), exp: Math.round(w.exp / 2) } }
/** Người đang giữ đảo, đã xếp chỗ đứng; ai bỏ đi giữa chừng thì không tính. */
export const siegeTeam = (s: State) => lineUp((s.siege?.ids ?? []).flatMap(id => (isAway(s, id) ? [] : find(s, id) ?? [])))
export const isGuard = (s: State, id: number) => !!s.siege?.ids.includes(id) && !isAway(s, id)
/** Cử một người ra giữ, hoặc cho người đang giữ về. */
export function post(s: State, id: number): Result {
  const x = s.siege
  if (!x) return 'Yêu ma đã đi rồi'
  if (!find(s, id)) return 'Không tìm thấy đệ tử'
  if (isAway(s, id)) return AWAY
  if (x.ids.includes(id)) x.ids = x.ids.filter(i => i !== id)
  else if (siegeTeam(s).filter(i => i !== null).length >= GUARDS) return `Đã đủ ${GUARDS} người giữ`
  else x.ids = [...x.ids.filter(i => isGuard(s, i)), id]
  return null
}
export function postBest(s: State): Result {
  if (!s.siege) return 'Yêu ma đã đi rồi'
  s.siege.ids = autoTeam(s, siegeFoes(s, s.siege)).flatMap(id => id ?? [])
  return null
}
export function siegeBout(s: State, r: Rng = Math.random): Bout<Fought> | string {
  const x = s.siege, crew = siegeTeam(s)
  if (!x) return 'Yêu ma đã đi rồi'
  if (!x.ids.some(id => isGuard(s, id))) return 'Chưa cử ai ra giữ'
  return engage(s, siegeFoes(s, x), siegeReward(s), undefined, result => ({ error: null, result, index: s.stage, crew, mats: endSiege(s, x.at, result.win, r) }), crew)
}
/** Thắng thì được thêm một nguyên liệu hiếm, thua thì nơi đó phải sửa. */
function endSiege(s: State, at: Target, win: boolean, r: Rng): ElixirId[] {
  const mats = win && s.stage >= INN_STAGE ? rollMats(s, r, 1) : []
  for (const m of mats) s.mats[m]++
  if (!win) s.broken[at] = REPAIR
  s.siege = null
  s.nextSiege = LULL + r() * 900
  addLog(s, win ? `Giữ được ${targetName(at)}. Yêu ma rút lui, bỏ lại cả đám mây đen chưa trả tiền thuê.` : `${targetName(at)} bị yêu ma phá tan hoang. Chúng còn chê đồ đạc cũ.`)
  return mats
}

// ---------- Bí cảnh ----------
type Loot = Partial<Record<'stone' | 'ore' | 'herb' | 'pill' | 'exp', number>>
interface Realm { name: string; desc: string; place: `bi${Element}`; element: Element; minutes: number; stage: number; /** Càng cao đồ càng tốt, đi chung càng thân */ tier: number; luck: number; loot: Loot; foes: Stage['enemies']; tales: string[] }
/** loot là hệ số nhân với mức thưởng hiện tại của tông môn; {a} là người nhặt được đồ, {b} là bạn đồng hành. */
export const SECRET_REALMS: Realm[] = [
  { name: 'Rừng Linh Dược', desc: 'Cỏ thơm mọc khắp nơi, nấm thì biết chạy.', place: 'bimoc', element: 'moc', minutes: 10, stage: 2, tier: 0, luck: 0.35, loot: { herb: 15, pill: 4 }, foes: [['beast', 'the', 'moc'], ['beast', 'kiem', 'moc'], ['ghost', 'phap', 'moc']], tales: [
    '{a} đuổi theo một cây nấm biết chạy suốt nửa ngày. Nấm thoát được, nhưng để rơi lại túi hành lý.',
    '{a} hỏi đường một ông lão, rồi nghe kể chuyện đến tối. Ông lão tặng quà vì lâu lắm mới có người nghe hết. {b} thì đã ngủ.',
    '{a} ăn thử một quả lạ, nói chuyện được với sóc trong một canh giờ. Lũ sóc chỉ chỗ giấu đồ.',
    '{b} thề là nghe tiếng hổ. {a} vén bụi ra xem, thấy một con mèo đang ngồi trên kho báu.',
  ] },
  { name: 'Hầm Mỏ Cổ', desc: 'Người xưa đào dở rồi bỏ đi, không để lại lý do.', place: 'bitho', element: 'tho', minutes: 45, stage: 4, tier: 1, luck: 0.6, loot: { stone: 0.8, ore: 1 }, foes: [['golem', 'the', 'tho'], ['beast', 'kiem', 'tho'], ['ghost', 'phap', 'tho']], tales: [
    '{a} trượt chân rơi xuống vách núi. Theo đúng lệ của người tu tiên, dưới vách có đồ tốt.',
    '{a} gõ vách ba tiếng, vách gõ lại bốn tiếng. {b} đã chạy ra tới cửa, còn {a} đào ra một chiếc hòm.',
    '{a} đọc bảng "Cấm đào" thành "Cầm đào", và đào rất hăng.',
    '{b} thắp nhầm pháo thay đuốc. Hầm sập một góc, lộ ra căn phòng bí mật, {a} bước vào trước tiên.',
  ] },
  { name: 'Di Tích Kiếm Tông', desc: 'Tông môn này từng rất mạnh. Kiếm của họ vẫn chưa biết là họ đã giải tán.', place: 'bikim', element: 'kim', minutes: 180, stage: 6, tier: 2, luck: 1, loot: { exp: 1.5, pill: 6 }, foes: [['golem', 'the', 'kim'], ['ghost', 'kiem', 'kim'], ['ghost', 'phap', 'kim']], tales: [
    '{a} được tàn hồn của một vị tổ sư chọn làm truyền nhân. Tổ sư giảng ba canh giờ, {a} chỉ nhớ chỗ giấu đồ.',
    '{a} vái một thanh kiếm gãy ba vái cho phải phép. Bệ đá mở ra, {b} vái theo mười vái mà không được gì.',
    '{a} thắng tượng đá canh cửa bằng cách chơi oẳn tù tì. Tượng đá chỉ biết ra búa.',
    '{b} và {a} cãi nhau xem nên rẽ trái hay phải. Đi thẳng thì đâm thủng tường, và gặp mật thất.',
  ] },
  { name: 'Suối Nguyệt Ảnh', desc: 'Dưới suối có trăng, có cung điện, có cả người đang phơi áo.', place: 'bithuy', element: 'thuy', minutes: 90, stage: 8, tier: 2, luck: 0.8, loot: { herb: 25, pill: 14 }, foes: [['golem', 'the', 'thuy'], ['beast', 'kiem', 'thuy'], ['ghost', 'phap', 'thuy']], tales: [
    '{a} soi bóng xuống suối, cái bóng chê tóc {a} rối. Hai bên cãi nhau một canh giờ, cái bóng thua nên nộp đồ.',
    '{a} câu được một chiếc giày, rồi câu được chiếc còn lại. Chủ đôi giày bơi lên xin chuộc.',
    '{b} nhảy xuống vớt trăng. {a} đứng trên bờ vớt {b}, tiện tay vớt luôn một chiếc hộp.',
    '{a} uống thử nước suối rồi kể hết tật xấu của mình. Thần suối nghe xong cảm động, tặng quà an ủi.',
  ] },
  { name: 'Địa Phế Cổ', desc: 'Lò luyện của người khổng lồ, bỏ hoang mà vẫn chưa nguội.', place: 'bihoa', element: 'hoa', minutes: 360, stage: 11, tier: 3, luck: 1, loot: { stone: 2, ore: 2, exp: 2 }, foes: [['golem', 'the', 'hoa'], ['beast', 'kiem', 'hoa'], ['ghost', 'phap', 'hoa']], tales: [
    '{a} nướng khoai trên dung nham. Mùi thơm gọi cả người khổng lồ dậy, đổi khoai lấy bảo vật.',
    '{a} ngồi nghỉ trên một tảng đá ấm. Tảng đá mở mắt, xin {a} gãi hộ chỗ lưng với không tới.',
    '{b} đánh rơi túi đồ ăn xuống khe lửa. {a} trèo xuống nhặt, thấy một cái đe còn cắm bảo vật rèn dở.',
    '{a} thi chịu nóng với một con hỏa hồ và thắng, vì {a} đã quen ngồi cạnh bếp của tông môn.',
  ] },
]
export const PARTY = 3
/** Đoàn tới nơi là đã có BASE_SHARE phần thưởng, mỗi ngã rẽ góp thêm. */
const ROOMS = 3, BASE_SHARE = 0.4, GUARDIAN = -1
export const DOORS: Record<DoorId, { name: string; share: number }> = {
  ruong: { name: 'Rương ngọc', share: 0.2 },
  thu: { name: 'Yêu thú giữ của', share: 0.5 },
  coquan: { name: 'Cơ quan cổ', share: 0.4 },
  suoi: { name: 'Linh tuyền', share: 0 },
}
function twoDoors(r: Rng): [DoorId, DoorId] {
  const a = pick(r, keys(DOORS))
  return [a, pick(r, keys(DOORS).filter(k => k !== a))]
}
const AWAY = 'Người này đang đi bí cảnh', LONELY = 'Phải có người ở nhà trông cửa'
export const isAway = (s: State, id: number) => s.trips.some(t => t.ids.includes(id))
/** Người phẩm cao tìm giỏi hơn, hợp hệ với bí cảnh được thêm một nửa. */
export const scouting = (realm: number, d: Disciple) => RARITIES[d.rarity].mult * (d.element === SECRET_REALMS[realm].element ? 1.5 : 1)
/** share: phần tích được dọc đường, 1 là một chuyến bình thường */
export function tripLoot(s: State, realm: number, party: Disciple[], share = 1): Loot {
  const w = stageReward(s.stage), small = 1.35 ** s.stage, k = party.reduce((n, d) => n + scouting(realm, d), 0) / PARTY
  const unit = { stone: w.stone, ore: w.ore, exp: w.exp, herb: small, pill: small }
  return Object.fromEntries((Object.entries(SECRET_REALMS[realm].loot) as [keyof typeof unit, number][]).map(([key, v]) => [key, Math.round(v * unit[key] * k * share)]))
}
export function depart(s: State, realm: number, ids: number[], r: Rng = Math.random): Result {
  const place = SECRET_REALMS[realm], party = s.disciples.filter(d => ids.includes(d.id))
  if (s.stage < place.stage) return `Vượt ải ${place.stage} để tìm ra lối vào`
  if (s.trips.some(t => t.realm === realm)) return 'Đã có đoàn đi nơi này'
  if (!party.length) return 'Chưa chọn ai lên đường'
  if (party.length > PARTY) return `Mỗi đoàn tối đa ${PARTY} người`
  if (party.some(d => isAway(s, d.id))) return AWAY
  if (s.disciples.every(d => party.includes(d) || isAway(s, d.id))) return LONELY
  for (const d of party) d.job = null
  s.team = s.team.map(id => (party.some(d => d.id === id) ? null : id))
  const item = r() < place.luck ? makeArtifact(s, r, Math.min(RARITIES.length - 1, rollRarity(s.buildings.hall, r) + place.tier)) : null
  s.trips.push({ realm, ids: party.map(d => d.id), left: place.minutes * 60, finder: pick(r, party).id, tale: Math.floor(r() * place.tales.length), item, mats: s.stage >= INN_STAGE ? rollMats(s, r, 1 + place.tier) : [], rooms: Array.from({ length: ROOMS }, () => twoDoors(r)), step: 0, share: BASE_SHARE, note: '' })
  addLog(s, `${party.map(d => d.name).join(', ')} lên đường tới ${place.name}, hành lý nặng nhất là đồ ăn vặt.`, party[0].id)
  return null
}
/** Đoàn đã tới ngã rẽ mà chưa đi hết. */
export const atDoors = (t: Trip) => t.left <= 0 && t.step < t.rooms.length
const partyOf = (s: State, t: Trip) => t.ids.map(id => find(s, id)!)
/** Càng nhiều vai khác nhau càng dễ gỡ cơ quan. */
export const lockChance = (party: Disciple[]) => 0.3 + 0.2 * new Set(party.map(d => d.role)).size
export const springExp = (realm: number, d: Disciple) => (d.level >= MAX_LEVEL ? 0 : Math.round(insight(d, 0.05 * (1 + SECRET_REALMS[realm].tier))))
/** Ba người đi bí cảnh ra trận: người đỡ đòn đứng trước, vẫn hưởng trận pháp và quan hệ như ở nhà. */
export const tripTeam = (s: State, t: Trip) => lineUp(partyOf(s, t))
function lineUp(party: Disciple[]): (number | null)[] {
  const order: Role[] = ['the', 'kiem', 'phap', 'y'], ids = [...party].sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role)).map(d => d.id)
  if (ids.length < 3) ids.splice(1, 0, null!)
  return [0, 1, 2, 3, 4].map(i => ids[i] ?? null)
}
/** Yêu thú giữ của yếu hơn ải vừa vượt, và mạnh dần theo từng ngã rẽ. */
export const doorFoes = (s: State, t: Trip) => {
  const p = SECRET_REALMS[t.realm]
  return spawn({ name: p.name, story: '', level: 0, enemies: p.foes }, STAGES[Math.max(0, s.stage - 1)].level + GUARDIAN + 0.4 * t.step, hardness(s))
}
/** Trận sau cửa yêu thú; null nếu cửa này không phải đánh. */
export function doorBout(s: State, realm: number, choice: number, r: Rng = Math.random): Bout<BattleResult> | null {
  const t = s.trips.find(x => x.realm === realm)
  if (!t || !atDoors(t) || t.rooms[t.step][choice] !== 'thu') return null
  const lead = pick(r, partyOf(s, t)).name
  return { ours: squad({ ...s, team: tripTeam(s, t) }), theirs: doorFoes(s, t), settle(result) {
    if (result.win) {
      t.share += DOORS.thu.share
      if (s.stage >= INN_STAGE) t.mats.push(...rollMats(s, r, 1))
      t.note = `Yêu thú thua, để lại hang đầy đồ. ${lead} còn được nó tặng một cái ổ rơm.`
    } else {
      t.rooms.length = t.step
      t.note = `Yêu thú mạnh quá, cả đoàn chạy một mạch ra tới cửa. ${lead} chạy đầu tiên nhưng khai là đi mở đường.`
    }
    t.step++
    return result
  } }
}
/** Vào cửa thứ choice ở ngã rẽ hiện tại; gặp yêu thú thì đánh luôn cho xong. */
export function enterDoor(s: State, realm: number, choice: number, r: Rng = Math.random): { error: Result; result?: BattleResult } {
  const t = s.trips.find(x => x.realm === realm), door = t && atDoors(t) ? t.rooms[t.step][choice] : undefined
  if (!t || !door) return { error: 'Không có ngã rẽ nào đang chờ' }
  const bout = doorBout(s, realm, choice, r)
  if (bout) return { error: null, result: resolve(bout, r) }
  const party = partyOf(s, t), lead = pick(r, party).name
  if (door === 'coquan') {
    const ok = r() < lockChance(party)
    if (ok) t.share += DOORS.coquan.share
    t.note = ok ? `${lead} vặn bừa một cái, cơ quan mở toang. Cả đoàn gật gù như đã tính trước.` : `${lead} vặn bừa một cái, cơ quan khóa thêm ba lớp. Đành đi tiếp.`
  } else if (door === 'suoi') {
    for (const d of party) gainExp(d, springExp(realm, d))
    t.note = `Cả đoàn ngâm chân ở linh tuyền, tu vi tăng. ${lead} ngâm lâu nhất, chân nhăn như mận khô.`
  } else {
    t.share += DOORS.ruong.share
    t.note = `${lead} mở rương, bên trong có đồ thật. Cả đoàn hơi thất vọng vì đã chuẩn bị tinh thần gặp bẫy.`
  }
  t.step++
  return { error: null }
}
export function tripTale(s: State, trip: Trip): string {
  const mate = trip.ids.find(id => id !== trip.finder)
  return SECRET_REALMS[trip.realm].tales[trip.tale].replaceAll('{a}', find(s, trip.finder)!.name).replaceAll('{b}', mate ? find(s, mate)!.name : 'con lừa chở đồ').replace(/(^|\. )con lừa/g, '$1Con lừa')
}
/** Túi đan dược nhặt được khi không gặp pháp bảo. */
export const pouch = (s: State) => Math.round(6 * 1.35 ** s.stage)
/** Tu vi người nhặt được nếu cho giữ đồ. */
export const keepExp = (d: Disciple) => (d.level >= MAX_LEVEL ? 0 : Math.round(Math.min(insight(d, 0.4), expNeed(d.level) - d.exp)))
/** Đón đoàn về: seize là tịch thu món nhặt được, ngược lại cho người đó giữ. */
export function welcome(s: State, realm: number, seize: boolean): Result {
  const trip = s.trips.find(t => t.realm === realm)
  if (!trip || trip.left > 0) return 'Đoàn chưa về tới nơi'
  if (atDoors(trip)) return 'Đoàn còn đang đợi ở ngã rẽ'
  const party = partyOf(s, trip), finder = find(s, trip.finder)!, { exp = 0, ...goods } = tripLoot(s, realm, party, trip.share)
  for (const k of ['stone', 'ore', 'herb', 'pill'] as const) s[k] += goods[k] ?? 0
  for (const m of trip.mats) s.mats[m]++
  for (const d of party) gainExp(d, exp)
  for (const [a, b] of pairs(party)) changeBond(s, a, b, 8 + 6 * SECRET_REALMS[realm].tier)
  if (!seize) gainExp(finder, keepExp(finder))
  else if (trip.item) s.artifacts.push(trip.item)
  else s.pill += pouch(s)
  s.trips = s.trips.filter(t => t !== trip)
  tally(s, 'trip')
  for (const id of trip.ids) {
    const empty = s.team.indexOf(null)
    if (empty >= 0) s.team[empty] = id
  }
  addLog(s, seize ? `Tông Sư tịch thu đồ của ${finder.name} với lý do "giữ hộ". Không ai tin.` : `${finder.name} được giữ món đồ nhặt được, cảm động đến mức thức trắng đêm tu luyện.`, finder.id)
  return null
}

// ---------- Việc hôm nay ----------
/** gift là loại tài nguyên được thưởng; stage là số ải phải vượt mới làm được. */
export const DAILIES: { id: DailyId; name: string; desc: string; need: number; gift: 'stone' | 'ore' | 'herb' | 'pill'; stage: number; panel: Panel }[] = [
  { id: 'battle', name: 'Giãn gân giãn cốt', desc: 'Đánh 3 trận ở ải, Tháp Trấn Yêu hoặc khi giữ đảo. Thua cũng tính, miễn là có vận động.', need: 3, gift: 'ore', stage: 0, panel: 'battle' },
  { id: 'pill', name: 'Phát kẹo buổi sáng', desc: 'Cho đệ tử uống 5 viên đan dược.', need: 5, gift: 'herb', stage: 0, panel: 'disciples' },
  { id: 'invite', name: 'Mở cổng đón người', desc: 'Mời một nhóm tiên duyên. Không nhận ai thì cũng đã mời trà.', need: 1, gift: 'stone', stage: 0, panel: 'recruit' },
  { id: 'forge', name: 'Đỏ lửa lò rèn', desc: 'Luyện một pháp bảo hoặc vũ khí.', need: 1, gift: 'stone', stage: 0, panel: 'smith' },
  { id: 'care', name: 'Thú cũng biết đói', desc: 'Triệu hồi một linh sủng, hoặc cho một con ăn.', need: 1, gift: 'pill', stage: 0, panel: 'spirit' },
  { id: 'judge', name: 'Làm quan nửa buổi', desc: 'Phán xử 2 chuyện trong phái.', need: 2, gift: 'stone', stage: CASE_STAGE, panel: 'case' },
  { id: 'trip', name: 'Đón người đi xa', desc: 'Đón một đoàn đi bí cảnh trở về.', need: 1, gift: 'pill', stage: SECRET_REALMS[0].stage, panel: 'realm' },
  { id: 'deliver', name: 'Buôn có bạn', desc: 'Giao 2 đơn hàng ở Tiên Sạn.', need: 2, gift: 'ore', stage: INN_STAGE, panel: 'inn' },
]
/** Xong chừng này việc thì mở được rương. Bằng số việc làm được từ ải đầu, nên người mới cũng mở được. */
export const DAILY_NEED = 5
const CHEST_MATS = 2
function newDaily(now: number): Daily { return { day: new Date(now).toDateString(), done: {}, got: [] } }
function tally(s: State, id: DailyId, n = 1) { s.daily.done[id] = (s.daily.done[id] ?? 0) + n }
export const dailyDone = (s: State) => DAILIES.filter(x => (s.daily.done[x.id] ?? 0) >= x.need)
/** Những phần thưởng đã đủ điều kiện mà chưa nhận. */
export const dailyDue = (s: State) => [...dailyDone(s).map(x => x.id), ...(dailyDone(s).length >= DAILY_NEED ? ['chest' as const] : [])].filter(id => !s.daily.got.includes(id))
/** Lớn dần theo ải, cùng nhịp với giá khách trả ở Tiên Sạn. */
export function dailyGift(s: State, id: DailyId | 'chest'): Loot & { mats?: number } {
  const w = stageReward(s.stage), x = DAILIES.find(x => x.id === id)
  if (!x) return { stone: w.stone, pill: 2 * pouch(s), ...(s.stage >= INN_STAGE && { mats: CHEST_MATS }) }
  return { [x.gift]: { stone: Math.round(w.stone * 0.4), ore: Math.round(w.ore * 0.4), herb: Math.round(15 * 1.35 ** s.stage), pill: pouch(s) }[x.gift] }
}
export function claimDaily(s: State, id: DailyId | 'chest', r: Rng = Math.random): Result {
  if (s.daily.got.includes(id)) return 'Hôm nay đã nhận rồi'
  if (!dailyDue(s).includes(id)) return 'Chưa làm xong'
  const { mats = 0, ...goods } = dailyGift(s, id)
  for (const k of ['stone', 'ore', 'herb', 'pill'] as const) s[k] += goods[k] ?? 0
  for (const m of rollMats(s, r, mats)) s.mats[m]++
  s.daily.got.push(id)
  if (id === 'chest') addLog(s, 'Cả phái làm xong việc trong ngày. Tông Sư mở rương thưởng, rồi cho mọi người nghỉ sớm một khắc.')
  return null
}

// ---------- Bia Công Đức ----------
const top = (s: State, by: (d: Disciple) => number) => Math.max(0, ...s.disciples.map(by))
/** have đếm thẳng từ tông môn hiện tại, nên bản lưu cũ đủ điều kiện là nhận được ngay. steps là mốc của từng bậc. */
export const FEATS: { id: FeatId; name: string; desc: string; steps: number[]; have(s: State): number }[] = [
  { id: 'ai', name: 'Đi tìm con gà', desc: 'Vượt ải. Gà vẫn chưa thấy.', steps: [5, 10, 15, 20, 25], have: s => s.stage },
  { id: 'sao', name: 'Hái sao trên trời', desc: 'Gom sao ở các ải.', steps: [15, 30, 50, 75], have: starCount },
  { id: 'thap', name: 'Khách quen của tháp', desc: 'Vượt tầng Tháp Trấn Yêu. Bụi cây dưới tháp đã bẹp.', steps: [10, 25, 50, 80], have: s => s.tower },
  { id: 'canh', name: 'Bị sét đánh quen rồi', desc: 'Có đệ tử đạt cấp cao.', steps: [7, 10, 16, 21], have: s => top(s, d => d.level) },
  { id: 'dong', name: 'Nhà đông con', desc: 'Nuôi nhiều đệ tử cùng lúc. Gạo không phải lo, vì hết rồi.', steps: [8, 14, 22], have: s => s.disciples.length },
  { id: 'lu', name: 'Ông mai bà mối', desc: 'Tác hợp đạo lữ.', steps: [1, 3], have: s => s.couples.length },
  { id: 'tri', name: 'Hội bạn thân', desc: 'Có những cặp tri kỷ trong phái.', steps: [3, 10, 25], have: s => Object.values(s.bonds).filter(n => n >= FRIEND).length },
  { id: 'can', name: 'Mắt nhìn người', desc: `Thu nhận đệ tử ${RARITIES[4].name}.`, steps: [1, 3, 6], have: s => s.disciples.filter(d => d.rarity >= 4).length },
  { id: 'bao', name: 'Đồ nghề đủ cả', desc: `Sưu tầm pháp bảo và vũ khí ${RARITIES[4].name}.`, steps: [1, 5, 15], have: s => allGear(s).filter(x => x.item.rarity >= 4).length },
  { id: 'su', name: 'Tre già măng mọc', desc: 'Tiễn đệ tử phi thăng.', steps: [1, 3, 5], have: s => s.ancestors.length },
  { id: 'phap', name: 'Mọt sách', desc: 'Có đệ tử luyện nhiều công pháp tới tầng cao nhất.', steps: [1, 3], have: s => top(s, d => Object.values(d.arts).filter(n => n >= MAX_ART).length) },
  { id: 'sung', name: 'Vườn thú nhỏ', desc: 'Nuôi đủ loài linh sủng khác nhau.', steps: [3, 5, 8], have: s => new Set([...s.spirits, ...s.disciples.map(d => d.spirit)].flatMap(x => x ? [x.kind] : [])).size },
  { id: 'khien', name: 'Tường đồng vách sắt', desc: 'Xếp đội hình toàn Thể Tu. Đánh hơi lâu.', steps: [5], have: s => s.team.filter(id => find(s, id)?.role === 'the').length },
  { id: 'giau', name: 'Tiền để làm gì', desc: 'Giữ nhiều linh thạch trong kho.', steps: [1e5, 1e7, 1e9], have: s => Math.floor(s.stone) },
  { id: 'ngheo', name: 'Tiền đi đâu hết', desc: 'Tiêu sạch linh thạch, còn dưới 10 viên, khi đã qua ải 3.', steps: [1], have: s => +(s.stage >= 3 && s.stone < 10) },
  { id: 'nha', name: 'Nghiện sửa nhà', desc: `Nâng công trình lên cấp ${MAX_BUILDING}.`, steps: [1, 3, 6], have: s => Object.values(s.buildings).filter(n => n >= MAX_BUILDING).length },
]
/** Bậc đang làm, null là đã nhận hết. */
export const featStep = (s: State, f: (typeof FEATS)[number]): number | null => f.steps[s.feats[f.id] ?? 0] ?? null
export const featsDue = (s: State) => FEATS.filter(f => { const need = featStep(s, f); return need !== null && f.have(s) >= need })
/** Không tặng đan dược: đo rồi, tặng thì người chơi tới ải 20 nhanh gấp đôi. */
export function featGift(s: State, id: FeatId): Loot {
  const tier = (s.feats[id] ?? 0) + 1
  return { stone: Math.round(stageReward(s.stage).stone * 0.2 * tier), herb: Math.round(15 * 1.35 ** s.stage) }
}
export function claimFeat(s: State, id: FeatId): Result {
  const f = featsDue(s).find(f => f.id === id)
  if (!f) return 'Chưa đủ công đức'
  const w = featGift(s, id)
  s.stone += w.stone ?? 0
  s.herb += w.herb ?? 0
  s.feats[id] = (s.feats[id] ?? 0) + 1
  addLog(s, `Bia Công Đức khắc thêm một dòng: "${f.name}". Thợ khắc đòi trả theo chữ.`)
  return null
}

// ---------- Phi thăng ----------
export const ASCEND_LEVEL = 10
export const HARDER = 0.15
/** Mỗi đời tổ sư làm mọi yêu ma mạnh thêm. */
export const hardness = (s: State) => 1 + HARDER * s.ancestors.length
export const BOONS: Record<BoonId, { name: string; desc: string; by: number }> = {
  phucdia: { name: 'Phúc địa', desc: 'Mọi công trình làm ra nhiều hơn 25%.', by: 0.25 },
  truyenthua: { name: 'Truyền thừa', desc: 'Mọi đệ tử tu luyện nhanh hơn 25%.', by: 0.25 },
  chienhon: { name: 'Chiến hồn', desc: 'Khi ra trận, cả đội công và máu +10%.', by: 0.1 },
}
/** Hệ số của một ân huệ, cộng dồn qua các đời. */
function boon(s: State, id: BoonId): number { return 1 + BOONS[id].by * s.ancestors.filter(a => a.boon === id).length }
export function ascendBlock(s: State, d: Disciple | undefined): Result {
  if (!d) return 'Không tìm thấy đệ tử'
  if (s.stage < CORE) return `Phải vượt đủ ${CORE} ải`
  if (d.level < ASCEND_LEVEL) return `Cần tới ${REALMS[ASCEND_LEVEL]}`
  return isAway(s, d.id) ? AWAY : null
}
/** Ván mới sau khi một người phi thăng; chỉ mang theo tổ sư, truyện đã xem, chiến thư và việc hôm nay, công đức và Đại Hội. Gọi ascendBlock trước. */
export function ascend(s: State, d: Disciple, id: BoonId, r: Rng = Math.random): State {
  const { name, look, role, element, rarity } = d, next = newGame(s.last, r)
  next.ancestors = [...s.ancestors, { name, look, role, element, rarity, boon: id }]
  next.seen = [...s.seen]
  next.sect = s.sect
  next.duels = s.duels
  next.daily = s.daily
  next.feats = s.feats
  next.meet = { ...s.meet, team: null }
  next.manual = s.manual
  addLog(next, `Chân dung tổ sư ${name} được treo trong Đại Điện. Ân huệ ${BOONS[id].name} còn ấm như bánh mới ra lò.`)
  return next
}

// ---------- Gợi ý việc kế tiếp ----------
export type Panel = 'build' | 'disciples' | 'recruit' | 'vault' | 'smith' | 'battle' | 'tower' | 'realm' | 'duel' | 'case' | 'inn' | 'path' | 'spirit' | 'log' | 'daily' | 'siege'
export function nextGoal(s: State): { text: string; panel: Panel | `arts:${number}` | `equip:${number}` | `weapon:${number}` | `bestow:${number}` } {
  const ready = s.disciples.find(d => canBreak(d) && s.stone >= breakCost(d.level))
  const c = buildCost('hall', s.buildings.hall)
  if (s.siege) return { text: `${s.siege.ids.some(id => isGuard(s, id)) ? 'Đang giữ' : 'Yêu ma kéo tới'} ${targetName(s.siege.at)}, còn ${Math.ceil(s.siege.left / 60)} phút`, panel: 'siege' }
  if (s.trips.some(t => t.left <= 0)) return { text: 'Đoàn đi bí cảnh đang đợi Tông Sư', panel: 'realm' }
  if (s.cases.length) return { text: `Phán xử: ${caseInfo(s.cases[0]).title}`, panel: 'case' }
  if (!s.disciples.some(d => d.job)) return { text: 'Cử đệ tử vào Mỏ Linh Thạch để có thu nhập', panel: 'build' }
  if (s.disciples.length < 5) return { text: `Chiêu mộ cho đủ 5 người xuất chiến (${s.disciples.length}/5)`, panel: 'recruit' }
  const home = s.disciples.filter(d => !isAway(s, d.id)).length
  if (s.team.filter(Boolean).length < Math.min(5, home)) return { text: 'Xếp đủ 5 người vào đội hình', panel: 'battle' }
  if (ready) return { text: `${ready.name} đã sẵn sàng đột phá`, panel: 'disciples' }
  const seeker = s.disciples.find(needsDao)
  if (seeker) return { text: `${seeker.name} đang chờ chọn đạo`, panel: 'disciples' }
  const crew = s.team.flatMap(id => find(s, id) ?? []), f = forgeCost(s)
  const idle = crew.find(d => d.running.length < Math.min(artSlots(d), knownArts(s).length)), bare = crew.find(d => !d.artifact), unarmed = crew.find(d => !d.weapon), alone = crew.find(d => !d.spirit), k = summonCost(s)
  const canForge = !s.broken.smith && stored(s) < VAULT_SIZE && s.stone >= f.stone && s.ore >= f.ore
  if (idle) return { text: `Truyền công pháp cho ${idle.name}`, panel: `arts:${idle.id}` }
  if (bare && s.artifacts.length) return { text: `Trao pháp bảo cho ${bare.name}`, panel: `equip:${bare.id}` }
  if (bare && canForge) return { text: `Luyện pháp bảo cho ${bare.name}`, panel: 'smith' }
  if (unarmed && (s.weapons.some(a => WEAPONS[a.kind].role === unarmed.role) || canForge)) return { text: `Sắm vũ khí cho ${unarmed.name}`, panel: `weapon:${unarmed.id}` }
  if (alone && s.spirits.length) return { text: `Giao linh sủng cho ${alone.name}`, panel: `bestow:${alone.id}` }
  // Đo bằng mô phỏng: vừa đủ tiền đã triệu hồi thì chậm hơn đợi dư gấp ba.
  if (alone && s.stage && s.stone >= 3 * k.stone && s.herb >= 3 * k.herb) return { text: `Triệu hồi linh sủng cho ${alone.name}`, panel: 'spirit' }
  if (!upgradeBlock(s, 'hall') && s.stone >= c.stone && s.ore >= c.ore) return { text: 'Đủ tài nguyên nâng Đại Điện', panel: 'build' }
  const order = s.orders.find(o => !orderBlock(s, o))
  if (order) return { text: `Giao hàng cho ${guestInfo(order).name}`, panel: 'inn' }
  if (dueEnding(s) !== null) return { text: 'Đoạn kết của tông môn đang chờ', panel: 'path' }
  if (s.stage < STAGES.length) return { text: `Vượt ải ${s.stage + 1}: ${STAGES[s.stage].name}`, panel: 'battle' }
  const sage = s.disciples.find(d => !ascendBlock(s, d))
  if (sage) return { text: `${sage.name} đã có thể phi thăng`, panel: 'path' }
  return { text: `Leo Tháp Trấn Yêu tầng ${s.tower + 1}`, panel: 'tower' }
}

// ---------- Truyện ----------
export const ENDING = CORE + 1
/** Sau đoạn kết chung là đoạn kết của từng phe, rồi chương phi thăng. */
export const SIDE_ENDING: Record<Side, number> = { chinh: ENDING + 1, ma: ENDING + 2 }
export const ASCENSION = ENDING + 3
/** Đoạn kết của phần hai */
export const FINALE = ASCENSION + 1 + PART2 - CORE
/** Chương đi trước một ải. Chương của phần sau nối vào cuối để mã các chương cũ trong bản lưu không đổi. */
export const chapterOf = (stage: number) => (stage < CORE ? stage + 1 : stage < PART2 ? ASCENSION + 1 + stage - CORE : stage < PART3 ? FINALE + 1 + stage - PART2 : SEA_ENDING + 1 + stage - PART3)
/** Đoạn kết của phần ba */
export const SEA_ENDING = FINALE + 1 + PART3 - PART2
/** Đoạn kết của phần bốn */
export const HELL_ENDING = chapterOf(STAGES.length)
/** Đoạn kết riêng đã mở mà chưa xem. */
export const dueEnding = (s: State) => (s.stage >= CORE && s.side && !s.seen.includes(SIDE_ENDING[s.side]) ? SIDE_ENDING[s.side] : null)
/** Hai người dẫn truyện: ưu tiên người trong đội hình. */
export function storyCast(s: State): [Disciple, Disciple | undefined] {
  const team = s.team.flatMap(id => find(s, id) ?? [])
  const all = [...team, ...s.disciples.filter(d => !team.includes(d))]
  return [all[0], all[1]]
}

// ---------- Lưu ----------
/** Đọc bản sao lưu người chơi đưa vào. Tệp có thể do người khác gửi, nên chữ lẫn mã trang thì từ chối, kẻo nó chạy khi hiện lên. */
export function parseBackup(json: string): State | null {
  const s = parseSave(json)
  const clean = (v: unknown, key = ''): boolean => typeof v === 'string' ? !/[<>]/.test(v) && (key === 'text' || !v.includes('"'))
    : !v || typeof v !== 'object' || Object.entries(v).every(([k, x]) => !/[<>"]/.test(k) && clean(x, k))
  try {
    if (!s || !clean(s) || s.disciples.some(d => !ROLES[d.role] || !ELEMENTS[d.element] || !REALMS[d.level])) return null
    tick(structuredClone(s), s.last + 1000)
    return s
  } catch {
    return null
  }
}
export function parseSave(json: string): State | null {
  try {
    const s = JSON.parse(json)
    if (!(s?.v === 1 && Array.isArray(s.disciples) && s.disciples.length && s.buildings && Number.isFinite(s.last))) return null
    // Bản lưu trước khi có pháp bảo, công pháp
    s.artifacts ??= []
    s.weapons ??= []
    s.spirits ??= []
    s.tower ??= 0
    s.trips ??= []
    s.formation ??= null
    s.bonds ??= {}
    s.couples ??= []
    s.cases ??= []
    s.heard ??= []
    s.nextCase ??= 120
    s.buildings.inn ??= 1
    s.mats ??= noElixirs()
    s.elixirs ??= noElixirs()
    s.antidote ??= false
    s.orders ??= []
    s.nextGuest ??= 30
    s.market ??= null
    s.fame ??= 0
    s.side ??= null
    s.ancestors ??= []
    s.stars ??= Array(s.stage).fill(1)
    s.sect ??= 'Vô Ưu Tông'
    s.duels ??= []
    s.daily ??= newDaily(s.last)
    s.feats ??= {}
    s.meet ??= { week: weekOf(s.last), won: 0, cups: 0 }
    s.meet.team ??= null
    s.siege ??= null
    s.nextSiege ??= 600
    s.broken ??= {}
    s.manual ??= false
    for (const t of s.trips) {
      t.mats ??= []
      // Đoàn lên đường trước khi có ngã rẽ thì về thẳng, nhận đủ phần
      t.rooms ??= []
      t.step ??= 0
      t.share ??= 1
      t.note ??= ''
    }
    // Mã chuyện của bản khác thì bỏ, để giao diện không gặp chuyện lạ
    s.cases = s.cases.filter((c: Case) => CASES.some(x => x.id === c.id))
    // Người chơi cũ không bị bắt xem lại các chương của ải đã qua, nhưng vẫn mở được trong nhật ký
    s.seen ??= [...Array(s.stage + 1).keys(), ...(s.stage >= CORE ? [ENDING] : [])]
    for (const d of [...s.disciples, ...(s.candidates ?? [])]) {
      d.artifact ??= null
      d.weapon ??= null
      d.spirit ??= null
      d.arts ??= {}
      // Trước đợt có linh căn, mỗi người một hệ và một công pháp
      d.extra ??= []
      d.running ??= d.art ? [d.art] : []
      delete d.art
      d.quirk ??= null
      d.mood ??= 0
      d.body ??= 0
      d.dao ??= null
    }
    return s
  } catch {
    return null
  }
}
