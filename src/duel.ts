// Chiến thư: đội hình đóng gói thành một đoạn mã để gửi cho người chơi khác, không cần máy chủ.
// Mã đến từ bên ngoài nên decode phải kiểm từng trường; tên người được đưa thẳng vào HTML.
import { ARTIFACTS, COURTS, DAOS, DAO_LEVEL, ELEMENTS, FORMATIONS, FRIEND, MAX_ART, MAX_BODY, MAX_LEVEL, MAX_PLUS, MAX_SPIRIT, QUIRKS, RARITIES, ROLES, SPIRITS, TRAITS, WEAPONS, addLog, artInfo, artSlots, bondKey, bondKind, newGame, resolve, seated, squad } from './game.ts'
import type { ArtId, BattleResult, Bout, Disciple, LandId, Result, Rng, State } from './game.ts'

const HEAD = 'VUT1-'
export const MAX_DUELS = 8
const NAME = /^[\p{L}\p{M}\p{N} ]{1,24}$/u
const PAIRS = [0, 1, 2, 3, 4].flatMap(i => [0, 1, 2, 3, 4].filter(j => j > i).map(j => [i, j]))

/** Tên chỉ gồm chữ, số, khoảng trắng; null nếu không hợp lệ. */
export function cleanName(text: string): string | null {
  const name = text.normalize('NFC').replace(/\s+/g, ' ').trim()
  return NAME.test(name) ? name : null
}

