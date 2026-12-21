import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

const VIDEO_BASE = 'https://melon.studio/media/video'
const VID_DUR = 0.35
const VID_EASE = 'power1.inOut'
const PHONE_MAX = 749
const GRID_X = 36
const GRID_Y = 48
const FOV = 53.4
const CAM_Z = 41.18
const K_ABOVE = -0.5
const K_BELOW = 1.5
const V_EPS = 5e-4

const DESKTOP = {
  VEL_NORM: 400,
  V_SMOOTH: 0.35,
  VTWIST: 0.9,
  VEL_BULGE: 0.5,
  REAR_Y: 0.05,
  REAR_Z: 0.1,
  DEPTH: 0.12,
  SPAN: 1.15,
  SHIFT: -0.2,
  BANK: -0.1,
  DOOR: -0.06,
  TAIL: 1,
  sheetC: 1,
  DIAG_X: 0.18,
  shadeA: 0.5,
  shadeS: 3,
  DENT: 0.065,
  DENT_R: 0.24,
  DENT_FOLLOW: 0.41,
  capFrom: 0.28,
  capTo: 0.62,
  CAP_FADE: true,
  CAP_PIN: false,
}

const PHONE = {
  ...DESKTOP,
  DIAG_X: 0,
  BANK: 0,
  REAR_Y: 0,
  VTWIST: 0.15,
  DEPTH: 0.08,
  DOOR: -0.03,
  CAP_PIN: true,
  CAP_FADE: false,
}

const VERT = `#version 300 es
precision highp float;
in vec2 a_uv;
uniform vec4 u_rect;
uniform vec4 u_canvas;
uniform vec2 u_view;
uniform float u_W;
uniform float u_H;
uniform float u_camZ;
uniform float u_sheetW;
uniform float u_sheetD;
uniform float u_sheetT;
uniform float u_sheetC;
uniform float u_sheetP;
uniform float u_sheetV;
uniform float u_leanA;
uniform float u_leanW;
uniform float u_bank;
uniform float u_rearY;
uniform float u_rearZ;
uniform float u_vtwist;
uniform float u_tail;
uniform float u_shift;
uniform float u_hover;
uniform float u_dent;
uniform float u_dentR;
uniform vec2 u_mouse;
out vec2 v_uv;
out float v_shade;

float leanRamp(float s) {
  s = clamp(s, -1.0, 1.0);
  return s * (1.5 - 0.5 * s * s);
}

float sheetQ(float wx) {
  return wx / max(u_sheetW, 0.0001) * u_sheetT + u_shift;
}

float sheetShape(float q) {
  return mix(1.0 - q * q, sin(3.14159265 * q), u_sheetC) * exp(-u_tail * q * q);
}

float sheetShapeSlope(float q) {
  float g = exp(-u_tail * q * q);
  float bowl = -2.0 * q * (1.0 + u_tail * (1.0 - q * q));
  float ess = 3.14159265 * cos(3.14159265 * q) - 2.0 * u_tail * q * sin(3.14159265 * q);
  return mix(bowl, ess, u_sheetC) * g;
}

vec2 dentEdge(float x, float span, float band) {
  float a = clamp(x * span / band, 0.0, 1.0);
  float b = clamp((1.0 - x) * span / band, 0.0, 1.0);
  float ma = a * a * a * (a * (a * 6.0 - 15.0) + 10.0);
  float mb = b * b * b * (b * (b * 6.0 - 15.0) + 10.0);
  return vec2(ma * mb, 0.0);
}

void main() {
  v_uv = a_uv;
  float px = u_rect.x + a_uv.x * u_rect.z;
  float py = u_rect.y + (1.0 - a_uv.y) * u_rect.w;
  float wx = ((px / u_view.x) * 2.0 - 1.0) * u_W;
  float wy = (1.0 - (py / u_view.y) * 2.0) * u_H;
  float wz = 0.0;
  float cardH = u_H * 2.0 * u_rect.w / max(u_view.y, 1.0);

  if (u_hover > 0.0001) {
    float asp = u_rect.z / max(u_rect.w, 0.0001);
    vec2 d = (a_uv - u_mouse) * vec2(asp, 1.0);
    float g = exp(-dot(d, d) / max(u_dentR * u_dentR, 0.0001));
    vec2 ex = dentEdge(a_uv.x, asp, 0.25);
    vec2 ey = dentEdge(a_uv.y, 1.0, 0.25);
    float am = 0.5 + 0.5 * dentEdge(u_mouse.x, asp, 0.45).x * dentEdge(u_mouse.y, 1.0, 0.45).x;
    wz -= u_hover * u_dent * cardH * am * g * ex.x * ey.x;
  }

  float rx = -wy;
  float ry = wx;
  float rz = wz;
  float q = sheetQ(rx);
  float ang = 0.0;
  if (u_sheetW > 0.001) {
    ang = u_bank * sheetShapeSlope(q) / 3.14159265 * u_sheetC * u_sheetP;
  }
  if (u_sheetV > 0.001 && u_sheetW > 0.001 && u_sheetP > 0.001) {
    float qe = rx / u_sheetW;
    ang += u_vtwist * u_sheetV * smoothstep(0.3, 0.9, abs(qe)) * sign(qe) * u_sheetP;
  }
  if (abs(ang) >= 0.0001) {
    float s = sin(ang);
    float c = cos(ang);
    float nry = ry * c - rz * s;
    rz = ry * s + rz * c;
    ry = nry;
  }
  rz += -u_sheetD * sheetShape(q) * u_sheetP;
  if (u_leanW > 0.001 && u_sheetP > 0.001) {
    rz += u_leanA * leanRamp(rx / u_leanW) * u_sheetP;
  }
  if (u_sheetW > 0.001 && u_sheetV > 0.001) {
    float m = 1.0 - smoothstep(-1.0, 0.3, rx / u_sheetW);
    ry += u_rearY * u_sheetW * u_sheetV * m * u_sheetP;
    rz += u_rearZ * u_sheetW * u_sheetV * m * u_sheetP;
  }

  float fx = ry;
  float fy = -rx;
  float fz = rz;
  float persp = max(1.0 - fz / u_camZ, 0.12);
  float sx = (fx / (u_W * persp) + 1.0) * 0.5 * u_view.x;
  float sy = (1.0 - fy / (u_H * persp)) * 0.5 * u_view.y;
  float clipX = (sx - u_canvas.x) / max(u_canvas.z, 1.0) * 2.0 - 1.0;
  float clipY = 1.0 - (sy - u_canvas.y) / max(u_canvas.w, 1.0) * 2.0;
  gl_Position = vec4(clipX, clipY, 0.0, 1.0);

  float depth = 0.0;
  if (u_sheetD > 0.001 && u_sheetP > 0.001) {
    depth = clamp((u_sheetD - (-u_sheetD * sheetShape(q))) / (2.0 * u_sheetD), 0.0, 1.0) * u_sheetP;
  }
  if (u_hover > 0.0001) {
    depth += u_hover * u_dent * 1.3 * wz;
  }
  v_shade = clamp(depth, 0.0, 1.0);
}`

