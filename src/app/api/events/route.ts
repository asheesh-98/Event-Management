import { NextResponse } from "next/server";
import { asc, eq, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { handleError, jsonError, requireAdmin } from "@/lib/api-utils";
import { createEventSchema, firstZodError } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await db
      .select()
      .from(events)
      .where(gte(events.startsAt, new Date()))
      .orderBy(asc(events.startsAt));
    return NextResponse.json({ events: rows });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin(request);
    const body = await request.json().catch(() => null);
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) return jsonError(firstZodError(parsed.error));

    const data = parsed.data;
    const startsAt = new Date(data.startsAt);
    if (Number.isNaN(startsAt.getTime())) {
      return jsonError("Choose a valid date and time.");
    }
    if (startsAt.getTime() <= Date.now()) {
      return jsonError("Event date and time must be in the future.");
    }

    const duplicate = await db
      .select({ id: events.id })
      .from(events)
      .where(eq(events.code, data.code.toUpperCase()))
      .limit(1);
    if (duplicate.length > 0) {
      return jsonError("An event with this code already exists.", 409);
    }

    const [created] = await db
      .insert(events)
      .values({
        code: data.code.toUpperCase(),
        name: data.name,
        description: data.description ?? "",
        venue: data.venue,
        category: data.category,
        startsAt,
        price: data.price,
        seatsTotal: data.seatsTotal,
        seatsAvailable: data.seatsTotal,
        imageUrl: data.imageUrl || null,
      })
      .returning();

    return NextResponse.json({ event: created }, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}