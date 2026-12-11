# Decision log — Weather Dashboard (Task 1)

## 2026-12-10 — Architecture decisions: state, fetching, persistence, Error Boundary

- **Did:** Agreed the initial architecture before writing code: `WeatherDashboard` container; `SearchForm` with local query state; `UnitSelector`; `CurrentWeather`; `SavedCities` / `SavedCityCard`; `useWeather` for the current search; `useSavedLocations` for the saved collection; `useLocalStorage` for persistence; `weatherApi.ts` for HTTP; `ErrorBoundary` wrapping the dashboard.
- **Options considered:** `useState` vs `useReducer` for the saved collection (criteria: consistency of add/remove/refetch, per-item `idle → loading → success/error`, testability of update logic in isolation; reading: `docs/hooks.md` → Basic/Advanced Hooks). Persisted fields: full `SavedLocation` vs identity only (criteria: what must survive a reload, meaning of transient status). Refresh after reload: manual only vs auto-refresh all on mount vs TTL by `fetchedAt`. Effect placement: container vs per-location card. Error Boundary: placement, fallback and recovery, logging vs surfacing, test trigger. Temperature storage: Celsius vs units-at-fetch.
- **Decision & justification:**
  - `useReducer` for the collection — "centralized collection management and the ability to test state transitions separately."
  - Persist only identity fields (`id`, `name`, `latitude`, `longitude`, `units`) and refetch weather after reload — "temporary data must not survive a reload; weather is fetched again."
  - Auto-refresh all saved locations on mount — "the user gets fresh weather without refreshing each card manually."
  - `ErrorBoundary` around `WeatherDashboard` — "an error in one component must not crash the whole app."
  - One effect per saved location, inside its card — "independent requests, statuses and cleanup on removal or unmount."
  - Store temperatures in Celsius and convert only for display — "data has an unambiguous meaning."
  - Search runs through `useEffect` keyed on the submitted query; `refreshKey` is local card state, `requestId` is a `useRef` checked in the card before dispatch (keeps the reducer pure); `AbortController` cancels in-flight requests; geocoding errors split into "city not found" vs "network/API unavailable"; `AbortError` is never shown as an error.
- **Concepts explained:** fixed `SavedLocation` shape, so per-card values must stay outside the object; effect dependency design and the loop caused by depending on the collection; StrictMode double invocation; abort vs stale-response guarding; hydrating persisted items with `status: 'idle'`; render-time errors vs event-handler errors (only the former reach a boundary); boundaries do not reset themselves, so retry needs an explicit reset plus remount.
- **TODO:** decide how the card tells a first mount from a manual refresh (a fresh result must not be refetched, a manual refresh must always fire); make resubmitting the same query still trigger a fetch; decide whether units belong to the submitted request identity when storage is Celsius-only; apply abort/stale-response handling to the search fetch as well; keep `useLocalStorage` a reusable hook with a clear API; start Feature 2 (layout, controlled search input, units selector).

## 2026-12-10 — Fetch and refresh details finalised

- **Did:** Closed the open questions from the architecture entry: repeated search of the same city, first card run vs manual refresh, unit handling, stale responses, and persistence ownership.
- **Options considered:** Search identity: query only vs query plus an attempt counter (criteria: the same query must still be able to start a new fetch, e.g. after an error). First card run: check "weather exists" vs check `refreshKey === 0` with the initial weather captured once (criteria: a manual refresh must always fetch). Units: part of the HTTP request vs display-only (criteria: unambiguous stored data, no pointless refetches). Stale responses: abort vs request token vs both (criteria: races that finish before aborts, testability). Persistence: a state-owning `useLocalStorage` vs a read/write-only hook while the reducer owns the array (criteria: single source of truth, reusable hook required by the task).
- **Decision & justification:**
  - `SearchRequest { query, units, attemptId }` with `attemptId` incremented on every submit — separates "what to search" from "which attempt", so the same city can be searched again and a retry after an error always fires.
  - The card's first run is identified by `refreshKey === 0`, with the initial weather captured in a `useRef` so the effect never depends on the changing `weather`. The automatic fetch is skipped only when this is the first run and weather already exists; a manual refresh increments `refreshKey` and always fetches.
  - Units are not part of the HTTP request: temperature is always fetched in Celsius and converted for display. The units captured at submit time are the per-location display setting; changing units never refetches.
  - Stale responses are handled by `AbortController` on effect cleanup plus a `requestId` kept in a `useRef`; the same pattern covers the search and the saved-location cards.
  - `useLocalStorage` stays a separate reusable hook (named in the task); it only reads and writes storage. The reducer remains the sole owner of `SavedLocation[]`, and an unknown `id` is a no-op, so no state is duplicated.
