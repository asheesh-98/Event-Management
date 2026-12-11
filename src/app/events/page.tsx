import type { Metadata } from "next";
import { CATEGORIES, type Category } from "@/lib/types";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EventsExplorer } from "@/components/events-explorer";

export const metadata: Metadata = {
  title: "All events",
  description: "Browse every upcoming concert, conference, sports and theatre event.",
};

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const rawCategory =
    typeof params.category === "string" ? params.category : "";
  const category = (CATEGORIES as readonly string[]).includes(rawCategory)
    ? (rawCategory as Category)
    : "";

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <EventsExplorer initialQuery={q} initialCategory={category} />
      </main>
      <SiteFooter />
    </div>
  );
}