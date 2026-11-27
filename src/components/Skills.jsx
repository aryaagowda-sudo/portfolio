import { useState } from 'react'
import { motion } from 'framer-motion'
import { SKILL_CATEGORIES } from '../data/skills'

export default function Skills() {
  const [hoveredSkill, setHoveredSkill] = useState(null)

  return (
    <section id="skills" className="border-b border-[#292929] px-6 py-24 sm:px-10 lg:px-12 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#929292]">
              03 — Technical Skills
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Verified across production code.
            </h2>
          </div>

          <div className="min-h-[38px] max-w-sm text-right">
            {hoveredSkill ? (
              <p className="font-mono text-xs text-[#E5E5E5]">
                <span className="text-[#929292]">Used in:</span> {hoveredSkill.source}
              </p>
            ) : (
              <p className="text-sm text-[#929292]">
                Hover any technology to inspect where it was applied in my repositories.
              </p>
            )}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SKILL_CATEGORIES.map((category, idx) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="flex flex-col justify-between rounded-2xl border border-[#292929] bg-[#151515] p-6 transition-colors duration-200 hover:border-[#404040]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium tracking-[-0.01em] text-white">
                    {category.title}
                  </h3>
                  <span className="font-mono text-xs text-[#929292]">
                    0{idx + 1}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#929292]">
                  {category.description}
                </p>
              </div>

              <ul className="mt-6 flex flex-wrap gap-2 border-t border-[#292929] pt-5">
                {category.items.map((item) => {
                  const isActive = hoveredSkill?.name === item.name
                  return (
                    <li key={item.name}>
                      <button
                        type="button"
                        onMouseEnter={() => setHoveredSkill(item)}
                        onMouseLeave={() => setHoveredSkill(null)}
                        onFocus={() => setHoveredSkill(item)}
                        onBlur={() => setHoveredSkill(null)}
                        className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-all duration-150 ${
                          isActive
                            ? 'border-white bg-white text-[#090909]'
                            : 'border-[#292929] bg-[#111111] text-[#E5E5E5] hover:border-[#525252]'
                        }`}
                      >
                        {item.name}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
