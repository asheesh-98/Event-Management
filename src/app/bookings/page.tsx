import type { Metadata } from "next";
import { BookingsView } from "@/components/bookings-view";

export const metadata: Metadata = {
  title: "My bookings",
  description: "View and manage the tickets you've booked with Luma.",
};

export default function BookingsPage() {
  return <BookingsView />;
}