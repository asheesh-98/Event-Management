import type { Metadata } from "next";
import { DashboardView } from "@/components/admin/dashboard-view";

export const metadata: Metadata = {
  title: "Overview",
  description: "Track revenue, tickets and attendees across your events.",
};

export default function ConsoleHomePage() {
  return <DashboardView />;
}
