import Phaser from 'phaser'
import { SOUNDS, near as hearNear, play, warm } from './audio.ts'
import type { Sound } from './audio.ts'
import { BUILDING_ORIGIN, COURT, ELEMENT_COLOR, FALLS, FRONTS, GATE, HOME, HORIZON, ISLES, LANDABLE, PEN, PERCHES, PETS, PROPS, SITES, SIZE, TOOLS, WORLD, artUrl, buildingName, buildingTier, discipleName, foreground, gearArt, ground, haloName, monsterName, mount, poseName, propSpot } from './art.ts'
import type { Isle, Pose } from './art.ts'
import { covers, wander } from './flight.ts'
import type { Spot } from './flight.ts'
import { moveOf } from './strike.ts'
import { BUILDINGS, JOB_NAMES, WARN, canBreak, isAway, isGuard, isJob, isKiep, siegeFoes, targetName, workers, ROLES } from './game.ts'
import type { Ask, BattleResult, BuildingId, Command, Disciple, Element, Enemy, Job, LandId, Role, Siege, State, Target, Trait } from './game.ts'

const FONT = '"Charm", serif'
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

/** Nạp hình, trả về khóa texture. Có height thì thu nhỏ trước, vì Phaser thu ảnh lớn xuống nhiều lần sẽ bị rỗ. Có width thì ép đúng khung đó. */
async function ensure(scene: Phaser.Scene, name: string, height?: number, width?: number): Promise<string> {
  const key = height ? `${name}@${height}` : name
  if (!scene.textures.exists(key)) {
    const img = new Image()
    img.src = artUrl(name)
    await img.decode()
    const small = document.createElement('canvas')
    if (height) {
      const bitmap = await createImageBitmap(img, { resizeHeight: height, resizeWidth: width, resizeQuality: 'high' })
      small.width = bitmap.width
      small.height = bitmap.height
      small.getContext('2d')!.drawImage(bitmap, 0, 0)
    }
    // Không dùng addCanvas: nó đọc ngược cả tranh từ card đồ họa (khoảng 7ms mỗi tranh) và giữ thêm một bản sao trong RAM
    if (!scene.textures.exists(key)) scene.textures.addImage(key, height ? small as unknown as HTMLImageElement : img)
  }
  return key
}
/** Bóng mềm dưới chân, khóa 'shade'. */
function shadeTexture(scene: Phaser.Scene) {
  if (scene.textures.exists('shade')) return
  const shade = scene.textures.createCanvas('shade', 128, 128)!, ink = shade.context.createRadialGradient(64, 64, 0, 64, 64, 64)
  ink.addColorStop(0, '#2a1c10b0'); ink.addColorStop(0.55, '#2a1c1070'); ink.addColorStop(1, '#2a1c1000')
  shade.context.fillStyle = ink
  shade.context.fillRect(0, 0, 128, 128)
  shade.refresh()
}
/** Đốm sáng trắng mềm, khóa 'glow': để tròn là quầng lóe, kéo dẹt là tia chém. */
function glowTexture(scene: Phaser.Scene) {
  if (scene.textures.exists('glow')) return
  const glow = scene.textures.createCanvas('glow', 128, 128)!, ink = glow.context.createRadialGradient(64, 64, 0, 64, 64, 64)
  ink.addColorStop(0, '#fff'); ink.addColorStop(0.3, '#ffffffb0'); ink.addColorStop(1, '#fff0')
  glow.context.fillStyle = ink
  glow.context.fillRect(0, 0, 128, 128)
  glow.refresh()
}
/** Dải sương mềm, khóa 'mist', và đốm linh khí, khóa 'mote', vệt thác, khóa 'fall'. */
function mistTextures(scene: Phaser.Scene) {
  if (scene.textures.exists('mist')) return
  const puff = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, a: number) => {
    const ink = ctx.createRadialGradient(x, y, 0, x, y, r)
    for (const [at, k] of [[0, 1], [0.4, 0.62], [0.75, 0.16], [1, 0]]) ink.addColorStop(at, `rgba(${color},${a * k})`)
    ctx.fillStyle = ink
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const mist = scene.textures.createCanvas('mist', 1024, 320)!, mote = scene.textures.createCanvas('mote', 32, 32)!
  // Nhiều cụm nhỏ xếp dọc một đường lượn sóng, hai đầu thưa dần.
  for (let i = 0; i < 46; i++) {
    const at = (i + 0.5) / 46, thick = Math.sin(at * Math.PI), r = 40 + 75 * thick * (0.6 + 0.4 * Math.sin(i * 2.4) ** 2)
    puff(mist.context, 120 + at * 784, 160 + Math.sin(at * 9) * 26 + Math.sin(i * 5.1) * 24, r, '250,252,255', 0.3 * thick + 0.04)
  }
  puff(mote.context, 16, 16, 16, '255,246,205', 1)
  // Vệt nước dài, trên dưới nối liền để cuộn mãi, hai bên mờ dần.
  const fall = scene.textures.createCanvas('fall', 64, 256)!
  for (let i = 0; i < 26; i++) {
    const x = 5 + (i * 0.618 % 1) * 54, y = (i * 0.382 % 1) * 256, long = 50 + (i * 0.271 % 1) * 90
    fall.context.fillStyle = `rgba(255,255,255,${0.75 * Math.sin(x / 64 * Math.PI)})`
    for (const top of [y, y - 256]) { fall.context.beginPath(); fall.context.ellipse(x, top + long / 2, 1.6, long / 2, 0, 0, 7); fall.context.fill() }
  }
  fall.refresh()
  mist.refresh()
  mote.refresh()
}
/** Đọc điểm ảnh mất vài mili giây mà fit() gọi lại từng khung hình, nên mỗi tranh chỉ đo một lần. */
const tops = new Map<string, number>()
/** Đỉnh đầu nằm ở phần nào của chiều cao tranh, tính từ trên: người lùn thì khoảng trống phía trên nhiều hơn. */
function headTop(img: Phaser.GameObjects.Image) {
  const known = tops.get(img.texture.key)
  if (known !== undefined) return known
  const box = document.createElement('canvas'), ctx = box.getContext('2d', { willReadFrequently: true })!
  box.width = 32; box.height = 64
  ctx.drawImage(img.texture.getSourceImage() as CanvasImageSource, 0, 0, 32, 64)
  const { data } = ctx.getImageData(0, 0, 32, 64)
  let i = 3
  while (i < data.length && data[i] < 60) i += 4
  const top = Math.floor(i / 4 / 32) / 64
  tops.set(img.texture.key, top)
  return top
}
const discipleKey = (d: Disciple) => `${discipleName(d)}-calm`
// Chiều cao texture; tranh gốc cao gấp đôi nên thu lại cho đỡ tốn bộ nhớ.
const DISCIPLE_H = 320, MONSTER_H = 336
type Poses = Partial<Record<Pose, string>>
/** Khung dáng cử động cao gấp 1,25 khung đứng yên, chân cùng ở 94% chiều cao, nên đổi hình mà không phải chỉnh tỉ lệ hay gốc. */
async function loadPoses(scene: Phaser.Scene, d: Disciple, height: number, names: Pose[]): Promise<Poses> {
  const out: Poses = {}
  await Promise.all(names.map(async n => { const name = poseName(d, n); if (name) out[n] = await ensure(scene, name, height * 1.25) }))
  return out
}

/** Tranh công trình 840x700 ép vào khung vuông lũy thừa của 2 thì WebGL mới tạo được bản thu nhỏ, nhìn từ xa đỡ răng cưa. */
const TILE = 1024
/** Nhỏ hơn mức này là đang ngắm toàn cảnh: ẩn bảng tên từng nhà, bấm vào đâu thì bay tới đó. */
const FAR = 0.3
const FORGE = ISLES.find(i => i.art === 'ren')!
/** Mây trống trên và dưới quần đảo, để kéo được đảo ở rìa ra khỏi thanh nút. */
const MARGIN = 900

/** Hiệu ứng trận đấu: tên file fx-<tên>. */
const FX = ['slash', 'slash-big', 'heal', 'guard', 'stun', 'reflect', 'poison', 'taunt', 'charge', 'burst', 'rage', 'thunder', 'hit-kim', 'hit-moc', 'hit-thuy', 'hit-hoa', 'hit-tho', 'array', 'sword', 'sweep', 'needles', 'lotus', 'quake', 'bell'] as const
const FX_H = 256

const QUIPS: Record<Trait, string[]> = {
  cuongviec: ['Còn việc gì nữa không?', 'Nghỉ trưa là gì?'],
  luoi: ['Mai làm cũng được mà...', 'Ta đang thiền. Thật đấy.'],
  nhatgan: ['Ai đứng sau ta thế?!', 'Hôm nay ở nhà nhé?'],
  bocdong: ['Đánh một trận không?', 'Để đó, ta lo!'],
  cantrong: ['Kiểm tra lại lần nữa đã.', 'Bùa hộ thân, đủ mười hai lá.'],
  hieuhoc: ['Câu này nghĩa là...', 'Ta ngộ ra rồi!'],
  thaman: ['Bếp hôm nay có gì?', 'Thơm quá, đan hay gà?'],
}

/** Bay nhanh bao nhiêu, cao bao nhiêu, và còn cách chỗ đáp chừng nào thì bắt đầu hạ. */
const FLY_SPEED = 420, FLY_HIGH = 70, FLY_LAND = 250
/** Nhịp bồng bềnh của một đảo. Đảo chính đứng yên vì công trình và cây đá trên đó đứng yên. */
const bob = (isle: Isle, t: number) => (isle === HOME || calm ? 0 : Math.sin(t * 0.7 + isle.x * 0.7 + isle.y) * 9)

/** Đội hình trên trời của năm yêu ma và năm người giữ: lệch ra xa đảo bao nhiêu, lệch dọc bao nhiêu. */
const RANKS = [[0, 0], [30, -115], [30, 115], [130, -60], [130, 60]]
/** Yêu ma dừng cách nơi bị nhắm chừng này, người giữ đứng gần hơn. */
const FOE_AT = 520, GUARD_AT = 190

