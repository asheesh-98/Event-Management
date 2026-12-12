"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  CalendarPlus,
  Copy,
  Loader2,
  MapPin,
  RefreshCw,
  Ticket,
  TicketX,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import type { Booking } from "@/lib/types";
import { apiFetch, ApiClientError } from "@/lib/api-client";
import { downloadEventIcs } from "@/lib/calendar";
import {
  currency,
  formatDateTime,
  formatDay,
  formatTime,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EmptyState } from "@/components/empty-state";
import { EventCover } from "@/components/event-cover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

function canCancel(booking: Booking) {
  return (
    booking.status === "confirmed" &&
    new Date(booking.event.startsAt).getTime() > Date.now()
  );
}

export function BookingsView() {
  const router = useRouter();
  const { user, loading: authLoading, authError, refresh } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    if (!authLoading && !authError && !user)
      router.replace("/login?next=/bookings");
  }, [authLoading, authError, user, router]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ bookings: Booking[] }>("/api/bookings/me");
      setBookings(data.bookings);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        router.replace("/login?next=/bookings");
        return;
      }
      setError(
        err instanceof ApiClientError
          ? err.message
          : "We couldn't load your bookings.",
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  const { upcoming, past } = useMemo(() => {
    const up: Booking[] = [];
    const rest: Booking[] = [];
    bookings.forEach((booking) => {
      const isUpcoming =
        booking.status === "confirmed" &&
        new Date(booking.event.startsAt).getTime() > now;
      if (isUpcoming) up.push(booking);
      else rest.push(booking);
    });
    return { upcoming: up, past: rest };
  }, [bookings, now]);

  async function confirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const result = await apiFetch<{ booking: Booking }>(
        `/api/bookings/${cancelTarget.id}/cancel`,
        { method: "POST" },
      );
      setBookings((prev) =>
        prev.map((b) => (b.id === result.booking.id ? result.booking : b)),
      );
      toast.success("Booking cancelled", {
        description: `${cancelTarget.tickets} seat${
          cancelTarget.tickets === 1 ? "" : "s"
        } returned to ${cancelTarget.event.name}.`,
      });
      setCancelTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not cancel this booking.",
      );
    } finally {
      setCancelling(false);
    }
  }

  const showSkeleton = authLoading || authError || (loading && bookings.length === 0);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 lg:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                Your tickets
              </p>
              <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">
                My bookings
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {bookings.length > 0
                  ? `${bookings.length} booking${bookings.length === 1 ? "" : "s"} in total`
                  : "Everything you've booked, in one place."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/events">Find more events</Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={load}
                disabled={loading}
                aria-label="Refresh bookings"
              >
                <RefreshCw className={cn(loading && "animate-spin")} />
              </Button>
            </div>
          </div>

          {authError ? (
            <div className="mt-8 flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
              <WifiOff className="size-6 text-muted-foreground" />
              <div>
                <p className="font-display text-xl">Couldn&apos;t verify your session</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  We couldn&apos;t reach the server. Your tickets are safe — try
                  again in a moment.
                </p>
              </div>
              <Button variant="outline" onClick={() => refresh()}>
                <RefreshCw /> Retry
              </Button>
            </div>
          ) : error ? (
            <div className="mt-8 flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button variant="outline" onClick={load}>
                <RefreshCw /> Try again
              </Button>
            </div>
          ) : showSkeleton ? (
            <div className="mt-8 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-32 w-full rounded-2xl" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <EmptyState
              className="mt-10"
              icon={<Ticket className="size-5" />}
              title="No tickets yet"
              description="When you book an event, your tickets and details will show up here."
              action={{ label: "Browse events", href: "/events" }}
            />
          ) : (
            <div className="mt-8 space-y-10">
              {upcoming.length > 0 ? (
                <section>
                  <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
                    Upcoming · {upcoming.length}
                  </h2>
                  <div className="space-y-4">
                    {upcoming.map((booking) => (
                      <BookingRow
                        key={booking.id}
                        booking={booking}
                        onCancel={() => setCancelTarget(booking)}
                      />
                    ))}
                  </div>
                </section>
              ) : null}

              {past.length > 0 ? (
                <section>
                  <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
                    Past & cancelled · {past.length}
                  </h2>
                  <div className="space-y-4">
                    {past.map((booking) => (
                      <BookingRow key={booking.id} booking={booking} />
                    ))}
                  </div>
                </section>
              ) : null}
            </div>
          )}
        </div>
      </main>
      <SiteFooter />

      <AlertDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open && !cancelling) setCancelTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelTarget
                ? `${cancelTarget.tickets} ticket${
                    cancelTarget.tickets === 1 ? "" : "s"
                  } for ${cancelTarget.event.name} will be released and your seats returned to availability. This can't be undone.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={cancelling}>
              Keep booking
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmCancel();
              }}
              disabled={cancelling}
            >
              {cancelling ? (
                <>
                  <Loader2 className="animate-spin" /> Cancelling…
                </>
              ) : (
                "Cancel booking"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function BookingRow({
  booking,
  onCancel,
}: {
  booking: Booking;
  onCancel?: () => void;
}) {
  const cancelled = booking.status === "cancelled";
  const cancellable = canCancel(booking);

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(
        `#${booking.id.slice(0, 8).toUpperCase()}`,
      );
      toast.success("Booking reference copied");
    } catch {
      toast.error("Couldn't copy the reference.");
    }
  }

  return (
    <article
      className={cn(
        "overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:shadow-md",
        cancelled && "opacity-75",
      )}
    >
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5">
        <Link
          href={`/events/${booking.event.id}`}
          className="block shrink-0 overflow-hidden rounded-xl"
        >
          <EventCover
            event={booking.event}
            className="h-24 w-full rounded-xl sm:w-40"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              className={cn(
                "border-0",
                cancelled
                  ? "bg-muted text-muted-foreground"
                  : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
              )}
            >
              {cancelled ? "Cancelled" : "Confirmed"}
            </Badge>
            <span className="font-mono text-[0.7rem] tracking-wide text-muted-foreground">
              #{booking.id.slice(0, 8).toUpperCase()}
            </span>
            <button
              type="button"
              onClick={copyReference}
              aria-label="Copy booking reference"
              className="grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <Copy className="size-3.5" />
            </button>
          </div>
          <Link href={`/events/${booking.event.id}`}>
            <h3 className="mt-1.5 font-display text-xl leading-tight text-pretty hover:text-primary">
              {booking.event.name}
            </h3>
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              {formatDay(booking.event.startsAt)} ·{" "}
              {formatTime(booking.event.startsAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" />
              {booking.event.venue}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Booked {formatDateTime(booking.bookedAt)}
          </p>
        </div>

        <div className="flex items-end justify-between gap-4 border-t border-dashed pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:border-l sm:border-dashed sm:pt-0 sm:pl-5">
          <div className="text-left sm:text-right">
            <p className="text-xs text-muted-foreground">
              {booking.tickets} ticket{booking.tickets === 1 ? "" : "s"}
            </p>
            <p className="text-lg font-semibold tabular-nums">
              {currency(booking.totalPrice)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {cancellable ? (
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Add to calendar"
                onClick={() => downloadEventIcs(booking.event)}
              >
                <CalendarPlus />
              </Button>
            ) : null}
            {cancellable && onCancel ? (
              <Button
                variant="outline"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={onCancel}
              >
                <TicketX /> Cancel
              </Button>
            ) : (
              <span className="text-xs text-muted-foreground">
                {cancelled ? "Refunded to availability" : "Event has started"}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}