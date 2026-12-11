import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  IndianRupee,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import { Logo } from "@/components/logo";

const metrics = [
  { icon: IndianRupee, label: "Revenue", value: "₹12.4L", hint: "+18% this month" },
  { icon: Ticket, label: "Tickets sold", value: "3,208", hint: "across 8 events" },
  { icon: BarChart3, label: "Sell-through", value: "74%", hint: "of total capacity" },
];

export function OrganiserAuthShell({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <aside className="relative hidden overflow-hidden bg-[#0b1020] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-24 size-[32rem] rounded-full bg-primary/30 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 size-[26rem] rounded-full bg-indigo-500/20 blur-[110px]"
        />

        <div className="relative flex items-center justify-between">
          <Logo className="text-white" />
          <span className="rounded-full border border-white/15 px-3 py-1 text-[0.65rem] font-semibold tracking-[0.16em] text-white/70 uppercase">
            Organiser
          </span>
        </div>

        <div className="relative max-w-md">
          <h2 className="font-display text-[clamp(2.6rem,4vw,3.9rem)] leading-[0.95] tracking-tight text-balance">
            Run your events with calm.
          </h2>
          <p className="mt-5 text-sm text-pretty text-white/70">
            Publish listings, top up seats, track sell-through and keep an eye on
            every booking — all from one console.
          </p>

          <div className="mt-8 space-y-2.5">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 backdrop-blur"
              >
                <span className="grid size-9 place-items-center rounded-lg bg-white/10">
                  <metric.icon className="size-4 text-primary" />
                </span>
                <div className="flex-1">
                  <p className="text-[0.7rem] tracking-wide text-white/50 uppercase">
                    {metric.label}
                  </p>
                  <p className="text-sm font-semibold">{metric.value}</p>
                </div>
                <span className="text-xs text-white/50">{metric.hint}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/50">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="size-3.5" /> Secure organiser access
          </span>
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5" /> Real-time availability
          </span>
        </div>
      </aside>

      <main className="flex flex-col items-center justify-center bg-background px-5 py-10 sm:px-8">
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
            Looking for tickets?{" "}
            <Link href="/login" className="underline underline-offset-4">
              Sign in as an attendee
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
