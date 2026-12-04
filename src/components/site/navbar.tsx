"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import Logo from "@/components/logo";
import { useHydrated } from "@/lib/use-hydrated";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Projects" },
  { href: "/our-process", label: "Our Process" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menu, setMenu] = useState<{ pathname: string; open: boolean }>({
    pathname: "",
    open: false,
  });
  const open = menu.pathname === pathname && menu.open;
  const [scrolled, setScrolled] = useState(false);
  const clientPathname = useHydrated() ? pathname : null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-white/95 backdrop-blur transition-shadow ${
        scrolled ? "border-line shadow-[0_1px_20px_-12px_rgba(16,24,39,0.35)]" : "border-transparent"
      }`}
    >
      <div className="container-x flex h-[72px] items-center justify-between gap-6">
        <Link href="/" aria-label="SENVORA Technologies — home" className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {LINKS.map((l) => {
            const active =
              clientPathname !== null &&
              (l.href === "/" ? clientPathname === "/" : clientPathname.startsWith(l.href));
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`relative rounded-md px-3 py-2 text-[0.875rem] transition-colors ${
                  active ? "text-ink" : "text-mute hover:text-ink"
                }`}
              >
                {l.label}
                {active && (
                  <span className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-accent" aria-hidden />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:block">
          <Link href="/contact?topic=quote" className="btn btn-accent">
            Get a Quote
            <ArrowUpRight size={15} strokeWidth={2.2} />
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line text-ink lg:hidden"
          onClick={() =>
            setMenu((current) => ({
              pathname,
              open: current.pathname === pathname ? !current.open : true,
            }))
          }
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-line bg-white lg:hidden">
          <nav className="container-x flex flex-col py-3" aria-label="Mobile">
            {LINKS.map((l) => {
              const active =
                clientPathname !== null &&
                (l.href === "/" ? clientPathname === "/" : clientPathname.startsWith(l.href));
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`rounded-md px-2 py-3 text-[0.95rem] transition-colors ${
                    active ? "text-ink" : "text-mute hover:text-ink"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
            <Link href="/contact?topic=quote" className="btn btn-accent mt-3 mb-2">
              Get a Quote
              <ArrowUpRight size={15} strokeWidth={2.2} />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
