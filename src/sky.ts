/**
 * Where things are. The planets follow NASA's short formulas (ssd.jpl.nasa.gov/planets/approx_pos.html).
 * Everything else is fitted to positions from NASA's Horizons service, and is good for ten years or more.
 */

export const LIGHT = 299792.458
const AU = 149597870.7
const LIGHT_YEAR = 9.4607304725808e12
const DEGREE = Math.PI / 180

/** Size of the orbit in AU, how stretched it is, tilt, where the planet is, where it is nearest the Sun, where it crosses our plane. */
type Orbit = [number, number, number, number, number, number]

/** Each orbit in the year 2000, then how much it changes in a century. */
const orbits = {
  earth: [
    [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0],
    [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
  ],
  mercury: [
    [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593],
    [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
  ],
  venus: [
    [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255],
    [0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418],
  ],
  mars: [
    [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891],
    [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
  ],
  jupiter: [
    [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909],
    [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
  ],
  saturn: [
    [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448],
    [-0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
  ],
  uranus: [
    [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503],
    [-0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589],
  ],
  neptune: [
    [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574],
    [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664],
  ],
  pluto: [
    [39.48211675, 0.2488273, 17.14001206, 238.92903833, 224.06891629, 110.30393684],
    [-0.00031596, 0.0000517, 0.00004818, 145.20780515, -0.04062942, -0.01183482],
  ],
  ceres: [
    [2.76634229, 0.07941098, 10.583892, 159.593298, 152.468798, 80.174035],
    [0, 0, 0, 7824.118586, 0, 0],
  ],
  eris: [
    [67.72241025, 0.44038047, 44.134509, 20.934931, 187.331058, 35.925414],
    [0, 0, 0, 64.594522, 0, 0],
  ],
  haumea: [
    [43.28691466, 0.19131277, 28.204007, 192.592602, 360.964903, 121.958573],
    [0, 0, 0, 126.403573, 0, 0],
  ],
  makemake: [
    [45.67312028, 0.15592135, 28.983861, 155.944419, 375.371211, 79.5302],
    [0, 0, 0, 116.62812, 0, 0],
  ],
  halley: [
    [17.87154281, 0.96724677, 162.307788, 236.375061, 169.633418, 58.366854],
    [0, 0, 0, 476.48719, 0, 0],
  ],
} satisfies Record<string, [Orbit, Orbit]>

type Orbiting = Exclude<keyof typeof orbits, 'earth'>
type Point = [number, number, number]

const centuries = (ms: number) => (ms / 86400000 + 2440587.5 - 2451545) / 36525

/** A planet's place around the Sun, in AU. */
function around(planet: keyof typeof orbits, T: number): Point {
  const [start, rate] = orbits[planet]
  const [a, e, tilt, L, near, node] = start.map((value, i) => value + rate[i] * T)
  const mean = (((L - near) % 360) + 360) % 360
  const M = mean * DEGREE
  // Very stretched orbits have to start from the far end, or this doesn't settle.
  let E = e > 0.8 ? Math.PI : M + e * Math.sin(M)
  for (let i = 0; i < 14; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E))
  const x = a * (Math.cos(E) - e)
  const y = a * Math.sqrt(1 - e * e) * Math.sin(E)
  const w = (near - node) * DEGREE
  const O = node * DEGREE
  const I = tilt * DEGREE
  const [cw, sw, cO, sO, cI, sI] = [Math.cos(w), Math.sin(w), Math.cos(O), Math.sin(O), Math.cos(I), Math.sin(I)]
  return [
    (cw * cO - sw * sO * cI) * x + (-sw * cO - cw * sO * cI) * y,
    (cw * sO + sw * cO * cI) * x + (-sw * sO + cw * cO * cI) * y,
    sw * sI * x + cw * sI * y,
  ]
}

/** Where the probes were at the start of 2027 in AU, and how far they go in a year. */
const probes = {
  voyager: [[-32.27298, -137.54783, 99.51762], [-0.43641, -2.87133, 2.07385]],
  voyager2: [[40.11362, -105.96063, -90.30459], [0.88675, -1.97029, -2.38698]],
  newhorizons: [[21.12912, -62.93923, 2.31663], [1.11912, -2.63277, 0.1036]],
} satisfies Record<string, [Point, Point]>
const newYear = Date.UTC(2027, 0, 1)

/** The probes coast, and the Sun still holds them back a little. */
function coast(probe: keyof typeof probes, ms: number): Point {
  const [from, speed] = probes[probe]
  const years = (ms - newYear) / 31557600000
  const pull = -39.478 / Math.hypot(...from) ** 3
  return from.map((x, i) => x + speed[i] * years + (pull * x * years ** 2) / 2) as Point
}

/** Moons of other planets: how far out in AU, the angle at the start of 2027, degrees a day, and two directions in the plane of the orbit. */
const moons = {
  europa: { of: 'jupiter', far: 0.00448595, start: 224.4281, turn: 101.374728, u: [0.90743, -0.42021, 0], v: [0.41999, 0.90696, 0.03224] },
  titan: { of: 'saturn', far: 0.00817078, start: 130.9104, turn: 22.5769665, u: [-0.98175, 0.19018, 0], v: [-0.16841, -0.86936, 0.4646] },
} satisfies Record<string, { of: Orbiting; far: number; start: number; turn: number; u: Point; v: Point }>

function circling(moon: keyof typeof moons, ms: number): Point {
  const { of, far, start, turn, u, v } = moons[moon]
  const angle = (start + turn * ((ms - newYear) / 86400000)) * DEGREE
  return around(of, centuries(ms)).map((x, i) => x + far * (Math.cos(angle) * u[i] + Math.sin(angle) * v[i])) as Point
}

/** Things whose distance hardly changes, in km. The Space Station is taken to be overhead. */
const fixed = {
  station: 420,
  webb: 1540000,
  proxima: 4.2465 * LIGHT_YEAR,
  sirius: 8.6 * LIGHT_YEAR,
  trappist: 40.7 * LIGHT_YEAR,
  betelgeuse: 550 * LIGHT_YEAR,
  sagittarius: 26700 * LIGHT_YEAR,
  andromeda: 2500000 * LIGHT_YEAR,
}

/** The Moon's orbit is pulled about by the Sun. These are the largest of those pulls, in km. */
function moon(T: number) {
  const D = 297.8501921 + 445267.1114034 * T
  const S = 357.5291092 + 35999.0502909 * T
  const M = 134.9633964 + 477198.8675055 * T
  const F = 93.272095 + 483202.0175233 * T
  const cos = (angle: number) => Math.cos(angle * DEGREE)
  return (
    385000.56 -
    20905.355 * cos(M) -
    3699.111 * cos(2 * D - M) -
    2955.968 * cos(2 * D) -
    569.925 * cos(2 * M) +
    246.158 * cos(2 * D - 2 * M) -
    204.586 * cos(2 * D - S) -
    170.733 * cos(2 * D + M) -
    152.138 * cos(2 * D - S - M) -
    129.62 * cos(S - M) +
    108.743 * cos(D) +
    104.755 * cos(S + M) +
    79.661 * cos(M - 2 * F) +
    48.888 * cos(S)
  )
}

export type Target = 'moon' | 'sun' | Orbiting | keyof typeof probes | keyof typeof moons | keyof typeof fixed

const isIn = <T extends object>(table: T, key: PropertyKey): key is keyof T => key in table

/** Kilometres from Earth at a moment in time. */
export function distance(target: Target, ms: number): number {
  if (isIn(fixed, target)) return fixed[target]
  const T = centuries(ms)
  if (target === 'moon') return moon(T)
  const there = target === 'sun' ? [0, 0, 0] : isIn(probes, target) ? coast(target, ms) : isIn(moons, target) ? circling(target, ms) : around(target, T)
  const here = around('earth', T)
  return Math.hypot(there[0] - here[0], there[1] - here[1], there[2] - here[2]) * AU
}
