// Chơi khi mất mạng: tệp có mã băm trong tên thì lấy từ kho trước, còn lại hỏi mạng trước.
// Kho do src/offline.ts dọn và nạp sẵn, tên kho hai bên phải giống nhau.
const CACHE = 'vo-uu-tong'
// Máy chủ hay gắn Vary: Origin, không bỏ qua thì tệp cất lúc nạp sẵn không khớp với lúc trang xin lại
const stored = request => caches.match(request, { ignoreVary: true })
const keep = async (request, response) => {
  if (response.status === 200) {
    const copy = response.clone()
    await caches.open(CACHE).then(c => c.put(request, copy)).catch(() => {}) // hết chỗ chứa thì vẫn chơi bình thường
  }
  return response
}
addEventListener('install', () => skipWaiting())
addEventListener('activate', e => e.waitUntil(clients.claim()))
addEventListener('fetch', e => {
  const { request } = e, url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  const online = () => fetch(request).then(r => keep(request, r))
  e.respondWith(url.pathname.startsWith('/assets/')
    ? stored(request).then(hit => hit ?? online())
    : online().catch(async error => (await stored(request.mode === 'navigate' ? '/' : request)) ?? Promise.reject(error)))
})
