"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Ban,
  Loader2,
  MoreHorizontal,
  RefreshCw,
  Search,
  Ticket,
  TicketCheck,
  TicketX,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import type { AdminBooking } from "@/lib/types";
import { apiFetch, ApiClientError } from "@/lib/api-client";
import { currency, formatDateTime, formatDay, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { PageHeader, StatCard } from "./page-header";

function reference(id: string) {
  return `#${id.slice(0, 8).toUpperCase()}`;
}

export function BookingsAdminView() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [cancelTarget, setCancelTarget] = useState<AdminBooking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ bookings: AdminBooking[] }>(
        "/api/admin/bookings",
      );
      setBookings(data.bookings);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "We couldn't load the bookings.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === "confirmed");
    const cancelled = bookings.filter((b) => b.status === "cancelled");
    return {
      total: bookings.length,
      confirmed: confirmed.length,
      cancelled: cancelled.length,
      revenue: confirmed.reduce((sum, b) => sum + b.totalPrice, 0),
    };
  }, [bookings]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return bookings.filter((booking) => {
      const matchesTerm =
        !term ||
        [booking.user.name, booking.user.email, booking.event.name, booking.id]
          .join(" ")
          .toLowerCase()
          .includes(term);
      const matchesStatus = status === "all" || booking.status === status;
      return matchesTerm && matchesStatus;
    });
  }, [bookings, search, status]);

  async function cancelBooking() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await apiFetch(`/api/admin/bookings/${cancelTarget.id}/cancel`, {
        method: "POST",
      });
      setBookings((prev) =>
        prev.map((b) =>
          b.id === cancelTarget.id ? { ...b, status: "cancelled" } : b,
        ),
      );
      toast.success("Booking cancelled", {
        description: `${cancelTarget.tickets} seat${
          cancelTarget.tickets === 1 ? "" : "s"
        } returned to ${cancelTarget.event.name}.`,
      });
      setCancelTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not cancel the booking.",
      );
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Orders"
        title="Bookings"
        description="Every ticket sold across your catalogue, newest first."
        actions={
          <Button variant="outline" size="sm" onClick={load}>
            <RefreshCw /> Refresh
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<Ticket />} label="Bookings" value={stats.total} />
        <StatCard
          icon={<TicketCheck />}
          label="Confirmed"
          value={stats.confirmed}
          tone="positive"
        />
        <StatCard icon={<TicketX />} label="Cancelled" value={stats.cancelled} />
        <StatCard
          icon={<Wallet />}
          label="Revenue"
          value={currency(stats.revenue)}
          tone="primary"
        />
      </div>

      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search attendee, event or reference"
              aria-label="Search bookings"
              className="h-10 pl-9"
            />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger
              className="h-10 w-[10.5rem]"
              aria-label="Filter by status"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {error ? (
          <div className="mt-4 flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={load}>
              <RefreshCw /> Try again
            </Button>
          </div>
        ) : loading ? (
          <div className="mt-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-2xl" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
            <div className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <Ticket className="size-5" />
            </div>
            <h3 className="mt-4 font-display text-2xl">
              {bookings.length === 0 ? "No bookings yet" : "No bookings match"}
            </h3>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              {bookings.length === 0
                ? "When attendees book your events, their orders appear here."
                : "Try another search term or status."}
            </p>
            {bookings.length > 0 ? (
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => {
                  setSearch("");
                  setStatus("all");
                }}
              >
                Clear filters
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 overflow-hidden rounded-2xl border bg-card shadow-sm">
            <div className="hidden grid-cols-[1.6fr_1.6fr_0.7fr_0.9fr_0.8fr_auto] gap-4 border-b bg-muted/40 px-5 py-2.5 text-[0.7rem] font-semibold tracking-wide text-muted-foreground uppercase md:grid">
              <span>Attendee</span>
              <span>Event</span>
              <span className="text-right">Tickets</span>
              <span className="text-right">Total</span>
              <span className="text-right">Status</span>
              <span />
            </div>
            <div className="divide-y">
              {visible.map((booking) => {
                const cancelled = booking.status === "cancelled";
                return (
                  <div
                    key={booking.id}
                    className="grid gap-3 p-4 transition-colors hover:bg-secondary/30 md:grid-cols-[1.6fr_1.6fr_0.7fr_0.9fr_0.8fr_auto] md:items-center md:gap-4 md:px-5 md:py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold">
                        {initials(booking.user.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {booking.user.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {booking.user.email}
                        </p>
                      </div>
                    </div>

                    <div className="min-w-0">
                      <Link
                        href={`/events/${booking.event.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="truncate text-sm font-medium hover:underline"
                      >
                        {booking.event.name}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        {formatDay(booking.event.startsAt)} ·{" "}
                        <span className="font-mono">{reference(booking.id)}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between md:block md:text-right">
                      <span className="text-xs text-muted-foreground md:hidden">
                        Tickets
                      </span>
                      <span className="text-sm tabular-nums">
                        {booking.tickets}
                      </span>
                    </div>

                    <div className="flex items-center justify-between md:block md:text-right">
                      <span className="text-xs text-muted-foreground md:hidden">
                        Total
                      </span>
                      <span className="text-sm font-semibold tabular-nums">
                        {currency(booking.totalPrice)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between md:justify-end">
                      <span className="text-xs text-muted-foreground md:hidden">
                        Status
                      </span>
                      <Badge
                        className={cn(
                          "border-0",
                          cancelled
                            ? "bg-secondary text-muted-foreground"
                            : "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
                        )}
                      >
                        {cancelled ? "Cancelled" : "Confirmed"}
                      </Badge>
                    </div>

                    <div className="flex justify-end">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Actions for ${reference(booking.id)}`}
                          >
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/events/${booking.event.id}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <Ticket /> View event
                            </Link>
                          </DropdownMenuItem>
                          {!cancelled ? (
                            <DropdownMenuItem
                              variant="destructive"
                              onSelect={() => setCancelTarget(booking)}
                            >
                              <Ban /> Cancel booking
                            </DropdownMenuItem>
                          ) : null}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <p className="text-xs text-muted-foreground md:col-span-6 md:hidden">
                      Booked {formatDateTime(booking.bookedAt)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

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
                ? `${reference(cancelTarget.id)} for ${cancelTarget.user.name} will be cancelled and ${cancelTarget.tickets} seat${
                    cancelTarget.tickets === 1 ? "" : "s"
                  } returned to ${cancelTarget.event.name}. This can't be undone.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={cancelling}>Keep booking</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                cancelBooking();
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
