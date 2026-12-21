import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const LINES = ['JAY', 'VARMORA']
const FALLBACK_ACTIVE = '#93BE4A'
const FALLBACK_IDLE = '#FFFFFF'
const DISPLAY_WEIGHT = 800
const LINE_HEIGHT_RATIO = 0.96
const TRACKING_EM = 0.045

function drawTrackedLine(ctx, text, x, y, trackingPx) {
  let cursor = x
  for (const char of text) {
    ctx.fillText(char, cursor, y)
    cursor += ctx.measureText(char).width + trackingPx
  }
}

export function useHeroDots(canvasRef, heroRef) {
  useEffect(() => {
    const cv = canvasRef.current
    const hero = heroRef.current
    if (!cv || !hero) return undefined

    const ctx = cv.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let dpr = 1
    let points = []
    let mx = -9999
    let my = -9999
    let start = performance.now()
    let lastWidth = 0
    let visible = true
    let raf = 0
    let resizeTimer = 0
    let dotActive = FALLBACK_ACTIVE
    let dotIdle = FALLBACK_IDLE

    const syncDotColors = () => {
      const style = getComputedStyle(hero)
      dotActive = style.getPropertyValue('--hero-dot-active').trim() || FALLBACK_ACTIVE
      dotIdle = style.getPropertyValue('--hero-dot-idle').trim() || FALLBACK_IDLE
    }

    const onMove = (event) => {
      const rect = cv.getBoundingClientRect()
      mx = event.clientX - rect.left
      my = event.clientY - rect.top
    }

    const onLeave = () => {
      mx = -9999
      my = -9999
    }

    const build = (settled = false) => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = cv.clientWidth
      height = cv.clientHeight
      cv.width = width * dpr
      cv.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const mobile = width < 760
      const gap = mobile ? 5 : 8
      const offscreen = document.createElement('canvas')
      offscreen.width = width
      offscreen.height = height
      const offCtx = offscreen.getContext('2d')

      offCtx.fillStyle = '#ffffff'
      offCtx.textBaseline = 'alphabetic'

      let fontSize = mobile ? width * 0.4 : height * 0.42
      const fontFamily = '"Big Shoulders Display", Impact, sans-serif'
      offCtx.font = `${DISPLAY_WEIGHT} ${fontSize}px ${fontFamily}`

      const tracking = fontSize * TRACKING_EM
      const maxLineWidth = Math.max(
        ...LINES.map((line) => {
          let total = 0
          for (let i = 0; i < line.length; i += 1) {
            total += offCtx.measureText(line[i]).width + (i < line.length - 1 ? tracking : 0)
          }
          return total
        }),
      )

      const fitScale =
        (mobile ? (width - 48) * (height < 600 ? 0.84 : 1) : width * 0.48) / maxLineWidth
      fontSize *= fitScale
      offCtx.font = `${DISPLAY_WEIGHT} ${fontSize}px ${fontFamily}`

      const lineHeight = fontSize * LINE_HEIGHT_RATIO
      const trackingPx = fontSize * TRACKING_EM
      const meta = hero.querySelector('.hero-meta')
      const top = mobile
        ? meta
          ? meta.offsetTop - 40 - 2 * lineHeight + fontSize * 0.06
          : height * 0.38
        : height * 0.09

      LINES.forEach((line, index) => {
        drawTrackedLine(
          offCtx,
          line,
          mobile ? 22 : 50,
          top + lineHeight * (index + 1) - fontSize * 0.06,
          trackingPx,
        )
      })

      const data = offCtx.getImageData(0, 0, width, height).data
      points = []

      for (let y = 0; y < height; y += gap) {
        for (let x = 0; x < width; x += gap) {
          if (data[(y * width + x) * 4 + 3] > 128) {
            const isSettled = reduce || settled
            points.push({
              hx: x,
              hy: y,
              x: isSettled ? x : x + (Math.random() - 0.5) * width * 0.6,
              y: isSettled ? y : height + Math.random() * height * 0.5,
              vx: 0,
              vy: 0,
              dl: (x / width) * 0.9 + Math.random() * 0.25,
              r: mobile ? 1.5 : 2.2,
            })
          }
        }
      }

      lastWidth = width
      start = settled ? performance.now() - 10000 : performance.now()
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      const elapsed = (performance.now() - start) / 1000

      for (const point of points) {
        if (!reduce) {
          let ax = (point.hx - point.x) * (elapsed > point.dl + 0.4 ? 0.06 : 0)
          let ay = (point.hy - point.y) * (elapsed > point.dl + 0.4 ? 0.06 : 0)

          const dx = point.x - mx
          const dy = point.y - my
          const distSq = dx * dx + dy * dy
          const radius = width < 760 ? 60 : 130

          if (distSq < radius * radius) {
            const force = (1 - Math.sqrt(distSq) / radius) * 7
            const angle = Math.atan2(dy, dx)
            ax += Math.cos(angle) * force
            ay += Math.sin(angle) * force
          }

          point.vx = (point.vx + ax) * 0.82
          point.vy = (point.vy + ay) * 0.82
          point.x += point.vx
          point.y += point.vy
        }

        const offset = Math.hypot(point.x - point.hx, point.y - point.hy)
        ctx.fillStyle = offset > 6 ? dotActive : dotIdle
        ctx.beginPath()
        ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2)
        ctx.fill()
      }

      raf = !reduce && visible ? requestAnimationFrame(draw) : 0
    }

    const startLoop = () => {
      build(false)
      draw()
    }

    const observer = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true
      if (visible && !raf && !reduce && points.length) raf = requestAnimationFrame(draw)
    })

    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => {
        if (cv.clientWidth === lastWidth && cv.clientHeight === height) return
        build(cv.clientWidth === lastWidth)
        if (reduce || !raf) draw()
      }, 200)
    }

    const themeObserver = new MutationObserver(() => {
      syncDotColors()
      draw()
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    })

    observer.observe(cv)
    hero.addEventListener('pointermove', onMove)
    hero.addEventListener('pointerleave', onLeave)
    window.addEventListener('resize', onResize)

    syncDotColors()
    document.fonts.ready.then(startLoop, startLoop)

    return () => {
      themeObserver.disconnect()
      observer.disconnect()
      hero.removeEventListener('pointermove', onMove)
      hero.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', onResize)
      window.clearTimeout(resizeTimer)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [canvasRef, heroRef])
}

gsap.registerPlugin(ScrollTrigger)

export function useHeroMotion(heroRef, photoRef) {
  useEffect(() => {
    const hero = heroRef.current
    const photo = photoRef.current
    if (!hero) return undefined

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      gsap.set(hero.querySelectorAll('.rv'), { opacity: 1, y: 0, clearProps: 'transform' })
      if (photo) gsap.set(photo, { opacity: 1, scale: 1 })
      return undefined
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        hero.querySelectorAll('.rv'),
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.08,
          delay: 0.45,
        },
      )

      if (photo) {
        gsap.fromTo(
          photo,
          { scale: 1.12, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 2,
            ease: 'expo.out',
            delay: 0.4,
            clearProps: 'transform',
          },
        )
      }
    }, hero)

    return () => ctx.revert()
  }, [heroRef, photoRef])
}