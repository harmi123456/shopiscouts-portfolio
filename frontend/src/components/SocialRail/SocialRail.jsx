import { useEffect, useId, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  CUSTOMIZE_MAILTO,
  JAY_EMAIL,
  SOCIAL_DOCK_TITLE,
  SOCIAL_LINKS,
} from './socialData.js'
import { openContactDrawer } from '../Contact/contactDrawerBus.js'
import ButtonArrow from '../ui/ButtonArrow.jsx'
import './SocialRail.css'

export default function SocialRail() {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const rootRef = useRef(null)
  const panelId = useId()
  const copyTimerRef = useRef(null)
  const location = useLocation()
  const dockLiftRef = useRef({
    bindFooter: () => {},
    updateFooterOffset: () => {},
  })

  useEffect(() => {
    if (!open) return undefined
    const onDocPointer = (event) => {
      if (rootRef.current?.contains(event.target)) return
      setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onDocPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDocPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const liftSteps = Array.from({ length: 21 }, (_, index) => index / 20)
    let footer = null
    let io = null
    let ro = null
    let contentObserver = null
    let scrollBound = false

    const updateFooterOffset = () => {
      if (!footer || !footer.isConnected) {
        root.style.setProperty('--social-dock-footer-lift', '0px')
        return
      }

      const footerTop = footer.getBoundingClientRect().top
      const viewportH = window.innerHeight
      const dockInset = 12
      const gap = 8
      const dockH = root.offsetHeight || 124
      const rawLift = viewportH - footerTop - dockInset + gap
      const maxLift = Math.max(0, viewportH - dockH - dockInset - 16)
      const lift = Math.min(maxLift, Math.max(0, rawLift))
      root.style.setProperty('--social-dock-footer-lift', `${lift}px`)
    }

    const teardownFooter = () => {
      io?.disconnect()
      ro?.disconnect()
      io = null
      ro = null
      footer = null
    }

    const bindFooter = () => {
      teardownFooter()
      footer = document.querySelector('.site-footer')
      if (!footer) {
        updateFooterOffset()
        return false
      }

      updateFooterOffset()

      io = new IntersectionObserver(() => updateFooterOffset(), {
        root: null,
        threshold: liftSteps,
      })
      io.observe(footer)

      ro = new ResizeObserver(updateFooterOffset)
      ro.observe(footer)

      return true
    }

    dockLiftRef.current = { bindFooter, updateFooterOffset }

    const onScroll = () => updateFooterOffset()

    const attachScroll = () => {
      if (scrollBound) return
      scrollBound = true
      ScrollTrigger.addEventListener('scroll', onScroll)
      ScrollTrigger.addEventListener('scrollEnd', onScroll)
      window.addEventListener('resize', onScroll, { passive: true })
    }

    const onSmootherReady = () => {
      bindFooter()
      updateFooterOffset()
      attachScroll()
    }

    if (!bindFooter()) {
      const content = document.getElementById('smooth-content')
      if (content) {
        contentObserver = new MutationObserver(() => {
          if (bindFooter()) {
            updateFooterOffset()
            attachScroll()
            contentObserver?.disconnect()
            contentObserver = null
          }
        })
        contentObserver.observe(content, { childList: true, subtree: true })
      }
    } else {
      attachScroll()
    }

    if (document.documentElement.classList.contains('gsap-smooth-active')) {
      onSmootherReady()
    }

    window.addEventListener('scrollsmoother:ready', onSmootherReady)

    window.setTimeout(() => {
      bindFooter()
      updateFooterOffset()
    }, 480)

    return () => {
      contentObserver?.disconnect()
      teardownFooter()
      window.removeEventListener('scrollsmoother:ready', onSmootherReady)
      if (scrollBound) {
        ScrollTrigger.removeEventListener('scroll', onScroll)
        ScrollTrigger.removeEventListener('scrollEnd', onScroll)
        window.removeEventListener('resize', onScroll)
      }
      root.style.removeProperty('--social-dock-footer-lift')
      dockLiftRef.current = {
        bindFooter: () => {},
        updateFooterOffset: () => {},
      }
    }
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const syncDockPosition = () => {
      const { bindFooter, updateFooterOffset } = dockLiftRef.current
      bindFooter()
      updateFooterOffset()
    }

    const onReady = () => syncDockPosition()
    window.addEventListener('scrollsmoother:ready', onReady)

    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(syncDockPosition)
    })

    const timer = window.setTimeout(syncDockPosition, 520)

    return () => {
      window.removeEventListener('scrollsmoother:ready', onReady)
      cancelAnimationFrame(raf1)
      if (raf2) cancelAnimationFrame(raf2)
      window.clearTimeout(timer)
    }
  }, [location.pathname])

  const openFormFromBadge = () => {
    setOpen(false)
    openContactDrawer()
  }

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(JAY_EMAIL)
      setCopied(true)
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="social-dock" ref={rootRef}>
      <div className={`social-dock__trigger${open ? ' is-open' : ''}`}>
        <button
          type="button"
          className="social-dock__handle site-btn--motion site-btn--motion--dock-handle"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? 'Close social dock' : 'Open social dock'}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="social-dock__handle-icon" aria-hidden="true">
            <i className={open ? 'fa-solid fa-xmark' : 'fa-solid fa-plus'} />
          </span>
          <span className="social-dock__handle-text">
            {open ? 'Close' : SOCIAL_DOCK_TITLE}
          </span>
        </button>
        <div
          className="social-dock__panel"
          id={panelId}
          role="region"
          aria-label="Social media links"
          aria-hidden={!open}
        >
          <div className="social-dock__panel-head">
            <button
              type="button"
              className="social-dock__badge site-btn--motion site-btn--motion--compact"
              onClick={openFormFromBadge}
            >
              {SOCIAL_DOCK_TITLE}
            </button>
          </div>
          <ul className="social-dock__links">
            {SOCIAL_LINKS.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  title={item.label}
                >
                  <i className={item.icon} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <a className="social-dock__customize site-btn--motion site-btn--motion--full" href={CUSTOMIZE_MAILTO}>
            <span>Customize Service</span>
            <ButtonArrow />
          </a>
          <button type="button" className="social-dock__copy" onClick={copyEmail}>
            <i
              className={copied ? 'fa-solid fa-check' : 'fa-regular fa-copy'}
              aria-hidden="true"
            />
            <span>{copied ? 'Email Copied!' : 'Copy Email'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}