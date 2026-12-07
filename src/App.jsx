import { lazy, Suspense, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CustomCursor from './components/CustomCursor'
import TelemetryBridge from './components/TelemetryBridge'
import HomePage from './pages/HomePage'
import ProjectDetailPage from './pages/ProjectDetailPage'

const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'))

export default function App() {
  const [activeSection, setActiveSection] = useState('home')
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')

  return (
    <MotionConfig reducedMotion="user">
      <TelemetryBridge />

      {isAdminRoute ? (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#090909] font-mono text-xs text-[#929292]">
              Loading Operations Console…
            </div>
          }
        >
          <Routes location={location} key={location.pathname}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/*" element={<AdminDashboardPage />} />
          </Routes>
        </Suspense>
      ) : (
        <div className="relative min-h-screen bg-[#090909] text-white">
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
        </div>
      )}
    </MotionConfig>
  )
}
