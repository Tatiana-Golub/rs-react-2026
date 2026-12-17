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
