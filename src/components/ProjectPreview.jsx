import { Activity, Cpu, Database, MessageSquare, Radio, ShieldCheck, Sparkles } from 'lucide-react'

/**
 * Renders either the authentic repository screenshot (AppGuard) or
 * faithful monochrome architectural previews derived directly from the
 * actual FeedbackIQ and EcoSentry React components.
 */
export default function ProjectPreview({ project, compact = false }) {
  if (project.previewType === 'image' && project.screenshot) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0D0D0D] p-5 sm:p-8">
        {/* Subtle radial spotlight behind mobile frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.06),transparent_68%)]"
        />
        <div className="relative flex items-center justify-center gap-6">
          <div className="relative w-[170px] overflow-hidden rounded-[26px] border border-[#292929] bg-[#090909] p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] transition-transform duration-500 ease-out group-hover:scale-[1.03] sm:w-[195px]">
            <img
              src={project.screenshot}
              alt="AppGuard Android Health Monitor interface screenshot"
              loading="lazy"
              className="h-auto w-full rounded-[20px] object-cover grayscale-[35%] contrast-[1.04] transition-all duration-500 group-hover:grayscale-0"
            />
          </div>

          {!compact && (
            <div className="hidden flex-col gap-2.5 sm:flex">
              <div className="rounded-xl border border-[#292929] bg-[#111111]/95 px-3.5 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#929292]">
                  Health Index
                </p>
                <p className="mt-0.5 text-lg font-semibold text-white">76 / 100</p>
                <p className="text-[11px] text-[#929292]">249 apps evaluated</p>
              </div>
              <div className="rounded-xl border border-[#292929] bg-[#111111]/95 px-3.5 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#929292]">
                  AI Engine
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#E5E5E5]">
                  Gemini 3.1 Flash-Lite
                </p>
                <p className="text-[11px] text-[#929292]">+ On-device fallback</p>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  if (project.previewType === 'feedbackiq-ui') {
    return (
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0C0C0C] p-5 transition-transform duration-500 ease-out group-hover:scale-[1.02] sm:p-7">
        {/* Top app bar mimicking FeedbackIQ MainLayout */}
        <div className="flex items-center justify-between border-b border-[#292929] pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded border border-[#292929] bg-[#151515]">
              <Sparkles size={11} className="text-white" />
            </span>
            <span className="font-mono text-[11px] font-medium text-white">
              FeedbackIQ · Workspace
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[#292929] bg-[#111111] px-2.5 py-0.5 font-mono text-[10px] text-[#E5E5E5]">
              Supabase RLS
            </span>
            <span className="rounded-full border border-[#292929] bg-[#151515] px-2.5 py-0.5 font-mono text-[10px] text-[#929292]">
              DistilBERT Active
            </span>
          </div>
        </div>

        {/* KPI Grid mirroring Dashboard.jsx */}
        <div className="my-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-[#292929] bg-[#111111] p-3">
            <p className="font-mono text-[10px] text-[#929292]">Records</p>
            <p className="mt-1 text-base font-semibold text-white sm:text-lg">946</p>
          </div>
          <div className="rounded-xl border border-[#292929] bg-[#111111] p-3">
            <p className="font-mono text-[10px] text-[#929292]">Positive</p>
            <p className="mt-1 text-base font-semibold text-white sm:text-lg">58.2%</p>
          </div>
          <div className="rounded-xl border border-[#292929] bg-[#111111] p-3">
            <p className="font-mono text-[10px] text-[#929292]">Clusters</p>
            <p className="mt-1 text-base font-semibold text-white sm:text-lg">5 Themes</p>
          </div>
        </div>

        {/* Trend & ML Governance Pipeline Strip */}
        <div className="grid gap-3 sm:grid-cols-5">
          <div className="rounded-xl border border-[#292929] bg-[#111111] p-3 sm:col-span-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#929292]">
                Sentiment Velocity
              </span>
              <Activity size={12} className="text-[#929292]" />
            </div>
            <svg viewBox="0 0 220 56" className="h-14 w-full overflow-visible" aria-hidden="true">
              <polyline
                fill="none"
                stroke="#333333"
                strokeWidth="1"
                strokeDasharray="3 3"
                points="0,42 220,42"
              />
              <polyline
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="4,24 38,30 74,34 110,22 146,16 182,26 216,18"
              />
              <polyline
                fill="none"
                stroke="#737373"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="4,46 38,38 74,36 110,42 146,44 182,39 216,41"
              />
            </svg>
          </div>

          <div className="flex flex-col justify-between gap-2 rounded-xl border border-[#292929] bg-[#111111] p-3 sm:col-span-2">
            <div className="flex items-center gap-1.5 text-[11px] text-[#E5E5E5]">
              <Cpu size={12} className="text-[#929292]" />
              <span>MiniLM 384-d</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[#E5E5E5]">
              <MessageSquare size={12} className="text-[#929292]" />
              <span>RAG Copilot</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[#E5E5E5]">
              <Database size={12} className="text-[#929292]" />
              <span>Drift JSD / PSI</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // EcoSentry Tactical Mesh & 3D Telemetry Preview
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0C0C0C] p-5 transition-transform duration-500 ease-out group-hover:scale-[1.02] sm:p-7">
      <div className="flex items-center justify-between border-b border-[#292929] pb-3">
        <div className="flex items-center gap-2">
          <Radio size={13} className="text-white" />
          <span className="font-mono text-[11px] font-medium text-white">
            EcoSentry · Tactical Mesh
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#292929] bg-[#111111] px-2.5 py-0.5 font-mono text-[10px] text-[#E5E5E5]">
          <ShieldCheck size={10} />
          RBAC Active
        </span>
      </div>

      {/* Tactical SVG Mesh Graph mimicking Dijkstra + Acoustic Fusion */}
      <div className="relative my-3 flex flex-1 items-center justify-center rounded-xl border border-[#292929] bg-[#111111] p-3">
        <svg viewBox="0 0 280 130" className="h-32 w-full" aria-hidden="true">
          {/* Wireframe terrain contours */}
          <path
            d="M10 105 Q 75 75 140 95 T 270 85"
            fill="none"
            stroke="#222222"
            strokeWidth="1"
          />
          <path
            d="M10 85 Q 85 55 155 72 T 270 62"
            fill="none"
            stroke="#222222"
            strokeWidth="1"
          />
          {/* Acoustic detection ring */}
          <circle
            cx="62"
            cy="78"
            r="26"
            fill="rgba(255,255,255,0.03)"
            stroke="#404040"
            strokeDasharray="3 3"
          />
          {/* Non-active edges */}
          <line x1="62" y1="78" x2="120" y2="96" stroke="#292929" strokeWidth="1.2" />
          <line x1="120" y1="96" x2="224" y2="42" stroke="#292929" strokeWidth="1.2" />
          {/* Active Dijkstra shortest path */}
          <polyline
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            points="62,78 134,48 224,42"
          />
          {/* Sensor nodes */}
          <circle cx="62" cy="78" r="5" fill="#FFFFFF" />
          <circle cx="134" cy="48" r="4" fill="#E5E5E5" />
          <circle cx="120" cy="96" r="3.5" fill="#404040" />
          {/* Base station */}
          <rect x="218" y="36" width="12" height="12" rx="2" fill="#FFFFFF" />
          <text x="52" y="64" fill="#929292" fontSize="8" fontFamily="monospace">
            S-02 (Event)
          </text>
          <text x="122" y="37" fill="#929292" fontSize="8" fontFamily="monospace">
            Relay S-04
          </text>
          <text x="208" y="62" fill="#FFFFFF" fontSize="8" fontFamily="monospace">
            BASE
          </text>
        </svg>
      </div>

      {/* Bottom telemetry bar */}
      <div className="flex items-center justify-between font-mono text-[10px] text-[#929292]">
        <span>Route: S-02 → S-04 → BASE</span>
        <span className="text-[#E5E5E5]">2 Hops · 3D Euclidean</span>
      </div>
    </div>
  )
}
