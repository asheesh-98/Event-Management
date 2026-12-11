import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { bookings, events, users } from "@/lib/db/schema";
import { handleError, requireAdmin } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    const rows = await db
      .select({ booking: bookings, event: events, user: users })
      .from(bookings)
      .innerJoin(events, eq(bookings.eventId, events.id))
      .innerJoin(users, eq(bookings.userId, users.id))
      .orderBy(desc(bookings.bookedAt));

    const result = rows.map((row) => ({
      ...row.booking,
      event: row.event,
      user: {
        id: row.user.id,
        name: row.user.name,
        email: row.user.email,
      },
    }));

    return NextResponse.json({ bookings: result });
  } catch (error) {
    return handleError(error);
  }
}