const FRAG = `#version 300 es
precision highp float;
in vec2 v_uv;
in float v_shade;
uniform sampler2D u_thumb;
uniform sampler2D u_video;
uniform float u_vid;
uniform float u_hover;
uniform vec2 u_mouse;
uniform float u_hasVideo;
uniform float u_shadeA;
uniform float u_shadeS;
uniform float u_corner;
uniform float u_aspect;
out vec4 outColor;

float roundedBox(vec2 p, vec2 mid, float r) {
  vec2 q = abs(p - mid) - (mid - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 uv = v_uv;
  vec2 d = uv - u_mouse;
  float dist = length(d);
  float lens = 1.0 + u_hover * 0.18 * smoothstep(0.34, 0.0, dist);
  vec2 duv = u_mouse + d * lens;
  vec3 thumb = texture(u_thumb, uv).rgb;
  vec3 video = u_hasVideo > 0.5 ? texture(u_video, duv).rgb : thumb;
  float hole = smoothstep(0.22, 0.12, dist) * u_vid;
  vec3 col = mix(thumb, video, hole);
  col = mix(col, vec3(0.0), u_shadeA * 0.8 * pow(v_shade, u_shadeS));
  float shade = u_hover * 0.5 * smoothstep(0.3, 0.15, dist) * (1.0 - smoothstep(0.15, 0.05, dist));
  col *= 1.0 - shade;
  float alpha = 1.0;
  if (u_corner > 0.0001) {
    vec2 sz = vec2(u_aspect, 1.0);
    vec2 mid = sz * 0.5;
    float r = min(u_corner, min(mid.x, mid.y));
    float sd = roundedBox(uv * sz, mid, r);
    float aa = max(fwidth(sd), 0.0001);
    alpha *= 1.0 - smoothstep(-aa, aa, sd);
  }
  outColor = vec4(col * alpha, alpha);
}`

