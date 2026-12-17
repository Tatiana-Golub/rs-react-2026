# Decision log — Character Catalog (Task 2)

## 2026-12-16 — Router library and routing mode

- **Did:** Chose React Router v7 in Declarative Mode (`BrowserRouter`, `Routes`, `Route`); data fetching stays outside the router, managed with React hooks and the Fetch API. Dependency not installed yet.
- **Options considered:** React Router (declarative mode vs data mode with loaders/actions) vs TanStack Router; criteria: API surface actually needed (nested layouts with `Outlet`, dynamic params, search params), data-loading model, learning/bundle cost, pairing with later state/query choices. Reading: `docs/router.md` → Getting Started / API Reference (TanStack: official docs).
- **Decision & justification:** React Router v7, Declarative Mode — it covers everything this app needs (nested routes, dynamic route params, URL search params), feels familiar, and keeps the focus on routing fundamentals without added complexity; data fetching is kept separate from the router via hooks + Fetch API.
- **Concepts explained:** Declarative mode vs data mode: declarative mode composes routes in JSX and keeps data loading in components; data mode attaches `loader`/`action` functions to routes.
- **TODO:** Install React Router v7 and set up the route skeleton.

## 2026-12-16 — URL schema for catalog, search and master-detail

- **Did:** Planned URL structure: list at `/characters?page=2&search=rick`; selected character at `/characters/183?page=2&search=rick` (detail as a child route rendered through `Outlet` beside the list, carrying the catalog query params).
- **Options considered:** query-only schema (`?page=2&details=1`) vs path params (`/:page/:id`) vs `/characters?...` + `/characters/:id?...`; criteria: shareable/bookmarkable links, back/forward behaviour, visible state always matching the URL, and preserving the catalog state around opening/closing a detail. Reading: `docs/router.md` → Basic Routing (URL values) and Hooks (`useSearchParams`, `useParams`).
- **Decision & justification:** `/characters` with `?page=&search=` for the list and `/characters/:id?page=&search=` for the detail — opening a character keeps the search query and the current page, direct links resolve to the same catalog state, and closing details returns to the same catalog view.
- **Concepts explained:** URL as the single source of truth; keeping catalog search params when navigating into a child detail route and back out of it.
- **TODO:** Confirm small details: always-explicit `?page=1` (see TASK FAQ), what the close control navigates to, and how detail links carry the current query string.

## 2026-12-16 — Default `?page=1`, detail close control, and nested route tree

- **Did:** Decided remaining URL/navigation details: missing `page` is treated as page 1 and auto-added with `setSearchParams(..., { replace: true })`; the detail close control is a `<Link>` with `replace`; catalog query params for detail links are read from `useLocation().search`; the detail id comes from `useParams()`. Confirmed the nested route tree: `BrowserRouter` → `Routes` → root route rendered by `AppLayout` (nav + `Outlet`) → child `characters` (`CharactersPage`) with nested child `:id` (`CharacterDetails`), sibling `about` (`AboutPage`), and `*` (`NotFoundPage`).
- **Options considered:** For the default page — `<Navigate replace>` to `?page=1` vs. auto-add via `setSearchParams` with `replace: true` vs. leaving the URL untouched (criteria: visible URL state, back/forward history, direct visits). For closing details — explicit `<Link>` carrying current search params vs. `navigate(-1)` (criteria: direct-link entry with no in-app history, predictable target, history behaviour). Reading: `docs/router.md` → Hooks (`useSearchParams`, `useParams`) and Basic Routing (URL values).
- **Decision & justification:** Student chose to auto-add `?page=1` with `setSearchParams` + `replace: true`, close details with `<Link>` + `replace`, build detail links from `useLocation().search`, and nest `:id` under `characters` via `Outlet`. Reason: URL keeps the catalog params (search + page) so direct links resolve to the same catalog state, search is not lost, and closing returns to the same list view. One-line justification for using `replace` specifically (vs. pushing a new history entry) is still owed — asked.
- **Concepts explained:** Nested routes and `<Outlet />`: a parent route element renders `<Outlet />` where child route elements mount; route tree placement of `*`.
- **TODO:** Decide what the root path `/` shows; write the router + layout skeleton and pass lint/format/tests; then the data layer.

