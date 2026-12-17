import { useState } from 'react'
import type { SimulationPreferences } from '../models'
import { Button, card, field, Labeled, PanelTitle } from '../components/ui'

export default function Settings({ preferences, busy, mock, update, reset }: { preferences: SimulationPreferences | null; busy: boolean; mock: boolean; update: (part: Partial<SimulationPreferences>) => void; reset: () => void }) {
  const [confirm, setConfirm] = useState(false)
  return <section className={`${card} grid max-w-3xl gap-5 p-5 sm:p-6`}>
    <PanelTitle title={preferences ? 'Simulation preferences' : 'Workspace connection'} subtitle={mock ? 'PrintFlow simulates printer activity. No files are sent to hardware.' : 'The configured API manages workspace data and job processing.'} />
    {preferences && <>
      <label className="flex min-h-11 items-center justify-between gap-4"><span><b className="block text-sm">Automatically process the queue</b><span className="text-sm text-muted">Start the next job whenever the printer is idle.</span></span><input type="checkbox" disabled={busy} className="size-6 shrink-0 accent-brand" checked={preferences.auto} onChange={e => update({ auto: e.target.checked })} /></label>
      <Labeled label="Simulation speed"><select disabled={busy} className={`${field} max-w-xs`} value={preferences.speed} onChange={e => update({ speed: Number(e.target.value) })}><option value="1">1× · Printer speed</option><option value="4">4× · Accelerated demo</option><option value="12">12× · Quick walkthrough</option></select></Labeled>
    </>}
    {mock && <div className="border-t border-line pt-4"><h3 className="font-display font-extrabold">Browser storage</h3><p className="mt-1 text-sm text-muted">Jobs and settings are saved in this browser when storage is available. Printing advances while PrintFlow is open.</p><div className="mt-4 flex flex-wrap items-center gap-2">{confirm ? <><p className="w-full text-sm font-bold text-[#a43052]">Replace your local jobs and settings with the demo data?</p><Button variant="danger" disabled={busy} onClick={() => { reset(); setConfirm(false) }}>Confirm reset</Button><Button variant="secondary" onClick={() => setConfirm(false)}>Keep my data</Button></> : <Button variant="danger" disabled={busy} onClick={() => setConfirm(true)}>Reset demo workspace</Button>}</div></div>}
  </section>
}
