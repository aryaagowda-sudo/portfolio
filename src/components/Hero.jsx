import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUpRight, MapPin } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from './BrandIcons'
import { SITE_CONFIG } from '../data/profile'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.08,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
}

export default function Hero() {
  const { scrollY } = useScroll()
  const gridY = useTransform(scrollY, [0, 600], [0, 70])
  const spotlightOpacity = useTransform(scrollY, [0, 450], [1, 0.15])

  const scrollToSection = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section
      id="home"
      className="relative flex min-h-screen flex-col justify-between overflow-hidden border-b border-[#292929] px-6 pb-12 pt-32 sm:px-10 lg:px-12"
    >
      {/* Subtle animated architectural grid & monochrome radial sheen */}
      <motion.div
        aria-hidden="true"
        style={{ y: gridY }}
        className="bg-hairline-grid pointer-events-none absolute inset-0 opacity-70"
      />
      <motion.div
        aria-hidden="true"
        style={{ opacity: spotlightOpacity }}
        className="pointer-events-none absolute left-1/2 top-1/4 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.06)_0%,rgba(9,9,9,0)_70%)]"
      />

      <div className="relative z-10 mx-auto my-auto w-full max-w-6xl pt-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-4xl"
        >
          {/* Small intro eyebrow */}
          <motion.div variants={itemVariants} className="mb-8 flex flex-wrap items-center gap-4">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#929292]">
              {SITE_CONFIG.heroEyebrow}
            </span>
            <span className="hidden h-px w-8 bg-[#292929] sm:inline-block" />
            <span className="inline-flex items-center gap-2 rounded-full border border-[#292929] bg-[#111111] px-3 py-1 text-xs text-[#E5E5E5]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
              {SITE_CONFIG.availability}
            </span>
          </motion.div>

          {/* Expressive Monochrome Headline */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl font-semibold leading-[1.03] tracking-[-0.04em] text-white sm:text-6xl lg:text-[4.65rem]"
          >
            Building ideas into intelligent experiences.
          </motion.h1>

          {/* Supporting Description */}
          <motion.p
            variants={itemVariants}
            className="mt-7 max-w-2xl text-base leading-relaxed text-[#929292] sm:text-lg lg:text-xl"
          >
            {SITE_CONFIG.heroSubheadline}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div variants={itemVariants} className="mt-10 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => scrollToSection('work')}
              className="group inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3.5 text-sm font-medium text-[#090909] transition-all duration-200 hover:bg-[#E5E5E5] active:scale-[0.98]"
            >
              <span>Explore My Work</span>
              <ArrowDown
                size={15}
                className="transition-transform duration-200 group-hover:translate-y-0.5"
              />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="inline-flex items-center gap-2 rounded-full border border-[#292929] bg-[#111111] px-6 py-3.5 text-sm font-medium text-white transition-all duration-200 hover:border-[#525252] hover:bg-[#151515] active:scale-[0.98]"
            >
              <span>Get In Touch</span>
            </button>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom metadata & subtle scroll cue */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="relative z-10 mx-auto mt-16 flex w-full max-w-6xl flex-col justify-between gap-6 border-t border-[#292929] pt-6 sm:flex-row sm:items-center"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#929292]">
          <span className="inline-flex items-center gap-1.5 text-[#E5E5E5]">
            <MapPin size={13} className="text-[#929292]" />
            {SITE_CONFIG.location}
          </span>
          <span className="hidden text-[#292929] sm:inline">/</span>
          <span>New Horizon College of Engineering</span>
        </div>

        <div className="flex items-center gap-6">
          <a
            href={SITE_CONFIG.contact.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-1.5 text-xs text-[#929292] transition-colors hover:text-white"
          >
            <GitHubIcon size={14} />
            <span>GitHub</span>
            <ArrowUpRight
              size={12}
              className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>

          <a
            href={SITE_CONFIG.contact.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-1.5 text-xs text-[#929292] transition-colors hover:text-white"
          >
            <LinkedInIcon size={14} />
            <span>LinkedIn</span>
            <ArrowUpRight
              size={12}
              className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>

          <button
            type="button"
            onClick={() => scrollToSection('work')}
            className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#929292] transition-colors hover:text-white lg:inline-flex"
          >
            <span>Scroll</span>
            <motion.span
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              ↓
            </motion.span>
          </button>
        </div>
      </motion.div>
    </section>
  )
}
