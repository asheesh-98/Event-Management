import { z } from "zod";

export const CATEGORIES = [
  "concert",
  "conference",
  "sports",
  "theatre",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name is too long."),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const organiserRegisterSchema = registerSchema.extend({
  inviteCode: z.string().trim().min(1, "Enter your organiser invite code."),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name is too long."),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password."),
  newPassword: z.string().min(6, "New password must be at least 6 characters."),
});

const eventBase = z.object({
  code: z
    .string()
    .trim()
    .min(3, "Event code must be at least 3 characters.")
    .max(24, "Event code is too long.")
    .regex(/^[A-Za-z0-9-]+$/, "Use letters, numbers and dashes only."),
  name: z.string().trim().min(3, "Event name is too short.").max(120),
  description: z.string().trim().max(1200).optional().default(""),
  venue: z.string().trim().min(2, "Add a venue.").max(140),
  category: z.enum(CATEGORIES),
  startsAt: z.string().min(1, "Choose a date and time."),
  price: z.coerce.number().int().min(0, "Price cannot be negative."),
  seatsTotal: z.coerce
    .number()
    .int()
    .min(1, "Total seats must be at least 1.")
    .max(100000),
  imageUrl: z.string().trim().url("Enter a valid image URL.").optional().or(z.literal("")),
});

export const createEventSchema = eventBase;

export const updateEventSchema = eventBase
  .partial()
  .extend({ category: z.enum(CATEGORIES).optional() });

export const bookSchema = z.object({
  tickets: z.coerce
    .number()
    .int("Choose a whole number of tickets.")
    .min(1, "Book at least 1 ticket.")
    .max(20, "You can book up to 20 tickets at once."),
});

export const addSeatsSchema = z.object({
  seats: z.coerce
    .number()
    .int("Seats must be a whole number.")
    .min(1, "Add at least 1 seat.")
    .max(100000),
});

export function firstZodError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check the details and try again.";
}
