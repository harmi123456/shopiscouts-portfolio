import { useEffect } from 'react'
import './SiteCursor.css'

function syncSiteCursorClass() {
  const fine = window.matchMedia('(min-width: 1025px) and (pointer: fine)')
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  document.documentElement.classList.toggle('site-cursor', fine.matches && !reduce.matches)
}

export default function SiteCursor() {
  useEffect(() => {
    syncSiteCursorClass()
    const fine = window.matchMedia('(min-width: 1025px) and (pointer: fine)')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => syncSiteCursorClass()
    fine.addEventListener('change', onChange)
    reduce.addEventListener('change', onChange)
    return () => {
      fine.removeEventListener('change', onChange)
      reduce.removeEventListener('change', onChange)
      document.documentElement.classList.remove('site-cursor')
    }
  }, [])

  return null
}