# 01 — Discovery and planning

## Initial prompt

> use this pdf content and create a best design MVP (link to the assessment PDF)

Follow-up with the brief's requirements read back:

> The system needs token-based auth (register/login, password hashing), events CRUD with a unique event code, search by name / venue / category / date range / price range, ticket booking that decrements seats, add-seats for admins, my-bookings, and cancellation that returns seats. No booking for past events. Admin-only actions must be enforced with 403. Front end must be React + Tailwind and work as an SPA.

## Planning prompt

> Before writing code, propose the data model and the API surface for this. Give me a table of endpoints with method, path, auth and purpose, plus the tables and their columns. Also propose the screen list for a polished MVP — I want something more designed than a plain admin dashboard.

## Direction chosen

- Product name **Luma**, an editorial, calm ticketing brand (not a generic dashboard).
- Screens: landing, event explorer, event detail + booking dialog, my bookings, organiser console, login, register.
- Dark navy theme as default with a warm light alternative; Instrument Serif for display headings.
