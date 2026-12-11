import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { bookings, events } from "@/lib/db/schema";
import { handleError, requireAdmin } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    const [eventRows, bookingRows] = await Promise.all([
      db.select().from(events).orderBy(asc(events.startsAt)),
      db
        .select({ eventId: bookings.eventId })
        .from(bookings)
        .where(eq(bookings.status, "confirmed")),
    ]);

    const counts = new Map<string, number>();
    for (const row of bookingRows) {
      counts.set(row.eventId, (counts.get(row.eventId) ?? 0) + 1);
    }

    const result = eventRows.map((event) => ({
      ...event,
      bookingCount: counts.get(event.id) ?? 0,
    }));

    return NextResponse.json({ events: result });
  } catch (error) {
    return handleError(error);
  }
}
