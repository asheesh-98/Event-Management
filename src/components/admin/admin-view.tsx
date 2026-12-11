"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Armchair,
  CalendarDays,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Ticket,
  Trash2,
  Users,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import type { Event } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { apiFetch, ApiClientError } from "@/lib/api-client";
import {
  currency,
  formatDay,
  formatTime,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EventCover } from "@/components/event-cover";
import { EventFormDialog } from "./event-form-dialog";
import { Badge } from "@/components/ui/badge";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

export function AdminView() {
  const router = useRouter();
  const { user, loading: authLoading, authError, refresh, logout } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Event | null>(null);
  const [seatsTarget, setSeatsTarget] = useState<Event | null>(null);
  const [seatsValue, setSeatsValue] = useState("50");
  const [addingSeats, setAddingSeats] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("date");

  useEffect(() => {
    if (!authLoading && !authError && !user) router.replace("/login?next=/admin");
  }, [authLoading, authError, user, router]);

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
          : "We couldn't load the events.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") load();
  }, [user, load]);

  const stats = useMemo(() => {
    const capacity = events.reduce((sum, e) => sum + e.seatsTotal, 0);
    const available = events.reduce((sum, e) => sum + e.seatsAvailable, 0);
    const sold = capacity - available;
    return {
      events: events.length,
      sold,
      available,
      sellThrough:
        capacity > 0 ? Math.round((sold / capacity) * 100) : 0,
    };
  }, [events]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = events.filter((event) => {
      const matchesTerm =
        !term ||
        [event.name, event.venue, event.code].some((field) =>
          field.toLowerCase().includes(term),
        );
      const matchesCategory =
        category === "all" || event.category === category;
      return matchesTerm && matchesCategory;
    });
    switch (sort) {
      case "price":
        list.sort((a, b) => b.price - a.price);
        break;
      case "seats":
        list.sort((a, b) => a.seatsAvailable - b.seatsAvailable);
        break;
      default:
        list.sort(
          (a, b) =>
            new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
        );
    }
    return list;
  }, [events, search, category, sort]);

  const filtersActive = search.trim() !== "" || category !== "all";

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(event: Event) {
    setEditing(event);
    setFormOpen(true);
  }

  function handleSaved(saved: Event, mode: "create" | "update") {
    setEvents((prev) =>
      mode === "create"
        ? [...prev, saved].sort(
            (a, b) =>
              new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
          )
        : prev.map((e) => (e.id === saved.id ? saved : e)),
    );
  }

  async function addSeats() {
    if (!seatsTarget) return;
    const seats = Number(seatsValue);
    if (!Number.isInteger(seats) || seats < 1) {
      toast.error("Enter a whole number of at least 1.");
      return;
    }
    setAddingSeats(true);
    try {
      const result = await apiFetch<{ event: Event }>(
        `/api/events/${seatsTarget.id}/add-seats`,
        { method: "POST", body: { seats } },
      );
      setEvents((prev) =>
        prev.map((e) => (e.id === result.event.id ? result.event : e)),
      );
      toast.success("Seats added", {
        description: `${seats} seats added to ${result.event.name}.`,
      });
      setSeatsTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not add seats.",
      );
    } finally {
      setAddingSeats(false);
    }
  }

  async function deleteEvent() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch<{ ok: boolean }>(`/api/events/${deleteTarget.id}`, {
        method: "DELETE",
      });
      setEvents((prev) => prev.filter((e) => e.id !== deleteTarget.id));
      toast.success("Event deleted", {
        description: deleteTarget.name,
      });
      setDeleteTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete the event.",
      );
    } finally {
      setDeleting(false);
    }
  }

  if (!authLoading && authError && !user) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex flex-1 items-center justify-center px-5 py-20">
          <div className="max-w-sm text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <WifiOff className="size-5" />
            </div>
            <h1 className="mt-4 font-display text-3xl">
              Couldn&apos;t verify your session
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              We couldn&apos;t reach the server to confirm your sign-in. Your
              session is still saved — check your connection and try again.
            </p>
            <Button className="mt-6" onClick={() => refresh()}>
              <RefreshCw /> Retry
            </Button>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!authLoading && user && user.role !== "admin") {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex flex-1 items-center justify-center px-5 py-20">
          <div className="max-w-sm text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <LayoutDashboard className="size-5" />
            </div>
            <h1 className="mt-4 font-display text-3xl">
              Organiser access only
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              This console is for event organisers. You&apos;re signed in as an
              attendee — switch accounts to manage events.
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button
                onClick={() => {
                  logout();
                  router.push("/login?next=/admin");
                }}
              >
                Sign in as organiser
              </Button>
              <Button variant="outline" asChild>
                <Link href="/events">Back to events</Link>
              </Button>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                Organiser console
              </p>
              <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">
                Your events
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Publish events, top up seats and keep everything on sale.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={load}
                disabled={loading}
                aria-label="Refresh events"
              >
                <RefreshCw className={cn(loading && "animate-spin")} />
              </Button>
              <Button onClick={openCreate}>
                <Plus /> New event
              </Button>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={<CalendarDays />}
              label="Upcoming events"
              value={stats.events}
            />
            <StatCard
              icon={<Ticket />}
              label="Seats sold"
              value={stats.sold}
            />
            <StatCard
              icon={<Users />}
              label="Seats available"
              value={stats.available}
            />
            <StatCard
              icon={<LayoutDashboard />}
              label="Sell-through"
              value={`${stats.sellThrough}%`}
            />
          </div>

          <div className="mt-10">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-muted-foreground">
                On sale now
              </h2>
              {!loading ? (
                <span className="text-xs text-muted-foreground">
                  {filtersActive
                    ? `${visible.length} of ${events.length}`
                    : `${events.length} event${events.length === 1 ? "" : "s"}`}
                </span>
              ) : null}
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, venue or code"
                  aria-label="Search your events"
                  className="h-10 pl-9"
                />
              </div>
              <div className="flex items-center gap-2">
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger
                    className="h-10 w-[9.5rem]"
                    aria-label="Filter by category"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end">
                    <SelectItem value="all">All categories</SelectItem>
                    {CATEGORIES.map((value) => (
                      <SelectItem key={value} value={value}>
                        {CATEGORY_META[value].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={sort} onValueChange={setSort}>
                  <SelectTrigger
                    className="h-10 w-[8.5rem]"
                    aria-label="Sort events"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end">
                    <SelectItem value="date">Soonest</SelectItem>
                    <SelectItem value="price">Price</SelectItem>
                    <SelectItem value="seats">Seats left</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {error ? (
              <div className="mt-4 flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
                <p className="text-sm text-muted-foreground">{error}</p>
                <Button variant="outline" onClick={load}>
                  <RefreshCw /> Try again
                </Button>
              </div>
            ) : authLoading || loading ? (
              <div className="mt-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 w-full rounded-2xl" />
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
                <div className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
                  <CalendarDays className="size-5" />
                </div>
                <h3 className="mt-4 font-display text-2xl">
                  No events on sale
                </h3>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  Publish your first event to start selling tickets.
                </p>
                <Button className="mt-6" onClick={openCreate}>
                  <Plus /> Create an event
                </Button>
              </div>
            ) : visible.length === 0 ? (
              <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
                <div className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
                  <Search className="size-5" />
                </div>
                <h3 className="mt-4 font-display text-2xl">
                  No events match
                </h3>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  Try another search term or category, or clear the filters.
                </p>
                <Button
                  variant="outline"
                  className="mt-6"
                  onClick={() => {
                    setSearch("");
                    setCategory("all");
                  }}
                >
                  Clear filters
                </Button>
              </div>
            ) : (
              <div className="mt-4 overflow-hidden rounded-2xl border bg-card shadow-sm">
                <div className="divide-y">
                  {visible.map((event) => {
                    const pct = Math.min(
                      100,
                      Math.round(
                        ((event.seatsTotal - event.seatsAvailable) /
                          Math.max(1, event.seatsTotal)) *
                          100,
                      ),
                    );
                    const soldOut = event.seatsAvailable <= 0;
                    const low = !soldOut && event.seatsAvailable <= 10;
                    return (
                    <div
                      key={event.id}
                      className="flex flex-col gap-4 p-4 transition-colors hover:bg-secondary/30 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <EventCover
                          event={event}
                          compact
                          className="size-16 shrink-0 rounded-xl"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[0.7rem] tracking-wide text-muted-foreground">
                              {event.code}
                            </span>
                            <Badge
                              className={cn(
                                "border-0",
                                CATEGORY_META[event.category].badge,
                              )}
                            >
                              {CATEGORY_META[event.category].label}
                            </Badge>
                            {soldOut ? (
                              <Badge className="border-0 bg-destructive/10 text-destructive">
                                Sold out
                              </Badge>
                            ) : low ? (
                              <Badge className="border-0 bg-primary/12 text-primary">
                                Low stock
                              </Badge>
                            ) : null}
                          </div>
                          <p className="mt-0.5 truncate font-medium">
                            {event.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {formatDay(event.startsAt)} ·{" "}
                            {formatTime(event.startsAt)} · {event.venue}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-6 sm:justify-end">
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">
                            From
                          </p>
                          <p className="text-sm font-semibold tabular-nums">
                            {currency(event.price)}
                          </p>
                        </div>

                        <div className="w-32">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Seats</span>
                            <span className="font-medium tabular-nums">
                              {event.seatsAvailable}/{event.seatsTotal}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                soldOut ? "bg-destructive" : "bg-primary",
                              )}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Actions for ${event.name}`}
                            >
                              <MoreHorizontal />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem onSelect={() => openEdit(event)}>
                              <Pencil /> Edit event
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => {
                                setSeatsValue("50");
                                setSeatsTarget(event);
                              }}
                            >
                              <Armchair /> Add seats
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link
                                href={`/events/${event.id}`}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <ExternalLink /> View public page
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              variant="destructive"
                              onSelect={() => setDeleteTarget(event)}
                            >
                              <Trash2 /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />

      <EventFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        event={editing}
        onSaved={handleSaved}
      />

      <Dialog
        open={seatsTarget !== null}
        onOpenChange={(open) => {
          if (!open && !addingSeats) setSeatsTarget(null);
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              Add seats
            </DialogTitle>
            <DialogDescription>
              {seatsTarget
                ? `${seatsTarget.name} currently has ${seatsTarget.seatsAvailable} of ${seatsTarget.seatsTotal} seats available.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="add-seats">Seats to add</Label>
              <Input
                id="add-seats"
                type="number"
                inputMode="numeric"
                min={1}
                value={seatsValue}
                onChange={(e) => setSeatsValue(e.target.value)}
              />
            </div>
            <Button
              className="w-full"
              onClick={addSeats}
              disabled={addingSeats}
            >
              {addingSeats ? (
                <>
                  <Loader2 className="animate-spin" /> Adding…
                </>
              ) : (
                <>
                  <Plus /> Add seats
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this event?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget
                ? `${deleteTarget.name} will be removed from sale. Events with existing bookings can't be deleted.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Keep event</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                deleteEvent();
              }}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 className="animate-spin" /> Deleting…
                </>
              ) : (
                "Delete event"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
}) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center gap-2 text-muted-foreground">
        <span className="grid size-8 place-items-center rounded-full bg-secondary [&_svg]:size-4">
          {icon}
        </span>
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="mt-3 font-display text-4xl leading-none tabular-nums">
        {typeof value === "number" ? value.toLocaleString("en-IN") : value}
      </p>
    </div>
  );
}