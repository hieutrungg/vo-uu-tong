import { dataUri, frameSvg } from './art.ts'
import type { Drawn } from './art.ts'
import { storyCast } from './game.ts'
import type { State } from './game.ts'
import { CHAPTERS, EXTRAS } from './story.ts'
import type { Line } from './story.ts'

const box = document.querySelector<HTMLDialogElement>('#comic')!

/** Chiếu một chương; xong khi người xem đọc hết, bỏ qua hoặc bấm Esc. */
export function playComic(chapter: number, s: State): Promise<void> {
  const { title, frames } = CHAPTERS[chapter], [a, b] = storyCast(s)
  // Tông môn chỉ còn một người thì bác bếp đóng thế.
  const names = { a: a.name, b: b?.name ?? 'Bác bếp' }
  const draw = ({ who, mood = 'calm' }: Line): Drawn => {
    const d = who === 'a' ? a : who === 'b' ? b : undefined
    const base: Drawn = d ? { look: d.look, role: d.role, element: d.element, mood } : EXTRAS[who === 'a' || who === 'b' ? 'bep' : who]
    return 'kind' in base ? base : { ...base, mood }
  }
  const fill = (text: string) => text.replace('{a}', names.a).replace('{b}', names.b)
  let shown = 0

  box.innerHTML = `<header><h2 id="comic-title">${title}</h2><button type="button" class="btn" data-skip>Bỏ qua</button></header>
    <div class="page" aria-live="polite">${frames.map((f, i) => `<section class="frame f${i}" hidden><div class="art"><img src="${dataUri(frameSvg(f.place, f.cast.map(draw), !!f.close))}" alt="">
      ${f.cast.map((l, k) => l.text ? `<p class="bubble ${f.close ? 'loud' : ''} n${f.cast.length} k${k}">${fill(l.text)}</p>` : '').join('')}
      ${f.note ? `<p class="note">${f.note}</p>` : ''}</div></section>`).join('')}</div>
    <footer><button type="button" class="btn main" data-next></button></footer>`
  const next = box.querySelector<HTMLButtonElement>('[data-next]')!, panels = box.querySelectorAll<HTMLElement>('.frame')
  return new Promise(resolve => {
    // Không chờ riêng sự kiện close: trình duyệt hoãn nó khi trang đang bị che.
    const end = () => { box.close(); resolve() }
    const advance = () => {
      if (shown === panels.length) { end(); return }
      panels[shown].hidden = false
      panels[shown].scrollIntoView({ block: 'center' })
      shown++
      next.textContent = shown === panels.length ? 'Xong' : 'Tiếp'
    }
    box.onclick = e => ((e.target as HTMLElement).closest('[data-skip]') ? end() : advance())
    box.onclose = () => resolve()
    box.showModal()
    advance()
    next.focus()
  })
}
