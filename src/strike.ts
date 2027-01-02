import type { BattleEvent, MoveId, Role } from './game.ts'

/** Đòn này là chiêu nào của vai nào, để chọn tiếng và hiệu ứng. Không phải chiêu trong MOVES thì undefined. */
export function moveOf(e: BattleEvent, role: Role): `${Role}-${Exclude<MoveId, 'thu'>}` | undefined {
  if (!['attack', 'skill', 'heal', 'guard'].includes(e.kind)) return
  if (e.title) return `${role}-phu`
  // Y Tu không có ai để hồi máu thì phóng phép như Pháp Tu.
  if (role === 'y' && e.kind === 'attack') return 'phap-thuong'
  return e.kind === 'attack' || (e.kind === 'heal' && !e.ult) ? `${role}-thuong` : `${role}-tuyet`
}
