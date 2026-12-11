import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { bookings, events } from "@/lib/db/schema";
import { handleError, jsonError, requireAdmin } from "@/lib/api-utils";
import { firstZodError, updateEventSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const [event] = await db
      .select()
      .from(events)
      .where(eq(events.id, id))
      .limit(1);
    if (!event) return jsonError("Event not found.", 404);
    return NextResponse.json({ event });
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const parsed = updateEventSchema.safeParse(body);
    if (!parsed.success) return jsonError(firstZodError(parsed.error));

    const [existing] = await db
      .select()
      .from(events)
      .where(eq(events.id, id))
      .limit(1);
    if (!existing) return jsonError("Event not found.", 404);

    const data = parsed.data;

    if (data.code) {
      const duplicate = await db
        .select({ id: events.id })
        .from(events)
        .where(and(eq(events.code, data.code.toUpperCase()), ne(events.id, id)))
        .limit(1);
      if (duplicate.length > 0) {
        return jsonError("An event with this code already exists.", 409);
      }
    }

    let startsAt: Date | undefined;
    if (data.startsAt) {
      startsAt = new Date(data.startsAt);
      if (Number.isNaN(startsAt.getTime())) {
        return jsonError("Choose a valid date and time.");
      }
    }

    let seatsTotal = existing.seatsTotal;
    let seatsAvailable = existing.seatsAvailable;
    if (typeof data.seatsTotal === "number") {
      const delta = data.seatsTotal - existing.seatsTotal;
      seatsTotal = data.seatsTotal;
      seatsAvailable = Math.max(0, existing.seatsAvailable + delta);
    }

    const [updated] = await db
      .update(events)
      .set({
        ...(data.code ? { code: data.code.toUpperCase() } : {}),
        ...(data.name ? { name: data.name } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.venue ? { venue: data.venue } : {}),
        ...(data.category ? { category: data.category } : {}),
        ...(startsAt ? { startsAt } : {}),
        ...(typeof data.price === "number" ? { price: data.price } : {}),
        ...(data.imageUrl !== undefined
          ? { imageUrl: data.imageUrl || null }
          : {}),
        seatsTotal,
        seatsAvailable,
        updatedAt: new Date(),
      })
      .where(eq(events.id, id))
      .returning();

    return NextResponse.json({ event: updated });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: Request, { params }: Params) {
  try {
    await requireAdmin(request);
    const { id } = await params;

    const [existing] = await db
      .select({ id: events.id })
      .from(events)
      .where(eq(events.id, id))
      .limit(1);
    if (!existing) return jsonError("Event not found.", 404);

    const [booking] = await db
      .select({ id: bookings.id })
      .from(bookings)
      .where(eq(bookings.eventId, id))
      .limit(1);
    if (booking) {
      return jsonError(
        "This event has bookings and cannot be deleted. Cancel or keep it instead.",
        409,
      );
    }

    await db.delete(events).where(eq(events.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}