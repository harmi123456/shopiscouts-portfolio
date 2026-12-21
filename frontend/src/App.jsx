import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import { useGsapScroll } from './scroll/useGsapScroll.js'
import Loader from './components/Loader/Loader.jsx'
import LatestWork from './components/LatestWork/LatestWork.jsx'
import How from './components/How/How.jsx'
import Feedback from './components/Feedback/Feedback.jsx'
import ContactV2 from './components/ContactV2/ContactV2.jsx'
import Footer from './components/Footer/Footer.jsx'
import MobiusHero from './components/MobiusHero/MobiusHero.jsx'
import AboutUsV2 from './components/AboutUsV2/AboutUsV2.jsx'
import SocialRail from './components/SocialRail/SocialRail.jsx'
import SiteCursor from './cursor/SiteCursor.jsx'
import './scroll/smoothScroll.css'
import './App.css'

const OldHomePage = lazy(() => import('./pages/OldHomePage.jsx'))

function LegacyRoute() {
  return (
    <Suspense fallback={null}>
      <OldHomePage />
    </Suspense>
  )
}

function HomePage() {
  return (
    <main className="page-shell" id="top">
      <MobiusHero />
      <LatestWork />
      <AboutUsV2 />
      <How />
      <Feedback />
      <ContactV2 />
      {/* <Contact /> */}
      <Footer />
    </main>
  )
}

function App() {
  useGsapScroll()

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
            <Route path="/old" element={<LegacyRoute />} />
            <Route path="/work" element={<LegacyRoute />} />
            <Route path="/about" element={<LegacyRoute />} />
            <Route path="/products" element={<LegacyRoute />} />
            <Route path="/process" element={<LegacyRoute />} />
            <Route path="/experience" element={<LegacyRoute />} />
            <Route path="/contact" element={<LegacyRoute />} />
          </Routes>
        </div>
      </div>
    </>
  )
}

export default App