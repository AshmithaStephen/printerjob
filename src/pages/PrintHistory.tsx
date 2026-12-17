import { useState } from 'react'
import { ArrowDown, Search } from 'lucide-react'
import { total } from '../models'
import type { Job } from '../models'
import { Badge, Button, card, date, Empty, field, td, th, time, tones } from '../components/ui'

export default function PrintHistory({ jobs }: { jobs: Job[] }) {
  const [query, search] = useState('')
  const [filter, setFilter] = useState('All')
  const [sort, setSort] = useState('Newest')
  const [limit, setLimit] = useState(15)
  const filtered = jobs.filter(job => (filter === 'All' || job.status === filter) && `${job.id} ${job.name} ${job.user}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => sort === 'Pages' ? total(b) - total(a) : sort === 'Oldest' ? (a.end ?? a.at) - (b.end ?? b.at) : (b.end ?? b.at) - (a.end ?? a.at))
  return <section className={`${card} min-w-0 overflow-hidden`}>
    <div className="flex flex-wrap gap-3 p-4"><label className="relative min-w-[170px] flex-[2]"><span className="sr-only">Search history</span><Search size={17} className="absolute top-3.5 left-3 text-muted" /><input className={`${field} pl-9`} placeholder="Search by document, user or job ID" value={query} onChange={e => { search(e.target.value); setLimit(15) }} /></label>
      <label className="min-w-[130px] flex-1"><span className="sr-only">Filter history by status</span><select className={field} value={filter} onChange={e => { setFilter(e.target.value); setLimit(15) }}><option value="All">All statuses</option><option>Completed</option><option>Cancelled</option></select></label>
      <label className="min-w-[130px] flex-1"><span className="sr-only">Sort history</span><select className={field} value={sort} onChange={e => { setSort(e.target.value); setLimit(15) }}><option value="Newest">Newest first</option><option value="Oldest">Oldest first</option><option value="Pages">Most pages</option></select></label></div>
    {filtered.length ? <div className="overflow-x-auto"><table className="w-full"><thead className="border-y border-line bg-[#faf9fd]"><tr>{['Job ID', 'Document', 'User', 'Date', 'Pages', 'Completion status'].map(label => <th scope="col" className={th} key={label}>{label}</th>)}</tr></thead><tbody className="divide-y divide-line">{filtered.slice(0, limit).map(job => <tr key={job.id}><td className={`${td} font-bold text-brand`}>{job.id}</td><td className={td}>{job.name}</td><td className={td}>{job.user}</td><td className={td}>{date(job.end ?? job.at)} · {time(job.end ?? job.at)}</td><td className={td}>{total(job)}</td><td className={td}><Badge tone={tones[job.status].badge}>{job.status}</Badge></td></tr>)}</tbody></table></div> : <Empty title="No history matches" detail="Try a different search or status filter." />}
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2 text-sm text-muted"><span>Showing {Math.min(filtered.length, limit)} of {filtered.length} records</span>{filtered.length > limit && <Button variant="secondary" onClick={() => setLimit(limit + 15)}>Show more <ArrowDown size={15} /></Button>}</div>
  </section>
}
