import { useEffect, useRef } from 'react'
import { fitCanvas } from './kit/frame.ts'
import { between, clamp, lerp, seeded, smooth } from './kit/maths.ts'

/** Smooth random hills, for the clouds of stars in the Milky Way. */
function hills(seed: string) {
  const random = seeded(seed)
  const heights = Array.from({ length: 4096 }, random)
  const at = (x: number, y: number) => heights[((x & 63) + (y & 63) * 64) & 4095]
  const once = (x: number, y: number) => {
    const [i, j] = [Math.floor(x), Math.floor(y)]
    const [u, v] = [smooth(x - i), smooth(y - j)]
    return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v)
  }
  return (x: number, y: number) => {
    let sum = 0
    for (let level = 0, size = 1, share = 0.5; level < 5; level++, size *= 2.03, share *= 0.5) sum += once(x * size + level * 17, y * size + level * 9) * share
    return sum
  }
}

/** A dark sky with a faint Milky Way, painted once for each size of screen. */
function paint(c: CanvasRenderingContext2D, width: number, height: number, ratio: number) {
  c.setTransform(ratio, 0, 0, ratio, 0, 0)
  c.clearRect(0, 0, width, height)
  const long = Math.hypot(width, height)
  const [ax, ay] = [width * -0.05, height * 0.42]
  const lean = Math.atan2(height * 0.62, width * 1.1)
  /** Distance from the middle of the Milky Way, and how far along it. */
  const from = (x: number, y: number) => {
    const [dx, dy] = [x - ax, y - ay]
    return [(dy * Math.cos(lean) - dx * Math.sin(lean)) / long, (dx * Math.cos(lean) + dy * Math.sin(lean)) / long]
  }

  const cloud = hills('milky way')
  const step = 6
  const small = document.createElement('canvas')
  small.width = Math.ceil(width / step)
  small.height = Math.ceil(height / step)
  const s = small.getContext('2d')!
  const pixels = s.createImageData(small.width, small.height)
  for (let y = 0, i = 0; y < small.height; y++) {
    for (let x = 0; x < small.width; x++, i += 4) {
      const [off, along] = from(x * step, y * step)
      const puff = cloud(along * 7 + 3, off * 9 + 5)
      const bent = off + (puff - 0.48) * 0.1
      const band = Math.exp(-((bent / 0.085) ** 2))
      // Dust hides the stars behind it, in dark lanes along the middle.
      const dust = Math.exp(-(((bent + 0.008) / 0.026) ** 2)) * clamp(cloud(along * 13, off * 30 + 40) * 2.6 - 0.75)
      const glow = band * (0.35 + puff) * (1 - dust * 0.85)
      const warm = Math.exp(-((bent / 0.045) ** 2))
      pixels.data[i] = lerp(120, 240, warm)
      pixels.data[i + 1] = lerp(146, 206, warm)
      pixels.data[i + 2] = lerp(255, 226, warm)
      pixels.data[i + 3] = clamp(glow * 0.34) * 255
    }
  }
  s.putImageData(pixels, 0, 0)
  c.imageSmoothingQuality = 'high'
  c.drawImage(small, 0, 0, small.width * step, small.height * step)

  const random = seeded('stars')
  const count = Math.round((width * height) / 1500)
  for (let i = 0; i < count; i++) {
    const x = random() * width
    const y = random() * height
    const inBand = Math.exp(-((from(x, y)[0] / 0.09) ** 2))
    const bright = random() ** 7 * 0.9 + 0.1 + inBand * 0.05
    if (random() > 0.55 + inBand * 0.45) continue
    const r = 0.35 + bright * 1.15
    const heat = random()
    const colour = heat < 0.18 ? '255 214 176' : heat > 0.7 ? '190 212 255' : '255 250 244'
    if (bright > 0.62) {
      const halo = c.createRadialGradient(x, y, 0, x, y, r * 7)
      halo.addColorStop(0, `rgb(${colour} / 0.5)`)
      halo.addColorStop(0.2, `rgb(${colour} / 0.14)`)
      halo.addColorStop(0.5, `rgb(${colour} / 0.035)`)
      halo.addColorStop(1, `rgb(${colour} / 0)`)
      c.fillStyle = halo
      c.fillRect(x - r * 7, y - r * 7, r * 14, r * 14)
    }
    c.fillStyle = `rgb(${colour} / ${clamp(0.28 + bright * 0.8 + between(random, -0.1, 0.1))})`
    c.beginPath()
    c.arc(x, y, r, 0, 7)
    c.fill()
  }
}

/** The stars behind everything. They swing round a little when we turn to look at somewhere else. */
export function Sky({ facing }: { facing: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const c = canvas.getContext('2d')!
    return fitCanvas(canvas, (width, height, ratio) => paint(c, width, height, ratio), 2)
  }, [])
  return (
    <div className="sky" aria-hidden="true">
      <canvas ref={ref} style={{ transform: `translate(${(((facing * 5) % 9) - 4) * 0.9}%, ${(((facing * 7) % 11) - 5) * 0.6}%)` }} />
    </div>
  )
}
