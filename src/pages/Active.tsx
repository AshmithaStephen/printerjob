import { Pause, Play, Printer, X } from 'lucide-react'
import { total } from '../models'
import type { Job, Workspace } from '../models'
import type { Go } from '../navigation'
import { Badge, Button, card, duration, Empty, tones } from '../components/ui'

export default function Active({ state, busy, pause, cancel, process, go }: { state: Workspace; busy: boolean; pause: (id: string, paused: boolean) => void; cancel: (job: Job) => void; process: () => void; go: Go }) {
  if (!state.active) return <section className={card}><Empty title="No job is printing" detail="Process the next pending job to start printing." action={<div className="flex flex-wrap justify-center gap-2"><Button variant="secondary" onClick={() => go('queue')}>View print queue</Button><Button disabled={busy || !state.queue.length} onClick={process}><Play size={16} /> Process Next Job</Button></div>} /></section>
  const { job, paused, remainingSeconds } = state.active
  const printer = state.printers.find(p => p.id === job.printer)
  const percent = Math.round(job.printed / total(job) * 100)
  return <section className={`${card} max-w-3xl p-5 sm:p-7`}>
    <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex min-w-0 items-start gap-3"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#eee8fe] text-brand"><Printer size={23} /></span><div className="min-w-0"><h2 className="break-all font-display text-xl font-extrabold">{job.name}</h2><p className="mt-1 text-sm text-muted">{job.id} · {job.user}</p></div></div><Badge tone={paused ? tones.Pending.badge : tones.Printing.badge}>{paused ? 'Paused' : 'Printing'}</Badge></div>
    <div className="mt-7 flex justify-between gap-2 text-sm font-bold"><span>Printing progress</span><span>{percent}%</span></div>
    <div role="progressbar" aria-label="Print progress" aria-valuenow={percent} className="mt-2 h-3 rounded-full bg-[#eee8fe]"><div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${percent}%` }} /></div>
    <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm text-muted"><span>{Math.floor(job.printed)} / {total(job)} pages printed</span><span>{paused ? 'Estimate paused' : remainingSeconds === null ? 'Estimate unavailable' : `${duration(remainingSeconds)} remaining`}</span></div>
    <div className="mt-7 grid gap-3 rounded-xl bg-[#f7f5fc] p-4 sm:grid-cols-3">{[['Printer', printer?.name ?? job.printer ?? 'Unassigned'], ['Print settings', `${job.size} · ${job.orientation}`], ['Output', `${job.mode} · ${job.copies} ${job.copies === 1 ? 'copy' : 'copies'}`]].map(([label, value]) => <div key={label} className="text-sm"><p className="text-muted">{label}</p><b>{value}</b></div>)}</div>
    <div className="mt-5 flex flex-wrap gap-2"><Button disabled={busy} onClick={() => pause(job.id, !paused)}>{paused ? <Play size={16} /> : <Pause size={16} />}{paused ? 'Resume printing' : 'Pause printing'}</Button><Button variant="danger" disabled={busy} onClick={() => cancel(job)}><X size={16} /> Cancel job</Button></div>
  </section>
}
