import { NextResponse } from "next/server";
import { and, eq, gt, gte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { bookings, events } from "@/lib/db/schema";
import { ApiError, handleError, jsonError, requireUser } from "@/lib/api-utils";
import { bookSchema, firstZodError } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: Params) {
  try {
    const user = await requireUser(request);
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const parsed = bookSchema.safeParse(body);
    if (!parsed.success) return jsonError(firstZodError(parsed.error));

    const { tickets } = parsed.data;

    const result = await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(events)
        .set({
          seatsAvailable: sql`${events.seatsAvailable} - ${tickets}`,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(events.id, id),
            gte(events.seatsAvailable, tickets),
            gt(events.startsAt, new Date()),
          ),
        )
        .returning();

      if (!updated) {
        const [event] = await tx
          .select()
          .from(events)
          .where(eq(events.id, id))
          .limit(1);
        if (!event) throw new ApiError(404, "Event not found.");
        if (event.startsAt.getTime() <= Date.now()) {
          throw new ApiError(400, "This event has already started.");
        }
        throw new ApiError(
          400,
          `Only ${event.seatsAvailable} ticket${
            event.seatsAvailable === 1 ? "" : "s"
          } left for this event.`,
        );
      }

      const [booking] = await tx
        .insert(bookings)
        .values({
          userId: user.id,
          eventId: id,
          tickets,
          totalPrice: updated.price * tickets,
          status: "confirmed",
        })
        .returning();

      return { booking, event: updated };
    });

    return NextResponse.json(
      { booking: { ...result.booking, event: result.event } },
      { status: 201 },
    );
  } catch (error) {
    return handleError(error);
  }
}