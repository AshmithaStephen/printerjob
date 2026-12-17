import { daysBack, priorities, total } from './models'
import type { Job, Priority, Status } from './models'

export class CircularQueue<T> {
  slots: (T | undefined)[]
  front = 0
  length = 0
  constructor(capacity = 8) { this.slots = Array(Math.max(1, capacity)) }
  get rear() { return (this.front + this.length) % this.slots.length }
  enqueue(value: T) {
    if (this.length === this.slots.length) {
      this.slots = [...this.values(), ...Array(this.slots.length)]
      this.front = 0
    }
    this.slots[this.rear] = value
    this.length += 1
  }
  dequeue() {
    if (!this.length) return undefined
    const value = this.slots[this.front]
    this.slots[this.front] = undefined
    this.front = (this.front + 1) % this.slots.length
    this.length -= 1
    return value
  }
  remove(value: T) {
    const count = this.length
    for (let i = 0; i < count; i++) {
      const item = this.dequeue()!
      if (item !== value) this.enqueue(item)
    }
  }
  values() { return Array.from({ length: this.length }, (_, i) => this.slots[(this.front + i) % this.slots.length]!) }
  static restore<T>(state: { slots: (T | undefined | null)[]; front: number; length: number }) {
    const ring = new CircularQueue<T>()
    ring.slots = state.slots.map(item => item ?? undefined)
    ring.front = state.front
    ring.length = state.length
    return ring
  }
}

class PriorityQueue {
  heap: Job[] = []
  precedes(a: Job, b: Job) {
    const difference = priorities.indexOf(a.priority) - priorities.indexOf(b.priority)
    return difference > 0 || (difference === 0 && (a.at < b.at || (a.at === b.at && a.id.localeCompare(b.id, undefined, { numeric: true }) < 0)))
  }
  push(job: Job) {
    this.heap.push(job)
    let i = this.heap.length - 1
    while (i > 0) {
      const p = Math.floor((i - 1) / 2)
      if (!this.precedes(this.heap[i], this.heap[p])) break
      ;[this.heap[i], this.heap[p]] = [this.heap[p], this.heap[i]]
      i = p
    }
  }
  pop() {
    const first = this.heap[0]
    const last = this.heap.pop()
    if (this.heap.length && last) {
      this.heap[0] = last
      let i = 0
      while (true) {
        const left = i * 2 + 1
        const right = left + 1
        let best = i
        if (left < this.heap.length && this.precedes(this.heap[left], this.heap[best])) best = left
        if (right < this.heap.length && this.precedes(this.heap[right], this.heap[best])) best = right
        if (best === i) break
        ;[this.heap[i], this.heap[best]] = [this.heap[best], this.heap[i]]
        i = best
      }
    }
    return first
  }
}

export type HistoryNode = { id: string; next: HistoryNode | null }
export function historyIds(head: HistoryNode | null) {
  const ids: string[] = []
  for (let node = head; node; node = node.next) ids.push(node.id)
  return ids
}