function isPhone() {
  return innerWidth <= PHONE_MAX
}

function params() {
  return isPhone() ? PHONE : DESKTOP
}

function frustum() {
  const half = Math.tan((FOV * Math.PI) / 360) * CAM_Z
  return { W: (half * innerWidth) / innerHeight, H: half }
}

function dprCap() {
  const dpr = devicePixelRatio || 1
  const px = innerWidth * innerHeight * dpr * dpr
  if (dpr >= 2 || px > 4_000_000) return Math.min(dpr, 1.35)
  return Math.min(dpr, 2)
}

function buildGrid() {
  const uvs = []
  const indices = []
  for (let y = 0; y <= GRID_Y; y++) {
    for (let x = 0; x <= GRID_X; x++) {
      uvs.push(x / GRID_X, y / GRID_Y)
    }
  }
  const row = GRID_X + 1
  for (let y = 0; y < GRID_Y; y++) {
    for (let x = 0; x < GRID_X; x++) {
      const a = y * row + x
      const b = a + 1
      const c = a + row
      const d = c + 1
      indices.push(a, c, b, b, c, d)
    }
  }
  return { uvs: new Float32Array(uvs), indices: new Uint16Array(indices) }
}

const GRID = buildGrid()

function smoothstep(from, to, v) {
  const t = Math.min(1, Math.max(0, (v - from) / Math.max(1e-6, to - from)))
  return t * t * (3 - 2 * t)
}

function roundDx(v) {
  return Math.round(v * 10) / 10
}

function scrollVelocity() {
  const smoother = ScrollSmoother.get?.()
  const st = smoother?.scrollTrigger
  if (st) return st.getVelocity()
  const all = ScrollTrigger.getAll()
  return all[0]?.getVelocity?.() ?? 0
}

