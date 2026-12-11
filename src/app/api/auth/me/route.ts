import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { requireUser } from "@/lib/api-utils";
import { handleError } from "@/lib/api-utils";

export async function GET(request: Request) {
  try {
    const auth = await requireUser(request);
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      })
      .from(users)
      .where(eq(users.id, auth.id))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    return NextResponse.json({
      user: { ...user, role: user.role === "admin" ? "admin" : "user" },
    });
  } catch (error) {
    return handleError(error);
  }
}
