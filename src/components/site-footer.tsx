"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";

const links = [
  { label: "Discover", href: "/" },
  { label: "All events", href: "/events" },
  { label: "My bookings", href: "/bookings" },
];

export function SiteFooter() {
  const pathname = usePathname();
  const authNext =
    pathname && !pathname.startsWith("/login") && !pathname.startsWith("/register")
      ? `?next=${encodeURIComponent(pathname)}`
      : "";

  return (
    <footer className="border-t bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 py-12 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xs space-y-4">
          <Logo />
          <p className="text-sm text-pretty text-muted-foreground">
            A calmer way to find what&apos;s on and get a seat. Concerts,
            conferences, sport and theatre — all in one place.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-10 text-sm">
          <div className="space-y-3">
            <p className="font-medium">Explore</p>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="space-y-3">
            <p className="font-medium">Account</p>
            <Link
              href={`/login${authNext}`}
              className="block text-muted-foreground transition-colors hover:text-foreground"
            >
              Sign in
            </Link>
            <Link
              href={`/register${authNext}`}
              className="block text-muted-foreground transition-colors hover:text-foreground"
            >
              Create account
            </Link>
            <Link
              href="/admin"
              className="block text-muted-foreground transition-colors hover:text-foreground"
            >
              Organiser console
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} Luma Live. Built for the love of showing up.</p>
          <p>Prices include all booking fees.</p>
        </div>
      </div>
    </footer>
  );
}