## 2026-12-16 — `BrowserRouter` placement and `App` export boundary

- **Did:** `BrowserRouter` is mounted in `main.tsx`, outside `App`; `App` exports the route configuration (`Routes`) and does not own a Router instance.
- **Options considered:** Router inside `App` vs. in `main.tsx` with a router-free `App`; criteria: rendering routes at arbitrary initial URLs in RTL tests via `MemoryRouter`, separation between app entry and route configuration, keeping production entry simple. Reading: React Router docs on `BrowserRouter` / `MemoryRouter`.
- **Decision & justification:** `BrowserRouter` in `main.tsx`, `App` exports routes — RTL tests can render `<App />` inside `<MemoryRouter initialEntries={[...]}>` with custom initial URLs.
- **Concepts explained:** A Router instance (history provider) vs. the route configuration; `MemoryRouter` for tests keeps URL history in memory instead of `window.history`.
- **TODO:** Skeleton code still to be written; two open questions remain: one-line why for `replace: true`, and what `/` shows.

## 2026-12-16 — Root `/` redirect and `replace: true` rationale

- **Did:** Root `/` redirects to `/characters?page=1` (no separate home page). Recorded the student's justification for `replace: true` on auto-added `?page=1` and on the detail close link.
- **Options considered:** Root `/` as index redirect vs. 404 vs. welcome page; criteria: what is shown at the deployment root URL, history behaviour, URL as source of truth.
- **Decision & justification:** Index route redirects to `/characters?page=1`; `replace: true` is used to avoid a navigation loop — the replaced entry does not stack up in history, so Back does not bounce through intermediate redirects or reopen a closed detail.
- **Concepts explained:** `push` vs `replace` in the history stack: push adds an entry, replace rewrites the current one, so Back skips it; `<Navigate replace />` for the index redirect.
- **TODO:** Skeleton implementation to review; then the data layer (API types, fetch function, loading/error handling).

## 2026-12-16 — Router + layout skeleton implemented and reviewed

- **Did:** Student wrote the skeleton: `main.tsx` mounts `BrowserRouter`; `App` exports `Routes` with `AppLayout` as root, index redirect to `/characters?page=1`, `characters` with nested `:id`, `about`, `*`; added `layouts/AppLayout.tsx` (`NavLink`s + `Outlet`) and placeholder pages (`CharactersPage` with `Outlet`, `CharacterDetails` using `useParams`, `AboutPage`, `NotFoundPage`). Six RTL tests added with `MemoryRouter`; tests pass and coverage is 100%.
- **Options considered:** Router placement (done), page structure/naming, placeholder content.
- **Decision & justification:** Followed the logged route tree; `BrowserRouter` stays in `main.tsx` so tests can mount `App` in `MemoryRouter`.
- **Concepts explained:** Nested routes/`Outlet` rendering detail beside the list; `MemoryRouter` with `initialEntries` for tests; `<Navigate replace>` for the index redirect.
- **TODO:** `pnpm format` fails on `src/App.test.tsx`; one oxlint warning (`max-lines-per-function`). Open: restore or keep the `#root` guard in `main.tsx`; decide whether the header "Characters" `NavLink` should keep or reset catalog search params; type the `:id` param; data-layer decisions next.

## 2026-12-16 — Review follow-up fixes; re-check

- **Did:** Restored the `#root` guard in `main.tsx`; changed the header "Characters" `NavLink` to `to="/characters"`; added an oxlint `overrides` entry disabling `max-lines-per-function` for `**/*.{test}.{ts,tsx}`; formatted `App.test.tsx`. Re-check: `pnpm lint` clean; `pnpm format` fails on `src/main.tsx` and `src/pages/CharacterDetails.tsx`; `pnpm test` — 1 of 6 fails (the root-redirect test still expects the header link `href` to be `/characters?page=1`).
- **Options considered:** For the header link — `/characters` (catalog normalizes missing page) vs `/characters?page=1` (explicit reset) vs current search params. For the lint warning — split the `describe` into smaller blocks vs. test-file override in `.oxlintrc.json`.
- **Decision & justification:** Student chose `to="/characters"` and the oxlint test override. One-line justification for each still to be confirmed.
- **Concepts explained:** Lint config overrides vs. changing code to satisfy a rule; the `NavLink` `to` no longer carrying search params means the catalog page itself owns normalizing `?page=1`.
- **TODO:** Fix formatting in `main.tsx` / `CharacterDetails.tsx`; update the failing test to the new header-link behaviour; confirm rationale for the two choices; data-layer gate still open.

