import type { Metadata } from "next";
import { AttendeesView } from "@/components/admin/attendees-view";

export const metadata: Metadata = {
  title: "Attendees",
  description: "Everyone with an account, ranked by what they've spent.",
};

export default function ConsoleAttendeesPage() {
  return <AttendeesView />;
}
