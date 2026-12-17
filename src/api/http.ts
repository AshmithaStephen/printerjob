import { validateJob } from '../models'
import type { PrintFlowApi } from './contract'

export function createHttpApi(baseUrl: string): PrintFlowApi {
  const base = baseUrl.replace(/\/+$/, '')
  async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    let response: Response
    try {
      response = await fetch(`${base}${path}`, { ...options, headers: { Accept: 'application/json', ...options.headers } })
    } catch (error) {
      if (options.signal?.aborted) throw error
      throw new Error('Could not reach the PrintFlow server. Check your connection and try again.')
    }
    if (!response.ok) {
      const body = await response.json().catch(() => null) as { detail?: unknown } | null
      throw new Error(typeof body?.detail === 'string' ? body.detail : `The server could not complete the request (${response.status}).`)
    }
    if (response.status === 204) return undefined as T
    return response.json() as Promise<T>
  }
  const json = (method: string, body: unknown): RequestInit => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const jobPath = (id: string) => `/jobs/${encodeURIComponent(id)}`
  return {
    mode: 'http',
    getWorkspaceInfo: signal => request('/workspace', { signal }),
    getQueue: signal => request('/queue', { signal }),
    getHistory: signal => request('/history', { signal }),
    async submitJob(input) {
      validateJob(input)
      const { attachment, ...fields } = input
      const body = new FormData()
      Object.entries(fields).forEach(([key, value]) => body.set(key, String(value)))
      if (attachment) body.set('attachment', attachment)
      return request('/jobs', { method: 'POST', body })
    },
    cancelJob: id => request(`${jobPath(id)}/cancel`, { method: 'POST' }),
    updatePriority: (id, priority) => request(`${jobPath(id)}/priority`, json('PATCH', { priority })),
    processNextJob: () => request('/queue/process', { method: 'POST' }),
    setPaused: (id, paused) => request(`${jobPath(id)}/pause`, json('PATCH', { paused })),
    selectPrinter: id => request('/workspace/printer', json('PATCH', { id })),
    updatePreferences: preferences => request('/workspace/preferences', json('PATCH', preferences)),
    async resetDemo() { throw new Error('Reset is only available in the local demo.') },
  }
}
