const NS = 'http://www.w3.org/2000/svg'
const PAD = 8
const VIEW_BOX = [0, 0, 1920, 622]
const MASK_URL = '/assets/melon-hero/jay-gradient-tlo.svg'

function pct(value, total) {
  return `${((value / total) * 100).toFixed(4)}%`
}

function buildSlice(className, pathD, clip, maskVar) {
  const clipWrap = document.createElement('div')
  clipWrap.className = 'hero__wm-clip'
  clipWrap.style.clipPath = clip
  const layer = document.createElement('div')
  layer.className = className
  layer.style.setProperty('--wm-mask', maskVar)
  clipWrap.append(layer)
  return clipWrap
}

export function mountBannerWordmark(hero, opts = {}) {
  const { onSwap } = opts
  const wordmark = hero.querySelector('.hero__wordmark')
  const silhouette = hero.querySelector('.hero__silhouette')
  if (!wordmark || !silhouette) return Promise.resolve(null)

  return fetch(MASK_URL)
    .then((res) => res.text())
    .then((svgText) => {
      const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml')
      const paths = [...doc.querySelectorAll('path')]
      if (!paths.length) return null

      const measureHost = document.createElementNS(NS, 'svg')
      measureHost.setAttribute('viewBox', VIEW_BOX.join(' '))
      measureHost.setAttribute('width', '10')
      measureHost.setAttribute('height', '10')
      measureHost.style.cssText =
        'position:absolute;left:0;top:0;width:10px;height:10px;visibility:hidden;pointer-events:none'
      document.body.append(measureHost)

      const [, vY, vW, vH] = VIEW_BOX
      const wmClips = []
      const silClips = []
      const letters = []

      paths.forEach((pathEl, index) => {
        const pathD = pathEl.getAttribute('d') ?? ''
        const clone = document.createElementNS(NS, 'path')
        clone.setAttribute('d', pathD)
        measureHost.append(clone)
        const box = clone.getBBox()
        clone.remove()

        const top = Math.max(vY, box.y - PAD)
        const bottom = Math.min(vY + vH, box.y + box.height + PAD)
        const left = Math.max(0, box.x - PAD)
        const right = Math.min(vW, box.x + box.width + PAD)
        const clip = `inset(${pct(top - vY, vH)} ${pct(vW - right, vW)} ${pct(vY + vH - bottom, vH)} ${pct(left, vW)})`
        const mini = `<svg xmlns="${NS}" viewBox="${VIEW_BOX.join(' ')}" width="${vW}" height="${vH}" preserveAspectRatio="none"><path fill="white" d="${pathD}"/></svg>`
        const maskVar = `url("data:image/svg+xml,${encodeURIComponent(mini)}")`

        wmClips.push(buildSlice('hero__wm-slice', pathD, clip, maskVar))
        silClips.push(buildSlice('hero__sil-slice', pathD, clip, maskVar))
        letters.push({ y: ((bottom - top) / vH) * 105, index })
      })

      measureHost.remove()
      wordmark.replaceChildren(...wmClips)
      silhouette.replaceChildren(...silClips)
      hero.dataset.wmSplit = 'true'

      const layers = [...wmClips, ...silClips]
      const split = {
        layers,
        letters,
        revert() {
          wordmark.replaceChildren()
          silhouette.replaceChildren()
          delete hero.dataset.wmSplit
        },
      }
      onSwap?.(split)
      return {
        ...split,
        destroy() {
          split.revert()
        },
      }
    })
    .catch(() => null)
}