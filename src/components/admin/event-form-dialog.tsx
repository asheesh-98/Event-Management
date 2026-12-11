"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Event } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { apiFetch, ApiClientError } from "@/lib/api-client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const TZ = "Asia/Kolkata";

function toDateTimeLocal(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

function defaultStart(): string {
  const date = new Date();
  date.setDate(date.getDate() + 14);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}T19:00`;
}

type FormState = {
  name: string;
  code: string;
  category: string;
  venue: string;
  startsAt: string;
  price: string;
  seatsTotal: string;
  imageUrl: string;
  description: string;
};

function initialForm(event: Event | null): FormState {
  if (!event) {
    return {
      name: "",
      code: "",
      category: "concert",
      venue: "",
      startsAt: defaultStart(),
      price: "",
      seatsTotal: "",
      imageUrl: "",
      description: "",
    };
  }
  return {
    name: event.name,
    code: event.code,
    category: event.category,
    venue: event.venue,
    startsAt: toDateTimeLocal(event.startsAt),
    price: String(event.price),
    seatsTotal: String(event.seatsTotal),
    imageUrl: event.imageUrl ?? "",
    description: event.description,
  };
}

export function EventFormDialog({
  open,
  onOpenChange,
  event,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: Event | null;
  onSaved: (event: Event, mode: "create" | "update") => void;
}) {
  const [form, setForm] = useState<FormState>(initialForm(event));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(initialForm(event));
      setError(null);
    }
  }, [open, event]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (form.name.trim().length < 3) return setError("Add an event name.");
    if (!/^[A-Za-z0-9-]{3,24}$/.test(form.code.trim())) {
      return setError(
        "Use an event code of 3–24 letters, numbers or dashes.",
      );
    }
    if (!form.venue.trim()) return setError("Add a venue.");
    if (!form.startsAt) return setError("Choose a date and time.");
    if (form.price === "" || Number(form.price) < 0) {
      return setError("Enter a valid ticket price.");
    }
    if (!form.seatsTotal || Number(form.seatsTotal) < 1) {
      return setError("Enter at least 1 seat.");
    }

    const payload = {
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      category: form.category,
      venue: form.venue.trim(),
      startsAt:
        form.startsAt.length === 16
          ? `${form.startsAt}:00+05:30`
          : form.startsAt,
      price: Number(form.price),
      seatsTotal: Number(form.seatsTotal),
      imageUrl: form.imageUrl.trim(),
      description: form.description.trim(),
    };

    setSubmitting(true);
    try {
      const result = await apiFetch<{ event: Event }>(
        event ? `/api/events/${event.id}` : "/api/events",
        { method: event ? "PUT" : "POST", body: payload },
      );
      onSaved(result.event, event ? "update" : "create");
      toast.success(event ? "Event updated" : "Event published", {
        description: result.event.name,
      });
      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not save the event. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {event ? "Edit event" : "New event"}
          </DialogTitle>
          <DialogDescription>
            {event
              ? "Update the details. Changing total seats adjusts availability."
              : "Publish a new event and start selling tickets."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="event-name">Event name</Label>
              <Input
                id="event-name"
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="Nova Sound — Live in Mumbai"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-code">Event code</Label>
              <Input
                id="event-code"
                value={form.code}
                onChange={(e) => update("code", e.target.value.toUpperCase())}
                placeholder="NOVA24"
                className="font-mono tracking-wide uppercase"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-category">Category</Label>
              <Select
                value={form.category}
                onValueChange={(value) => update("category", value)}
              >
                <SelectTrigger id="event-category" className="w-full">
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {CATEGORY_META[category].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="event-venue">Venue</Label>
              <Input
                id="event-venue"
                value={form.venue}
                onChange={(e) => update("venue", e.target.value)}
                placeholder="Mahalaxmi Racecourse, Mumbai"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-start">Date & time (IST)</Label>
              <Input
                id="event-start"
                type="datetime-local"
                value={form.startsAt}
                onChange={(e) => update("startsAt", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-price">Ticket price (₹)</Label>
              <Input
                id="event-price"
                type="number"
                inputMode="numeric"
                min={0}
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                placeholder="2499"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-seats">Total seats</Label>
              <Input
                id="event-seats"
                type="number"
                inputMode="numeric"
                min={1}
                value={form.seatsTotal}
                onChange={(e) => update("seatsTotal", e.target.value)}
                placeholder="500"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="event-image">Cover image URL (optional)</Label>
              <Input
                id="event-image"
                type="url"
                value={form.imageUrl}
                onChange={(e) => update("imageUrl", e.target.value)}
                placeholder="https://…"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="event-description">Description</Label>
              <Textarea
                id="event-description"
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="What can people expect? Line-up, schedule, house rules…"
                rows={4}
              />
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" /> Saving…
                </>
              ) : event ? (
                "Save changes"
              ) : (
                "Publish event"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}