import Link from "next/link";
import { Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";
import Logo from "@/components/logo";
import {
  FacebookIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/social-icons";
import type { ReactElement } from "react";
import { getContactInfo, getServices, getSocialLinks } from "@/lib/site";

const SOCIAL_ICON: Record<string, (p: { size?: number; className?: string }) => ReactElement> = {
  linkedin: LinkedInIcon,
  github: GitHubIcon,
  twitter: XIcon,
  facebook: FacebookIcon,
  instagram: InstagramIcon,
};

const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Projects" },
  { href: "/our-process", label: "Our Process" },
  { href: "/contact", label: "Contact" },
];

export default async function Footer() {
  const [contact, social, services, description] = await Promise.all([
    getContactInfo(),
    getSocialLinks(),
    getServices(),
    import("@/lib/site").then((m) => m.getContent("footer.description", "")),
  ]);

  const socialEntries = Object.entries(social).filter(([, v]) => Boolean(v));

  return (
    <footer className="relative overflow-hidden bg-panel text-white">
      <div className="tech-grid-dark absolute inset-0 opacity-70" aria-hidden />
      <div className="container-x relative py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo wordmarkColor="text-white" subColor="text-white/50" />
            <p className="mt-5 max-w-sm text-[0.9rem] leading-relaxed text-white/60">{description}</p>
            <p className="label mt-6 text-accent">Secure. Build. Innovate.</p>
          </div>

          <div className="md:col-span-2">
            <h3 className="label mb-4 text-white/40">Navigation</h3>
            <ul className="space-y-2.5">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="text-[0.9rem] text-white/70 transition-colors hover:text-accent">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="label mb-4 text-white/40">Services</h3>
            <ul className="space-y-2.5">
              {services.slice(0, 6).map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/services/${s.slug}`}
                    className="text-[0.9rem] leading-snug text-white/70 transition-colors hover:text-accent"
                  >
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="label mb-4 text-white/40">Contact</h3>
            <ul className="space-y-3 text-[0.9rem] text-white/70">
              <li>
                <a href={`mailto:${contact.email}`} className="flex items-start gap-2.5 transition-colors hover:text-accent">
                  <Mail size={15} className="mt-0.5 shrink-0 text-accent" />
                  <span className="break-all">{contact.email}</span>
                </a>
              </li>
              <li>
                <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="flex items-start gap-2.5 transition-colors hover:text-accent">
                  <Phone size={15} className="mt-0.5 shrink-0 text-accent" />
                  <span>{contact.phone}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 shrink-0 text-accent" />
                <span>{contact.address}</span>
              </li>
            </ul>

            {socialEntries.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {socialEntries.map(([key, url]) => {
                  const Icon = SOCIAL_ICON[key] ?? ArrowUpRight;
                  return (
                    <a
                      key={key}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={key}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-white/70 transition-colors hover:border-accent hover:text-accent"
                    >
                      <Icon size={15} />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-[0.8rem] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} SENVORA Technologies. All rights reserved.
          </p>
          <p className="label text-white/35">Secure. Build. Innovate.</p>
        </div>
      </div>
    </footer>
  );
}
