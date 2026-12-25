import Phaser from 'phaser'
import { BUILDING_ORIGIN, SITES, WORLD, artifactSvg, battlefieldSvg, buildingSvg, buildingTier, dataUri, discipleSvg, monsterSvg, sectSvg } from './art.ts'
import { BUILDINGS, isJob, workers } from './game.ts'
import type { BattleResult, BuildingId, Disciple, Enemy, State, Trait } from './game.ts'

const FONT = '"Charm", serif'
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

async function ensure(scene: Phaser.Scene, key: string, svg: () => string): Promise<string> {
  if (!scene.textures.exists(key)) {
    const img = new Image()
    img.src = dataUri(svg())
    await img.decode()
    if (!scene.textures.exists(key)) scene.textures.addImage(key, img)
  }
  return key
}
const discipleKey = (d: Disciple) => `d-${d.look.female}-${d.look.hair}-${d.look.hairColor}-${d.look.accessory}-${d.role}-${d.element}`

const QUIPS: Record<Trait, string[]> = {
  cuongviec: ['Còn việc gì nữa không?', 'Nghỉ trưa là gì?'],
  luoi: ['Mai làm cũng được mà...', 'Ta đang thiền. Thật đấy.'],
  nhatgan: ['Ai đứng sau ta thế?!', 'Hôm nay ở nhà nhé?'],
  bocdong: ['Đánh một trận không?', 'Để đó, ta lo!'],
  cantrong: ['Kiểm tra lại lần nữa đã.', 'Bùa hộ thân, đủ mười hai lá.'],
  hieuhoc: ['Câu này nghĩa là...', 'Ta ngộ ra rồi!'],
  thaman: ['Bếp hôm nay có gì?', 'Thơm quá, đan hay gà?'],
}

interface Actor { d: Disciple; img: Phaser.GameObjects.Image; x: number; y: number; tx: number; ty: number; wait: number; job: string; phase: number }

export class SectScene extends Phaser.Scene {
  private actors = new Map<number, Actor>()
  private buildings = new Map<BuildingId, { img: Phaser.GameObjects.Image; label: Phaser.GameObjects.Text; key: string }>()
  private bubble?: { actor: Actor; text: Phaser.GameObjects.Text; left: number }
  private nextQuip = 4
  private ready = false
  private pending?: State
  onPick: (route: string) => void = () => {}

  constructor() { super('sect') }

