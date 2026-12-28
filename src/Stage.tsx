import { useEffect, useMemo, useRef, useState } from 'react'
import { spin } from './globe.ts'
import { eachFrame } from './kit/frame.ts'
import { clamp } from './kit/maths.ts'
import { frameOf, looks, type Frame, type World } from './looks.ts'
import { along, phaseOf, type Message } from './messages.ts'
import { distance, LIGHT, type Target } from './sky.ts'
import { YEAR } from './words.ts'

export interface Pulse {
  id: number
  end: 'here' | 'there'
}

interface Spot {
  x: number
  y: number
  r: number
}

/** Earth goes in the bottom left corner and the other place at the top right, whatever the shape of the screen. `clear` is where the words end. */
function arrange(width: number, height: number, clear: number, frame: Frame) {
  let here: Spot
  let there: Spot
  if (width > 500 && width > height * 1.15) {
    const low = height < 420
    const r = Math.min(width * 0.14, height * 0.25)
    here = { x: r * 0.95, y: height - r * 0.72, r }
    const R = Math.min(width * 0.12, height * (low ? 0.24 : 0.2))
    there = { x: low ? width - R * Math.max(1.4, frame.room) : width * 0.76, y: low ? height * 0.36 : R + height * 0.05, r: R }
  } else {
    const r = Math.min(width * 0.22, height * 0.19)
    here = { x: r * 0.8, y: height - r * 0.95, r }
    const R = Math.min(width * 0.23, height * 0.19)
    // On a tall screen the words come first, and the other place hangs below them.
    const low = Math.max(height * 0.42, here.y - r - R * 0.75)
    there = { x: width - R * frame.room, y: clamp(clear + R * 0.95, height * 0.42, low), r: R }
  }
  const angle = Math.atan2(there.y - here.y, there.x - here.x)
  const gap = 14
  const near = here.r + gap
  const far = there.r * frame.edge + gap
  const from = { x: here.x + Math.cos(angle) * near, y: here.y + Math.sin(angle) * near }
  const to = { x: there.x - Math.cos(angle) * far, y: there.y - Math.sin(angle) * far }
  return { here, there, angle, from, to, length: Math.max(1, Math.hypot(to.x - from.x, to.y - from.y)) }
}

/** What one ring stands for, in seconds, chosen so there are always a handful of them. */
const steps: Array<[number, string]> = [
  [0.0001, 'a ten-thousandth of a second'],
  [0.1, 'a tenth of a second'],
  [1, 'one second'],
  [30, '30 seconds'],
  [60, 'one minute'],
  [300, 'five minutes'],
  [1200, '20 minutes'],
  [3600, 'one hour'],
  [86400, 'one day'],
  [YEAR / 4000, 'three months'],
  [YEAR / 1000, 'one year'],
  [YEAR / 100, 'ten years'],
  [YEAR / 10, 'a hundred years'],
  [YEAR, 'a thousand years'],
  [YEAR * 100, 'a hundred thousand years'],
]

function ringsFor(target: Target) {
  const way = distance(target, Date.now()) / LIGHT
  const [step, name] = steps.find(([seconds]) => way / seconds <= 28) ?? steps[steps.length - 1]
  return { count: way / step, name }
}

