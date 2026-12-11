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
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { OrganiserAuthShell } from "./organiser-auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function OrganiserRegisterForm() {
  const router = useRouter();
  const { organiserRegister, user, loading } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user?.role === "admin") router.replace("/admin");
  }, [loading, user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Enter your name or studio name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Choose a password of at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Those passwords don't match.");
      return;
    }
    if (!inviteCode.trim()) {
      setError("Enter your organiser invite code.");
      return;
    }

    setSubmitting(true);
    try {
      await organiserRegister(
        name.trim(),
        email.trim(),
        password,
        inviteCode.trim(),
      );
      toast.success("Organiser account created", {
        description: "You're signed in and ready to publish events.",
      });
      router.push("/admin");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not create your organiser account.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <OrganiserAuthShell
      footer={
        <p>
          Already an organiser?{" "}
          <Link
            href="/admin/login"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Sign in to your console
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
          Become an organiser
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">
          Create your console
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Publish events and sell tickets in minutes.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="org-name">Name or studio</Label>
          <Input
            id="org-name"
            autoComplete="organization"
            placeholder="Nova Sound Collective"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="org-reg-email">Work email</Label>
          <Input
            id="org-reg-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@studio.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="org-reg-password">Password</Label>
            <div className="relative">
              <Input
                id="org-reg-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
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
          <div className="space-y-1.5">
            <Label htmlFor="org-reg-confirm">Confirm password</Label>
            <Input
              id="org-reg-confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repeat password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="org-invite">Invite code</Label>
          <Input
            id="org-invite"
            autoComplete="off"
            placeholder="Your organiser invite code"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
          />
          <p className="text-[0.7rem] text-muted-foreground">
            Organiser accounts are invite-only. Ask the Luma team for a code.
          </p>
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
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 className="animate-spin" /> Creating console…
            </>
          ) : (
            <>
              <UserPlus /> Create organiser account
            </>
          )}
        </Button>
      </form>
    </OrganiserAuthShell>
  );
}
