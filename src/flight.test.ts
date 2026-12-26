import test from 'node:test'
import assert from 'node:assert/strict'
import { covers, wander } from './flight.ts'

const isle = (art: string) => ({ art, x: 0, y: 0, size: 1000 })
const home = isle('home'), tower = isle('thap'), lake = isle('ho')

test('bấm đảo: trúng thân đảo thì tính, viền trống và khoảng trời thì không', () => {
  const far = { ...tower, x: 5000, y: 3000 }
  assert.ok(covers(far, 5000, 3000) && covers(far, 4600, 2550))
  assert.ok(!covers(far, 5430, 3000) && !covers(far, 5000, 3290) && !covers(far, 5000, 2510))
})

test('đi dạo: khoảng nửa số người ở nhà, không bay sang chính đảo đang đứng, không có đảo nào thì ở nhà', () => {
  let here = home, stay = 0
  for (let i = 0; i < 20000; i++) { here = wander(here, home, [tower, lake]); if (here === home) stay++ }
  assert.ok(stay > 9000 && stay < 11000, String(stay))
  const always = (last: number) => { const rolls = [0, 0.9, last]; return () => rolls.shift()! }
  assert.equal(wander(tower, home, [tower, lake], always(0)), lake)
  assert.equal(wander(home, home, [], () => 0), home)
})
