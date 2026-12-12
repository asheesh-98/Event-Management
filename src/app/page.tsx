import { asc, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import type { Category } from "@/lib/validation";
import { LumaLanding, type LandingEvent } from "@/components/landing/luma-landing";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let upcoming: LandingEvent[] = [];
  try {
    const rows = await db
      .select({
        id: events.id,
        name: events.name,
        venue: events.venue,
        category: events.category,
        seatsAvailable: events.seatsAvailable,
      })
      .from(events)
      .where(gte(events.startsAt, new Date()))
      .orderBy(asc(events.startsAt));

    upcoming = rows.map((row) => ({
      id: row.id,
      name: row.name,
      venue: row.venue,
      category: row.category as Category,
      seatsAvailable: row.seatsAvailable,
    }));
  } catch {
    upcoming = [];
  }

  return <LumaLanding events={upcoming} />;
}
