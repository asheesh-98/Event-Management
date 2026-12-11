# Luma — Event Ticket Booking System

A calm, modern ticketing MVP for concerts, conferences, sports and theatre. Browse what's on, book a seat in seconds, manage your tickets, and run the whole catalogue from an organiser console.

Built as a single Next.js app (App Router + route handlers) on PostgreSQL, with a token-authenticated JSON API and a fully responsive React/Tailwind front end.

![Home page](docs/screenshots/home-dark.png)

## Highlights

- **Discovery** — searchable event listing with category filters, price range and date range, plus sorting (soonest, price, name). Filters collapse into a panel, active filters show as removable chips, and results update in place without flashing.
- **Booking** — transactional seat decrement, 20-ticket cap, no booking for past events, cancel with automatic seat return. The booking dialog shows a live price breakdown and supports Enter-to-confirm.
- **Accounts** — register / sign in with hashed passwords and JWT bearer tokens; sessions persist across reloads. Demo accounts sign in with one click. Sessions are resilient: only a real `401` signs you out, while transient network or server errors retry with backoff and show a retry prompt instead of dropping you.
- **Organiser console** — create, edit, delete events, restock seats, and watch sell-through with stat cards and progress bars. Search, category filter and sort across your catalogue, with sold-out and low-stock cues.
- **Tickets in hand** — add any event or booking to your calendar (`.ics`), copy a booking reference, share an event link, and see a live seat meter.
- **Design system** — warm light theme and deep navy dark theme (dark by default), Instrument Serif display type, category-tinted cover art, toast feedback, skeleton loaders, empty and error states, dialogs for every destructive action, subtle entrance motion, and a mobile sticky booking bar.
- **Responsive** — verified at 390 px (mobile), 768 px (tablet) and 1280 px (desktop).

## Screenshots

| Home (light) | Event detail |
| --- | --- |
| ![Home light](docs/screenshots/home-light.png) | ![Event detail](docs/screenshots/event-detail.png) |

| Organiser console | My bookings |
| --- | --- |
| ![Admin](docs/screenshots/admin-console.png) | ![Bookings](docs/screenshots/my-bookings.png) |

| Sign in | Mobile events |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Mobile](docs/screenshots/mobile-events.png) |

## Tech stack

- **Next.js 16** (App Router, async route params, React 19, React Compiler)
- **TypeScript** + **Zod** for request validation
- **PostgreSQL** (Neon) with **Drizzle ORM** and generated SQL migrations
- **Auth**: Node `crypto.scrypt` password hashing + `jose` HS256 JWTs
- **UI**: Tailwind CSS v4, shadcn/ui primitives, Lucide icons, Sonner toasts, next-themes

## Getting started

### 1. Environment

Copy `.env.example` (or create `.env`) and provide:

```dotenv
DATABASE_URL=postgresql://...
JWT_SECRET=...
```

`DATABASE_URL` points at a Postgres database; `JWT_SECRET` signs auth tokens.

### 2. Install, migrate, seed

```bash
bun install
bun run db:generate   # generate SQL from the Drizzle schema (already committed under drizzle/)
bun run db:migrate    # apply migrations
bun run db:seed       # 8 events, an admin, a demo user and a sample booking
```

### 3. Run

```bash
bun run dev --port 4000
```

The app is served at `http://localhost:4000`.

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Organiser (admin) | `admin@luma.events` | `Admin@12345` |
| Attendee | `demo@luma.events` | `Demo@12345` |

The login screen has one-click **Attendee** / **Organiser** buttons that fill these in.

## How it works

### Data model

- `users` — id, name, email (unique), password hash, role (`user` | `admin`).
- `events` — id, unique `code`, name, description, venue, category, `starts_at`, price (integer ₹), `seats_total`, `seats_available`, optional image URL, timestamps.
- `bookings` — id, user id, event id, ticket count, total price, status (`confirmed` | `cancelled`), created/cancelled timestamps.

### Business rules

