import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header'
import { useGsapScroll } from './scroll/useGsapScroll.js'
import Loader from './components/Loader/Loader.jsx'
import LatestWork from './components/LatestWork/LatestWork.jsx'
import How from './components/How/How.jsx'
import Feedback from './components/Feedback/Feedback.jsx'
import ContactV2 from './components/ContactV2/ContactV2.jsx'
import Footer from './components/Footer/Footer.jsx'
import MobiusHero from './components/MobiusHero/MobiusHero.jsx'
import ProofStrip from './components/ProofStrip/ProofStrip.jsx'
import ResultsStrip from './components/ResultsStrip/ResultsStrip.jsx'
import HomeTopoContinuity from './components/ProofStrip/HomeTopoContinuity.jsx'
import Process from './components/Process/Process.jsx'
import AboutUsV2 from './components/AboutUsV2/AboutUsV2.jsx'
import MarqueeHover from './components/MarqueeHover/MarqueeHover.jsx'
import SocialRail from './components/SocialRail/SocialRail.jsx'
import SiteCursor from './cursor/SiteCursor.jsx'
import CaseStudyPage from './pages/CaseStudyPage.jsx'
import OldHomePage from './pages/OldHomePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import { initSectionReveal } from './scroll/sectionReveal.js'
import './scroll/smoothScroll.css'
import './App.css'

function HomePage() {
  return (
    <main className="page-shell" id="top">
      <HomeTopoContinuity>
        <MobiusHero />
        <ProofStrip />
        <ResultsStrip />
        <LatestWork />
      </HomeTopoContinuity>
      <MarqueeHover />
      <AboutUsV2 />
      <Process />
      <How />
      <Feedback />
      <ContactV2 />
      <Footer />
    </main>
  )
}

function App() {
  const location = useLocation()
  useGsapScroll(location.pathname)

  useEffect(() => {
    let cleanup = () => {}
    const id = requestAnimationFrame(() => {
      cleanup = initSectionReveal()
    })
    return () => {
      cancelAnimationFrame(id)
      cleanup()
    }
  }, [location.pathname])

  return (
    <>
      <SiteCursor />
      <SocialRail />
      <Loader />
      <Header />
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/work/:slug" element={<CaseStudyPage />} />
            <Route path="/work" element={<Navigate to="/#latest-work" replace />} />
            <Route path="/old" element={<OldHomePage />} />
            <Route path="/about" element={<Navigate to="/#about" replace />} />
            <Route path="/products" element={<Navigate to="/" replace />} />
            <Route path="/process" element={<Navigate to="/#process" replace />} />
            <Route path="/experience" element={<Navigate to="/#proof" replace />} />
            <Route path="/contact" element={<Navigate to="/#contact" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </div>
    </>
  )
}

export default App