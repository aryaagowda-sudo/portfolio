import { motion } from 'framer-motion'
import { SITE_CONFIG } from '../data/profile'

export default function About() {
  const { about } = SITE_CONFIG

  return (
    <section
      id="about"
      className="border-b border-[#292929] bg-[#111111]/40 px-6 py-24 sm:px-10 lg:px-12 lg:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#929292]">
              02 — About
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-4xl lg:text-5xl">
              {about.headline}
            </h2>

            <div className="mt-7 space-y-4 text-base leading-relaxed text-[#929292]">
              {about.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </motion.div>

          {/* Architectural Right Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {about.pillars.map((pillar, idx) => (
              <motion.div
                key={pillar.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="flex flex-col justify-between rounded-2xl border border-[#292929] bg-[#151515] p-6 transition-colors duration-200 hover:border-[#404040]"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#929292]">
                  {pillar.label}
                </span>
                <div className="mt-6">
                  <h3 className="text-lg font-medium tracking-[-0.01em] text-white">
                    {pillar.value}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#929292]">{pillar.detail}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
