import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import Hero from '../components/Hero'
import SelectedWork from '../components/SelectedWork'
import About from '../components/About'
import Skills from '../components/Skills'
import Experience from '../components/Experience'
import Contact from '../components/Contact'

export default function HomePage({ onActiveSectionChange }) {
  const location = useLocation()

  useEffect(() => {
    document.title = 'Arya Gowda — AI/ML & Full-Stack Software Engineer'
  }, [])

  // Handle cross-route scroll requests (e.g. clicking Work/About from a Case Study page)
  useEffect(() => {
    const targetId = location.state?.scrollTo
    if (targetId) {
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 120)
      return () => clearTimeout(timer)
    }
  }, [location.state])

  // Track active section in viewport for Navbar indicator
  useEffect(() => {
    const sectionIds = ['home', 'work', 'about', 'skills', 'contact']
    const observers = []

    const handleIntersect = (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
      if (visible.length > 0) {
        onActiveSectionChange?.(visible[0].target.id)
      }
    }

    const observer = new IntersectionObserver(handleIntersect, {
      rootMargin: '-35% 0px -45% 0px',
      threshold: [0.1, 0.35, 0.6],
    })

    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    observers.push(observer)
    return () => observers.forEach((obs) => obs.disconnect())
  }, [onActiveSectionChange])

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Hero />
      <SelectedWork />
      <About />
      <Skills />
      <Experience />
      <Contact />
    </motion.main>
  )
}
