import Navbar from "@/components/site/navbar";
import Footer from "@/components/site/footer";
import { getContactInfo, getContent, getSocialLinks } from "@/lib/site";
import type { ReactNode } from "react";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [contact, social, siteTitle] = await Promise.all([
    getContactInfo(),
    getSocialLinks(),
    getContent("seo.siteTitle", "SENVORA Technologies — Secure. Build. Innovate."),
  ]);

  const url = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "SENVORA Technologies",
    alternateName: "SENVORA",
    url,
    logo: `${url}/images/favicon.svg`,
    slogan: "Secure. Build. Innovate.",
    description:
      "Cybersecurity, software development, web solutions and digital innovation company delivering secure digital products and business systems.",
    email: contact.email,
    telephone: contact.phone,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lahore",
      addressRegion: "Punjab",
      addressCountry: "PK",
    },
    sameAs: Object.values(social).filter(Boolean),
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteTitle,
    url,
    inLanguage: "en",
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
