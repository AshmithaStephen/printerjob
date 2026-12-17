import { ChartNoAxesCombined, FilePlus2, GitBranch, History, LayoutDashboard, ListOrdered, Printer, Settings2, SlidersHorizontal } from 'lucide-react'

export const navigation = [
  ['dashboard', 'Dashboard', LayoutDashboard], ['submit', 'Submit Print Job', FilePlus2], ['queue', 'Print Queue', ListOrdered],
  ['active', 'Active Printing', Printer], ['history', 'Print History', History], ['printers', 'Printer Management', Settings2],
  ['analytics', 'Analytics', ChartNoAxesCombined], ['settings', 'Settings', SlidersHorizontal],
  ['algorithms', 'DSA Algorithm Visualization', GitBranch],
] as const
export type Page = typeof navigation[number][0]
export type Go = (page: Page) => void
export const locate = (): Page => navigation.find(([id]) => id === window.location.hash.slice(1))?.[0] ?? 'dashboard'

export const descriptions: Record<Page, string> = {
  dashboard: 'Monitor print jobs, manage your queue, and keep printers running smoothly.',
  submit: 'Create a new print job and add it to the scheduling queue.',
  queue: 'Manage pending jobs and see what the scheduler will print next.',
  active: 'Monitor the current job and control the print simulation.',
  history: 'Review completed and cancelled jobs across your workspace.',
  printers: 'Check printer availability and select a device for the next job.',
  analytics: 'Explore print volume, wait times, and workspace activity.',
  settings: 'Customize your PrintFlow simulation and manage local data.',
  algorithms: 'Explore the queues, heap, and linked list powering PrintFlow.',
}
