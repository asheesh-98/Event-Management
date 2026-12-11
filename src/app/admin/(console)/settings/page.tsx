import type { Metadata } from "next";
import { SettingsView } from "@/components/admin/settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your organiser profile and sign-in credentials.",
};

export default function ConsoleSettingsPage() {
  return <SettingsView />;
}
