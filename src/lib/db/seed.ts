import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "./index";
import { bookings, events, users } from "./schema";
import { hashPassword } from "../auth";

// Build a future date at the given wall-clock time in India Standard Time.
const daysFromNow = (days: number, hour = 19, minute = 30) => {
  const nowInIst = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  return new Date(
    Date.UTC(
      nowInIst.getUTCFullYear(),
      nowInIst.getUTCMonth(),
      nowInIst.getUTCDate() + days,
      hour - 5,
      minute - 30,
    ),
  );
};

const seedEvents = [
  {
    code: "NOVA24",
    name: "Nova Sound — Live in Mumbai",
    description:
      "An arena-scale electronic and indie showcase headlined by Nova Sound, with support from three of the country's most exciting new acts. Doors open an hour before the show.",
    venue: "Mahalaxmi Racecourse, Mumbai",
    category: "concert",
    startsAt: daysFromNow(12, 19, 0),
    price: 2499,
    seatsTotal: 500,
    seatsAvailable: 480,
    imageUrl:
      "https://images.unsplash.com/photo-1470229722913-7e0e2dbbafd3?auto=format&fit=crop&w=1400&q=80",
  },
  {
    code: "DERBY7",
    name: "Coastal Derby: Cricket Under Lights",
    description:
      "Two city rivals, one floodlit evening. Expect a full house, a live band before the first ball, and the best street food the stadium concourse has to offer.",
    venue: "Wankhede Stadium, Mumbai",
    category: "sports",
    startsAt: daysFromNow(6, 18, 30),
    price: 1899,
    seatsTotal: 900,
    seatsAvailable: 312,
    imageUrl:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1400&q=80",
  },
  {
    code: "GLASS25",
    name: "The Glass Menagerie",
    description:
      "A fresh, intimate staging of Tennessee Williams' memory play. Limited seating in the round, followed by a short conversation with the cast.",
    venue: "Prithvi Theatre, Mumbai",
    category: "theatre",
    startsAt: daysFromNow(9, 20, 0),
    price: 1200,
    seatsTotal: 180,
    seatsAvailable: 64,
    imageUrl:
      "https://images.unsplash.com/photo-1507924538820-ede94a04019d?auto=format&fit=crop&w=1400&q=80",
  },
  {
    code: "IDS26",
    name: "India Design Summit 2026",
    description:
      "A full day of talks and workshops with product, brand and systems designers shaping the next decade of Indian software. Lunch and after-hours networking included.",
    venue: "Jio World Convention Centre, Mumbai",
    category: "conference",
    startsAt: daysFromNow(20, 9, 30),
    price: 5999,
    seatsTotal: 300,
    seatsAvailable: 141,
    imageUrl:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80",
  },
  {
    code: "ECHO8",
    name: "Echoes — Indie Night",
    description:
      "Four bands, one room, zero pretence. Echoes brings the best of the Pune indie circuit to a small stage where you can actually see the drummer.",
    venue: "antiSOCIAL, Pune",
    category: "concert",
    startsAt: daysFromNow(25, 20, 30),
    price: 899,
    seatsTotal: 220,
    seatsAvailable: 118,
    imageUrl:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1400&q=80",
  },
  {
    code: "AITBL",
    name: "Founders Table: AI Builders",
    description:
      "An honest, off-the-record evening with founders shipping AI products in production. Short demos, sharp questions, and dinner for the first hundred guests.",
    venue: "WeWork BKC, Mumbai",
    category: "conference",
    startsAt: daysFromNow(15, 18, 0),
    price: 1499,
    seatsTotal: 150,
    seatsAvailable: 37,
    imageUrl:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1400&q=80",
  },
  {
    code: "LAUGH9",
    name: "Late Night Laughs — Standup Special",
    description:
      "Three comics, one hour, no two-drink minimum. The late show is looser, faster and occasionally goes off-script. Strictly 18+.",
    venue: "The Habitat, Mumbai",
    category: "theatre",
    startsAt: daysFromNow(4, 21, 0),
    price: 699,
    seatsTotal: 120,
    seatsAvailable: 52,
    imageUrl:
      "https://images.unsplash.com/photo-1527224857830-43a7acc85260?auto=format&fit=crop&w=1400&q=80",
  },
  {
    code: "AUROR",
    name: "Aurora Sessions — Rooftop Sunset",
    description:
      "A sold-out rooftop listening session with a live string quartet. A small number of returned tickets may appear here — check back closer to the date.",
    venue: "Aurora Rooftop, Bandra",
    category: "concert",
    startsAt: daysFromNow(18, 18, 0),
    price: 1799,
    seatsTotal: 120,
    seatsAvailable: 0,
    imageUrl:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1400&q=80",
  },
];

async function main() {
  console.log("Seeding database…");

  const accounts = [
    {
      name: "Aarav Mehta",
      email: "admin@luma.events",
      password: "Admin@12345",
      role: "admin",
    },
    {
      name: "Diya Sharma",
      email: "demo@luma.events",
      password: "Demo@12345",
      role: "user",
    },
  ];

  for (const account of accounts) {
    await db
      .insert(users)
      .values({
        name: account.name,
        email: account.email,
        passwordHash: hashPassword(account.password),
        role: account.role,
      })
      .onConflictDoNothing({ target: users.email });
  }

  for (const event of seedEvents) {
    await db
      .insert(events)
      .values(event)
      .onConflictDoUpdate({
        target: events.code,
        set: { startsAt: event.startsAt, updatedAt: new Date() },
      });
  }

  const [demo] = await db
    .select()
    .from(users)
    .where(eq(users.email, "demo@luma.events"))
    .limit(1);
  const [nova] = await db
    .select()
    .from(events)
    .where(eq(events.code, "NOVA24"))
    .limit(1);

  if (demo && nova) {
    const existing = await db
      .select({ id: bookings.id })
      .from(bookings)
      .where(eq(bookings.userId, demo.id))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(bookings).values({
        userId: demo.id,
        eventId: nova.id,
        tickets: 2,
        totalPrice: nova.price * 2,
        status: "confirmed",
      });
    }
  }

  console.log(
    "Done. Organiser (admin) account is created only by this seed: admin@luma.events / Admin@12345",
  );
  console.log("Demo user: demo@luma.events / Demo@12345");
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});