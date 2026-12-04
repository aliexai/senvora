import type { ReactNode } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/session";
import AdminSidebar from "@/components/admin/sidebar";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · SENVORA Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col bg-tint md:flex-row">
      <AdminSidebar name={session.name} email={session.email} />
      <div className="min-w-0 flex-1">
        <main className="p-5 sm:p-7 lg:p-9">{children}</main>
      </div>
    </div>
  );
}
