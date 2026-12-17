import { ArrowRight, CircleCheck, CircleX, Clock3, FileText, Printer, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Job, Status, Workspace } from '../models'
import type { Go, Page } from '../navigation'
import { Badge, Button, card, Empty, number, PanelTitle, priorityStyle, td, th, tones } from '../components/ui'
import { Distribution, VolumeChart } from '../components/charts'

function HeroArtwork() {
  return <svg aria-hidden="true" viewBox="0 0 460 176" className="pointer-events-none absolute inset-y-0 right-0 h-full w-[49%] min-w-[360px] max-sm:hidden" preserveAspectRatio="xMaxYMid slice">
    <defs>
      <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#fff" opacity=".18" /></pattern>
      <linearGradient id="printerFace" x2="1" y2="1"><stop stopColor="#f1e8ff"/><stop offset="1" stopColor="#c9b4fa"/></linearGradient>
      <linearGradient id="printerSide" x2="1" y2="1"><stop stopColor="#ae8afb"/><stop offset="1" stopColor="#8a55ee"/></linearGradient>
      <linearGradient id="paperFace" x2="0" y2="1"><stop stopColor="white"/><stop offset="1" stopColor="#e4d7ff"/></linearGradient>
    </defs>
    <path d="M110 0h350v176H110z" fill="url(#dots)"/>
    <circle cx="336" cy="93" r="113" fill="none" stroke="#c5a7ff" opacity=".38" />
    <circle cx="336" cy="93" r="139" fill="none" stroke="#c5a7ff" opacity=".30" />
    <circle cx="336" cy="93" r="166" fill="none" stroke="#c5a7ff" opacity=".25" />
    <ellipse cx="324" cy="151" rx="98" ry="15" fill="#361582" opacity=".36"/>
    <g strokeLinejoin="round">
      <path d="m243 69 91-15 56 26-91 19z" fill="#e0cbff" stroke="#f1e5ff"/>
      <path d="m299 99 91-19v44q0 7-8 9l-83 18z" fill="url(#printerSide)" stroke="#d5b8ff"/>
      <path d="m243 69 56 30v52l-49-27q-7-4-7-10z" fill="url(#printerFace)" stroke="#f1e5ff"/>
      <path d="m255 93 32 17v14l-32-17z" fill="#6640b2"/>
      <path d="m256 104 29 15 15 20-37-19z" fill="url(#paperFace)" stroke="#f7efff"/>
      <path d="m308 111 68-15m-68 23 68-15" stroke="#e7d5ff" opacity=".6"/>
      <circle cx="314" cy="131" r="3" fill="#e8ffed"/><circle cx="324" cy="129" r="2.5" fill="#d8bbff"/>
      <path d="m271 71 55-10 32 15-56 10z" fill="#8053d3"/>
      <path d="m274 70 4-43 57-11 17 56-52 11z" fill="url(#paperFace)" stroke="#f7efff"/>
      <path d="m287 38 44-9m-44 18 46-9m-47 18 50-10m-50 19 34-7" stroke="#aa8dea" strokeWidth="2" strokeLinecap="round"/>
    </g>
    <path d="M213 48v16m-8-8h16M405 46v14m-7-7h14M421 111v10m-5-5h10" stroke="#e6d5ff" strokeWidth="1.6" strokeLinecap="round"/>
    <circle cx="227" cy="122" r="3.5" fill="none" stroke="#e6d5ff"/><circle cx="373" cy="41" r="3" fill="#c8affb"/>
  </svg>
}
function Stat({ label, value, icon: Icon, color, detail, action }: { label: string; value: string; icon: LucideIcon; color: string; detail: string; action?: () => void }) {
  return <button onClick={action} className={`${card} min-h-[111px] w-full px-4 py-3.5 text-left transition-colors hover:border-[#bda9f3]`}>
    <div className="flex items-center justify-between gap-1"><span className="text-sm font-bold text-muted">{label}</span><span className={`grid size-8 shrink-0 place-items-center rounded-lg ${color}`}><Icon size={16} strokeWidth={2} /></span></div>
    <p className="mt-0.5 font-display text-[27px] leading-tight font-extrabold tracking-[-.045em]">{value}</p><p className="mt-1 text-sm text-muted">{detail}</p>
  </button>
}
function PrinterList({ state, go }: { state: Workspace; go: Go }) {
  const { printers } = state
  return <section className={`${card} min-w-0 p-5`}>
    <PanelTitle title="Printer availability" subtitle={`${printers.filter(p => p.online).length} of ${printers.length} printers online`} action={<span className="grid size-9 place-items-center rounded-lg bg-[#eee8fe] text-brand"><Printer size={17} /></span>} />
    <div className="mt-3 divide-y divide-line">{printers.map(p => {
      const busy = state.active?.job.printer === p.id
      return <div key={p.id} className="flex min-h-[61px] items-center gap-2.5 py-2"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#f1eef8] text-[#655880]"><Printer size={17} /></span><div className="min-w-0 flex-1"><p className="text-sm font-bold">{p.name}</p><p className="text-sm text-muted">{p.location}</p></div><Badge tone={!p.online ? 'bg-[#eeedf4] text-[#50495f]' : busy ? tones.Printing.badge : tones.Completed.badge}>{!p.online ? 'Offline' : busy ? 'In use' : 'Ready'}</Badge></div>
    })}</div>
    <button onClick={() => go('printers')} className="mt-1 flex min-h-11 w-full items-center gap-2 rounded-lg text-sm font-bold text-brand hover:underline">Manage printers <ArrowRight size={15} /></button>
  </section>
}
function Recent({ jobs, go }: { jobs: Job[]; go: Go }) {
  const rows = [...jobs].sort((a, b) => b.at - a.at || b.id.localeCompare(a.id)).slice(0, 4)
  return <section className={`${card} min-w-0 overflow-hidden`}>
    <div className="px-5 pt-4 pb-3"><PanelTitle title="Recent print jobs" subtitle="Latest activity across your workspace" action={<Button variant="secondary" onClick={() => go('queue')}>View queue <ArrowRight size={15} /></Button>} /></div>
    {rows.length ? <div className="overflow-x-auto"><table className="w-full"><thead className="border-y border-line bg-[#faf9fd]"><tr>{['Document', 'Submitted by', 'Priority', 'Status'].map(label => <th key={label} scope="col" className={th}>{label}</th>)}</tr></thead><tbody className="divide-y divide-line">{rows.map(job => <tr key={job.id}>
      <td className={td}><div className="flex items-center gap-2.5"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#eee8fe] text-brand"><FileText size={16} /></span><div><p className="font-bold">{job.name}</p><p className="text-muted">{job.id}</p></div></div></td><td className={td}>{job.user}</td><td className={td}><Badge tone={priorityStyle[job.priority]}>{job.priority}</Badge></td><td className={td}><Badge tone={tones[job.status].badge}>{job.status}</Badge></td>
    </tr>)}</tbody></table></div> : <Empty title="No jobs yet" detail="Submit a document to get started." />}
  </section>
}

