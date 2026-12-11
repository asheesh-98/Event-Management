import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { hashPassword, signToken } from "@/lib/auth";
import { firstZodError, organiserRegisterSchema } from "@/lib/validation";
import { jsonError, handleError } from "@/lib/api-utils";

function inviteCode(): string {
  return (process.env.ORGANISER_INVITE_CODE ?? "LUMA-ORGANISER").trim();
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = organiserRegisterSchema.safeParse(body);
    if (!parsed.success) return jsonError(firstZodError(parsed.error));

    const { name, email, password, inviteCode: supplied } = parsed.data;

    if (supplied.toLowerCase() !== inviteCode().toLowerCase()) {
      return jsonError("That organiser invite code isn't valid.", 403);
    }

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
      .values({
        name,
        email,
        passwordHash: hashPassword(password),
        role: "admin",
      })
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
      role: "admin",
    });

    return NextResponse.json(
      { token, user: { ...user, role: "admin" } },
      { status: 201 },
    );
  } catch (error) {
    return handleError(error);
  }
}
