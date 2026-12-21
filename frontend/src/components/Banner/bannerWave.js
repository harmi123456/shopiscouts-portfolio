const PHONE_MAX = 749
const MAX_PIXELS = 2_600_000
const MIN_DPR = 2

function cssRgb(css) {
  const canvas = document.createElement('canvas')
  canvas.width = 1
  canvas.height = 1
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.fillStyle = '#000'
  ctx.fillStyle = css
  ctx.fillRect(0, 0, 1, 1)
  const d = ctx.getImageData(0, 0, 1, 1).data
  return [d[0] / 255, d[1] / 255, d[2] / 255]
}

function brandGreenRgb() {
  const root = getComputedStyle(document.documentElement)
  const css = (root.getPropertyValue('--acid') || root.getPropertyValue('--green')).trim()
  return cssRgb(css || 'var(--green)')
}

function waveColors(phone) {
  const [r, g, b] = brandGreenRgb()
  if (phone) {
    return [
      [r * 0.82, g * 0.82, b * 0.82, 1],
      [Math.min(1, r * 1.02), Math.min(1, g * 1.02), Math.min(1, b * 0.95), 1],
      [Math.min(1, r * 0.92 + 0.08), Math.min(1, g * 1.08), Math.min(1, b * 0.52), 1],
    ]
  }
  return [
    [r * 0.75, g * 0.75, b * 0.75, 1],
    [Math.min(1, r * 1), Math.min(1, g * 1), Math.min(1, b * 0.92), 1],
    [Math.min(1, r * 0.88 + 0.12), Math.min(1, g * 1.05), Math.min(1, b * 0.42), 1],
  ]
}

const DESKTOP = {
  speed: 0.8,
  scale: 1.82,
  rotation: 180,
  offsetX: 0.04,
  offsetY: 0.02,
  intensity: 0.08,
  softness: 1,
  waveAmp: 0.25,
  frame: 10500,
  fit: 1,
}

const PHONE = {
  ...DESKTOP,
  scale: 1.7,
  offsetX: 0.06,
  offsetY: 0.14,
  waveAmp: 1,
}

function params() {
  const phone = innerWidth <= PHONE_MAX
  const base = phone ? PHONE : DESKTOP
  return { ...base, colors: waveColors(phone) }
}

const VERT = `#version 300 es
precision mediump float;
layout(location = 0) in vec4 a_position;
uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_originX;
uniform float u_originY;
uniform float u_worldWidth;
uniform float u_worldHeight;
uniform float u_fit;
uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;
out vec2 v_patternUV;
out vec2 v_patternBoxSize;

vec3 getBoxSize(float boxRatio, vec2 givenBoxSize) {
  vec2 box = vec2(0.0);
  box.x = boxRatio * min(givenBoxSize.x / boxRatio, givenBoxSize.y);
  float noFit = box.x;
  if (u_fit == 1.0) box.x = boxRatio * min(u_resolution.x / boxRatio, u_resolution.y);
  else if (u_fit == 2.0) box.x = boxRatio * max(u_resolution.x / boxRatio, u_resolution.y);
  box.y = box.x / boxRatio;
  return vec3(box, noFit);
}

void main() {
  gl_Position = a_position;
  vec2 uv = gl_Position.xy * 0.5;
  vec2 boxOrigin = vec2(0.5 - u_originX, u_originY - 0.5);
  vec2 givenBoxSize = max(vec2(u_worldWidth, u_worldHeight), vec2(1.0)) * u_pixelRatio;
  float r = u_rotation * 3.14159265358979323846 / 180.0;
  mat2 graphicRotation = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);
  vec2 patternBoxGivenSize = vec2(
    (u_worldWidth == 0.0) ? u_resolution.x : givenBoxSize.x,
    (u_worldHeight == 0.0) ? u_resolution.y : givenBoxSize.y
  );
  float patternBoxRatio = patternBoxGivenSize.x / patternBoxGivenSize.y;
  vec3 boxSizeData = getBoxSize(patternBoxRatio, patternBoxGivenSize);
  v_patternBoxSize = boxSizeData.xy;
  vec2 patternBoxScale = u_resolution.xy / v_patternBoxSize;
  v_patternUV = uv;
  v_patternUV += graphicOffset / patternBoxScale;
  v_patternUV += boxOrigin;
  v_patternUV -= boxOrigin / patternBoxScale;
  v_patternUV *= u_resolution.xy;
  v_patternUV /= u_pixelRatio;
  if (u_fit > 0.0) v_patternUV *= (boxSizeData.z / v_patternBoxSize.x);
  v_patternUV /= u_scale;
  v_patternUV = graphicRotation * v_patternUV;
  v_patternUV += boxOrigin / patternBoxScale;
  v_patternUV -= boxOrigin;
  v_patternUV *= 0.01;
}`

