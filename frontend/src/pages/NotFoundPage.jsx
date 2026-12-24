import { Link } from 'react-router-dom'
import Footer from '../components/Footer/Footer.jsx'
import './NotFoundPage.css'

export default function NotFoundPage() {
  return (
    <main className="page-shell not-found" id="top">
      <div className="page-container not-found__inner">
        <p className="not-found__code">404</p>
        <h1 className="not-found__title">Page not found</h1>
        <p className="not-found__text">This route has moved or does not exist on the current site.</p>
        <Link className="not-found__link" to="/">
          Back to home
        </Link>
      </div>
      <Footer />
    </main>
  )
}