"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { Event } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { apiFetch, ApiClientError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { EventCard } from "./event-card";
import { EmptyState } from "./empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

type Filters = {
  q: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  from: string;
  to: string;
};

const EMPTY_FILTERS: Filters = {
  q: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  from: "",
  to: "",
};

export function EventsExplorer({
  initialQuery = "",
  initialCategory = "",
}: {
  initialQuery?: string;
  initialCategory?: string;
}) {
  const [filters, setFilters] = useState<Filters>({
    ...EMPTY_FILTERS,
    q: initialQuery,
    category: initialCategory,
  });
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeCount = useMemo(
    () =>
      Object.entries(filters).filter(([, value]) => value.trim() !== "").length,
    [filters],
  );

  const load = useCallback(
    async (current: Filters) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (current.q.trim()) params.set("q", current.q.trim());
        if (current.category) params.set("category", current.category);
        if (current.minPrice) params.set("minPrice", current.minPrice);
        if (current.maxPrice) params.set("maxPrice", current.maxPrice);
        if (current.from) params.set("from", `${current.from}T00:00:00`);
        if (current.to) params.set("to", `${current.to}T23:59:59`);

        const data = await apiFetch<{ events: Event[] }>(
          `/api/events/search?${params.toString()}`,
        );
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
    },
    [],
  );

  useEffect(() => {
    const timer = setTimeout(() => load(filters), 250);
    return () => clearTimeout(timer);
  }, [filters, load]);

  function update<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function reset() {
    setFilters(EMPTY_FILTERS);
  }

  const heading =
    filters.category && !filters.q
      ? CATEGORY_META[filters.category as keyof typeof CATEGORY_META]?.plural ??
        "All events"
      : "All events";

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Discover
          </p>
          <h1 className="mt-2 font-display text-4xl tracking-tight text-balance sm:text-5xl">
            {heading}
          </h1>
          <p className="mt-2 max-w-md text-sm text-pretty text-muted-foreground">
            Every upcoming event, filtered the way you like it.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={() => load(filters)}
          disabled={loading}
        >
          <RefreshCw className={cn(loading && "animate-spin")} /> Refresh
        </Button>
      </div>

      <div className="mt-8 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={filters.q}
              onChange={(e) => update("q", e.target.value)}
              placeholder="Search by event, venue or code"
              aria-label="Search events"
              className="h-11 pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            {activeCount > 0 ? (
              <Button variant="ghost" size="sm" onClick={reset}>
                <X /> Clear
              </Button>
            ) : null}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-muted-foreground">
              <SlidersHorizontal className="size-3.5" />
              {activeCount > 0
                ? `${activeCount} filter${activeCount === 1 ? "" : "s"}`
                : "No filters"}
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => update("category", "")}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              filters.category === ""
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground",
            )}
          >
            All
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() =>
                update("category", filters.category === category ? "" : category)
              }
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                filters.category === category
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {CATEGORY_META[category].plural}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-4 border-t pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="min-price" className="text-xs text-muted-foreground">
              Min price (₹)
            </Label>
            <Input
              id="min-price"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="0"
              value={filters.minPrice}
              onChange={(e) => update("minPrice", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="max-price" className="text-xs text-muted-foreground">
              Max price (₹)
            </Label>
            <Input
              id="max-price"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Any"
              value={filters.maxPrice}
              onChange={(e) => update("maxPrice", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="from-date" className="text-xs text-muted-foreground">
              From date
            </Label>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="from-date"
                type="date"
                value={filters.from}
                onChange={(e) => update("from", e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="to-date" className="text-xs text-muted-foreground">
              To date
            </Label>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="to-date"
                type="date"
                value={filters.to}
                onChange={(e) => update("to", e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        {error ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={() => load(filters)}>
              <RefreshCw /> Try again
            </Button>
          </div>
        ) : loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-6 w-4/5" />
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <EmptyState
            icon={<Search className="size-5" />}
            title="Nothing matched those filters"
            description="Try a different category or price range, or clear the filters to see everything that's on."
          />
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">
              {events.length} event{events.length === 1 ? "" : "s"} found
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}