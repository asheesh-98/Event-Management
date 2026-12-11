import { NextResponse } from "next/server";
import { getAuthUser, type AuthUser } from "./auth";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function requireUser(request: Request): Promise<AuthUser> {
  const user = await getAuthUser(request);
  if (!user) throw new ApiError(401, "Please sign in to continue.");
  return user;
}

export async function requireAdmin(request: Request): Promise<AuthUser> {
  const user = await requireUser(request);
  if (user.role !== "admin") {
    throw new ApiError(403, "Only administrators can do that.");
  }
  return user;
}

export function handleError(error: unknown) {
  if (error instanceof ApiError) {
    return jsonError(error.message, error.status);
  }
  console.error("[api]", error);
  const message = error instanceof Error ? error.message : "Something went wrong.";
  if (/duplicate key|unique/i.test(message)) {
    return jsonError("That value is already taken.", 409);
  }
  return jsonError("Something went wrong. Please try again.", 500);
}
