import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { bookings, events } from "@/lib/db/schema";
import { ApiError, handleError, requireUser } from "@/lib/api-utils";

type Params = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: Params) {
  try {
    const user = await requireUser(request);
    const { id } = await params;

    const result = await db.transaction(async (tx) => {
      const [row] = await tx
        .select({ booking: bookings, event: events })
        .from(bookings)
        .innerJoin(events, eq(bookings.eventId, events.id))
        .where(eq(bookings.id, id))
        .limit(1);

      if (!row) throw new ApiError(404, "Booking not found.");
      if (row.booking.userId !== user.id) {
        throw new ApiError(403, "You can only cancel your own bookings.");
      }
      if (row.booking.status === "cancelled") {
        throw new ApiError(400, "This booking is already cancelled.");
      }
      if (row.event.startsAt.getTime() <= Date.now()) {
        throw new ApiError(400, "You can't cancel after the event has started.");
      }

      const [updated] = await tx
        .update(bookings)
        .set({ status: "cancelled" })
        .where(eq(bookings.id, id))
        .returning();

      const [event] = await tx
        .update(events)
        .set({
          seatsAvailable: sql`${events.seatsAvailable} + ${row.booking.tickets}`,
          updatedAt: new Date(),
        })
        .where(eq(events.id, row.event.id))
        .returning();

      return { booking: { ...updated, event } };
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleError(error);
  }
}