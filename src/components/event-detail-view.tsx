"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CalendarPlus,
  Clock,
  Hash,
  MapPin,
  Share2,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import type { Event } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { downloadEventIcs } from "@/lib/calendar";
import {
  currency,
  formatFullDate,
  formatTime,
  startsIn,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { EventCover } from "./event-cover";
import { BookDialog } from "./book-dialog";

export function EventDetailView({ event }: { event: Event }) {
  const [current, setCurrent] = useState(event);
  const [open, setOpen] = useState(false);
  const [now] = useState(() => Date.now());

  const meta = CATEGORY_META[current.category];
  const soldOut = current.seatsAvailable <= 0;
  const started = new Date(current.startsAt).getTime() <= now;
  const disabled = soldOut || started;
  const sold = Math.max(0, current.seatsTotal - current.seatsAvailable);
  const soldPct = Math.min(
    100,
    Math.round((sold / Math.max(1, current.seatsTotal)) * 100),
  );

  async function shareEvent() {
    const url = window.location.href;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: current.name, url });
        return;
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied", {
        description: "Share this event with friends.",
      });
    } catch {
      toast.error("Couldn't copy the link.");
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:py-12">
      <Button
        variant="ghost"
        size="sm"
        asChild
        className="-ml-2 mb-6 rounded-full text-muted-foreground"
      >
        <Link href="/events">
          <ArrowLeft /> All events
        </Link>
      </Button>

      <div className="grid gap-10 lg:grid-cols-[1.55fr_1fr] lg:gap-14">
        <div>
          <EventCover
            event={current}
            className="aspect-[16/10] rounded-3xl border shadow-sm"
          >
            <Badge
              className={cn(
                "absolute top-5 left-5 border-0 backdrop-blur-sm",
                meta.badge,
              )}
            >
              {meta.label}
            </Badge>
            <div className="absolute bottom-5 left-5 text-white">
              <p className="text-xs font-medium tracking-wide text-white/80">
                {startsIn(current.startsAt)}
              </p>
            </div>
          </EventCover>

          <div className="mt-8">
            <h1 className="font-display text-[clamp(2.4rem,5vw,3.75rem)] leading-[0.95] tracking-tight text-balance">
              {current.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4" />
                {formatFullDate(current.startsAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4" />
                {formatTime(current.startsAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" />
                {current.venue}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={shareEvent}
              >
                <Share2 /> Share
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => downloadEventIcs(current)}
              >
                <CalendarPlus /> Add to calendar
              </Button>
            </div>

            <Separator className="my-8" />

            <h2 className="font-display text-2xl">About this event</h2>
            <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-pretty text-muted-foreground">
              {current.description ||
                "More details for this event will be shared closer to the date."}
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <DetailRow
                icon={<CalendarDays />}
                label="Date"
                value={formatFullDate(current.startsAt)}
              />
              <DetailRow
                icon={<Clock />}
                label="Doors"
                value={`${formatTime(current.startsAt)} onwards`}
              />
              <DetailRow
                icon={<MapPin />}
                label="Venue"
                value={current.venue}
              />
              <DetailRow
                icon={<Hash />}
                label="Event code"
                value={current.code}
                mono
              />
              <DetailRow
                icon={<Users />}
                label="Capacity"
                value={`${current.seatsTotal} seats`}
              />
              <DetailRow
                icon={<Ticket />}
                label="Category"
                value={meta.label}
              />
            </div>
          </div>
        </div>

        <aside>
          <div className="sticky top-24 rounded-2xl border bg-card p-6 shadow-sm">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs tracking-wide text-muted-foreground uppercase">
                  Tickets from
                </p>
                <p className="font-display text-4xl leading-none tabular-nums">
                  {currency(current.price)}
                </p>
              </div>
              <Badge
                variant="secondary"
                className={cn(
                  "border-0",
                  soldOut
                    ? "bg-destructive/10 text-destructive"
                    : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
                )}
              >
                {soldOut
                  ? "Sold out"
                  : `${current.seatsAvailable} left`}
              </Badge>
            </div>

            <Separator className="my-5" />

            <div className="mb-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{soldPct}% booked</span>
                <span>{current.seatsAvailable} seats left</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-500",
                    soldOut ? "bg-destructive" : "bg-primary",
                  )}
                  style={{ width: `${soldPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 size-4 text-muted-foreground" />
                <div>
                  <p className="font-medium">{formatFullDate(current.startsAt)}</p>
                  <p className="text-muted-foreground">
                    Starts at {formatTime(current.startsAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 text-muted-foreground" />
                <div>
                  <p className="font-medium">{current.venue}</p>
                  <p className="text-muted-foreground">Doors open early</p>
                </div>
              </div>
            </div>

            <Button
              size="lg"
              className="mt-6 w-full"
              disabled={disabled}
              onClick={() => setOpen(true)}
            >
              {started ? (
                "Event has started"
              ) : soldOut ? (
                "Sold out"
              ) : (
                <>
                  <Ticket /> Book tickets
                </>
              )}
            </Button>

            <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
              Free cancellation until the event starts. Your seats return to
              availability instantly.
            </p>
          </div>
        </aside>
      </div>

      <div className="h-20 lg:hidden" />

      {!disabled ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 backdrop-blur-xl lg:hidden">
          <div className="pb-safe mx-auto flex w-full max-w-6xl items-center gap-3 px-5 pt-3 sm:px-8">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold tabular-nums">
                {currency(current.price)}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  / ticket
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                {current.seatsAvailable} seats left · {startsIn(current.startsAt)}
              </p>
            </div>
            <Button size="lg" onClick={() => setOpen(true)}>
              <Ticket /> Book tickets
            </Button>
          </div>
        </div>
      ) : null}

      <BookDialog
        event={current}
        open={open}
        onOpenChange={setOpen}
        onBooked={setCurrent}
      />
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
  mono,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-muted-foreground [&_svg]:size-4">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p
          className={cn(
            "truncate text-sm font-medium",
            mono && "font-mono tracking-wide",
          )}
        >
          {value}
        </p>
      </div>
    </div>
  );
}