function makeGl(card) {
  const host = document.createElement('span')
  host.className = 'latest-work__gl'
  host.setAttribute('aria-hidden', 'true')
  card.insertBefore(host, card.firstChild)
  const canvas = document.createElement('canvas')
  host.append(canvas)

  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
  })
  if (!gl) return null

  const compile = (type, src) => {
    const sh = gl.createShader(type)
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh)
      return null
    }
    return sh
  }

  const vs = compile(gl.VERTEX_SHADER, VERT)
  const fs = compile(gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) return null

  const prog = gl.createProgram()
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null

  const vao = gl.createVertexArray()
  const vbo = gl.createBuffer()
  const ibo = gl.createBuffer()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
  gl.bufferData(gl.ARRAY_BUFFER, GRID.uvs, gl.STATIC_DRAW)
  const locUv = gl.getAttribLocation(prog, 'a_uv')
  gl.enableVertexAttribArray(locUv)
  gl.vertexAttribPointer(locUv, 2, gl.FLOAT, false, 0, 0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, GRID.indices, gl.STATIC_DRAW)
  gl.bindVertexArray(null)
  gl.useProgram(prog)

  const texThumb = gl.createTexture()
  const texVideo = gl.createTexture()
  const bindTex = (unit, tex, img) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
  }

  const img = card.querySelector('.latest-work__img')
  if (img?.complete) bindTex(0, texThumb, img)
  else img?.addEventListener('load', () => bindTex(0, texThumb, img), { once: true })

  const uni = (n) => gl.getUniformLocation(prog, n)
  const u = {
    rect: uni('u_rect'),
    view: uni('u_view'),
    W: uni('u_W'),
    H: uni('u_H'),
    camZ: uni('u_camZ'),
    sheetW: uni('u_sheetW'),
    sheetD: uni('u_sheetD'),
    sheetT: uni('u_sheetT'),
    sheetC: uni('u_sheetC'),
    sheetP: uni('u_sheetP'),
    sheetV: uni('u_sheetV'),
    leanA: uni('u_leanA'),
    leanW: uni('u_leanW'),
    bank: uni('u_bank'),
    rearY: uni('u_rearY'),
    rearZ: uni('u_rearZ'),
    vtwist: uni('u_vtwist'),
    tail: uni('u_tail'),
    shift: uni('u_shift'),
    hover: uni('u_hover'),
    dent: uni('u_dent'),
    dentR: uni('u_dentR'),
    mouse: uni('u_mouse'),
    vid: uni('u_vid'),
    hasVideo: uni('u_hasVideo'),
    thumb: uni('u_thumb'),
    video: uni('u_video'),
    shadeA: uni('u_shadeA'),
    shadeS: uni('u_shadeS'),
    corner: uni('u_corner'),
    aspect: uni('u_aspect'),
    canvas: uni('u_canvas'),
  }
  gl.uniform1i(u.thumb, 0)
  gl.uniform1i(u.video, 1)

  const state = {
    hover: 0,
    vid: 0,
    targetVid: 0,
    mouse: [0.5, 0.5],
    video: null,
    videoReady: false,
    needsVideoFrame: false,
    drawn: false,
    dx: null,
    capA: '',
  }

  const resize = () => {
    const r = host.getBoundingClientRect()
    const w = Math.max(1, Math.floor(r.width * dprCap()))
    const h = Math.max(1, Math.floor(r.height * dprCap()))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
  }

  const draw = (layout) => {
    state.vid += (state.targetVid - state.vid) * 0.14
    if (Math.abs(state.targetVid - state.vid) < 0.002) state.vid = state.targetVid
    if (!layout.visible) {
      if (state.drawn) {
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        state.drawn = false
      }
      return
    }
    resize()
    const cfg = layout.cfg
    const { W, H } = layout.frustum
    const canvasRect = host.getBoundingClientRect()
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.useProgram(prog)
    gl.uniform4f(u.rect, layout.left, layout.top, layout.width, layout.height)
    gl.uniform4f(u.canvas, canvasRect.left, canvasRect.top, canvasRect.width, canvasRect.height)
    gl.uniform2f(u.view, innerWidth, innerHeight)
    gl.uniform1f(u.W, W)
    gl.uniform1f(u.H, H)
    gl.uniform1f(u.camZ, CAM_Z)
    gl.uniform1f(u.sheetW, H)
    gl.uniform1f(u.sheetD, layout.sheetD)
    gl.uniform1f(u.sheetT, cfg.SPAN)
    gl.uniform1f(u.sheetC, cfg.sheetC)
    gl.uniform1f(u.sheetP, 1)
    gl.uniform1f(u.sheetV, layout.sheetV)
    gl.uniform1f(u.leanA, layout.leanA)
    gl.uniform1f(u.leanW, H)
    gl.uniform1f(u.bank, cfg.BANK)
    gl.uniform1f(u.rearY, cfg.REAR_Y)
    gl.uniform1f(u.rearZ, cfg.REAR_Z)
    gl.uniform1f(u.vtwist, cfg.VTWIST)
    gl.uniform1f(u.tail, cfg.TAIL)
    gl.uniform1f(u.shift, cfg.SHIFT)
    gl.uniform1f(u.hover, state.hover)
    gl.uniform1f(u.dent, cfg.DENT)
    gl.uniform1f(u.dentR, cfg.DENT_R)
    gl.uniform2f(u.mouse, state.mouse[0], state.mouse[1])
    gl.uniform1f(u.vid, state.vid)
    gl.uniform1f(u.hasVideo, state.videoReady ? 1 : 0)
    gl.uniform1f(u.shadeA, cfg.shadeA)
    gl.uniform1f(u.shadeS, cfg.shadeS)
    gl.uniform1f(u.corner, 6 / Math.max(layout.height, 1))
    gl.uniform1f(u.aspect, layout.width / Math.max(layout.height, 1))
    if (state.videoReady && state.video && state.vid > 0.01) {
      bindTex(1, texVideo, state.video)
    }
    gl.bindVertexArray(vao)
    gl.drawElements(gl.TRIANGLES, GRID.indices.length, gl.UNSIGNED_SHORT, 0)
    gl.bindVertexArray(null)
    state.drawn = true
  }

  return {
    card,
    host,
    state,
    draw,
    setHover(on, kick) {
      gsap.to(state, {
        hover: on ? 1 : 0,
        duration: on ? 0.42 : 0.55,
        ease: VID_EASE,
        overwrite: true,
        onUpdate: kick,
      })
    },
    setPointer(nx, ny, kick) {
      const cfg = params()
      const n = cfg.DENT_FOLLOW
      state.mouse[0] += (nx - state.mouse[0]) * n
      state.mouse[1] += (ny - state.mouse[1]) * n
      kick()
    },
    playVideo(stem, kick) {
      if (!stem) return
      if (!state.video) {
        state.video = document.createElement('video')
        state.video.muted = true
        state.video.loop = true
        state.video.playsInline = true
        state.video.crossOrigin = 'anonymous'
        state.video.preload = 'none'
        state.video.addEventListener('loadeddata', () => {
          state.videoReady = true
          kick()
        })
      }
      const src = `${VIDEO_BASE}/${stem}.mp4`
      if (state.video.src !== src) {
        state.videoReady = false
        state.video.src = src
        state.video.load()
      }
      state.needsVideoFrame = true
      state.video.play().catch(() => {})
      gsap.to(state, {
        targetVid: 1,
        duration: VID_DUR,
        ease: VID_EASE,
        onUpdate: kick,
      })
    },
    stopVideo(kick) {
      gsap.to(state, {
        targetVid: 0,
        duration: VID_DUR,
        ease: VID_EASE,
        onUpdate: kick,
        onComplete: () => {
          state.needsVideoFrame = false
          if (state.video) state.video.pause()
          kick()
        },
      })
    },
    destroy() {
      host.remove()
      if (state.video) {
        state.video.pause()
        state.video.removeAttribute('src')
        state.video.load()
      }
      const ext = gl.getExtension('WEBGL_lose_context')
      ext?.loseContext()
    },
  }
}

