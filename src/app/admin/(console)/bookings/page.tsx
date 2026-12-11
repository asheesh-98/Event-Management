import type { Metadata } from "next";
import { BookingsAdminView } from "@/components/admin/bookings-admin-view";

export const metadata: Metadata = {
  title: "Bookings",
  description: "Every ticket sold across your catalogue.",
};

export default function ConsoleBookingsPage() {
  return <BookingsAdminView />;
}
