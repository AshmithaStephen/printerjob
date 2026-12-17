import { CircleCheck, CircleX, Clock3, FileText, Printer } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Priority, Status } from '../models'

export const number = (value: number) => value.toLocaleString()
export const date = (value: number) => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
export const time = (value: number) => new Date(value).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
export const wait = (seconds: number | null) => seconds === null ? '—' : seconds <= 0 ? 'Up next' : seconds < 60 ? `~${Math.ceil(seconds)} sec` : `~${Math.ceil(seconds / 60)} min`
export const duration = (seconds: number) => {
  const rounded = Math.ceil(seconds)
  return rounded < 60 ? `${rounded} sec` : `${Math.floor(rounded / 60)}m ${rounded % 60}s`
}
export const card = 'rounded-2xl border border-line bg-white shadow-[0_2px_5px_#22134105]'
export const field = 'min-h-11 w-full rounded-lg border border-[#dedbe9] bg-white px-3 text-sm text-ink outline-brand placeholder:text-muted'
export const tones: Record<Status, { fill: string; badge: string; icon: LucideIcon }> = {
  Completed: { fill: '#7447e6', badge: 'bg-[#e8f8f0] text-[#136847]', icon: CircleCheck },
  Pending: { fill: '#ab90f5', badge: 'bg-[#fff3dc] text-[#80520e]', icon: Clock3 },
  Printing: { fill: '#42bba0', badge: 'bg-[#e9f1ff] text-[#244ba5]', icon: Printer },
  Cancelled: { fill: '#f094a4', badge: 'bg-[#fcecf0] text-[#a43052]', icon: CircleX },
}
export const priorityStyle: Record<Priority, string> = { Urgent: 'bg-[#fcecf0] text-[#a43052]', High: 'bg-[#fff3dc] text-[#80520e]', Normal: 'bg-[#eee8fe] text-[#5830b9]', Low: 'bg-[#eeedf4] text-[#50495f]' }
export const statusList: Status[] = ['Completed', 'Pending', 'Printing', 'Cancelled']
export const th = 'px-4 py-3 text-left text-sm font-bold whitespace-nowrap text-muted'
export const td = 'px-4 py-3 text-sm whitespace-nowrap'

export function Button({ children, onClick, variant = 'primary', disabled = false, type = 'button', className = '', pressed }: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'white' | 'danger'; disabled?: boolean; type?: 'button' | 'submit'; className?: string; pressed?: boolean
}) {
  return <button type={type} onClick={onClick} disabled={disabled} aria-pressed={pressed}
    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-bold whitespace-nowrap transition-colors disabled:opacity-50 ${{
      primary: 'bg-brand text-white shadow-[0_3px_6px_#6337d426] hover:bg-[#5028b8]', secondary: 'border border-line bg-white text-ink hover:bg-[#f4efff]',
      white: 'bg-white text-[#5028b8] hover:bg-[#eee5ff]', danger: 'border border-[#f1ced9] bg-white text-[#a43052] hover:bg-[#fcecf0]',
    }[variant]} ${className}`}>{children}</button>
}
export function IconButton({ icon: Icon, label, action, className = '', expanded, disabled }: { icon: LucideIcon; label: string; action: () => void; className?: string; expanded?: boolean; disabled?: boolean }) {
  return <button type="button" disabled={disabled} onClick={action} aria-label={label} aria-expanded={expanded} title={label} className={`grid size-11 shrink-0 place-items-center rounded-lg transition-colors disabled:opacity-50 ${className}`}><Icon size={19} strokeWidth={1.85} /></button>
}
export function Badge({ children, tone }: { children: ReactNode; tone: string }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${tone}`}><span className="size-1.5 rounded-full bg-current" />{children}</span>
}
export function PanelTitle({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="font-display text-[17px] font-extrabold tracking-tight">{title}</h2><p className="mt-1 text-sm text-muted">{subtitle}</p></div>{action}</div>
}
export function Empty({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  return <div className="grid justify-items-center gap-3 px-5 py-12 text-center"><div className="grid size-12 place-items-center rounded-xl bg-[#eee8fe] text-brand"><FileText size={22} /></div><h3 className="font-display font-extrabold">{title}</h3><p className="text-sm text-muted">{detail}</p>{action}</div>
}
export function Labeled({ label, children }: { label: string; children: ReactNode }) { return <label className="grid content-start gap-1.5 text-sm font-bold">{label}{children}</label> }
