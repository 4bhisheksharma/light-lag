import { between } from './kit/maths.ts'
import { degree, mellow } from './kit/instruments.ts'
import { soothe } from './kit/music.ts'
import { everyBeat, hiss, play, setUpSound, tone, whenSoundStarts, type Desk } from './kit/sound.ts'

setUpSound({ tail: 5.4, brightness: 0.24 })

/** The beep at each end of a transmission, as heard on the Apollo recordings: 2,525 Hz to start and 2,475 Hz to stop. */
function beep({ ctx, fx, room }: Desk, freq: number, when: number, gain: number) {
  const osc = ctx.createOscillator()
  osc.frequency.value = freq
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, when)
  env.gain.linearRampToValueAtTime(gain, when + 0.03)
  env.gain.setValueAtTime(gain, when + 0.13)
  env.gain.linearRampToValueAtTime(0, when + 0.18)
  const send = ctx.createGain()
  send.gain.value = 0.5
  osc.connect(env)
  env.connect(fx)
  env.connect(send).connect(room)
  osc.start(when)
  osc.stop(when + 0.2)
}

const scale = [0, 2, 4, 7, 9]

/** Plays the text itself: every letter has its own pitch. */
function spell(desk: Desk, text: string, base: number, when: number, options: { pan: number; gain: number; room: number }) {
  let at = when
  for (const letter of text.slice(0, 28)) {
    if (letter !== ' ') {
      const freq = base * 2 ** ((scale[letter.charCodeAt(0) % 5] + 12 * (letter.charCodeAt(0) % 2)) / 12)
      tone(desk, { ...options, freq, when: at, attack: 0.018, decay: 0.2 })
    }
    at += 0.07
  }
  return at
}

/** When the last message has finished leaving, so that an instant answer waits for it. */
let leaving = 0

export const send = (text: string) =>
  play((desk) => {
    const now = desk.ctx.currentTime + 0.02
    hiss(desk, { colour: 'pink', freq: 700, q: 0.4, gain: 0.03, attack: 0.2, decay: 1.6, when: now })
    beep(desk, 2525, now, 0.006)
    const end = spell(desk, text, 262, now + 0.24, { pan: -0.35, gain: 0.05, room: 0.6 })
    beep(desk, 2475, end + 0.06, 0.006)
    leaving = end + 0.5
    // And away it goes.
    tone(desk, { freq: 196, to: 784, gain: 0.045, attack: 0.4, decay: 1.1, when: end + 0.1, pan: 0.3, room: 1 })
  })

export const landed = (pitch: number) =>
  play((desk) => mellow(desk, { freq: pitch, gain: 0.07, pan: 0.6, room: 1 }, 2.6))

export const received = (text: string, pitch: number) =>
  play((desk) => {
    const now = Math.max(desk.ctx.currentTime + 0.02, leaving)
    hiss(desk, { colour: 'pink', freq: 900, to: 500, q: 0.4, gain: 0.05, attack: 0.3, decay: 1.4, when: now })
    beep(desk, 2525, now + 0.16, 0.006)
    const end = spell(desk, text, pitch, now + 0.42, { pan: 0.25, gain: 0.05, room: 0.7 })
    ;[0, 2, 4].forEach((step, i) => mellow(desk, { freq: degree(-9, scale, step), gain: 0.07, when: end + 0.05 + i * 0.16, room: 0.9 }, 2.6))
  })

export const choose = (pitch: number) =>
  play((desk) => {
    mellow(desk, { freq: pitch, gain: 0.07, room: 0.8 }, 1.2)
    mellow(desk, { freq: pitch * 1.5, gain: 0.04, room: 0.8, when: desk.ctx.currentTime + 0.14 }, 1.6)
  })

/** Open space: very slow chords, and now and then a whistler, the falling note that lightning makes on a radio. */
export const startMusic = () =>
  whenSoundStarts((desk) => {
    const music = soothe(desk, {
      root: -21,
      chords: [
        [0, 7, 14, 18],
        [-5, 7, 11, 16],
        [-3, 4, 11, 18],
        [-7, 5, 12, 16],
      ],
      slow: 11.5,
      gain: 0.046,
      hum: 0.055,
      air: 0.02,
      glow: { gain: 0.022, rest: [2.6, 6] },
      open: 0.5,
    })
    const whistlers = everyBeat(
      desk,
      () => between(Math.random, 24, 46),
      (when, count) => {
        if (count) tone(desk, { freq: 1500, to: 420, gain: 0.004, attack: 0.5, decay: 2.6, when, pan: between(Math.random, -0.7, 0.7), room: 1.4, out: desk.bed })
      },
    )
    return () => {
      music.stop()
      whistlers()
    }
  })
