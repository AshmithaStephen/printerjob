import { Check, Printer } from 'lucide-react'
import type { Workspace } from '../models'
import { Badge, Button, card, Empty, PanelTitle, tones } from '../components/ui'

export default function Management({ state, busy: saving, choose }: { state: Workspace; busy: boolean; choose: (id: string) => void }) {
  if (!state.printers.length) return <section className={card}><Empty title="No printers available" detail="No printers are configured for this workspace." /></section>
  return <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{state.printers.map(p => {
    const current = state.active?.job
    const busy = current?.printer === p.id
    const chosen = state.selectedPrinter === p.id
    return <section key={p.id} className={`${card} grid gap-4 p-5 ${chosen ? 'ring-1 ring-[#b59aee]' : ''}`}>
      <span className="grid size-11 place-items-center rounded-xl bg-[#eee8fe] text-brand"><Printer size={21} /></span>
      <PanelTitle title={p.name} subtitle={`${p.id} · ${p.location}`} action={<Badge tone={p.online ? tones.Completed.badge : 'bg-[#eeedf4] text-[#50495f]'}>{p.online ? 'Online' : 'Offline'}</Badge>} />
      <p className="min-h-10 text-sm text-muted">Workload: <b className="text-ink">{busy ? current.name : chosen && state.queue.length ? `${state.queue.length} queued for this printer` : 'No assigned jobs'}</b></p>
      {[['Paper availability', p.paper], ['Toner level', p.toner]].map(([label, value]) => <div key={label}><div className="mb-1 flex justify-between gap-2 text-sm font-bold"><span>{label}</span><span>{value}%</span></div><div role="progressbar" aria-label={String(label)} aria-valuenow={Number(value)} className="h-2 rounded-full bg-[#eee8fe]"><div className="h-full rounded-full bg-brand" style={{ width: `${value}%` }} /></div></div>)}
      <Button variant={chosen ? 'secondary' : 'primary'} disabled={saving || !p.online || chosen} onClick={() => choose(p.id)}>{chosen && <Check size={16} />}{chosen ? 'Selected for next job' : p.online ? 'Select printer' : 'Printer unavailable'}</Button>
    </section>
  })}</div>
}
