"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, KeyRound, Loader2, Save, UserCog } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, ApiClientError, setToken } from "@/lib/api-client";
import type { AuthResponse } from "@/lib/types";
import { useAuth } from "@/components/providers/auth-provider";
import { PageHeader } from "./page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export function SettingsView() {
  const router = useRouter();
  const { user, loading, refresh } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileError(null);
    if (name.trim().length < 2) {
      setProfileError("Enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setProfileError("Enter a valid email address.");
      return;
    }
    setSavingProfile(true);
    try {
      const result = await apiFetch<AuthResponse>("/api/admin/profile", {
        method: "PATCH",
        body: { name: name.trim(), email: email.trim() },
      });
      setToken(result.token);
      await refresh();
      toast.success("Profile updated");
    } catch (err) {
      setProfileError(
        err instanceof ApiClientError
          ? err.message
          : "Could not save your profile.",
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Those passwords don't match.");
      return;
    }
    setSavingPassword(true);
    try {
      await apiFetch("/api/admin/profile", {
        method: "PUT",
        body: { currentPassword, newPassword },
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password changed");
    } catch (err) {
      setPasswordError(
        err instanceof ApiClientError
          ? err.message
          : "Could not change your password.",
      );
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-64 rounded-xl" />
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description="Manage your organiser profile and sign-in credentials."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={saveProfile}
          className="rounded-2xl border bg-card p-6 shadow-sm"
          noValidate
        >
          <div className="flex items-center gap-2">
            <UserCog className="size-4 text-primary" />
            <h2 className="text-sm font-semibold">Profile</h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            This is how you appear across the console.
          </p>

          <div className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Full name</Label>
              <Input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="profile-email">Email</Label>
              <Input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            {profileError ? (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {profileError}
              </p>
            ) : null}

            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? (
                <>
                  <Loader2 className="animate-spin" /> Saving…
                </>
              ) : (
                <>
                  <Save /> Save profile
                </>
              )}
            </Button>
          </div>
        </form>

        <form
          onSubmit={savePassword}
          className="rounded-2xl border bg-card p-6 shadow-sm"
          noValidate
        >
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-primary" />
            <h2 className="text-sm font-semibold">Password</h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Use at least 6 characters. You&apos;ll stay signed in.
          </p>

          <div className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="current-password">Current password</Label>
              <Input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-password">New password</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm-password">Confirm new password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>

            {passwordError ? (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {passwordError}
              </p>
            ) : null}

            <Button type="submit" disabled={savingPassword}>
              {savingPassword ? (
                <>
                  <Loader2 className="animate-spin" /> Updating…
                </>
              ) : (
                <>
                  <KeyRound /> Change password
                </>
              )}
            </Button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-dashed bg-card/60 p-6">
        <h2 className="text-sm font-semibold">Need a hand?</h2>
        <p className="mt-1 max-w-lg text-sm text-muted-foreground">
          Your organiser account can create events, manage seats, cancel
          bookings and review attendees. Reach out to the Luma team if you need
          extra permissions.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/admin")}
        >
          Back to overview
        </Button>
      </div>
    </div>
  );
}
