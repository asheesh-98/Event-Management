import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import {
  hashPassword,
  signToken,
  verifyPassword,
} from "@/lib/auth";
import {
  firstZodError,
  passwordChangeSchema,
  profileSchema,
} from "@/lib/validation";
import { handleError, jsonError, requireAdmin } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  try {
    const auth = await requireAdmin(request);
    const body = await request.json().catch(() => null);
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) return jsonError(firstZodError(parsed.error));

    const { name, email } = parsed.data;

    const duplicate = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.email, email), ne(users.id, auth.id)))
      .limit(1);
    if (duplicate.length > 0) {
      return jsonError("Another account already uses that email.", 409);
    }

    const [updated] = await db
      .update(users)
      .set({ name, email })
      .where(eq(users.id, auth.id))
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      });

    const token = await signToken({
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: "admin",
    });

    return NextResponse.json({
      token,
      user: { ...updated, role: "admin" as const },
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await requireAdmin(request);
    const body = await request.json().catch(() => null);
    const parsed = passwordChangeSchema.safeParse(body);
    if (!parsed.success) return jsonError(firstZodError(parsed.error));

    const [row] = await db
      .select({ passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.id, auth.id))
      .limit(1);
    if (!row) return jsonError("Account not found.", 404);

    if (!verifyPassword(parsed.data.currentPassword, row.passwordHash)) {
      return jsonError("Your current password is incorrect.", 400);
    }

    await db
      .update(users)
      .set({ passwordHash: hashPassword(parsed.data.newPassword) })
      .where(eq(users.id, auth.id));

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
