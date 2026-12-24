import './homeTopoContinuity.css'

/**
 * Wrapper for Hero → Proof → Latest Work (topo layer removed).
 */
export default function HomeTopoContinuity({ children }) {
  return (
    <div className="home-topo-continuity" data-home-topo>
      <div className="home-topo-continuity__content">{children}</div>
    </div>
  )
}