const FRAG = `#version 300 es
precision mediump float;
uniform float u_time;
uniform float u_frame;
uniform float u_amp;
uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform vec4 u_colors[7];
uniform float u_colorsCount;
uniform float u_softness;
uniform float u_intensity;
uniform float u_fit;
uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;
in vec2 v_patternUV;
in vec2 v_patternBoxSize;
out vec4 fragColor;

vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float hash21(vec2 p) {
  p = fract(p * vec2(0.3183099, 0.3678794)) + 0.1;
  p += dot(p, p + 19.19);
  return fract(p.x * p.y);
}

vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}

float valueNoiseR(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbmR(vec2 n) {
  float total = 0.0;
  float amplitude = 0.2;
  for (int i = 0; i < 3; i++) {
    n = rotate(n, 0.3);
    total += valueNoiseR(n) * amplitude;
    n *= 1.99;
    amplitude *= 0.6;
  }
  return total;
}

float mfWave(float x, float t) {
  return cos(0.5 * x - 4.0 * t) * sin(1.5 * x + 2.0 * t) * (0.75 + 0.25 * cos(6.0 * t));
}

void main() {
  float t = 0.1 * (u_time + 7.0);
  float frameT = 0.1 * (u_frame + 7.0);
  vec2 shape_uv = 0.5 * v_patternUV;
  vec2 grain_uv = 100.0 * v_patternUV;
  float rad = u_rotation * 3.14159265358979323846 / 180.0;
  mat2 graphicRotation = mat2(cos(rad), sin(rad), -sin(rad), cos(rad));
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);
  grain_uv = transpose(graphicRotation) * grain_uv;
  grain_uv *= u_scale;
  if (u_fit > 0.0) {
    vec2 patternBoxGivenSize = u_resolution;
    float patternBoxRatio = patternBoxGivenSize.x / patternBoxGivenSize.y;
    float patternBoxNoFitBoxWidth = patternBoxRatio * min(patternBoxGivenSize.x / patternBoxRatio, patternBoxGivenSize.y);
    grain_uv /= (patternBoxNoFitBoxWidth / v_patternBoxSize.x);
  }
  vec2 patternBoxScale = u_resolution.xy / v_patternBoxSize;
  grain_uv -= graphicOffset / patternBoxScale;
  grain_uv *= 1.6;
  float wave = mfWave(shape_uv.x, frameT) + u_amp * (mfWave(shape_uv.x, t) - mfWave(shape_uv.x, frameT));
  float shape = 1.0 - smoothstep(-1.0, 1.0, shape_uv.y + wave);
  float simplex = snoise(grain_uv * 0.5);
  float grainDist = simplex * snoise(grain_uv * 0.2) - fbmR(0.002 * grain_uv + 10.0) - fbmR(0.003 * grain_uv);
  shape += u_intensity * 2.0 / u_colorsCount * (grainDist + 0.5);
  float aa = fwidth(shape);
  shape = clamp(shape - 0.5 / u_colorsCount, 0.0, 1.0);
  float totalShape = smoothstep(0.0, u_softness + 2.0 * aa, clamp(shape * u_colorsCount, 0.0, 1.0));
  float mixer = shape * (u_colorsCount - 1.0);
  vec4 gradient = u_colors[0];
  gradient.rgb *= gradient.a;
  for (int i = 1; i < 7; i++) {
    if (i > int(u_colorsCount) - 1) break;
    float localT = clamp(mixer - float(i - 1), 0.0, 1.0);
    localT = smoothstep(0.5 - 0.5 * u_softness - aa, 0.5 + 0.5 * u_softness + aa, localT);
    vec4 c = u_colors[i];
    c.rgb *= c.a;
    gradient = mix(gradient, c, localT);
  }
  vec3 color = gradient.rgb * totalShape;
  float opacity = gradient.a * totalShape;
  fragColor = vec4(color, opacity);
}`

