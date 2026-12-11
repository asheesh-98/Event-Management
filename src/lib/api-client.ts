"use client";

import type { AuthResponse, User } from "./types";

const TOKEN_KEY = "luma.token";

export class ApiClientError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Storage can throw in sandboxed iframes / privacy modes. Never let that break
// auth — fall back to an in-memory token for the session.
let memoryToken: string | null = null;

export function getToken(): string | null {
  if (typeof window === "undefined") return memoryToken;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return memoryToken;
  }
}

export function setToken(token: string) {
  memoryToken = token;
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // ignore — memory fallback keeps the session working
  }
}

export function clearToken() {
  memoryToken = null;
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

type RequestOptions = Omit<RequestInit, "body"> & { body?: unknown };

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(path, {
      ...options,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiClientError(
      0,
      "Could not reach the server. Check your connection and try again.",
    );
  }

  const isJson = response.headers
    .get("content-type")
    ?.includes("application/json");
  const data = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    const message =
      (data as { error?: string } | null)?.error ??
      "Something went wrong. Please try again.";
    throw new ApiClientError(response.status, message);
  }

  return data as T;
}

export function login(email: string, password: string) {
  return apiFetch<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export function register(name: string, email: string, password: string) {
  return apiFetch<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: { name, email, password },
  });
}

export function organiserRegister(
  name: string,
  email: string,
  password: string,
  inviteCode: string,
) {
  return apiFetch<AuthResponse>("/api/auth/organiser/register", {
    method: "POST",
    body: { name, email, password, inviteCode },
  });
}

export function fetchMe() {
  return apiFetch<{ user: User }>("/api/auth/me");
}