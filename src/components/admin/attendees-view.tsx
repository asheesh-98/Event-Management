"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Search,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import type { AdminCustomer } from "@/lib/types";
import { apiFetch, ApiClientError } from "@/lib/api-client";
import { currency, formatDay, initials } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader, StatCard } from "./page-header";

export function AttendeesView() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ customers: AdminCustomer[] }>(
        "/api/admin/customers",
      );
      setCustomers(data.customers);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "We couldn't load your attendees.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => {
    const buyers = customers.filter((c) => c.bookings > 0);
    const spend = customers.reduce((sum, c) => sum + c.spent, 0);
    const tickets = customers.reduce((sum, c) => sum + c.tickets, 0);
    return {
      total: customers.length,
      buyers: buyers.length,
      spend,
      avg: buyers.length > 0 ? Math.round(spend / buyers.length) : 0,
      tickets,
    };
  }, [customers]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return customers;
    return customers.filter((c) =>
      [c.name, c.email].join(" ").toLowerCase().includes(term),
    );
  }, [customers, search]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="People"
        title="Attendees"
        description="Everyone who has an account, ranked by what they've spent."
        actions={
          <Button variant="outline" size="sm" onClick={load}>
            <RefreshCw /> Refresh
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<Users />} label="Accounts" value={stats.total} />
        <StatCard
          icon={<UserCheck />}
          label="Have booked"
          value={stats.buyers}
          tone="positive"
        />
        <StatCard
          icon={<Wallet />}
          label="Total spend"
          value={currency(stats.spend)}
          tone="primary"
        />
        <StatCard
          icon={<Users />}
          label="Avg. per buyer"
          value={currency(stats.avg)}
        />
      </div>

      <div>
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email"
            aria-label="Search attendees"
            className="h-10 pl-9"
          />
        </div>

        {error ? (
          <div className="mt-4 flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={load}>
              <RefreshCw /> Try again
            </Button>
          </div>
        ) : loading ? (
          <div className="mt-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-2xl" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
            <div className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <Users className="size-5" />
            </div>
            <h3 className="mt-4 font-display text-2xl">
              {customers.length === 0 ? "No accounts yet" : "No attendees match"}
            </h3>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              {customers.length === 0
                ? "People appear here as soon as they create an account."
                : "Try a different name or email."}
            </p>
            {customers.length > 0 ? (
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => setSearch("")}
              >
                Clear search
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 overflow-hidden rounded-2xl border bg-card shadow-sm">
            <div className="hidden grid-cols-[1.8fr_0.7fr_0.7fr_0.9fr_0.9fr] gap-4 border-b bg-muted/40 px-5 py-2.5 text-[0.7rem] font-semibold tracking-wide text-muted-foreground uppercase md:grid">
              <span>Person</span>
              <span className="text-right">Bookings</span>
              <span className="text-right">Tickets</span>
              <span className="text-right">Spent</span>
              <span className="text-right">Joined</span>
            </div>
            <div className="divide-y">
              {visible.map((customer) => (
                <div
                  key={customer.id}
                  className="grid gap-3 p-4 transition-colors hover:bg-secondary/30 md:grid-cols-[1.8fr_0.7fr_0.7fr_0.9fr_0.9fr] md:items-center md:gap-4 md:px-5 md:py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold">
                      {initials(customer.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium">
                          {customer.name}
                        </p>
                        {customer.role === "admin" ? (
                          <Badge className="border-0 bg-primary/12 text-primary">
                            Organiser
                          </Badge>
                        ) : null}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {customer.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:block md:text-right">
                    <span className="text-xs text-muted-foreground md:hidden">
                      Bookings
                    </span>
                    <span className="text-sm tabular-nums">
                      {customer.bookings}
                    </span>
                  </div>

                  <div className="flex items-center justify-between md:block md:text-right">
                    <span className="text-xs text-muted-foreground md:hidden">
                      Tickets
                    </span>
                    <span className="text-sm tabular-nums">
                      {customer.tickets}
                    </span>
                  </div>

                  <div className="flex items-center justify-between md:block md:text-right">
                    <span className="text-xs text-muted-foreground md:hidden">
                      Spent
                    </span>
                    <span className="text-sm font-semibold tabular-nums">
                      {currency(customer.spent)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between md:block md:text-right">
                    <span className="text-xs text-muted-foreground md:hidden">
                      Joined
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {formatDay(customer.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
