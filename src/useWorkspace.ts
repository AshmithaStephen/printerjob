import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from './api'
import { readWorkspace } from './api/contract'
import type { Workspace } from './models'

const message = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Please try again.'

export function useWorkspace() {
  const [data, setData] = useState<Workspace | null>(null)
  const [readError, setReadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const writing = useRef(false)
  const reading = useRef<AbortController | null>(null)

  const refresh = useCallback(async (foreground = false) => {
    if (foreground) reading.current?.abort()
    else if (reading.current) return
    const controller = new AbortController()
    reading.current = controller
    if (foreground) setLoading(true)
    try {
      const snapshot = await readWorkspace(api, controller.signal)
      if (!controller.signal.aborted) { setData(snapshot); setReadError('') }
    } catch (error) {
      if (!controller.signal.aborted) setReadError(message(error))
    } finally {
      if (reading.current === controller) {
        reading.current = null
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    void refresh(true)
    const timer = window.setInterval(() => { if (!writing.current) void refresh() }, api.mode === 'mock' ? 1000 : 5000)
    return () => { window.clearInterval(timer); reading.current?.abort(); reading.current = null }
  }, [refresh])

  async function run<T>(operation: () => Promise<T>, success: (result: T) => void) {
    if (writing.current) return
    writing.current = true
    reading.current?.abort()
    setBusy(true)
    setActionError('')
    try {
      const result = await operation()
      success(result)
    } catch (error) {
      setActionError(message(error))
    } finally {
      await refresh(true)
      writing.current = false
      setBusy(false)
    }
  }
  return { data, readError, actionError, loading, busy, refresh, run, clearActionError: () => setActionError('') }
}