## 2026-12-16 — Header "Characters" link behaviour; checks green

- **Did:** Student finalized the header link behaviour: it points to `/characters` without query params; `CharactersPage` is responsible for detecting a missing `page` and adding `?page=1` via `setSearchParams(..., { replace: true })` (normalization itself is not implemented yet — placeholder only). Added a `LocationProbe` (`useLocation`) in tests and updated the suite to 7 passing tests, including asserting the header link clears search params on click. Checks: `pnpm lint` clean, `pnpm format` clean, `pnpm test` 7/7.
- **Options considered:** Header link `/characters` (page normalizes) vs `/characters?page=1` (explicit reset in the link) vs carrying current search params; criteria: expected behaviour of catalog navigation, history entries, consistency with the `?page=1` normalization rule.
- **Decision & justification:** Link goes to `/characters`; clicking Characters resets the catalog to page 1 and clears the search query, while `replace` avoids adding an intermediate `/characters` record to browser history.
- **Concepts explained:** `LocationProbe` with `useLocation` to assert the URL in RTL tests; history entry behaviour of `Navigate` replace + subsequent `setSearchParams` replace.
- **TODO:** Implement the `page` normalization in `CharactersPage` when building the list; then the header-click test (currently expects `/characters`) should assert `/characters?page=1`. One-line why for the oxlint test-files override still to confirm. Data-layer decision (fetch-in-component vs API module + hooks) still open.

## 2026-12-17 — Data layer architecture: API module + custom hooks

- **Did:** Chose option (b): `src/api/` for Fetch API calls, response checks and typed data (no React logic); `src/hooks/` for `useCharacters(page, search)` and `useCharacter(id)` returning data/pagination/isLoading/error, with `AbortController` and stale-response protection; pages only render; tests split between API, hooks and components with the network mocked.
- **Options considered:** (a) `fetch` inside components via `useEffect` vs (b) separate API module + custom hooks; criteria: what is mocked in tests, reuse between list and detail, race conditions/abort, where loading and error live, component size. Reading: React docs _Fetching data_ / _You Might Not Need an Effect_; `docs/README.md` → Vitest/RTL.
- **Decision & justification:** Student chose (b) — the app has list + search + pagination, separate detail loading, URL sync and mandatory unit tests; putting all network logic in components would quickly overload `CharactersPage` and `CharacterDetails`; `api` owns server communication, `hooks` own request lifecycle/state, pages own presentation.
- **Concepts explained:** Separation of concerns between transport, request lifecycle and rendering; hook result contracts; `AbortController` and ignoring stale responses.
- **TODO:** Implement `src/api/` (types + fetch functions taking an `AbortSignal`), then hooks, then wire pages. Open: error representation (throw vs error field in the result), how the API's 404-with-`error` body on an empty search is surfaced, whether responses are validated at runtime. Note: the oxlint test-files override is still unjustified — asked twice, not answered.

## 2026-12-17 — API module: errors, empty search, runtime validation

