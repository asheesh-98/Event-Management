"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Search,
  Sparkles,
  Ticket,
  RefreshCw,
} from "lucide-react";
import type { Event } from "@/lib/types";
import { apiFetch, ApiClientError } from "@/lib/api-client";
import { CATEGORIES } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { currency, formatDay, formatTime, startsIn } from "@/lib/format";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EventCard } from "@/components/event-card";
import { EventCover } from "@/components/event-cover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ events: Event[] }>("/api/events");
      setEvents(data.events);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "We couldn't load events right now.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const featured = events[0] ?? null;
  const upcoming = events.slice(0, 6);

  const counts = useMemo(() => {
    const byCategory = Object.fromEntries(
      CATEGORIES.map((c) => [c, 0]),
    ) as Record<string, number>;
    events.forEach((event) => {
      byCategory[event.category] = (byCategory[event.category] ?? 0) + 1;
    });
    return byCategory;
  }, [events]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `/events?q=${encodeURIComponent(trimmed)}` : "/events",
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 -right-32 size-[34rem] rounded-full bg-primary/20 blur-[120px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/3 size-[26rem] rounded-full bg-violet-400/20 blur-[110px] dark:bg-violet-500/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 left-0 size-[24rem] rounded-full bg-teal-300/25 blur-[110px] dark:bg-teal-500/10"
          />
          <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16 lg:py-24">
            <div className="max-w-xl animate-rise">
              <Badge className="mb-6 gap-1.5 border border-border bg-card text-muted-foreground">
                <Sparkles className="text-primary" />
                {events.length > 0
                  ? `${events.length} upcoming events`
                  : "What's on, near you"}
              </Badge>
              <h1 className="font-display text-[clamp(2.9rem,7vw,5rem)] leading-[0.92] tracking-tight text-balance">
                Live, in{" "}
                <span className="relative whitespace-nowrap text-primary">
                  real life
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 200 12"
                    className="absolute -bottom-1 left-0 w-full text-primary/40"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M2 9c40-6 90-8 196-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                .
              </h1>
              <p className="mt-6 max-w-md text-lg text-pretty text-muted-foreground">
                Concerts, conferences, match days and theatre. Find something
                worth leaving the house for — and book your seat in under a
                minute.
              </p>

              <form
                onSubmit={handleSearch}
                className="mt-8 flex max-w-md items-center gap-2 rounded-full border bg-card p-1.5 shadow-sm"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search events, venues or cities"
                    aria-label="Search events"
                    className="h-10 border-0 bg-transparent pl-9 shadow-none focus-visible:ring-0 dark:bg-transparent"
                  />
                </div>
                <Button type="submit" className="rounded-full">
                  Search
                </Button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Browse
                </span>
                {CATEGORIES.map((category) => (
                  <Link
                    key={category}
                    href={`/events?category=${category}`}
                    className="rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                  >
                    {CATEGORY_META[category].plural}
                    <span className="ml-1.5 text-muted-foreground/60">
                      {counts[category]}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="relative animate-fade">
              {loading ? (
                <Skeleton className="aspect-[4/5] w-full rounded-3xl lg:ml-auto lg:max-w-sm" />
              ) : featured ? (
                <Link
                  href={`/events/${featured.id}`}
                  className="group relative block overflow-hidden rounded-3xl border shadow-xl lg:ml-auto lg:max-w-sm"
                >
                  <EventCover
                    event={featured}
                    className="aspect-[4/5] rounded-3xl"
                  >
                    <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                      <div className="mb-2 flex items-center gap-2">
                        <Badge className="border-0 bg-white/20 text-white backdrop-blur-sm">
                          Next up
                        </Badge>
                        <span className="text-xs font-medium text-white/80">
                          {startsIn(featured.startsAt)}
                        </span>
                      </div>
                      <h2 className="font-display text-3xl leading-none tracking-tight text-balance">
                        {featured.name}
                      </h2>
                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/85">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="size-3.5" />
                          {formatDay(featured.startsAt)} ·{" "}
                          {formatTime(featured.startsAt)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5" />
                          {featured.venue}
                        </span>
                      </div>
                      <div className="mt-4 flex items-center justify-between rounded-full bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur-sm">
                        <span>From {currency(featured.price)}</span>
                        <span className="inline-flex items-center gap-1">
                          Get tickets <ArrowRight className="size-4" />
                        </span>
                      </div>
                    </div>
                  </EventCover>
                </Link>
              ) : (
                <div className="grid aspect-[4/5] w-full place-items-center rounded-3xl border border-dashed bg-card lg:ml-auto lg:max-w-sm">
                  <p className="max-w-[16rem] text-center text-sm text-muted-foreground">
                    No upcoming events yet. Organisers can add the first one
                    from the console.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                Happening soon
              </p>
              <h2 className="mt-2 font-display text-4xl tracking-tight text-balance">
                A reason to go out this week
              </h2>
            </div>
            <Button variant="outline" asChild className="rounded-full">
              <Link href="/events">
                Browse all events <ArrowRight />
              </Link>
            </Button>
          </div>

          {error ? (
            <div className="mt-10 flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button variant="outline" onClick={load}>
                <RefreshCw /> Try again
              </Button>
            </div>
          ) : loading ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-6 w-4/5" />
                </div>
              ))}
            </div>
          ) : upcoming.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
              <p className="text-sm text-muted-foreground">
                No upcoming events yet. Check back soon.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid animate-fade gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </section>

        <section className="border-y bg-secondary/40">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-3">
            <div>
              <p className="font-display text-2xl">Find</p>
              <p className="mt-2 text-sm text-pretty text-muted-foreground">
                Filter by category, date or price to find the night that fits
                your week.
              </p>
            </div>
            <div>
              <p className="font-display text-2xl">Book</p>
              <p className="mt-2 text-sm text-pretty text-muted-foreground">
                Pick your seats in seconds. Live availability, no checkout maze.
              </p>
            </div>
            <div>
              <p className="font-display text-2xl">Show up</p>
              <p className="mt-2 text-sm text-pretty text-muted-foreground">
                Your ticket lives in My bookings. Change of plan? Cancel before
                it starts.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
          <div className="relative overflow-hidden rounded-3xl bg-foreground px-6 py-14 text-background sm:px-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -bottom-24 size-72 rounded-full bg-primary/40 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 right-1/4 size-64 rounded-full bg-violet-500/30 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 left-1/3 size-56 rounded-full bg-teal-400/25 blur-3xl"
            />
            <div className="relative max-w-lg">
              <Ticket className="size-8 text-primary" />
              <h2 className="mt-4 font-display text-4xl leading-none tracking-tight text-balance">
                Your next good story starts with a ticket.
              </h2>
              <p className="mt-4 text-sm text-pretty text-background/70">
                Create a free account, book in a few taps and keep every ticket
                in one place.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg" className="rounded-full">
                  <Link href="/register">Create your account</Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-full border-background/25 bg-transparent text-background hover:bg-background/10 hover:text-background"
                >
                  <Link href="/events">Explore events</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}