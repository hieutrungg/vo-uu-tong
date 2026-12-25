// Luật chơi thuần: không đụng DOM hay Phaser, để chạy test được bằng node.

export type Rng = () => number
export type Element = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho'
export type Role = 'the' | 'kiem' | 'phap' | 'y'
export type Job = 'field' | 'mine' | 'alchemy'
export type BuildingId = 'hall' | 'recruit' | Job
export type Trait = 'cuongviec' | 'luoi' | 'nhatgan' | 'bocdong' | 'cantrong' | 'hieuhoc' | 'thaman'

export type ArtifactKind = 'kiem' | 'giap' | 'kinh' | 'linh' | 'holo' | 'luan'
export type ArtId = 'thanhmoc' | 'khovinh' | 'hanbang' | 'liethoa' | 'banthach' | 'vankiem' | 'thuynguyet' | 'phanthien' | 'kimcang' | 'hautho'

export interface Look { female: boolean; hair: number; hairColor: number; accessory: number }
export interface Disciple {
  id: number; name: string; look: Look
  role: Role; element: Element; rarity: number; trait: Trait
  work: Record<Job, number>
  level: number; exp: number; job: Job | null
  artifact: Artifact | null
  /** Công pháp đang vận hành */
  art: ArtId | null
  /** Tầng của từng công pháp đã học; đổi qua lại không mất */
  arts: Partial<Record<ArtId, number>>
}
export interface Artifact { id: number; kind: ArtifactKind; rarity: number; plus: number }
export interface LogEntry { t: number; text: string; who?: number }
export interface State {
  v: 1; last: number
  stone: number; ore: number; herb: number; pill: number
  buildings: Record<BuildingId, number>
  disciples: Disciple[]
  /** 2 ô đầu là tiền tuyến, 3 ô sau là hậu phương */
  team: (number | null)[]
  candidates: Disciple[]
  /** Pháp bảo chưa ai dùng */
  artifacts: Artifact[]
  /** Các chương truyện đã xem: 0 là mở đầu, 1-10 đi trước từng ải, 11 là đoạn kết */
  seen: number[]
  /** Số ải đã vượt */
  stage: number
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
  the: { name: 'Thể Tu', desc: 'Đỡ đòn. Tuyệt kỹ: hồi máu và giảm nửa sát thương nhận vào.', hp: 150, atk: 13, def: 12, spd: 8 },
  kiem: { name: 'Kiếm Tu', desc: 'Đánh đơn rất đau. Tuyệt kỹ: một kiếm gấp 2,2 lần.', hp: 95, atk: 23, def: 6, spd: 12 },
  phap: { name: 'Pháp Tu', desc: 'Đánh xuyên hàng. Tuyệt kỹ: sát thương toàn địch.', hp: 80, atk: 20, def: 4, spd: 10 },
  y: { name: 'Y Tu', desc: 'Hồi máu cho người yếu nhất. Tuyệt kỹ: hồi máu cả đội.', hp: 90, atk: 14, def: 5, spd: 9 },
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
export const REALMS = [
  'Phàm Nhân',
  'Luyện Khí sơ kỳ', 'Luyện Khí trung kỳ', 'Luyện Khí hậu kỳ',
  'Trúc Cơ sơ kỳ', 'Trúc Cơ trung kỳ', 'Trúc Cơ hậu kỳ',
  'Kết Đan sơ kỳ', 'Kết Đan trung kỳ', 'Kết Đan hậu kỳ',
]
export const MAX_LEVEL = REALMS.length - 1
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
export const MAX_ART = 5
const ART_PILLS = [10, 25, 60, 140]

type EnemyKind = 'beast' | 'ghost' | 'golem'
interface Stage { name: string; story: string; level: number; boss?: boolean; enemies: [EnemyKind, Role, Element][] }
export const STAGES: Stage[] = [
  { name: 'Chuồng gà sau núi', story: 'Có thứ gì đó ăn vụng gà của tông môn.', level: 0, enemies: [['beast', 'kiem', 'moc'], ['beast', 'the', 'moc'], ['beast', 'kiem', 'tho']] },
  { name: 'Rừng Trúc Rậm', story: 'Tiếng trúc xào xạc, mà trời không có gió.', level: 1, enemies: [['ghost', 'the', 'moc'], ['ghost', 'phap', 'moc'], ['beast', 'kiem', 'moc']] },
  { name: 'Suối Lạnh', story: 'Dân làng bảo nước suối biết nói lời khó nghe.', level: 2, enemies: [['golem', 'the', 'thuy'], ['ghost', 'phap', 'thuy'], ['ghost', 'y', 'thuy'], ['beast', 'kiem', 'thuy']] },
  { name: 'Lò Gạch Hoang', story: 'Lò tắt đã trăm năm, sao vẫn còn khói?', level: 3, enemies: [['golem', 'the', 'hoa'], ['beast', 'kiem', 'hoa'], ['ghost', 'phap', 'hoa'], ['ghost', 'phap', 'hoa']] },
  { name: 'Hang Thạch Vương', story: 'Thạch Vương ngủ ngàn năm, vừa bị đánh thức vì tiếng đào mỏ của bạn.', level: 4, boss: true, enemies: [['golem', 'the', 'tho'], ['golem', 'the', 'kim'], ['ghost', 'y', 'tho']] },
  { name: 'Bãi Kiếm Gãy', story: 'Kiếm gãy vẫn còn giận chủ cũ.', level: 5, enemies: [['golem', 'the', 'kim'], ['ghost', 'kiem', 'kim'], ['ghost', 'kiem', 'kim'], ['ghost', 'phap', 'kim'], ['ghost', 'y', 'thuy']] },
  { name: 'Đầm Sương Độc', story: 'Đi vào thì dễ, nhớ đường ra mới khó.', level: 6, enemies: [['beast', 'the', 'moc'], ['beast', 'the', 'thuy'], ['ghost', 'phap', 'moc'], ['ghost', 'phap', 'thuy'], ['ghost', 'y', 'moc']] },
  { name: 'Núi Lửa Nhỏ', story: 'Gọi là nhỏ vì ngọn bên cạnh còn to hơn.', level: 7, enemies: [['golem', 'the', 'hoa'], ['golem', 'the', 'tho'], ['beast', 'kiem', 'hoa'], ['beast', 'kiem', 'hoa'], ['ghost', 'phap', 'hoa']] },
  { name: 'Cổng Âm Dương', story: 'Bảng ghi: "Người sống vui lòng quay lại".', level: 8, enemies: [['golem', 'the', 'thuy'], ['ghost', 'kiem', 'hoa'], ['ghost', 'phap', 'kim'], ['ghost', 'phap', 'moc'], ['ghost', 'y', 'tho']] },
  { name: 'Cửu Vĩ Ma Tôn', story: 'Kẻ đứng sau mọi chuyện, kể cả vụ mất gà.', level: 8.5, boss: true, enemies: [['beast', 'the', 'hoa'], ['golem', 'the', 'kim'], ['ghost', 'kiem', 'thuy'], ['ghost', 'phap', 'hoa'], ['ghost', 'y', 'moc']] },
]

const pick = <T>(r: Rng, a: readonly T[]): T => a[Math.floor(r() * a.length)]
const keys = <K extends string>(o: Record<K, unknown>) => Object.keys(o) as K[]

// ---------- Đệ tử ----------
const FAMILY = ['Lục', 'Tô', 'Mạc', 'Cố', 'Thẩm', 'Vân', 'Diệp', 'Tiêu', 'Ôn', 'Bùi', 'Kha', 'Đinh', 'Hồ', 'Trịnh']
const MALE = ['Trường Ca', 'Vô Sự', 'Đại Ngưu', 'Tử Mặc', 'Nhất Phàm', 'Bất Bình', 'Hoài An', 'Thiết Trụ', 'Minh Viễn', 'Tam Bảo']
const FEMALE = ['Như Tuyết', 'Tiểu Mãn', 'Thanh Trà', 'Nguyệt Nhi', 'Lạc Yên', 'Bán Hạ', 'Sơ Tình', 'Cẩm Lý', 'Thu Thủy', 'Đào Hoa']

export function makeDisciple(s: Pick<State, 'nextId'>, r: Rng, rarity: number, role = pick(r, keys(ROLES))): Disciple {
  const female = r() < 0.5
  const stat = () => Math.round((5 + r() * 10) * RARITIES[rarity].mult)
  return {
    id: s.nextId++, name: `${pick(r, FAMILY)} ${pick(r, female ? FEMALE : MALE)}`,
    look: { female, hair: Math.floor(r() * 4), hairColor: Math.floor(r() * 6), accessory: Math.floor(r() * 4) },
    role, rarity, element: pick(r, keys(ELEMENTS)), trait: pick(r, keys(TRAITS)),
    work: { field: stat(), mine: stat(), alchemy: stat() },
    level: 0, exp: 0, job: null, artifact: null, art: null, arts: {},
  }
}

export function newGame(now: number, r: Rng = Math.random): State {
  const s: State = {
    v: 1, last: now, stone: 100, ore: 20, herb: 20, pill: 5,
    buildings: { hall: 1, field: 1, mine: 1, alchemy: 1, recruit: 1 },
    disciples: [], team: [null, null, null, null, null], candidates: [], artifacts: [], seen: [],
    stage: 0, nextId: 1, log: [], nextEvent: 20,
  }
  s.disciples = (['the', 'kiem', 'y'] as Role[]).map(role => makeDisciple(s, r, 0, role))
  s.team = autoTeam(s)
  addLog(s, 'Tông môn mở cửa. Mái điện dột, kho trống trơn, nhưng ba đệ tử đầu tiên đã đến.')
  return s
}

export const expNeed = (level: number) => Math.round(60 * 1.9 ** level)
export const breakCost = (level: number) => Math.round(20 * 1.8 ** level)
/** Lên đại cảnh giới (Luyện Khí → Trúc Cơ → Kết Đan) mới có thể thất bại. */
export function breakChance(d: Disciple): number {
  const base = d.level === 3 ? 0.75 : d.level === 6 ? 0.6 : 1
  return Math.min(1, base + (TRAITS[d.trait].luck ?? 0))
}

export interface Fighter { name: string; role: Role; element: Element; hp: number; atk: number; def: number; spd: number; mods?: Mods }
export function combatStats(d: Disciple): Fighter {
  const x = totalMods(d)
  const b = ROLES[d.role], t = TRAITS[d.trait], m = RARITIES[d.rarity].mult * 1.35 ** d.level
  return {
    name: d.name, role: d.role, element: d.element,
    hp: Math.round(b.hp * m * (t.hp ?? 1) * (1 + x.hp)), atk: Math.round(b.atk * m * (t.atk ?? 1) * (1 + x.atk)),
    def: Math.round(b.def * m * (t.def ?? 1) * (1 + x.def)), spd: b.spd * (t.spd ?? 1) * (1 + x.spd), mods: x,
  }
}
/** Lực chiến chỉ để tham khảo và tự xếp đội, nên hiệu ứng đặc biệt được quy đổi ước lượng. */
export function power(f: Fighter): number {
  const m = f.mods
  const extra = m ? m.stun + m.reflect + m.regen * 5 + (m.skill + m.adv + m.pierce) * 0.3 : 0
  return Math.round((f.hp + f.atk * 8 + f.def * 6) * (1 + extra))
}

// ---------- Pháp bảo, công pháp ----------
const scaleMods = (m: Partial<Mods>, k: number): Partial<Mods> => Object.fromEntries(Object.entries(m).map(([key, v]) => [key, v * k]))
export const artifactMods = (a: Artifact) => scaleMods(ARTIFACTS[a.kind].mods, RARITIES[a.rarity].mult * (1 + 0.12 * a.plus))
export const artInfo = (id: ArtId) => ARTS.find(a => a.id === id)!
/** Khác hệ chỉ phát huy được một nửa. */
export const artMods = (id: ArtId, tier: number, d: Disciple) => scaleMods(artInfo(id).mods, (1 + 0.25 * (tier - 1)) * (artInfo(id).element === d.element ? 1 : 0.5))
function totalMods(d: Disciple): Mods {
  const sum: Mods = { hp: 0, atk: 0, def: 0, spd: 0, regen: 0, stun: 0, reflect: 0, skill: 0, adv: 0, pierce: 0 }
  for (const m of [d.artifact && artifactMods(d.artifact), d.art && artMods(d.art, d.arts[d.art] ?? 1, d)])
    if (m) for (const k of keys(sum)) sum[k] += m[k] ?? 0
  return sum
}

export const forgeCost = (s: State) => { const k = 1.45 ** (s.buildings.hall - 1); return { stone: Math.round(20 * k), ore: Math.round(30 * k) } }
export function forge(s: State, r: Rng = Math.random): { error: Result; item?: Artifact } {
  const c = forgeCost(s)
  if (s.artifacts.length >= VAULT_SIZE) return { error: 'Bảo khố đã đầy, hãy nung chảy bớt' }
  if (s.stone < c.stone) return { error: 'Không đủ linh thạch' }
  if (s.ore < c.ore) return { error: 'Không đủ khoáng thạch' }
  s.stone -= c.stone
  s.ore -= c.ore
  const item: Artifact = { id: s.nextId++, kind: pick(r, keys(ARTIFACTS)), rarity: rollRarity(s.buildings.hall, r), plus: 0 }
  s.artifacts.push(item)
  return { error: null, item }
}
export const allArtifacts = (s: State): { item: Artifact; owner?: Disciple }[] =>
  [...s.disciples.flatMap(d => (d.artifact ? [{ item: d.artifact, owner: d }] : [])), ...s.artifacts.map(item => ({ item }))]
export const enhanceCost = (a: Artifact) => Math.round(20 * 1.7 ** a.plus)
export function enhance(s: State, id: number): Result {
  const a = allArtifacts(s).find(x => x.item.id === id)?.item
  if (!a) return 'Không tìm thấy pháp bảo'
  if (a.plus >= MAX_PLUS) return 'Đã cường hóa tối đa'
  const c = enhanceCost(a)
  if (s.ore < c) return 'Không đủ khoáng thạch'
  s.ore -= c
  a.plus++
  return null
}
/** Trả lại một ít khoáng và nửa công cường hóa. */
export function meltValue(a: Artifact): number {
  let spent = 0
  for (let plus = 0; plus < a.plus; plus++) spent += enhanceCost({ ...a, plus })
  return Math.round(10 * (a.rarity + 1) + spent / 2)
}
export function melt(s: State, id: number): Result {
  const a = s.artifacts.find(x => x.id === id)
  if (!a) return 'Chỉ nung được pháp bảo chưa ai dùng'
  s.artifacts = s.artifacts.filter(x => x !== a)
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

export const knownArts = (s: State) => ARTS.slice(0, s.stage)
export function practice(s: State, id: number, art: ArtId): Result {
  const d = find(s, id)
  if (!d) return 'Không tìm thấy đệ tử'
  if (!knownArts(s).some(a => a.id === art)) return 'Tông môn chưa có công pháp này'
  d.art = art
  d.arts[art] ??= 1
  return null
}
export const artCost = (tier: number) => ART_PILLS[tier - 1]
export function deepen(s: State, id: number): Result {
  const d = find(s, id)
  if (!d?.art) return 'Chưa học công pháp'
  const tier = d.arts[d.art] ?? 1
  if (tier >= MAX_ART) return 'Đã luyện tới tầng cao nhất'
  if (s.pill < artCost(tier)) return 'Không đủ đan dược'
  s.pill -= artCost(tier)
  d.arts[d.art] = tier + 1
  return null
}

// ---------- Kinh tế ----------
export const capacity = (s: State) => 4 + 2 * s.buildings.hall
export const slots = (level: number) => Math.min(5, 1 + Math.ceil(level / 2))
export const workers = (s: State, job: Job) => s.disciples.filter(d => d.job === job)

const effort = (s: State, job: Job) =>
  workers(s, job).reduce((n, d) => n + (d.work[job] / 10) * (TRAITS[d.trait].work ?? 1), 0) * (1 + 0.3 * (s.buildings[job] - 1))

/** Sản lượng mỗi giây; đan dược là công suất tối đa khi đủ linh thảo. */
export const rates = (s: State) => ({
  stone: 0.6 * effort(s, 'mine'), ore: 0.3 * effort(s, 'mine'),
  herb: 0.5 * effort(s, 'field'), pill: 0.15 * effort(s, 'alchemy'),
})
/** Tu vi mỗi giây khi rảnh; đang làm việc chỉ được 1/5. */
export const learnRate = (d: Disciple) => (d.job ? 0.2 : 1) * RARITIES[d.rarity].mult * (TRAITS[d.trait].learn ?? 1)

function gainExp(d: Disciple, amount: number) {
  d.exp = d.level >= MAX_LEVEL ? 0 : Math.min(expNeed(d.level), d.exp + amount)
}

export interface TickReport { seconds: number; stone: number; ore: number; herb: number; pill: number; events: LogEntry[] }
export function tick(s: State, now: number, r: Rng = Math.random): TickReport {
  const seconds = Math.min(OFFLINE_CAP, Math.max(0, (now - s.last) / 1000))
  s.last = now
  const before = { stone: s.stone, ore: s.ore, herb: s.herb, pill: s.pill }
  const q = rates(s)
  s.stone += q.stone * seconds
  s.ore += q.ore * seconds
  s.herb += q.herb * seconds
  const brewed = Math.min(q.pill * seconds, s.herb / HERB_PER_PILL)
  s.pill += brewed
  s.herb -= brewed * HERB_PER_PILL
  for (const d of s.disciples) gainExp(d, learnRate(d) * seconds)

  const events: LogEntry[] = []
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
  return null
}

export const canBreak = (d: Disciple) => d.level < MAX_LEVEL && d.exp >= expNeed(d.level)
export function breakthrough(s: State, id: number, r: Rng = Math.random): { error: Result; success: boolean } {
  const d = find(s, id)
  if (!d || !canBreak(d)) return { error: 'Chưa đủ tu vi', success: false }
  const cost = breakCost(d.level)
  if (s.stone < cost) return { error: 'Không đủ linh thạch', success: false }
  s.stone -= cost
  if (r() < breakChance(d)) {
    d.level++
    d.exp = 0
    addLog(s, `${d.name} đột phá thành công, bước vào ${REALMS[d.level]}!`, d.id)
    return { error: null, success: true }
  }
  d.exp /= 2
  addLog(s, `${d.name} đột phá thất bại, tóc dựng đứng vì sét, mất nửa tu vi.`, d.id)
  return { error: null, success: false }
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
  if (d.artifact) s.artifacts.push(d.artifact)
  s.disciples = s.disciples.filter(x => x !== d)
  s.team = s.team.map(x => (x === id ? null : x))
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
    (_s, d, o) => { gainExp(d, 15); return `${d.name} lập bảng chấm công cho cả tông môn. ${o.name} lặng lẽ đi đường vòng.` },
  ],
  luoi: [
    (_s, d) => { gainExp(d, 20); return `${d.name} ngủ quên dưới gốc cây, trong mơ lại ngộ ra một câu tâm pháp. (+20 tu vi)` },
    (_s, d, o) => `${d.name} treo bù nhìn mặc áo mình ngoài ruộng. ${o.name} trò chuyện với nó cả buổi sáng.`,
  ],
  nhatgan: [
    (_s, d) => `${d.name} bị bóng của chính mình dọa, chạy một mạch ba vòng quanh núi. Khinh công tiến bộ rõ rệt.`,
    (_s, d, o) => { gainExp(o, 15); return `${o.name} kể chuyện ma, ${d.name} xin ngủ nhờ suốt ba đêm. (${o.name} +15 tu vi)` },
  ],
  bocdong: [
    (s, d) => { const n = Math.min(10, Math.floor(s.stone)); s.stone -= n; return `${d.name} thách đấu với cột cờ và thắng. Tiền sửa cột hết ${n} linh thạch.` },
    (_s, d, o) => { gainExp(d, 15); gainExp(o, 15); return `${d.name} và ${o.name} cãi nhau xem ai mạnh hơn, đánh xong cả hai cùng tiến bộ. (+15 tu vi)` },
  ],
  cantrong: [
    (s, d) => { s.ore += 8; return `${d.name} kiểm kê kho ba lần, tìm lại được 8 khoáng thạch rơi sau kệ.` },
    (_s, d) => `${d.name} viết di chúc trước khi đi hái nấm. Hái xong về nhà, sửa lại một dấu phẩy.`,
  ],
  hieuhoc: [
    (_s, d) => { gainExp(d, 30); return `${d.name} vừa đi vừa đọc sách, đâm đầu vào cột đình và khai ngộ. (+30 tu vi)` },
    (_s, d, o) => { gainExp(o, 20); return `${d.name} giảng đạo cho ${o.name} suốt hai canh giờ. Kỳ lạ là có tác dụng. (${o.name} +20 tu vi)` },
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
  (_s, d, o) => `${d.name} và ${o.name} thi xem ai ngồi thiền lâu hơn. Cả hai đều ngủ gật.`,
  (s, d) => { s.stone += 10; return `${d.name} nhặt được 10 linh thạch trước cổng, đợi mãi không ai nhận.` },
  (_s, d, o) => `${o.name} khen ${d.name} dạo này tiên khí ngời ngời. Hóa ra là mồ hôi.`,
  (_s, d) => `Một con mèo hoang nhận ${d.name} làm đệ tử. Bối phận hiện rất khó xử.`,
]
function randomEvent(s: State, r: Rng): LogEntry {
  const d = pick(r, s.disciples)
  const others = s.disciples.filter(x => x !== d)
  const o = others.length ? pick(r, others) : d
  const story = others.length && r() < 0.35 ? pick(r, COMMON_STORIES) : pick(r, TRAIT_STORIES[d.trait])
  return addLog(s, story(s, d, o), d.id)
}

// ---------- Chiến đấu ----------
export function autoTeam(s: State): (number | null)[] {
  const order: Role[] = ['the', 'kiem', 'phap', 'y']
  const best = [...s.disciples].sort((a, b) => power(combatStats(b)) - power(combatStats(a))).slice(0, 5)
  best.sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role))
  return [0, 1, 2, 3, 4].map(i => best[i]?.id ?? null)
}

