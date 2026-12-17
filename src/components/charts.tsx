import { useState } from 'react'
import { daysBack, total } from '../models'
import type { Job, Status } from '../models'
import { card, date, field, number, PanelTitle, statusList, tones } from './ui'

export function VolumeChart({ jobs, initial = 7, title = 'Print activity', metric = 'jobs' }: { jobs: Job[]; initial?: number; title?: string; metric?: 'jobs' | 'pages' }) {
  const [span, setSpan] = useState(initial)
  const [selected, select] = useState<number | null>(null)
  const step = span === 7 ? 1 : span === 14 ? 2 : 5
  const now = Date.now()
  const bins = Array.from({ length: Math.ceil(span / step) }, (_, i) => {
    const back = span - 1 - i * step
    const start = daysBack(back, now)
    const end = back < step ? now + 1 : daysBack(back - step, now)
    return { label: span === 7 ? new Date(start).toLocaleDateString(undefined, { weekday: 'short' }) : date(start), value: jobs.reduce((sum, job) => {
      const timestamp = metric === 'jobs' ? job.at : job.end ?? 0
      return timestamp >= start && timestamp < end && (metric === 'jobs' || job.status === 'Completed') ? sum + (metric === 'jobs' ? 1 : total(job)) : sum
    }, 0) }
  })
  const unit = metric === 'jobs' ? 10 : 20
  const max = Math.max(unit * 4, Math.ceil(Math.max(...bins.map(x => x.value)) / (unit * 4)) * unit * 4)
  const points = bins.map((bin, i) => [7 + i * 86 / (bins.length - 1), 100 - bin.value / max * 100])
  const line = points.map(([x, y], i) => {
    if (i === 0) return `M${x} ${y}`
    const [px, py] = points[i - 1]
    const mid = (x + px) / 2
    return `C${mid} ${py},${mid} ${y},${x} ${y}`
  }).join(' ')
  return <section className={`${card} min-w-0 p-5`}>
    <PanelTitle title={title} subtitle={metric === 'jobs' ? 'Print job submissions over time' : 'Pages from completed jobs over time'} action={
      <select aria-label={`${title} date range`} className={`${field} w-auto pr-2`} value={span} onChange={e => { setSpan(Number(e.target.value)); select(null) }}><option value="7">Last 7 days</option><option value="14">Last 14 days</option><option value="30">Last 30 days</option></select>
    } />
    <div className="mt-5 flex gap-2">
      <div aria-hidden="true" className="relative h-[140px] w-8 shrink-0 text-right text-xs font-medium text-muted">
        {[4, 3, 2, 1, 0].map(tick => <span key={tick} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - tick * 25}%` }}>{number(max * tick / 4)}</span>)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-[140px]">
          {[0, 25, 50, 75, 100].map(y => <span key={y} className="absolute inset-x-0 border-t border-dashed border-[#e6e0ee]" style={{ top: `${y}%` }} />)}
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            <defs><linearGradient id={`chart-${initial}-${metric}`} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#9064f2" stopOpacity=".29"/><stop offset="1" stopColor="#9064f2" stopOpacity=".025"/></linearGradient></defs>
            <path d={`${line} L93 100 H7 Z`} fill={`url(#chart-${initial}-${metric})`}/>
            <path d={line} fill="none" stroke="#7547e5" strokeWidth="2.7" vectorEffect="non-scaling-stroke" />
          </svg>
          {points.map(([x, y], i) => <button key={i} type="button" aria-label={`${bins[i].label}: ${bins[i].value} ${metric}`} aria-pressed={selected === i} onClick={() => select(selected === i ? null : i)} className="group absolute z-10 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full" style={{ left: `${x}%`, top: `${y}%` }}>
            <span className={`size-2 rounded-full border-2 border-[#7547e5] bg-white group-hover:bg-[#7547e5] ${selected === i ? 'ring-4 ring-[#e0d2ff]' : ''}`} />
            <span className={`pointer-events-none absolute bottom-9 z-20 rounded bg-sidebar px-2 py-1 text-xs font-bold whitespace-nowrap text-white ${selected === i ? 'block' : 'hidden group-hover:block group-focus-visible:block'}`}>{bins[i].value} {metric}</span>
          </button>)}
        </div>
        <div aria-hidden="true" className="relative mt-3 h-4 text-xs font-medium text-muted">{bins.map((bin, i) => <span key={i} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${points[i][0]}%` }}>{bin.label}</span>)}</div>
      </div>
    </div>
    <div className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-muted"><span className="h-0.5 w-4 rounded bg-[#7547e5]" />{metric === 'jobs' ? 'Print jobs' : 'Pages printed'}</div>
  </section>
}
export function Distribution({ jobs }: { jobs: Job[] }) {
  const [highlight, setHighlight] = useState<Status | null>(null)
  const counts = statusList.map(status => jobs.filter(j => j.status === status).length)
  let offset = 0
  const segments = statusList.map((status, i) => {
    const length = jobs.length ? counts[i] / jobs.length * 100 : 0
    const start = offset
    offset += length
    return { status, length, start }
  })
  return <section className={`${card} min-w-0 p-5`}>
    <PanelTitle title="Job distribution" subtitle="Breakdown by job status" />
    <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 xl:flex-nowrap">
      <div className="relative grid size-[144px] shrink-0 place-items-center">
        <svg aria-hidden="true" viewBox="0 0 120 120" className="absolute inset-0 size-full -rotate-90"><circle cx="60" cy="60" r="48" fill="none" stroke="#efebf8" strokeWidth="15" />
          {segments.map(({ status, length, start }) => length > 0 && <circle key={status} cx="60" cy="60" r="48" pathLength="100" fill="none" stroke={tones[status].fill} strokeWidth={highlight === status ? 19 : 15} strokeDasharray={`${length >= 99.99 ? 100 : Math.max(length - .55, .25)} 100`} strokeDashoffset={-start} className="transition-[stroke-width]" />)}
        </svg>
        <div className="relative text-center"><b className="block font-display text-[25px] font-extrabold tracking-tight">{highlight ? counts[statusList.indexOf(highlight)] : jobs.length}</b><span className="text-xs font-semibold text-muted">{highlight ?? 'Total jobs'}</span></div>
      </div>
      <div className="min-w-[124px] flex-1">{statusList.map((status, i) => <button key={status} onClick={() => setHighlight(highlight === status ? null : status)} aria-pressed={highlight === status} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-1.5 text-sm hover:bg-[#f5f1ff] aria-pressed:bg-[#f0e9ff]"><span className="size-2.5 rounded-full" style={{ background: tones[status].fill }} /><span className="text-muted">{status}</span><b className="ml-auto pl-1">{counts[i]}</b></button>)}</div>
    </div>
  </section>
}