export const printers = [
  { id: 'PR-001', name: 'HP LaserJet Pro', location: 'Main Office', online: true, toner: 76, paper: 82, speed: 24 },
  { id: 'PR-002', name: 'Canon imageRUNNER', location: 'Design Studio', online: true, toner: 58, paper: 64, speed: 32 },
  { id: 'PR-003', name: 'Epson EcoTank L3250', location: 'Library', online: false, toner: 19, paper: 31, speed: 15 },
]
export type State = { jobs: Record<string, Job>; ring: CircularQueue<string>; history: HistoryNode | null; active: string | null; next: number; printer: string; paused: boolean; auto: boolean; speed: number }
export function plan(state: State, fifo = false) {
  const arrivals = state.ring.values().map(id => state.jobs[id]).filter(Boolean)
  if (fifo) return arrivals
  const priority = new PriorityQueue()
  arrivals.forEach(job => priority.push(job))
  const result: Job[] = []
  while (priority.heap.length) result.push(priority.pop())
  return result
}
export function removePending(state: State, job: Job) {
  const ring = CircularQueue.restore(state.ring)
  if (ring.values()[0] === job.id) ring.dequeue()
  else ring.remove(job.id)
  return ring
}
export function finish(state: State, job: Job, status: 'Completed' | 'Cancelled', at: number): State {
  return { ...state, ring: job.status === 'Pending' ? removePending(state, job) : state.ring,
    active: state.active === job.id ? null : state.active, paused: state.active === job.id ? false : state.paused,
    jobs: { ...state.jobs, [job.id]: { ...job, status, end: at, printed: status === 'Completed' ? total(job) : job.printed } },
    history: { id: job.id, next: state.history } }
}
export function startNext(state: State, at: number): State {
  if (state.active || !printers.find(p => p.id === state.printer)?.online) return state
  const job = plan(state)[0]
  if (!job) return state
  return { ...state, ring: removePending(state, job), active: job.id, paused: false,
    jobs: { ...state.jobs, [job.id]: { ...job, status: 'Printing', start: at, printer: state.printer } } }
}
const people = ['Olivia Martin', 'Liam Chen', 'Sophia Patel', 'Noah Williams', 'Emma Davis', 'James Rivera', 'Amelia Reed', 'Mia Thompson']
const docs = ['Quarterly Report.pdf', 'Design Brief.pdf', 'Meeting Notes.docx', 'Campus Event Posters.pdf', 'Lecture Slides.pdf', 'Budget Summary.xlsx', 'Research Proposal.pdf', 'Brand Guidelines.pdf']
export function seed(): State {
  const now = Date.now()
  const state: State = { jobs: {}, ring: new CircularQueue(12), history: null, active: null, next: 1280, printer: 'PR-001', paused: false, auto: false, speed: 4 }
  const make = (id: number, name: string, user: string, at: number, pages: number, priority: Priority, status: Status): Job => ({
    id: `PF-${id}`, name, user, at, pages, priority, status, copies: 1, size: 'A4', mode: 'Black & White', orientation: 'Portrait', printed: status === 'Completed' ? pages : 0,
  })
  const volume = [11, 19, 15, 27, 21, 34, 28]
  let id = 1000
  for (let day = 27; day >= 0; day--) {
    const count = day < 7 ? volume[6 - day] : 4 + (day * 5) % 6
    for (let i = 0; i < count; i++, id++) {
      const midnight = daysBack(day, now)
      const window = day === 0 ? Math.max(1, now - midnight - 12_000) : 18 * 3_600_000
      const end = midnight + Math.floor((i + 1) / (count + 1) * window)
      const status = id % 13 === 0 ? 'Cancelled' : 'Completed'
      const job = make(id, docs[id % docs.length], people[(id + Math.floor(id / 9)) % people.length], end - (9 + id % 160) * 1000, 4 + (id * 11) % 32, priorities[(id * 7 + Math.floor(id / 7)) % 4], status)
      job.end = end
      if (status === 'Completed') job.start = end - (2 + id % 7) * 1000
      state.jobs[job.id] = job
      state.history = { id: job.id, next: state.history }
    }
  }
  const queued: [string, string, number, Priority][] = [
    ['Lecture Handouts.pdf', 'James Rivera', 32, 'Normal'], ['Research Proposal.pdf', 'Amelia Reed', 18, 'Low'],
    ['Inventory Report.xlsx', 'Liam Chen', 12, 'Normal'], ['Marketing Assets.pdf', 'Mia Thompson', 24, 'High'],
    ['Course Syllabus.pdf', 'James Rivera', 8, 'Normal'], ['Annual Review.pdf', 'Emma Davis', 32, 'Normal'],
    ['Event Posters.pdf', 'Noah Williams', 18, 'High'], ['Project Proposal.docx', 'Sophia Patel', 12, 'Urgent'],
  ]
  queued.forEach(([name, user, pages, priority], i) => {
    const job = make(1270 + i, name, user, now - (10 - i) * 60_000, pages, priority, 'Pending')
    state.jobs[job.id] = job
    state.ring.enqueue(job.id)
  })
  const active = make(1278, 'Quarterly Report.pdf', 'Olivia Martin', now - 90_000, 96, 'Normal', 'Printing')
  active.start = now - 3000
  active.printed = 34
  active.printer = 'PR-001'
  state.jobs[active.id] = active
  state.active = active.id
  return state
}
export function load(): State {
  try {
    const raw = localStorage.getItem('printflow-v1')
    if (raw) {
      const data = JSON.parse(raw) as State
      if (data.jobs && data.ring && Number.isFinite(data.next)) return { ...data, ring: CircularQueue.restore(data.ring) }
    }
  } catch { /* unavailable browser storage */ }
  return seed()
}
