import { useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { Analytics } from '@vercel/analytics/react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CustomCursor from './components/CustomCursor'
import HomePage from './pages/HomePage'
import ProjectDetailPage from './pages/ProjectDetailPage'

export default function App() {
  const [activeSection, setActiveSection] = useState('home')
  const location = useLocation()

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#090909] text-white">
        {/* Subtle monochrome grain & custom desktop cursor */}
        <div aria-hidden="true" className="grain-overlay" />
        <CustomCursor />

        <Navbar activeSection={activeSection} />

        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={<HomePage onActiveSectionChange={setActiveSection} />}
            />
            <Route path="/work/:slug" element={<ProjectDetailPage />} />
            <Route
              path="*"
              element={<HomePage onActiveSectionChange={setActiveSection} />}
            />
          </Routes>
        </AnimatePresence>

        <Footer />
        <Analytics />
      </div>
    </MotionConfig>
  )
}