interface Actor { d: Disciple; img: Phaser.GameObjects.Image; /** Linh sủng chạy theo sau */ spirit: Phaser.GameObjects.Image; shade: Phaser.GameObjects.Image; /** Mây dưới chân, chỉ hiện khi bay */ cloud: Phaser.GameObjects.Image; /** Đảo đang đứng; đang bay thì là đảo vừa rời cho tới khi lên hẳn, rồi là đảo sắp tới */ isle: Isle; /** 0 là chạm đất, 1 là đang bay hẳn */ lift: number; /** Tỉ lệ hình khi đứng dưới đất */ size: number; /** Đồ nghề, chỉ hiện khi đang làm việc */ tool: Phaser.GameObjects.Image; /** Bảng nhỏ trên đầu người có việc: đang tới đâu, đang làm gì */ tag: Phaser.GameObjects.Text; x: number; y: number; /** Các điểm còn phải đi qua */ path: Spot[]; wait: number; /** Nghề đang làm, hoặc 'guard' khi đang bay chắn trước một đảo */ job: string; /** Đang lên đường đi bí cảnh, vào tới cổng thì biến mất */ leaving: boolean; phase: number; /** Khóa ảnh đứng yên, rỗng khi chưa nạp xong */ still: string; poses: Poses }

export class SectScene extends Phaser.Scene {
  private actors = new Map<number, Actor>()
  /** Những người đang đi bí cảnh ở lần sync trước: ai vừa về thì bước ra từ cổng */
  private afar = new Set<Disciple>()
  private lane = 0
  private buildings = new Map<BuildingId, { img: Phaser.GameObjects.Image; label: Phaser.GameObjects.Text; key: string }>()
  private clouds: { img: Phaser.GameObjects.Image; x: number }[] = []
  /** Sương trôi ngang cả bản đồ rồi vòng lại từ đầu */
  private mists: { img: Phaser.GameObjects.Image; x: number; y: number; speed: number; alpha: number }[] = []
  private motes: { img: Phaser.GameObjects.Image; x: number; y: number }[] = []
  /** Bảng tên; near chỉ hiện khi nhìn gần, far chỉ hiện khi nhìn xa */
  private labels: { text: Phaser.GameObjects.Text; when?: 'near' | 'far' }[] = []
  /** Mọi thứ nằm trên một đảo cùng bồng bềnh với đảo đó */
  private floats: { obj: Phaser.GameObjects.Components.Transform; y: number; isle: Isle }[] = []
  private streams: Phaser.GameObjects.TileSprite[] = []
  private pets: { img: Phaser.GameObjects.Image; shade?: Phaser.GameObjects.Image; x: number; y: number; way: typeof PETS[number][4]; roam: number }[] = []
  /** Linh sủng chưa theo ai, chơi trên Ngự Sủng Đài */
  private penned = new Map<number, { img: Phaser.GameObjects.Image; at: number }>()
  private crane?: { img: Phaser.GameObjects.Image; shade: Phaser.GameObjects.Image }
  /** Khoảng cách hai ngón tay lúc trước, 0 là không chụm; pinched giữ tới khi nhấc hết tay để không bấm nhầm */
  private spread = 0
  private pinched = false
  private bubble?: { actor: Actor; text: Phaser.GameObjects.Text; left: number }
  private nextQuip = 4
  private ready = false
  private pending?: State
  onPick: (route: string) => void = () => {}

  constructor() { super('sect') }

