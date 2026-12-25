import '@fontsource/charm/vietnamese-700.css'
import '@fontsource/charm/latin-700.css'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/700.css'
import './style.css'
import Phaser from 'phaser'
import { playComic } from './comic.ts'
import { ENDING, STAGES, combatStats, fightNext, find, newGame, parseSave, stageEnemies, tick } from './game.ts'
import type { State } from './game.ts'
import { BattleScene, SectScene } from './scenes.ts'
import { createUi } from './ui.ts'

const KEY = 'vo-uu-tong'
const raw = localStorage.getItem(KEY)
const loaded = raw ? parseSave(raw) : null
// Bản lưu không đọc được thì cất riêng, không ghi đè mất.
if (raw && !loaded) localStorage.setItem(`${KEY}-hong`, raw)
let state: State = loaded ?? newGame(Date.now())
const save = () => localStorage.setItem(KEY, JSON.stringify(state))

const sect = new SectScene(), arena = new BattleScene()
const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'world', backgroundColor: '#dcd2bd',
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  scene: [sect, arena], audio: { noAudio: true }, banner: false,
})

const hud = document.querySelector<HTMLElement>('#hud')!, battleHud = document.querySelector<HTMLElement>('#battle-hud')!
const roundLabel = document.querySelector<HTMLElement>('#round')!, speedButton = document.querySelector<HTMLButtonElement>('#speed')!
let speed = 1
speedButton.onclick = () => { speed = (speed % 3) + 1; arena.setSpeed(speed); speedButton.textContent = `Tốc độ x${speed}` }
document.querySelector<HTMLButtonElement>('#skip')!.onclick = () => arena.finish()

async function story(chapter: number) {
  await playComic(chapter, state)
  if (!state.seen.includes(chapter)) state.seen.push(chapter)
  save()
}

const ui = createUi({
  state: () => state,
  changed() { save(); sect.sync(state) },
  reset() { state = newGame(Date.now()); save(); sect.sync(state); void story(0) },
  story: chapter => void story(chapter),
  fight() {
    const chapter = state.stage + 1
    if (chapter <= STAGES.length && !state.seen.includes(chapter) && state.team.some(id => find(state, id))) {
      ui.close()
      void story(chapter).then(startBattle)
      return null
    }
    return startBattle()
  },
})

function startBattle() {
  const team = state.team.map(id => find(state, id) ?? null)
  const maxHp = team.map(d => d && combatStats(d).hp)
  const { error, result, index } = fightNext(state)
  if (error || !result) return error
  save()
  ui.close()
  hud.hidden = true
  battleHud.hidden = false
  roundLabel.textContent = 'Hiệp 1/20'
  game.scene.sleep('sect')
  game.scene.start('battle', {
    team, maxHp, enemies: stageEnemies(index), result,
    onRound: (n: number) => { roundLabel.textContent = `Hiệp ${n}/20` },
    onDone() {
      game.scene.stop('battle')
      game.scene.wake('sect')
      hud.hidden = false
      battleHud.hidden = true
      const showResult = () => ui.open(`result:${result.win ? 'win' : 'lose'}:${index}`)
      if (state.stage >= STAGES.length && !state.seen.includes(ENDING)) void story(ENDING).then(showResult)
      else showResult()
    },
  })
  return null
}

sect.onPick = route => ui.open(route)
const away = tick(state, Date.now())
sect.sync(state)
ui.render()
if (!state.seen.includes(0)) void story(0)
else if (away.seconds > 120) ui.showOffline(away)

setInterval(() => { tick(state, Date.now()); ui.render() }, 1000)
setInterval(save, 5000)
addEventListener('pagehide', save)
document.addEventListener('visibilitychange', () => { if (document.hidden) save() })
