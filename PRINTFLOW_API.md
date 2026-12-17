# PrintFlow frontend integration

PrintFlow starts in mock mode. The mock adapter implements the same async contract as
the HTTP adapter, uses the existing browser storage key, and owns all demo scheduling
and print progress. React pages render snapshots and send commands; they never select
the job to dispatch.

Set the public build variable `VITE_PRINTFLOW_API_URL` (for example, `/api/v1` through
a same-origin proxy, or the address of a FastAPI deployment with CORS configured).
Restart Vite or rebuild after changing it. A configured API failure is shown to the user;
the app does not silently route writes to the browser mock.

## Proposed FastAPI contract

The paths below are relative to the API base URL. `src/models.ts` defines the JSON
shapes and `src/api/http.ts` is the integration boundary for adapting a different
OpenAPI schema. Timestamps are Unix **milliseconds**; duration fields are in seconds.
Use the exact status and priority strings in `src/models.ts`.

| Method and path | Request / response |
| --- | --- |
| `GET /workspace` | `WorkspaceInfo`: active job/progress, printers, selected printer, and nullable demo-only preferences and visualization |
| `GET /queue` | `QueueEntry[]` in dispatch order, with 1-based position and nullable wait estimate |
| `GET /history` | `Job[]` for completed and cancelled jobs |
| `POST /jobs` | Multipart form with `JobOptions` fields and optional `attachment` file; returns the created `Job` with server-generated ID |
| `POST /jobs/{id}/cancel` | Returns the cancelled `Job` |
| `PATCH /jobs/{id}/priority` | JSON `{ "priority": "Urgent" }`; returns the updated `Job` |
| `POST /queue/process` | No job ID in the request; the backend dispatches the next eligible job and returns it |
| `PATCH /jobs/{id}/pause` | JSON `{ "paused": true }`; returns the updated `Job` |
| `PATCH /workspace/printer` | JSON `{ "id": "PR-001" }`; returns `204` |
| `PATCH /workspace/preferences` | Demo-only when exposed; partial `SimulationPreferences`, returns `204` |

Return a non-2xx status (for example `409` when a job is no longer pending) with
FastAPI's `{ "detail": "…" }` for user-facing errors. Validate uploads, permissions,
and state transitions on the backend. The UI polls for updates and refreshes after a
mutation. Queue and history endpoints currently return full lists; if the backend
adds pagination, adapt those calls and add a server-side analytics summary before
limiting the data used by the dashboard. The Postgres schema, C engine integration,
authenticated APIs, and printer hardware dispatch are not implemented here.