  async create() {
    const cam = this.cameras.main
    cam.setBackgroundColor('#dcd2bd').setBounds(0, 0, WORLD.w, WORLD.h)
    this.fit()
    cam.centerOn(900, 600)
    this.scale.on('resize', this.fit, this)
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!p.isDown) return
      cam.scrollX -= (p.x - p.prevPosition.x) / cam.zoom
      cam.scrollY -= (p.y - p.prevPosition.y) / cam.zoom
    })
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => cam.setZoom(Phaser.Math.Clamp(cam.zoom * (dy > 0 ? 0.9 : 1.1), this.minZoom(), 1.8)))
    await Promise.all([ensure(this, 'sect-bg', sectSvg), document.fonts.load(`700 20px ${FONT}`, 'Đại Điện')])
    this.add.image(0, 0, 'sect-bg').setOrigin(0).setDepth(-1)
    this.ready = true
    if (this.pending) this.sync(this.pending)
  }

  private minZoom = () => Math.max(this.scale.width / WORLD.w, this.scale.height / WORLD.h)
  private fit() { this.cameras.main?.setZoom(Math.max(this.minZoom(), Math.min(1.3, this.scale.height / 820))) }

  private clickable(img: Phaser.GameObjects.Image, area: Phaser.Geom.Rectangle, route: string) {
    img.setInteractive(area, Phaser.Geom.Rectangle.Contains)
    img.input!.cursor = 'pointer'
    img.on('pointerup', (p: Phaser.Input.Pointer) => { if (p.getDistance() < 10) this.onPick(route) })
  }

  /** Đưa bản đồ về khớp với trạng thái: cấp công trình, đệ tử đến và đi, việc được giao. */
  sync(s: State) {
    this.pending = s
    if (!this.ready) return
    for (const id of Object.keys(SITES) as BuildingId[]) void this.syncBuilding(id, s.buildings[id])
    for (const [id, a] of this.actors) {
      if (s.disciples.includes(a.d)) continue
      if (this.bubble?.actor === a) this.hush()
      a.img.destroy()
      this.actors.delete(id)
    }
    for (const d of s.disciples) {
      const a = this.actors.get(d.id)
      if (!a) { void this.addActor(d, s); continue }
      const spot = this.spot(d, s)
      if (spot && (a.tx !== spot.x || a.ty !== spot.y)) Object.assign(a, { tx: spot.x, ty: spot.y })
      if (!d.job && a.job) a.wait = 0
      a.job = d.job ?? ''
    }
  }

  private async syncBuilding(id: BuildingId, level: number) {
    const key = `b-${id}-${buildingTier(level)}`, caption = `${BUILDINGS[id].name} · ${level}`
    const old = this.buildings.get(id)
    if (old) {
      old.label.setText(caption)
      if (old.key === key) return
      old.key = key
      await ensure(this, key, () => buildingSvg(id, buildingTier(level)))
      old.img.setTexture(key)
      return
    }
    const { x, y } = SITES[id]
    const label = this.add.text(x, y + (isJob(id) ? 134 : 78), caption, { fontFamily: FONT, fontSize: '21px', fontStyle: 'bold', color: '#fff6e0', backgroundColor: '#1e1b1acc', padding: { x: 14, y: 3 } }).setOrigin(0.5).setDepth(5000).setResolution(2)
    const img = this.add.image(x, y, '__DEFAULT').setVisible(false)
    this.buildings.set(id, { img, label, key })
    await ensure(this, key, () => buildingSvg(id, buildingTier(level)))
    img.setTexture(key).setOrigin(0.5, BUILDING_ORIGIN).setScale(id === 'hall' ? 0.6 : 0.5).setDepth(id === 'field' ? 0 : y + 20).setVisible(true)
    this.clickable(img, new Phaser.Geom.Rectangle(160, 160, 520, 430), id === 'recruit' ? 'recruit' : `building:${id}`)
  }

  private spot(d: Disciple, s: State) {
    if (!d.job || !isJob(d.job)) return null
    const i = workers(s, d.job).indexOf(d), site = SITES[d.job]
    const [dx, dy] = d.job === 'field' ? [[-90, 0], [0, 48], [90, 0], [0, -40], [150, 40]][i] : [[-70, 96], [70, 104], [0, 112], [-130, 84], [130, 84]][i]
    return { x: site.x + dx, y: site.y + dy }
  }
  private stroll = () => ({ x: Phaser.Math.Between(760, 1060), y: Phaser.Math.Between(615, 900) })

  private async addActor(d: Disciple, s: State) {
    const at = this.spot(d, s) ?? this.stroll()
    const img = this.add.image(at.x, at.y, '__DEFAULT').setVisible(false)
    const a: Actor = { d, img, x: at.x, y: at.y, tx: at.x, ty: at.y, wait: Math.random() * 3, job: d.job ?? '', phase: Math.random() * 6 }
    this.actors.set(d.id, a)
    const key = await ensure(this, discipleKey(d), () => discipleSvg(d))
    if (!this.actors.has(d.id)) return
    img.setTexture(key).setOrigin(0.5, 0.94).setScale(0.27).setVisible(true)
    this.clickable(img, new Phaser.Geom.Rectangle(30, 0, 200, 320), `disciple:${d.id}`)
  }

  private hush() { this.bubble?.text.destroy(); this.bubble = undefined }

  update(time: number, delta: number) {
    const dt = Math.min(delta, 100) / 1000, t = time / 1000
    for (const a of this.actors.values()) {
      const dx = a.tx - a.x, dy = a.ty - a.y, dist = Math.hypot(dx, dy)
      let hop = 0, lean = 0
      if (dist > 2) {
        const step = Math.min(dist, (a.job ? 110 : 55) * dt)
        a.x += (dx / dist) * step
        a.y += (dy / dist) * step
        a.img.setFlipX(dx < 0)
        hop = Math.abs(Math.sin(t * 9 + a.phase)) * 5
        lean = Math.sin(t * 9 + a.phase) * 3
      } else if (a.job) {
        lean = Math.sin(t * 5 + a.phase) * 6
      } else if ((a.wait -= dt) < 0) {
        const p = this.stroll()
        Object.assign(a, { tx: p.x, ty: p.y, wait: 2 + Math.random() * 6 })
      }
      a.img.setPosition(a.x, a.y - (calm ? 0 : hop)).setAngle(calm ? 0 : lean).setDepth(a.y)
    }
    if (this.bubble) {
      const { actor, text } = this.bubble
      text.setPosition(actor.x, actor.y - 88)
      if ((this.bubble.left -= dt) < 0) this.hush()
    } else if ((this.nextQuip -= dt) < 0 && this.actors.size) {
      this.nextQuip = 3 + Math.random() * 5
      const actor = Phaser.Utils.Array.GetRandom([...this.actors.values()])
      const text = this.add.text(0, 0, Phaser.Utils.Array.GetRandom(QUIPS[actor.d.trait]), { fontFamily: '"Be Vietnam Pro"', fontSize: '15px', color: '#1e1b1a', backgroundColor: '#fffdf6', padding: { x: 10, y: 6 } }).setOrigin(0.5, 1).setDepth(6000).setResolution(2)
      this.bubble = { actor, text, left: 3.5 }
    }
  }
}

