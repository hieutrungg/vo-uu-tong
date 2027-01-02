// Nạp sẵn tranh và mã vào kho của trình duyệt để chơi khi mất mạng; public/sw.js lấy ra dùng.
import { ALL_ART } from './art.ts'

const CACHE = 'vo-uu-tong'
/** Chỉ bản đã build mới có kho; chạy thử thì tệp đổi liên tục, cất vào chỉ thêm rối. */
const canStore = import.meta.env.PROD && 'serviceWorker' in navigator && 'caches' in globalThis
/** ready: kho đã mở được; trình duyệt chặn thì giao diện không mời tải. */
export const stored = { ready: false, have: 0, total: ALL_ART.length, busy: false }

const path = (url: string) => new URL(url, location.href).pathname
/** Những tệp trang này đã tải trước khi kho kịp mở. */
const loaded = () => ['/', '/manifest.webmanifest', ...performance.getEntriesByType('resource').map(r => r.name).filter(n => n.startsWith(`${location.origin}/assets/`)).map(path)]

export async function initOffline() {
  if (!canStore) return
  await navigator.serviceWorker.register('/sw.js')
  const cache = await caches.open(CACHE), art = new Set(ALL_ART.map(path)), have = new Set((await cache.keys()).map(r => path(r.url)))
  // Bản game mới đổi tên tranh cũ thì bỏ tranh cũ đi, kẻo kho phình mãi
  for (const p of have) if (p.endsWith('.webp') && !art.has(p)) await cache.delete(p)
  await cache.addAll([...new Set(loaded())].filter(p => !p.startsWith('/assets/') || !have.has(p)))
  await count()
  stored.ready = true
}
async function count() {
  const cache = await caches.open(CACHE), have = new Set((await cache.keys()).map(r => path(r.url)))
  stored.have = ALL_ART.filter(u => have.has(path(u))).length
}
/** Tải hết tranh còn thiếu, sáu tệp một lượt. Đứt mạng giữa chừng thì phần đã tải vẫn còn. */
export async function storeAll() {
  if (stored.busy) return
  stored.busy = true
  try {
    // Xin trình duyệt đừng tự xóa kho và bản lưu khi máy đầy
    await navigator.storage?.persist?.()
    const cache = await caches.open(CACHE), have = new Set((await cache.keys()).map(r => path(r.url))), left = ALL_ART.filter(u => !have.has(path(u)))
    await Promise.all(Array.from({ length: 6 }, async () => { for (let u = left.pop(); u; u = left.pop()) { await cache.add(u); stored.have++ } }))
  } finally {
    stored.busy = false
    await count()
  }
}