export type Enemy = Fighter & { kind: EnemyKind; boss: boolean }
export function stageEnemies(index: number): Enemy[] {
  const st = STAGES[index]
  const names: Record<EnemyKind, string> = { beast: 'Yêu Hồ', ghost: 'Oán Linh', golem: 'Thạch Yêu' }
  return st.enemies.map(([kind, role, element], i) => {
    const boss = !!st.boss && i === 0
    const b = ROLES[role], m = 0.9 * 1.4 ** st.level
    return {
      kind, boss, role, element, name: boss ? st.name.replace('Hang ', '') : names[kind],
      hp: Math.round(b.hp * m * (boss ? 2 : 1)), atk: Math.round(b.atk * m * (boss ? 1.4 : 1)),
      def: Math.round(b.def * m), spd: b.spd,
    }
  })
}

export const advantage = (a: Element, b: Element): -1 | 0 | 1 =>
  ELEMENTS[a].beats === b ? 1 : ELEMENTS[b].beats === a ? -1 : 0

export interface Hit { type: 'damage' | 'heal' | 'reflect'; target: number; amount: number; hp: number; adv: -1 | 0 | 1 }
export interface BattleEvent { round: number; source: number; kind: 'attack' | 'skill' | 'heal' | 'guard' | 'stun'; hits: Hit[] }
export interface BattleResult { win: boolean; events: BattleEvent[]; rounds: number }
export const MAX_ROUNDS = 20
/** Phe ta ở ô 0-4, phe địch ở ô 5-9; trong mỗi phe, 2 ô đầu là tiền tuyến. */
export function battle(ours: (Fighter | null)[], theirs: Fighter[], r: Rng = Math.random): BattleResult {
  const units = [...ours, ...theirs].flatMap((f, i) => {
    if (!f) return []
    const pos = i < ours.length ? i : 5 + i - ours.length
    return [{ f, pos, side: pos < 5 ? 0 : 1, hp: f.hp, turns: 0, guard: false, stunned: false, immune: false }]
  })
  type Unit = (typeof units)[number]
  const alive = (side: number) => units.filter(u => u.side === side && u.hp > 0)
  const events: BattleEvent[] = []
  let round = 0
  const over = () => !alive(0).length || !alive(1).length

  while (round < MAX_ROUNDS && !over()) {
    round++
    for (const u of [...units].sort((a, b) => b.f.spd - a.f.spd)) {
      if (u.hp <= 0) continue
      if (over()) break
      if (u.stunned) {
        // Vừa choáng xong thì miễn choáng tới hết lượt sau, tránh bị khóa cứng.
        u.stunned = false
        u.immune = true
        events.push({ round, source: u.pos, kind: 'stun', hits: [] })
        continue
      }
      u.turns++
      u.guard = false
      const skill = u.turns % 3 === 0
      const foes = alive(1 - u.side), allies = alive(u.side)
      const mods = u.f.mods, boost = skill ? 1 + (mods?.skill ?? 0) : 1
      let recoil = 0
      const strike = (t: Unit, mult: number): Hit => {
        const adv = advantage(u.f.element, t.f.element)
        const raw = (1.6 * u.f.atk * u.f.atk) / (u.f.atk + t.f.def * Math.max(0, 1 - (mods?.pierce ?? 0)))
        const amount = Math.max(1, Math.round(raw * mult * [0.75, 1, 1.35 + (mods?.adv ?? 0)][adv + 1] * (0.9 + r() * 0.2) * (t.guard ? 0.5 : 1)))
        t.hp = Math.max(0, t.hp - amount)
        recoil += amount * (t.f.mods?.reflect ?? 0)
        if (t.hp > 0 && !t.immune && r() < (mods?.stun ?? 0)) t.stunned = true
        return { type: 'damage', target: t.pos, amount, hp: t.hp, adv }
      }
      const heal = (t: Unit, amount: number): Hit => {
        const n = Math.min(Math.round(amount), t.f.hp - t.hp)
        t.hp += n
        return { type: 'heal', target: t.pos, amount: n, hp: t.hp, adv: 0 }
      }
      const front = foes.filter(t => t.pos % 5 < 2)
      const before = mods?.regen && u.hp < u.f.hp ? [heal(u, u.f.hp * mods.regen)] : []
      const emit = (kind: BattleEvent['kind'], hits: Hit[]) => {
        const back = Math.round(recoil)
        if (back > 0) {
          u.hp = Math.max(0, u.hp - back)
          hits.push({ type: 'reflect', target: u.pos, amount: back, hp: u.hp, adv: 0 })
        }
        events.push({ round, source: u.pos, kind, hits: [...before, ...hits] })
      }
      const hurt = allies.filter(a => a.hp < a.f.hp)

      if (u.f.role === 'the' && skill) {
        u.guard = true
        emit('guard', [heal(u, u.f.hp * 0.2 * boost)])
      } else if (u.f.role === 'y' && hurt.length) {
        if (skill) emit('heal', hurt.map(a => heal(a, u.f.atk * 1.1 * boost)))
        else emit('heal', [heal(hurt.reduce((a, b) => (a.hp / a.f.hp < b.hp / b.f.hp ? a : b)), u.f.atk * 1.8)])
      } else if (u.f.role === 'phap') {
        emit(skill ? 'skill' : 'attack', skill ? foes.map(t => strike(t, 0.8 * boost)) : [strike(pick(r, foes), 1)])
      } else {
        const t = pick(r, front.length ? front : foes)
        const big = skill && u.f.role === 'kiem'
        emit(big ? 'skill' : 'attack', [strike(t, big ? 2.2 * boost : 1)])
      }
      u.immune = false
    }
  }
  return { win: alive(0).length > 0 && !alive(1).length, events, rounds: round }
}

