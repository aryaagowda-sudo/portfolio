import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { EXPERIENCE_ITEMS } from '../data/experience'

export default function Experience() {
  return (
    <section
      id="experience"
      className="border-b border-[#292929] bg-[#111111]/40 px-6 py-24 sm:px-10 lg:px-12 lg:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mb-14 flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#929292]">
              04 — Experience & Milestones
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Hackathons, builds & academics.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#929292]">
            Verified engineering milestones, team builds, and academic progression.
          </p>
        </motion.div>

        <div className="relative space-y-6 border-l border-[#292929] pl-6 sm:pl-10">
          {EXPERIENCE_ITEMS.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, x: -14 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="relative rounded-2xl border border-[#292929] bg-[#151515] p-6 transition-colors duration-200 hover:border-[#404040] sm:p-8"
            >
              {/* Timeline marker dot */}
              <span
                aria-hidden="true"
                className="absolute -left-[31px] top-8 h-2.5 w-2.5 rounded-full border border-white bg-[#090909] sm:-left-[47px]"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-[#292929] bg-[#111111] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-white">
                    {item.type}
                  </span>
                  <span className="font-mono text-xs text-[#929292]">{item.period}</span>
                </div>

                <span className="font-mono text-xs text-[#929292]">{item.location}</span>
              </div>

              <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">
                {item.title}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#E5E5E5]">{item.organization}</p>

              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#929292]">
                {item.summary}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#292929] pt-4">
                <div className="flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-[#292929] bg-[#111111] px-2.5 py-1 font-mono text-[11px] text-[#929292]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-white transition-colors hover:text-[#E5E5E5]"
                  >
                    <span>Verify on GitHub</span>
                    <ArrowUpRight size={13} />
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
