import * as THREE from 'three'

// The printed card inside the badge holder is drawn on a 2D canvas and used
// as a texture, so any photo can be dropped in without touching the 3D code.

export const CARD_W = 1000
export const CARD_H = 1300

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

/** True when the image has a transparent background (a cut-out portrait). */
function hasTransparentEdges(img: HTMLImageElement): boolean {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 64
  const ctx = c.getContext('2d')!
  ctx.drawImage(img, 0, 0, 64, 64)
  const d = ctx.getImageData(0, 0, 64, 64).data
  const corners = [0, 63, 63 * 64, 63 * 64 + 63]
  return corners.every((p) => d[p * 4 + 3] < 20)
}

function paintBackground(ctx: CanvasRenderingContext2D) {
  // Cool grey-blue studio wall, like the reference card
  const g = ctx.createLinearGradient(0, 0, CARD_W, CARD_H)
  g.addColorStop(0, '#d5dde1')
  g.addColorStop(0.55, '#b9c6cd')
  g.addColorStop(1, '#a3b2ba')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  // Soft light blotches
  const blobs: [number, number, number, string][] = [
    [0.2, 0.25, 520, 'rgba(255,255,255,0.35)'],
    [0.85, 0.7, 460, 'rgba(120,140,155,0.25)'],
    [0.55, 0.95, 420, 'rgba(255,255,255,0.18)'],
  ]
  for (const [x, y, r, c] of blobs) {
    const rg = ctx.createRadialGradient(x * CARD_W, y * CARD_H, 0, x * CARD_W, y * CARD_H, r)
    rg.addColorStop(0, c)
    rg.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = rg
    ctx.fillRect(0, 0, CARD_W, CARD_H)
  }
}

function paintWordmark(ctx: CanvasRenderingContext2D, text: string, alpha: number) {
  ctx.save()
  ctx.fillStyle = `rgba(255,255,255,${alpha})`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  let size = 250
  ctx.font = `800 ${size}px "Plus Jakarta Sans", system-ui, sans-serif`
  while (ctx.measureText(text).width > CARD_W * 0.84 && size > 60) {
    size -= 6
    ctx.font = `800 ${size}px "Plus Jakarta Sans", system-ui, sans-serif`
  }
  ctx.letterSpacing = '-6px'
  ctx.fillText(text, CARD_W / 2, 300)
  ctx.restore()
}

/** Drawn when no photo is available yet: a neutral portrait silhouette. */
function paintSilhouette(ctx: CanvasRenderingContext2D) {
  ctx.save()
  const cx = CARD_W / 2
  const g = ctx.createLinearGradient(0, 380, 0, CARD_H)
  g.addColorStop(0, '#2a2f35')
  g.addColorStop(1, '#14171a')
  ctx.fillStyle = g
  // shoulders
  ctx.beginPath()
  ctx.moveTo(cx - 420, CARD_H)
  ctx.bezierCurveTo(cx - 400, 930, cx - 260, 860, cx - 120, 840)
  ctx.lineTo(cx + 120, 840)
  ctx.bezierCurveTo(cx + 260, 860, cx + 400, 930, cx + 420, CARD_H)
  ctx.closePath()
  ctx.fill()
  // neck
  ctx.fillRect(cx - 70, 700, 140, 170)
  // head
  ctx.beginPath()
  ctx.ellipse(cx, 590, 150, 180, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.fillStyle = 'rgba(20,24,28,0.55)'
  ctx.font = '600 34px "DM Sans", system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('your photo goes here', cx, CARD_H - 60)
  ctx.restore()
}

function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, top = 0) {
  const areaH = CARD_H - top
  const s = Math.max(CARD_W / img.width, areaH / img.height)
  const w = img.width * s
  const h = img.height * s
  ctx.drawImage(img, (CARD_W - w) / 2, top + (areaH - h) * 0.35, w, h)
}

function drawCutout(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  // Fill the card width with the person, head starting just under the
  // wordmark, and let the body run off the bottom edge like a portrait.
  const s = (CARD_W * 0.96) / img.width
  const w = img.width * s
  const h = img.height * s
  const top = CARD_H * 0.19
  ctx.save()
  ctx.shadowColor = 'rgba(20,30,40,0.25)'
  ctx.shadowBlur = 40
  ctx.drawImage(img, (CARD_W - w) / 2, Math.max(top, CARD_H - h), w, h)
  ctx.restore()
}

export async function makeFrontTexture(photo: string, wordmark: string): Promise<THREE.CanvasTexture> {
  await document.fonts?.ready
  const canvas = document.createElement('canvas')
  canvas.width = CARD_W
  canvas.height = CARD_H
  const ctx = canvas.getContext('2d')!

  const img = await loadImage(photo)
  paintBackground(ctx)

  if (!img) {
    paintWordmark(ctx, wordmark, 0.85)
    paintSilhouette(ctx)
  } else if (hasTransparentEdges(img)) {
    paintWordmark(ctx, wordmark, 0.85)
    drawCutout(ctx, img)
  } else {
    drawCover(ctx, img)
    const fade = ctx.createLinearGradient(0, 0, 0, 420)
    fade.addColorStop(0, 'rgba(10,12,14,0.35)')
    fade.addColorStop(1, 'rgba(10,12,14,0)')
    ctx.fillStyle = fade
    ctx.fillRect(0, 0, CARD_W, 420)
    paintWordmark(ctx, wordmark, 0.9)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

export function makeBackTexture(name: string, line: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = CARD_W
  canvas.height = CARD_H
  const ctx = canvas.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, CARD_W, CARD_H)
  g.addColorStop(0, '#f4f6f8')
  g.addColorStop(1, '#dfe4e8')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  ctx.fillStyle = 'rgba(30,35,40,0.22)'
  ctx.textAlign = 'left'
  ctx.font = '700 46px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillText(name.toUpperCase(), 80, CARD_H - 150)
  ctx.font = '500 32px "DM Sans", system-ui, sans-serif'
  ctx.fillText(line, 80, CARD_H - 95)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}
