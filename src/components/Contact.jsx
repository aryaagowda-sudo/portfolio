import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Copy, FileText, Mail, Send } from 'lucide-react'
import { SITE_CONFIG } from '../data/profile'
import { trackConversionEvent } from '../lib/analytics'
import { GitHubIcon, LinkedInIcon } from './BrandIcons'

const ENQUIRY_TYPES = [
  'AI / ML Engineering Internship',
  'Software Engineering Internship',
  'Freelance Full-Stack / AI Build',
  'Hackathon / Technical Collaboration',
]

export default function Contact() {
  const { contact } = SITE_CONFIG
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [copiedBrief, setCopiedBrief] = useState(false)
  const [resumeNotice, setResumeNotice] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    enquiryType: ENQUIRY_TYPES[0],
    message: '',
  })

  const handleCopyEmail = async () => {
    trackConversionEvent('contact_copy', { channel: 'email' })
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2200)
    } catch {
      window.location.href = `mailto:${contact.email}`
    }
  }

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `[${formData.enquiryType}] Inquiry from ${formData.name || 'Portfolio Visitor'}`
    )
    const body = encodeURIComponent(
      `Hi Arya,\n\nName: ${formData.name || 'Not specified'}\nTopic: ${formData.enquiryType}\n\n${formData.message || 'I would love to connect regarding an opportunity.'}\n`
    )
    return `mailto:${contact.email}?subject=${subject}&body=${body}`
  }

  const handleEnquirySubmit = (e) => {
    e.preventDefault()
    trackConversionEvent('enquiry_submit', { enquiryType: formData.enquiryType })
    window.location.href = buildMailtoHref()
  }

  const handleCopyBrief = async () => {
    const briefText = `To: ${contact.email}\nSubject: ${formData.enquiryType}\nFrom: ${formData.name || 'Visitor'}\n\n${formData.message}`
    try {
      await navigator.clipboard.writeText(briefText)
      setCopiedBrief(true)
      setTimeout(() => setCopiedBrief(false), 2200)
    } catch {
      // Ignore clipboard failure
    }
  }

  const handleResumeClick = (e) => {
    if (contact.resumeIsPlaceholder) {
      e.preventDefault()
      setResumeNotice(true)
      setTimeout(() => setResumeNotice(false), 3500)
    }
  }

  return (
    <section id="contact" className="px-6 py-24 sm:px-10 lg:px-12 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16"
        >
          {/* Left column: Headline & Direct Channels */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#929292]">
                05 — Contact
              </p>
              <h2 className="mt-4 text-4xl font-semibold leading-[1.06] tracking-[-0.04em] text-white sm:text-5xl">
                {contact.headline}
              </h2>
              <p className="mt-5 max-w-md text-base leading-relaxed text-[#929292]">
                {contact.subtext}
              </p>
            </div>

            <div className="mt-10 space-y-3">
              {/* Email row */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#292929] bg-[#151515] p-4 transition-colors hover:border-[#404040]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#929292]">
                      Email
                    </span>
                    {contact.emailIsPlaceholder && (
                      <span className="rounded border border-[#292929] bg-[#111111] px-1.5 py-0.5 font-mono text-[10px] text-[#929292]">
                        Placeholder
                      </span>
                    )}
                  </div>
                  <a
                    href={`mailto:${contact.email}`}
                    className="mt-1 flex items-center gap-2 truncate text-sm font-medium text-white hover:text-[#E5E5E5]"
                  >
                    <Mail size={14} className="shrink-0 text-[#929292]" />
                    <span className="truncate">{contact.email}</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#292929] bg-[#111111] px-3 py-2 font-mono text-xs text-white transition-colors hover:border-[#525252] hover:bg-[#1a1a1a]"
                >
                  {copiedEmail ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Social & Resume action links */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <a
                  href={contact.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between rounded-2xl border border-[#292929] bg-[#151515] p-4 transition-colors hover:border-[#404040]"
                >
                  <span className="flex items-center gap-2 text-sm font-medium text-white">
                    <GitHubIcon size={15} />
                    GitHub
                  </span>
                  <ArrowUpRight
                    size={14}
                    className="text-[#929292] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                  />
                </a>

                <a
                  href={contact.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between rounded-2xl border border-[#292929] bg-[#151515] p-4 transition-colors hover:border-[#404040]"
                >
                  <span className="flex items-center gap-2 text-sm font-medium text-white">
                    <LinkedInIcon size={15} />
                    LinkedIn
                    {contact.linkedinIsPlaceholder && (
                      <span className="font-mono text-[9px] text-[#929292]">*</span>
                    )}
                  </span>
                  <ArrowUpRight
                    size={14}
                    className="text-[#929292] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                  />
                </a>

                <a
                  href={contact.resumeUrl}
                  download={!contact.resumeIsPlaceholder}
                  onClick={handleResumeClick}
                  className="group flex items-center justify-between rounded-2xl border border-[#292929] bg-[#151515] p-4 transition-colors hover:border-[#404040]"
                >
                  <span className="flex items-center gap-2 text-sm font-medium text-white">
                    <FileText size={15} />
                    Resume
                    {contact.resumeIsPlaceholder && (
                      <span className="font-mono text-[9px] text-[#929292]">*</span>
                    )}
                  </span>
                  <ArrowUpRight
                    size={14}
                    className="text-[#929292] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                  />
                </a>
              </div>

              {resumeNotice && (
                <p className="rounded-xl border border-[#292929] bg-[#111111] px-4 py-2.5 font-mono text-xs text-[#E5E5E5]">
                  Resume placeholder active — add your PDF to <code>public/</code> and update{' '}
                  <code>src/data/profile.js</code>.
                </p>
              )}
            </div>
          </div>

          {/* Right column: Freelance & Opportunity Enquiry Composer */}
          <div className="rounded-2xl border border-[#292929] bg-[#151515] p-6 sm:p-8 lg:col-span-6">
            <div className="border-b border-[#292929] pb-4">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#929292]">
                Freelance & Internship Enquiry
              </p>
              <h3 className="mt-1.5 text-xl font-semibold text-white">
                Send a structured brief
              </h3>
            </div>

            <form onSubmit={handleEnquirySubmit} data-clarity-mask="true" className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-2 block font-mono text-xs text-[#929292]"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  placeholder="Recruiter, founder, or collaborator name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-xl border border-[#292929] bg-[#111111] px-4 py-3 text-sm text-white placeholder-[#525252] transition-colors focus:border-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-type"
                  className="mb-2 block font-mono text-xs text-[#929292]"
                >
                  Inquiry Type
                </label>
                <select
                  id="contact-type"
                  value={formData.enquiryType}
                  onChange={(e) => setFormData({ ...formData, enquiryType: e.target.value })}
                  className="w-full rounded-xl border border-[#292929] bg-[#111111] px-4 py-3 text-sm text-white transition-colors focus:border-white focus:outline-none"
                >
                  {ENQUIRY_TYPES.map((type) => (
                    <option key={type} value={type} className="bg-[#111111] text-white">
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-2 block font-mono text-xs text-[#929292]"
                >
                  Project / Role Details
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  placeholder="Share the role, product idea, timeline, or technical scope..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full resize-none rounded-xl border border-[#292929] bg-[#111111] px-4 py-3 text-sm text-white placeholder-[#525252] transition-colors focus:border-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-[#090909] transition-all hover:bg-[#E5E5E5] active:scale-[0.98]"
                >
                  <Send size={14} />
                  <span>Compose Email</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#292929] bg-[#111111] px-5 py-3 text-sm text-white transition-colors hover:border-[#525252]"
                >
                  {copiedBrief ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedBrief ? 'Brief Copied' : 'Copy Brief'}</span>
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
