import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { handleError } from "@/lib/api-utils";
import { buildEventWhere } from "@/lib/event-query";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const where = buildEventWhere({
      q: searchParams.get("q"),
      category: searchParams.get("category"),
      minPrice: searchParams.get("minPrice"),
      maxPrice: searchParams.get("maxPrice"),
      from: searchParams.get("from"),
      to: searchParams.get("to"),
      includePast: searchParams.get("includePast"),
    });

    const rows = await db
      .select()
      .from(events)
      .where(where)
      .orderBy(asc(events.startsAt));

    return NextResponse.json({ events: rows });
  } catch (error) {
    return handleError(error);
  }
}