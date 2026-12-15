import { Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import { useGsapScroll } from './scroll/useGsapScroll.js'
import Loader from './components/Loader/Loader.jsx'
import Banner from './components/Banner/Banner.jsx'
import LatestWork from './components/LatestWork/LatestWork.jsx'
import About from './components/About/About.jsx'
import How from './components/How/How.jsx'
import Feedback from './components/Feedback/Feedback.jsx'
import Contact from './components/Contact/Contact.jsx'
import ContactV2 from './components/ContactV2/ContactV2.jsx'
import Footer from './components/Footer/Footer.jsx'
import MobiusHero from './components/MobiusHero/MobiusHero.jsx'
import AboutUsV2 from './components/AboutUsV2/AboutUsV2.jsx'
import SocialRail from './components/SocialRail/SocialRail.jsx'
import SiteCursor from './cursor/SiteCursor.jsx'
import './scroll/smoothScroll.css'
import './App.css'

function OldHomePage() {
  return (
    <main className="page-shell" id="top">
      <Banner />
      <LatestWork />
      <About />
      <How />
      <Feedback />
      {/* <ContactV2 /> */}
      <Contact />
      <Footer />
    </main>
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
            <Route path="/old" element={<OldHomePage />} />
            <Route path="/work" element={<OldHomePage />} />
            <Route path="/about" element={<OldHomePage />} />
            <Route path="/products" element={<OldHomePage />} />
            <Route path="/process" element={<OldHomePage />} />
            <Route path="/experience" element={<OldHomePage />} />
            <Route path="/contact" element={<OldHomePage />} />
          </Routes>
        </div>
      </div>
    </>
  )
}

export default App