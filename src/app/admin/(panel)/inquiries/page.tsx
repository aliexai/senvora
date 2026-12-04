import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { inquiries } from "@/db/schema";
import InquiryActions from "@/components/admin/inquiry-actions";

export const metadata: Metadata = { title: "Inquiries" };

const STATUS_STYLE: Record<string, string> = {
  unread: "bg-accent-soft text-accent-deep",
  read: "bg-tint text-mute",
  replied: "bg-emerald-50 text-success",
};

export default async function AdminInquiriesPage() {
  const rows = await db.select().from(inquiries).orderBy(desc(inquiries.createdAt));

  return (
    <div className="mx-auto max-w-5xl">
      <p className="label text-accent-deep">Communication</p>
      <h1 className="mt-3 text-[1.9rem] font-semibold text-ink">Inquiries</h1>
      <p className="mt-2 text-[0.9rem] text-mute">
        {rows.length} message{rows.length === 1 ? "" : "s"} submitted through the website contact form.
      </p>

      {rows.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <p className="label text-accent-deep">No inquiries yet</p>
          <p className="mx-auto mt-3 max-w-md text-[0.9rem] leading-relaxed text-mute">
            Messages sent through the contact form appear here with the sender&apos;s details, so you can reply directly
            by email.
          </p>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {rows.map((i) => (
            <li key={i.id} className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-[1rem] font-semibold text-ink">{i.name}</h2>
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[0.62rem] tracking-[0.14em] uppercase ${
                        STATUS_STYLE[i.status] ?? STATUS_STYLE.read
                      }`}
                    >
                      {i.status}
                    </span>
                    <span className="font-mono text-[0.68rem] text-mute">
                      {i.createdAt.toLocaleString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[0.875rem] text-mute">
                    <a href={`mailto:${i.email}`} className="text-accent-deep hover:underline">
                      {i.email}
                    </a>
                    {i.phone ? <span className="ml-3">{i.phone}</span> : null}
                  </p>
                  <p className="mt-3 font-mono text-[0.72rem] tracking-[0.12em] text-accent-deep uppercase">
                    {i.subject}
                  </p>
                </div>
                <InquiryActions id={i.id} status={i.status} />
              </div>

              <p className="mt-4 border-t border-line pt-4 text-[0.925rem] leading-relaxed whitespace-pre-line text-ink-soft">
                {i.message}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <a href={`mailto:${i.email}?subject=Re: ${encodeURIComponent(i.subject)}`} className="btn btn-ghost !py-2 !text-[0.8rem]">
                  Reply by email
                </a>
                <a
                  href={`https://wa.me/${i.phone.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`btn btn-ghost !py-2 !text-[0.8rem] ${i.phone ? "" : "pointer-events-none opacity-40"}`}
                >
                  WhatsApp
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
