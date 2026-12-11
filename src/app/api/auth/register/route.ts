import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { hashPassword, signToken } from "@/lib/auth";
import { firstZodError, registerSchema } from "@/lib/validation";
import { jsonError, handleError } from "@/lib/api-utils";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) return jsonError(firstZodError(parsed.error));

    const { name, email, password } = parsed.data;

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (existing.length > 0) {
      return jsonError("An account with this email already exists.", 409);
    }

    const [user] = await db
      .insert(users)
      .values({ name, email, passwordHash: hashPassword(password) })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      });

    const token = await signToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role === "admin" ? "admin" : "user",
    });

    return NextResponse.json(
      { token, user: { ...user, role: user.role === "admin" ? "admin" : "user" } },
      { status: 201 },
    );
  } catch (error) {
    return handleError(error);
  }
}
