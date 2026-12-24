import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { useTheme } from '../theme/ThemeProvider'
import './Header.css'

gsap.registerPlugin(ScrollTrigger)

const DESKTOP_LINKS = [
  { sectionId: 'proof', label: 'Experience' },
  { sectionId: 'latest-work', label: 'Selected Work' },
  { sectionId: 'about', label: 'About' },
  { sectionId: 'process', label: 'Process' },
  { sectionId: 'services', label: 'Services' },
  { sectionId: 'contact', label: 'Contact' },
]

const MOBILE_LINKS = [
  { sectionId: 'proof', num: '01', label: 'Experience' },
  { sectionId: 'latest-work', num: '02', label: 'Selected Work' },
  { sectionId: 'about', num: '03', label: 'About' },
  { sectionId: 'process', num: '04', label: 'Process' },
  { sectionId: 'services', num: '05', label: 'Services' },
  { sectionId: 'contact', num: '06', label: 'Contact' },
]

const LEGACY_HOME = '/old'

const MENU_MS = 800
const NAV_SCROLL_DURATION = 1.45
/** Keeps section titles below floating nav (scroll-mt-20 ≈ 80px) */
const NAV_SCROLL_OFFSET_PX = 80
const LATEST_WORK_SCROLL_OFFSET_PX = 112
const NAV_SCROLL_ALIGN = `top top+=${NAV_SCROLL_OFFSET_PX}`

function navScrollAlignFor(sectionId, target) {
  const id = sectionId || target?.id || ''
  if (id === 'latest-work') return `top top+=${LATEST_WORK_SCROLL_OFFSET_PX}`
  return NAV_SCROLL_ALIGN
}
const NAV_INDICATOR_SECTIONS = new Set(DESKTOP_LINKS.map(({ sectionId }) => sectionId))

const HOME_SPY_SECTIONS = [
  { domId: 'home-hero', navId: '' },
  { domId: 'proof', navId: 'proof' },
  { domId: 'latest-work', navId: 'latest-work' },
  { domId: 'about-us-v2', navId: 'about' },
  { domId: 'process', navId: 'process' },
  { domId: 'services', navId: 'services' },
  { domId: 'contact-v2', navId: 'contact' },
]

const OLD_SPY_SECTIONS = [
  { domId: 'hero', navId: '' },
  { domId: 'latest-work', navId: 'latest-work' },
  { domId: 'about', navId: 'about' },
  { domId: 'services', navId: 'services' },
  { domId: 'contact', navId: 'contact' },
]

function navSectionBase(_sectionId, pathname) {
  if (pathname === '/') return '/'
  return LEGACY_HOME
}

function navSectionHref(sectionId, pathname) {
  return `${navSectionBase(sectionId, pathname)}#${sectionId}`
}

function spySectionsForPath(pathname) {
  return pathname === '/' ? HOME_SPY_SECTIONS : OLD_SPY_SECTIONS
}

function resolveActiveNavSection(pathname) {
  const sections = spySectionsForPath(pathname)
  const vh = window.innerHeight
  const contactDomId = pathname === '/' ? 'contact-v2' : 'contact'
  const contactEl = document.getElementById(contactDomId)

  if (contactEl) {
    const rect = contactEl.getBoundingClientRect()
    const visible = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0))
    const contactBandTop = vh * 0.22
    if (visible >= Math.min(vh * 0.18, 140) && rect.top < vh * 0.88 && rect.bottom > contactBandTop) {
      return 'contact'
    }
  }

  const marker = vh * 0.36
  let next = ''
  for (const { domId, navId } of sections) {
    const el = document.getElementById(domId)
    if (!el) continue
    const rect = el.getBoundingClientRect()
    if (rect.top <= marker && rect.bottom >= marker) next = navId
  }
  return next
}

function resolveDomSectionId(sectionId, pathname) {
  if (pathname !== '/') return sectionId
  if (sectionId === 'about') return 'about-us-v2'
  if (sectionId === 'contact') return 'contact-v2'
  if (sectionId === 'process') return 'process'
  return sectionId
}

function clampSmootherScrollTop(smoother, value) {
  const max = ScrollTrigger.maxScroll(window)
  return Math.min(Math.max(0, value), max)
}

function scrollToElement(target, sectionId = '') {
  if (!target) return false
  const align = navScrollAlignFor(sectionId, target)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const smoother = ScrollSmoother.get()
  if (smoother) {
    ScrollTrigger.refresh()
    if (reduced) {
      smoother.scrollTo(target, false, align)
    } else if (typeof smoother.offset === 'function') {
      const y = clampSmootherScrollTop(smoother, smoother.offset(target, align))
      gsap.to(smoother, {
        scrollTop: y,
        duration: NAV_SCROLL_DURATION,
        ease: 'power2.inOut',
        overwrite: 'auto',
        onComplete: () => {
          const max = ScrollTrigger.maxScroll(window)
          if (smoother.scrollTop() > max) smoother.scrollTop(max)
        },
      })
    } else {
      smoother.scrollTo(target, false, align)
    }
  } else {
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }
  return true
}

