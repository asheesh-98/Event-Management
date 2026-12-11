# 02 — Data and API

## Schema prompt

> Create the Drizzle schema for users, events and bookings. Events need a unique code, category enum (concert / conference / sports / theatre), starts_at, integer price, seats_total and seats_available, optional image URL, timestamps. Bookings need the user, the event, ticket count, total price, status confirmed/cancelled and timestamps. Add the relations and indexes, then generate and apply the migration.

## Auth prompt

> Implement auth with scrypt password hashing and HS256 JWTs via jose. Provide register, login and me endpoints. Add helpers for reading the bearer token and loading the current user, and guards for user/admin that return 401/403 consistently.

## Booking prompt

> Implement booking so seats cannot be oversold. Decrement seats inside a conditional UPDATE that only matches when seats_available >= tickets, within a transaction. Cap bookings at 20 tickets and reject events in the past. Cancelling must return seats and reject a second cancel.

## Seed prompt

> Write a seed that creates an admin and a demo user, eight upcoming events across all four categories with a mix of seat counts (including one sold out), and one sample booking. Keep event times in the future for IST.

## Verification prompt

> Write a curl/node script that exercises every endpoint, including the failure cases: duplicate email, duplicate event code, 21 tickets, sold out, past event, cancel twice, non-admin creating an event, and missing auth. Print the status code for each.
