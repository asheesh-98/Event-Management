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