export default function Dashboard({ state, jobs, go }: { state: Workspace; jobs: Job[]; go: Go }) {
  const count = (status: Status) => jobs.filter(j => j.status === status).length
  const metrics: [string, string, LucideIcon, string, string, Page][] = [
    ['Total print jobs', number(jobs.length), FileText, 'bg-[#eee8fe] text-brand', 'Across all statuses', 'analytics'],
    ['Pending jobs', number(count('Pending')), Clock3, 'bg-[#fff3dc] text-[#80520e]', 'Waiting in queue', 'queue'],
    ['Currently printing', number(count('Printing')), Printer, 'bg-[#e9f1ff] text-[#244ba5]', state.active?.paused ? 'Printing paused' : 'In progress', 'active'],
    ['Completed jobs', number(count('Completed')), CircleCheck, 'bg-[#e8f8f0] text-[#136847]', 'Successfully printed', 'history'],
    ['Cancelled jobs', number(count('Cancelled')), CircleX, 'bg-[#fcecf0] text-[#a43052]', 'Removed from workflow', 'history'],
  ]
  return <>
    <section className="relative isolate min-h-[163px] overflow-hidden rounded-2xl bg-[linear-gradient(105deg,#5024bc_0%,#6734d1_56%,#7945e0_100%)] px-6 py-4 text-white sm:px-7">
      <HeroArtwork />
      <div className="relative max-w-[520px]"><div className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-white/10 px-2.5 py-0.5 text-xs font-extrabold tracking-[.1em]"><Zap size={12} fill="currentColor" /> SMART SCHEDULING</div>
        <h2 className="mt-1.5 font-display text-[27px] leading-tight font-extrabold tracking-tight sm:text-[30px]">Print smarter, not harder.</h2>
        <p className="mt-1 text-sm text-white">Manage jobs, prioritize the queue, and keep your printers moving.</p>
        <Button variant="white" onClick={() => go('queue')} className="mt-3">View print queue <ArrowRight size={16} /></Button>
      </div>
    </section>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5 xl:gap-4">{metrics.map(([label, value, icon, color, detail, target]) => <Stat key={label} {...{ label, value, icon, color, detail }} action={() => go(target)} />)}</div>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]"><VolumeChart jobs={jobs} /><Distribution jobs={jobs} /></div>
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]"><Recent jobs={jobs} go={go} /><PrinterList state={state} go={go} /></div>
  </>
}
