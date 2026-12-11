"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { AuthShell } from "./auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const DEMO = {
  attendee: { email: "demo@luma.events", password: "Demo@12345" },
  organiser: { email: "admin@luma.events", password: "Admin@12345" },
};

export function LoginForm() {
  const router = useRouter();
  const { login, user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState<null | "attendee" | "organiser">(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [next, setNext] = useState("/");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const target = params.get("next");
    if (target && target.startsWith("/")) setNext(target);
  }, []);

  useEffect(() => {
    if (!loading && user) router.replace(next);
  }, [loading, user, next, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      toast.success("Welcome back");
      router.push(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign you in.");
    } finally {
      setSubmitting(false);
    }
  }

  async function signInDemo(kind: keyof typeof DEMO) {
    setEmail(DEMO[kind].email);
    setPassword(DEMO[kind].password);
    setError(null);
    setDemoLoading(kind);
    try {
      await login(DEMO[kind].email, DEMO[kind].password);
      toast.success("Welcome back");
      router.push(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign you in.");
    } finally {
      setDemoLoading(null);
    }
  }

  return (
    <AuthShell
      footer={
        <div className="space-y-2">
          <p>
            New to Luma?{" "}
            <Link
              href="/register"
              className="font-medium text-foreground underline underline-offset-4"
            >
              Create an account
            </Link>
          </p>
          <p>
            Running events?{" "}
            <Link
              href="/admin/login"
              className="font-medium text-foreground underline underline-offset-4"
            >
              Organiser sign in
            </Link>
          </p>
        </div>
      }
    >
      <div className="mb-7">
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Welcome back
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">
          Sign in to Luma
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Pick up where you left off and manage your tickets.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error ? true : undefined}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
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
          disabled={submitting || demoLoading !== null}
        >
          {submitting ? (
            <>
              <Loader2 className="animate-spin" /> Signing in…
            </>
          ) : (
            <>
              <LogIn /> Sign in
            </>
          )}
        </Button>
      </form>

      <div className="mt-7 rounded-xl border bg-muted/40 p-4">
        <p className="text-xs font-medium text-muted-foreground">
          Just exploring? Try a demo account
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={submitting || demoLoading !== null}
            onClick={() => signInDemo("attendee")}
          >
            {demoLoading === "attendee" ? (
              <>
                <Loader2 className="animate-spin" /> Signing in…
              </>
            ) : (
              "Attendee"
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={submitting || demoLoading !== null}
            onClick={() => signInDemo("organiser")}
          >
            {demoLoading === "organiser" ? (
              <>
                <Loader2 className="animate-spin" /> Signing in…
              </>
            ) : (
              "Organiser"
            )}
          </Button>
        </div>
        <p className="mt-2 text-[0.7rem] text-muted-foreground">
          One click signs you in with a demo account.
        </p>
      </div>
    </AuthShell>
  );
}