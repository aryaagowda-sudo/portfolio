import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion'

export default function CustomCursor() {
  const prefersReducedMotion = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [cursorVariant, setCursorVariant] = useState('default')

  const mouseX = useMotionValue(-100)
  const mouseY = useMotionValue(-100)

  const springConfig = { damping: 28, stiffness: 360, mass: 0.45 }
  const x = useSpring(mouseX, springConfig)
  const y = useSpring(mouseY, springConfig)

  useEffect(() => {
    if (prefersReducedMotion) return
    const mediaQuery = window.matchMedia('(pointer: fine)')
    if (!mediaQuery.matches) return

    setEnabled(true)

    const onMove = (e) => {
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)
      if (!visible) setVisible(true)

      const target = e.target
      if (target instanceof Element) {
        const interactive = target.closest('a, button, input, textarea, select, [data-cursor]')
        if (interactive?.getAttribute('data-cursor') === 'view') {
          setCursorVariant('view')
        } else if (interactive) {
          setCursorVariant('pointer')
        } else {
          setCursorVariant('default')
        }
      }
    }

    const onLeave = () => setVisible(false)
    const onEnter = () => setVisible(true)

    window.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('mouseenter', onEnter)

    return () => {
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('mouseenter', onEnter)
    }
  }, [prefersReducedMotion, mouseX, mouseY, visible])

  if (!enabled || prefersReducedMotion) return null

  const size = cursorVariant === 'view' ? 56 : cursorVariant === 'pointer' ? 32 : 14

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 mix-blend-difference md:flex"
      style={{ x, y }}
      animate={{
        width: size,
        height: size,
        opacity: visible ? 1 : 0,
        backgroundColor: cursorVariant === 'view' ? 'rgba(255,255,255,0.92)' : 'transparent',
      }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
    >
      {cursorVariant === 'view' && (
        <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-[#090909]">
          View
        </span>
      )}
    </motion.div>
  )
}
