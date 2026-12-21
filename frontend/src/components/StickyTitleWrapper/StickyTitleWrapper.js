import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

function initDotsGrid(element, canvas) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const gap = '3em'
  const dotSize = '0.125em'
  const dotMaxScale = 1.75
  const pressScale = 1.5
  const hoverRadius = 10
  const easeDuration = 0.9
  const hasPointer = !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const pointer = { x: 0, y: 0, cx: 0, cy: 0, active: false }
  const hover = { value: 0, from: 0, to: 0, start: 0 }
  const press = { value: 0, from: 0, to: 0, start: 0 }

  let dpr
  let size
  let spacing
  let radius
  let raf
  let lastTime = performance.now()
  let visible = false
  let width = 0
  let height = 0
  const ctx = canvas.getContext('2d')

  let inactive = [0, 0, 0, 0.2]
  let active = [147, 190, 74, 1]

  function parseDotColor(color) {
    const probe = document.createElement('span')
    probe.style.color = color
    element.appendChild(probe)
    const resolved = getComputedStyle(probe).color
    probe.remove()
    const sample = document.createElement('canvas')
    const sampleCtx = sample.getContext('2d')
    sampleCtx.fillStyle = resolved
    sampleCtx.fillRect(0, 0, 1, 1)
    const data = [...sampleCtx.getImageData(0, 0, 1, 1).data]
    data[3] /= 255
    return data
  }

  function syncDotColors() {
    const style = getComputedStyle(element)
    inactive = parseDotColor(style.getPropertyValue('--stw-dot-inactive').trim())
    active = parseDotColor(style.getPropertyValue('--stw-dot-active').trim())
  }

  function toPx(value) {
    const probe = document.createElement('div')
    probe.style.cssText = `position:absolute;visibility:hidden;width:${value};`
    element.appendChild(probe)
    const px = probe.getBoundingClientRect().width
    probe.remove()
    return px
  }

  function mixColor(a, b, p) {
    return `rgba(${a.map((v, i) => v + (b[i] - v) * p).join(',')})`
  }

  function setEase(state, to) {
    Object.assign(state, { from: state.value, to, start: performance.now() })
  }

  function updateEase(state, time) {
    if (!easeDuration) {
      state.value = state.to
      return
    }
    const p = Math.min(Math.max((time - state.start) / (easeDuration * 1000), 0), 1)
    state.value = state.from + (state.to - state.from) * (1 - (1 - p) ** 4)
  }

  function pointerInside() {
    const rect = element.getBoundingClientRect()
    return (
      pointer.x >= rect.left &&
      pointer.x <= rect.right &&
      pointer.y >= rect.top &&
      pointer.y <= rect.bottom
    )
  }

  function render() {
    if (!width || !height) return
    const rect = element.getBoundingClientRect()
    const px = pointer.cx - rect.left
    const py = pointer.cy - rect.top
    const maxScale = dotMaxScale * (1 + (pressScale - 1) * press.value)
    ctx.clearRect(0, 0, width, height)
    const colEnd = Math.ceil(width / spacing)
    const rowEnd = Math.ceil(height / spacing)

    for (let row = 0; row <= rowEnd; row += 1) {
      const gy = row * spacing
      for (let col = 0; col <= colEnd; col += 1) {
        const gx = col * spacing
        const influence =
          hasPointer && hover.value
            ? Math.max(0, 1 - Math.hypot(gx - px, gy - py) / radius) * hover.value
            : 0
        const currentSize = size * (1 + (maxScale - 1) * influence)
        ctx.fillStyle = mixColor(inactive, active, influence)
        ctx.fillRect(gx - currentSize / 2, gy - currentSize / 2, currentSize, currentSize)
      }
    }
  }

  function tick(time) {
    if (!visible) {
      raf = 0
      return
    }
    const delta = Math.min((time - lastTime) / 1000, 0.1)
    lastTime = time
    updateEase(hover, time)
    updateEase(press, time)
    if (!easeDuration) {
      pointer.cx = pointer.x
      pointer.cy = pointer.y
    } else {
      const strength = 1 - Math.exp((-delta * 6) / easeDuration)
      pointer.cx += (pointer.x - pointer.cx) * strength
      pointer.cy += (pointer.y - pointer.cy) * strength
    }
    render()
    const settled =
      !pointer.active &&
      hover.value < 0.002 &&
      press.value < 0.002 &&
      Math.hypot(pointer.x - pointer.cx, pointer.y - pointer.cy) < 0.25
    if (hasPointer && !settled) raf = requestAnimationFrame(tick)
    else raf = 0
  }

  function start() {
    if (!visible || !hasPointer) {
      if (visible) render()
      return
    }
    if (!raf) {
      lastTime = performance.now()
      raf = requestAnimationFrame(tick)
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    size = toPx(dotSize)
    spacing = size + toPx(gap)
    radius = spacing * hoverRadius
    const rect = element.getBoundingClientRect()
    width = rect.width
    height = rect.height
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    render()
    start()
  }

  const onPointerMove = (e) => {
    if (!hasPointer) return
    pointer.x = e.clientX
    pointer.y = e.clientY
    const inside = pointerInside()
    if (inside !== pointer.active) {
      pointer.active = inside
      setEase(hover, inside ? 1 : 0)
      if (inside) {
        pointer.cx = pointer.x
        pointer.cy = pointer.y
      } else {
        setEase(press, 0)
      }
    }
    start()
  }

  const onPointerDown = () => pointer.active && setEase(press, 1)
  const onPointerUp = () => setEase(press, 0)

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) {
      resize()
      start()
    } else if (raf) {
      cancelAnimationFrame(raf)
      raf = null
    }
  })

  const ro = new ResizeObserver(resize)

  const themeObserver = new MutationObserver(() => {
    syncDotColors()
    render()
  })
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'class'],
  })

  if (hasPointer) {
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)
  }
  observer.observe(element)
  ro.observe(element)
  window.addEventListener('resize', resize)
  syncDotColors()
  resize()

  return () => {
    if (raf) cancelAnimationFrame(raf)
    themeObserver.disconnect()
    observer.disconnect()
    ro.disconnect()
    window.removeEventListener('resize', resize)
    if (hasPointer) {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }
}

