import { createHttpApi } from './http'
import { createMockApi } from './mock'

const baseUrl = import.meta.env.VITE_PRINTFLOW_API_URL?.trim()
export const api = baseUrl ? createHttpApi(baseUrl) : createMockApi()
