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

## Known gaps

- No automated test runner is configured; the checks above are scripted HTTP assertions.
- Payments are mocked; no external processor is called.
- No email delivery on booking or cancellation.
