import { blobPath } from './marqueeHoverBlob.js'

const LERP = 0.4

function readPoint(stage, clientX, clientY) {
  const rect = stage.getBoundingClientRect()
  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
  }
}

function syncMaskGeometry(stage, mask) {
  const w = Math.max(1, Math.round(stage.offsetWidth))
  const h = Math.max(1, Math.round(stage.offsetHeight))
  mask.setAttribute('x', '0')
  mask.setAttribute('y', '0')
  mask.setAttribute('width', String(w))
  mask.setAttribute('height', String(h))
  const cover = mask.querySelector('[data-mh-mask-cover], [data-mh-blur-mask-cover]')
  if (cover) {
    cover.setAttribute('width', String(w))
    cover.setAttribute('height', String(h))
  }
}

function syncMasks(stage, masks) {
  masks.forEach((mask) => syncMaskGeometry(stage, mask))
}

function setBlobPaths(path, revealPath, cutoutPath) {
  revealPath.setAttribute('d', path)
  cutoutPath.setAttribute('d', path)
}

export function initMarqueeHover(root) {
  if (root.dataset.marqueeHoverInit === '1') return () => {}
  root.dataset.marqueeHoverInit = '1'

  const stage = root.querySelector('.marquee-hover__stage')
  const blur = root.querySelector('.marquee-hover__blur')
  const sharp = root.querySelector('.marquee-hover__sharp')
  const revealPath = root.querySelector('[data-mh-blob-path]')
  const cutoutPath = root.querySelector('[data-mh-blur-cutout]')
  const revealMask = root.querySelector('[data-mh-mask]')
  const blurMask = root.querySelector('[data-mh-blur-mask]')
  const maskId = root.dataset.mhMaskId
  const blurMaskId = root.dataset.mhBlurMaskId

  if (
    !stage ||
    !blur ||
    !sharp ||
    !revealPath ||
    !cutoutPath ||
    !revealMask ||
    !blurMask ||
    !maskId ||
    !blurMaskId
  ) {
    return () => {}
  }

  const maskUrl = `url(#${maskId})`
  sharp.style.mask = maskUrl
  sharp.style.webkitMask = maskUrl

  const blurMaskUrl = `url(#${blurMaskId})`
  blur.style.mask = blurMaskUrl
  blur.style.webkitMask = blurMaskUrl

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const coarse =
    window.matchMedia('(hover: none) and (pointer: coarse)').matches ||
    window.matchMedia('(max-width: 900px)').matches

  /* Desktop scale unchanged; mobile uses a much smaller reveal lens */
  const radiusScale = coarse ? 0.5 : 1.12

  const rect0 = stage.getBoundingClientRect()
  let targetX = rect0.width * 0.5
  let targetY = rect0.height * 0.5
  let currentX = targetX
  let currentY = targetY
  let raf = 0
  let active = false
  let morphT = 0

  syncMasks(stage, [revealMask, blurMask])

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => syncMasks(stage, [revealMask, blurMask]))
      : null
  resizeObserver?.observe(stage)

  const clearBlob = () => setBlobPaths('', revealPath, cutoutPath)

  const tick = (now) => {
    morphT = now
    currentX += (targetX - currentX) * LERP
    currentY += (targetY - currentY) * LERP

    if (active) {
      setBlobPaths(
        blobPath(currentX, currentY, morphT, radiusScale),
        revealPath,
        cutoutPath,
      )
    }

    raf = requestAnimationFrame(tick)
  }

  const onPointerMove = (e) => {
    const pt = readPoint(stage, e.clientX, e.clientY)
    targetX = pt.x
    targetY = pt.y
    if (!active) {
      active = true
      root.classList.add('is-pointer-active')
    }
  }

  const onPointerEnter = (e) => {
    const pt = readPoint(stage, e.clientX, e.clientY)
    targetX = pt.x
    targetY = pt.y
    currentX = pt.x
    currentY = pt.y
    active = true
    root.classList.add('is-pointer-active')
  }

  const onPointerLeave = () => {
    active = false
    root.classList.remove('is-pointer-active')
    clearBlob()
  }

  const onTouchMove = (e) => {
    if (!e.touches.length) return
    const t = e.touches[0]
    const pt = readPoint(stage, t.clientX, t.clientY)
    targetX = pt.x
    targetY = pt.y
    active = true
    root.classList.add('is-pointer-active', 'is-touch')
  }

  const onTouchEnd = () => {
    if (!coarse) return
    active = false
    root.classList.remove('is-pointer-active')
    clearBlob()
  }

  clearBlob()
  raf = requestAnimationFrame(tick)

  if (!reduce) {
    stage.addEventListener('pointerenter', onPointerEnter)
    stage.addEventListener('pointermove', onPointerMove)
    stage.addEventListener('pointerleave', onPointerLeave)
    if (coarse) {
      root.classList.add('marquee-hover--touch')
      stage.addEventListener('touchmove', onTouchMove, { passive: true })
      stage.addEventListener('touchend', onTouchEnd, { passive: true })
      stage.addEventListener('touchcancel', onTouchEnd, { passive: true })
    }
  } else {
    root.classList.add('marquee-hover--reduced')
  }

  return () => {
    cancelAnimationFrame(raf)
    resizeObserver?.disconnect()
    stage.removeEventListener('pointerenter', onPointerEnter)
    stage.removeEventListener('pointermove', onPointerMove)
    stage.removeEventListener('pointerleave', onPointerLeave)
    stage.removeEventListener('touchmove', onTouchMove)
    stage.removeEventListener('touchend', onTouchEnd)
    stage.removeEventListener('touchcancel', onTouchEnd)
    sharp.style.mask = ''
    sharp.style.webkitMask = ''
    blur.style.mask = ''
    blur.style.webkitMask = ''
    root.classList.remove(
      'is-pointer-active',
      'is-touch',
      'marquee-hover--touch',
      'marquee-hover--reduced',
    )
    delete root.dataset.marqueeHoverInit
  }
}