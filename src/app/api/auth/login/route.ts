import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { signToken, verifyPassword } from "@/lib/auth";
import { firstZodError, loginSchema } from "@/lib/validation";
import { jsonError, handleError } from "@/lib/api-utils";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return jsonError(firstZodError(parsed.error));

    const { email, password } = parsed.data;
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return jsonError("Incorrect email or password.", 401);
    }

    const role = user.role === "admin" ? "admin" : "user";
    const token = await signToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role,
    });

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
