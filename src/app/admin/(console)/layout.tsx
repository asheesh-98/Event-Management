"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, RefreshCw, ShieldAlert, WifiOff } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { AdminShell } from "@/components/admin/admin-shell";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function ConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, authError, refresh, logout } = useAuth();

  useEffect(() => {
    if (!loading && !authError && !user) {
      router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, authError, user, pathname, router]);

  if (loading || (!user && !authError)) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Logo />
          <span className="flex items-center gap-2 text-sm">
            <Loader2 className="size-4 animate-spin" /> Loading console…
          </span>
        </div>
      </div>
    );
  }

  if (authError && !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <div className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
          <WifiOff className="size-5" />
        </div>
        <h1 className="mt-4 font-display text-3xl">
          Couldn&apos;t verify your session
        </h1>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          We couldn&apos;t reach the server to confirm your sign-in. Your session
          is still saved — check your connection and try again.
        </p>
        <div className="mt-6 flex gap-2">
          <Button onClick={() => refresh()}>
            <RefreshCw /> Retry
          </Button>
          <Button variant="outline" asChild>
            <Link href="/admin/login">Sign in again</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (user && user.role !== "admin") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <div className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
          <ShieldAlert className="size-5" />
        </div>
        <h1 className="mt-4 font-display text-3xl">Organiser access only</h1>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          This console is for event organisers. You&apos;re signed in as an
          attendee — switch to an organiser account to manage events.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button
            onClick={() => {
              logout();
              router.push("/admin/login");
            }}
          >
            Sign in as organiser
          </Button>
          <Button variant="outline" asChild>
            <Link href="/events">Back to events</Link>
          </Button>
        </div>
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
