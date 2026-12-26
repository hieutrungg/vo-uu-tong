// Bảng ra lệnh trong trận: chọn chiêu, rồi chọn mục tiêu bằng nút hoặc chạm thẳng vào người trên sân.
import { MOVES } from './game.ts'
import type { Ask, Command, Disciple, MoveId } from './game.ts'
import { artUrl, discipleName } from './art.ts'

/** Đánh số các mục tiêu trên sân và báo lại ô được chạm. */
export type Mark = (targets: number[], pick: (pos: number) => void) => void

/** Hỏi tới khi người chơi ra lệnh. nameOf lấy tên người đứng ở một ô. */
export function askCommand(box: HTMLElement, ask: Ask, d: Disciple, nameOf: (pos: number) => string, mark: Mark): Promise<Command> {
  const info = MOVES[d.role], usable = (id: MoveId) => { const m = ask.moves.find(x => x.id === id)!; return !m.wait && m.targets?.length !== 0 }
  let chosen: MoveId = usable('tuyet') ? 'tuyet' : usable('thuong') ? 'thuong' : 'phu'
  return new Promise(resolve => {
    const give = (target?: number) => { box.hidden = true; mark([], () => {}); resolve({ move: chosen, target }) }
    const draw = () => {
      const targets = ask.moves.find(m => m.id === chosen)!.targets
      box.innerHTML = `<p class="actor"><img src="${artUrl(`${discipleName(d)}-face`)}" alt=""><span>Lượt của <b>${d.name}</b></span></p>
        <div class="moves" role="group" aria-label="Chiêu">${ask.moves.map(m => `<button type="button" class="btn ${m.id === chosen ? 'on' : ''}" data-move="${m.id}" aria-pressed="${m.id === chosen}" ${usable(m.id) ? '' : 'disabled'}><img src="${artUrl(m.id === 'thu' ? 'move-thu' : `move-${d.role}-${m.id}`)}" alt="">${info[m.id].name}${m.wait ? `<small>còn ${m.wait} lượt</small>` : m.id === 'tuyet' ? '<small>tuyệt kỹ</small>' : ''}</button>`).join('')}</div>
        <p class="hint" role="status">${info[chosen].desc}</p>
        <div class="aims" role="group" aria-label="Mục tiêu">${targets ? targets.map((pos, i) => {
          const u = ask.units.find(x => x.pos === pos)!, state = [u.charging && 'vận chiêu', u.stunned && 'choáng', u.poison && 'trúng độc'].filter(Boolean).join(', ')
          return `<button type="button" class="btn main" data-aim="${pos}"><b>${i + 1}</b> ${nameOf(pos)}<small>${Math.max(1, Math.round(u.hp * 100))}% máu${state ? `, ${state}` : ''}</small></button>`
        }).join('') : '<button type="button" class="btn main" data-aim="">Thi triển</button>'}</div>`
      mark(targets ?? [], give)
    }
    box.onclick = e => {
      const at = (e.target as HTMLElement).closest<HTMLElement>('button')
      if (at?.dataset.move) {
        chosen = at.dataset.move as MoveId
        draw()
        box.querySelector<HTMLElement>(`[data-move="${chosen}"]`)!.focus()
      } else if (at?.dataset.aim !== undefined) give(at.dataset.aim === '' ? undefined : +at.dataset.aim)
    }
    draw()
    box.hidden = false
    // Người dùng bàn phím ra lệnh liền mạch, không phải dò lại từ đầu.
    box.querySelector<HTMLElement>(`[data-move="${chosen}"]`)!.focus({ preventScroll: true })
  })
}