function pixelRatio(cssW, cssH) {
  const dpr = Math.max(MIN_DPR, devicePixelRatio || 1)
  const pixels = cssW * cssH * dpr * dpr
  if (pixels <= MAX_PIXELS) return dpr
  return Math.max(1, Math.sqrt(MAX_PIXELS / Math.max(1, cssW * cssH)))
}

export function mountBannerWave(host) {
  const canvas = document.createElement('canvas')
  host.append(canvas)
  host.setAttribute('data-paper-shader', '')

  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  })

  const noop = { setActive() {}, destroy() {} }
  if (!gl) {
    canvas.remove()
    return noop
  }

  const compile = (type, src) => {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader)
      return null
    }
    return shader
  }

  const vs = compile(gl.VERTEX_SHADER, VERT)
  const fs = compile(gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) {
    canvas.remove()
    return noop
  }

  const program = gl.createProgram()
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    canvas.remove()
    return noop
  }

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 0, 1, 1, -1, 0, 1, -1, 1, 0, 1, 1, 1, 0, 1]),
    gl.STATIC_DRAW,
  )

  const u = {}
  ;[
    'u_time',
    'u_frame',
    'u_amp',
    'u_resolution',
    'u_pixelRatio',
    'u_colorsCount',
    'u_softness',
    'u_intensity',
    'u_fit',
    'u_scale',
    'u_rotation',
    'u_offsetX',
    'u_offsetY',
    'u_originX',
    'u_originY',
    'u_worldWidth',
    'u_worldHeight',
    'u_colors',
  ].forEach((name) => {
    u[name] = gl.getUniformLocation(program, name)
  })

  let width = 0
  let height = 0
  let cssW = 1
  let cssH = 1
  let raf = 0
  let active = true
  let p = params()
  let currentFrame = p.frame
  let last = performance.now()

  const resize = () => {
    cssW = Math.max(1, host.clientWidth)
    cssH = Math.max(1, host.clientHeight)
    const dpr = pixelRatio(cssW, cssH)
    width = Math.max(1, Math.round(cssW * dpr))
    height = Math.max(1, Math.round(cssH * dpr))
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
      gl.viewport(0, 0, width, height)
    }
  }

  const draw = (now) => {
    raf = requestAnimationFrame(draw)
    if (!active) {
      last = now
      return
    }
    const dt = Math.min(64, now - last)
    last = now
    currentFrame += dt * p.speed
    const dpr = width / cssW
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1f(u.u_time, currentFrame * 0.001)
    gl.uniform1f(u.u_frame, p.frame * 0.001)
    gl.uniform1f(u.u_amp, p.waveAmp)
    gl.uniform2f(u.u_resolution, width, height)
    gl.uniform1f(u.u_pixelRatio, dpr)
    gl.uniform1f(u.u_colorsCount, p.colors.length)
    gl.uniform1f(u.u_softness, p.softness)
    gl.uniform1f(u.u_intensity, p.intensity)
    gl.uniform1f(u.u_fit, p.fit)
    gl.uniform1f(u.u_scale, p.scale)
    gl.uniform1f(u.u_rotation, p.rotation)
    gl.uniform1f(u.u_offsetX, p.offsetX)
    gl.uniform1f(u.u_offsetY, p.offsetY)
    gl.uniform1f(u.u_originX, 0.5)
    gl.uniform1f(u.u_originY, 0.5)
    gl.uniform1f(u.u_worldWidth, 0)
    gl.uniform1f(u.u_worldHeight, 0)
    const packed = new Float32Array(28)
    p.colors.forEach((c, i) => packed.set(c, i * 4))
    gl.uniform4fv(u.u_colors, packed)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  resize()
  host.classList.add('is-live')
  raf = requestAnimationFrame(draw)
  const ro = new ResizeObserver(() => {
    p = params()
    resize()
  })
  ro.observe(host)
  const mo = new MutationObserver(() => {
    p = params()
  })
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  return {
    setActive(value) {
      active = value
    },
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      mo.disconnect()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
      host.removeAttribute('data-paper-shader')
      host.classList.remove('is-live')
    },
  }
}
