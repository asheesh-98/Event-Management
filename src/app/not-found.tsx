import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-5 py-24">
        <div className="max-w-md text-center">
          <p className="font-display text-7xl text-primary">404</p>
          <h1 className="mt-3 font-display text-3xl tracking-tight">
            This page has left the venue
          </h1>
          <p className="mt-3 text-sm text-pretty text-muted-foreground">
            The event or page you&apos;re looking for isn&apos;t here. It may
            have ended or been removed.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            <Button asChild>
              <Link href="/events">Browse events</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/">Go home</Link>
            </Button>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}