import { calm, eachFrame } from './kit/frame.ts'
import { reachOf, type Look } from './looks.ts'

/** Draws one world: a map wrapped round a ball, turning slowly in the light of the Sun. */

const vertex = `#version 300 es
in vec2 at;
out vec2 p;
uniform float reach;
void main() {
  p = at * reach;
  gl_Position = vec4(at, 0.0, 1.0);
}`

const fragment = `#version 300 es
precision highp float;
in vec2 p;
out vec4 colour;
uniform mat3 turn;
uniform mat3 lie;
uniform vec3 shape;
uniform vec3 sun;
uniform sampler2D map;
uniform sampler2D strip;
uniform vec2 ring;
uniform vec4 ringColour;
uniform float striped;
uniform vec4 air;
uniform float rough;
uniform float lod;
uniform vec4 star;
uniform float time;

const float PI = 3.14159265;

vec3 ground(vec3 n) {
  vec2 uv = vec2(atan(n.x, n.z) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(n.y, -1.0, 1.0)) / PI);
  return textureLod(map, uv, lod).rgb;
}

float light(vec3 c) {
  return dot(c, vec3(0.3, 0.55, 0.15));
}

vec4 ringAt(float far, float width) {
  if (striped < 0.5 || far < ring.x || far > ring.y) return vec4(0.0);
  // Stripes thinner than a pixel have to blend, or they break up into dots.
  vec4 c = textureLod(strip, vec2((far - ring.x) / (ring.y - ring.x), 0.5), max(0.0, log2(1024.0 * width / (ring.y - ring.x))));
  return vec4(c.rgb * 1.25, c.a);
}

float hash(float n) {
  return fract(sin(n) * 43758.5453);
}

float wander(float x) {
  float i = floor(x);
  float f = fract(x);
  return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f));
}

void main() {
  // A straight line of sight, seen from the ball's own point of view.
  vec3 from = (vec3(p, 6.0) * turn) / shape;
  vec3 way = (vec3(0.0, 0.0, -1.0) * turn) / shape;
  float a = dot(way, way);
  float b = dot(from, way);
  float c = dot(from, from) - 1.0;
  float hit = b * b - a * c;
  float soft = fwidth(hit) + 1e-5;
  float solid = clamp(hit / soft + 0.5, 0.0, 1.0);

  vec3 spot = from + way * (-b - sqrt(max(hit, 0.0))) / a;
  vec3 n = normalize(turn * (spot / shape));
  float high = (turn * (spot * shape)).z;
  float facing = clamp(n.z, 0.0, 1.0);
  float far = length(p);

  vec3 c3 = ground(normalize(spot));
  vec4 result = vec4(0.0);

  if (star.a > 0.0) {
    // Something that shines by itself, with a glow that flickers a little.
    vec3 hot = c3 * mix(star.rgb, vec3(1.0), 0.25) * 1.5;
    // Other suns borrow the pattern of ours, in their own colour.
    if (star.a > 1.0) hot = star.rgb * (0.72 + light(c3) * 0.62) + vec3(pow(light(c3), 2.0) * 0.45);
    hot = mix(hot * mix(star.rgb, vec3(1.0), 0.4), hot, facing) + star.rgb * pow(1.0 - facing, 3.0) * 0.55;
    float angle = atan(p.y, p.x);
    float edge = max(far - 0.985, 0.0);
    float rays = 0.8 + 0.4 * wander(angle * 7.0 + time * 0.09 + 40.0) * wander(angle * 17.0 - time * 0.13 + 90.0) * 1.8;
    float fade = smoothstep(2.05, 1.2, far);
    float glow = (0.62 * exp(-edge * 6.5) + 0.3 * exp(-edge * 2.2) * rays) * fade;
    result = vec4(star.rgb * glow + vec3(1.0, 0.95, 0.85) * 0.25 * exp(-edge * 16.0) * fade, glow);
    result = mix(result, vec4(hot, 1.0), solid);
  } else {
    float lit = dot(n, sun);
    float hard = clamp(lit * 1.5, 0.0, 1.0);
    float gentle = smoothstep(-0.22, 0.85, lit);
    float day = mix(hard, gentle, clamp(air.a * 1.4, 0.0, 1.0));

    if (rough > 0.0) {
      // The ground catches the light where it rises towards the Sun.
      vec3 along = normalize(spot) + (sun * turn) * 0.011;
      day *= clamp(1.0 + (light(c3) - light(ground(normalize(along)))) * rough * 3.2, 0.35, 1.7);
    }
    if (ring.y > 0.0) {
      // The shadow that the rings throw on the ball.
      vec3 up = lie * vec3(0.0, 1.0, 0.0);
      vec3 here = vec3(p, high);
      float t = -dot(here, up) / dot(sun, up);
      if (t > 0.0) day *= 1.0 - 0.72 * ringAt(length(here + sun * t), 0.01).a;
    }

    vec3 ball = c3 * (day * 1.12 + vec3(0.05, 0.07, 0.17)) * mix(0.62, 1.0, pow(facing, 0.55));
    ball += air.rgb * air.a * pow(1.0 - facing, 2.6) * smoothstep(-0.3, 0.7, lit) * 0.95;
    ball = mix(ball, air.rgb * (0.25 + day * 0.85), air.a * air.a * 0.16);

    // Air shows as a thin glow outside the edge, on the bright side.
    float edge = max(far - 0.99, 0.0);
    float glow = air.a * exp(-edge * 15.0) * smoothstep(-0.75, 0.75, dot(normalize(p + 1e-5), normalize(sun.xy))) * smoothstep(1.27, 1.12, far) * 0.6;
    result = mix(vec4(air.rgb * glow, glow * 0.75), vec4(ball, 1.0), solid);

    if (ring.y > 0.0) {
      vec3 up = lie * vec3(0.0, 1.0, 0.0);
      vec3 on = vec3(p, -dot(p, up.xy) / up.z);
      float out_ = length(on);
      float width = fwidth(out_) * 1.2;
      vec4 r = ringAt(out_, width);
      r.a *= smoothstep(ring.x, ring.x + width, out_) * smoothstep(ring.y, ring.y - width, out_);
      if (striped < 0.5) {
        // Too thin to have stripes, so it's a fine line.
        float away = abs(out_ - (ring.x + ring.y) * 0.5) - (ring.y - ring.x) * 0.5;
        r = vec4(ringColour.rgb, ringColour.a * smoothstep(width * 1.1, 0.0, away));
      }
      // The ball stands in the light of the part behind it.
      float along = dot(on, sun);
      if (along < 0.0) r.rgb *= mix(0.08, 1.0, smoothstep(0.94, 1.02, length(on - sun * along)));
      if (on.z > high || solid < 0.5) result = vec4(r.rgb * r.a, r.a) + result * (1.0 - r.a);
    }
  }
  colour = result;
}`

