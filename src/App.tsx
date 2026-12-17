import { useEffect, useState } from 'react'
import { ArrowLeft, Bell, CalendarDays, ChevronRight, CircleCheck, Menu, Plus, X } from 'lucide-react'
import { api } from './api'
import { Button, card, IconButton } from './components/ui'
import Sidebar from './components/Sidebar'
import { descriptions, locate, navigation } from './navigation'
import type { Go, Page } from './navigation'
import type { Job, NewJob } from './models'
import { useWorkspace } from './useWorkspace'
import Active from './pages/Active'
import Algorithms from './pages/Algorithms'
import Analytics from './pages/Analytics'
import Dashboard from './pages/Dashboard'
import Management from './pages/Management'
import PrintHistory from './pages/PrintHistory'
import Queue from './pages/Queue'
import Settings from './pages/Settings'
import Submit from './pages/Submit'

export default function App() {
  const { data, readError, actionError, loading, busy, refresh, run, clearActionError } = useWorkspace()
  const [page, setPage] = useState<Page>(locate)
  const [collapsed, setCollapsed] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [notice, setNotice] = useState('')
  const [notifications, setNotifications] = useState<string[]>([])
  const [showNotifications, setShowNotifications] = useState(false)
  useEffect(() => {
    const change = () => { setPage(locate()); setMobile(false); setShowNotifications(false); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 4600)
    return () => window.clearTimeout(timer)
  }, [notice])
  useEffect(() => {
    if (!showNotifications && !mobile) return
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showNotifications) { setShowNotifications(false); document.getElementById('notifications-button')?.focus() }
        if (mobile) { setMobile(false); document.getElementById('mobile-menu')?.focus() }
      }
    }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [showNotifications, mobile])
  const go: Go = target => {
    setPage(target); setMobile(false); setShowNotifications(false); clearActionError()
    if (window.location.hash !== `#${target}`) window.location.hash = target
    window.scrollTo(0, 0)
    requestAnimationFrame(() => document.getElementById('page-title')?.focus({ preventScroll: true }))
  }
  const announce = (message: string) => { setNotice(message); setNotifications(list => [message, ...list].slice(0, 8)) }
  const add = (input: NewJob) => void run(() => api.submitJob(input), job => { go('queue'); announce(`${job.id} submitted and added to the print queue.`) })
  const process = () => void run(api.processNextJob, job => announce(`${job.id} started printing.`))
  const cancel = (job: Job) => void run(() => api.cancelJob(job.id), cancelled => announce(`${cancelled.id} cancelled.`))
  const mock = api.mode === 'mock'
  const label = navigation.find(([id]) => id === page)?.[1] ?? 'Dashboard'
  return <div className="min-h-screen">
    <a href="#main-content" onClick={e => { e.preventDefault(); document.getElementById('page-title')?.focus() }} className="sr-only z-50 rounded bg-white px-3 py-2 text-brand focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
    <aside className={`fixed inset-y-0 left-0 z-30 hidden flex-col bg-sidebar transition-[width] lg:flex ${collapsed ? 'w-[78px]' : 'w-[244px]'}`}>
      <Sidebar {...{ page, go, collapsed }} toggle={() => setCollapsed(!collapsed)} close={() => setMobile(false)} />
    </aside>
    <dialog ref={node => { if (node && mobile && !node.open) node.showModal(); else if (node && !mobile && node.open) node.close() }} onCancel={e => { e.preventDefault(); setMobile(false) }} aria-label="PrintFlow navigation" className="fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-[min(280px,85vw)] max-w-none bg-sidebar backdrop:bg-[#15132780] lg:hidden">
      <div className="flex h-full flex-col"><Sidebar page={page} go={go} collapsed={false} toggle={() => setMobile(false)} close={() => setMobile(false)} /></div>
    </dialog>
    <div className={`min-w-0 transition-[margin] ${collapsed ? 'lg:ml-[78px]' : 'lg:ml-[244px]'}`}>
      <header className="relative z-20 flex h-[65px] items-center justify-between gap-2 border-b border-line bg-white px-4 sm:px-7">
        <div className="flex min-w-0 items-center gap-2.5 text-sm">
          <span id="mobile-menu"><IconButton icon={Menu} label="Open navigation" action={() => setMobile(true)} className="text-muted hover:bg-[#f4efff] lg:hidden" expanded={mobile} /></span>
          <span className="hidden font-semibold text-muted sm:inline">Workspace</span><ChevronRight size={14} className="hidden shrink-0 text-muted sm:block" /><span className="truncate font-bold">{label}</span>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="hidden items-center gap-2 rounded-full border border-[#d9eee4] bg-[#f0faf5] px-2.5 py-1 text-xs font-bold text-[#136847] sm:flex"><span className="size-1.5 rounded-full bg-[#16875d]" />{mock ? 'Demo workspace' : data && !readError ? 'API connected' : 'API workspace'}</div>
          <button id="notifications-button" type="button" aria-label="Notifications" aria-expanded={showNotifications} onClick={() => setShowNotifications(!showNotifications)} className="relative grid size-11 place-items-center rounded-lg text-muted hover:bg-[#f4efff]"><Bell size={19} />{notifications.length > 0 && <span className="absolute top-2.5 right-2.5 size-2 rounded-full border border-white bg-brand" />}</button>
          <button aria-label="Alex Morgan, workspace settings" onClick={() => go('settings')} className="grid size-11 place-items-center rounded-full hover:bg-[#f4efff]"><span className="grid size-8 place-items-center rounded-full bg-[#eee6ff] text-xs font-extrabold text-brand">AM</span></button>
          {showNotifications && <section aria-label="Workspace notifications" className={`${card} absolute top-[57px] right-4 w-[min(320px,calc(100vw-32px))] p-4 shadow-lg`}><h2 className="font-display font-extrabold">Notifications</h2>{notifications.length ? <ul className="mt-2 divide-y divide-line">{notifications.map((n, i) => <li key={`${n}-${i}`} className="py-2 text-sm text-muted">{n}</li>)}</ul> : <p className="mt-2 text-sm text-muted">No new workspace updates.</p>}</section>}
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-[1660px] space-y-4 px-4 pt-5 pb-10 sm:px-7 sm:pt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div><h1 tabIndex={-1} id="page-title" className="font-display text-[29px] leading-tight font-extrabold tracking-[-.055em] sm:text-[32px]">{label}</h1><p className="mt-1 text-sm text-muted">{descriptions[page]}</p></div>
          <div className="flex flex-wrap items-center gap-2">
            {page === 'dashboard' && <span className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-bold text-muted"><CalendarDays size={16} />{new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
            {(['dashboard', 'queue', 'active'] as Page[]).includes(page) && <Button onClick={() => go('submit')}><Plus size={17} /> New print job</Button>}
            {page === 'submit' && <Button variant="secondary" onClick={() => go('dashboard')}><ArrowLeft size={16} /> Back to dashboard</Button>}
          </div>
        </div>
        {busy && <p className="sr-only" role="status">Updating PrintFlow…</p>}
        {!data && loading && <p role="status" className={`${card} p-5 text-sm font-bold text-muted`}>Loading PrintFlow workspace…</p>}
        {readError && <section className={`${card} flex flex-wrap items-center gap-3 p-4`}><p role="alert" className="flex-1 text-sm font-bold text-[#a43052]">{data ? 'Showing the last available data. ' : ''}{readError}</p><Button variant="secondary" disabled={busy || loading} onClick={() => void refresh(true)}>{loading ? 'Loading…' : 'Retry loading'}</Button></section>}
        {actionError && <section className={`${card} flex items-center gap-3 p-3 pl-4`}><p role="alert" className="flex-1 text-sm font-bold text-[#a43052]">{actionError}</p><IconButton icon={X} label="Dismiss error" action={clearActionError} /></section>}
        {page === 'submit' && <Submit {...{ add, go, busy, mock }} />}
        {data && <>
          {page === 'dashboard' && <Dashboard state={data} jobs={data.jobs} go={go} />}
          {page === 'queue' && <Queue state={data} {...{ busy, process, go }} onCancel={cancel} onPriority={(id, priority) => void run(() => api.updatePriority(id, priority), job => announce(`${job.id} priority changed to ${job.priority}.`))} />}
          {page === 'active' && <Active state={data} {...{ busy, cancel, process, go }} pause={(id, paused) => void run(() => api.setPaused(id, paused), job => announce(`${job.id} ${paused ? 'paused' : 'resumed'}.`))} />}
          {page === 'history' && <PrintHistory jobs={data.history} />}
          {page === 'printers' && <Management state={data} busy={busy} choose={id => void run(() => api.selectPrinter(id), () => announce(`${data.printers.find(p => p.id === id)?.name ?? id} selected for the next job.`))} />}
          {page === 'analytics' && <Analytics jobs={data.jobs} />}
          {page === 'algorithms' && <Algorithms state={data} {...{ busy, process, go }} />}
          {page === 'settings' && <Settings preferences={data.preferences} {...{ mock, busy }} update={part => void run(() => api.updatePreferences(part), () => announce('Preferences saved.'))} reset={() => void run(api.resetDemo, () => { setNotifications([]); announce('Demo workspace reset.') })} />}
        </>}
      </main>
    </div>
    <div role="status" aria-live="polite" className="fixed right-4 bottom-4 z-40 max-w-[calc(100vw-32px)]">{notice && <div className="flex animate-arrive items-center gap-2 rounded-xl border border-[#c9e7da] bg-white p-2 pl-3 text-sm font-bold shadow-lg"><CircleCheck size={19} className="shrink-0 text-[#136847]" />{notice}<IconButton label="Dismiss notification" icon={X} action={() => setNotice('')} className="text-muted hover:bg-[#f4efff]" /></div>}</div>
  </div>
}
