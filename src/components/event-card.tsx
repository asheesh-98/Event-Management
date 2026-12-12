"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import type { Event } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { currency, formatDay, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EventCover } from "./event-cover";
import { BookDialog } from "./book-dialog";

export function EventCard({ event }: { event: Event }) {
  const [current, setCurrent] = useState(event);
  const [open, setOpen] = useState(false);
  const [now] = useState(() => Date.now());

  useEffect(() => setCurrent(event), [event]);

  const meta = CATEGORY_META[current.category];
  const soldOut = current.seatsAvailable <= 0;
  const started = new Date(current.startsAt).getTime() <= now;
  const disabled = soldOut || started;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10">
      <Link
        href={`/events/${current.id}`}
        className="block outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        aria-label={current.name}
      >
        <EventCover event={current} className="aspect-[16/10]">
          <Badge
            className={cn(
              "absolute top-4 left-4 border-0 backdrop-blur-sm",
              meta.badge,
            )}
          >
            {meta.label}
          </Badge>
          {soldOut ? (
            <Badge className="absolute top-4 right-4 border-0 bg-black/70 text-white backdrop-blur-sm">
              Sold out
            </Badge>
          ) : null}
        </EventCover>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <CalendarDays className="size-3.5" />
          <span>
            {formatDay(current.startsAt)} · {formatTime(current.startsAt)}
          </span>
        </div>
        <Link href={`/events/${current.id}`} className="mt-1.5">
          <h3 className="font-display text-2xl leading-[1.1] tracking-tight text-pretty transition-colors group-hover:text-primary">
            {current.name}
          </h3>
        </Link>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" />
          <span className="line-clamp-1">{current.venue}</span>
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-[0.7rem] tracking-wide text-muted-foreground uppercase">
              From
            </p>
            <p className="text-lg font-semibold tabular-nums">
              {currency(current.price)}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Button
              size="sm"
              variant={disabled ? "secondary" : "default"}
              disabled={disabled}
              onClick={() => setOpen(true)}
              aria-label={`Book tickets for ${current.name}`}
              className="min-w-[88px]"
            >
              {started ? "Started" : soldOut ? "Sold out" : "Book"}
            </Button>
            <span
              className={cn(
                "text-[0.7rem] text-muted-foreground",
                !soldOut && current.seatsAvailable <= 10 && "text-primary",
              )}
            >
              {soldOut
                ? "No seats left"
                : current.seatsAvailable <= 10
                  ? `Only ${current.seatsAvailable} left`
                  : `${current.seatsAvailable} seats`}
            </span>
          </div>
        </div>
      </div>

      <BookDialog
        event={current}
        open={open}
        onOpenChange={setOpen}
        onBooked={setCurrent}
      />
    </article>
  );
}