- **Did:** Added `src/types/characters.ts` (`Character`, `CharacterLocation`, `CharacterPagination`, `CharacterListResponse`, `CharacterSearchParams`) and `src/api/charactersApi.ts` with `fetchCharacters(params, signal)` / `fetchCharacter(id, signal)`: `response.ok` checks, `ApiError` carrying `status`, hand-written type guards for the payload, 404 with `"There is nothing here"` mapped to an empty list, invalid JSON and unexpected shapes rejected. Pages were reorganised into per-page folders, `CharacterDetails` now guards a missing `:id`, About page filled in.
- **Options considered:** `throw` vs. discriminated `{ data } | { error }` result; API 404-on-empty-search as an error vs. an empty list; `as` type assertion vs. runtime type guards; where `AbortController` lives.
- **Decision & justification:** Student chose `throw` with `try/catch` in hooks (hooks own loading/error/data, network errors stay out of the result type); an empty search yields an empty list so the UI can show "No characters found" while other 404s (missing character) remain errors; manual type guards because the data is external and `as` alone is not a guarantee; API functions receive a ready `AbortSignal` from the hook, so cancellation is owned by the hook.
- **Concepts explained:** Runtime validation vs. compile-time assertions; distinguishing "empty result" from "request failed"; `AbortSignal` ownership.
- **TODO:** The API module is untested, so `pnpm coverage` is red (16% statements); `pnpm format` fails on `charactersApi.ts` / `characters.ts`; open: how an out-of-range `page` (also a 404 from this API) should behave, whether `AboutPage.css` should be imported or removed, and the network-mocking approach for API tests.

## 2026-12-17 — 404 discrimination, API clean-ups, network mocking for tests

- **Did:** Applied the decisions: `fetchCharacters` treats 404 as an empty list only when status is 404, `search` is non-empty and the body has a string `error` field; 404 without search now throws (out-of-range page should show a clear message + link to page 1, not "nothing found"). Dropped the exact-string comparison. Moved `CharacterSearchParams` into `charactersApi.ts`; renamed the types file to `src/types/character.ts`; `createApiError` now uses `Object.assign` (no type assertion); `AboutPage.css` is imported by the page. Also recorded the justification for the `.oxlintrc.json` test override.
- **Options considered:** Discriminating empty search vs. out-of-range page by search presence vs. clamping by `info.pages` (criteria: `info.pages` is only available on a successful response); matching 404 by message string vs. status + error field + search presence; mocking network with `vi.spyOn(globalThis, 'fetch')` + `new Response(...)` vs. MSW vs. injected fetch; criteria: setup cost, realism, reuse across layers, dependency weight. Reading: Vitest _Mocking_ (`vi.spyOn`, `vi.fn`), MSW docs.
- **Decision & justification:** Search-presence discrimination (option b) because page count cannot be known from a 404 response; 404 check by status + `error` field + non-empty search so logic does not depend on API wording; mocking option (a) — simple setup, no extra dependency, exercises the real API functions (URL, query, signal, status, body), hooks will mock API functions and component tests will cover states; MSW would be overkill for this app. Lint override justified as deliberate: many tests are coming and splitting `describe` blocks purely for the rule would be burdensome.
- **Concepts explained:** Distinguishing "empty result" from "resource/page missing" at the transport boundary; `Object.assign` error enrichment without assertions; mocking at the `fetch` boundary vs. mocking module functions at the hook layer.
- **TODO:** `pnpm format:fix` on `src/api/charactersApi.ts` and `src/types/character.ts`; write API tests (success list, empty search, 404 without search, 404 detail, invalid shape, abort signal); decide how the out-of-range-page error reaches the page (status on `ApiError` vs. a classified error kind vs. a hook flag); coverage stays red until tests exist.

## 2026-12-17 — API tests added and reviewed

- **Did:** Added `src/api/charactersApi.test.ts` (9 tests): list with `page`/`name` query, 404 with search → empty list, 404 without search → error with `status: 404`, invalid list shape → "unexpected format", `AbortSignal` passed to `fetch`, `AbortError` propagated unchanged, detail by id, id URL-encoding, detail 404 → error. Renamed the 404 helper to `hasApiError`. Checks: `pnpm lint` clean, `pnpm format` clean, `pnpm test` 16/16, `pnpm coverage` green (statements 91.66%, branches 92.45%, functions 100%, lines 91.66%).
- **Options considered:** Network mocking already decided (`vi.spyOn(globalThis, 'fetch')` + `new Response(...)`); test-case scope.
- **Decision & justification:** Tests exercise the real API functions at the `fetch` boundary as agreed; fixtures typed as `Character` / `CharacterListResponse` keep the mocked payloads honest against the types.
- **Concepts explained:** Mocking at the transport boundary; asserting query params through the captured `URL`; checking `AbortError` passes through unwrapped; `afterEach(vi.restoreAllMocks)` for isolation.
- **TODO:** Uncovered lines remain: invalid JSON body (`charactersApi.ts:81`), non-string error body fallback (`:90`), invalid character shape in `fetchCharacter` (`:153`); also untested: 404 with search but without an `error` field. Open: how the out-of-range-page error reaches the page; hooks next.

