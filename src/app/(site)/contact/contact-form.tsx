"use client";

import { useState } from "react";
import { ArrowUpRight, CheckCircle2, Loader2, AlertCircle } from "lucide-react";

type Status = "idle" | "loading" | "success" | "error";

export default function ContactForm({ defaultSubject = "" }: { defaultSubject?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    const name = String(data.name ?? "").trim();
    const email = String(data.email ?? "").trim();
    const msg = String(data.message ?? "").trim();

    if (name.length < 2) {
      setStatus("error");
      setMessage("Please enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }
    if (msg.length < 10) {
      setStatus("error");
      setMessage("Please tell us a little more — at least 10 characters.");
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || "Something went wrong. Please email us directly.");
      }
      setStatus("success");
      setMessage(json.message || "Thank you — your enquiry has been received. We will reply shortly.");
      form.reset();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  if (status === "success") {
    return (
      <div className="card flex flex-col items-start gap-4 p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-success">
          <CheckCircle2 size={20} />
        </span>
        <div>
          <h3 className="text-[1.1rem] font-semibold text-ink">Message sent</h3>
          <p className="mt-2 text-[0.925rem] leading-relaxed text-mute">{message}</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => setStatus("idle")}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="c-name">
            Full name *
          </label>
          <input id="c-name" name="name" className="field" placeholder="Your name" autoComplete="name" required />
        </div>
        <div>
          <label className="field-label" htmlFor="c-email">
            Email address *
          </label>
          <input
            id="c-email"
            name="email"
            type="email"
            className="field"
            placeholder="you@company.com"
            autoComplete="email"
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor="c-phone">
            Phone / WhatsApp
          </label>
          <input id="c-phone" name="phone" className="field" placeholder="+92 …" autoComplete="tel" />
        </div>
        <div>
          <label className="field-label" htmlFor="c-subject">
            Subject
          </label>
          <input
            id="c-subject"
            name="subject"
            className="field"
            placeholder="What is this about?"
            defaultValue={defaultSubject}
          />
        </div>
      </div>

      <div className="mt-5">
        <label className="field-label" htmlFor="c-message">
          Message *
        </label>
        <textarea
          id="c-message"
          name="message"
          rows={6}
          className="field resize-y"
          placeholder="Tell us about your project, timeline and any security concerns."
          required
        />
      </div>

      {status === "error" && (
        <p className="mt-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3.5 py-3 text-[0.85rem] text-red-700">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {message}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="font-mono text-[0.68rem] tracking-[0.12em] text-mute uppercase">
          Replies within one business day
        </p>
        <button type="submit" className="btn btn-primary" disabled={status === "loading"}>
          {status === "loading" ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Sending…
            </>
          ) : (
            <>
              Send message
              <ArrowUpRight size={16} />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
