import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Layers } from 'lucide-react'
import { GitHubIcon } from '../components/BrandIcons'
import { PROJECTS, getProjectBySlug } from '../data/projects'
import ProjectPreview from '../components/ProjectPreview'

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const project = getProjectBySlug(slug)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (project) {
      document.title = `${project.title} — Case Study | Arya Gowda`
    } else {
      document.title = 'Project Not Found | Arya Gowda'
    }
  }, [slug, project])

  if (!project) {
    return (
      <main className="flex min-h-[80vh] flex-col items-center justify-center px-6 pt-28 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-[#929292]">404</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">Case study not found.</h1>
        <p className="mt-2 text-sm text-[#929292]">
          The requested project does not exist in this portfolio.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[#090909] hover:bg-[#E5E5E5]"
        >
          <ArrowLeft size={14} />
          <span>Return Home</span>
        </Link>
      </main>
    )
  }

  const currentIdx = PROJECTS.findIndex((p) => p.slug === project.slug)
  const prevProject = PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length]
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length]
  const { caseStudy } = project

  return (
    <motion.main
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="px-6 pb-24 pt-32 sm:px-10 lg:px-12"
    >
      <div className="mx-auto max-w-5xl">
        {/* Top back navigation */}
        <button
          type="button"
          onClick={() => navigate('/', { state: { scrollTo: 'work' } })}
          className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#929292] transition-colors hover:text-white"
        >
          <ArrowLeft
            size={14}
            className="transition-transform duration-200 group-hover:-translate-x-1"
          />
          <span>Back to Selected Work</span>
        </button>

        {/* Case Study Header */}
        <header className="mt-10 border-b border-[#292929] pb-10">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#929292]">
            <span>{project.number}</span>
            <span>/</span>
            <span>{project.category}</span>
            <span>/</span>
            <span>{project.year}</span>
            <span>/</span>
            <span className="text-[#E5E5E5]">repo: {project.repoName}</span>
          </div>

          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-white sm:text-6xl">
            {project.title}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[#929292] sm:text-xl">
            {project.tagline}
          </p>

          {/* Direct Links: GitHub & Live Demo */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#292929] bg-[#151515] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#525252] hover:bg-[#1c1c1c]"
            >
              <GitHubIcon size={15} />
              <span>GitHub Repository</span>
              <ArrowUpRight size={14} />
            </a>

            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[#090909] transition-colors hover:bg-[#E5E5E5]"
              >
                <span>Open Live Demo</span>
                <ArrowUpRight size={14} />
              </a>
            ) : (
              <span className="inline-flex items-center rounded-full border border-[#292929] bg-[#111111] px-4 py-2.5 font-mono text-xs text-[#929292]">
                Native Android APK · Source on GitHub
              </span>
            )}
          </div>
        </header>

        {/* Visual Showcase */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-[#292929] bg-[#151515]">
          <div className="min-h-[300px] sm:min-h-[380px]">
            <ProjectPreview project={project} />
          </div>
        </div>

        {/* 1. Overview & 2-3. Problem / Solution */}
        <section className="mt-14 grid grid-cols-1 gap-10 border-b border-[#292929] pb-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#929292]">
              01 — Overview
            </p>
          </div>
          <div className="space-y-8 lg:col-span-8">
            <p className="text-base leading-relaxed text-[#E5E5E5]">{caseStudy.overview}</p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#292929] bg-[#111111] p-6">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#929292]">
                  02 — Problem Statement
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#E5E5E5]">
                  {caseStudy.problemStatement}
                </p>
              </div>
              <div className="rounded-2xl border border-[#292929] bg-[#111111] p-6">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#929292]">
                  03 — Proposed Solution
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#E5E5E5]">
                  {caseStudy.proposedSolution}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Key Features */}
        <section className="mt-14 grid grid-cols-1 gap-10 border-b border-[#292929] pb-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#929292]">
              04 — Key Features
            </p>
          </div>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-8">
            {caseStudy.keyFeatures.map((feature, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-[#292929] bg-[#151515] p-4"
              >
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-white" />
                <span className="text-sm leading-relaxed text-[#E5E5E5]">{feature}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 5. Technical Architecture */}
        <section className="mt-14 grid grid-cols-1 gap-10 border-b border-[#292929] pb-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#929292]">
              05 — Technical Architecture
            </p>
          </div>
          <div className="space-y-6 lg:col-span-8">
            <p className="text-sm leading-relaxed text-[#929292]">
              {caseStudy.technicalArchitecture.summary}
            </p>
            <div className="space-y-3">
              {caseStudy.technicalArchitecture.layers.map((item, idx) => (
                <div
                  key={item.layer}
                  className="rounded-xl border border-[#292929] bg-[#151515] p-5"
                >
                  <div className="flex items-center gap-2.5">
                    <Layers size={14} className="text-[#929292]" />
                    <span className="font-mono text-xs text-[#929292]">L{idx + 1}</span>
                    <h3 className="text-sm font-semibold text-white">{item.layer}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#929292]">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Technologies Used */}
        <section className="mt-14 grid grid-cols-1 gap-10 border-b border-[#292929] pb-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#929292]">
              06 — Technologies Used
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
            {caseStudy.technologiesUsed.map((techGroup) => (
              <div
                key={techGroup.group}
                className="rounded-xl border border-[#292929] bg-[#111111] p-5"
              >
                <h3 className="font-mono text-xs uppercase tracking-wider text-[#929292]">
                  {techGroup.group}
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {techGroup.items.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[#292929] bg-[#151515] px-2.5 py-1 font-mono text-xs text-[#E5E5E5]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. Contribution & 8. Challenges */}
        <section className="mt-14 grid grid-cols-1 gap-10 border-b border-[#292929] pb-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#929292]">
              07 & 08 — Ownership & Engineering Depth
            </p>
          </div>
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-2xl border border-[#292929] bg-[#151515] p-6">
              <p className="font-mono text-xs uppercase tracking-wider text-[#929292]">
                My Contribution
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#E5E5E5]">
                {caseStudy.contribution}
              </p>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-wider text-[#929292]">
                Challenges & Implementation Details
              </p>
              {caseStudy.challengesAndDetails.map((detail, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#292929] bg-[#111111] p-4 text-sm leading-relaxed text-[#929292]"
                >
                  {detail}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Next / Previous Project Navigation */}
        <nav
          aria-label="Case study pagination"
          className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <Link
            to={`/work/${prevProject.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-[#292929] bg-[#151515] p-6 transition-colors hover:border-[#404040]"
          >
            <span className="inline-flex items-center gap-2 font-mono text-xs text-[#929292]">
              <ArrowLeft
                size={13}
                className="transition-transform group-hover:-translate-x-1"
              />
              Previous Project
            </span>
            <span className="mt-3 text-xl font-semibold text-white">{prevProject.title}</span>
          </Link>

          <Link
            to={`/work/${nextProject.slug}`}
            className="group flex flex-col items-end justify-between rounded-2xl border border-[#292929] bg-[#151515] p-6 text-right transition-colors hover:border-[#404040]"
          >
            <span className="inline-flex items-center gap-2 font-mono text-xs text-[#929292]">
              Next Project
              <ArrowRight
                size={13}
                className="transition-transform group-hover:translate-x-1"
              />
            </span>
            <span className="mt-3 text-xl font-semibold text-white">{nextProject.title}</span>
          </Link>
        </nav>
      </div>
    </motion.main>
  )
}