## 2026-12-17 — Hook state model and error classification

- **Did:** Decided the remaining architecture for hooks: error classification lives in the API module (a class / `kind`), the hook owns request state, UI only renders; both hooks share one state model built on `useReducer` with explicit transitions; when `page`/`search` change, old data is cleared and the loading state is shown; `useCharacter(id)` performs no request for a missing `id` and returns the initial state.
- **Options considered:** Error surfacing — (a) page type-guards `status`, (b) API classifies the error (`class`/`kind`), (c) hook exposes a boolean flag (criteria: where domain knowledge lives, typed exhaustive handling). State shape — (a) several `useState`, (b) one state object, (c) `useReducer` with transitions (criteria: impossible combinations like loading+error together, number of setters in effects, readability, testability). Refetch behaviour — (a) clear stale data, (b) keep previous data (criteria: flicker, showing old-page data under new pagination, error behaviour). Reading: React docs _Choosing the State Structure_, _useReducer_, _Fetching data_.
- **Decision & justification:** Student chose (b) classification in the API, (c) `useReducer`, (a) clearing old data, and a no-request initial state for a missing `id` — these combine into one state model for both hooks without extra flag combinations.
- **Concepts explained:** Explicit state transitions via reducer actions; aborting in-flight requests and resetting to loading on parameter changes; separating transport errors, request lifecycle and presentation.
- **TODO:** Define the concrete error shape in the API (class with `kind` discriminant vs. `status` + `instanceof`; how a network failure is represented); implement `src/hooks/useCharacters.ts` and `useCharacter.ts` with tests mocking API functions; optional extra API tests for the uncovered lines; `CharactersPage` page normalization still pending.

## 2026-12-17 — Error classification, keyed hook state, race tests; review

- **Did:** `charactersApi.ts` now exports `ApiErrorKind` (`page-not-found`, `character-not-found`, `invalid-response`, `server-error`, `network-error`, `request-error`), the `ApiError` interface, `createApiError` and the `isApiError` guard; `request()` rethrows `AbortError` and wraps other `fetch` failures as `network-error`; 404 without search → `page-not-found`, detail 404 → `character-not-found`, 5xx → `server-error`, other non-ok → `request-error`, bad JSON/shape → `invalid-response`. Hooks now use keyed state (`KeyedRequestState` + `getCurrentRequestState`) so a changed `page`/`search`/`id` renders `loading` immediately (no stale flash); `useCharacter` loader extracted. Tests: outdated responses ignored, immediate loading on param change, signal assertion moved out of the promise executor, hook tests use the real `createApiError` through a partial `vi.mock` (`importOriginal`). Checks: lint/format clean, 38/38 tests, coverage 95.68% statements / 90.9% branches / 97.29% functions.
- **Options considered:** Context-specific kinds vs. a single generic kind; `ApiError` as interface + factory vs. class; how a network failure is represented; stale-state handling via a request key stored in reducer state.
- **Decision & justification:** Implemented fine-grained kinds; interface + factory + `isApiError` guard (checks `Error`, name and kind whitelist) rather than a class; network failures wrapped as `network-error` while `AbortError` stays raw so hooks can ignore it; stale flash solved by keying request state so a mismatched key derives `loading`.
- **Concepts explained:** Keyed reducer state with derived status; deriving `loading` during render from a key mismatch; partial module mocks with `importOriginal` keep real helper functions available.
- **TODO:** Uncovered API lines: 51 (`isApiError` itself untested), 138 (invalid JSON), 151 (error body without a string `error`), 175 (`request-error` for 4xx other than 404). Edge: a 404 with search whose body lacks `error` is classified `page-not-found` — decide whether that should be `request-error`/`invalid-response`. Next gate: UI wiring decisions (search behaviour, pagination UI, error/empty states).
