import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { GitHubIcon } from './BrandIcons'
import { PROJECTS } from '../data/projects'
import { trackConversionEvent } from '../lib/analytics'
import ProjectPreview from './ProjectPreview'

function ProjectCard({ project, index }) {
  const isWide = project.featuredLayout === 'wide'

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-[#292929] bg-[#151515] transition-all duration-300 hover:-translate-y-1 hover:border-[#444444] ${
        isWide ? 'lg:col-span-2 lg:grid lg:grid-cols-12' : ''
      }`}
    >
      {/* Visual Preview */}
      <Link
        to={`/work/${project.slug}`}
        data-cursor="view"
        className={`block overflow-hidden border-b border-[#292929] ${
          isWide
            ? 'lg:col-span-7 lg:border-b-0 lg:border-r lg:min-h-[340px]'
            : 'h-[260px] sm:h-[290px]'
        }`}
      >
        <ProjectPreview project={project} compact={!isWide} />
      </Link>

      {/* Project Content */}
      <div
        className={`flex flex-1 flex-col justify-between p-6 sm:p-8 ${
          isWide ? 'lg:col-span-5' : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-[#929292]">
              {project.number} / {project.category}
            </span>
            <span className="font-mono text-xs text-[#929292]">{project.year}</span>
          </div>

          <Link to={`/work/${project.slug}`} data-cursor="view" className="mt-4 block">
            <h3 className="text-2xl font-semibold tracking-[-0.02em] text-white transition-colors group-hover:text-[#E5E5E5] sm:text-3xl">
              {project.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#929292]">
              {project.shortDescription}
            </p>
          </Link>

          {/* Tech stack pills */}
          <div className="mt-5 flex flex-wrap gap-1.5">
            {project.techStack.slice(0, isWide ? 7 : 5).map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-[#292929] bg-[#111111] px-2.5 py-1 font-mono text-[11px] text-[#E5E5E5]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#292929] pt-5">
          <Link
            to={`/work/${project.slug}`}
            onClick={() => trackConversionEvent('case_study_open', { project: project.slug })}
            className="inline-flex items-center gap-2 text-sm font-medium text-white transition-colors hover:text-[#E5E5E5]"
          >
            <span>Case Study</span>
            <ArrowRight
              size={15}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>

          <div className="flex items-center gap-4">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackConversionEvent('github_click', { project: project.slug })}
              aria-label={`${project.title} GitHub repository`}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#929292] transition-colors hover:text-white"
            >
              <GitHubIcon size={13} />
              <span>Code</span>
            </a>

            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackConversionEvent('live_demo_click', { project: project.slug })}
                aria-label={`${project.title} live demo`}
                className="inline-flex items-center gap-1 font-mono text-xs text-white transition-colors hover:text-[#E5E5E5]"
              >
                <span>Live</span>
                <ArrowUpRight size={13} />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  )
}

export default function SelectedWork() {
  return (
    <section id="work" className="border-b border-[#292929] px-6 py-24 sm:px-10 lg:px-12 lg:py-32">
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
              01 — Selected Work
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
              Engineered from concept to deployment.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#929292]">
            Curated from my public repositories on{' '}
            <a
              href="https://github.com/aryaagowda-sudo"
              target="_blank"
              rel="noreferrer"
              className="text-white underline decoration-[#292929] underline-offset-4 transition-colors hover:decoration-white"
            >
              @aryaagowda-sudo
            </a>
            . Select any project for the full architecture, ML/systems tradeoffs, and implementation
            details.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {PROJECTS.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}
