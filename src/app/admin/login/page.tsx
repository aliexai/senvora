import { Suspense } from "react";
import type { Metadata } from "next";
import LoginForm from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-tint" />}>
      <LoginForm />
    </Suspense>
  );
}
