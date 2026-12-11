import type { Category } from "./validation";

export type { Category };
export { CATEGORIES } from "./validation";

export type User = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
};

export type Event = {
  id: string;
  code: string;
  name: string;
  description: string;
  venue: string;
  category: Category;
  startsAt: string;
  price: number;
  seatsTotal: number;
  seatsAvailable: number;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Booking = {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  status: "confirmed" | "cancelled";
  bookedAt: string;
  event: Event;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type ApiErrorBody = { error?: string };

export type AdminBooking = Booking & {
  user: { id: string; name: string; email: string };
};

export type AdminEvent = Event & { bookingCount: number };

export type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  createdAt: string;
  bookings: number;
  tickets: number;
  spent: number;
  lastBookedAt: string | null;
};

export type AdminOverview = {
  totals: {
    events: number;
    upcoming: number;
    bookings: number;
    confirmedBookings: number;
    cancelledBookings: number;
    ticketsSold: number;
    revenue: number;
    customers: number;
    capacity: number;
    seatsAvailable: number;
    sellThrough: number;
  };
  recentBookings: AdminBooking[];
  topEvents: Array<{
    id: string;
    name: string;
    code: string;
    category: Category;
    startsAt: string;
    seatsTotal: number;
    seatsAvailable: number;
    ticketsSold: number;
    revenue: number;
  }>;
};