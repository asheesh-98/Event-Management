import type { Metadata } from "next";
import { OrganiserRegisterForm } from "@/components/admin/organiser-register-form";

export const metadata: Metadata = {
  title: "Create organiser account",
  description: "Create an organiser account and start selling tickets on Luma.",
};

export default function OrganiserRegisterPage() {
  return <OrganiserRegisterForm />;
}
