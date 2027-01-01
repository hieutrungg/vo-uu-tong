import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cells, cutout, figures } from './slice-art.mjs'

const W = 200, H = 120
function sheet() {
  const data = Buffer.alloc(W * H * 4)
  const rect = (l, t, w, h, c) => { for (let y = t; y < t + h; y++) for (let x = l; x < l + w; x++) data.set([...c, 255], (y * W + x) * 4) }
  rect(0, 0, W, H, [250, 6, 248])
  // Ba hình trên, hai hình dưới; độ đỏ ghi thứ tự. Hình đầu có lỗ hổng, viền pha hồng và một mảnh rời.
  ;[[10, 12], [80, 8], [150, 10], [40, 70], [110, 68]].forEach(([x, y], i) => rect(x, y, 30, 40, [40 * i, 100, 90]))
  rect(9, 12, 1, 40, [125, 53, 169])
  rect(18, 20, 8, 8, [250, 6, 248])
  rect(43, 20, 4, 4, [0, 100, 90])
  rect(90, 20, 6, 6, [240, 100, 165])
  return { data, w: W, h: H }
}
test('tờ có đồ đỏ thẫm: giữ đồ đỏ, vẫn xóa khe hồng', () => {
  const alpha = (color, red) => {
    const img = sheet()
    for (let y = 20; y < 26; y++) for (let x = 90; x < 96; x++) img.data.set([...color, 255], (y * W + x) * 4)
    cutout(img, red)
    return img.data[(22 * W + 92) * 4 + 3]
  }
  assert.equal(alpha([190, 25, 70], false), 0)
  assert.equal(alpha([190, 25, 70], true), 255)
  assert.equal(alpha([250, 120, 240], true), 0)
})
test('tách nền hồng, giữ thứ tự đọc, gộp mảnh rời', () => {
  const img = sheet()
  cutout(img)
  const alpha = (x, y) => img.data[(y * W + x) * 4 + 3]
  assert.equal(alpha(0, 0), 0)
  assert.equal(alpha(22, 24), 0, 'lỗ hổng kín phải trong suốt')
  assert.equal(alpha(92, 22), 0, 'khe hở hồng nhạt phải trong suốt')
  const e = (30 * W + 9) * 4
  assert.ok(Math.min(img.data[e], img.data[e + 2]) - img.data[e + 1] < 12, 'viền hết ánh hồng')
  const figs = figures(img, 5)
  assert.deepEqual(figs.map(f => f.data[(30 * f.w + f.w - 8) * 4]), [0, 40, 80, 120, 160])
  assert.equal(figs[0].w, 38)
  // Lưới 3x2: ô giữa hàng dưới gồm mảnh rời riêng, ô phải hàng dưới trống.
  const parts = [[10, 5], [80, 5], [150, 5], [10, 70], [75, 70], [100, 90]]
  const data = Buffer.alloc(W * H * 4)
  for (const [l, t] of parts) for (let y = t; y < t + 20; y++) for (let x = l; x < l + 20; x++) data[(y * W + x) * 4 + 3] = 255
  assert.throws(() => cells({ data, w: W, h: H }, 3, 2), /ô 6 trống/)
  for (let y = 70; y < 90; y++) for (let x = 150; x < 170; x++) data[(y * W + x) * 4 + 3] = 255
  assert.deepEqual(cells({ data, w: W, h: H }, 3, 2).map(c => [c.w, c.h]), [[20, 20], [20, 20], [20, 20], [20, 20], [45, 40], [20, 20]])
  assert.throws(() => figures(img, 4), /cần 4 hình nhưng tìm được 5/)
})
