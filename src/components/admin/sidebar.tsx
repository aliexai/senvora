"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  Wrench,
  FileText,
  Inbox,
  Settings,
  ExternalLink,
  LogOut,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useHydrated } from "@/lib/use-hydrated";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/services", label: "Services", icon: Wrench },
  { href: "/admin/content", label: "Website Content", icon: FileText },
  { href: "/admin/ceo", label: "CEO Profile", icon: UserRound },
  { href: "/admin/inquiries", label: "Inquiries", icon: Inbox },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminSidebar({ name, email }: { name: string; email: string }) {
  const pathname = usePathname();
  const clientPathname = useHydrated() ? pathname : null;

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-white/10 bg-panel text-white md:min-h-screen md:w-64 md:border-r md:border-b-0">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent/15 text-accent">
          <ShieldCheck size={18} />
        </span>
        <div className="leading-tight">
          <p className="font-display text-[0.9rem] font-semibold tracking-[0.18em]">SENVORA</p>
          <p className="label text-[0.55rem] text-white/40">Admin console</p>
        </div>
      </div>

      <nav
        className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible md:pb-0"
        aria-label="Admin"
      >
        {NAV.map((item) => {
          const active =
            clientPathname !== null &&
            (item.exact
              ? clientPathname === item.href
              : clientPathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-[0.875rem] transition-colors ${
                active
                  ? "bg-white/10 text-white"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              <item.icon size={16} className={active ? "text-accent" : ""} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="hidden border-t border-white/10 p-4 md:block">
        <div className="mb-3">
          <p className="truncate text-[0.85rem] text-white">{name}</p>
          <p className="truncate font-mono text-[0.7rem] text-white/40">{email}</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 rounded-md px-2 py-2 text-[0.8rem] text-white/60 transition-colors hover:bg-white/5 hover:text-white"
          >
            <ExternalLink size={14} />
            View website
          </Link>
          <form action="/api/auth/logout" method="post">
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-[0.8rem] text-white/60 transition-colors hover:bg-white/5 hover:text-accent"
            >
              <LogOut size={14} />
              Sign out
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-white/10 p-3 md:hidden">
        <form action="/api/auth/logout" method="post">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-md border border-white/15 px-3 py-2.5 text-[0.8rem] text-white/70"
          >
            <LogOut size={14} />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
