import { NextResponse } from "next/server";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { bookings, events, users } from "@/lib/db/schema";
import { handleError, requireAdmin } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    const now = new Date();

    const [eventRows, bookingRows] = await Promise.all([
      db.select().from(events).orderBy(asc(events.startsAt)),
      db
        .select({ booking: bookings, event: events, user: users })
        .from(bookings)
        .innerJoin(events, eq(bookings.eventId, events.id))
        .innerJoin(users, eq(bookings.userId, users.id))
        .orderBy(desc(bookings.bookedAt)),
    ]);

    const confirmed = bookingRows.filter(
      (row) => row.booking.status === "confirmed",
    );
    const cancelled = bookingRows.filter(
      (row) => row.booking.status === "cancelled",
    );

    const capacity = eventRows.reduce((sum, e) => sum + e.seatsTotal, 0);
    const seatsAvailable = eventRows.reduce(
      (sum, e) => sum + e.seatsAvailable,
      0,
    );
    const ticketsSold = confirmed.reduce(
      (sum, row) => sum + row.booking.tickets,
      0,
    );
    const revenue = confirmed.reduce(
      (sum, row) => sum + row.booking.totalPrice,
      0,
    );

    const soldByEvent = new Map<
      string,
      { tickets: number; revenue: number }
    >();
    for (const row of confirmed) {
      const current = soldByEvent.get(row.event.id) ?? {
        tickets: 0,
        revenue: 0,
      };
      current.tickets += row.booking.tickets;
      current.revenue += row.booking.totalPrice;
      soldByEvent.set(row.event.id, current);
    }

    const topEvents = [...eventRows]
      .map((event) => {
        const sold = soldByEvent.get(event.id) ?? { tickets: 0, revenue: 0 };
        return {
          id: event.id,
          name: event.name,
          code: event.code,
          category: event.category,
          startsAt: event.startsAt,
          seatsTotal: event.seatsTotal,
          seatsAvailable: event.seatsAvailable,
          ticketsSold: sold.tickets,
          revenue: sold.revenue,
        };
      })
      .sort((a, b) => b.ticketsSold - a.ticketsSold || b.revenue - a.revenue)
      .slice(0, 5);

    const recentBookings = bookingRows.slice(0, 8).map((row) => ({
      ...row.booking,
      event: row.event,
      user: {
        id: row.user.id,
        name: row.user.name,
        email: row.user.email,
      },
    }));

    const customers = new Set(bookingRows.map((row) => row.booking.userId));

    return NextResponse.json({
      totals: {
        events: eventRows.length,
        upcoming: eventRows.filter((e) => e.startsAt.getTime() > now.getTime())
          .length,
        bookings: bookingRows.length,
        confirmedBookings: confirmed.length,
        cancelledBookings: cancelled.length,
        ticketsSold,
        revenue,
        customers: customers.size,
        capacity,
        seatsAvailable,
        sellThrough:
          capacity > 0
            ? Math.round(((capacity - seatsAvailable) / capacity) * 100)
            : 0,
      },
      recentBookings,
      topEvents,
    });
  } catch (error) {
    return handleError(error);
  }
}
