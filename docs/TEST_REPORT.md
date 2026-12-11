# Test Report

**App:** Luma — Event Ticket Booking System
**Environment:** Next.js 16.3.3 dev server on `http://localhost:4000`, PostgreSQL (Neon) via Drizzle ORM
**Date:** 11 Dec 2026
**Method:** Scripted HTTP requests against the running API (Node `fetch`), plus headless-Chrome screenshots for the UI. `bun run typecheck` for static verification.

## Summary

| Area | Result |
| --- | --- |
| Type check (`tsc --noEmit`) | ✅ Pass |
| Auth (register / login / me) | ✅ Pass |
| Event listing, search & filters | ✅ Pass |
| Booking & seat accounting | ✅ Pass |
| Cancellation & seat return | ✅ Pass |
| Admin CRUD & permissions | ✅ Pass |
| Validation & error handling | ✅ Pass |
| Page rendering (all routes) | ✅ Pass |
| Responsive / theme rendering | ✅ Pass (visual) |

## API test matrix

### Auth

| # | Request | Expected | Result |
| --- | --- | --- | --- |
| 1 | `POST /api/auth/register` new user | `201`, token + user | ✅ |
| 2 | `POST /api/auth/register` duplicate email | `409` | ✅ |
| 3 | `POST /api/auth/login` valid | `200`, token | ✅ |
| 4 | `POST /api/auth/login` wrong password | `401` | ✅ |
| 5 | `GET /api/auth/me` with token | `200`, current user | ✅ |
| 6 | `GET /api/auth/me` without token | `401` | ✅ |

### Events

| # | Request | Expected | Result |
| --- | --- | --- | --- |
| 7 | `GET /api/events` | `200`, 8 upcoming events | ✅ |
| 8 | `GET /api/events/search?q=glass&category=theatre` | `200`, 1 match | ✅ |
| 9 | Search by venue | `200`, matching events | ✅ |
| 10 | Search by price range | `200`, filtered set | ✅ |
| 11 | `GET /api/events/:id` | `200`, event detail | ✅ |
| 12 | `POST /api/events` as admin | `201`, created | ✅ |
| 13 | `POST /api/events` duplicate code | `409` | ✅ |
| 14 | `POST /api/events` as normal user | `403` | ✅ |
| 15 | `PUT /api/events/:id` as admin | `200`, updated | ✅ |
| 16 | `DELETE /api/events/:id` (no bookings) as admin | `200` | ✅ |
| 17 | `POST /api/events/:id/add-seats` as admin | `200`, seats increased | ✅ |

### Booking

| # | Request | Expected | Result |
| --- | --- | --- | --- |
| 18 | `POST /api/events/:id/book` 2 tickets | `201`, total = price × 2, seats −2 | ✅ |
| 19 | Book 99,999 tickets | `400`, max-20 message | ✅ |
| 20 | Book a sold-out event | `400`, "Only 0 tickets left" | ✅ |
| 21 | Book a past event | `400` | ✅ |
| 22 | `GET /api/bookings/me` | `200`, user's bookings | ✅ |
| 23 | `POST /api/bookings/:id/cancel` | `200`, seats returned | ✅ |
| 24 | Cancel the same booking again | `400` | ✅ |

### Pages

All routes return `200` and render without runtime errors:

`/`, `/events`, `/events/[id]`, `/login`, `/register`, `/bookings`, `/admin`, and the 404 page.

## UI verification

Screenshots captured with headless Chrome (CDP) at 1280 px and 390 px widths:

- Home — dark and light themes, hero, featured card, event grid, CTA band.
- Event detail — cover, schedule, sticky booking sidebar.
- Sign in — split panel, demo-account buttons.
- Organiser console — stat cards, event list with seat progress, row actions.
- My bookings — confirmed and cancelled bookings.
- Mobile — events listing, my bookings, organiser console.

Issues found and fixed during review:

1. **Display font not applying** — `.font-display` utility was undefined; added it to `globals.css` bound to the Instrument Serif variable.
2. **Seed times in the wrong timezone** — event times were generated in server-local time; rewrote seeding to compute IST wall-clock times and re-seeded.
3. **Cluttered small covers** — fallback cover art was illegible at 56 px in the admin list; added a `compact` variant that hides the oversized icon and code label.

## UX polish pass

After the functional tests, a UI/UX pass added and re-verified:

- Events listing: sort control, collapsible advanced filters, removable active-filter chips, and in-place refetch (no skeleton flash) with an "Updating…" indicator.
- Event detail: share link, add-to-calendar (`.ics`), seat-utilisation meter, and a mobile sticky booking bar.
- Booking dialog: live price breakdown and Enter-to-confirm via a real form.
- My bookings: dashed ticket-stub divider, add-to-calendar for upcoming tickets, and copy-reference button.
- Sign-in: demo accounts now sign in with one click.
- Organiser console: search, category filter, sort, sell-through stat card, sold-out/low-stock badges, coloured progress bars, and a "View public page" action.
- Global: gentle entrance motion with `prefers-reduced-motion` respected, smooth scrolling, and mobile safe-area padding.