- **Concepts explained:** attempt identity vs data in effect dependencies; `useRef` as a stable initial snapshot that does not trigger effects; StrictMode double invocation; abort and request token as two independent layers of protection.
- **TODO:** define the `useLocalStorage` API so it supports one-time read plus projection writes without holding a second copy of the array; make sure the `SearchRequest` object is not re-created when only units change; start Feature 2 (layout, controlled search input, units selector).

## 2026-12-10 — `useLocalStorage` shape

- **Did:** Settled the persistence hook: it keeps no React state of its own and exposes read/write methods; converting data to the stored format is a separate pure function.
- **Options considered:** a state-owning `useLocalStorage` returning `[value, setValue]` vs a read/write-only hook with the reducer as the sole owner (criteria: single source of truth, reuse for different data types, testability of the projection).
- **Decision & justification:** read/write-only hook plus a pure projection — "avoids duplicating the saved array, keeps `useReducer` the single owner, and lets the hook be reused for different data types."
- **Concepts explained:** reading once during reducer initialisation vs reading on every render; stable function identity when a hook's functions are used in effect dependencies; the boundary between storage mechanics (the hook) and domain projection (the pure function).
- **TODO:** keep the returned functions stable across renders; handle parse/validation and write failures; start Feature 2 (layout, controlled search input, units selector).

## 2026-12-10 — `useLocalStorage` internals

- **Did:** Finalised the hook internals: stable `read`/`write` via `useCallback`; one-time read inside the reducer's lazy initialiser; parser/validator passed in as parameters; the hook owns storage access, JSON parsing, error handling, serialisation and writing; writes skip `setItem` when the serialised projection is unchanged.
- **Options considered:** recreating the functions each render vs `useCallback` (criteria: effect dependency stability); reading in render vs in the reducer initialiser (criteria: one read, no per-render storage access); hard-coded parsing vs injected parser/validator (criteria: reuse for other data); unconditional writes vs comparing the serialised projection (criteria: avoid pointless writes).
- **Decision & justification:** `useCallback` keeps the function references stable and stops the write effect from rerunning because of changed dependencies; lazy initialisation reads storage once at state creation; injected parser/validator keep the hook generic while data-specific validation stays with the caller; comparing the serialised value avoids redundant `setItem` calls.
- **Concepts explained:** `useCallback` only helps when its own dependencies are stable, so the parser/validator must be stable too; the reducer initialiser may run twice under StrictMode (a repeated storage read is harmless because it is idempotent); stable serialisation (fixed key order) is required for the comparison to be meaningful.
- **TODO:** start Feature 2 (layout, controlled search input, units selector).

## 2026-12-11 — Feature 2: layout, controlled search, units selector

- **Did:** Implemented the Feature 2 slice: `App` layout with a search section and a results section; `Units` type; `SearchForm` with a local controlled `city` input; `UnitSelector` next to the Search button; units state lifted to `App`; submit passes the trimmed city plus the units chosen at that moment. `pnpm lint`, `pnpm format`, `tsc --noEmit` and `pnpm test` pass (one lint warning about a placeholder handler).
- **Options considered:** No new decision in this step — the slice follows the logged architecture (query state local to the form, units in the container, units captured at submit time).
- **Decision & justification:** No new decision in this step; the relevant choices were recorded in the earlier architecture entries.
- **Concepts explained:** controlled inputs and where their state belongs; capturing units at submit so a saved location keeps the units of its search; global CSS versus scoped styling as the app grows; type assertions versus runtime narrowing.
- **TODO:** remove the placeholder `console.log` before the app ships; decide on CSS scoping before more components arrive; decide whether to narrow the `Units` cast at runtime; add `Status` / `SavedLocation` / `PersistedLocation` types; start Feature 3 (fetch, loading, error).
