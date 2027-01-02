import test from 'node:test'
import assert from 'node:assert/strict'
import { SOUNDS } from './audio.ts'
import { ELEMENTS, MOVES, ROLES, battle, fight, stageEnemies } from './game.ts'
import type { Command, Fighter, Role } from './game.ts'
import { moveOf } from './strike.ts'

const roles: Role[] = ['the', 'the', 'kiem', 'phap', 'y']
const team = (): Fighter[] => stageEnemies(9).slice(0, 5).map((e, i) => ({ ...e, trick: undefined, role: roles[i], hp: e.hp * 3 }))

test('mọi chiêu và mọi hệ đều có tiếng', () => {
  for (const role of Object.keys(ROLES)) for (const m of ['thuong', 'phu', 'tuyet']) assert.ok(`${role}-${m}` in SOUNDS, `${role}-${m}`)
  for (const e of Object.keys(ELEMENTS)) assert.ok(`hit-${e}` in SOUNDS, e)
})

test('Hồi xuân chữa một người vẫn là Hồi xuân', () => {
  const hits = [{ type: 'heal' as const, target: 1, amount: 5, hp: 9, adv: 0 as const }]
  assert.equal(moveOf({ round: 1, source: 0, kind: 'heal', hits }, 'y'), 'y-thuong')
  assert.equal(moveOf({ round: 1, source: 0, kind: 'heal', ult: true, hits }, 'y'), 'y-tuyet')
})

test('nhận đúng chiêu từ diễn biến trận', () => {
  const seen = new Set<string>()
  const note = (events: ReturnType<typeof battle>['events'], who: Role[]) => {
    for (const e of events) if (e.source >= 0 && e.source < 5) { const m = moveOf(e, who[e.source]); if (m) seen.add(m) }
  }
  note(battle(team(), stageEnemies(9)).events, roles)
  // Người chơi luôn chọn chiêu phụ khi có mục tiêu
  const turns = fight(team(), stageEnemies(9))
  let step = turns.next()
  while (!step.done) {
    const phu = step.value.moves.find(m => m.id === 'phu')!, order: Command | undefined = phu.targets?.length ? { move: 'phu', target: phu.targets[0] } : undefined
    step = turns.next(order)
  }
  note(step.value.events, roles)
  for (const role of Object.keys(MOVES) as Role[]) for (const m of ['thuong', 'phu', 'tuyet']) assert.ok(seen.has(`${role}-${m}`), `chưa thấy ${role}-${m}`)
})