export const stageReward = (index: number) => ({ stone: Math.round(80 * 1.6 ** index), ore: Math.round(40 * 1.6 ** index), exp: Math.round(40 * 1.7 ** index) })

/** Tính xong trận và trao thưởng ngay; phần hoạt cảnh chỉ diễn lại kết quả. */
export function fightNext(s: State, r: Rng = Math.random): { error: Result; result?: BattleResult; index: number } {
  const index = s.stage
  if (index >= STAGES.length) return { error: 'Đã vượt mọi ải', index }
  const team = s.team.map(id => find(s, id))
  if (!team.some(Boolean)) return { error: 'Đội hình đang trống', index }
  const result = battle(team.map(d => (d ? combatStats(d) : null)), stageEnemies(index), r)
  if (result.win) {
    const w = stageReward(index)
    s.stage++
    s.stone += w.stone
    s.ore += w.ore
    team.forEach(d => d && gainExp(d, w.exp))
    addLog(s, `Vượt ải "${STAGES[index].name}", mang về bí kíp ${ARTS[index].name}.`)
  } else {
    addLog(s, `Thua ở "${STAGES[index].name}". Cả đội thống nhất rằng hôm nay gió ngược.`)
  }
  return { error: null, result, index }
}

// ---------- Gợi ý việc kế tiếp ----------
export type Panel = 'build' | 'disciples' | 'recruit' | 'vault' | 'battle' | 'log'
export function nextGoal(s: State): { text: string; panel: Panel | `arts:${number}` | `equip:${number}` } {
  const ready = s.disciples.find(d => canBreak(d) && s.stone >= breakCost(d.level))
  const c = buildCost('hall', s.buildings.hall)
  if (!s.disciples.some(d => d.job)) return { text: 'Cử đệ tử vào Mỏ Linh Thạch để có thu nhập', panel: 'build' }
  if (s.disciples.length < 5) return { text: `Chiêu mộ cho đủ 5 người xuất chiến (${s.disciples.length}/5)`, panel: 'recruit' }
  if (s.team.includes(null)) return { text: 'Xếp đủ 5 người vào đội hình', panel: 'battle' }
  if (ready) return { text: `${ready.name} đã sẵn sàng đột phá`, panel: 'disciples' }
  const fighters = s.team.flatMap(id => find(s, id) ?? []), f = forgeCost(s)
  const idle = knownArts(s).length ? fighters.find(d => !d.art) : undefined, bare = fighters.find(d => !d.artifact)
  if (idle) return { text: `Truyền công pháp cho ${idle.name}`, panel: `arts:${idle.id}` }
  if (bare && s.artifacts.length) return { text: `Trao pháp bảo cho ${bare.name}`, panel: `equip:${bare.id}` }
  if (bare && s.stone >= f.stone && s.ore >= f.ore) return { text: `Luyện pháp bảo cho ${bare.name}`, panel: 'vault' }
  if (!upgradeBlock(s, 'hall') && s.stone >= c.stone && s.ore >= c.ore) return { text: 'Đủ tài nguyên nâng Đại Điện', panel: 'build' }
  if (s.stage >= STAGES.length) return { text: 'Đã dẹp yên yêu ma. Tông môn vang danh thiên hạ!', panel: 'disciples' }
  return { text: `Vượt ải ${s.stage + 1}: ${STAGES[s.stage].name}`, panel: 'battle' }
}

// ---------- Truyện ----------
export const ENDING = STAGES.length + 1
/** Hai người dẫn truyện: ưu tiên người trong đội hình. */
export function storyCast(s: State): [Disciple, Disciple | undefined] {
  const team = s.team.flatMap(id => find(s, id) ?? [])
  const all = [...team, ...s.disciples.filter(d => !team.includes(d))]
  return [all[0], all[1]]
}

// ---------- Lưu ----------
export function parseSave(json: string): State | null {
  try {
    const s = JSON.parse(json)
    if (!(s?.v === 1 && Array.isArray(s.disciples) && s.disciples.length && s.buildings && Number.isFinite(s.last))) return null
    // Bản lưu trước khi có pháp bảo, công pháp
    s.artifacts ??= []
    // Người chơi cũ không bị bắt xem lại các chương của ải đã qua, nhưng vẫn mở được trong nhật ký
    s.seen ??= [...Array(s.stage + 1).keys(), ...(s.stage >= STAGES.length ? [ENDING] : [])]
    for (const d of [...s.disciples, ...(s.candidates ?? [])]) {
      d.artifact ??= null
      d.art ??= null
      d.arts ??= {}
    }
    return s
  } catch {
    return null
  }
}
