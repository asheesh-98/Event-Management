"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { OrganiserAuthShell } from "./organiser-auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const DEMO = { email: "admin@luma.events", password: "Admin@12345" };

export function OrganiserLoginForm() {
  const router = useRouter();
  const { login, logout, user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [next, setNext] = useState("/admin");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const target = params.get("next");
    if (target && target.startsWith("/")) setNext(target);
  }, []);

  useEffect(() => {
    if (!loading && user?.role === "admin") router.replace(next);
  }, [loading, user, next, router]);

  async function signIn(emailValue: string, passwordValue: string) {
    const signedIn = await login(emailValue, passwordValue);
    if (signedIn.role !== "admin") {
      logout();
      throw new Error(
        "That account isn't an organiser. Use the attendee sign-in instead.",
      );
    }
    toast.success("Welcome back");
    router.push(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Enter your organiser email and password.");
      return;
    }
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign you in.");
    } finally {
      setSubmitting(false);
    }
  }

  async function signInDemo() {
    setEmail(DEMO.email);
    setPassword(DEMO.password);
    setError(null);
    setDemoLoading(true);
    try {
      await signIn(DEMO.email, DEMO.password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign you in.");
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <OrganiserAuthShell
      footer={
        <p>
          New organiser?{" "}
          <Link
            href="/admin/register"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Create an organiser account
          </Link>
        </p>
      }
    >
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> Back to Luma
      </Link>

      <div className="mb-7">
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Organiser sign in
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to your console to manage events and bookings.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="org-email">Organiser email</Label>
          <Input
            id="org-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@studio.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error ? true : undefined}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="org-password">Password</Label>
          <div className="relative">
            <Input
              id="org-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-10"
              aria-invalid={error ? true : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </div>

        {error ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={submitting || demoLoading}
        >
          {submitting ? (
            <>
              <Loader2 className="animate-spin" /> Signing in…
            </>
          ) : (
            <>
              <LogIn /> Sign in to console
            </>
          )}
        </Button>
      </form>

      <div className="mt-7 rounded-xl border bg-muted/40 p-4">
        <p className="text-xs font-medium text-muted-foreground">
          Just exploring the console?
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-2 w-full"
          disabled={submitting || demoLoading}
          onClick={signInDemo}
        >
          {demoLoading ? (
            <>
              <Loader2 className="animate-spin" /> Signing in…
            </>
          ) : (
            "Use the demo organiser"
          )}
        </Button>
        <p className="mt-2 text-[0.7rem] text-muted-foreground">
          One click signs you in with a demo organiser account.
        </p>
      </div>
    </OrganiserAuthShell>
  );
}