function BrandMark() {
  return (
    <img
      className="nav__brand-mark"
      src="/brand/jay-monogram.svg"
      width={18}
      height={18}
      alt=""
      decoding="async"
    />
  )
}

export default function Header() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { isDark, toggleTheme } = useTheme()
  const menuId = useId().replace(/:/g, '')
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuVisible, setMenuVisible] = useState(false)
  const [activeSectionId, setActiveSectionId] = useState('')
  const closeTimer = useRef(null)
  const navLinksRef = useRef(null)
  const navIndicatorRef = useRef(null)

  const openMenu = useCallback(() => {
    window.clearTimeout(closeTimer.current)
    setMenuVisible(true)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setMenuOpen(true))
    })
  }, [])

  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    closeTimer.current = window.setTimeout(() => {
      setMenuVisible(false)
    }, MENU_MS)
  }, [])

  const goTo = useCallback(
    (to, { closeMenuAfter = false } = {}) =>
      (event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return
        }
        event.preventDefault()
        navigate(to)
        if (closeMenuAfter) closeMenu()
      },
    [navigate, closeMenu],
  )

  const goToSection = useCallback(
    (sectionId, { closeMenuAfter = false } = {}) =>
      (event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return
        }
        event.preventDefault()

        const base = navSectionBase(sectionId, pathname)
        const domId = resolveDomSectionId(sectionId, base)
        const scrollToTarget = () => scrollToElement(document.getElementById(domId), sectionId)

        const runScroll = () => {
          if (!scrollToTarget()) {
            requestAnimationFrame(() => {
              if (!scrollToTarget()) {
                window.setTimeout(scrollToTarget, 160)
              }
            })
          }
        }

        if (pathname !== base) {
          navigate(base, { preventScrollReset: true })
          window.setTimeout(() => {
            runScroll()
            window.history.replaceState(null, '', `${base}#${sectionId}`)
          }, 320)
        } else {
          window.history.replaceState(null, '', `${base}#${sectionId}`)
          runScroll()
        }

        setActiveSectionId(sectionId)
        if (closeMenuAfter) closeMenu()
      },
    [navigate, pathname, closeMenu],
  )

  const goToHero = useCallback(
    ({ closeMenuAfter = false } = {}) =>
      (event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return
        }
        event.preventDefault()

        const runScroll = () => {
          const target = document.getElementById('home-hero')
          if (!scrollToElement(target)) {
            requestAnimationFrame(() => {
              scrollToElement(document.getElementById('home-hero'))
            })
          }
          setActiveSectionId('')
          window.history.replaceState(null, '', '/')
        }

        if (pathname !== '/') {
          navigate('/', { preventScrollReset: true })
          window.setTimeout(runScroll, 320)
        } else {
          runScroll()
        }

        if (closeMenuAfter) closeMenu()
      },
    [navigate, pathname, closeMenu],
  )

  const toggleMenu = useCallback(() => {
    if (menuVisible) closeMenu()
    else openMenu()
  }, [menuVisible, closeMenu, openMenu])

  useEffect(() => {
    document.documentElement.classList.toggle('mn-open', menuOpen && menuVisible)
    return () => document.documentElement.classList.remove('mn-open')
  }, [menuOpen, menuVisible])

  useEffect(() => {
    if (!menuVisible || !menuOpen) return undefined

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen, menuVisible, closeMenu])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const positionNavIndicator = useCallback(() => {
    const list = navLinksRef.current
    const indicator = navIndicatorRef.current
    if (!list || !indicator) return

    if (!activeSectionId || !NAV_INDICATOR_SECTIONS.has(activeSectionId)) {
      indicator.style.opacity = '0'
      indicator.style.width = '0'
      return
    }

    const activeLink = list.querySelector(`[data-nav-section="${activeSectionId}"]`)
    if (!activeLink) {
      indicator.style.opacity = '0'
      return
    }

    const listRect = list.getBoundingClientRect()
    const linkRect = activeLink.getBoundingClientRect()
    indicator.style.opacity = '1'
    indicator.style.width = `${linkRect.width}px`
    indicator.style.height = `${linkRect.height}px`
    indicator.style.transform = `translate3d(${linkRect.left - listRect.left}px, ${linkRect.top - listRect.top}px, 0)`
  }, [activeSectionId])

  useLayoutEffect(() => {
    positionNavIndicator()
    const onResize = () => positionNavIndicator()
    window.addEventListener('resize', onResize, { passive: true })
    ScrollTrigger.addEventListener('scrollEnd', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      ScrollTrigger.removeEventListener('scrollEnd', onResize)
    }
  }, [positionNavIndicator, pathname])

  useEffect(() => {
    let raf = 0

    const updateActive = () => {
      const next = resolveActiveNavSection(pathname)
      setActiveSectionId((prev) => (prev === next ? prev : next))
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(updateActive)
    }

    let attached = false
    const boot = () => {
      if (attached) return
      attached = true
      updateActive()
      ScrollTrigger.addEventListener('scroll', onScroll)
      ScrollTrigger.addEventListener('scrollEnd', onScroll)
    }

    if (document.documentElement.classList.contains('gsap-smooth-active')) {
      boot()
    } else {
      window.addEventListener('scrollsmoother:ready', boot, { once: true })
    }

    const delayed = window.setTimeout(updateActive, 420)

    return () => {
      window.clearTimeout(delayed)
      window.removeEventListener('scrollsmoother:ready', boot)
      if (attached) {
        ScrollTrigger.removeEventListener('scroll', onScroll)
        ScrollTrigger.removeEventListener('scrollEnd', onScroll)
      }
      cancelAnimationFrame(raf)
    }
  }, [pathname])

  return (
    <>
      <header className="nav">
        <nav className="nav__bar" aria-label="Primary">
          <a className="nav__mark" href="/" onClick={goToHero()} aria-label="Jay Varmora, home">
            <BrandMark />
          </a>

          <ul className="nav__links" role="list" ref={navLinksRef}>
            <span className="nav__active-indicator" ref={navIndicatorRef} aria-hidden="true" />
            {DESKTOP_LINKS.map(({ sectionId, label }) => {
              const active = activeSectionId === sectionId
              return (
                <li key={sectionId} className="nav__item">
                  <a
                    className={`nav__link${active ? ' is-active' : ''}`}
                    href={navSectionHref(sectionId, pathname)}
                    data-nav-section={sectionId}
                    onClick={goToSection(sectionId)}
                    aria-current={active ? 'page' : undefined}
                  >
                    {active ? <span className="nav__link-dot" aria-hidden="true" /> : null}
                    <span>{label}</span>
                  </a>
                </li>
              )
            })}
            <li className="nav__item nav__item--divider" aria-hidden="true">
              <span className="nav__divider" />
            </li>
            <li className="nav__item">
              <a className="nav__link nav__link--old" href="/old" onClick={goTo('/old')}>
                <span>Old</span>
                <span className="material-symbols-outlined nav__icon-outward" aria-hidden="true">
                  arrow_outward
                </span>
              </a>
            </li>
          </ul>

          <div className="nav__actions">
            <button
              type="button"
              className="nav__theme"
              onClick={toggleTheme}
              aria-pressed={!isDark}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              <span className="material-symbols-outlined nav__theme-icon" aria-hidden="true">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            <button
              type="button"
              className="nav__menu-button"
              id="mtog"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={toggleMenu}
            >
              <svg
                className="nav__menu-icon"
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <line x1="2.75" y1="5.75" x2="13.25" y2="5.75" />
                <line x1="2.75" y1="10.25" x2="13.25" y2="10.25" />
              </svg>
            </button>
          </div>
        </nav>
      </header>

      <div
        className={`mnav${menuOpen && menuVisible ? ' is-open' : ''}`}
        id={menuId}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!menuVisible}
      >
        <p className="mn-k">
          <span>
            <i />
            Index
          </span>
          <span>Jay Varmora — Shopify Developer</span>
        </p>
        <nav aria-label="Menu">
          <ol className="mn-l">
            {MOBILE_LINKS.map(({ sectionId, num, label }) => (
              <li key={sectionId}>
                <a
                  href={navSectionHref(sectionId, pathname)}
                  onClick={goToSection(sectionId, { closeMenuAfter: true })}
                  aria-current={activeSectionId === sectionId ? 'page' : undefined}
                >
                  <span className="mn-n">{num}</span>
                  <span className="mn-t">{label}</span>
                  <span className="mn-a" aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            ))}
            <li>
              <a href="/old" onClick={goTo('/old', { closeMenuAfter: true })}>
                <span className="mn-n">06</span>
                <span className="mn-t">Old</span>
                <span className="mn-a" aria-hidden="true">
                  →
                </span>
              </a>
            </li>
          </ol>
        </nav>
        <div className="mn-f">
          <a className="m" href="mailto:jayvarmora16@gmail.com">
            jayvarmora16@gmail.com
          </a>
          <span className="so">
            <a
              href="https://www.linkedin.com/in/jay-varmora16/"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn ↗
            </a>
            <a href="https://twitter.com/Jay_varmora16" target="_blank" rel="noopener noreferrer">
              Twitter ↗
            </a>
          </span>
        </div>
      </div>
    </>
  )
}