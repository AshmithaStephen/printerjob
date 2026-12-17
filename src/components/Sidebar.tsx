import { ChevronDown, ChevronLeft, ChevronRight, Printer, X } from 'lucide-react'
import { navigation } from '../navigation'
import type { Page, Go } from '../navigation'
import { IconButton } from './ui'

export default function Sidebar({ page, go, collapsed, toggle, close }: { page: Page; go: Go; collapsed: boolean; toggle: () => void; close: () => void }) {
  const render = ([id, label, Icon]: typeof navigation[number]) => <a key={id} href={`#${id}`} onClick={e => { e.preventDefault(); go(id); close() }} aria-current={page === id ? 'page' : undefined} title={collapsed ? label : undefined}
    className={`relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors ${collapsed ? 'justify-center' : ''} ${page === id ? 'bg-[#6c42dc] text-white shadow-[0_4px_12px_#0a071a45]' : 'text-[#c5c1d7] hover:bg-[#282340] hover:text-white'}`}>
    <Icon size={18} strokeWidth={1.85} className="shrink-0" /><span className={collapsed ? 'sr-only' : ''}>{label}</span>
  </a>
  return <>
    <div className={`flex h-[73px] shrink-0 items-center border-b border-white/10 ${collapsed ? 'justify-center px-2' : 'gap-3 px-5'}`}>
      <a href="#dashboard" onClick={e => { e.preventDefault(); go('dashboard'); close() }} className="flex min-h-11 min-w-11 items-center justify-center gap-3 rounded-lg" aria-label="PrintFlow dashboard">
        <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#754ae6] text-white"><Printer size={20} /></span>
        {!collapsed && <span className="font-display text-[23px] font-extrabold tracking-[-.06em] text-white">Print<span className="text-[#c2a8ff]">Flow</span></span>}
      </a>
      {!collapsed && <IconButton label="Collapse sidebar" icon={ChevronLeft} action={toggle} className="ml-auto text-[#c5c1d7] hover:bg-[#282340] max-lg:hidden" />}
      <IconButton label="Close navigation" icon={X} action={close} className="ml-auto text-white lg:hidden" />
    </div>
    <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3.5 pt-6">
      {!collapsed && <p className="mb-2 px-3 text-xs font-extrabold tracking-[.13em] text-[#a9a4bf]">WORKSPACE</p>}
      {collapsed && <IconButton label="Expand sidebar" icon={ChevronRight} action={toggle} className="mx-auto mb-2 text-[#c5c1d7] hover:bg-[#282340]" />}
      <div className="space-y-1">{navigation.slice(0, 8).map(render)}</div>
      <div className="mt-5 border-t border-white/10 pt-4">
        {!collapsed && <p className="mb-2 px-3 text-xs font-extrabold tracking-[.13em] text-[#a9a4bf]">LEARNING LAB</p>}
        {render(navigation[8])}
      </div>
    </nav>
    <div className="border-t border-white/10 p-3.5">
      <button aria-label="Workspace profile and settings" onClick={() => { go('settings'); close() }} className={`flex min-h-11 w-full items-center gap-3 rounded-lg p-1.5 text-left hover:bg-[#282340] ${collapsed ? 'justify-center' : ''}`}>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e5d8ff] text-xs font-extrabold text-[#5326a3]">AM</span>
        {!collapsed && <><span className="min-w-0 flex-1"><span className="block text-sm font-bold text-white">Alex Morgan</span><span className="block text-sm text-[#bcb7d2]">Workspace admin</span></span><ChevronDown size={15} className="text-[#bcb7d2]" /></>}
      </button>
    </div>
  </>
}
