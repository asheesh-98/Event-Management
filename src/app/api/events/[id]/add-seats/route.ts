import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { handleError, jsonError, requireAdmin } from "@/lib/api-utils";
import { addSeatsSchema, firstZodError } from "@/lib/validation";

type Params = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: Params) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const parsed = addSeatsSchema.safeParse(body);
    if (!parsed.success) return jsonError(firstZodError(parsed.error));

    const { seats } = parsed.data;

    const [updated] = await db
      .update(events)
      .set({
        seatsTotal: sql`${events.seatsTotal} + ${seats}`,
        seatsAvailable: sql`${events.seatsAvailable} + ${seats}`,
        updatedAt: new Date(),
      })
      .where(eq(events.id, id))
      .returning();

    if (!updated) return jsonError("Event not found.", 404);

    return NextResponse.json({ event: updated });
  } catch (error) {
    return handleError(error);
  }
}