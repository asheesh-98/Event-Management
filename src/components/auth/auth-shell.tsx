import Link from "next/link";
import { Check, ShieldCheck, Ticket, Zap } from "lucide-react";
import { Logo } from "@/components/logo";

const highlights = [
  { icon: Zap, label: "Live seat availability" },
  { icon: Ticket, label: "Instant booking confirmation" },
  { icon: ShieldCheck, label: "Free cancellation before showtime" },
];

export function AuthShell({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-foreground p-12 text-background lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -left-24 size-[30rem] rounded-full bg-primary/30 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -bottom-24 size-[26rem] rounded-full bg-primary/20 blur-[100px]"
        />
        <div className="relative">
          <Logo className="text-background" />
        </div>

        <div className="relative max-w-md">
          <h2 className="font-display text-[clamp(2.75rem,4vw,4rem)] leading-[0.95] tracking-tight text-balance">
            Good nights start here.
          </h2>
          <p className="mt-5 text-sm text-pretty text-background/70">
            One account for every ticket. Discover what&apos;s on, book in
            seconds, and keep your plans in one calm place.
          </p>
          <ul className="mt-8 space-y-3">
            {highlights.map((item) => (
              <li
                key={item.label}
                className="flex items-center gap-3 text-sm text-background/80"
              >
                <span className="grid size-8 place-items-center rounded-full bg-background/10">
                  <item.icon className="size-4 text-primary" />
                </span>
                {item.label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex flex-wrap items-center gap-2 text-xs text-background/60">
          {["Concerts", "Conferences", "Sports", "Theatre"].map((item) => (
            <span
              key={item}
              className="rounded-full border border-background/20 px-3 py-1"
            >
              {item}
            </span>
          ))}
        </div>
      </aside>

      <main className="flex flex-col items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          {children}
          {footer ? (
            <div className="mt-8 border-t pt-5 text-sm text-muted-foreground">
              {footer}
            </div>
          ) : null}
          <p className="mt-10 text-center text-xs text-muted-foreground">
            By continuing you agree to Luma&apos;s{" "}
            <Link href="/" className="underline underline-offset-4">
              terms
            </Link>{" "}
            and{" "}
            <Link href="/" className="underline underline-offset-4">
              privacy policy
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}