export interface BattleData { team: (Disciple | null)[]; maxHp: (number | null)[]; enemies: Enemy[]; result: BattleResult; onRound: (n: number) => void; onDone: () => void }
interface Unit { img: Phaser.GameObjects.Image; bar: Phaser.GameObjects.Rectangle; frame: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text; relic?: Phaser.GameObjects.Image; x: number; y: number; max: number; tall: number }
const PLACES = [[610, 590], [540, 760], [430, 540], [340, 670], [250, 800]]

export class BattleScene extends Phaser.Scene {
  private info!: BattleData
  private units = new Map<number, Unit>()
  private finished = false
  private portrait = false
  private speed = 1
  private bg?: Phaser.GameObjects.Image

  constructor() { super('battle') }
  init(data: BattleData) { this.info = data; this.units.clear(); this.finished = false; this.bg = undefined }

  async create() {
    // Phaser đặt lại timeScale mỗi lần mở màn.
    this.tweens.timeScale = this.speed
    this.portrait = this.scale.height > this.scale.width
    this.cameras.main.setBackgroundColor('#b9cfae')
    this.scale.on('resize', this.fit, this)
    this.events.once('shutdown', () => this.scale.off('resize', this.fit, this))
    const { team, enemies, maxHp } = this.info
    await Promise.all([
      ensure(this, 'battle-bg', battlefieldSvg),
      ...team.map(d => d && ensure(this, discipleKey(d), () => discipleSvg(d))),
      ...team.map(d => d?.artifact && ensure(this, `a-${d.artifact.kind}`, () => artifactSvg(d.artifact!.kind))),
      ...enemies.map(e => ensure(this, this.enemyKey(e), () => monsterSvg(e))),
    ])
    if (this.finished) return
    this.bg = this.add.image(800, 450, 'battle-bg').setDepth(-1)
    this.fit()
    team.forEach((d, i) => d && this.addUnit(i, discipleKey(d), 0.56, maxHp[i]!, d.name, d.artifact && `a-${d.artifact.kind}`))
    enemies.forEach((e, i) => this.addUnit(5 + i, this.enemyKey(e), e.boss ? 0.85 : 0.52, e.hp, e.name))
    void this.replay()
  }
  private enemyKey = (e: Enemy) => `m-${e.kind}-${e.element}-${e.boss}`

