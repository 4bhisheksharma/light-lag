/** Where things are, from NASA's short formulas for the planets (ssd.jpl.nasa.gov/planets/approx_pos.html). */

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
  neptune: [
    [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574],
    [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664],
  ],
  pluto: [
    [39.48211675, 0.2488273, 17.14001206, 238.92903833, 224.06891629, 110.30393684],
    [-0.00031596, 0.0000517, 0.00004818, 145.20780515, -0.04062942, -0.01183482],
  ],
} satisfies Record<string, [Orbit, Orbit]>

type Planet = Exclude<keyof typeof orbits, 'earth'>
type Point = [number, number, number]

const centuries = (ms: number) => (ms / 86400000 + 2440587.5 - 2451545) / 36525

/** A planet's place around the Sun, in AU. */
function around(planet: keyof typeof orbits, T: number): Point {
  const [start, rate] = orbits[planet]
  const [a, e, tilt, L, near, node] = start.map((value, i) => value + rate[i] * T)
  const mean = (((L - near) % 360) + 360) % 360
  const M = mean * DEGREE
  let E = M + e * Math.sin(M)
  for (let i = 0; i < 12; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E))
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

/** Voyager 1 is moving away in a straight line at 3.565 AU a year. NASA had it at exactly one light-day on 18 November 2026. */
const oneLightDay = Date.UTC(2026, 10, 18, 10, 16)
function voyager(ms: number): Point {
  const far = 172.382 + (3.565 * (ms - oneLightDay)) / 31557600000
  const longitude = 255.2 * DEGREE
  const latitude = 35.2 * DEGREE
  return [far * Math.cos(latitude) * Math.cos(longitude), far * Math.cos(latitude) * Math.sin(longitude), far * Math.sin(latitude)]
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

export type Target = 'moon' | 'voyager' | 'proxima' | Planet

/** Kilometres from Earth at a moment in time. */
export function distance(target: Target, ms: number): number {
  const T = centuries(ms)
  if (target === 'moon') return moon(T)
  if (target === 'proxima') return 4.2465 * LIGHT_YEAR
  const there = target === 'voyager' ? voyager(ms) : around(target, T)
  const here = around('earth', T)
  return Math.hypot(there[0] - here[0], there[1] - here[1], there[2] - here[2]) * AU
}
