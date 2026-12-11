import { and, eq, gte, ilike, lte, or, type SQL } from "drizzle-orm";
import { events } from "@/lib/db/schema";

type SearchParams = {
  q?: string | null;
  category?: string | null;
  minPrice?: string | null;
  maxPrice?: string | null;
  from?: string | null;
  to?: string | null;
  includePast?: string | null;
};

export function buildEventWhere(params: SearchParams): SQL | undefined {
  const conditions: SQL[] = [];

  if (params.includePast !== "true") {
    conditions.push(gte(events.startsAt, new Date()));
  }

  if (params.q && params.q.trim()) {
    const term = `%${params.q.trim()}%`;
    const match = or(
      ilike(events.name, term),
      ilike(events.venue, term),
      ilike(events.code, term),
    );
    if (match) conditions.push(match);
  }

  if (params.category) {
    conditions.push(eq(events.category, params.category));
  }

  const min = Number(params.minPrice);
  const max = Number(params.maxPrice);
  if (params.minPrice && !Number.isNaN(min)) {
    conditions.push(gte(events.price, Math.floor(min)));
  }
  if (params.maxPrice && !Number.isNaN(max)) {
    conditions.push(lte(events.price, Math.ceil(max)));
  }

  if (params.from) {
    const from = new Date(params.from);
    if (!Number.isNaN(from.getTime())) {
      conditions.push(gte(events.startsAt, from));
    }
  }
  if (params.to) {
    const to = new Date(params.to);
    if (!Number.isNaN(to.getTime())) {
      conditions.push(lte(events.startsAt, to));
    }
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}