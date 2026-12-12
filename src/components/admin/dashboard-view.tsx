"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  IndianRupee,
  RefreshCw,
  Ticket,
  TrendingUp,
  Users,
} from "lucide-react";
import type { AdminOverview } from "@/lib/types";
import { apiFetch, ApiClientError } from "@/lib/api-client";
import { currency, formatDateTime, initials } from "@/lib/format";
import { CATEGORY_META } from "@/lib/categories";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader, StatCard } from "./page-header";

export function DashboardView() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await apiFetch<AdminOverview>("/api/admin/overview");
      setData(result);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "We couldn't load your dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(() => {
    setLoading(true);
    void load();
  }, [load]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-72 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-20 text-center">
        <p className="text-sm text-muted-foreground">
          {error ?? "No data available."}
        </p>
        <Button variant="outline" className="mt-4" onClick={refresh}>
          <RefreshCw /> Try again
        </Button>
      </div>
    );
  }

  const { totals, recentBookings, topEvents } = data;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Dashboard"
        title="Overview"
        description="A live read on how your catalogue is selling."
        actions={
          <Button variant="outline" size="sm" onClick={refresh}>
            <RefreshCw /> Refresh
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<IndianRupee />}
          label="Revenue"
          value={currency(totals.revenue)}
          hint={`${totals.confirmedBookings} confirmed bookings`}
          tone="positive"
        />
        <StatCard
          icon={<Ticket />}
          label="Tickets sold"
          value={totals.ticketsSold}
          hint={`${totals.cancelledBookings} cancelled`}
          tone="primary"
        />
        <StatCard
          icon={<CalendarDays />}
          label="Events"
          value={totals.events}
          hint={`${totals.upcoming} upcoming`}
        />
        <StatCard
          icon={<Users />}
          label="Attendees"
          value={totals.customers}
          hint="Have booked at least once"
        />
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-primary" />
            <h2 className="text-sm font-semibold">Sell-through</h2>
          </div>
          <span className="font-display text-2xl tabular-nums">
            {totals.sellThrough}%
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${Math.min(100, totals.sellThrough)}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {totals.ticketsSold.toLocaleString("en-IN")} of{" "}
          {totals.capacity.toLocaleString("en-IN")} seats sold ·{" "}
          {totals.seatsAvailable.toLocaleString("en-IN")} still available
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <h2 className="text-sm font-semibold">Recent bookings</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/bookings">
                View all <ArrowUpRight />
              </Link>
            </Button>
          </div>
          {recentBookings.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-muted-foreground">
              No bookings yet.
            </div>
          ) : (
            <ul className="divide-y">
              {recentBookings.map((booking) => (
                <li
                  key={booking.id}
                  className="flex items-center gap-3 px-5 py-3"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold">
                    {initials(booking.user.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {booking.user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {booking.event.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={cn(
                        "text-sm font-semibold tabular-nums",
                        booking.status === "cancelled" &&
                          "text-muted-foreground line-through",
                      )}
                    >
                      {currency(booking.totalPrice)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {booking.status === "cancelled"
                        ? "Cancelled"
                        : `${booking.tickets} ticket${booking.tickets === 1 ? "" : "s"}`}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <h2 className="text-sm font-semibold">Top events</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/events">
                Manage <ArrowUpRight />
              </Link>
            </Button>
          </div>
          {topEvents.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-muted-foreground">
              Publish an event to see it here.
            </div>
          ) : (
            <ul className="divide-y">
              {topEvents.map((event) => {
                const sold = event.seatsTotal - event.seatsAvailable;
                const pct = Math.min(
                  100,
                  Math.round((sold / Math.max(1, event.seatsTotal)) * 100),
                );
                return (
                  <li key={event.id} className="px-5 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {event.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          <span className="font-mono">{event.code}</span> ·{" "}
                          {formatDateTime(event.startsAt)}
                        </p>
                      </div>
                      <Badge
                        className={cn(
                          "shrink-0 border-0",
                          CATEGORY_META[event.category].badge,
                        )}
                      >
                        {CATEGORY_META[event.category].label}
                      </Badge>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-24 text-right text-xs text-muted-foreground tabular-nums">
                        {sold}/{event.seatsTotal}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
