"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  Loader2,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { Event } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { apiFetch, ApiClientError } from "@/lib/api-client";
import { formatDay } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EventCard } from "./event-card";
import { EmptyState } from "./empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Filters = {
  q: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  from: string;
  to: string;
};

type SortKey = "soonest" | "price-asc" | "price-desc" | "name";

const EMPTY_FILTERS: Filters = {
  q: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  from: "",
  to: "",
};

const SORT_LABELS: Record<SortKey, string> = {
  soonest: "Soonest first",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  name: "Name A–Z",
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
  const [sort, setSort] = useState<SortKey>("soonest");
  const [events, setEvents] = useState<Event[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const advancedCount = useMemo(
    () =>
      [filters.minPrice, filters.maxPrice, filters.from, filters.to].filter(
        (value) => value.trim() !== "",
      ).length,
    [filters],
  );

  const activeCount = useMemo(
    () => Object.values(filters).filter((value) => value.trim() !== "").length,
    [filters],
  );

  const load = useCallback(async (current: Filters) => {
    setError(null);
    setUpdating(true);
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
      setHasLoaded(true);
      setUpdating(false);
    }
  }, []);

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

  const sorted = useMemo(() => {
    const list = [...events];
    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "name":
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        list.sort(
          (a, b) =>
            new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
        );
    }
    return list;
  }, [events, sort]);

  const chips = useMemo(() => {
    const items: { key: keyof Filters; label: string }[] = [];
    if (filters.q.trim()) items.push({ key: "q", label: `“${filters.q.trim()}”` });
    if (filters.minPrice)
      items.push({ key: "minPrice", label: `Min ₹${filters.minPrice}` });
    if (filters.maxPrice)
      items.push({ key: "maxPrice", label: `Max ₹${filters.maxPrice}` });
    if (filters.from)
      items.push({ key: "from", label: `From ${formatDay(`${filters.from}T00:00:00`)}` });
    if (filters.to)
      items.push({ key: "to", label: `To ${formatDay(`${filters.to}T00:00:00`)}` });
    return items;
  }, [filters]);

  const heading =
    filters.category && !filters.q
      ? CATEGORY_META[filters.category as keyof typeof CATEGORY_META]?.plural ??
        "All events"
      : "All events";

  const firstLoad = !hasLoaded && !error;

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
          disabled={updating}
        >
          <RefreshCw className={cn(updating && "animate-spin")} /> Refresh
        </Button>
      </div>

      <div className="mt-8 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={filters.q}
              onChange={(e) => update("q", e.target.value)}
              placeholder="Search by event, venue or code"
              aria-label="Search events"
              className="h-11 pl-9"
            />
            {filters.q ? (
              <button
                type="button"
                onClick={() => update("q", "")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={showAdvanced ? "secondary" : "outline"}
              className="h-11 gap-2 rounded-lg"
              onClick={() => setShowAdvanced((v) => !v)}
              aria-expanded={showAdvanced}
              aria-controls="advanced-filters"
            >
              <SlidersHorizontal className="size-4" />
              Filters
              {advancedCount > 0 ? (
                <span className="grid size-5 place-items-center rounded-full bg-primary text-[0.65rem] font-semibold text-primary-foreground">
                  {advancedCount}
                </span>
              ) : null}
              <ChevronDown
                className={cn(
                  "size-4 transition-transform",
                  showAdvanced && "rotate-180",
                )}
              />
            </Button>
            {activeCount > 0 ? (
              <Button variant="ghost" className="h-11" onClick={reset}>
                Clear all
              </Button>
            ) : null}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => update("category", "")}
            aria-pressed={filters.category === ""}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
              aria-pressed={filters.category === category}
              onClick={() =>
                update("category", filters.category === category ? "" : category)
              }
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                filters.category === category
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {CATEGORY_META[category].plural}
            </button>
          ))}
        </div>

        {showAdvanced ? (
          <div
            id="advanced-filters"
            className="mt-5 grid animate-fade gap-4 border-t pt-5 sm:grid-cols-2 lg:grid-cols-4"
          >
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
        ) : null}

        {chips.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4">
            <span className="text-xs text-muted-foreground">Active:</span>
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => update(chip.key, "")}
                className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:bg-secondary/70"
              >
                {chip.label}
                <X className="size-3" />
                <span className="sr-only">Remove filter</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-8">
        {error ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={() => load(filters)}>
              <RefreshCw /> Try again
            </Button>
          </div>
        ) : firstLoad ? (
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
            action={{ label: "See all events", href: "/events" }}
          />
        ) : (
          <div className={cn("transition-opacity", updating && "opacity-60")}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                {sorted.length} event{sorted.length === 1 ? "" : "s"} found
                {updating ? (
                  <span className="inline-flex items-center gap-1 text-xs">
                    <Loader2 className="size-3 animate-spin" /> Updating…
                  </span>
                ) : null}
              </p>
              <div className="flex items-center gap-2">
                <Label
                  htmlFor="event-sort"
                  className="text-xs text-muted-foreground"
                >
                  Sort
                </Label>
                <Select
                  value={sort}
                  onValueChange={(value) => setSort(value as SortKey)}
                >
                  <SelectTrigger
                    id="event-sort"
                    size="sm"
                    className="h-9 w-[11.5rem] rounded-lg"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end">
                    {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                      <SelectItem key={key} value={key}>
                        {SORT_LABELS[key]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid animate-fade gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {sorted.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}