import { useState } from 'react'
import { GitBranch, Play, Plus, Search, X } from 'lucide-react'
import { priorities, total } from '../models'
import type { Job, Priority, Workspace } from '../models'
import type { Go } from '../navigation'
import { Badge, Button, card, date, Empty, field, IconButton, PanelTitle, priorityStyle, td, th, time, tones, wait } from '../components/ui'

export default function Queue({ state, busy, onCancel, onPriority, process, go }: { state: Workspace; busy: boolean; onCancel: (job: Job) => void; onPriority: (id: string, priority: Priority) => void; process: () => void; go: Go }) {
  const [query, search] = useState('')
  const [filter, setFilter] = useState('All')
  const [sort, setSort] = useState('Schedule')
  const ordered = state.queue
  const next = ordered[0]?.job
  const rows = ordered.filter(({ job }) => (filter === 'All' || job.priority === filter) && `${job.id} ${job.user} ${job.name}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => sort === 'Newest' ? b.job.at - a.job.at : sort === 'Oldest' ? a.job.at - b.job.at : sort === 'Pages' ? total(b.job) - total(a.job) : a.position - b.position)
  return <>
    <section className={`${card} flex flex-wrap items-center justify-between gap-3 p-5`}><PanelTitle title={next ? `Next up: ${next.id}` : 'The queue is empty'} subtitle={next ? `${next.name} · ${next.priority} priority${state.active?.paused ? ' · Wait estimates paused' : ''}` : 'Submit a print job to schedule it.'} />
      <div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => go('algorithms')}><GitBranch size={16} /> Visualize queue</Button><Button disabled={busy || Boolean(state.active) || !ordered.length} onClick={process}><Play size={16} /> Process Next Job</Button>{state.active && <Button variant="secondary" onClick={() => go('active')}>View active job</Button>}</div>
    </section>
    <section className={`${card} min-w-0 overflow-hidden`}>
      <div className="flex flex-wrap items-end gap-3 p-4">
        <label className="relative min-w-[180px] flex-[2]"><span className="sr-only">Search print queue</span><Search size={17} className="absolute top-3.5 left-3 text-muted" /><input className={`${field} pl-9`} placeholder="Search by job ID, user or document" value={query} onChange={e => search(e.target.value)} /></label>
        <label className="min-w-[132px] flex-1"><span className="sr-only">Filter by priority</span><select className={field} value={filter} onChange={e => setFilter(e.target.value)}><option value="All">All priorities</option>{priorities.map(p => <option key={p}>{p}</option>)}</select></label>
        <label className="min-w-[140px] flex-1"><span className="sr-only">Sort queue</span><select className={field} value={sort} onChange={e => setSort(e.target.value)}><option value="Schedule">Schedule order</option><option value="Newest">Newest first</option><option value="Oldest">Oldest first</option><option value="Pages">Most pages</option></select></label>
      </div>
      {rows.length ? <div className="overflow-x-auto"><table className="w-full"><thead className="border-y border-line bg-[#faf9fd]"><tr>{['Position', 'Job ID', 'User', 'Document', 'Pages', 'Priority', 'Submitted', 'Est. wait', 'Status', 'Actions'].map(label => <th className={th} key={label} scope="col">{label}</th>)}</tr></thead><tbody className="divide-y divide-line">{rows.map(({ job, position, seconds }) => <tr key={job.id}>
        <td className={`${td} font-bold text-brand`}>#{position}</td><td className={`${td} font-bold`}>{job.id}</td><td className={td}>{job.user}</td><td className={`${td} max-w-[190px] truncate`} title={job.name}>{job.name}</td><td className={td}>{total(job)}</td>
        <td className={td}><select aria-label={`Priority for ${job.id}`} disabled={busy} className={`min-h-11 rounded-lg px-2 text-sm font-bold ${priorityStyle[job.priority]}`} value={job.priority} onChange={e => onPriority(job.id, e.target.value as Priority)}>{priorities.map(p => <option key={p}>{p}</option>)}</select></td>
        <td className={td}>{date(job.at)} · {time(job.at)}</td><td className={td}>{wait(seconds)}</td><td className={td}><Badge tone={tones.Pending.badge}>Pending</Badge></td><td className={td}><IconButton icon={X} disabled={busy} label={`Cancel ${job.id}`} action={() => onCancel(job)} className="text-[#a43052] hover:bg-[#fcecf0]" /></td>
      </tr>)}</tbody></table></div> : <Empty title={ordered.length ? 'No matching jobs' : 'No pending jobs'} detail={ordered.length ? 'Try a different search or priority.' : 'New print jobs will show up here.'} action={!ordered.length && <Button onClick={() => go('submit')}><Plus size={16} /> Submit a job</Button>} />}
      <div className="border-t border-line px-4 py-3 text-sm text-muted">Showing {rows.length} of {ordered.length} pending jobs</div>
    </section>
  </>
}
