# 04 — Review and polish

## Screenshot review prompt

> Capture the home, detail, login, admin and bookings pages with headless Chrome, including an authenticated session, and at mobile width. Review each screenshot for layout, spacing, contrast and clarity issues, then list what to fix.

## Bugs found and fixed

1. **Display font not rendering** — the `.font-display` class did not exist; added a utility in `globals.css` bound to the Instrument Serif CSS variable.
2. **Wrong event times** — seeded times used server-local time; rewrote the seed to compute IST wall-clock times and re-seeded with `onConflictDoUpdate`.
3. **Illegible small covers** — fallback cover art was noisy at thumbnail size in the admin list; added a `compact` option to `EventCover`.

## Final verification prompt

> Run the type check, re-capture the affected screenshots to confirm the fixes, and make sure every route still returns 200.