  async create() {
    const cam = this.cameras.main
    cam.setBackgroundColor('#efe4d2').setBounds(0, -MARGIN, WORLD.w, WORLD.h + MARGIN * 2)
    cam.setZoom(calm ? this.nearZoom() : this.minZoom())
    cam.centerOn(HOME.x, calm ? this.homeY : WORLD.h / 2)
    this.scale.on('resize', () => this.zoomTo(cam.zoom))
    this.input.addPointer(1)
    this.input.on('pointerdown', () => { cam.panEffect.reset(); cam.zoomEffect.reset(); if (!this.input.pointer2.isDown) this.pinched = false })
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!p.isDown) return
      const { pointer1: a, pointer2: b } = this.input
      if (a.isDown && b.isDown) {
        const spread = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y)
        if (this.spread) this.zoomTo(cam.zoom * spread / this.spread)
        this.spread = spread
        this.pinched = true
        return
      }
      this.spread = 0
      cam.scrollX -= (p.x - p.prevPosition.x) / cam.zoom
      cam.scrollY -= (p.y - p.prevPosition.y) / cam.zoom
    })
    this.input.on('pointerup', (p: Phaser.Input.Pointer, over: unknown[]) => {
      if (!this.tapped(p)) return
      const { worldX: x, worldY: y } = p
      if (cam.zoom < FAR) { this.visit(ISLES.reduce((a, b) => (Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) ? b : a))); return }
      // Bấm trúng nhà, người hay đảo có trang thì clickable lo.
      const isle = over.length ? undefined : ISLES.find(i => covers(i, x, y))
      if (isle && !this.facing(isle)) this.visit(isle)
    })
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => this.zoomTo(cam.zoom * (dy > 0 ? 0.9 : 1.1)))
    await Promise.all([...['prop-cloud', ...[...Object.keys(ROLES), 6, 7].map(r => `mount-${r}`)].map(n => ensure(this, n, 256, 256)), ensure(this, 'sea'), ensure(this, 'isle-home'), ensure(this, 'isle-hall'), document.fonts.load(`700 20px ${FONT}`, 'Đại Điện')])
    // Biển mây trôi chậm hơn đảo nên nhìn như ở rất sâu bên dưới.
    // Xếp từng tấm thay vì tileSprite, vì tileSprite nhìn từ xa hở vệt nối.
    for (let x = -3500; x < WORLD.w + 500; x += 3480) for (let y = -4500; y < WORLD.h + 1500; y += 1740) this.add.image(x, y, 'sea').setOrigin(0).setDisplaySize(3482, 1742).setScrollFactor(0.6).setDepth(-10)
    shadeTexture(this)
    mistTextures(this)
    for (const isle of ISLES.slice(0, 2)) await this.addIsle(isle)
    this.sign(HOME.x, HOME.y + HOME.size * 0.1, 'Vô Ưu Đảo', 'far')
    this.ready = true
    void this.scenery()
    if (this.pending) this.sync(this.pending)
    if (!calm) this.fly(HOME.x, this.homeY, 2200)
  }

  /** Một hòn đảo cùng thác nước và sương dưới chân. */
  private async addIsle(isle: Isle) {
    const { art, x, y, size, flip, route, name } = isle, key = await ensure(this, `isle-${art}`)
    const img = this.add.image(x, y, key).setDisplaySize(size, size).setFlipX(!!flip).setDepth(-2)
    this.float(isle, img)
    for (const [fx, top, bottom, wide] of FALLS[art] ?? []) {
      const at = x + (flip ? 0.5 - fx : fx - 0.5) * size, high = (bottom - top) * size
      const stream = this.add.tileSprite(at, y + (top - 0.5) * size, wide * size, high, 'fall').setOrigin(0.5, 0).setTileScale(wide * size / 64, 1.6).setAlpha(0.6).setDepth(-1.5)
      const spray = this.add.image(at, y + (bottom - 0.5) * size + 10, 'mist').setDisplaySize(wide * size * 4 + 160, wide * size * 1.4 + 90).setAlpha(0.9).setDepth(-1.4)
      this.streams.push(stream)
      this.float(isle, stream, spray)
    }
    this.add.image(x, y + size * (art === 'home' ? 0.3 : 0.42), 'mist').setDisplaySize(size * 1.15, size * 0.3).setAlpha(0.8).setDepth(-1.3)
    if (!route) return
    const label = this.sign(x, y + size * 0.2, name!), zone = this.add.zone(x, y - size * 0.1, size * 0.84, size * 0.76)
    this.clickable(zone, new Phaser.Geom.Rectangle(0, 0, zone.width, zone.height), route, isle)
    this.float(isle, label, zone)
  }
  private heard = 0
  /** Thác và lò lửa nghe rõ dần khi lại gần. */
  private listen(time: number) {
    if (time - this.heard < 250) return
    this.heard = time
    const { midPoint, worldView } = this.cameras.main, reach = Math.max(worldView.width, worldView.height) * 0.6, close = Math.min(1, 1100 / reach) ** 2
    const level = (spots: { x: number; y: number }[]) => close * Math.max(0, ...spots.map(p => 1 - Math.hypot(p.x - midPoint.x, p.y - midPoint.y) / reach))
    hearNear({ water: level(this.streams), fire: level([FORGE]) })
  }
  private float(isle: Isle, ...objs: Phaser.GameObjects.Components.Transform[]) {
    if (isle !== HOME && !calm) for (const obj of objs) this.floats.push({ obj, y: obj.y, isle })
  }

  /** Các đảo còn lại, cây đá đứng rời, mây, sương và linh khí. */
  private async scenery() {
    void Promise.all(ISLES.slice(2).map(i => this.addIsle(i))).then(() => this.pending && this.syncPen(this.pending))
    await Promise.all([...new Set([...PROPS, ...PETS].map(p => p[0])), ...Object.values(TOOLS), 'tool-chieu', 'pet-hac', 'pet-hacbay', 'prop-cloud'].map(n => ensure(this, n)))
    for (const [name, fx, fy, scale, flip] of PROPS) { const { x, y } = propSpot(fx, fy); this.add.image(x, y, name).setOrigin(0.5, 0.97).setScale(scale).setFlipX(!!flip).setDepth(y) }
    const shade = (wide: number) => this.add.image(0, 0, 'shade').setDisplaySize(wide, wide * 0.36).setDepth(0.4)
    this.pets = PETS.map(([name, fx, fy, scale, way, roam = 0]) => {
      const swims = way === 'boi'
      return { ...propSpot(fx, fy), way, roam, shade: swims ? undefined : shade(scale * 170), img: this.add.image(0, 0, name).setOrigin(0.5, swims ? 0.5 : 0.95).setScale(scale).setAlpha(swims ? 0.75 : 1) }
    })
    this.crane = { img: this.add.image(0, 0, 'pet-hac').setOrigin(0.5, 0.97).setScale(0.44), shade: shade(48) }
    this.movePets(0)
    for (let i = 0; i < 16; i++) {
      const x = (i * 0.618 % 1) * WORLD.w, y = 300 + (i * 0.755 % 1) * (WORLD.h - 500)
      this.clouds.push({ x, img: this.add.image(x, y, 'prop-cloud').setScale(1.4 + (i % 4) * 0.5).setAlpha(0.75).setDepth(-3) })
    }
    for (let i = 0; i < 46; i++) {
      // Tỉ lệ vàng rải đều mà không thành hàng lối; sương ngang sân giữa thì mỏng để còn thấy người.
      const x = (i * 0.618 % 1) * (WORLD.w + 4000), y = 200 + (i * 0.382 % 1) * (WORLD.h - 300), wide = 1700 + (i * 0.271 % 1) * 1700
      const alpha = y > HOME.y - 1000 && y < HOME.y + 500 ? 0.35 : 0.75
      this.mists.push({ x, y, alpha, speed: 18 + (i % 5) * 8, img: this.add.image(x - 2000, y, 'mist').setDisplaySize(wide, wide * 0.3).setFlipX(i % 2 > 0).setAlpha(alpha).setDepth(i % 3 ? 14001 : -1.2) })
    }
    if (!calm) for (let i = 0; i < 60; i++) {
      const isle = [HOME, HOME, ISLES[0], ISLES[3], ISLES[2], ISLES[6]][i % 6]
      this.motes.push({ x: isle.x + ((i * 0.618 % 1) - 0.5) * isle.size * 0.8, y: isle.y + ((i * 0.755 % 1) - 0.45) * isle.size * 0.6, img: this.add.image(0, 0, 'mote').setScale(0.4 + (i % 3) * 0.25).setTint(i % 6 === 3 ? 0x9ff0e4 : 0xffe9a8).setBlendMode('ADD').setDepth(14002) })
    }
  }

  /** Đám yêu ma đang kéo tới */
  private horde?: { siege: Siege; sign: Phaser.GameObjects.Text; foes: { img: Phaser.GameObjects.Image; cloud: Phaser.GameObjects.Image }[]; x: number; y: number }
  /** Bảng và mây đen còn lởn vởn ở nơi đang sửa */
  private wrecks = new Map<Target, { sign: Phaser.GameObjects.Text; smoke: Phaser.GameObjects.Image }>()
  private bolt?: Phaser.GameObjects.Image
  private due = false
  private homeY = HOME.y - HOME.size * 0.04
  private nearZoom = () => Phaser.Math.Clamp(this.scale.height / 1300, 0.5, 1.2)
  private minZoom = () => Math.max(this.scale.width / WORLD.w, this.scale.height / (WORLD.h + MARGIN * 2))
  private zoomTo(zoom: number) { this.cameras.main.setZoom(Phaser.Math.Clamp(zoom, this.minZoom(), 1.6)) }
  private fly(x: number, y: number, ms = 1100, zoom = this.nearZoom()) {
    const cam = this.cameras.main
    if (calm) cam.setZoom(zoom).centerOn(x, y)
    else cam.pan(x, y, ms, 'Sine.easeInOut', true).zoomTo(zoom, ms, 'Sine.easeInOut', true)
  }
  /** Mức phóng vừa đủ gần để thấy trọn đảo. */
  private isleZoom = (isle: Isle) => (isle === HOME ? this.nearZoom() : Phaser.Math.Clamp(Math.min(this.scale.width, this.scale.height * 0.8) / isle.size, FAR + 0.02, this.nearZoom()))
  private visit(isle: Isle) { this.fly(isle.x, isle === HOME ? this.homeY : isle.y, 1100, this.isleZoom(isle)) }
  /** Đảo này đang được phóng to ở giữa màn hình. */
  private facing(isle: Isle) {
    const { zoom, midPoint } = this.cameras.main
    return zoom >= this.isleZoom(isle) * 0.9 && covers(isle, midPoint.x, midPoint.y)
  }
  /** Đang ở gần thì lùi ra ngắm cả quần đảo, đang ở xa thì về đảo chính. */
  overview() {
    if (this.cameras.main.zoom < FAR) this.fly(HOME.x, this.homeY)
    else this.fly(WORLD.w / 2, WORLD.h / 2, 1100, this.minZoom())
  }

  /** Bảng tên trên bản đồ. */
  private sign(x: number, y: number, caption: string, when?: 'near' | 'far') {
    const text = this.add.text(x, y, caption, { fontFamily: FONT, fontSize: '23px', fontStyle: 'bold', color: '#fff6e0', backgroundColor: '#1e1b1acc', padding: { x: 14, y: 3 } }).setOrigin(0.5).setDepth(15000).setResolution(2)
    this.labels.push({ text, when })
    return text
  }

  // Phaser nghe chuột trên cả cửa sổ, nên phải bỏ qua cú bấm vào nút hay bảng nằm đè lên bản đồ.
  private tapped = (p: Phaser.Input.Pointer) => p.downElement === this.game.canvas && p.getDistance() < 10 && !this.pinched
  /** Có isle thì lần bấm đầu phóng to đảo đó, bấm lại mới mở trang. */
  private clickable(img: Phaser.GameObjects.Image | Phaser.GameObjects.Zone, area: Phaser.Geom.Rectangle, route: string, isle?: Isle) {
    img.setInteractive(area, Phaser.Geom.Rectangle.Contains)
    img.input!.cursor = 'pointer'
    img.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (!this.tapped(p) || this.cameras.main.zoom < FAR) return
      if (isle && !this.facing(isle)) this.visit(isle)
      else this.onPick(route)
    })
  }

  /** Đưa bản đồ về khớp với trạng thái: cấp công trình, đệ tử đến và đi, việc được giao. */
  sync(s: State) {
    this.pending = s
    if (!this.ready) return
    for (const id of Object.keys(SITES) as BuildingId[]) void this.syncBuilding(id, s.buildings[id])
    for (const [id, a] of this.actors) {
      if (!s.disciples.includes(a.d)) this.drop(a)
      else if (!isAway(s, id) || a.leaving) continue
      else if (!this.gateOpen()) this.drop(a)
      else {
        a.leaving = true
        a.path = [{ ...this.stroll(GATE.isle), fly: GATE.isle }, ...this.stairs()]
      }
    }
    for (const d of s.disciples) {
      if (isAway(s, d.id)) continue
      const a = this.actors.get(d.id)
      if (!a) { void this.addActor(d, s); continue }
      const job = isGuard(s, d.id) ? 'guard' : d.job ?? '', spot = this.spot(d, s), end: Spot = a.path.at(-1) ?? a
      // Đang ở đâu cũng bay thẳng tới chỗ làm, thôi việc thì bay về sân. Bật giảm chuyển động thì có mặt luôn.
      if (job !== a.job || a.leaving) { if (calm) Object.assign(a, spot ?? this.stroll(), { path: [] }); else a.path = [{ fly: HOME, ...(spot ?? this.stroll()) }] }
      else if (spot && (end.x !== spot.x || end.y !== spot.y)) a.path = [...a.path.slice(0, -1), { fly: end.fly, ...spot }]
      a.job = job
      a.leaving = false
    }
    this.afar = new Set(s.disciples.filter(d => isAway(s, d.id)))
    this.syncPen(s)
    this.syncSiege(s)
    void this.syncOmen(s.disciples.some(d => isKiep(d) && canBreak(d)))
  }

  private syncSiege(s: State) {
    for (const [at, w] of this.wrecks) if (!s.broken[at]) { this.unsign(w.sign); w.smoke.destroy(); this.wrecks.delete(at) }
    for (const at of Object.keys(s.broken) as Target[]) if (!this.wrecks.has(at) && this.textures.exists('prop-cloud@256')) {
      const { x, y } = FRONTS[at], smoke = this.add.image(x, y - 130, 'prop-cloud@256').setOrigin(0.5, 0.756).setDisplaySize(340, 340).setTint(0x54405f).setAlpha(0.95).setDepth(13500)
      if (!calm) this.tweens.add({ targets: smoke, y: y - 150, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
      this.wrecks.set(at, { sign: this.sign(x, y - 215, 'Đang sửa'), smoke })
    }
    if (this.horde && this.horde.siege !== s.siege) {
      const { foes, sign } = this.horde, gone = foes.flatMap(f => [f.img, f.cloud])
      this.unsign(sign)
      for (const f of foes) f.img.disableInteractive()
      this.tweens.add({ targets: gone, alpha: 0, duration: calm ? 0 : 900, onComplete: () => gone.forEach(o => o.destroy()) })
      this.horde = undefined
    }
    if (!s.siege || this.horde) return
    const horde: SectScene['horde'] = this.horde = { siege: s.siege, sign: this.sign(0, 0, ''), foes: [], x: 0, y: 0 }, side = FRONTS[s.siege.at].side
    this.moveHorde(0, 1)
    void Promise.all(siegeFoes(s, s.siege).map(e => ensure(this, monsterName(e), MONSTER_H / 2))).then(keys => {
      if (this.horde !== horde) return
      horde.foes = keys.map(key => {
        const cloud = this.add.image(0, 0, 'prop-cloud@256').setOrigin(0.5, 0.756).setDisplaySize(190, 190).setTint(0x54405f).setFlipX(side > 0)
        const img = this.add.image(0, 0, key).setOrigin(0.5, 0.94).setScale(0.8).setFlipX(side < 0)
        this.clickable(img, new Phaser.Geom.Rectangle(0, 0, img.width, img.height), 'siege')
        return { img, cloud }
      })
      this.moveHorde(0, 1)
    })
  }
  /** Mây đen hạ dần từ trên cao xuống trước đảo, tới nơi đúng lúc hết giờ. ease là phần quãng đường đi trong khung hình này. */
  private moveHorde(t: number, ease: number, big = 1) {
    if (!this.horde) return
    const { siege, sign, foes } = this.horde, { x, y, side } = FRONTS[siege.at], far = calm ? 0 : Math.max(0, siege.left / WARN)
    // Giờ chỉ đếm mỗi giây một lần, nên đuổi dần theo cho khỏi giật.
    this.horde.x += (x + side * (FOE_AT + 900 * far) - this.horde.x) * ease
    this.horde.y += (y - 60 - 1500 * far - this.horde.y) * ease
    sign.setText(`Yêu ma tới ${targetName(siege.at)} · ${Math.floor(siege.left / 60)}:${String(Math.max(0, Math.floor(siege.left % 60))).padStart(2, '0')}`).setPosition(this.horde.x + side * 60, this.horde.y - 290)
    for (const [i, f] of foes.entries()) {
      const [dx, dy] = RANKS[i], fx = this.horde.x + side * dx * 1.4, fy = this.horde.y + dy * 1.2 + (calm ? 0 : Math.sin(t * 1.7 + i * 1.9) * 9)
      f.img.setPosition(fx, fy).setAngle(calm ? 0 : Math.sin(t * 2.3 + i) * 3).setScale(0.8 * big).setDepth(13200 + dy)
      f.cloud.setPosition(fx, fy + 6).setDisplaySize(190 * big, 190 * big).setDepth(13200.1 + dy)
    }
  }
  private unsign(text: Phaser.GameObjects.Text) {
    this.labels = this.labels.filter(l => l.text !== text)
    text.destroy()
  }

  /** Có người chờ thiên kiếp thì sét đánh trên Độ Kiếp Đài, nhìn từ xa cũng thấy. */
  private async syncOmen(due: boolean) {
    this.due = due
    if (!due || this.bolt) return
    const isle = ISLES.find(i => i.art === 'loi')!, key = await ensure(this, 'fx-thunder')
    if (this.bolt) return
    this.bolt = this.add.image(isle.x + isle.size * 0.02, isle.y - isle.size * 0.08, key).setOrigin(0.5, 1).setDisplaySize(620, 620).setDepth(isle.y).setVisible(false)
    this.float(isle, this.bolt)
  }

  private syncPen(s: State) {
    // Đảo chưa tải xong thì đợi scenery gọi lại, kẻo linh sủng đứng giữa trời.
    if (!this.textures.exists('isle-sung')) return
    for (const [id, p] of this.penned) if (!s.spirits.some(x => x.id === id)) {
      p.img.destroy()
      this.floats = this.floats.filter(f => f.obj !== p.img)
      this.penned.delete(id)
    }
    const isle = ISLES.find(i => i.art === 'sung')!
    for (const x of s.spirits) {
      const at = PEN.findIndex((_, i) => ![...this.penned.values()].some(p => p.at === i))
      if (this.penned.has(x.id) || at < 0) continue
      const spot = PEN[at], img = this.add.image(spot.x, spot.y, '__DEFAULT').setOrigin(0.5, 0.97).setVisible(false).setDepth(spot.y)
      this.penned.set(x.id, { img, at })
      this.float(isle, img)
      void ensure(this, `spirit-${x.kind}`, 128, 128).then(key => { if (img.active) img.setTexture(key).setScale(0.7).setFlipX(at % 2 > 0).setVisible(true) })
    }
  }
  /** Linh sủng lon ton sau lưng chủ, chủ bay thì ngồi ké trên mây. */
  private heel(a: Actor, y: number, grow: number, t: number) {
    const name = a.d.spirit && `spirit-${a.d.spirit.kind}`, key = `${name}@128`, side = a.img.flipX ? 1 : -1
    if (!name || !a.still) { a.spirit.setVisible(false); return }
    if (!this.textures.exists(key)) { void ensure(this, name, 128, 128); return }
    const hop = calm || !a.path.length || a.lift ? 0 : Math.abs(Math.sin(t * 11 + a.phase + 1)) * 6
    a.spirit.setTexture(key).setOrigin(0.5, 0.97).setPosition(a.x + side * (a.lift ? 30 : 44) * grow, y + 3 - hop).setScale(0.4 * grow).setFlipX(a.img.flipX).setDepth(a.img.depth + 0.05).setVisible(true)
  }

  private drop(a: Actor) {
    if (this.bubble?.actor === a) this.hush()
    for (const o of [a.img, a.shade, a.cloud, a.spirit, a.tag, a.tool]) o.destroy()
    this.actors.delete(a.d.id)
  }
  /** Có diễn cảnh ra vào Cổng Bí Cảnh không: đảo phải tải xong, và máy không bật giảm chuyển động. */
  private gateOpen = () => !calm && this.textures.exists('isle-cong')
  /** Chân và đỉnh bậc thang trước cổng. Chia ba lối lần lượt, để đoàn ba người không chồng lên nhau. */
  private stairs() {
    const dx = (this.lane++ % 3 - 1) * 90
    return [GATE.foot, GATE.mouth].map(({ x, y }): Spot => ({ x: x + dx, y }))
  }

  private async syncBuilding(id: BuildingId, level: number) {
    const key = buildingName(id, buildingTier(level)), caption = `${BUILDINGS[id].name} · ${level}`
    const old = this.buildings.get(id)
    if (old) {
      old.label.setText(caption)
      if (old.key === key) return
      old.key = key
      old.img.setTexture(await ensure(this, key, TILE, TILE))
      return
    }
    const { x, y } = SITES[id], scale = SIZE[id]
    const label = this.sign(x, y + 175 * scale + (isJob(id) ? 46 : 20), caption, id === 'hall' ? undefined : 'near')
    const img = this.add.image(x, y, '__DEFAULT').setVisible(false)
    this.buildings.set(id, { img, label, key })
    const shade = this.add.image(x + 14, y + 20, 'shade').setDisplaySize(860 * scale, 430 * scale).setDepth(-0.5)
    if (id === 'hall') this.float(ISLES[0], label, img, shade)
    img.setTexture(await ensure(this, key, TILE, TILE)).setOrigin(0.5, BUILDING_ORIGIN).setDisplaySize(840 * scale, 700 * scale).setDepth(id === 'field' ? 0 : y + 20).setVisible(true)
    this.clickable(img, new Phaser.Geom.Rectangle(0.19 * TILE, 0.23 * TILE, 0.62 * TILE, 0.61 * TILE), id === 'recruit' || id === 'inn' ? id : `building:${id}`, id === 'hall' ? ISLES[0] : undefined)
  }

  private spot(d: Disciple, s: State): Spot | null {
    if (s.siege && isGuard(s, d.id)) {
      const { isle, x, y, side } = FRONTS[s.siege.at], [dx, dy] = RANKS[s.siege.ids.filter(id => isGuard(s, id)).indexOf(d.id)]
      return { x: x + side * (GUARD_AT + 130 - dx), y: y + dy, fly: isle }
    }
    if (!d.job || !isJob(d.job)) return null
    const i = workers(s, d.job).indexOf(d), site = SITES[d.job]
    const [dx, dy] = d.job === 'field' ? [[-115, 6], [0, 66], [115, 6], [0, -40], [62, 98]][i] : [[-85, 72], [85, 76], [0, 112], [-130, 50], [130, 50]][i]
    return { x: site.x + dx, y: site.y + dy }
  }
  private stroll(isle = HOME): Spot {
    const [a, b] = isle === HOME ? COURT : ground(isle)
    return { x: Phaser.Math.Between(a.x, b.x), y: Phaser.Math.Between(a.y, b.y) }
  }

  private async addActor(d: Disciple, s: State) {
    const home = this.spot(d, s) ?? this.stroll(), back = this.afar.has(d) && this.gateOpen(), [foot, mouth] = this.stairs(), at = back ? mouth : home
    const img = this.add.image(at.x, at.y, '__DEFAULT').setVisible(false)
    const shade = this.add.image(at.x, at.y, 'shade').setDisplaySize(64, 24).setDepth(0.5)
    const tool = this.add.image(at.x, at.y, '__DEFAULT').setScale(0.3).setVisible(false)
    const cloud = this.add.image(at.x, at.y, 'prop-cloud@256').setOrigin(0.5, 0.756).setVisible(false)
    const spirit = this.add.image(at.x, at.y, '__DEFAULT').setVisible(false)
    const tag = this.add.text(at.x, at.y, '', { fontFamily: '"Be Vietnam Pro"', fontSize: '17px', color: '#fff6e0', backgroundColor: '#1e1b1acc', padding: { x: 7, y: 1 } }).setOrigin(0.5, 1).setDepth(15001).setResolution(2).setVisible(false)
    const a: Actor = { d, tag, img, spirit, shade, cloud, isle: back ? GATE.isle : HOME, lift: 0, size: 0, tool, x: at.x, y: at.y, path: back ? [foot, { ...home, fly: HOME }] : [], wait: Math.random() * 3, job: isGuard(s, d.id) ? 'guard' : d.job ?? '', leaving: false, phase: Math.random() * 6, still: '', poses: {} }
    if (back) img.setAlpha(0)
    this.actors.set(d.id, a)
    const key = await ensure(this, discipleKey(d), DISCIPLE_H / 2)
    if (this.actors.get(d.id) !== a) return
    const k = img.setTexture(key).height / DISCIPLE_H
    a.size = 0.27 / k
    img.setOrigin(0.5, 0.94).setScale(a.size).setVisible(true)
    this.clickable(img, new Phaser.Geom.Rectangle(30 * k, 0, 200 * k, 320 * k), `disciple:${d.id}`)
    a.still = key
    a.poses = await loadPoses(this, d, DISCIPLE_H / 2, ['walk1', 'walk2', 'sit'])
  }

  private pose(a: Actor, name?: Pose) {
    const key = (name && a.poses[name]) || a.still
    if (!key || a.img.texture.key === key) return
    // Khung dáng rộng 1:1 nên vùng bấm phải dời theo thân người.
    const k = a.img.setTexture(key).height / (key === a.still ? DISCIPLE_H : DISCIPLE_H * 1.25), area = a.img.input?.hitArea as Phaser.Geom.Rectangle | undefined
    area?.setPosition((key === a.still ? 30 : 110) * k, (key === a.still ? 0 : 80) * k)
  }

  /** Cuốc thì nhấc chậm bổ nhanh, quạt thì phẩy đều; người quay mặt về phía công trình. */
  private work(a: Actor, t: number) {
    const name = TOOLS[a.job as BuildingId]
    if (!name || !this.textures.exists(name)) return
    const side = a.x > SITES[a.job as BuildingId].x ? -1 : 1, u = (t / 1.3 + a.phase) % 1
    const swing = calm ? 0 : a.job === 'alchemy' ? Math.sin(t * 9 + a.phase) * 16 : u < 0.7 ? 40 - 85 * u / 0.7 : -45 + 85 * (u - 0.7) / 0.3
    a.img.setFlipX(side < 0)
    a.tool.setTexture(name).setFlipX(side < 0).setOrigin(side < 0 ? 0.85 : 0.15, 0.85).setPosition(a.x + side * 15, a.y - 24).setAngle(side * swing).setDepth(a.y + 0.1).setVisible(true)
  }

  /** Con vật: mọi thứ tính thẳng từ thời gian, nên t = 0 là tư thế đứng yên cho người bật giảm chuyển động. */
  private movePets(t: number) {
    for (const [i, p] of this.pets.entries()) {
      const { img, shade, way, roam } = p
      let { x, y } = p, angle = 0
      if (way === 'nam') img.scaleY = img.scaleX * (1 + Math.sin(t * 2 + i) * 0.03)
      else if (way === 'boi') { x += Math.sin(t * 0.5) * roam; y += Math.cos(t * 0.5) * roam * 0.5; angle = Math.sin(t * 2.5) * 7 }
      else {
        // Đứng mổ rồi đi sang chỗ kế, riêng rùa thì lúc nào cũng đang đi.
        const beat = t / (way === 'bo' ? 26 : 6 + i) + i * 0.37, n = Math.floor(beat), go = way === 'bo' ? beat - n : Math.max(0, (beat - n) * 5 - 4)
        const at = (k: number) => [((k * 0.618 + i * 0.3) % 1 - 0.5) * roam, ((k * 0.755 + i * 0.2) % 1 - 0.5) * roam * 0.5], [ax, ay] = at(n), [bx, by] = at(n + 1)
        x += ax + (bx - ax) * go
        y += ay + (by - ay) * go
        img.setFlipX(bx < ax)
        if (way === 'mo') angle = go ? Math.sin(t * 16) * 6 : Math.max(0, Math.sin(t * 5 + i)) * (bx < ax ? -14 : 14)
      }
      img.setPosition(x, y).setAngle(angle).setDepth(way === 'boi' ? 0.2 : y)
      shade?.setPosition(x, y)
    }
    if (!this.crane) return
    const beat = t / 40, n = Math.floor(beat), go = Math.max(0, (beat - n) * 8 - 7), from = PERCHES[n % PERCHES.length], to = PERCHES[(n + 1) % PERCHES.length]
    const x = from.x + (to.x - from.x) * go, y = from.y + (to.y - from.y) * go
    this.crane.shade.setPosition(x, y)
    this.crane.img.setTexture(go ? 'pet-hacbay' : 'pet-hac').setFlipX(to.x < from.x).setPosition(x, y - Math.sin(go * Math.PI) * 190).setAngle(go ? Math.sin(t * 7) * 4 : 0).setDepth(go ? 13000 : y)
  }

  /** Chân đang ở độ cao nào: nhấp nhô theo đảo khi đứng, theo mây khi bay. */
  private feet = (a: Actor, t: number) => a.y + bob(a.isle, t) * (1 - a.lift) - (FLY_HIGH + (calm ? 0 : Math.sin(t * 2.2 + a.phase) * 5)) * a.lift

  private hush() { this.bubble?.text.destroy(); this.bubble = undefined }

  update(time: number, delta: number) {
    const dt = Math.min(delta, 100) / 1000, t = time / 1000
    // Nhìn từ xa thì bảng tên và người đang bay to lên, không thì chỉ bằng dấu chấm.
    const { zoom } = this.cameras.main, near = Math.max(1, 0.72 / zoom), big = Phaser.Math.Clamp(FAR / zoom, 1, 3)
    for (const a of this.actors.values()) {
      const to = a.path[0] ?? a, dx = to.x - a.x, dy = to.y - a.y, dist = Math.hypot(dx, dy), { fly } = a.path[0] ?? {}
      let hop = 0, lean = 0, pose: Pose | undefined
      a.tool.setVisible(false)
      // Bước vào cổng thì mờ dần rồi mất, bước ra thì hiện dần.
      const entering = a.leaving && !a.path.length
      a.img.setAlpha(Phaser.Math.Clamp(a.img.alpha + (entering ? -2 : 2) * dt, 0, 1))
      if (entering && !a.img.alpha) { this.drop(a); continue }
      const guard = a.job === 'guard' && !a.leaving
      // Người giữ đảo tới nơi vẫn đứng trên mây.
      a.lift = guard ? Math.min(1, a.lift + dt) : fly ? Math.min(1, a.lift + dt, dist / FLY_LAND) : 0
      // Đổi đảo lúc đang bay hẳn thì nhịp bồng bềnh của hai đảo không làm hình giật.
      if (fly && a.lift === 1) a.isle = fly
      if (dist > 2) {
        const step = Math.min(dist, (fly ? FLY_SPEED * (0.15 + 0.85 * a.lift) : a.job || a.leaving ? 110 : 55) * dt)
        a.x += (dx / dist) * step
        a.y += (dy / dist) * step
        a.img.setFlipX(dx < 0)
        if (fly) lean = (dx < 0 ? -7 : 7) * a.lift
        else {
          hop = Math.abs(Math.sin(t * 9 + a.phase)) * 5
          lean = Math.sin(t * 9 + a.phase) * 3
          pose = !calm && hop > 3.5 ? 'walk2' : 'walk1'
        }
      } else if (a.path.length) {
        if (fly) a.isle = fly
        a.path.shift()
      } else if (a.leaving) hop = (1 - a.img.alpha) * 60
      else if (guard) a.img.setFlipX(!!this.horde && FRONTS[this.horde.siege.at].side < 0)
      else if (a.job) {
        lean = Math.sin(t * 5 + a.phase) * 6
        this.work(a, t)
      } else if ((a.wait -= dt) < 0) {
        const next = calm ? HOME : wander(a.isle, HOME, LANDABLE.filter(i => this.textures.exists(`isle-${i.art}`)))
        a.path = [{ ...this.stroll(next), fly: next === a.isle ? undefined : next }]
        a.wait = 5 + Math.random() * 10
      } else pose = 'sit'
      this.pose(a, pose)
      const { lift } = a, grow = 1 + (big - 1) * lift, land = a.y + bob(a.isle, t) * (1 - lift), y = this.feet(a, t)
      a.img.setPosition(a.x, y - (calm ? 0 : hop)).setAngle(calm ? 0 : lean).setDepth(a.y + (13000 - a.y) * lift).setScale(a.size * grow)
      this.heel(a, y, grow, t)
      a.spirit.setAlpha(a.img.alpha)
      a.cloud.setVisible(lift > 0)
      if (lift) {
        const [name, foot] = mount(a.d), onCloud = name === 'prop-cloud', wide = (onCloud ? 110 : 130) * grow
        // Mây trùm qua bàn chân, còn đồ bay thì người đứng trên mặt nên vẽ sau lưng.
        a.cloud.setTexture(`${name}@256`).setOrigin(0.5, foot).setPosition(a.x, y).setDisplaySize(wide, wide).setAlpha(lift).setFlipX(!a.img.flipX).setDepth(a.img.depth + (onCloud ? 0.1 : -0.1))
      }
      const ground = pose === 'sit' && this.textures.exists('tool-chieu') ? 'tool-chieu' : 'shade'
      if (a.shade.texture.key !== ground) a.shade.setTexture(ground).setOrigin(0.5, ground === 'shade' ? 0.5 : 0.8).setDisplaySize(ground === 'shade' ? 64 : 78, ground === 'shade' ? 24 : 78)
      a.shade.setPosition(a.x, land).setAlpha((1 - lift) * a.img.alpha)
      const job = a.job as Job
      a.tag.setVisible((a.leaving || guard ? !!a.path[0]?.fly : !!job) && !!a.still && zoom >= FAR && this.bubble?.actor !== a)
      if (a.tag.visible) a.tag.setText(a.leaving ? 'Đang tới Cổng Bí Cảnh' : guard ? 'Đang ra giữ đảo' : a.path.length ? `Đang tới ${BUILDINGS[job].name}` : JOB_NAMES[job]).setPosition(a.x, y - 88).setScale(near)
    }
    this.listen(time)
    this.moveHorde(t, Math.min(1, dt * 2), Math.min(big, 2))
    for (const { text, when } of this.labels) text.setScale(near).setVisible(!when || (when === 'far') === zoom < FAR)
    this.bolt?.setVisible(this.due && (calm || t % 3.5 < 0.5)).setAlpha(calm ? 1 : 0.55 + 0.45 * Math.sin(t * 25))
    if (!calm) {
      this.movePets(t)
      for (const [i, c] of this.clouds.entries()) c.img.x = c.x + Math.sin(t / 22 + i * 2) * 160
      for (const [i, m] of this.mists.entries()) m.img.setPosition((m.x + t * m.speed) % (WORLD.w + 4000) - 2000, m.y + Math.sin(t / 7 + i) * 26).setAlpha(m.alpha * (0.75 + 0.25 * Math.sin(t / 5 + i * 1.7)))
      for (const f of this.floats) f.obj.y = f.y + bob(f.isle, t)
      for (const s of this.streams) s.tilePositionY = -t * 170
      for (const [i, m] of this.motes.entries()) {
        const life = (t / (7 + i % 5) + i * 0.37) % 1
        m.img.setPosition(m.x + Math.sin(t * 0.8 + i) * 22, m.y - life * 170).setAlpha(Math.sin(life * Math.PI) * 0.85)
      }
    }
    if (this.bubble) {
      const { actor, text } = this.bubble
      text.setPosition(actor.x, this.feet(actor, t) - 88)
      if ((this.bubble.left -= dt) < 0) this.hush()
    } else if ((this.nextQuip -= dt) < 0 && this.actors.size) {
      this.nextQuip = 3 + Math.random() * 5
      const actor = Phaser.Utils.Array.GetRandom([...this.actors.values()])
      const text = this.add.text(0, 0, Phaser.Utils.Array.GetRandom(QUIPS[actor.d.trait]), { fontFamily: '"Be Vietnam Pro"', fontSize: '15px', color: '#1e1b1a', backgroundColor: '#fffdf6', padding: { x: 10, y: 6 } }).setOrigin(0.5, 1).setDepth(16000).setResolution(2)
      this.bubble = { actor, text, left: 3.5 }
    }
  }
}

export interface BattleData { team: (Disciple | null)[]; maxHp: (number | null)[]; enemies: Enemy[]; /** Đội của tông môn khác, đứng vào chỗ yêu ma */ rivals?: { team: (Disciple | null)[]; maxHp: (number | null)[] }; /** Tên tranh nền */ field: string; land?: LandId; /** Trận đang đánh, tính tới đâu diễn tới đó */ fight: Generator<Ask, BattleResult, Command | undefined>; /** Tới lượt một người phe ta; không trả lệnh thì người đó tự đánh */ ask: (a: Ask) => Promise<Command | undefined>; onRound: (n: number) => void; onDone: (result: BattleResult) => void }
interface Unit { img: Phaser.GameObjects.Image; bar: Phaser.GameObjects.Rectangle; frame: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text; aura: Phaser.GameObjects.Ellipse; /** Khí tượng sau lưng */ halo?: Phaser.GameObjects.Image; shade: Phaser.GameObjects.Image; relic?: Phaser.GameObjects.Image; weapon?: Phaser.GameObjects.Image; spirit?: Phaser.GameObjects.Image; x: number; y: number; max: number; tall: number; still: string; poses: Poses; element: Element; role: Role; color: number; /** Đánh xa: phóng phép chứ không lao tới */ far: boolean; /** Cú bật lùi đang diễn, và lúc nó xong */ reel?: Phaser.Tweens.TweenChain; steady?: Promise<void> }
const PLACES = [[610, 590], [540, 760], [430, 540], [340, 670], [250, 800]]

export class BattleScene extends Phaser.Scene {
  private info!: BattleData
  private units = new Map<number, Unit>()
  private finished = false
  private step!: IteratorResult<Ask, BattleResult>
  private marks: Phaser.GameObjects.Text[] = []
  /** 0 là đứng giữa màn hình, 1 là nhích lên chừa chỗ cho bảng chọn chiêu */
  private lift = 0
  private portrait = false
  private speed = 1
  private bg?: Phaser.GameObjects.Image
  /** Lớp gần ống kính: cụm đất góc trái, góc phải, hình rủ góc phải, góc trái */
  private near: Phaser.GameObjects.Image[] = []

  constructor() { super('battle') }
  init(data: BattleData) { this.info = data; this.units.clear(); this.marks = []; this.lift = 0; this.finished = false; this.step = data.fight.next(); this.bg = undefined }

  async create() {
    // Phaser đặt lại timeScale mỗi lần mở màn.
    this.tweens.timeScale = this.speed
    this.portrait = this.scale.height > this.scale.width
    this.cameras.main.setBackgroundColor('#b9cfae')
    this.scale.on('resize', this.fit, this)
    this.events.once('shutdown', () => this.scale.off('resize', this.fit, this))
    const { team, enemies, maxHp, field, rivals } = this.info
    const [ours, theirs, guests] = await Promise.all([
      Promise.all(team.map(d => d && ensure(this, discipleKey(d), DISCIPLE_H))),
      Promise.all(enemies.map(e => ensure(this, monsterName(e), e.boss ? undefined : MONSTER_H))),
      Promise.all((rivals?.team ?? []).map(d => d && ensure(this, discipleKey(d), DISCIPLE_H))),
      ensure(this, field), ensure(this, foreground('near', field)), ensure(this, foreground('ru', field)),
      ...[...team, ...(rivals?.team ?? [])].flatMap(d => [d?.artifact, d?.weapon]).map(a => a && ensure(this, gearArt(a))),
      ...[...team, ...(rivals?.team ?? [])].map(d => d?.spirit && ensure(this, `spirit-${d.spirit.kind}`, 256, 256)),
      ...[...team, ...(rivals?.team ?? [])].map(d => d && haloName(d)).map(n => n && ensure(this, n)),
      ...FX.map(n => ensure(this, `fx-${n}`, FX_H)),
    ])
    if (this.finished) return
    this.bg = this.add.image(800, 0, field).setOrigin(0.5, HORIZON).setDepth(-1)
    // Nằm dưới tên và thanh máu (2000) để không che chúng.
    this.near = [['near', 0, 1], ['near', 1, 1], ['ru', 1, 0], ['ru', 0, 0]].map(([kind, x, y], i) =>
      this.add.image(0, 0, foreground(kind as 'near' | 'ru', field)).setOrigin(x as number, y as number).setFlipX(x === 1).setDepth(1900).setTint(0xd6cabd))
    if (!calm) this.near.slice(2).forEach((img, i) => this.tweens.add({ targets: img, angle: { from: -1.2, to: 1.2 }, duration: 2600 + i * 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }))
    shadeTexture(this)
    glowTexture(this)
    this.fit()
    team.forEach((d, i) => d && this.addUnit(i, ours[i]!, 0.56 * DISCIPLE_H, maxHp[i]!, d.name, d.element, d.role, d))
    enemies.forEach((e, i) => this.addUnit(5 + i, theirs[i], (e.boss ? 0.85 : 0.52) * MONSTER_H, e.hp, e.name, e.element, e.role))
    rivals?.team.forEach((d, i) => d && this.addUnit(5 + i, guests[i]!, 0.56 * DISCIPLE_H, rivals.maxHp[i]!, d.name, d.element, d.role, d, true))
    for (const [i, d] of [...team, ...(rivals?.team ?? [])].entries()) {
      const u = this.units.get(i)
      if (d && u) void loadPoses(this, d, DISCIPLE_H, ['strike', 'skill', 'hurt']).then(p => { u.poses = p })
    }
    enemies.forEach((e, i) => {
      const u = this.units.get(5 + i)!
      void ensure(this, `${monsterName(e)}-hurt`, (e.boss ? 2 : 1) * MONSTER_H * 1.25).then(hurt => { u.poses = { hurt } })
    })
    warm((Object.keys(SOUNDS) as Sound[]).filter(n => /-|^(crit|cover|thunder|poison|charge|rage|guard|stun|reflect|fall|boom)$/.test(n)))
    void this.replay()
  }

  private fit() {
    const { width, height } = this.scale, cam = this.cameras.main
    if (!cam || !this.bg) return
    const zoom = this.portrait ? Math.min(width / 920, height / 1000) : Math.min(width / 1300, height / 820)
    // Màn dọc còn thừa nhiều đất phía trước nên hạ cảnh xuống.
    const eye = this.portrait ? 440 + 240 * this.lift : 530 + 110 * this.lift
    cam.setZoom(zoom).centerOn(800, eye)
    // Chân trời nằm sau lưng hàng xa nhất; phóng vừa đủ để phủ kín, dư 3% cho lúc rung màn hình.
    const line = this.portrait ? 400 : 480, half = height / zoom / 2, wide = width / zoom
    this.bg.setY(line).setScale(1.03 * Math.max(wide / this.bg.width, (line - eye + half) / (HORIZON * this.bg.height), (eye + half - line) / ((1 - HORIZON) * this.bg.height)))
    const hang = this.portrait ? wide * 0.42 : 260
    const left = 800 - wide / 2 - 16, right = 800 + wide / 2 + 16, top = eye - half - 10, bottom = eye + half + 10
    // Cụm đất chỉ được cao tới ngang chân người đứng thấp nhất, kẻo che người.
    const feet = this.portrait ? 882 : 800, ground = Math.min(this.portrait ? wide * 0.9 : 330, (bottom - feet + 5) / (1 - headTop(this.near[0])))
    this.near.forEach((img, i) => img.setPosition(i === 1 || i === 2 ? right : left, i < 2 ? bottom : top).setScale([ground, ground * 0.8, hang, hang * 0.7][i] / img.width))
  }

  private addUnit(pos: number, key: string, tall: number, max: number, name: string, element: Element, role: Role, gear?: Pick<Disciple, 'artifact' | 'weapon' | 'spirit' | 'level'>, flip = false) {
    // Màn dọc: dồn hai phe lại gần và giãn theo chiều cao để nhân vật đủ lớn.
    const [wide, low] = PLACES[pos % 5]
    // Hàng gần to hơn hàng xa khoảng 15%.
    tall *= 0.93 + ((low - 540) / 260) * 0.14
    const px = this.portrait ? 800 - (800 - wide) * 0.7 : wide
    const x = pos < 5 ? px : 1600 - px, y = this.portrait ? 440 + (low - 540) * 1.7 : low
    const img = this.add.image(x, y, key).setOrigin(0.5, 0.94).setDepth(y).setFlipX(flip)
    const scale = tall / img.height, color = Phaser.Display.Color.HexStringToColor(ELEMENT_COLOR[element]).color
    img.setScale(scale)
    const aura = this.add.ellipse(x, y - 2, tall * 0.62, tall * 0.2, color, 0.35).setStrokeStyle(4, color).setDepth(0)
    const shade = this.add.image(x, y - 2, 'shade').setDisplaySize(tall * 0.8, tall * 0.26).setDepth(0.5)
    const top = y - tall * (0.94 - headTop(img)) - 12
    const label = this.add.text(x, top - 8, name, { fontFamily: '"Be Vietnam Pro"', fontSize: '15px', fontStyle: 'bold', color: '#1e1b1a', stroke: '#f7f1df', strokeThickness: 4 }).setOrigin(0.5, 1).setDepth(2000).setResolution(2)
    const frame = this.add.rectangle(x, top, 104, 11, 0x1e1b1a).setDepth(2000)
    const bar = this.add.rectangle(x - 50, top, 100, 7, pos < 5 ? 0x6fa84f : 0xc9543b).setOrigin(0, 0.5).setDepth(2001)
    const relic = gear?.artifact ? this.add.image(x + (flip ? 58 : -58), y - tall * 0.55, gearArt(gear.artifact)).setDisplaySize(40, 40).setDepth(y + 1) : undefined
    if (relic && !calm) this.tweens.add({ targets: relic, y: relic.y - 14, angle: 12, duration: 900 + pos * 70, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    const weapon = gear?.weapon ? this.add.image(this.portrait ? Phaser.Math.Clamp(x + (flip ? 80 : -80), 372, 1228) : x + (flip ? 80 : -80), y - tall * 0.84, gearArt(gear.weapon)).setDisplaySize(54, 54).setFlipX(flip).setDepth(y - 1) : undefined
    if (weapon && !calm) this.tweens.add({ targets: weapon, y: weapon.y + 10, angle: -8, duration: 1100 + pos * 60, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    const spirit = gear?.spirit ? this.add.image(x + (flip ? 1 : -1) * tall * 0.36, y + 6, `spirit-${gear.spirit.kind}@256`).setOrigin(0.5, 0.97).setDepth(y + 1).setFlipX(flip) : undefined
    spirit?.setScale(tall * 0.42 / spirit.height)
    if (spirit && !calm) this.tweens.add({ targets: spirit, scaleY: spirit.scaleY * 1.06, duration: 480 + pos * 50, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    const ring = gear && haloName(gear), halo = ring ? this.add.image(x, y, ring).setDisplaySize(tall * 1.05, tall * 1.05).setAlpha(0.8).setDepth(y - 2) : undefined
    if (halo && !calm) this.tweens.add({ targets: halo, angle: 360, duration: 60000, repeat: -1 })
    this.units.set(pos, { img, bar, frame, label, aura, halo, shade, relic, weapon, spirit, x, y, max, tall, still: key, poses: {}, element, role, color, far: role === 'phap' || role === 'y' })
    if (!calm) this.tweens.add({ targets: img, scaleY: scale * 1.025, duration: 700 + pos * 40, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
  }

  /** Bóng đi theo người khi lao lên, nhưng nằm yên trên đất khi người nhảy. Khí tượng thì luôn ở sau lưng. */
  update() {
    for (const u of this.units.values()) {
      u.shade.x = u.img.x
      u.halo?.setPosition(u.img.x, u.img.y - u.tall * 0.5)
    }
  }

  private pose(u: Unit, name?: Pose) { u.img.setTexture((name && u.poses[name]) || u.still) }
  private tween = (cfg: Phaser.Types.Tweens.TweenBuilderConfig) => new Promise<void>(done => { this.tweens.add({ ...cfg, onComplete: () => done() }) })
  /** Lao tới một chỗ, bóng bám theo dưới chân. */
  private dash(u: Unit, x: number, y: number, duration: number, ease: string) {
    this.tweens.add({ targets: u.shade, y: y - 2, duration, ease })
    return this.tween({ targets: u.img, x, y, duration, ease })
  }
  setSpeed(x: number) { this.speed = x; this.tweens.timeScale = x }

  private float(u: Unit, text: string, color: string, size: number) {
    const t = this.add.text(u.x + Phaser.Math.Between(-22, 22), u.y - u.tall * 0.7, text, { fontFamily: FONT, fontSize: `${size}px`, fontStyle: 'bold', color, stroke: '#1e1b1a', strokeThickness: 6 }).setOrigin(0.5).setDepth(3000).setResolution(2)
    this.tweens.add({ targets: t, y: t.y - 60, alpha: { from: 1, to: 0 }, duration: 900, ease: 'Quad.easeIn', onComplete: () => t.destroy() })
  }
  /** size và up tính theo chiều cao nhân vật. */
  private fx(u: Unit, name: typeof FX[number], size: number, flip = false, up = 0.45, fade = 480) {
    const img = this.add.image(u.x, u.y - u.tall * up, `fx-${name}@${FX_H}`).setDisplaySize(u.tall * size, u.tall * size).setFlipX(flip).setDepth(2500)
    this.tweens.add({ targets: img, alpha: 0, scale: img.scale * (calm ? 1 : 1.2), duration: fade, ease: 'Quad.easeIn', onComplete: () => img.destroy() })
    return img
  }
  private light = (x: number, y: number, w: number, h: number, color: number, angle = 0) =>
    this.add.image(x, y, 'glow').setDisplaySize(w, h).setAngle(angle).setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(2600)
  /** Ánh sáng của đòn trúng: quầng màu ngũ hành và tia trắng xé ngang người theo hướng chém. Phép thì hai tia bắt chéo. */
  private flash(u: Unit, by: Unit, dir: number, heavy: boolean) {
    if (calm) return
    const x = u.x, y = u.y - u.tall * 0.45, size = u.tall * (heavy ? 1.9 : 1.3)
    const halo = this.light(x, y, size, size, by.color)
    this.tweens.add({ targets: halo, alpha: 0, scale: halo.scale * 1.4, duration: 260, onComplete: () => halo.destroy() })
    for (const angle of by.far ? [-38, 38] : [-38 * dir]) {
      const ray = this.light(x, y, size * 0.3, u.tall * 0.16, 0xffffff, angle)
      this.tweens.chain({ targets: ray, onComplete: () => ray.destroy(), tweens: [
        { displayWidth: size * 1.7, duration: 80, ease: 'Quad.easeOut' },
        { displayHeight: 2, alpha: 0, duration: 200, ease: 'Quad.easeIn' },
      ] })
    }
  }
  /** Cầu phép bay tới mục tiêu: từ tay người ra đòn, hoặc từ trên trời xuống. */
  private async bolt(from: Unit, to: Unit, dir: number, sky = false) {
    const x = sky ? to.x - dir * 170 : from.img.x + dir * from.tall * 0.35, y = sky ? to.y - to.tall - 330 : from.img.y - from.tall * 0.5, end = to.y - to.tall * 0.45
    const angle = Phaser.Math.RadToDeg(Math.atan2(end - y, to.x - x)), size = from.tall * 0.4
    const parts = [this.light(x, y, size * 2.4, size, from.color, angle), this.light(x, y, size, size * 0.5, 0xffffff, angle)]
    await this.tween({ targets: parts, x: to.x, y: end, duration: 190, ease: 'Sine.easeIn' })
    for (const p of parts) p.destroy()
  }
  /** Mưa phép: mỗi địch một cầu chính, thêm hai cầu nhỏ rơi quanh cho dày. Bật giảm chuyển động thì chỉ có cầu chính. */
  private rain(from: Unit, to: Unit, dir: number) {
    if (!calm) for (const [dx, delay] of [[-70, 70], [60, 130]]) {
      const x = to.x + dx, y = to.y - to.tall * 0.1, drop = this.light(x - dir * 150, y - 480, 100, 26, from.color, dir * 72)
      this.tweens.add({ targets: drop, x, y, delay, duration: 170, ease: 'Sine.easeIn', onComplete: () => drop.destroy() })
    }
    return this.bolt(from, to, dir, true)
  }
  /** Tia Xuyên tâm: vụt dài ra tới mục tiêu rồi tắt dần sau khi trúng. */
  private async beam(from: Unit, to: Unit, dir: number) {
    const x = from.img.x + dir * from.tall * 0.3, y = from.img.y - from.tall * 0.5, dx = to.x + dir * 60 - x, dy = to.y - to.tall * 0.45 - y
    const parts = [[70, from.color], [22, 0xffffff]].map(([h, color]) => this.light(x + dx / 2, y + dy / 2, Math.hypot(dx, dy) * 1.25, h, color, Phaser.Math.RadToDeg(Math.atan2(dy, dx))))
    for (const p of parts) {
      const full = p.displayHeight
      p.displayHeight = 2
      this.tweens.chain({ targets: p, onComplete: () => p.destroy(), tweens: [{ displayHeight: full, duration: 150, ease: 'Quad.easeIn' }, { displayHeight: 1, alpha: 0, duration: 260, ease: 'Quad.easeOut' }] })
    }
    await this.tween({ targets: from.img, x: from.img.x, duration: 160 })
  }
  /** Ba mũi kim bay thẳng tới mục tiêu. */
  private async needles(from: Unit, to: Unit, dir: number) {
    const x = from.img.x + dir * from.tall * 0.35, y = from.img.y - from.tall * 0.5, end = to.y - to.tall * 0.45, size = from.tall * 0.85
    const img = this.add.image(x, y, `fx-needles@${FX_H}`).setDisplaySize(size, size).setFlipX(dir < 0).setDepth(2600).setRotation(Math.atan2(end - y, to.x - x) + (dir < 0 ? Math.PI : 0))
    await this.tween({ targets: img, x: to.x, y: end, duration: 190, ease: 'Sine.easeIn' })
    img.destroy()
  }
  /** Hình trải trên mặt đất quanh chân: trận đồ, vòng chấn động. flat là độ dẹt. */
  private floor(u: Unit, name: 'array' | 'quake' | 'lotus', size: number, flat: number, fade: number) {
    const w = u.tall * size, img = this.add.image(u.img.x, u.y - 4, `fx-${name}@${FX_H}`).setDisplaySize(w, w * flat).setDepth(name === 'lotus' ? u.y - 1 : 1), { scaleX, scaleY } = img
    if (name === 'array') {
      const shine = this.light(img.x, img.y, w * 1.15, w * 0.5, u.color).setDepth(0.9)
      this.tweens.add({ targets: shine, alpha: 0, delay: 170, duration: fade, onComplete: () => shine.destroy() })
    }
    if (!calm) this.tweens.add({ targets: img, scaleX: { from: scaleX * 0.35, to: scaleX }, scaleY: { from: scaleY * 0.35, to: scaleY }, duration: 170, ease: 'Quad.easeOut' })
    this.tweens.add({ targets: img, alpha: 0, delay: 170, duration: fade, ease: 'Quad.easeIn', onComplete: () => img.destroy() })
  }
  /** Cự kiếm rơi từ trời cùng lúc người lao tới, cắm xuống rồi tan. */
  private skySword(u: Unit) {
    const h = u.tall * 1.7, land = u.y - h * 0.42, img = this.add.image(u.x, calm ? land : land - 520, `fx-sword@${FX_H}`).setDisplaySize(h, h).setDepth(2550)
    this.tweens.chain({ targets: img, onComplete: () => img.destroy(), tweens: [{ y: land, duration: 130, ease: 'Quad.easeIn' }, { alpha: 0, delay: 180, duration: 260 }] })
  }
  /** Kiếm khí quét ngang cả hàng, đi từ trước mặt người chém ra sau lưng địch. */
  private sweep(prey: Unit[], dir: number) {
    const mid = (f: (u: Unit) => number) => prey.reduce((sum, u) => sum + f(u), 0) / prey.length, x = mid(u => u.x), y = mid(u => u.y - u.tall * 0.4), size = prey[0].tall * 1.8
    const img = this.add.image(x - dir * (calm ? 0 : 170), y, `fx-sweep@${FX_H}`).setDisplaySize(size, size).setFlipX(dir < 0).setDepth(2550)
    this.tweens.add({ targets: img, x: x + dir * (calm ? 0 : 150), alpha: { from: 1, to: 0 }, duration: 380, ease: 'Quad.easeOut', onComplete: () => img.destroy() })
  }
  /** Đốm linh khí xanh bay lên quanh người vừa được chữa. */
  private motes(u: Unit) {
    if (calm) return
    for (let i = 0; i < 7; i++) {
      const size = 12 + (i % 3) * 8, m = this.light(u.x + (i - 3) * u.tall * 0.1, u.y - u.tall * (0.05 + (i % 3) * 0.12), size, size, 0x9dff9a)
      this.tweens.add({ targets: m, y: m.y - u.tall * 0.6, x: m.x + (i % 2 ? 12 : -12), alpha: 0, delay: i * 35, duration: 620, ease: 'Sine.easeOut', onComplete: () => m.destroy() })
    }
  }
  /** Trúng đòn: khựng lại lóe trắng, đổi dáng, bật lùi rồi mới về chỗ. */
  private struck(u: Unit, dir: number, heavy: boolean) {
    u.reel?.stop()
    this.pose(u, 'hurt')
    const push = heavy ? 62 : 38
    if (!calm) u.img.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL)
    u.steady = new Promise(done => {
      u.reel = this.tweens.chain({ targets: u.img, tweens: [
        { x: u.x + dir * push, angle: dir * 5, delay: 45, duration: 80, ease: 'Quad.easeOut', onStart: () => u.img.clearTint() },
        { x: u.x, angle: 0, delay: 130, duration: 120, ease: 'Sine.easeInOut' },
      ], onComplete: () => { this.pose(u); done() } })
    })
  }

  /** Chừa chỗ cho bảng chọn chiêu ở phía dưới. */
  makeRoom() { if (!this.lift) this.tweens.add({ targets: this, lift: 1, duration: 250, onUpdate: () => this.fit() }) }

  /** Đánh số các mục tiêu và cho chạm thẳng vào; danh sách rỗng thì dọn hết. */
  mark(targets: number[], pick: (pos: number) => void) {
    for (const m of this.marks) m.destroy()
    for (const u of this.units.values()) u.img.off('pointerdown').disableInteractive()
    this.marks = targets.flatMap((pos, i) => {
      const u = this.units.get(pos)
      if (!u) return []
      u.img.setInteractive({ useHandCursor: true }).once('pointerdown', () => pick(pos))
      const m = this.add.text(u.x, u.label.y - u.label.height - 2, `${i + 1}`, { fontFamily: '"Be Vietnam Pro"', fontSize: '26px', fontStyle: 'bold', color: '#1e1b1a', backgroundColor: '#efa94f', padding: { x: 11, y: 2 } }).setOrigin(0.5, 1).setDepth(3100).setResolution(2)
      if (!calm) this.tweens.add({ targets: m, y: m.y - 8, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
      return [m]
    })
  }

  /** Cập nhật thanh máu, hết máu thì ngã về phía dir. */
  private drop(u: Unit, hp: number, dir: number) {
    u.bar.width = 100 * (hp / u.max)
    if (hp > 0) return
    play('fall')
    this.tweens.killTweensOf(u.img)
    u.img.clearTint()
    this.tweens.add({ targets: u.img, alpha: 0, angle: dir * 60, x: `+=${dir * 70}`, duration: 450, ease: 'Quad.easeOut' })
    for (const part of [u.bar, u.frame, u.label, u.aura, u.halo, u.shade, u.relic, u.weapon, u.spirit]) part?.setVisible(false)
  }

  private async replay() {
    const { fight, ask, land } = this.info
    let round = 0, shown = 0
    play('start')
    await this.tween({ targets: this.cameras.main, alpha: { from: 0, to: 1 }, duration: 350 })
    for (;;) {
     const { events } = this.step.value
     while (shown < events.length) {
      const e = events[shown++]
      if (this.finished) return
      if (e.round !== round) this.info.onRound((round = e.round))
      if (e.kind === 'land') {
        play(land === 'kiep' ? 'thunder' : land === 'dam' ? 'poison' : land === 'quen' ? 'y-thuong' : 'hit-hoa')
        for (const h of e.hits) {
          const u = this.units.get(h.target)!
          if (h.status === 'cured') { this.fx(u, 'heal', 0.8); this.float(u, 'Quên rồi', '#cfe8ff', 26) }
          else if (h.status) { this.fx(u, 'poison', 0.7); this.float(u, h.status === 'warded' ? 'Kháng độc' : 'Trúng độc', h.status === 'warded' ? '#b8f09a' : '#c9a0ff', 24) }
          else if (land === 'kiep') { this.fx(u, 'thunder', 1.5, false, 0.7); this.float(u, `Sét ${h.amount}`, '#ffe08a', 30) }
          else this.float(u, `Nóng ${h.amount}`, '#ffb35c', 24)
          this.drop(u, h.hp, h.target < 5 ? -1 : 1)
        }
        await this.tween({ targets: this.cameras.main, alpha: 1, duration: 320 })
        continue
      }
      const src = this.units.get(e.source)!, foe = e.kind === 'attack' || e.kind === 'skill' || e.kind === 'burst'
      const dir = e.source < 5 ? 1 : -1
      // Vừa bị đánh lùi thì đứng vững đã rồi mới tới lượt mình.
      await src.steady
      if (e.kind === 'charge') {
        play('charge')
        this.float(src, 'Vận chiêu!', '#ffb35c', 34)
        this.fx(src, 'charge', 1.3)
        await this.tween({ targets: src.img, alpha: 0.6, duration: 130, yoyo: true, repeat: 2 })
        continue
      }
      if (e.kind === 'rage') {
        play('rage')
        this.float(src, 'Nổi giận!', '#ff7a5c', 36)
        this.fx(src, 'rage', 1.4)
        await this.tween({ targets: src.img, x: src.x + 6, duration: 80, yoyo: true, repeat: 4 })
        continue
      }
      if (e.kind === 'poison') {
        const [h] = e.hits
        play('poison')
        this.fx(src, 'poison', 0.8)
        this.float(src, `Độc ${h.amount}`, '#c9a0ff', 28)
        this.drop(src, h.hp, -dir)
        await this.tween({ targets: src.img, x: src.x + 5, duration: 60, yoyo: true, repeat: 1 })
        continue
      }
      if (e.kind === 'stun') {
        play('stun')
        this.float(src, 'Choáng!', '#cfe6ff', 30)
        this.fx(src, 'stun', 0.75, false, 0.9)
        await this.tween({ targets: src.img, x: src.x + 7, duration: 55, yoyo: true, repeat: 3 })
        continue
      }
      if (e.title || e.kind !== 'attack') this.float(src, e.title ? `${e.title}!` : e.kind === 'brace' ? 'Thủ thế!' : e.kind === 'guard' ? 'Khiêu khích!' : e.kind === 'burst' ? 'Bộc phát!' : e.kind === 'heal' ? 'Hồi xuân!' : 'Tuyệt kỹ!', '#ffe08a', 28)
      src.img.setDepth(1500)
      if (e.kind !== 'brace') this.pose(src, e.kind === 'attack' ? 'strike' : 'skill')
      const prey = e.hits.filter(h => h.type === 'damage').map(h => this.units.get(h.target)!), heavy = e.kind !== 'attack', move = moveOf(e, src.role)
      // Tiếng xuất chiêu kêu ngay lúc ra tay, tiếng ngũ hành để dành lúc trúng.
      play(move ?? (e.kind === 'burst' ? 'boom' : 'guard'))
      if (move === 'phap-tuyet') this.floor(src, 'array', 2.3, 0.42, 420)
      if (move === 'y-tuyet') this.floor(src, 'lotus', 1.9, 1, 520)
      if (move === 'the-tuyet') this.fx(src, 'bell', 1.35, false, 0.5, 620).setAlpha(0.75)
      if (move === 'kiem-tuyet') prey.forEach(u => this.skySword(u))
      if (foe && (src.far || e.kind === 'burst')) {
        await this.dash(src, src.x + dir * 40, src.y, 90, 'Quad.easeOut')
        if (e.kind !== 'burst') await Promise.all(prey.map(u => move === 'phap-tuyet' ? this.rain(src, u, dir) : move === 'phap-phu' ? this.beam(src, u, dir) : move === 'y-phu' ? this.needles(src, u, dir) : this.bolt(src, u, dir)))
      } else if (foe) {
        // Áp sát người gần nhất; đánh nhiều người thì đứng ngang giữa họ.
        const reach = Math.min(...prey.map(u => dir * u.x - (src.tall + u.tall) * 0.3))
        await this.dash(src, dir * Math.max(reach, dir * src.x), prey.reduce((sum, u) => sum + u.y, 0) / prey.length, 130, 'Quad.easeIn')
      }
      else await this.tween({ targets: src.img, y: src.y - 22, duration: 110, yoyo: true })
      if (e.kind === 'brace') this.fx(src, 'guard', 1)
      if (prey.length) play(`hit-${src.element}`)
      if (move === 'kiem-phu') this.sweep(prey, dir)
      if (move === 'the-thuong' || move === 'the-phu') for (const u of prey) this.floor(u, 'quake', move === 'the-phu' ? 1.6 : 1, 1, 260)
      for (const h of e.hits) {
        const u = this.units.get(h.target)!
        if (h.type === 'cover') { play('cover'); this.fx(u, 'guard', 0.7); this.float(u, `Đỡ ${h.amount}`, '#ffe0a8', 28) }
        else if (h.type === 'reflect') { play('reflect'); this.fx(u, 'reflect', 0.9, h.target < 5); this.float(u, `Phản ${h.amount}`, '#d9b8ff', 28) }
        else if (h.type === 'damage') {
          if (e.kind === 'burst') this.fx(u, 'burst', 1.3)
          else if (heavy || !src.far) {
            const cut = this.fx(u, heavy ? 'slash-big' : 'slash', heavy ? 1.4 : 1, dir < 0, 0.45, 280)
            if (!calm) this.tweens.add({ targets: cut, angle: { from: -55 * dir, to: 0 }, duration: 110, ease: 'Quad.easeOut' })
          }
          this.fx(u, `hit-${src.element}`, heavy ? 1.15 : 0.8, dir < 0, 0.45, 420)
          if (h.adv > 0) play('crit')
          this.flash(u, src, dir, heavy)
          this.float(u, `${h.adv > 0 ? 'Khắc! ' : ''}${h.amount}`, h.adv > 0 ? '#ff9a4d' : h.adv < 0 ? '#c9c4ba' : '#ffffff', h.adv > 0 ? 36 : 30)
          if (h.status === 'poisoned') this.fx(u, 'poison', 0.6, false, 0.9)
          if (h.status === 'warded') this.float(u, 'Kháng độc', '#b8f09a', 24)
          this.struck(u, dir, heavy)
        } else {
          this.fx(u, e.kind === 'guard' ? 'taunt' : 'heal', 1)
          if (h.amount) this.motes(u)
          if (h.amount) this.float(u, `${h.status ? 'Giải độc ' : ''}+${h.amount}`, '#b8f09a', 30)
        }
        this.drop(u, h.hp, dir)
      }
      if (foe && !calm) this.cameras.main.shake(heavy ? 160 : 80, heavy ? 0.006 : 0.002)
      // Lớp gần lệch nhiều hơn nền cho ra chiều sâu; fit() đặt lại đúng chỗ, kẻo hai cú rung chồng nhau làm trôi dần.
      if (foe && heavy && !calm) this.tweens.add({ targets: this.near, x: '+=14', y: '+=9', duration: 40, yoyo: true, repeat: 1, onComplete: () => this.fit() })
      // Giữ thế một nhịp cho đòn có sức nặng.
      if (foe) await this.tween({ targets: this.cameras.main, alpha: 1, duration: heavy ? 130 : 80 })
      // Người ra đòn có thể vừa gục vì bị phản đòn, khi đó để yên cho ngã.
      if (!src.bar.visible) continue
      if (foe) await this.dash(src, src.x, src.y, 140, 'Quad.easeOut')
      src.img.setDepth(src.y)
      this.pose(src)
      await this.tween({ targets: src.img, x: src.x, duration: 40 })
     }
     if (this.finished) return
     if (this.step.done) break
     const u = this.units.get(this.step.value.pos)!
     u.aura.setFillStyle(0xffe08a, 0.85).setScale(1.25)
     const said = await ask(this.step.value)
     if (this.finished) return
     u.aura.setFillStyle(u.aura.strokeColor, 0.35).setScale(1)
     this.step = fight.next(said)
    }
    const { win } = this.step.value
    for (const [pos, u] of this.units) if (pos < 5 === win && u.img.alpha === 1) this.tweens.add({ targets: u.img, y: u.y - 26, duration: 200, yoyo: true, repeat: 2 })
    await this.tween({ targets: this.cameras.main, alpha: 1, duration: 1000 })
    this.finish()
  }
  finish() {
    if (this.finished) return
    this.finished = true
    // Bỏ qua giữa chừng thì phần còn lại đệ tử tự đánh.
    let step = this.step
    while (!step.done) step = this.info.fight.next()
    this.info.onDone(step.value)
  }
}