/** Light comes from the upper left, a little in front. */
const SUN = [-0.62, 0.5, 0.6].map((value, _, all) => value / Math.hypot(...all))

type Turn = number[]
const times = (a: Turn, b: Turn): Turn => [0, 1, 2].flatMap((row) => [0, 1, 2].map((column) => [0, 1, 2].reduce((sum, k) => sum + a[row * 3 + k] * b[k * 3 + column], 0)))
const about = {
  x: (a: number): Turn => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)],
  y: (a: number): Turn => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)],
  z: (a: number): Turn => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1],
}
const DEGREE = Math.PI / 180

const images = new Map<string, Promise<HTMLImageElement>>()
export function mapOf(name: string) {
  let image = images.get(name)
  if (!image) {
    image = new Promise((done, failed) => {
      const picture = new Image()
      picture.onload = () => done(picture)
      picture.onerror = () => {
        images.delete(name)
        failed(new Error(name))
      }
      picture.src = `${import.meta.env.BASE_URL}maps/${name}.webp`
    })
    images.set(name, image)
  }
  return image
}

/** Starts drawing on a canvas. Calls back once there's something to see. Returns null without WebGL 2. */
export function spin(canvas: HTMLCanvasElement, look: Look, ready: () => void): (() => void) | null {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, alpha: true })
  if (!gl) return null
  let gone = false
  let draw: ((seconds: number) => void) | null = null
  let shown = false
  const still = calm()

  async function load() {
    const [map, strip] = await Promise.all([mapOf(look.map), look.rings?.map ? mapOf(look.rings.map) : null])
    if (gone || gl!.isContextLost()) return
    draw = build(gl!, look, map, strip)
    draw?.(0)
    if (!shown && draw) ready()
    shown = true
  }
  // If a map can't be fetched, the picture behind the canvas stays.
  const start = () => void load().catch(() => {})
  const lost = (event: Event) => {
    event.preventDefault()
    draw = null
  }
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', start)
  start()

  let clock = 0
  let drawn = 0
  const stop = eachFrame((dt) => {
    clock += dt
    // Worlds turn slowly, so 30 pictures a second are plenty.
    if (!draw || still || clock - drawn < 0.03) return
    drawn = clock
    draw(clock)
  })
  const watcher = new ResizeObserver(() => {
    const ratio = Math.min(2, devicePixelRatio || 1)
    const size = Math.min(1400, Math.round(canvas.clientWidth * ratio))
    if (!size || canvas.width === size) return
    canvas.width = canvas.height = size
    draw?.(clock)
  })
  watcher.observe(canvas)

  return () => {
    gone = true
    stop()
    watcher.disconnect()
    canvas.removeEventListener('webglcontextlost', lost)
    canvas.removeEventListener('webglcontextrestored', start)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}

