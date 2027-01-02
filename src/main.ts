import '@fontsource/charm/vietnamese-700.css'
import '@fontsource/charm/latin-700.css'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/700.css'
import './style.css'
import Phaser from 'phaser'
import { initAudio, music, play } from './audio.ts'
import { battlefield, shore, towerField } from './art.ts'
import { askCommand } from './command.ts'
import { playComic } from './comic.ts'
import { ASCENSION, CORE, ENDING, FINALE, LANDS, PART2, PART3, HELL_ENDING, SEA_ENDING, SECRET_REALMS, STAGES, ascend, chapterOf, doorBout, dueEnding, enterDoor, fight, find, newGame, parseSave, seated, siegeBout, siegeTeam, stageBout, tick, meetBout, meetTeam, towerBout, tripTeam } from './game.ts'
import type { BattleResult, BoonId, Bout, Command, Disciple, Enemy, Result, State } from './game.ts'
import { duelBout } from './duel.ts'
import { BattleScene, SectScene } from './scenes.ts'
import type { BattleData } from './scenes.ts'
import { createUi } from './ui.ts'
import { initOffline } from './offline.ts'

const KEY = 'vo-uu-tong'
const raw = localStorage.getItem(KEY)
const loaded = raw ? parseSave(raw) : null
// Bản lưu không đọc được thì cất riêng, không ghi đè mất.
if (raw && !loaded) localStorage.setItem(`${KEY}-hong`, raw)
let state: State = loaded ?? newGame(Date.now())
const save = () => localStorage.setItem(KEY, JSON.stringify(state))

const sect = new SectScene(), arena = new BattleScene()
const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'world', backgroundColor: '#e2eafb',
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  scene: [sect, arena], audio: { noAudio: true }, banner: false, render: { mipmapFilter: 'LINEAR_MIPMAP_LINEAR' },
})

const hud = document.querySelector<HTMLElement>('#hud')!, battleHud = document.querySelector<HTMLElement>('#battle-hud')!
const roundLabel = document.querySelector<HTMLElement>('#round')!, speedButton = document.querySelector<HTMLButtonElement>('#speed')!
let speed = 1
speedButton.onclick = () => { speed = (speed % 3) + 1; arena.setSpeed(speed); speedButton.textContent = `Tốc độ x${speed}` }
document.querySelector<HTMLButtonElement>('#skip')!.onclick = () => arena.finish()
const commandBox = document.querySelector<HTMLElement>('#command')!, manualButton = document.querySelector<HTMLButtonElement>('#manual')!
/** Đang chờ người chơi ra lệnh: gọi để thôi chờ và cho đệ tử tự đánh lượt này. */
let release: (() => void) | null = null
const showManual = () => { manualButton.textContent = state.manual ? 'Tự đánh' : 'Chọn chiêu' }
function stopAsking() { commandBox.hidden = true; arena.mark([], () => {}); release?.(); release = null }
manualButton.onclick = () => { state.manual = !state.manual; save(); showManual(); if (!state.manual) stopAsking() }

async function story(chapter: number, lead?: Disciple) {
  await playComic(chapter, state, lead)
  if (!state.seen.includes(chapter)) state.seen.push(chapter)
  save()
}

const ui = createUi({
  state: () => state,
  changed() { save(); sect.sync(state) },
  overview: () => sect.overview(),
  reset() { state = newGame(Date.now()); save(); sect.sync(state); void story(0) },
  restore(s) { localStorage.setItem(`${KEY}-truoc`, JSON.stringify(state)); state = s; tick(state, Date.now()); save(); sect.sync(state) },
  story: chapter => void story(chapter).then(() => ui.render()),
  ascend(d: Disciple, boon: BoonId) {
    ui.close()
    void story(ASCENSION, d).then(() => { state = ascend(state, d, boon); save(); sect.sync(state); ui.open('path') })
  },
  fight(where) {
    const [kind, a, b] = where.split(':'), stage = kind === 'stage' ? +a : -1, chapter = chapterOf(stage)
    if (stage === state.stage && STAGES[stage] && !state.seen.includes(chapter) && state.team.some(id => find(state, id))) {
      ui.close()
      void story(chapter).then(() => startStage(stage))
      return null
    }
    return kind === 'stage' ? startStage(stage) : kind === 'siege' ? startSiege() : kind === 'tower' ? startTower() : kind === 'meet' ? startMeet() : kind === 'duel' ? startDuel(+a) : startDoor(+a, +b)
  },
})