/** Three short curves leaning the way they are going, like the mark for a wireless signal. */
function wave(x: number, y: number, angle: number) {
  const behind = 25
  const cx = x - Math.cos(angle) * behind
  const cy = y - Math.sin(angle) * behind
  return [25, 16, 7]
    .map((r) => {
      const point = (a: number) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`
      return `M${point(angle - 0.75)}A${r} ${r} 0 0 1 ${point(angle + 0.75)}`
    })
    .join('')
}

/** A world. The still picture is there at once, and a turning one fades in over it. */
function Body({ id, spot, frame }: { id: World; spot: Spot; frame: Frame }) {
  const box = useRef<HTMLDivElement>(null)
  const [here, setHere] = useState(false)

  useEffect(() => {
    const look = looks[id]
    if (!look) return
    const canvas = document.createElement('canvas')
    box.current!.append(canvas)
    const stop = spin(canvas, look, () => canvas.classList.add('live'))
    return () => {
      stop?.()
      canvas.remove()
    }
  }, [id])

  const half = spot.r * frame.half
  const [dx, dy] = frame.shift ?? [0, 0]
  return (
    <div className={`body ${id === 'earth' ? 'here' : 'there'}`} data-ready={here} ref={box} style={{ left: spot.x - half + dx * spot.r, top: spot.y - half + dy * spot.r, width: half * 2, height: half * 2 }}>
      <img src={`${import.meta.env.BASE_URL}bodies/${id}.webp`} alt="" onLoad={() => setHere(true)} />
    </div>
  )
}

const earth = frameOf('earth')

interface Props {
  target: Target
  /** How far down the words at the top reach, in pixels. */
  clear: number
  messages: Message[]
  now: number
  pulses: Pulse[]
  onPulseEnd: (id: number) => void
}

export function Stage({ target, clear, messages, now, pulses, onPulseEnd }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLParagraphElement>(null)
  const waves = useRef(new Map<number, SVGPathElement>())
  const [size, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }))
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])

  const frame = useMemo(() => frameOf(target), [target])
  const plan = useMemo(() => arrange(size.width, size.height, clear, frame), [size, clear, frame])
  const rings = useMemo(() => ringsFor(target), [target])
  const flying = messages.filter((message) => message.to === target && phaseOf(message, now) !== 'done')
  const latest = flying[flying.length - 1]

  useEffect(() => {
    if (!size.width) return
    return eachFrame(() => {
      const time = Date.now()
      for (const message of flying) {
        const path = waves.current.get(message.id)
        if (!path) continue
        const phase = phaseOf(message, time)
        const at = along(message, time)
        const out = phase === 'out'
        const x = plan.from.x + (plan.to.x - plan.from.x) * at
        const y = plan.from.y + (plan.to.y - plan.from.y) * at
        path.setAttribute('d', wave(x, y, out ? plan.angle : plan.angle + Math.PI))
        path.classList.toggle('back', !out)
        if (message === latest && label.current) {
          const { offsetWidth: w, offsetHeight: h } = label.current
          label.current.style.transform = `translate(${clamp(x - w + 4, 10, size.width - w - 10)}px, ${y - h - 24}px)`
          label.current.textContent = out ? message.text : 'Reply'
          label.current.classList.toggle('back', !out)
        }
      }
    })
  })

  const ring = ({ x, y, r }: Spot, edge: number) => ({ left: x - r * edge, top: y - r * edge, width: r * edge * 2, height: r * edge * 2 })
  const gap = plan.length / rings.count

  return (
    <div className="stage" ref={box}>
      {size.width > 0 && (
        <>
          <svg className="lines" width={size.width} height={size.height} aria-hidden="true">
            <g className="rings">
              {Array.from({ length: Math.ceil(rings.count) }, (_, i) => (
                <circle key={i} cx={plan.here.x} cy={plan.here.y} r={plan.here.r + 14 + (i + 1) * gap} />
              ))}
            </g>
            <line className="way" x1={plan.from.x} y1={plan.from.y} x2={plan.to.x} y2={plan.to.y} />
          </svg>
          <Body id="earth" spot={plan.here} frame={earth} />
          <Body key={target} id={target} spot={plan.there} frame={frame} />
          <svg className="lines" width={size.width} height={size.height} aria-hidden="true">
            {flying.map((message) => (
              <path
                key={message.id}
                className="wave"
                ref={(path) => {
                  if (path) waves.current.set(message.id, path)
                  else waves.current.delete(message.id)
                }}
              />
            ))}
          </svg>
          {pulses.map(({ id, end }) => (
            <span key={id} className="pulse" data-end={end} style={end === 'here' ? ring(plan.here, 1) : ring(plan.there, frame.edge)} onAnimationEnd={() => onPulseEnd(id)} />
          ))}
          {latest && <p className="riding" ref={label} aria-hidden="true" />}
          <p className="scale" style={{ left: plan.here.x + plan.here.r * 1.15 + 10 }}>
            One ring is {rings.name}
          </p>
        </>
      )}
    </div>
  )
}
