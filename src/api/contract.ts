import type { Job, NewJob, Priority, QueueEntry, SimulationPreferences, Workspace, WorkspaceInfo } from '../models'

export interface PrintFlowApi {
  readonly mode: 'mock' | 'http'
  getWorkspaceInfo(signal?: AbortSignal): Promise<WorkspaceInfo>
  getQueue(signal?: AbortSignal): Promise<QueueEntry[]>
  getHistory(signal?: AbortSignal): Promise<Job[]>
  submitJob(job: NewJob): Promise<Job>
  cancelJob(id: string): Promise<Job>
  updatePriority(id: string, priority: Priority): Promise<Job>
  processNextJob(): Promise<Job>
  setPaused(id: string, paused: boolean): Promise<Job>
  selectPrinter(id: string): Promise<void>
  updatePreferences(preferences: Partial<SimulationPreferences>): Promise<void>
  resetDemo(): Promise<void>
}

export async function readWorkspace(api: PrintFlowApi, signal?: AbortSignal): Promise<Workspace> {
  const [info, queue, history] = await Promise.all([api.getWorkspaceInfo(signal), api.getQueue(signal), api.getHistory(signal)])
  const jobs = queue.map(entry => entry.job)
  if (info.active) jobs.push(info.active.job)
  // Concurrent HTTP reads can briefly put a transitioning job in multiple responses.
  return { ...info, queue, history, jobs: [...new Map([...jobs, ...history].map(job => [job.id, job])).values()] }
}
