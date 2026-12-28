import type { Target } from './sky.ts'

type Colour = [number, number, number]

/** How a world is drawn: a real map wrapped round a ball, lit from one side. */
export interface Look {
  map: string
  /** The three half-widths of the ball. Most are round. */
  shape?: Colour
  /** How far its axis leans to the side, and towards us, in degrees. */
  roll?: number
  lean?: number
  /** Which longitude faces us first, and how many degrees it turns in a second. */
  start?: number
  turn?: number
  /** Air: its colour, and how thick it is from 0 to 1. */
  air?: [...Colour, number]
  /** How much the ground catches the light. */
  rough?: number
  /** Rings, from this many radii out to that many. */
  rings?: { map?: string; colour?: [...Colour, number]; from: number; to: number }
  /** Shines by itself, in this colour. */
  star?: Colour
  /** Softens the map, so its spots become bigger. Other suns use it with the map of ours. */
  blur?: number
}

export type World = 'earth' | Target

/** Everything round enough to turn. The rest are pictures. */
export const looks: Partial<Record<World, Look>> = {
  earth: { map: 'earth', roll: -14, lean: 16, start: 84, turn: 1.6, air: [0.45, 0.72, 1, 0.75], rough: 0.5 },
  moon: { map: 'moon', roll: -8, lean: -4, start: 0, turn: 0, rough: 1.4 },
  sun: { map: 'sun', roll: 7, lean: 6, start: 40, turn: 1.6, star: [1, 0.78, 0.42] },
  mercury: { map: 'mercury', roll: 4, lean: 5, start: 60, turn: 1.4, rough: 1.5 },
  venus: { map: 'venus', roll: -3, lean: 4, start: 20, turn: -2.4, air: [1, 0.88, 0.62, 0.7] },
  mars: { map: 'mars', roll: -22, lean: 12, start: -70, turn: 2, air: [1, 0.72, 0.52, 0.32], rough: 1 },
  ceres: { map: 'ceres', roll: 6, lean: 8, start: 30, turn: 2, rough: 1.4 },
  jupiter: { map: 'jupiter', shape: [1, 0.935, 1], roll: -6, lean: 4, start: -48, turn: 3, air: [1, 0.86, 0.7, 0.26] },
  europa: { map: 'europa', roll: -10, lean: 8, start: 150, turn: 1.8, rough: 0.8, air: [0.9, 0.95, 1, 0.12] },
  saturn: { map: 'saturn', shape: [1, 0.902, 1], roll: -16, lean: 20, turn: 3, air: [1, 0.9, 0.68, 0.24], rings: { map: 'ring', from: 1.24, to: 2.27 } },
  titan: { map: 'titan', roll: -12, lean: 14, turn: 1.6, air: [1, 0.72, 0.36, 0.95] },
  uranus: { map: 'uranus', roll: 82, lean: 24, turn: 2, air: [0.72, 0.95, 1, 0.5], rings: { colour: [0.72, 0.86, 0.92, 0.34], from: 1.99, to: 2.006 } },
  neptune: { map: 'neptune', roll: -24, lean: 14, start: 20, turn: 2.6, air: [0.45, 0.7, 1, 0.6] },
  pluto: { map: 'pluto', roll: 12, lean: 10, start: 18, turn: 1.4, rough: 0.7, air: [0.55, 0.72, 1, 0.3] },
  haumea: { map: 'haumea', shape: [1.16, 0.74, 0.8], roll: -14, lean: 12, start: 0, turn: 16, rough: 1, rings: { colour: [0.8, 0.86, 1, 0.3], from: 1.86, to: 1.9 } },
  makemake: { map: 'makemake', roll: 10, lean: 6, start: 60, turn: 2, rough: 1 },
  sirius: { map: 'sun', roll: 20, lean: 6, turn: 5, star: [0.74, 0.86, 1], blur: 3.4 },
  betelgeuse: { map: 'sun', shape: [1.03, 0.97, 1], roll: -30, lean: 10, start: 120, turn: 1, star: [1, 0.44, 0.16], blur: 3 },
  eris: { map: 'eris', roll: -10, lean: 8, start: 100, turn: 1.8, rough: 0.9 },
}

/** How far from its middle a world's picture reaches, in radii: the rings and the glow need room. */
export const reachOf = ({ rings, star }: Look) => (rings ? Math.max(rings.to * 1.02, 1.3) : star ? 2.1 : 1.28)

/** How a picture sits on the page, in units of the room there is for it. */
export interface Frame {
  /** Half the width of the picture. */
  half: number
  /** Where a message meets it. */
  edge: number
  /** Moves the picture, so that a comet's head and not its tail is in the middle. */
  shift?: [number, number]
  /** How much of it must stay on the screen to the right of its middle. */
  room: number
}

const pictures: Partial<Record<World, Frame>> = {
  station: { half: 1.4, edge: 0.8, room: 1.44 },
  webb: { half: 1.35, edge: 0.85, room: 1.4 },
  voyager: { half: 1.6, edge: 0.55, shift: [-0.3, -0.3], room: 1.34 },
  voyager2: { half: 1.6, edge: 0.5, shift: [-0.35, -0.25], room: 1.3 },
  newhorizons: { half: 1.25, edge: 0.95, room: 1.05 },
  halley: { half: 1.75, edge: 0.3, shift: [0.55, 0.6], room: 1.5 },
  proxima: { half: 1.45, edge: 1.05, room: 1.24 },
  trappist: { half: 1.5, edge: 1, room: 1.28 },
  sagittarius: { half: 1.75, edge: 0.95, room: 1.6 },
  andromeda: { half: 1.75, edge: 0.75, room: 1.4 },
}

export function frameOf(id: World): Frame {
  const look = looks[id]
  if (!look) return pictures[id] ?? { half: 1, edge: 1, room: 1 }
  // Rings and glowing edges take up room, so what's inside them is drawn a little smaller.
  const size = look.star ? 0.86 : look.rings ? (look.rings.map ? 0.8 : 0.84) : 1
  const half = size * reachOf(look)
  return { half, edge: size, room: Math.min(1.5, Math.max(1.02, half * 0.84)) }
}