export function initLatestWorkGl(root) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) return () => {}

  const cards = [...root.querySelectorAll('.latest-work__proj--gl .latest-work__card')]
  const scenes = cards.map((card) => makeGl(card)).filter(Boolean)
  if (!scenes.length) return () => {}

  root.classList.add('latest-work--gl')

  const items = scenes.map((scene) => {
    const proj = scene.card.closest('.latest-work__proj')
    return {
      scene,
      proj,
      cap: proj?.querySelector('.latest-work__cap'),
      stem: proj?.dataset.video,
      base: { left: 0, top: 0, width: 0, height: 0 },
    }
  })

  let sheetV = 0
  let lastT = 0
  let lastSecTop = null
  let raf = 0
  let inView = false
  let exclusive = null
  let sectionTop = 0
  let sectionBottom = 0

  const measure = () => {
    for (const item of items) {
      item.proj.style.transform = ''
      item.scene.state.dx = null
    }
    const sec = root.getBoundingClientRect()
    sectionTop = sec.top + scrollY
    sectionBottom = sec.bottom + scrollY
    for (const item of items) {
      const r = item.scene.card.getBoundingClientRect()
      item.base = {
        left: r.left - sec.left,
        top: r.top - sec.top,
        width: r.width,
        height: r.height,
      }
    }
  }

  const tick = (time) => {
    raf = 0
    const cfg = params()
    const dtMs = lastT ? Math.max(8, time - lastT) : 16.67
    const dt = Math.min(3, (dtMs * 60) / 1000)
    lastT = time
    const secNow = root.getBoundingClientRect()
    const visualVel =
      lastSecTop == null ? 0 : ((secNow.top - lastSecTop) / dtMs) * 1000
    lastSecTop = secNow.top
    const vel = Math.max(Math.abs(scrollVelocity()), Math.abs(visualVel))
    const raw = Math.min(1, Math.tanh(vel / cfg.VEL_NORM) ** 2)
    sheetV += (raw - sheetV) * (1 - Math.pow(1 - cfg.V_SMOOTH, dt))
    if (sheetV < V_EPS) sheetV = 0

    const sec = secNow
    const vh = innerHeight
    const { W, H } = frustum()
    const pxScale = innerWidth / (2 * W)
    const sheetD = H * cfg.DEPTH * (1 + cfg.VEL_BULGE * sheetV)
    const leanA = H * cfg.DOOR
    const frustumR = { W, H }

    let busy = sheetV > V_EPS
    const band = sec.bottom > K_ABOVE * vh && sec.top < K_BELOW * vh

    for (const item of items) {
      const { scene, proj, cap, base } = item
      const st = scene.state
      const left = sec.left + base.left
      const top = sec.top + base.top
      const width = base.width
      const height = base.height
      const centerY = top + height / 2
      const poseY = H * (1 - (2 * centerY) / vh)
      const dx = cfg.DIAG_X ? roundDx(cfg.DIAG_X * poseY * pxScale) : 0
      if (dx !== st.dx) {
        st.dx = dx
        proj.style.transform = dx ? `translate3d(${dx}px, 0, 0)` : ''
      }

      if (cap) {
        if (cfg.CAP_FADE) {
          const ny = Math.abs(poseY / H)
          const nx = Math.abs((left + width / 2 - innerWidth / 2) / (innerWidth / 2))
          const opacity = (1 - smoothstep(cfg.capFrom, cfg.capTo, ny)) * (1 - smoothstep(0.5, 0.8, nx))
          const a = opacity.toFixed(3)
          if (a !== st.capA) {
            st.capA = a
            cap.style.opacity = a
          }
        } else {
          if (st.capA !== '1') {
            st.capA = '1'
            cap.style.opacity = '1'
          }
        }
      }

      const visible =
        band &&
        top < K_BELOW * vh &&
        top + height > K_ABOVE * vh

      scene.draw({
        left,
        top,
        width,
        height,
        visible,
        cfg,
        frustum: frustumR,
        sheetD,
        sheetV,
        leanA,
      })

      if (
        st.needsVideoFrame ||
        st.hover > 0.02 ||
        st.vid > 0.02 ||
        Math.abs(st.targetVid - st.vid) > 0.02
      ) {
        busy = true
      }
    }

    if ((busy || sheetV > 0) && inView) {
      raf = requestAnimationFrame(tick)
    }
  }

  const kick = () => {
    if (!inView) return
    if (!raf) {
      lastT = 0
      raf = requestAnimationFrame(tick)
    }
  }

  const io = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting
      if (inView) kick()
    },
    { threshold: 0, rootMargin: '80% 0px' },
  )
  io.observe(root)

  const onRefresh = () => {
    measure()
    kick()
  }

  measure()
  ScrollTrigger.addEventListener('refreshInit', measure)
  ScrollTrigger.addEventListener('refresh', onRefresh)
  addEventListener('resize', onRefresh)

  const onScroll = () => kick()
  gsap.ticker.add(onScroll)

  const st = ScrollTrigger.create({
    trigger: root,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: kick,
  })

  const cleanups = []
  for (const item of items) {
    const { scene, stem } = item
    const card = scene.card
    const onMove = (e) => {
      const r = card.getBoundingClientRect()
      scene.setPointer(
        (e.clientX - r.left) / r.width,
        1 - (e.clientY - r.top) / r.height,
        kick,
      )
    }
    const onEnter = (e) => {
      if (e.pointerType === 'touch') return
      if (exclusive && exclusive !== scene) {
        exclusive.setHover(false, kick)
        exclusive.stopVideo(kick)
      }
      exclusive = scene
      scene.setHover(true, kick)
      scene.playVideo(stem, kick)
    }
    const onLeave = (e) => {
      if (e.pointerType === 'touch') return
      scene.setHover(false, kick)
      scene.stopVideo(kick)
      if (exclusive === scene) exclusive = null
    }
    const onTouch = (e) => {
      if (e.pointerType !== 'touch') return
      if (exclusive && exclusive !== scene) {
        exclusive.setHover(false, kick)
        exclusive.stopVideo(kick)
      }
      exclusive = scene
      scene.setHover(true, kick)
      scene.playVideo(stem, kick)
    }
    card.addEventListener('pointermove', onMove)
    card.addEventListener('pointerenter', onEnter)
    card.addEventListener('pointerleave', onLeave)
    card.addEventListener('pointerdown', onTouch)
    cleanups.push(() => {
      card.removeEventListener('pointermove', onMove)
      card.removeEventListener('pointerenter', onEnter)
      card.removeEventListener('pointerleave', onLeave)
      card.removeEventListener('pointerdown', onTouch)
    })
  }

  kick()

  return () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    st.kill()
    ScrollTrigger.removeEventListener('refreshInit', measure)
    ScrollTrigger.removeEventListener('refresh', onRefresh)
    removeEventListener('resize', onRefresh)
    gsap.ticker.remove(onScroll)
    cleanups.forEach((fn) => fn())
    for (const item of items) {
      item.proj.style.transform = ''
      if (item.cap) {
        item.cap.style.opacity = ''
      }
      item.scene.destroy()
    }
    root.classList.remove('latest-work--gl')
  }
}
