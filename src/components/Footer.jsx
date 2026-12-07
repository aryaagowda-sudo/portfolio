import { Link } from 'react-router-dom'
import { ArrowUp, Lock } from 'lucide-react'
import { SITE_CONFIG } from '../data/profile'
import { GitHubIcon, LinkedInIcon } from './BrandIcons'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="border-t border-[#292929] bg-[#090909] px-6 py-10 sm:px-10 lg:px-12">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-base font-semibold tracking-[-0.03em] text-white">
            {SITE_CONFIG.brandMark}
          </p>
          <p className="mt-1 text-xs text-[#929292]">
            {SITE_CONFIG.footerNote} © {currentYear} {SITE_CONFIG.name}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <a
            href={SITE_CONFIG.contact.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-[#929292] transition-colors hover:text-white"
          >
            <GitHubIcon size={14} />
            <span>GitHub</span>
          </a>

          <a
            href={SITE_CONFIG.contact.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-[#929292] transition-colors hover:text-white"
          >
            <LinkedInIcon size={14} />
            <span>LinkedIn</span>
          </a>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('arya-open-consent'))}
            className="text-xs text-[#929292] transition-colors hover:text-white"
          >
            Privacy
          </button>

          <Link
            to="/admin"
            className="inline-flex items-center gap-1 text-xs text-[#929292] transition-colors hover:text-white"
          >
            <Lock size={12} />
            <span>Admin</span>
          </Link>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#292929] bg-[#111111] px-3.5 py-1.5 font-mono text-xs text-white transition-colors hover:border-[#525252] hover:bg-[#151515]"
          >
            <span>Top</span>
            <ArrowUp size={12} />
          </button>
        </div>
      </div>
    </footer>
  )
}