export function encode(s: State): string {
  const team = seated(s)
  /** Phần cuối thiếu được, nên đội chưa có linh sủng, vũ khí, đạo thì mã vẫn y như bản cũ */
  const tail = (d: Disciple) => { const x = [d.spirit && [d.spirit.kind, d.spirit.rarity, d.spirit.level], d.weapon && [d.weapon.kind, d.weapon.rarity, d.weapon.plus], d.dao]; while (x.length && !x.at(-1)) x.pop(); return x }
  const pack = (d: Disciple | null) => d && [d.name, +d.look.female, d.look.hair, d.look.hairColor, d.look.accessory, d.role, d.rarity, d.element, d.extra, d.trait, d.quirk, d.level, d.body,
    d.artifact && [d.artifact.kind, d.artifact.rarity, d.artifact.plus], d.running.map(id => [id, d.arts[id] ?? 1]), ...tail(d)]
  const kin = PAIRS.map(([i, j]) => { const a = team[i], b = team[j], k = a && b && bondKind(s, a, b); return k === 'partner' ? 2 : k === 'friend' ? 1 : 0 })
  const bytes = new TextEncoder().encode(JSON.stringify([s.sect, team.map(pack), s.formation, kin, s.ancestors.filter(a => a.boon === 'chienhon').length]))
  return HEAD + btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

function check(ok: unknown): asserts ok { if (!ok) throw new Error('mã sai') }
const int = (x: unknown, max: number, min = 0): number => { check(Number.isInteger(x) && (x as number) >= min && (x as number) <= max); return x as number }
const key = <K extends string>(x: unknown, table: Record<K, unknown>): K => { check(typeof x === 'string' && Object.hasOwn(table, x)); return x as K }
const list = (x: unknown, max: number): unknown[] => { check(Array.isArray(x) && x.length <= max); return x as unknown[] }

/** Dựng lại tông môn gửi mã, chỉ đủ để ra trận; null nếu mã hỏng hoặc bị sửa sai luật. */
export function decode(code: string): State | null {
  try {
    const text = code.replace(/\s/g, '')
    check(text.startsWith(HEAD) && text.length < 6000)
    const bytes = Uint8Array.from(atob(text.slice(HEAD.length).replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0))
    const [sect, seats, formation, kin, souls] = list(JSON.parse(new TextDecoder().decode(bytes)), 5)
    const s = newGame(0, () => 0), named = (x: unknown) => { const n = typeof x === 'string' ? cleanName(x) : null; check(n); return n }
    s.sect = named(sect)
    const team = list(seats, 5).map((x, i): Disciple | null => {
      if (x === null) return null
      const [name, female, hair, hairColor, accessory, role, rarity, element, extra, trait, quirk, level, body, relic, arts, beast, blade, dao] = list(x, 18)
      const d: Disciple = {
        id: i + 1, name: named(name), look: { female: !!int(female, 1), hair: int(hair, 3), hairColor: int(hairColor, 5), accessory: int(accessory, 3) },
        role: key(role, ROLES), rarity: int(rarity, RARITIES.length - 1), element: key(element, ELEMENTS), extra: list(extra, 2).map(e => key(e, ELEMENTS)),
        trait: key(trait, TRAITS), quirk: quirk === null ? null : key(quirk, QUIRKS), level: int(level, MAX_LEVEL), body: int(body, MAX_BODY),
        work: { field: 0, mine: 0, alchemy: 0 }, exp: 0, job: null, mood: 0, artifact: null, weapon: null, spirit: null, running: [], arts: {}, dao: dao === undefined ? null : key(dao, DAOS),
      }
      check(!d.dao || d.level >= DAO_LEVEL)
      check(new Set([d.element, ...d.extra]).size === 1 + d.extra.length)
      if (relic !== null) { const [kind, r, plus] = list(relic, 3); d.artifact = { id: 0, kind: key(kind, ARTIFACTS), rarity: int(r, RARITIES.length - 1), plus: int(plus, MAX_PLUS) } }
      // Mã của bản chưa có linh sủng thì thiếu phần này
      if (beast != null) { const [kind, r, level] = list(beast, 3); d.spirit = { id: 0, kind: key(kind, SPIRITS), rarity: int(r, RARITIES.length - 1), level: int(level, MAX_SPIRIT, 1) } }
      if (blade != null) { const [kind, r, plus] = list(blade, 3); d.weapon = { id: 0, kind: key(kind, WEAPONS), rarity: int(r, RARITIES.length - 1), plus: int(plus, MAX_PLUS) }; check(WEAPONS[d.weapon.kind].role === d.role) }
      for (const a of list(arts, artSlots(d))) {
        const [id, tier] = list(a, 2)
        check(typeof id === 'string' && artInfo(id as ArtId) && !d.running.includes(id as ArtId))
        d.running.push(id as ArtId)
        d.arts[id as ArtId] = int(tier, MAX_ART, 1)
      }
      return d
    })
    check(team.length === 5 && team.some(Boolean))
    s.disciples = team.filter(d => d !== null)
    s.team = team.map(d => d && d.id)
    check(formation === null || FORMATIONS.some(f => f.id === formation))
    s.formation = formation as State['formation']
    const kinds = list(kin, PAIRS.length)
    PAIRS.forEach(([i, j], n) => {
      const k = int(kinds[n], 2)
      if (k) s.bonds[bondKey(i + 1, j + 1)] = FRIEND
      if (k === 2) { check(!s.couples.flat().some(id => id === i + 1 || id === j + 1)); s.couples.push([i + 1, j + 1]) }
    })
    s.ancestors = Array.from({ length: int(souls, 99) }, () => ({ name: '', look: { female: false, hair: 0, hairColor: 0, accessory: 0 }, role: 'the', element: 'kim', rarity: 0, boon: 'chienhon' }))
    return s
  } catch {
    return null
  }
}

/** Nhận chiến thư; trả về lỗi nếu mã hỏng. */
export function addDuel(s: State, code: string): Result {
  const guest = decode(code)
  if (!guest) return 'Mã này bị thiếu hoặc sai, hãy chép lại cả đoạn. Nếu vẫn vậy thì có thể người gửi đang chơi bản mới hơn'
  const clean = encode(guest)
  if (s.duels.some(d => d.code === clean)) return 'Đã nhận chiến thư này rồi'
  if (s.duels.length >= MAX_DUELS) return `Chỉ giữ được ${MAX_DUELS} chiến thư, hãy bỏ bớt`
  s.duels.unshift({ code: clean, win: 0, loss: 0 })
  return null
}
/** Sân đấu (mã địa thế trùng tên tranh nền) đổi theo từng chiến thư, để cùng một mã thì ai đánh cũng gặp cùng địa thế. */
export const duelLand = (code: string): LandId => COURTS[[...code].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % COURTS.length]
/** Không có thưởng, vì ai cũng tự viết được một mã yếu để đánh lấy đồ. */
export function duelBout(s: State, index: number): (Bout<BattleResult> & { guest: State }) | string {
  const duel = s.duels[index], guest = duel && decode(duel.code)
  if (!guest) return 'Không tìm thấy chiến thư'
  if (!seated(s).some(Boolean)) return 'Đội hình đang trống'
  return { ours: squad(s), theirs: squad(guest), land: duelLand(duel.code), guest, settle(result) {
    if (result.win) duel.win++
    else duel.loss++
    addLog(s, result.win ? `Khiêu chiến ${guest.sect}, thắng. Hai bên chắp tay khen nhau, rồi quay đi thở phào.` : `Khiêu chiến ${guest.sect}, thua. Cả đội xin công thức cơm của bên đó.`)
    return result
  } }
}
export function fightDuel(s: State, index: number, r: Rng = Math.random): { error: Result; result?: BattleResult } {
  const b = duelBout(s, index)
  return typeof b === 'string' ? { error: b } : { error: null, result: resolve(b, r) }
}