All screens were re-captured in dark and light themes at desktop and mobile widths with no layout regressions, and `bun run typecheck` continues to pass.

## Admin redirect bug fix

**Report:** Opening `/admin` bounced a signed-in organiser to `/login`.

**Cause:** The auth provider treated *any* failure of `GET /api/auth/me` as "signed out" — clearing the stored token and setting the user to `null`. The admin guard then saw `!user` and redirected. A temporary network blip, a 5xx, or a database hiccup was enough to log a valid organiser out. A second hole existed when `localStorage` was blocked (sandboxed iframe): reading the token could throw and leave `loading` stuck.

**Fix:**

- `auth-provider.tsx` now only clears the token on a genuine `401`. Transient errors are retried 3× with backoff, then surfaced via a new `authError` flag **without** discarding the session, plus a `refresh()` to retry.
- `api-client.ts` wraps `localStorage` in try/catch and keeps an in-memory token fallback for privacy modes / sandboxed iframes.
- `admin-view.tsx` guards redirect only when `!user && !authError`, and now shows a **"Couldn't verify your session"** retry screen (instead of redirecting) plus a clearer non-admin guard with a **"Sign in as organiser"** action.
- `bookings-view.tsx` uses the same `authError`-aware guard and retry screen.

**Verification (headless Chrome, CDP):**

| # | Scenario | Expected | Result |
| --- | --- | --- | --- |
| 1 | Valid admin token → `/admin` | Console loads, no redirect | ✅ |
| 2 | Attendee token → `/admin` | "Organiser access only" guard + switch button | ✅ |
| 3 | Valid admin token, `/api/auth/me` forced to `500` | Retry screen, no logout/redirect | ✅ |

`bun run typecheck` passes.

## Organiser console (full admin side)

The console was rebuilt from a single event list into a multi-page back office with its own auth.

**New surface**

- Separate organiser sign in (`/admin/login`) and sign up (`/admin/register`, invite-code gated).
- Guarded console layout with a persistent sidebar (desktop) and slide-over menu (mobile).
- Pages: Overview dashboard, Events, Bookings, Attendees, Settings.
- New admin APIs: `/api/admin/overview`, `/api/admin/events`, `/api/admin/bookings`, `/api/admin/bookings/:id/cancel`, `/api/admin/customers`, `/api/admin/profile` (PATCH profile, PUT password), plus `/api/auth/organiser/register`.

**API verification (scripted HTTP)**

| Check | Result |
| --- | --- |
| Admin login → role `admin` | ✅ 200 |
| `/api/admin/overview` returns totals/recent/top | ✅ 200 |
| `/api/admin/bookings` returns bookings with attendee | ✅ 200 |
| `/api/admin/customers` returns accounts with spend | ✅ 200 |
| `/api/admin/events` returns events with booking counts | ✅ 200 |
| `PATCH /api/admin/profile` returns fresh admin token | ✅ 200 |
| Attendee token → `/api/admin/overview` | ✅ 403 |
| Organiser register with valid invite | ✅ 201, role `admin` |
| Organiser register with wrong invite | ✅ 403 |
| Organiser register with duplicate email | ✅ 409 |

**UI verification (headless Chrome, CDP)**

| Check | Result |
| --- | --- |
| Organiser login page renders | ✅ |
| Attendee credentials rejected on organiser login (stays on `/admin/login`) | ✅ |
| Demo organiser button signs into the console | ✅ |
| Sidebar navigation to Bookings | ✅ |
| Cancel a booking via row menu → confirm dialog → row flips to Cancelled + toast | ✅ |
| Settings page loads and Save profile succeeds | ✅ |
| Attendee token on `/admin/events` shows "Organiser access only" | ✅ |
| Mobile console: sidebar hidden, hamburger opens the sheet, no horizontal overflow | ✅ |
| Organiser register rejects a bad invite, then succeeds and lands on `/admin` | ✅ |
| Original auth-resilience scenarios (valid admin, attendee guard, `/me` 500 retry) | ✅ |

Screenshots: `docs/screenshots/admin-dashboard.png`, `admin-events.png`, `admin-bookings.png`, `admin-attendees.png`, `admin-settings.png`, `organiser-login.png`, `organiser-register.png`.

`bun run typecheck` passes.

## Known gaps

- No automated test runner is configured; the checks above are scripted HTTP assertions.
- Payments are mocked; no external processor is called.
- No email delivery on booking or cancellation.
