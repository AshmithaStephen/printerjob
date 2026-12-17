import { CircularQueue, finish, historyIds, load, plan, printers, seed, startNext } from '../scheduler'
import { total, validateJob } from '../models'
import type { Job } from '../models'
import type { PrintFlowApi } from './contract'

export function createMockApi(): PrintFlowApi {
  let state = load()
  let tickAt = Date.now()
  const save = (next: typeof state) => {
    state = next
    try { localStorage.setItem('printflow-v1', JSON.stringify(state)) } catch { /* browser storage is optional */ }
  }
  const rate = (printerId: string | undefined) => (printers.find(p => p.id === printerId)?.speed ?? 24) * state.speed / 60
  const remaining = (job: Job) => (total(job) - job.printed) / rate(job.printer)
  const advance = () => {
    const now = Date.now()
    if (now - tickAt < 900) return
    // Advance only on refresh; don't process time when the demo tab was closed or suspended.
    const delta = Math.min(1, (now - tickAt) / 1000)
    tickAt = now
    if (!state.active) {
      if (state.auto) {
        const next = startNext(state, now)
        if (next !== state) save(next)
      }
      return
    }
    if (state.paused) return
    const job = state.jobs[state.active]
    const printed = job.printed + rate(job.printer) * delta
    save(printed >= total(job) ? finish(state, job, 'Completed', now) : { ...state, jobs: { ...state.jobs, [job.id]: { ...job, printed } } })
  }
  const history = () => historyIds(state.history).map(id => state.jobs[id]).filter(Boolean)
  return {
    mode: 'mock',
    async getWorkspaceInfo() {
      advance()
      const job = state.active ? state.jobs[state.active] : null
      return {
        active: job && { job, paused: state.paused, remainingSeconds: state.paused ? null : remaining(job) },
        selectedPrinter: state.printer, printers,
        preferences: { auto: state.auto, speed: state.speed },
        visualization: {
          ring: { front: state.ring.front, rear: state.ring.rear, length: state.ring.length, slots: Array.from(state.ring.slots, id => id ?? null) },
          fifo: plan(state, true),
          completed: history().filter(job => job.status === 'Completed').slice(0, 4).map(job => job.id),
        },
      }
    },
    async getQueue() {
      advance()
      let seconds = state.active ? remaining(state.jobs[state.active]) : 0
      return plan(state).map((job, index) => {
        const entry = { job, position: index + 1, seconds: state.paused ? null : seconds }
        seconds += total(job) / rate(state.printer)
        return entry
      })
    },
    async getHistory() { return history() },
    async submitJob(input) {
      validateJob(input)
      const { attachment, ...options } = input
      const id = `PF-${state.next}`
      const job: Job = { ...options, id, at: Date.now(), status: 'Pending', printed: 0, file: attachment?.name }
      const ring = CircularQueue.restore(state.ring)
      ring.enqueue(id)
      save({ ...state, next: state.next + 1, ring, jobs: { ...state.jobs, [id]: job } })
      return job
    },
    async cancelJob(id) {
      const job = state.jobs[id]
      if (!job || (job.status !== 'Pending' && job.status !== 'Printing')) throw new Error('This job is no longer pending or printing.')
      save(finish(state, job, 'Cancelled', Date.now()))
      return state.jobs[id]
    },
    async updatePriority(id, priority) {
      const job = state.jobs[id]
      if (job?.status !== 'Pending') throw new Error('Only pending jobs can change priority.')
      const updated = { ...job, priority }
      save({ ...state, jobs: { ...state.jobs, [id]: updated } })
      return updated
    },
    async processNextJob() {
      const next = startNext(state, Date.now())
      if (next === state || !next.active) throw new Error('No job can start. Check the active job and printer availability.')
      save(next)
      tickAt = Date.now()
      return state.jobs[next.active]
    },
    async setPaused(id, paused) {
      if (state.active !== id) throw new Error('This job is no longer printing.')
      save({ ...state, paused })
      tickAt = Date.now()
      return state.jobs[id]
    },
    async selectPrinter(id) {
      if (!printers.some(p => p.id === id && p.online)) throw new Error('The selected printer is offline.')
      save({ ...state, printer: id })
    },
    async updatePreferences(part) { save({ ...state, ...part }) },
    async resetDemo() { save(seed()); tickAt = Date.now() },
  }
}
