import { useEffect, useMemo, useRef, useState } from 'react'
import { Earth, Globe } from './Globe.tsx'
import { eachFrame } from './kit/frame.ts'
import { clamp, seeded } from './kit/maths.ts'
import { along, phaseOf, type Message } from './messages.ts'
import { distance, LIGHT, type Target } from './sky.ts'

export interface Pulse {
  id: number
  end: 'here' | 'there'
}

interface Spot {
  x: number
  y: number
  r: number
}

/** Earth goes in the bottom left corner and the other place at the top right, whatever the shape of the screen. */
function arrange(width: number, height: number) {
  let here: Spot
  let there: Spot
  if (width > 500 && width > height * 1.15) {
    const small = height < 420
    const r = Math.min(width * 0.13, height * 0.23)
    here = { x: r * 0.95, y: height - r * 0.7, r }
    const R = Math.min(width * 0.12, height * (small ? 0.24 : 0.2))
    there = { x: small ? width - R * 1.25 : width * 0.76, y: small ? height * 0.36 : R + height * 0.05, r: R }
  } else {
    const r = Math.min(width * 0.19, height * 0.17)
    here = { x: r * 0.85, y: height - r * 0.95, r }
    const R = Math.min(width * 0.22, height * 0.19)
    there = { x: width - R * 1.02, y: Math.max(height * 0.4, 118 + R), r: R }
  }
  const angle = Math.atan2(there.y - here.y, there.x - here.x)
  const gap = 14
  const from = { x: here.x + Math.cos(angle) * (here.r + gap), y: here.y + Math.sin(angle) * (here.r + gap) }
  const to = { x: there.x - Math.cos(angle) * (there.r + gap), y: there.y - Math.sin(angle) * (there.r + gap) }
  return { here, there, angle, from, to, length: Math.max(1, Math.hypot(to.x - from.x, to.y - from.y)) }
}

/** What one ring stands for, in seconds, chosen so there are always a handful of them. */
const steps: Array<[number, string]> = [
  [0.1, 'a tenth of a second'],
  [1, 'one second'],
  [30, '30 seconds'],
  [60, 'one minute'],
  [300, 'five minutes'],
  [1200, '20 minutes'],
  [3600, 'one hour'],
  [86400, 'one day'],
  [7889400, 'three months'],
]

function ringsFor(target: Target) {
  const way = distance(target, Date.now()) / LIGHT
  const [step, name] = steps.find(([seconds]) => way / seconds <= 26) ?? steps[steps.length - 1]
  return { count: way / step, name }
}

const random = seeded('stars')
const stars = Array.from({ length: 70 }, () => ({ x: random() * 100, y: random() * 100, r: 0.5 + random() ** 3 * 1.5, o: 0.35 + random() * 0.6 }))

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

interface Props {
  target: Target
  messages: Message[]
  now: number
  pulses: Pulse[]
  onPulseEnd: (id: number) => void
}

export function Stage({ target, messages, now, pulses, onPulseEnd }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLParagraphElement>(null)
  const waves = useRef(new Map<number, SVGPathElement>())
  const [size, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }))
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])

  const plan = useMemo(() => arrange(size.width, size.height), [size])
  const rings = useMemo(() => ringsFor(target), [target])
  const flying = messages.filter((message) => message.to === target && phaseOf(message, now) !== 'done')
  const latest = flying.at(-1)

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

  const spot = ({ x, y, r }: Spot) => ({ left: x - r, top: y - r, width: r * 2, height: r * 2 })
  const gap = plan.length / rings.count

  return (
    <div className="stage" ref={box}>
      {size.width > 0 && (
        <>
          <svg className="sky" width={size.width} height={size.height} aria-hidden="true">
            {stars.map(({ x, y, r, o }, i) => (
              <circle key={i} cx={`${x}%`} cy={`${y}%`} r={r} opacity={o} fill="#fff" />
            ))}
            <g className="rings">
              {Array.from({ length: Math.ceil(rings.count) }, (_, i) => (
                <circle key={i} cx={plan.here.x} cy={plan.here.y} r={plan.here.r + 14 + (i + 1) * gap} />
              ))}
            </g>
            <line className="way" x1={plan.from.x} y1={plan.from.y} x2={plan.to.x} y2={plan.to.y} />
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
          <div className="body here" style={spot(plan.here)}>
            <Earth />
          </div>
          <div className="body there" key={target} style={spot(plan.there)}>
            <Globe of={target} />
          </div>
          {pulses.map(({ id, end }) => (
            <span key={id} className="pulse" data-end={end} style={spot(plan[end])} onAnimationEnd={() => onPulseEnd(id)} />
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
