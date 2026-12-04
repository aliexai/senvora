"use client";

import { useRef, useState } from "react";
import { Save, Loader2, Check, AlertCircle, ImagePlus } from "lucide-react";
import { changePasswordAction, saveContentAction, saveSettingsAction, updateProfileAction } from "@/app/admin/actions";
import { ACCEPTED, uploadImage, validateImageFile } from "@/lib/upload-client";

type SectionId = "account" | "password" | "contact" | "social" | "seo" | "brand";
type Status = { kind: "ok" | "err"; msg: string } | null;

type FieldCfg = { key: string; label: string; type?: "text" | "textarea" | "url"; rows?: number; placeholder?: string };

const CONTACT: FieldCfg[] = [
  { key: "contact.email", label: "Email address", type: "text" },
  { key: "contact.phone", label: "Phone number", type: "text" },
  { key: "contact.whatsapp", label: "WhatsApp number", type: "text" },
  { key: "contact.address", label: "Office address", type: "text" },
  { key: "contact.hours", label: "Working hours", type: "text" },
];

const SOCIAL: FieldCfg[] = [
  { key: "social.linkedin", label: "LinkedIn URL", type: "url", placeholder: "https://…" },
  { key: "social.twitter", label: "X / Twitter URL", type: "url", placeholder: "https://…" },
  { key: "social.github", label: "GitHub URL", type: "url", placeholder: "https://…" },
  { key: "social.facebook", label: "Facebook URL", type: "url", placeholder: "https://…" },
  { key: "social.instagram", label: "Instagram URL", type: "url", placeholder: "https://…" },
];

const SEO: FieldCfg[] = [
  { key: "seo.siteTitle", label: "Default page title", type: "text" },
  { key: "seo.defaultDescription", label: "Default meta description", type: "textarea", rows: 3 },
  { key: "seo.keywords", label: "Keywords (comma separated)", type: "textarea", rows: 2 },
  { key: "seo.ogImage", label: "Open Graph image path", type: "text", placeholder: "/images/hero.jpg" },
];

