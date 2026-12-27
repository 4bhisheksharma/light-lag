import { between, pick } from './kit/maths.ts'
import { degree, pad } from './kit/instruments.ts'
import { everyBeat, hiss, loopNoise, play, setUpSound, tone, whenSoundStarts, type Desk } from './kit/sound.ts'

setUpSound({ tail: 4.2, brightness: 0.5 })

/** The beep at each end of a transmission, as heard on the Apollo recordings: 2,525 Hz to start and 2,475 Hz to stop. */
function beep({ ctx, fx, room }: Desk, freq: number, when: number, gain: number) {
  const osc = ctx.createOscillator()
  osc.frequency.value = freq
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, when)
  env.gain.linearRampToValueAtTime(gain, when + 0.008)
  env.gain.setValueAtTime(gain, when + 0.17)
  env.gain.linearRampToValueAtTime(0, when + 0.18)
  const send = ctx.createGain()
  send.gain.value = 0.2
  osc.connect(env)
  env.connect(fx)
  env.connect(send).connect(room)
  osc.start(when)
  osc.stop(when + 0.2)
}

const scale = [0, 2, 4, 7, 9]

/** Plays the text itself: every letter has its own pitch. */
function spell(desk: Desk, text: string, base: number, when: number, options: { pan: number; type: OscillatorType; gain: number; room: number }) {
  let at = when
  for (const letter of text.slice(0, 28)) {
    if (letter !== ' ') {
      const freq = base * 2 ** ((scale[letter.charCodeAt(0) % 5] + 12 * (letter.charCodeAt(0) % 2)) / 12)
      tone(desk, { ...options, freq, when: at, attack: 0.002, decay: 0.07 })
    }
    at += 0.052
  }
  return at
}

export const send = (text: string) =>
  play((desk) => {
    const now = desk.ctx.currentTime + 0.02
    hiss(desk, { colour: 'pink', freq: 1800, q: 0.5, gain: 0.03, attack: 0.02, decay: 1.3, when: now })
    beep(desk, 2525, now, 0.022)
    const end = spell(desk, text, 523, now + 0.24, { pan: -0.35, type: 'triangle', gain: 0.085, room: 0.3 })
    beep(desk, 2475, end + 0.06, 0.022)
    // And away it goes.
    tone(desk, { freq: 240, to: 1500, gain: 0.05, attack: 0.25, decay: 0.7, when: end + 0.1, pan: 0.3, room: 0.9 })
  })

export const landed = (pitch: number) =>
  play((desk) => tone(desk, { freq: pitch * 2, gain: 0.05, attack: 0.004, decay: 1.4, pan: 0.6, room: 0.9 }))

export const received = (text: string, pitch: number) =>
  play((desk) => {
    const now = desk.ctx.currentTime + 0.02
    hiss(desk, { colour: 'white', freq: 2600, to: 1100, q: 0.6, gain: 0.075, attack: 0.05, decay: 0.9, when: now })
    beep(desk, 2525, now + 0.16, 0.018)
    const end = spell(desk, text, pitch, now + 0.42, { pan: 0.25, type: 'square', gain: 0.034, room: 0.5 })
    ;[0, 2, 4].forEach((step, i) => tone(desk, { freq: degree(-9, scale, step + 5), gain: 0.08, attack: 0.005, decay: 1.6, when: end + 0.05 + i * 0.09, room: 0.6 }))
  })

export const choose = (pitch: number) =>
  play((desk) => {
    tone(desk, { freq: pitch, gain: 0.07, attack: 0.004, decay: 0.5, room: 0.6 })
    tone(desk, { freq: pitch * 1.5, gain: 0.04, attack: 0.004, decay: 0.7, room: 0.6, when: desk.ctx.currentTime + 0.07 })
  })

/** Open space: slow chords, a little static, and now and then a whistler, the sound lightning makes on a radio. */
export const startMusic = () =>
  whenSoundStarts((desk) => {
    const { ctx, bed } = desk
    const noise = loopNoise(desk, 'pink')
    const band = ctx.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = 1400
    band.Q.value = 0.5
    const level = ctx.createGain()
    level.gain.setValueAtTime(0, ctx.currentTime)
    level.gain.linearRampToValueAtTime(0.012, ctx.currentTime + 4)
    noise.connect(band).connect(level).connect(bed)

    const chords = [
      [-33, -21, -14, -10],
      [-28, -21, -12, -5],
      [-31, -19, -12, -8],
      [-26, -19, -14, -7],
    ].map((steps) => steps.map((step) => 440 * 2 ** (step / 12)))
    const stop = everyBeat(
      desk,
      () => 7.5,
      (when, count) => {
        pad(desk, chords[count % chords.length], { when, gain: 0.05, length: 12, dark: 620, room: 0.5, out: bed })
        for (let i = 0; i < 2; i++) {
          if (Math.random() < 0.75)
            tone(desk, { freq: degree(3, scale, pick(Math.random, [0, 2, 3, 4, 5, 7])), gain: 0.022, attack: 0.02, decay: 3.2, when: when + between(Math.random, 1, 6), pan: between(Math.random, -0.8, 0.8), room: 1, out: bed })
        }
        if (count % 3 === 2) tone(desk, { freq: 4200, to: 700, gain: 0.006, attack: 0.1, decay: 1.8, when: when + 3, pan: between(Math.random, -0.7, 0.7), room: 0.8, out: bed })
      },
      1,
    )
    return () => {
      stop()
      noise.stop()
    }
  })
