import { useEffect, useRef } from 'react'
import {
  PROOF_STRIP_EYEBROW,
  PROOF_STRIP_HEADLINE,
  PROOF_STRIP_HEADLINE_DIM,
  PROOF_STRIP_ITEMS,
} from './proofStripData.js'
import { initProofStrip } from './proofStripMotion.js'
import './ProofStrip.css'

function PriorityPanel({ item }) {
  return (
    <div className="proof-strip__prio-list">
      {(item.priorities || []).map((row) => (
        <div
          key={row.title}
          className={`proof-strip__prio${row.active ? ' is-active' : ''}${row.dim ? ' is-dim' : ''}`}
        >
          <span>{row.title}</span>
          <span>{row.tag}</span>
        </div>
      ))}
    </div>
  )
}

function AnalysePanel({ item }) {
  return (
    <div className={`proof-strip__panel-art proof-strip__panel-art--${item.id}`}>
      <div className="proof-strip__mock-phone" aria-hidden>
        <div className="proof-strip__mock-notch" />
        <div className="proof-strip__mock-screen proof-strip__mock-screen--heat" />
        <p className="proof-strip__mock-rage">dead clicks ×7</p>
        <div className="proof-strip__mock-bar proof-strip__mock-bar--a" />
        <div className="proof-strip__mock-bar proof-strip__mock-bar--b" />
      </div>
      <ul className="proof-strip__mock-metrics" aria-hidden>
        {['scroll depth', 'hero image', 'CTA visibility'].map((label, i) => (
          <li key={label}>
            <span>{label}</span>
            <span className="proof-strip__mock-track">
              <i style={{ width: `${72 + i * 8}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function MetricsPanel() {
  return (
    <div className="proof-strip__panel-art proof-strip__panel-art--cro">
      <div className="proof-strip__fund">
        <span className="proof-strip__fund-label">note 01</span>
        <p>Heavy product gallery assets deferred; hero fonts load without blocking render.</p>
      </div>
      <ul className="proof-strip__mock-metrics proof-strip__mock-metrics--wide">
        {[
          ['image payload', '76%'],
          ['third-party JS', '42%'],
          ['theme CSS', '68%'],
        ].map(([label, width]) => (
          <li key={label}>
            <span>{label}</span>
            <span className="proof-strip__mock-track">
              <i style={{ width }} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function BuildPanel() {
  return (
    <div className="proof-strip__panel-art proof-strip__panel-art--stores">
      <div className="proof-strip__code">
        <pre>
          <code>{`{%- comment -%} OS 2.0 section handoff {%- endcomment -%}\n<section class="proof-theme-block">\n  {% render 'featured-collection' %}\n</section>`}</code>
        </pre>
      </div>
    </div>
  )
}

function ProofPanel({ item, index }) {
  let body = null
  if (item.panelKind === 'priority') body = <PriorityPanel item={item} />
  else if (item.panelKind === 'analyse') body = <AnalysePanel item={item} />
  else if (item.panelKind === 'metrics') body = <MetricsPanel />
  else body = <BuildPanel />

  return (
    <div
      className={`proof-strip__panel sms-panel${index === 0 ? ' is-on sms-panel--initial' : ''}`}
      data-proof-panel
      data-panel-id={item.id}
      aria-hidden={index !== 0}
    >
      <p className="proof-strip__panel-k">
        <span>{item.panelTag}</span>
        <span className="proof-strip__panel-live">
          <span className="proof-strip__panel-dot" aria-hidden />
          {item.panelStatus}
        </span>
      </p>
      <div className="proof-strip__panel-body">{body}</div>
    </div>
  )
}

export default function ProofStrip() {
  const rootRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    return initProofStrip(root)
  }, [])

  return (
    <section
      className="proof-strip"
      id="proof"
      ref={rootRef}
      aria-labelledby="proof-strip-heading"
    >
      <div className="proof-strip__inner page-container">
        <header className="proof-strip__head" data-proof-reveal>
          <div className="proof-strip__eyebrow-wrap">
            <span className="proof-strip__eyebrow-mark" aria-hidden="true" />
            <span className="proof-strip__eyebrow">{PROOF_STRIP_EYEBROW}</span>
          </div>
          <h2 id="proof-strip-heading" className="proof-strip__title">
            <span className="proof-strip__title-dim">{PROOF_STRIP_HEADLINE_DIM}</span>{' '}
            {PROOF_STRIP_HEADLINE}
          </h2>
        </header>

        <div className="proof-strip__layout" data-proof-layout>
          <div className="proof-strip__steps">
            {PROOF_STRIP_ITEMS.map((item, index) => (
              <div
                key={item.id}
                className={`proof-strip__step${index === 0 ? ' is-on' : ''}${item.placeholder ? ' proof-strip__step--ph' : ''}`}
                data-proof-step
              >
                <button type="button" aria-expanded={index === 0}>
                  <span className="proof-strip__num" aria-hidden="true">
                    {item.num}
                  </span>
                  <span className="proof-strip__step-copy">
                    <span className="proof-strip__value">{item.value}</span>
                    <span className="proof-strip__label">{item.label}</span>
                  </span>
                </button>
              </div>
            ))}
            <div className="proof-strip__steps-spacer" aria-hidden="true" />
          </div>

          <div className="proof-strip__media">
            <div className="proof-strip__screen">
              {PROOF_STRIP_ITEMS.map((item, index) => (
                <ProofPanel key={item.id} item={item} index={index} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}