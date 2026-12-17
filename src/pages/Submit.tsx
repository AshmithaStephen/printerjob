import { useState } from 'react'
import type { FormEvent } from 'react'
import { Plus, UploadCloud, X } from 'lucide-react'
import { orientations, paperSizes, printModes, priorities } from '../models'
import type { NewJob } from '../models'
import type { Go } from '../navigation'
import { Badge, Button, card, field, Labeled, PanelTitle, priorityStyle } from '../components/ui'

export default function Submit({ add, go, busy, mock }: { add: (data: NewJob) => void; go: Go; busy: boolean; mock: boolean }) {
  const [file, setFile] = useState<File>()
  const [name, setName] = useState('')
  const receiveFile = (f?: File) => { if (!busy && f) { setFile(f); setName(previous => previous || f.name) } }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const text = (key: string) => String(d.get(key) ?? '').trim()
    if (busy) return
    add({ user: text('user'), name: text('name'), pages: Number(d.get('pages')), copies: Number(d.get('copies')), size: text('size') as NewJob['size'], mode: text('mode') as NewJob['mode'], orientation: text('orientation') as NewJob['orientation'], priority: text('priority') as NewJob['priority'], attachment: file })
  }
  const options = [
    ['Paper size', 'size', paperSizes, 'A4'], ['Print mode', 'mode', printModes, 'Black & White'],
    ['Orientation', 'orientation', orientations, 'Portrait'], ['Priority', 'priority', priorities, 'Normal'],
  ] as const
  return <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
    <form onSubmit={submit} aria-busy={busy} className={`${card} p-5 sm:p-6`}><fieldset disabled={busy} className="grid min-w-0 gap-5">
      <PanelTitle title="Document details" subtitle="Add the document and choose how it should print." />
      <div className="grid gap-4 sm:grid-cols-2"><Labeled label="User name"><input name="user" maxLength={80} pattern=".*\S.*" required className={field} placeholder="e.g. Alex Morgan" /></Labeled><Labeled label="Document name"><input name="name" maxLength={160} pattern=".*\S.*" required className={field} placeholder="e.g. Research Notes.pdf" value={name} onChange={e => setName(e.target.value)} /></Labeled></div>
      <label onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); receiveFile(e.dataTransfer.files[0]) }} className="relative grid min-h-32 cursor-pointer justify-items-center gap-1 rounded-xl border border-dashed border-[#ad94ee] bg-[#f8f5ff] p-4 text-center text-sm focus-within:ring-2 focus-within:ring-brand">
        <UploadCloud className="text-brand" size={26} /><strong className="max-w-full break-all">{file?.name || 'Click to upload or drag and drop'}</strong><span className="text-muted">{mock ? 'Optional demo attachment · only the file name is saved' : 'Optional document attachment'}</span><input type="file" className="sr-only" onChange={e => { receiveFile(e.target.files?.[0]); e.target.value = '' }} />
      </label>
      {file && <Button variant="secondary" onClick={() => setFile(undefined)} className="justify-self-start"><X size={16} /> Remove attachment</Button>}
      <div className="grid gap-4 sm:grid-cols-2"><Labeled label="Number of pages"><input name="pages" className={field} type="number" defaultValue={1} min={1} max={500} required /></Labeled><Labeled label="Number of copies"><input name="copies" className={field} type="number" defaultValue={1} min={1} max={25} required /></Labeled>
        {options.map(([label, key, choices, initial]) => <Labeled key={key} label={label}><select name={key} className={field} defaultValue={initial}>{choices.map(choice => <option key={choice}>{choice}</option>)}</select></Labeled>)}</div>
      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4"><Button variant="secondary" onClick={() => go('queue')}>View queue</Button><Button type="submit" disabled={busy}><Plus size={17} /> {busy ? 'Submitting…' : 'Submit Job'}</Button></div>
    </fieldset></form>
    <aside className={`${card} p-5`}><PanelTitle title="How scheduling works" subtitle="Each job gets a unique PrintFlow ID." /><div className="mt-4 grid gap-3">{[...priorities].reverse().map((p, i) => <div key={p} className="flex items-start gap-2.5"><Badge tone={priorityStyle[p]}>{p}</Badge><p className="pt-0.5 text-sm text-muted">{['Runs next, ahead of other priorities.', 'Runs before normal and low jobs.', 'First come, first served within this tier.', 'Runs once higher-priority work is clear.'][i]}</p></div>)}</div></aside>
  </div>
}