export default function SettingsForms({
  content,
  settings,
  profile,
}: {
  content: Record<string, string>;
  settings: Record<string, string>;
  profile: { name: string; email: string };
}) {
  const [state, setState] = useState<Record<string, string>>(() => ({
    ...content,
    ...settings,
    "profile.name": profile.name,
    "profile.email": profile.email,
    "pw.current": "",
    "pw.next": "",
  }));
  const [status, setStatus] = useState<Partial<Record<SectionId, Status>>>({});
  const [busy, setBusy] = useState<SectionId | null>(null);
  const faviconRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const set = (key: string, value: string) => setState((s) => ({ ...s, [key]: value }));

  function pick(id: SectionId, keys: string[]): Record<string, string> {
    const out: Record<string, string> = {};
    for (const k of keys) out[k] = state[k] ?? "";
    return out;
  }

  async function run(id: SectionId, fn: () => Promise<{ ok: boolean; error?: string; message?: string }>) {
    setBusy(id);
    setStatus((s) => ({ ...s, [id]: null }));
    try {
      const res = await fn();
      if (!res.ok) throw new Error(res.error || "Could not save.");
      setStatus((s) => ({ ...s, [id]: { kind: "ok", msg: res.message || "Saved." } }));
    } catch (err) {
      setStatus((s) => ({ ...s, [id]: { kind: "err", msg: err instanceof Error ? err.message : "Could not save." } }));
    } finally {
      setBusy(null);
    }
  }

  async function onFavicon(file: File) {
    const problem = validateImageFile(file);
    if (problem) {
      setStatus((s) => ({ ...s, brand: { kind: "err", msg: problem } }));
      return;
    }
    setUploading(true);
    try {
      const { url } = await uploadImage(file);
      set("settings.favicon", url);
      setStatus((s) => ({ ...s, brand: { kind: "ok", msg: "Favicon uploaded — save the brand settings." } }));
    } catch (err) {
      setStatus((s) => ({
        ...s,
        brand: { kind: "err", msg: err instanceof Error ? err.message : "Upload failed." },
      }));
    } finally {
      setUploading(false);
    }
  }

  function StatusLine({ id }: { id: SectionId }) {
    const s = status[id];
    if (!s) return null;
    return (
      <p
        className={`mt-4 flex items-start gap-2 rounded-md border px-4 py-3 text-[0.85rem] ${
          s.kind === "ok"
            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
            : "border-red-200 bg-red-50 text-red-700"
        }`}
      >
        {s.kind === "ok" ? (
          <Check size={15} className="mt-0.5 shrink-0" />
        ) : (
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
        )}
        {s.msg}
      </p>
    );
  }

  function Fields({ cfg, idPrefix }: { cfg: FieldCfg[]; idPrefix: string }) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {cfg.map((f) => (
          <div key={f.key} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
            <label className="field-label" htmlFor={`${idPrefix}-${f.key}`}>
              {f.label}
            </label>
            {f.type === "textarea" ? (
              <textarea
                id={`${idPrefix}-${f.key}`}
                rows={f.rows ?? 3}
                className="field resize-y"
                value={state[f.key] ?? ""}
                onChange={(e) => set(f.key, e.target.value)}
              />
            ) : (
              <input
                id={`${idPrefix}-${f.key}`}
                className="field"
                value={state[f.key] ?? ""}
                placeholder={f.placeholder}
                onChange={(e) => set(f.key, e.target.value)}
              />
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Account */}
      <section className="card p-6">
        <h2 className="text-[1.05rem] font-semibold text-ink">Admin account</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="ac-name">
              Display name
            </label>
            <input
              id="ac-name"
              className="field"
              value={state["profile.name"] ?? ""}
              onChange={(e) => set("profile.name", e.target.value)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="ac-email">
              Email address
            </label>
            <input
              id="ac-email"
              type="email"
              className="field"
              value={state["profile.email"] ?? ""}
              onChange={(e) => set("profile.email", e.target.value)}
            />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy === "account"}
            onClick={() =>
              run("account", () => updateProfileAction(state["profile.name"] ?? "", state["profile.email"] ?? ""))
            }
          >
            {busy === "account" ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            Save account
          </button>
        </div>
        <StatusLine id="account" />
      </section>

      {/* Password */}
      <section className="card p-6">
        <h2 className="text-[1.05rem] font-semibold text-ink">Change password</h2>
        <p className="mt-1.5 text-[0.85rem] text-mute">Minimum 10 characters. Stored as a bcrypt hash.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="pw-current">
              Current password
            </label>
            <input
              id="pw-current"
              type="password"
              className="field"
              autoComplete="current-password"
              value={state["pw.current"] ?? ""}
              onChange={(e) => set("pw.current", e.target.value)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="pw-next">
              New password
            </label>
            <input
              id="pw-next"
              type="password"
              className="field"
              autoComplete="new-password"
              value={state["pw.next"] ?? ""}
              onChange={(e) => set("pw.next", e.target.value)}
            />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy === "password"}
            onClick={async () => {
              await run("password", () => changePasswordAction(state["pw.current"] ?? "", state["pw.next"] ?? ""));
              set("pw.current", "");
              set("pw.next", "");
            }}
          >
            {busy === "password" ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            Update password
          </button>
        </div>
        <StatusLine id="password" />
      </section>

      {/* Contact */}
      <section className="card p-6">
        <h2 className="text-[1.05rem] font-semibold text-ink">Contact information</h2>
        <p className="mt-1.5 text-[0.85rem] text-mute">Shown in the footer, contact page and enquiry replies.</p>
        <div className="mt-5">
          <Fields cfg={CONTACT} idPrefix="ct" />
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy === "contact"}
            onClick={() => run("contact", () => saveContentAction(pick("contact", CONTACT.map((f) => f.key))))}
          >
            {busy === "contact" ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            Save contact details
          </button>
        </div>
        <StatusLine id="contact" />
      </section>

      {/* Social */}
      <section className="card p-6">
        <h2 className="text-[1.05rem] font-semibold text-ink">Social media</h2>
        <p className="mt-1.5 text-[0.85rem] text-mute">Leave a field blank to hide that icon in the footer.</p>
        <div className="mt-5">
          <Fields cfg={SOCIAL} idPrefix="so" />
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy === "social"}
            onClick={() => run("social", () => saveContentAction(pick("social", SOCIAL.map((f) => f.key))))}
          >
            {busy === "social" ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            Save social links
          </button>
        </div>
        <StatusLine id="social" />
      </section>

      {/* SEO */}
      <section className="card p-6">
        <h2 className="text-[1.05rem] font-semibold text-ink">SEO settings</h2>
        <p className="mt-1.5 text-[0.85rem] text-mute">
          Defaults for page titles and descriptions. Individual projects and services have their own metadata fields.
        </p>
        <div className="mt-5">
          <Fields cfg={SEO} idPrefix="seo" />
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy === "seo"}
            onClick={() => run("seo", () => saveContentAction(pick("seo", SEO.map((f) => f.key))))}
          >
            {busy === "seo" ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            Save SEO
          </button>
        </div>
        <StatusLine id="seo" />
      </section>

      {/* Brand & site */}
      <section className="card p-6">
        <h2 className="text-[1.05rem] font-semibold text-ink">Brand &amp; site settings</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="br-logotext">
              Logo wordmark
            </label>
            <input
              id="br-logotext"
              className="field"
              value={state["settings.logoText"] ?? ""}
              onChange={(e) => set("settings.logoText", e.target.value)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="br-logosub">
              Logo sub-line
            </label>
            <input
              id="br-logosub"
              className="field"
              value={state["settings.logoSub"] ?? ""}
              onChange={(e) => set("settings.logoSub", e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="br-favicon">
              Favicon
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                id="br-favicon"
                className="field flex-1"
                value={state["settings.favicon"] ?? ""}
                onChange={(e) => set("settings.favicon", e.target.value)}
              />
              <input
                ref={faviconRef}
                type="file"
                accept={ACCEPTED}
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onFavicon(f);
                  e.target.value = "";
                }}
              />
              <button type="button" className="btn btn-ghost" onClick={() => faviconRef.current?.click()}>
                {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />}
                Upload
              </button>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="flex cursor-pointer items-center gap-3 rounded-md border border-line px-4 py-3 text-[0.875rem] text-ink">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[#00C9E8]"
                checked={(state["settings.contactFormEnabled"] ?? "true") !== "false"}
                onChange={(e) => set("settings.contactFormEnabled", e.target.checked ? "true" : "false")}
              />
              Contact form enabled
            </label>
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy === "brand"}
            onClick={() =>
              run("brand", () =>
                saveSettingsAction(pick("brand", ["settings.logoText", "settings.logoSub", "settings.favicon", "settings.contactFormEnabled"])),
              )
            }
          >
            {busy === "brand" ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            Save settings
          </button>
        </div>
        <StatusLine id="brand" />
      </section>
    </div>
  );
}