function build(gl: WebGL2RenderingContext, look: Look, map: HTMLImageElement, strip: HTMLImageElement | null) {
  const program = gl.createProgram()
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  const at = (name: string) => gl.getUniformLocation(program, name)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'at')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  const texture = (unit: number, image: HTMLImageElement, repeat: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }
  texture(0, map, gl.REPEAT)
  gl.uniform1i(at('map'), 0)
  gl.uniform1i(at('strip'), strip ? 1 : 0)
  if (strip) texture(1, strip, gl.CLAMP_TO_EDGE)

  const reach = reachOf(look)
  const { rings, star, air, shape = [1, 1, 1], roll = 0, lean = 0, start = 0, turn = 0 } = look
  gl.uniform1f(at('reach'), reach)
  gl.uniform3fv(at('shape'), shape)
  gl.uniform3fv(at('sun'), SUN)
  gl.uniform4fv(at('air'), air ?? [0, 0, 0, 0])
  gl.uniform1f(at('rough'), look.rough ?? 0)
  gl.uniform4fv(at('star'), star ? [...star, look.map === 'sun' && look.blur === undefined ? 1 : 2] : [0, 0, 0, 0])
  gl.uniform2fv(at('ring'), rings ? [rings.from, rings.to] : [0, 0])
  gl.uniform4fv(at('ringColour'), rings?.colour ?? [0, 0, 0, 0])
  gl.uniform1f(at('striped'), strip ? 1 : 0)
  const lie = times(about.z(roll * DEGREE), about.x(lean * DEGREE))
  gl.uniformMatrix3fv(at('lie'), true, lie)

  return (seconds: number) => {
    const { width, height } = gl.canvas
    gl.viewport(0, 0, width, height)
    // The middle of the ball is where the map is stretched most.
    gl.uniform1f(at('lod'), Math.max(0, Math.log2(map.naturalWidth / Math.PI / (width / reach))) + (look.blur ?? 0))
    gl.uniform1f(at('time'), seconds)
    // The Moon always shows us the same side, but it does nod a little.
    const facing = turn ? -start + turn * seconds : -start + Math.sin(seconds * 0.12) * 5
    gl.uniformMatrix3fv(at('turn'), true, times(lie, about.y(facing * DEGREE)))
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
}
