import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import type { Event } from "@/lib/types";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EventDetailView } from "@/components/event-detail-view";
import { currency, formatFullDate } from "@/lib/format";

export const dynamic = "force-dynamic";

async function getEvent(id: string): Promise<Event | null> {
  try {
    const [row] = await db
      .select()
      .from(events)
      .where(eq(events.id, id))
      .limit(1);
    if (!row) return null;
    return JSON.parse(JSON.stringify(row)) as Event;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event) return { title: "Event not found" };
  return {
    title: event.name,
    description: `${formatFullDate(event.startsAt)} at ${event.venue}. Tickets from ${currency(event.price)}.`,
  };
}

export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event) notFound();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <EventDetailView event={event} />
      </main>
      <SiteFooter />
    </div>
  );
}