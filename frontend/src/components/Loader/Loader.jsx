import { useEffect, useRef, useState } from 'react'
import { runLoader } from './loaderMotion.js'
import './Loader.css'

let loaderSettled = false

export default function Loader() {
  const rootRef = useRef(null)
  const [done, setDone] = useState(loaderSettled)
  const runId = useRef(0)

  useEffect(() => {
    if (loaderSettled || done) return undefined
    const id = ++runId.current
    const root = rootRef.current
    if (!root) return undefined
    const teardown = runLoader(root, {
      onDone: () => {
        if (runId.current !== id) return
        loaderSettled = true
        setDone(true)
      },
    })
    return () => {
      if (runId.current === id) teardown()
    }
  }, [done])

  if (done) return null

  return (
    <div
      ref={rootRef}
      className="f-ld"
      hidden
      aria-hidden="true"
      role="progressbar"
      aria-label="Loading the page"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <div className="f-ld__sheet" aria-hidden="true" />
      <div className="f-ld__panel">
        <div className="f-ld__content" aria-hidden="true">
          <div className="f-ld__mark">
            <div className="f-ld__mark-inner">
              <p className="f-ld__mark-ghost">jay varmora</p>
              <p className="f-ld__mark-fill">jay varmora</p>
            </div>
          </div>
          <div className="f-ld__labels">
            <span className="f-ld__label">Loading</span>
            <span className="f-ld__label">Ready</span>
          </div>
          <p className="f-ld__count">
            <span className="f-ld__num">000</span>
            <span className="f-ld__pct">%</span>
          </p>
        </div>
        <div className="f-ld__bar" aria-hidden="true" />
      </div>
    </div>
  )
}