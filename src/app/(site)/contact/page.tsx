import type { Metadata } from "next";
import { Mail, Phone, MapPin, Clock, MessageSquare, ShieldCheck } from "lucide-react";
import { getContactInfo, getContent } from "@/lib/site";
import { Reveal, SectionLabel } from "@/components/reveal";
import PageHeader from "@/components/site/page-header";
import ContactForm from "./contact-form";
import { WhatsAppIcon } from "@/components/social-icons";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact SENVORA Technologies for penetration testing, web development, POS systems and custom software enquiries.",
};

type Props = { searchParams: Promise<{ topic?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const { topic } = await searchParams;
  const [contact, hours] = await Promise.all([getContactInfo(), getContent("contact.hours", "")]);

  const subject =
    topic === "quote"
      ? "Request for a quote"
      : topic === "project"
        ? "New project enquiry"
        : "";

  const cards = [
    { icon: Mail, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { icon: Phone, label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}` },
    {
      icon: MessageSquare,
      label: "WhatsApp",
      value: contact.whatsapp || contact.phone,
      href: `https://wa.me/${(contact.whatsapp || contact.phone).replace(/[^0-9]/g, "")}`,
    },
    { icon: MapPin, label: "Office", value: contact.address, href: null },
    { icon: Clock, label: "Hours", value: hours || contact.hours, href: null },
    { icon: ShieldCheck, label: "Engagements", value: "Authorised testing only", href: null },
  ];

  return (
    <>
      <PageHeader
        index="05"
        eyebrow="Contact"
        title={
          <>
            Tell us what you&apos;re building — or what&apos;s <span className="text-accent-deep">worrying</span> you.
          </>
        }
        lede="Send a message with a little context and we will reply with a clear scope, timeline and next step. Security assessments are only performed with written client authorisation."
      />

      <section className="border-b border-line bg-white">
        <div className="container-x grid gap-12 py-16 md:grid-cols-12 md:gap-14 md:py-20">
          <div className="md:col-span-5">
            <Reveal>
              <SectionLabel index="05.1">Direct channels</SectionLabel>
              <div className="mt-7 grid gap-px overflow-hidden rounded-lg border border-line bg-line">
                {cards.map((c) => (
                  <div key={c.label} className="flex items-start gap-4 bg-white p-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-tint text-accent-deep">
                      <c.icon size={17} strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0">
                      <p className="label text-mute">{c.label}</p>
                      {c.href ? (
                        <a
                          href={c.href}
                          target={c.href.startsWith("http") ? "_blank" : undefined}
                          rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="mt-1.5 block truncate text-[0.95rem] text-ink transition-colors hover:text-accent-deep"
                        >
                          {c.value}
                        </a>
                      ) : (
                        <p className="mt-1.5 text-[0.95rem] text-ink">{c.value}</p>
                      )}
                    </div>
                    {c.label === "WhatsApp" && <WhatsAppIcon size={16} className="ml-auto mt-1 text-success" />}
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-lg border border-line bg-tint p-5">
                <p className="label text-accent-deep">Security disclosures</p>
                <p className="mt-2.5 text-[0.875rem] leading-relaxed text-ink-soft">
                  If you are reporting a vulnerability in a system you own or are authorised to test, email us with the
                  affected asset and a description. We acknowledge responsible disclosures before any engagement is
                  discussed.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="md:col-span-7">
            <Reveal delay={0.08}>
              <SectionLabel index="05.2">Send an enquiry</SectionLabel>
              <h2 className="mt-6 text-[1.5rem] font-semibold text-ink sm:text-[1.85rem]">Start the conversation</h2>
              <div className="mt-7">
                <ContactForm defaultSubject={subject} />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
