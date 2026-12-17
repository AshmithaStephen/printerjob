import { useState } from 'react'
import { daysBack, priorities, total } from '../models'
import type { Job, Priority } from '../models'
import { VolumeChart } from '../components/charts'
import { Button, card, duration, Empty, number, PanelTitle } from '../components/ui'

export default function Analytics({ jobs }: { jobs: Job[] }) {
  const [priority, setPriority] = useState<Priority | 'All'>('All')
  const selected = jobs.filter(j => priority === 'All' || j.priority === priority)
  const completed = selected.filter(j => j.status === 'Completed')
  const measured = selected.filter(j => j.start !== undefined)
  const average = measured.length ? measured.reduce((sum, j) => sum + Math.max(0, j.start! - j.at), 0) / measured.length / 1000 : 0
  const users = [...selected.reduce((map, job) => map.set(job.user, (map.get(job.user) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]).slice(0, 5)
  const tiles = [['Daily volume', 1], ['Weekly volume', 7], ['Monthly volume', 30]] as const
  return <>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{tiles.map(([label, days]) => <div key={label} className={`${card} p-4`}><p className="text-sm font-bold text-muted">{label}</p><strong className="mt-1 block font-display text-2xl">{number(selected.filter(j => j.at >= daysBack(days - 1)).length)}</strong><p className="text-sm text-muted">Jobs submitted</p></div>)}
      <div className={`${card} p-4`}><p className="text-sm font-bold text-muted">Average waiting time</p><strong className="mt-1 block font-display text-2xl">{measured.length ? duration(average) : '—'}</strong><p className="text-sm text-muted">Across started jobs</p></div>
      <div className={`${card} p-4`}><p className="text-sm font-bold text-muted">Total pages printed</p><strong className="mt-1 block font-display text-2xl">{number(completed.reduce((sum, job) => sum + total(job), 0))}</strong><p className="text-sm text-muted">From completed jobs</p></div></div>
    <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]"><VolumeChart jobs={selected} metric="pages" title="Print volume" /><section className={`${card} p-5`}><PanelTitle title="Priority distribution" subtitle="Select a priority to filter analytics." action={<Button variant="secondary" onClick={() => setPriority('All')} pressed={priority === 'All'}>All jobs</Button>} />
      <div className="mt-3">{[...priorities].reverse().map(p => { const n = jobs.filter(j => j.priority === p).length; return <button key={p} onClick={() => setPriority(priority === p ? 'All' : p)} aria-pressed={priority === p} className="grid min-h-11 w-full grid-cols-[62px_1fr_35px] items-center gap-3 rounded-lg px-2 text-left text-sm hover:bg-[#f6f2ff] aria-pressed:bg-[#eee8fe]"><b>{p}</b><span className="h-2.5 rounded-full bg-[#eee8fe]"><span className="block h-full rounded-full bg-[#7547e5]" style={{ width: `${jobs.length ? n / jobs.length * 100 : 0}%` }} /></span><b className="text-right">{n}</b></button> })}</div></section></div>
    <section className={`${card} p-5`}><PanelTitle title="Most active users" subtitle={`Ranked by submitted jobs${priority === 'All' ? '' : ` · ${priority} priority`}`} />{users.length ? <ol className="mt-3 divide-y divide-line">{users.map(([user, n], i) => <li key={user} className="flex items-center gap-3 py-2.5 text-sm"><span className="grid size-8 place-items-center rounded-lg bg-[#eee8fe] font-bold text-brand">{i + 1}</span><b>{user}</b><span className="ml-auto text-muted">{n} jobs</span></li>)}</ol> : <Empty title="No activity" detail="No users have submitted jobs at this priority." />}</section>
  </>
}
