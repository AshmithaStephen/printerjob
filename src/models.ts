export const priorities = ['Low', 'Normal', 'High', 'Urgent'] as const
export const paperSizes = ['A4', 'A3', 'Letter'] as const
export const printModes = ['Black & White', 'Colour'] as const
export const orientations = ['Portrait', 'Landscape'] as const
export type Priority = typeof priorities[number]
export type Status = 'Pending' | 'Printing' | 'Completed' | 'Cancelled'

export interface JobOptions {
  user: string
  name: string
  pages: number
  copies: number
  size: typeof paperSizes[number]
  mode: typeof printModes[number]
  orientation: typeof orientations[number]
  priority: Priority
}
export interface NewJob extends JobOptions { attachment?: File }
export interface Job extends JobOptions {
  id: string
  at: number
  status: Status
  printed: number
  start?: number
  end?: number
  printer?: string
  file?: string
}
export interface PrinterDevice {
  id: string; name: string; location: string; online: boolean; toner: number; paper: number
}
export interface QueueEntry { job: Job; position: number; seconds: number | null }
export interface ActivePrint { job: Job; paused: boolean; remainingSeconds: number | null }
export interface SimulationPreferences { auto: boolean; speed: number }
export interface AlgorithmSnapshot {
  ring: { slots: (string | null)[]; front: number; rear: number; length: number }
  fifo: Job[]
  completed: string[]
}
export interface WorkspaceInfo {
  active: ActivePrint | null
  printers: PrinterDevice[]
  selectedPrinter: string | null
  preferences: SimulationPreferences | null
  visualization: AlgorithmSnapshot | null
}
export interface Workspace extends WorkspaceInfo { queue: QueueEntry[]; history: Job[]; jobs: Job[] }

export const total = (job: JobOptions) => job.pages * job.copies
export function daysBack(n: number, now = Date.now()) {
  const date = new Date(now)
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - n)
  return date.getTime()
}
export function validateJob(job: NewJob) {
  if (!job.user.trim() || job.user.length > 80 || !job.name.trim() || job.name.length > 160) throw new Error('Enter a valid user name and document name.')
  if (!Number.isInteger(job.pages) || job.pages < 1 || job.pages > 500 || !Number.isInteger(job.copies) || job.copies < 1 || job.copies > 25) throw new Error('Enter 1–500 pages and 1–25 copies.')
  if (!paperSizes.includes(job.size) || !printModes.includes(job.mode) || !orientations.includes(job.orientation) || !priorities.includes(job.priority)) throw new Error('Choose valid print settings.')
}
