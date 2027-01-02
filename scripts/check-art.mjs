// npm run art:check: liệt kê mọi ảnh game cần trong src/assets/art/ và báo ảnh thiếu.
import { readdir } from 'node:fs/promises'
import { GRIDS, MONSTERS, MOODS, POSES } from './slice-art.mjs'

const each = (list, f) => list.flatMap(f)
const chars = ['char-ts', 'char-bep', ...each(['the', 'kiem', 'phap', 'y'], r => each(['nam', 'nu'], s => [0, 1, 2, 3].map(n => `char-${r}-${s}-${n}`)))]
const have = await readdir('src/assets/art').catch(() => [])
const need = [
  ...each(chars, c => [...MOODS, 'face'].map(m => `${c}-${m}`)),
  // Dáng cử động vẽ dần từng người, nhưng đã có thì phải đủ bộ.
  ...each(chars.filter(c => have.some(f => POSES.some(p => f === `${c}-${p}.webp`))), c => POSES.map(p => `${c}-${p}`)),
  ...each([...each(Object.entries(MONSTERS), ([kind, els]) => els.map(e => `mon-${kind}-${e}`)), 'mon-golem-tho-boss', 'mon-golem2-tho-boss', 'mon-snake2-thuy-boss', 'mon-ghost2-kim-boss', 'mon-beast-hoa-boss', 'mon-crab-kim-boss', 'mon-snake-moc-boss', 'mon-bird-hoa-boss', 'mon-ghost-thuy-boss'], m => [m, `${m}-hurt`]),
  ...each(['hall', 'recruit', 'mine', 'field', 'alchemy', 'inn'], b => [1, 2, 3].map(t => `bld-${b}-${t}`)),
  ...['san', 'dien', 'dem', 'nui', 'rung', 'suoi', 'lo', 'hang', 'kiem', 'dam', 'lua', 'cong', 'thap', 'thap2', 'thap3', 'kiep', 'kiep2', 'phithang', 'chinh', 'ma', 'set', 'choquy', 'day', 'may', 'tiec', 'daihoi', 'dai', 'quan', 'cho', 'kho', 'ren', 'sach', 'sung', 'hanhtrinh', 'hanhtrinh2', 'hanhtrinh3', 'hanhtrinh4', 'ben', 'sanho', 'taudam', 'vumon', 'longcung', 'vongxuyen', 'bingan', 'naiha', 'sinhtu', 'diemla', 'bimoc', 'bitho', 'bikim', 'bithuy', 'bihoa'].map(p => `bg-${p}`),
  ...each(Object.values(GRIDS), g => g.names), 'sea', 'paper',
].map(n => `${n}.webp`)
const missing = need.filter(n => !have.includes(n)), extra = have.filter(n => !need.includes(n))
console.log(`Cần ${need.length} ảnh, thiếu ${missing.length}${missing.map(n => `\n  ${n}`).join('')}`)
if (extra.length) console.log(`Thừa ${extra.length}, game không dùng: ${extra.join(', ')}`)
if (missing.length) process.exitCode = 1
