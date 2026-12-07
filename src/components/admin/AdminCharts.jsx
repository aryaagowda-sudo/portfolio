import { useState } from 'react'

export function EmptyIntegrationCard({ title, message, requiredEnv = [], theme }) {
  const cardCls = theme.card
  const mutedCls = theme.muted
  return (
    <div className={`rounded-xl border p-5 ${cardCls}`}>
      <p className="text-sm font-medium">{title}</p>
      <p className={`mt-1.5 text-xs leading-relaxed ${mutedCls}`}>{message}</p>
      {requiredEnv.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {requiredEnv.map((envName) => (
            <code
              key={envName}
              className={`rounded border px-2 py-0.5 font-mono text-[11px] ${theme.badge}`}
            >
              {envName}
            </code>
          ))}
        </div>
      )}
    </div>
  )
}

export function MetricCard({ label, value, subtext, badge, theme }) {
  return (
    <div className={`rounded-xl border p-4 transition-colors ${theme.card}`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`font-mono text-[11px] uppercase tracking-wider ${theme.muted}`}>
          {label}
        </span>
        {badge && (
          <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${theme.badge}`}>
            {badge}
          </span>
        )}
      </div>
      <p className="mt-2.5 text-2xl font-semibold tracking-tight">{value ?? '—'}</p>
      {subtext && <p className={`mt-1 text-xs ${theme.muted}`}>{subtext}</p>}
    </div>
  )
}

export function InteractiveAreaChart({
  data = [],
  xKey = 'date',
  yKey = 'pageviews',
  label = 'Pageviews',
  emptyText = 'No traffic data recorded for this period yet.',
  theme,
}) {
  const [hoverIdx, setHoverIdx] = useState(null)

  if (!Array.isArray(data) || data.length === 0) {
    return (
      <div
        className={`flex h-48 items-center justify-center rounded-xl border border-dashed text-xs ${theme.border} ${theme.muted}`}
      >
        {emptyText}
      </div>
    )
  }

  const width = 640
  const height = 180
  const padX = 18
  const padY = 20
  const maxVal = Math.max(1, ...data.map((d) => Number(d[yKey] || 0)))

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (idx / (data.length - 1)) * (width - padX * 2)
    const val = Number(d[yKey] || 0)
    const y = height - padY - (val / maxVal) * (height - padY * 2)
    return { x, y, val, label: d[xKey] }
  })

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`
  const activePoint = hoverIdx !== null ? points[hoverIdx] : null

  return (
    <div className="relative">
      <div className="mb-2 flex min-h-[20px] items-center justify-between font-mono text-xs">
        <span className={theme.muted}>{label}</span>
        {activePoint ? (
          <span>
            {activePoint.label}: <strong>{activePoint.val}</strong>
          </span>
        ) : (
          <span className={theme.muted}>Peak: {maxVal}</span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-44 w-full overflow-visible"
        onMouseLeave={() => setHoverIdx(null)}
      >
        {/* Horizontal reference lines */}
        {[0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = height - padY - ratio * (height - padY * 2)
          return (
            <line
              key={ratio}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="currentColor"
              strokeOpacity="0.08"
              strokeDasharray="3 3"
            />
          )
        })}

        <path d={areaPath} fill="currentColor" fillOpacity="0.08" />
        <path d={linePath} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />

        {points.map((p, idx) => (
          <g key={p.label + idx}>
            <circle
              cx={p.x}
              cy={p.y}
              r={hoverIdx === idx ? 5 : 3}
              fill="currentColor"
              className="transition-all"
            />
            <rect
              x={p.x - 18}
              y={0}
              width={36}
              height={height}
              fill="transparent"
              onMouseEnter={() => setHoverIdx(idx)}
            />
          </g>
        ))}
      </svg>

      <div className={`mt-1 flex justify-between font-mono text-[10px] ${theme.muted}`}>
        <span>{points[0]?.label}</span>
        <span>{points[points.length - 1]?.label}</span>
      </div>
    </div>
  )
}

export function BreakdownBarList({
  items = [],
  emptyText = 'No breakdown entries available yet.',
  valueSuffix = '',
  theme,
}) {
  if (!Array.isArray(items) || items.length === 0) {
    return <p className={`py-4 text-xs ${theme.muted}`}>{emptyText}</p>
  }

  const maxVal = Math.max(1, ...items.map((i) => Number(i.count ?? i.value ?? i.views ?? i.sessions ?? 0)))

  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => {
        const label = item.name || item.key || item.path || item.source || 'Unknown'
        const val = Number(item.count ?? item.value ?? item.views ?? item.sessions ?? 0)
        const pct = Math.max(4, Math.round((val / maxVal) * 100))
        return (
          <div key={`${label}-${idx}`} className="space-y-1">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="truncate font-mono">{label}</span>
              <span className={`shrink-0 font-mono ${theme.muted}`}>
                {val}
                {valueSuffix}
              </span>
            </div>
            <div className={`h-1.5 w-full overflow-hidden rounded-full ${theme.barTrack}`}>
              <div
                className={`h-full rounded-full ${theme.barFill}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