function initLightEndBackground(wrap, container) {
  if (!container) return () => {}

  let trigger

  const apply = () => {
    trigger?.kill()
    trigger = null
    container.classList.remove('is-end')
    wrap.classList.remove('stw-end-zone')

    if (document.documentElement.getAttribute('data-theme') !== 'light') {
      return
    }

    trigger = ScrollTrigger.create({
      trigger: wrap,
      start: '72% bottom',
      end: 'bottom bottom',
      scrub: 0.55,
      onUpdate: (self) => {
        const atEnd = self.progress > 0.58
        container.classList.toggle('is-end', atEnd)
        wrap.classList.toggle('stw-end-zone', atEnd)
      },
    })
  }

  apply()

  const themeObserver = new MutationObserver(apply)
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })

  return () => {
    themeObserver.disconnect()
    trigger?.kill()
    container.classList.remove('is-end')
    wrap.classList.remove('stw-end-zone')
  }
}

function initStickyPin(wrap, container) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!wrap || !container || reduce) return () => {}

  const pin = ScrollTrigger.create({
    trigger: wrap,
    start: 'top top',
    end: 'bottom bottom',
    pin: container,
    pinSpacing: false,
    anticipatePin: 1,
    invalidateOnRefresh: true,
  })

  return () => pin.kill()
}

