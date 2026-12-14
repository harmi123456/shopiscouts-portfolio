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
import Footer from './components/Footer/Footer.jsx'
import SocialRail from './components/SocialRail/SocialRail.jsx'
import SiteCursor from './cursor/SiteCursor.jsx'
import './scroll/smoothScroll.css'
import './App.css'

function HomePage() {
  return (
    <main className="page-shell" id="top">
      <Banner />
      <LatestWork />
      <About />
      <How />
      <Feedback />
      <Contact />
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
            <Route path="/work" element={<HomePage />} />
            <Route path="/about" element={<HomePage />} />
            <Route path="/products" element={<HomePage />} />
            <Route path="/process" element={<HomePage />} />
            <Route path="/experience" element={<HomePage />} />
            <Route path="/contact" element={<HomePage />} />
          </Routes>
        </div>
      </div>
    </>
  )
}

export default App