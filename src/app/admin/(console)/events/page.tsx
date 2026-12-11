import type { Metadata } from "next";
import { EventsView } from "@/components/admin/events-view";

export const metadata: Metadata = {
  title: "Events",
  description: "Publish events, top up seats and keep everything on sale.",
};

export default function ConsoleEventsPage() {
  return <EventsView />;
}
