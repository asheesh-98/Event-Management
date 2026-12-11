import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { bookings, users } from "@/lib/db/schema";
import { handleError, requireAdmin } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    const [userRows, bookingRows] = await Promise.all([
      db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
          createdAt: users.createdAt,
        })
        .from(users)
        .orderBy(asc(users.createdAt)),
      db.select().from(bookings),
    ]);

    const byUser = new Map<
      string,
      { bookings: number; tickets: number; spent: number; last: number }
    >();
    for (const booking of bookingRows) {
      if (booking.status !== "confirmed") continue;
      const current = byUser.get(booking.userId) ?? {
        bookings: 0,
        tickets: 0,
        spent: 0,
        last: 0,
      };
      current.bookings += 1;
      current.tickets += booking.tickets;
      current.spent += booking.totalPrice;
      current.last = Math.max(current.last, booking.bookedAt.getTime());
      byUser.set(booking.userId, current);
    }

    const result = userRows
      .map((user) => {
        const agg = byUser.get(user.id);
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role === "admin" ? "admin" : "user",
          createdAt: user.createdAt,
          bookings: agg?.bookings ?? 0,
          tickets: agg?.tickets ?? 0,
          spent: agg?.spent ?? 0,
          lastBookedAt: agg?.last
            ? new Date(agg.last).toISOString()
            : null,
        };
      })
      .sort((a, b) => {
        if (b.spent !== a.spent) return b.spent - a.spent;
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });

    return NextResponse.json({ customers: result });
  } catch (error) {
    return handleError(error);
  }
}
