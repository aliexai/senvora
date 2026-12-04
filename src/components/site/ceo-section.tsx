import Link from "next/link";
import { ArrowUpRight, MapPin, Quote } from "lucide-react";
import { getContent } from "@/lib/site";
import { Reveal, SectionLabel } from "@/components/reveal";
import {
  FacebookIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/social-icons";

function safeExternalUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export default async function CeoSection({ index = "05" }: { index?: string }) {
  const keys = [
    "ceo.show",
    "ceo.name",
    "ceo.designation",
    "ceo.company",
    "ceo.location",
    "ceo.title",
    "ceo.headline",
    "ceo.quote",
    "ceo.bio",
    "ceo.expertise",
    "ceo.linkedin",
    "ceo.twitter",
    "ceo.github",
    "ceo.facebook",
    "ceo.instagram",
    "ceo.photo",
  ];
  const [
    show,
    name,
    designation,
    company,
    location,
    title,
    headline,
    quote,
    bio,
    expertise,
    linkedin,
    twitter,
    github,
    facebook,
    instagram,
    photo,
  ] = await Promise.all(keys.map((k) => getContent(k, "")));

  if (show === "false") return null;

  const paragraphs = bio.split(/\n\s*\n/).filter(Boolean);
  const tags = expertise
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const socialProfiles = [
    { label: "X / Twitter", url: twitter, Icon: XIcon },
    { label: "GitHub", url: github, Icon: GitHubIcon },
    { label: "Facebook", url: facebook, Icon: FacebookIcon },
    { label: "Instagram", url: instagram, Icon: InstagramIcon },
  ]
    .flatMap((profile) => {
      const href = safeExternalUrl(profile.url);
      return href ? [{ ...profile, href }] : [];
    });
  const linkedinHref = safeExternalUrl(linkedin);

  return (
    <section className="relative border-t border-line bg-tint" aria-labelledby="ceo-heading">
      <div className="container-x py-20 md:py-28">
        <Reveal>
          <SectionLabel index={index}>Leadership</SectionLabel>
          <h2
            id="ceo-heading"
            className="mt-6 max-w-2xl text-[1.8rem] leading-[1.14] font-semibold text-ink sm:text-[2.4rem] md:text-[2.9rem]"
          >
            Meet the Vision Behind SENVORA
          </h2>
          <p className="mt-3 max-w-xl text-[1rem] text-mute">Leadership Driven by Security &amp; Innovation.</p>
        </Reveal>

        <div className="mt-12 grid gap-10 md:grid-cols-12 md:gap-14">
          {/* Portrait */}
          <Reveal className="md:col-span-5" delay={0.05}>
            <figure className="relative">
              <div className="absolute -left-3 -top-3 h-24 w-24 border-l-2 border-t-2 border-accent" aria-hidden />
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-line bg-white shadow-[var(--shadow-lift)]">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo}
                    alt={`${name}, ${designation} of ${company}`}
                    className="h-full w-full object-cover object-top"
                    loading="lazy"
                  />
                ) : (
                  <div className="tech-grid flex h-full w-full items-center justify-center">
                    <span className="label text-mute">Portrait</span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-panel/70 to-transparent" aria-hidden />
                <figcaption className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                  <span className="label text-white/80">{title || "Security Researcher"}</span>
                  <span className="flex items-center gap-1.5 text-[0.7rem] tracking-wide">
                    <MapPin size={12} className="text-accent" />
                    {location}
                  </span>
                </figcaption>
              </div>
            </figure>
          </Reveal>

          {/* Biography */}
          <Reveal className="md:col-span-7" delay={0.12}>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h3 className="text-[1.75rem] font-semibold text-ink sm:text-[2.1rem]">{name}</h3>
              <span className="label text-accent-deep">{designation}</span>
            </div>
            <p className="mt-1 text-[0.9rem] text-mute">
              {company} · {title}
            </p>
            {headline && <p className="mt-2 text-[0.8rem] leading-relaxed text-accent-deep">{headline}</p>}

            {quote && (
              <blockquote className="mt-7 border-l-2 border-accent pl-5">
                <Quote size={18} className="mb-2 text-accent" aria-hidden />
                <p className="font-display text-[1.15rem] leading-snug font-medium text-ink italic sm:text-[1.3rem]">
                  “{quote}”
                </p>
              </blockquote>
            )}

            <div className="mt-7 space-y-4 text-[0.95rem] leading-relaxed text-ink-soft">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {tags.length > 0 && (
              <div className="mt-7">
                <p className="label mb-3 text-mute">Professional expertise</p>
                <ul className="flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <li
                      key={t}
                      className="rounded-full border border-line bg-white px-3 py-1.5 font-mono text-[0.7rem] tracking-wide text-ink-soft"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              {linkedinHref && (
                <a href={linkedinHref} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  <LinkedInIcon size={15} />
                  LinkedIn Profile
                </a>
              )}
              <Link href="/contact" className="btn btn-ghost">
                Contact Sajid
                <ArrowUpRight size={15} />
              </Link>
              {socialProfiles.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${name} on ${label}`}
                  title={label}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-line bg-white text-ink-soft transition-colors hover:border-accent hover:text-accent-deep"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
