import { useState } from 'react'
import { ArrowDownUp, ArrowRight, GitBranch, ListOrdered, Play, Plus } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Workspace } from '../models'
import type { Go } from '../navigation'
import { Badge, Button, card, Empty, PanelTitle, priorityStyle } from '../components/ui'

export default function Algorithms({ state, busy, process, go }: { state: Workspace; busy: boolean; process: () => void; go: Go }) {
  const [fifo, setFifo] = useState(false)
  const [step, setStep] = useState(1)
  if (!state.visualization) return <section className={card}><Empty title="No algorithm snapshot available" detail="The connected API does not expose scheduling visualization for this workspace." action={<Button variant="secondary" onClick={() => go('queue')}>Open print queue</Button>} /></section>
  const { ring, completed: done } = state.visualization
  const ordered = fifo ? state.visualization.fifo : state.queue.map(entry => entry.job)
  const active = state.active?.job
  const next = state.queue[0]?.job
  const stages = [['1', 'Enqueue'], ['2', 'Schedule'], ['3', 'Dispatch'], ['4', 'Archive']]
  return <>
    <section className={`${card} p-5`}>
      <PanelTitle title="From submission to history" subtitle="Step through the data structures behind the live PrintFlow queue." action={<Button variant="secondary" onClick={() => go('submit')}><Plus size={16} /> Add a job</Button>} />
      <div className="my-4 flex flex-wrap gap-2">{stages.map(([n, label], i) => <Button variant={step === i ? 'primary' : 'secondary'} key={n} pressed={step === i} onClick={() => setStep(i)}>{n}. {label}</Button>)}</div>
      <div className="rounded-xl border border-line bg-[#faf8ff] p-4 sm:p-5">
        {step === 0 && <><h3 className="font-display font-extrabold">Circular queue slots</h3><p className="mt-1 text-sm text-muted">A new job enters at the rear. When a pointer reaches the end of the array it wraps back to slot 0. The array grows only when full.</p><p className="mt-3 text-sm font-bold">Front: {ring.front} · Next insertion: {ring.rear} · {ring.length}/{ring.slots.length} slots occupied</p><div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(94px,1fr))] gap-2">{ring.slots.map((id, i) => <div key={i} className={`rounded-lg border p-2 text-sm ${id ? 'border-[#c8b7f5] bg-[#eee8fe] font-bold text-brand' : 'border-dashed border-[#d9cdea] text-muted'}`}><span className="block text-xs">Slot {i}</span>{id ?? 'Empty'}</div>)}</div></>}
        {step === 1 && <><h3 className="font-display font-extrabold">Compare scheduling order</h3><p className="mt-1 text-sm text-muted">FIFO follows arrival order. The priority heap puts urgent work first and uses first come, first served within each priority. The live scheduler always uses priority with FCFS tie-breaking.</p><div className="mt-3 flex flex-wrap gap-2"><Button variant={fifo ? 'primary' : 'secondary'} pressed={fifo} onClick={() => setFifo(true)}>FIFO / FCFS</Button><Button variant={!fifo ? 'primary' : 'secondary'} pressed={!fifo} onClick={() => setFifo(false)}>Priority scheduling</Button></div><div className="mt-4 flex flex-wrap gap-2">{ordered.length ? ordered.map((job, i) => <div key={`${job.id}-${i}`} style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }} className="animate-arrive rounded-lg border border-[#d9c9fa] bg-white p-2.5"><b className="block text-sm text-brand">{i + 1}. {job.id}</b><Badge tone={priorityStyle[job.priority]}>{job.priority}</Badge></div>) : <p className="text-sm text-muted">No jobs are waiting.</p>}</div></>}
        {step === 2 && <><h3 className="font-display font-extrabold">Select and dispatch the next job</h3><p className="mt-1 text-sm text-muted">{active ? `${active.id} is assigned to the printer. Finish or cancel it before dispatching another job.` : next ? `${next.id} is next in the schedule and ready to dispatch.` : 'The scheduler is waiting for a new job.'}</p><div className="mt-4 flex flex-wrap gap-2"><Button disabled={busy || Boolean(active) || !next} onClick={process}><Play size={16} /> Process Next Job</Button>{active && <Button variant="secondary" onClick={() => go('active')}>Open active printing</Button>}</div></>}
        {step === 3 && <><h3 className="font-display font-extrabold">Linked list history</h3><p className="mt-1 text-sm text-muted">Finished jobs are prepended to the history list. Each node links to the previous entry; cancellation also creates a history node. Below are the newest completed jobs.</p><div className="mt-4 flex flex-wrap items-center gap-2">{done.map((id, i) => <div key={id} className="flex items-center gap-2"><span className="rounded-lg border border-[#c1e7d6] bg-[#e8f8f0] px-3 py-2 text-sm font-bold text-[#136847]">{id}</span>{i < done.length - 1 && <ArrowRight size={16} />}</div>)}</div><div className="mt-4"><Button variant="secondary" onClick={() => go('history')}>Open print history <ArrowRight size={16} /></Button></div></>}
      </div>
    </section>
    <div className="grid gap-3 md:grid-cols-3">{[[ListOrdered, 'FIFO & circular queue', 'Retains submission order and reuses slots as jobs leave.'], [ArrowDownUp, 'Priority queue', 'Uses a binary max-heap to select highest priority, then oldest submission.'], [GitBranch, 'Linked list', 'Stores terminal jobs as linked nodes, newest first.']].map(([icon, title, detail]) => { const Icon = icon as LucideIcon; return <div className={`${card} p-4`} key={String(title)}><Icon size={20} className="text-brand" /><h3 className="mt-2 font-display font-extrabold">{String(title)}</h3><p className="mt-1 text-sm text-muted">{String(detail)}</p></div> })}</div>
  </>
}