function initStackedTypography(wrap, container) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const hasPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  if (!wrap || !container) return () => {}

  const readWeights = () => {
    const style = getComputedStyle(container)
    return {
      bold: Number.parseFloat(style.getPropertyValue('--stw-title-wght-bold')) || 660,
      light: Number.parseFloat(style.getPropertyValue('--stw-title-wght-light')) || 340,
    }
  }

  let { bold: boldW, light: lightW } = readWeights()
  const weights = new WeakMap()
  const slots = new WeakMap()
  const bases = new WeakMap()
  let chars = []

  const measureChars = () => {
    requestAnimationFrame(() => {
      for (const char of chars) {
        const width = char.getBoundingClientRect().width
        if (width > 0) {
          char.style.setProperty('--char-min-w', `${width}px`)
        }
      }
    })
  }

  const applyInitialPattern = () => {
    const headings = container.querySelectorAll('.sticky-title-el.is--stacked')
    const elements = []
    headings.forEach((heading) => {
      let glyphIndex = 0
      heading.querySelectorAll('.sticky-title-char').forEach((char) => {
        if (char.textContent === '\u00a0' || !char.textContent.trim()) return
        const isBold = glyphIndex % 2 === 0
        glyphIndex += 1
        slots.set(char, isBold)
        const initial = isBold ? boldW : lightW
        bases.set(char, initial)
        weights.set(char, initial)
        char.style.setProperty('--char-wght', initial.toFixed(2))
        elements.push(char)
      })
    })
    chars = elements
    measureChars()
  }

  applyInitialPattern()
  document.fonts.ready.then(applyInitialPattern).catch(applyInitialPattern)
  if (reduce || !hasPointer) return () => {}

  const radius = 205
  const falloff = 1.95
  const pointerSmooth = 0.09
  const weightEase = 0.1
  const releaseEase = 0.078

  let mx = -9999
  let my = -9999
  let px = -9999
  let py = -9999
  let active = false
  let visible = false
  let raf = 0
  let frame = 0

  const charOpacity = (char) => {
    const inline = char.style.opacity
    if (inline !== '') return Number.parseFloat(inline)
    if (frame % 4 === 0) return Number.parseFloat(getComputedStyle(char).opacity)
    return 1
  }

  const charReady = (char) => {
    const heading = char.closest('.sticky-title-el')
    if (!heading) return false
    if (getComputedStyle(heading).visibility === 'hidden') return false
    return charOpacity(char) > 0.08
  }

  const pointerInsideWrap = () => {
    const rect = wrap.getBoundingClientRect()
    return px >= rect.left && px <= rect.right && py >= rect.top && py <= rect.bottom
  }

  const tick = () => {
    if (!visible) {
      raf = 0
      return
    }

    px += (mx - px) * pointerSmooth
    py += (my - py) * pointerSmooth
    active = pointerInsideWrap()
    frame += 1

    let settling = false

    for (const char of chars) {
      const isBold = slots.get(char)
      if (typeof isBold !== 'boolean' || !charReady(char)) continue

      const rect = char.getBoundingClientRect()
      if (!rect.width) continue

      const cx = rect.left + rect.width * 0.5
      const cy = rect.top + rect.height * 0.5
      const dist = Math.hypot(px - cx, py - cy)
      const influence = active ? Math.max(0, 1 - dist / radius) ** falloff : 0
      const initial = bases.get(char) ?? (isBold ? boldW : lightW)
      const opposite = isBold ? lightW : boldW
      const target = initial + (opposite - initial) * influence
      const current = weights.get(char) ?? initial
      const ease = active || influence > 0.003 ? weightEase : releaseEase
      const next = current + (target - current) * ease
      weights.set(char, next)
      char.style.setProperty('--char-wght', next.toFixed(2))

      if (Math.abs(next - initial) > 0.3) settling = true
    }

    if (active || settling) raf = requestAnimationFrame(tick)
    else raf = 0
  }

  const startLoop = () => {
    if (!raf && visible) raf = requestAnimationFrame(tick)
  }

  const stopLoop = () => {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
  }

  const onMove = (event) => {
    mx = event.clientX
    my = event.clientY
    startLoop()
  }

  const onThemeChange = () => {
    ;({ bold: boldW, light: lightW } = readWeights())
    applyInitialPattern()
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting ?? false
    if (visible) {
      applyInitialPattern()
      startLoop()
    } else {
      stopLoop()
      applyInitialPattern()
    }
  })

  const ro = new ResizeObserver(() => {
    applyInitialPattern()
    startLoop()
  })

  const themeObserver = new MutationObserver(onThemeChange)
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })

  observer.observe(wrap)
  ro.observe(container)
  window.addEventListener('pointermove', onMove, { passive: true })

  return () => {
    stopLoop()
    themeObserver.disconnect()
    observer.disconnect()
    ro.disconnect()
    window.removeEventListener('pointermove', onMove)
    applyInitialPattern()
  }
}

function initStickyTitleScroll(wrap, headings) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) {
    headings.forEach((heading) => {
      if (!heading) return
      gsap.set(heading, { visibility: 'visible' })
      gsap.set(heading.querySelectorAll('.sticky-title-char'), { autoAlpha: 1 })
    })
    return
  }

  const masterTl = gsap.timeline({
    scrollTrigger: {
      trigger: wrap,
      start: 'top 40%',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
    },
  })

  const revealDuration = 0.7
  const fadeOutDuration = 0.7
  const overlapOffset = 0.15

  headings.forEach((heading, index) => {
    if (!heading) return
    const chars = heading.querySelectorAll('.sticky-title-char')
    gsap.set(chars, { autoAlpha: 0 })
    gsap.set(heading, { visibility: 'visible' })

    const headingTl = gsap.timeline()
    headingTl.to(chars, {
      autoAlpha: 1,
      stagger: { amount: revealDuration, from: 'start' },
      duration: revealDuration,
    })

    if (index < headings.length - 1) {
      headingTl.to(chars, {
        autoAlpha: 0,
        stagger: { amount: fadeOutDuration, from: 'end' },
        duration: fadeOutDuration,
      })
    }

    if (index === 0) {
      masterTl.add(headingTl)
    } else {
      masterTl.add(headingTl, `-=${overlapOffset}`)
    }
  })
}

export function useStickyTitleSection(wrapRef, containerRef, canvasRef, headingRefs) {
  useEffect(() => {
    const wrap = wrapRef.current
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return undefined

    const headings = headingRefs.map((ref) => ref.current).filter(Boolean)
    const disposeDots = initDotsGrid(wrap, canvas)
    const disposeEndBg = initLightEndBackground(wrap, container)
    const disposePin = initStickyPin(wrap, container)
    const disposeStackedType = initStackedTypography(wrap, container)

    const ctx = gsap.context(() => {
      initStickyTitleScroll(wrap, headings)
    }, wrap)

    const refresh = () => ScrollTrigger.refresh()
    const refreshTimer = window.setTimeout(refresh, 100)

    return () => {
      window.clearTimeout(refreshTimer)
      ctx.revert()
      disposeEndBg()
      disposePin()
      disposeStackedType()
      disposeDots()
    }
  }, [wrapRef, containerRef, canvasRef])
}