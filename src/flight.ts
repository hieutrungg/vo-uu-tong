// Đệ tử đi đâu, đường nào, và điểm nào thuộc đảo nào. Không dính Phaser nên test được bằng node.
import type { Isle } from './art.ts'

/** Có fly thì chặng này cưỡi mây bay sang đảo đó, không thì đi bộ. */
export interface Spot { x: number; y: number; fly?: Isle }

/** Điểm này có nằm trên đảo không. Tranh đảo có viền trống, dưới đáy nhọn nên bỏ bớt. */
export const covers = ({ x, y, size }: Isle, px: number, py: number) => Math.abs(px - x) < size * 0.42 && Math.abs(py - y + size * 0.1) < size * 0.38

/** Nghỉ xong thì dạo ở đâu. Hai tỉ lệ này giữ khoảng một nửa số người rảnh ở nhà. */
export function wander(here: Isle, home: Isle, others: Isle[], random = Math.random): Isle {
  if (random() >= (here === home ? 0.25 : 0.5)) return here
  if (here !== home && random() < 0.5) return home
  const far = others.filter(i => i !== here)
  return far[Math.floor(random() * far.length)] ?? home
}
