import Banner from '../components/Banner/Banner.jsx'
import LatestWork from '../components/LatestWork/LatestWork.jsx'
import About from '../components/About/About.jsx'
import How from '../components/How/How.jsx'
import Feedback from '../components/Feedback/Feedback.jsx'
import Contact from '../components/Contact/Contact.jsx'
import Footer from '../components/Footer/Footer.jsx'

export default function OldHomePage() {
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