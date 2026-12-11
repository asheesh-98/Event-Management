import type { Metadata } from "next";
import { AdminView } from "@/components/admin/admin-view";

export const metadata: Metadata = {
  title: "Organiser console",
  description: "Publish events, manage seats and keep your listings up to date.",
};

export default function AdminPage() {
  return <AdminView />;
}