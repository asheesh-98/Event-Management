import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { bookings, events } from "@/lib/db/schema";
import { handleError, requireUser } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    const rows = await db
      .select({ booking: bookings, event: events })
      .from(bookings)
      .innerJoin(events, eq(bookings.eventId, events.id))
      .where(eq(bookings.userId, user.id))
      .orderBy(desc(bookings.bookedAt));

    const result = rows.map((row) => ({ ...row.booking, event: row.event }));
    return NextResponse.json({ bookings: result });
  } catch (error) {
    return handleError(error);
  }
}