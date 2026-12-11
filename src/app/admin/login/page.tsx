import type { Metadata } from "next";
import { OrganiserLoginForm } from "@/components/admin/organiser-login-form";

export const metadata: Metadata = {
  title: "Organiser sign in",
  description: "Sign in to the Luma organiser console.",
};

export default function OrganiserLoginPage() {
  return <OrganiserLoginForm />;
}