  private fit() {
    const { width, height } = this.scale, cam = this.cameras.main
    if (!cam || !this.bg) return
    const zoom = this.portrait ? Math.min(width / 920, height / 1000) : Math.min(width / 1300, height / 820)
    cam.setZoom(zoom).centerOn(800, 500)
    this.bg.setPosition(800, 500 - 30).setScale(Math.max(1, width / zoom / 1600, height / zoom / 840))
  }

  private addUnit(pos: number, key: string, scale: number, max: number, name: string, relicKey?: string | null) {
    // Màn dọc: dồn hai phe lại gần và giãn theo chiều cao để nhân vật đủ lớn.
    const [wide, low] = PLACES[pos % 5], px = this.portrait ? 800 - (800 - wide) * 0.7 : wide
    const x = pos < 5 ? px : 1600 - px, y = this.portrait ? 440 + (low - 540) * 1.7 : low
    const img = this.add.image(x, y, key).setOrigin(0.5, 0.94).setScale(scale).setDepth(y)
    const tall = img.displayHeight
    const top = y - tall - 6
    const label = this.add.text(x, top - 8, name, { fontFamily: '"Be Vietnam Pro"', fontSize: '15px', fontStyle: 'bold', color: '#1e1b1a', stroke: '#f7f1df', strokeThickness: 4 }).setOrigin(0.5, 1).setDepth(2000).setResolution(2)
    const frame = this.add.rectangle(x, top, 104, 11, 0x1e1b1a).setDepth(2000)
    const bar = this.add.rectangle(x - 50, top, 100, 7, pos < 5 ? 0x6fa84f : 0xc9543b).setOrigin(0, 0.5).setDepth(2001)
    const relic = relicKey ? this.add.image(x - 58, y - tall * 0.55, relicKey).setScale(0.5).setDepth(y + 1) : undefined
    if (relic && !calm) this.tweens.add({ targets: relic, y: relic.y - 14, angle: 12, duration: 900 + pos * 70, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    this.units.set(pos, { img, bar, frame, label, relic, x, y, max, tall })
    if (!calm) this.tweens.add({ targets: img, scaleY: scale * 1.025, duration: 700 + pos * 40, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
  }

  private tween = (cfg: Phaser.Types.Tweens.TweenBuilderConfig) => new Promise<void>(done => { this.tweens.add({ ...cfg, onComplete: () => done() }) })
  setSpeed(x: number) { this.speed = x; this.tweens.timeScale = x }

  private float(u: Unit, text: string, color: string, size: number) {
    const t = this.add.text(u.x + Phaser.Math.Between(-22, 22), u.y - u.tall * 0.7, text, { fontFamily: FONT, fontSize: `${size}px`, fontStyle: 'bold', color, stroke: '#1e1b1a', strokeThickness: 6 }).setOrigin(0.5).setDepth(3000).setResolution(2)
    this.tweens.add({ targets: t, y: t.y - 60, alpha: { from: 1, to: 0 }, duration: 900, ease: 'Quad.easeIn', onComplete: () => t.destroy() })
  }
  private slash(u: Unit, big: boolean) {
    const g = this.add.graphics({ x: u.x, y: u.y - u.tall * 0.45 }).setDepth(2500)
    const r = big ? 95 : 62
    g.fillStyle(0x1e1b1a, 0.9).fillTriangle(-r, r * 0.55, r, -r * 0.6, -r * 0.1, r * 0.16)
    g.fillStyle(0xfff3c4, 1).fillTriangle(-r * 0.7, r * 0.36, r * 0.8, -r * 0.48, 0, r * 0.05)
    this.tweens.add({ targets: g, alpha: 0, scale: 1.3, duration: 320, onComplete: () => g.destroy() })
  }
  private ring(u: Unit, color: number) {
    const c = this.add.ellipse(u.x, u.y - 6, 60, 24).setStrokeStyle(5, color).setDepth(u.y - 1)
    this.tweens.add({ targets: c, scale: 2.4, alpha: 0, duration: 600, onComplete: () => c.destroy() })
  }

  private async replay() {
    const { events, win } = this.info.result
    let round = 0
    await this.tween({ targets: this.cameras.main, alpha: { from: 0, to: 1 }, duration: 350 })
    for (const e of events) {
      if (this.finished) return
      if (e.round !== round) this.info.onRound((round = e.round))
      const src = this.units.get(e.source)!, foe = e.kind === 'attack' || e.kind === 'skill'
      const dir = e.source < 5 ? 1 : -1
      if (e.kind === 'stun') {
        this.float(src, 'Choáng!', '#cfe6ff', 30)
        await this.tween({ targets: src.img, x: src.x + 7, duration: 55, yoyo: true, repeat: 3 })
        continue
      }
      if (e.kind !== 'attack') this.float(src, e.kind === 'guard' ? 'Hộ thể!' : e.kind === 'heal' ? 'Hồi xuân!' : 'Tuyệt kỹ!', '#ffe08a', 28)
      src.img.setDepth(1500)
      if (foe) await this.tween({ targets: src.img, x: src.x + dir * (e.hits.filter(h => h.type === 'damage').length === 1 ? 150 : 60), duration: 140, ease: 'Quad.easeIn' })
      else await this.tween({ targets: src.img, y: src.y - 22, duration: 110, yoyo: true })
      for (const h of e.hits) {
        const u = this.units.get(h.target)!
        u.bar.width = 100 * (h.hp / u.max)
        if (h.type === 'reflect') this.float(u, `Phản ${h.amount}`, '#d9b8ff', 28)
        else if (h.type === 'damage') {
          this.slash(u, e.kind === 'skill')
          this.float(u, `${h.adv > 0 ? 'Khắc! ' : ''}${h.amount}`, h.adv > 0 ? '#ff9a4d' : h.adv < 0 ? '#c9c4ba' : '#ffffff', h.adv > 0 ? 36 : 30)
          this.tweens.add({ targets: u.img, x: u.x + dir * 14, duration: 60, yoyo: true, repeat: 1 })
        } else {
          this.ring(u, e.kind === 'guard' ? 0xe0b04a : 0x7cc78a)
          if (h.amount) this.float(u, `+${h.amount}`, '#b8f09a', 30)
        }
        if (h.hp <= 0) {
          this.tweens.killTweensOf(u.img)
          this.tweens.add({ targets: u.img, alpha: 0, angle: dir * 40, duration: 450 })
          u.bar.setVisible(false)
          u.frame.setVisible(false)
          u.label.setVisible(false)
          u.relic?.setVisible(false)
        }
      }
      if (e.kind === 'skill' && !calm) this.cameras.main.shake(140, 0.005)
      if (foe) await this.tween({ targets: src.img, x: src.x, duration: 150, ease: 'Quad.easeOut' })
      src.img.setDepth(src.y)
      await this.tween({ targets: src.img, x: src.x, duration: 70 })
    }
    for (const [pos, u] of this.units) if (pos < 5 === win && u.img.alpha === 1) this.tweens.add({ targets: u.img, y: u.y - 26, duration: 200, yoyo: true, repeat: 2 })
    await this.tween({ targets: this.cameras.main, alpha: 1, duration: 1000 })
    this.finish()
  }
  finish() {
    if (this.finished) return
    this.finished = true
    this.info.onDone()
  }
}