interface Show<T> { bout: Bout<T>; team: (number | null)[]; rivals?: State; field: string; onDone(settled: T): void }
/** Đánh một trận trên sân. Kết quả chỉ được ghi khi đánh xong, nên đóng trang giữa chừng thì coi như chưa đánh. */
function show<T>({ bout, team, rivals, field, onDone }: Show<T>) {
  const { ours, theirs, land } = bout, enemies = rivals ? [] : theirs as Enemy[], maxHp = (side: Bout<T>['ours']) => side.map(f => f && f.hp)
  const crew = team.map(id => find(state, id) ?? null), guests = rivals && seated(rivals)
  const nameOf = (pos: number) => (pos < 5 ? crew[pos]?.name : guests ? guests[pos - 5]?.name : enemies[pos - 5]?.name) ?? ''
  save()
  ui.close()
  music(`${enemies.some(e => e.boss) ? 'boss' : 'battle'}${shore(field)}`)
  hud.hidden = true
  battleHud.hidden = false
  showManual()
  const onRound = (n: number) => { roundLabel.textContent = `${land ? `${LANDS[land].name} · ` : ''}Hiệp ${n}/20` }
  onRound(1)
  game.scene.sleep('sect')
  game.scene.start('battle', {
    team: crew, maxHp: maxHp(ours), enemies, field, land, onRound, fight: fight(ours, theirs, Math.random, land),
    rivals: guests && { team: guests, maxHp: maxHp(theirs) },
    ask: a => !state.manual ? Promise.resolve(undefined) : new Promise<Command | undefined>(done => {
      release = () => done(undefined)
      arena.makeRoom()
      void askCommand(commandBox, a, crew[a.pos]!, nameOf, (targets, pick) => arena.mark(targets, pick)).then(c => { release = null; done(c) })
    }),
    onDone(result) {
      stopAsking()
      const settled = bout.settle(result)
      save()
      game.scene.stop('battle')
      game.scene.wake('sect')
      hud.hidden = false
      battleHud.hidden = true
      music('sect')
      play(result.win ? 'win' : 'lose')
      onDone(settled)
    },
  } satisfies BattleData)
}

function startStage(stage: number): Result {
  const bout = stageBout(state, Math.random, stage)
  if (typeof bout === 'string') return bout
  show({ bout, team: [...state.team], field: battlefield(stage), async onDone(f) {
    if (state.stage >= CORE && !state.seen.includes(ENDING)) {
      await story(ENDING)
      const due = dueEnding(state)
      if (due !== null) await story(due)
    }
    if (state.stage >= PART2 && !state.seen.includes(FINALE)) await story(FINALE)
    if (state.stage >= PART3 && !state.seen.includes(SEA_ENDING)) await story(SEA_ENDING)
    if (state.stage >= STAGES.length && !state.seen.includes(HELL_ENDING)) await story(HELL_ENDING)
    ui.showFought(`result:${f.result!.win ? 'win' : 'lose'}:${stage}`, f)
  } })
  return null
}
function startTower(): Result {
  const bout = towerBout(state)
  if (typeof bout === 'string') return bout
  show({ bout, team: [...state.team], field: towerField(state.tower), onDone: f => ui.showFought(`climb:${f.result!.win ? 'win' : 'lose'}:${f.index}`, f) })
  return null
}
function startMeet(): Result {
  const bout = meetBout(state)
  if (typeof bout === 'string') return bout
  show({ bout, team: meetTeam(state), field: 'bg-daihoi', onDone: f => ui.showFought(`met:${f.result!.win ? 'win' : 'lose'}:${f.index}`, f) })
  return null
}
function startSiege(): Result {
  const at = state.siege?.at, bout = siegeBout(state)
  if (typeof bout === 'string') return bout
  show({ bout, team: siegeTeam(state), field: 'bg-may', onDone: f => { sect.sync(state); ui.showFought(`held:${f.result!.win ? 'win' : 'lose'}:${at}`, f) } })
  return null
}
function startDuel(index: number): Result {
  const bout = duelBout(state, index)
  if (typeof bout === 'string') return bout
  show({ bout, team: [...state.team], rivals: bout.guest, field: `bg-${bout.land}`, onDone: x => ui.open(`dueled:${x.win ? 'win' : 'lose'}:${index}`) })
  return null
}
function startDoor(realm: number, choice: number): Result {
  const bout = doorBout(state, realm, choice), back = () => ui.open(`return:${realm}`)
  if (bout) {
    show({ bout, team: tripTeam(state, state.trips.find(t => t.realm === realm)!), field: `bg-${SECRET_REALMS[realm].place}`, onDone: back })
    return null
  }
  const { error } = enterDoor(state, realm, choice)
  if (error) return error
  save()
  play('tap')
  back()
  return null
}

initAudio()
// Hết chỗ chứa hoặc bị chặn thì thôi, game vẫn chơi được khi có mạng
void initOffline().catch(e => console.warn('Không mở được kho chơi khi mất mạng', e))
music('sect')
sect.onPick = route => { play('tap'); ui.open(route) }
const away = tick(state, Date.now())
sect.sync(state)
ui.render()
if (!state.seen.includes(0)) void story(0)
else if (away.seconds > 120) ui.showOffline(away)

setInterval(() => {
  // Đang xem trận khác thì yêu ma đợi, kẻo đảo bị phá lúc không ai bấm được gì.
  if (state.siege && game.scene.isActive('battle')) state.siege.left = Math.max(state.siege.left, 15)
  if (tick(state, Date.now()).events.length) sect.sync(state)
  ui.render()
}, 1000)
setInterval(save, 5000)
addEventListener('pagehide', save)
document.addEventListener('visibilitychange', () => { if (document.hidden) save() })
