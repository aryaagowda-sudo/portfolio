import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { SITE_CONFIG } from '../data/profile'

export default function Navbar({ activeSection = 'home' }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const isHome = location.pathname === '/'

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const handleNavClick = (sectionId) => {
    setMobileOpen(false)
    if (!isHome) {
      navigate('/', { state: { scrollTo: sectionId } })
      return
    }
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6 lg:px-8">
      <nav
        aria-label="Primary Navigation"
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-full border transition-all duration-300 ${
          scrolled
            ? 'border-[#292929] bg-[#090909]/80 px-5 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl'
            : 'border-transparent bg-transparent px-3 py-3'
        }`}
      >
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="group flex items-center gap-2 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60 rounded-md px-1"
        >
          <span className="text-base font-semibold tracking-[-0.03em] text-white transition-colors group-hover:text-[#E5E5E5]">
            {SITE_CONFIG.brandMark}
          </span>
          <span className="hidden h-1.5 w-1.5 rounded-full bg-white/60 transition-transform duration-300 group-hover:scale-125 sm:inline-block" />
        </button>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 md:flex">
          {SITE_CONFIG.navLinks.map((link) => {
            const isActive = isHome
              ? activeSection === link.id
              : link.id === 'work' && location.pathname.startsWith('/work')
            return (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className={`relative rounded-full px-3.5 py-1.5 text-sm transition-colors duration-200 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60 ${
                    isActive ? 'text-white' : 'text-[#929292] hover:text-[#E5E5E5]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-full border border-[#292929] bg-[#151515]"
                    />
                  )}
                  {link.label}
                </button>
              </li>
            )
          })}
        </ul>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#292929] bg-[#111111] text-white transition-colors hover:border-[#404040] hover:text-[#E5E5E5] md:hidden"
        >
          {mobileOpen ? <X size={16} /> : <Menu size={16} />}
        </button>
      </nav>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="mx-auto mt-2 max-w-6xl overflow-hidden rounded-2xl border border-[#292929] bg-[#111111]/95 p-3 backdrop-blur-xl md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {SITE_CONFIG.navLinks.map((link) => {
                const isActive = isHome && activeSection === link.id
                return (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => handleNavClick(link.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-left text-sm transition-colors ${
                        isActive
                          ? 'bg-[#151515] text-white border border-[#292929]'
                          : 'text-[#929292] hover:bg-[#151515]/60 hover:text-white'
                      }`}
                    >
                      <span>{link.label}</span>
                      {isActive && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </button>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
