import { muteLabel, overlay, play } from './audio.ts'
import { SPEED_LINES, artUrl, discipleName, monsterName } from './art.ts'
import { STAGES, chapterOf, storyCast } from './game.ts'
import type { Disciple, State } from './game.ts'
import { CHAPTERS, EXTRAS } from './story.ts'
import type { Frame } from './story.ts'

const box = document.querySelector<HTMLDialogElement>('#comic')!

/** lead: người đóng vai {a}, nếu chương cần đúng một người. Chiếu một chương; xong khi người xem đọc hết, bỏ qua hoặc bấm Esc. */
export function playComic(chapter: number, s: State, lead?: Disciple): Promise<void> {
  const { title, frames } = CHAPTERS[chapter], cast = storyCast(s), a = lead ?? cast[0], b = cast.find(d => d !== a)
  // Tông môn chỉ còn một người thì bác bếp đóng thế.
  const names = { a: a.name, b: b?.name ?? 'Bác bếp' }
  // Tranh gốc: người quay phải, yêu ma quay trái. Lật để người đứng hai mép nhìn nhau.
  const actor = ({ cast, close }: Frame, i: number) => {
    const { who, mood = 'calm' } = cast[i], n = cast.length
    const d = who === 'a' ? a : who === 'b' ? b : undefined, role = who === 'a' || who === 'b' ? 'bep' : who
    const guest = role === 'guest-chinh' || role === 'guest-ma' || role === 'guest-ba' || role === 'spirit-long', extra = guest ? undefined : EXTRAS[role], foe = !d && extra && 'kind' in extra ? extra : undefined
    const src = artUrl(guest ? role : foe ? monsterName(foe) : `${d ? discipleName(d) : `char-${role}`}-${mood}`)
    const flip = n > 1 && (foe ? i === 0 : i === n - 1)
    // Theo phần trăm khung; chân nằm ở 94% chiều cao ảnh, khung cận cảnh cho chân ra ngoài.
    const tall = (foe ? 67 : role === 'spirit-long' ? 44 : 64) * (close ? 1.45 : n > 2 ? 0.83 : foe?.boss ? 1.12 : 1)
    const left = [[50], [26, 74], [18, 50, 82]][n - 1][i], bottom = (close ? -17 : 3) - tall * 0.06
    return `<img class="actor${flip ? ' flip' : ''}" style="left:${left}%;height:${tall}%;bottom:${bottom}%" src="${src}" alt="">`
  }
  const fill = (text: string) => text.replace('{a}', names.a).replace('{b}', names.b)
  let shown = 0

  box.innerHTML = `<header><h2 id="comic-title">${title}</h2><span class="row"><button type="button" class="btn" data-mute>${muteLabel()}</button><button type="button" class="btn" data-skip>Bỏ qua</button></span></header>
    <div class="page" aria-live="polite">${frames.map((f, i) => `<section class="frame f${i}" hidden><div class="art"><img src="${artUrl(`bg-${f.place}`)}" alt="">${f.close ? `<img class="speed" src="${SPEED_LINES}" alt="">` : ''}${f.cast.map((_, k) => actor(f, k)).join('')}
      ${f.cast.map((l, k) => l.text ? `<p class="bubble ${f.close ? 'loud' : ''} n${f.cast.length} k${k}">${fill(l.text)}</p>` : '').join('')}
      ${f.note ? `<p class="note">${f.note}</p>` : ''}</div></section>`).join('')}</div>
    <footer><button type="button" class="btn main" data-next></button></footer>`
  const next = box.querySelector<HTMLButtonElement>('[data-next]')!, panels = box.querySelectorAll<HTMLElement>('.frame')
  return new Promise(resolve => {
    // Không chờ riêng sự kiện close: trình duyệt hoãn nó khi trang đang bị che.
    const end = () => { box.close(); overlay(); resolve() }
    const advance = () => {
      if (shown === panels.length) { end(); return }
      panels[shown].hidden = false
      panels[shown].scrollIntoView({ block: 'center' })
      play(frames[shown].close ? 'boom' : 'page')
      shown++
      next.textContent = shown === panels.length ? 'Xong' : 'Tiếp'
    }
    box.onclick = e => {
      const on = (q: string) => (e.target as HTMLElement).closest(q)
      if (on('[data-mute]')) return
      if (on('[data-skip]')) end()
      else advance()
    }
    // Sự kiện close của chương trước có thể tới sau khi chương này đã mở.
    box.onclose = () => { if (!box.open) { overlay(); resolve() } }
    overlay(chapter && !STAGES.some((_, i) => chapterOf(i) === chapter) ? 'finale' : 'story')
    box.showModal()
    advance()
    next.focus()
  })
}