- Every event code is unique; duplicates return `409`.
- Booking is rejected (`400`) for events whose start time has passed.
- A booking is capped at **20 tickets** and must not exceed available seats.
- Seat availability is decremented **inside a conditional `UPDATE ... WHERE seats_available >= tickets`**, so concurrent bookings cannot oversell.
- Cancelling returns the seats and is idempotent-safe: cancelling an already-cancelled booking returns `400`.
- Creating, editing, deleting events and adding seats require the `admin` role; all other users get `403`.
- An event cannot be deleted while it has active bookings (`409`).

### API reference

All responses are JSON. Auth uses `Authorization: Bearer <token>`.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | — | Create an account (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | — | Sign in, returns `{ token, user }` |
| `GET` | `/api/auth/me` | user | Current user |
| `GET` | `/api/events` | — | Upcoming events; supports `q`, `category`, `venue`, `minPrice`, `maxPrice`, `from`, `to` |
| `POST` | `/api/events` | admin | Create an event |
| `GET` | `/api/events/search` | — | Search alias with the same filters |
| `GET` | `/api/events/:id` | — | Event detail |
| `PUT` | `/api/events/:id` | admin | Update an event |
| `DELETE` | `/api/events/:id` | admin | Delete an event (must have no bookings) |
| `POST` | `/api/events/:id/book` | user | Book `{ tickets }` |
| `POST` | `/api/events/:id/add-seats` | admin | Restock `{ seats }` |
| `GET` | `/api/bookings/me` | user | Current user's bookings |
| `POST` | `/api/bookings/:id/cancel` | user | Cancel own booking and return seats |

## Project structure

```
src/
  app/
    api/            # route handlers (auth, events, bookings)
    events/         # listing + detail pages
    bookings/       # my bookings
    admin/          # organiser console
    login, register # auth pages
    page.tsx        # landing page
    globals.css     # theme tokens + utilities
  components/
    ui/             # shadcn primitives
    auth/           # login/register forms + shell
    admin/          # event form dialog, console view
    ...             # event card, cover, explorer, booking dialog, header, footer
  lib/
    db/             # drizzle client, schema, seed
    auth.ts         # hashing + JWT
    api-utils.ts    # error handling + guards
    validation.ts   # zod schemas
    api-client.ts   # typed browser fetch helpers
drizzle/            # generated SQL migrations
docs/               # screenshots + test report
prompts/            # AI prompt history
```

## Verification

- `bun run typecheck` passes with no errors.
- All API flows were exercised end to end (register, login, list, search, book, cancel, admin CRUD, add seats, permission and validation failures). See [`docs/TEST_REPORT.md`](docs/TEST_REPORT.md).

## My AI Usage

This project was built with an AI coding agent (Ideavo, running a Claude-family model) inside the editor, with me directing architecture decisions, reviewing every change, and running the verification myself.

**How I used AI**

- **Scaffolding** — asked the agent to read the assessment PDF and propose a data model, API surface and screen list before writing code.
- **Backend** — generated the Drizzle schema, migrations, JWT auth and route handlers, then had it write curl/node test scripts to exercise every endpoint including failure paths.
- **Frontend** — generated the component library, pages and design tokens, then iterated on screenshots to fix layout and typography issues.
- **Debugging** — used the agent to trace two visual bugs (a display font not applying, and seed times rendering in the wrong timezone) and to verify fixes with new screenshots.

**What I decided / reviewed**

- Chose the product direction (a calm, editorial "Luma" brand rather than a generic dashboard), the page structure, and the booking/refund rules.
- Reviewed every API contract for correct status codes and authorization, and confirmed the seat-decrement is transactional so it cannot oversell.
- Inspected desktop and mobile screenshots in both themes and requested the fixes (defined the `.font-display` utility; made small admin covers use a compact variant).
- Kept all secrets out of the repository; the `.env` is git-ignored.

**Prompts** — the prompt history that shaped the build is kept in [`prompts/`](prompts/).

**Limitations** — payments are mocked (booking returns a total, no processor), email confirmations are not sent, and there is no automated browser test suite; API behaviour was verified with scripted requests and the UI with screenshots.
