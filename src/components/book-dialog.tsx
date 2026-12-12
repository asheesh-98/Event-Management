"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarDays,
  Loader2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import { toast } from "sonner";
import type { Event } from "@/lib/types";
import { currency, formatDay, formatTime } from "@/lib/format";
import { apiFetch, ApiClientError } from "@/lib/api-client";
import { useAuth } from "./providers/auth-provider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function BookDialog({
  event,
  open,
  onOpenChange,
  onBooked,
}: {
  event: Event;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBooked: (event: Event) => void;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now] = useState(() => Date.now());

  const maxTickets = Math.max(1, Math.min(20, event.seatsAvailable));
  const soldOut = event.seatsAvailable <= 0;
  const started = new Date(event.startsAt).getTime() <= now;
  const total = event.price * tickets;

  useEffect(() => {
    if (open) {
      setTickets(1);
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    setTickets((current) => Math.min(current, maxTickets));
  }, [maxTickets]);

  async function handleBook() {
    setSubmitting(true);
    setError(null);
    try {
      const result = await apiFetch<{ booking: { event: Event } }>(
        `/api/events/${event.id}/book`,
        { method: "POST", body: { tickets } },
      );
      onBooked(result.booking.event);
      onOpenChange(false);
      toast.success("Booking confirmed", {
        description: `${tickets} × ${event.name}. See it in My bookings.`,
        action: { label: "View", onClick: () => router.push("/bookings") },
      });
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not complete the booking. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0">
        <div className="space-y-1 p-6 pb-0">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl leading-tight">
              Book your seats
            </DialogTitle>
            <DialogDescription>{event.name}</DialogDescription>
          </DialogHeader>
        </div>

        {!user ? (
          <div className="space-y-5 p-6 pt-4">
            <div className="rounded-xl border bg-muted/50 p-4 text-sm text-muted-foreground">
              Sign in to reserve seats and manage your booking later.
            </div>
            <div className="grid gap-2">
              <Button asChild>
                <Link href={`/login?next=/events/${event.id}`}>
                  Sign in to book
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/register">Create an account</Link>
              </Button>
            </div>
          </div>
        ) : (
          <form
            className="space-y-5 p-6 pt-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!submitting && !soldOut && !started) handleBook();
            }}
          >
            <div className="space-y-2 rounded-xl border bg-muted/40 p-4 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <CalendarDays className="size-4" />
                <span>
                  {formatDay(event.startsAt)} · {formatTime(event.startsAt)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="size-4" />
                <span className="line-clamp-1">{event.venue}</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Tickets</p>
                <p className="text-xs text-muted-foreground">
                  {currency(event.price)} each · up to {maxTickets}
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-full border p-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="rounded-full"
                  aria-label="Remove one ticket"
                  disabled={tickets <= 1 || submitting}
                  onClick={() => setTickets((t) => Math.max(1, t - 1))}
                >
                  <Minus />
                </Button>
                <span className="w-8 text-center text-sm font-semibold tabular-nums">
                  {tickets}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="rounded-full"
                  aria-label="Add one ticket"
                  disabled={tickets >= maxTickets || submitting}
                  onClick={() =>
                    setTickets((t) => Math.min(maxTickets, t + 1))
                  }
                >
                  <Plus />
                </Button>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border bg-muted/30 px-4 py-3 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>
                  {currency(event.price)} × {tickets} ticket
                  {tickets === 1 ? "" : "s"}
                </span>
                <span className="tabular-nums">{currency(total)}</span>
              </div>
              <div className="flex items-center justify-between font-medium">
                <span>Total</span>
                <span className="font-display text-3xl leading-none tabular-nums">
                  {currency(total)}
                </span>
              </div>
            </div>

            <p className="flex items-start gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
              Free cancellation until the event starts. Your seats return to
              availability instantly.
            </p>

            {error ? (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={submitting || soldOut || started}
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" /> Confirming…
                </>
              ) : started ? (
                "Event has started"
              ) : soldOut ? (
                "Sold out"
              ) : (
                <>
                  <Ticket /> Confirm booking
                </>
              )}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              {event.seatsAvailable} seat
              {event.seatsAvailable === 1 ? "" : "s"} currently available
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}