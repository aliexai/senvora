"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Save,
  Trash2,
  ChevronUp,
  ChevronDown,
  Pencil,
  ImagePlus,
  Loader2,
  Check,
  AlertCircle,
  X,
} from "lucide-react";
import { deleteServiceAction, moveServiceAction, saveServiceAction } from "@/app/admin/actions";
import { ACCEPTED, uploadImage, validateImageFile } from "@/lib/upload-client";
import { SERVICE_ICONS, type ServiceInput } from "@/lib/admin-types";

type ServiceRow = ServiceInput & { id: string; sortOrder: number };

const BLANK: ServiceInput = {
  title: "",
  slug: "",
  summary: "",
  description: "",
  icon: "shield-check",
  image: "",
  features: [],
  published: true,
  seoTitle: "",
  seoDescription: "",
};

function toForm(s: ServiceRow | ServiceInput) {
  return { ...s };
}

export default function ServiceManager({ services }: { services: ServiceRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<ServiceInput>(BLANK);
  const [featureText, setFeatureText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof ServiceInput>(key: K, value: ServiceInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  function startEdit(s: ServiceRow) {
    setEditing(s.id);
    setForm(toForm(s));
    setFeatureText(s.features.join("\n"));
    setError("");
    setNotice("");
  }

  function startNew() {
    setEditing("new");
    setForm(BLANK);
    setFeatureText("");
    setError("");
    setNotice("");
  }

  async function onImage(file: File) {
    const problem = validateImageFile(file);
    if (problem) return setError(problem);
    setProgress(0);
    try {
      const { url } = await uploadImage(file, setProgress);
      set("image", url);
      setNotice("Image uploaded — save to apply it.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setProgress(null);
    }
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!form.title.trim()) return setError("Title is required.");
    setSaving(true);
    try {
      const res = await saveServiceAction(editing === "new" ? null : editing, {
        ...form,
        slug: form.slug || form.title,
        features: featureText
          .split(/\r?\n/)
          .map((f) => f.trim())
          .filter(Boolean),
      });
      if (!res.ok) throw new Error(res.error || "Could not save.");
      setNotice(res.message || "Saved.");
      setEditing(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  async function run(fn: () => Promise<{ ok: boolean; error?: string }>) {
    const res = await fn();
    if (!res.ok) setError(res.error || "Action failed.");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[0.9rem] text-mute">
          {services.length} service{services.length === 1 ? "" : "s"} · order and visibility control what appears on the
          website.
        </p>
        <button type="button" className="btn btn-accent" onClick={startNew}>
          <Plus size={16} />
          New service
        </button>
      </div>

      {(error || notice) && (
        <p
          className={`flex items-start gap-2 rounded-md border px-4 py-3 text-[0.85rem] ${
            error ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {error ? <AlertCircle size={15} className="mt-0.5 shrink-0" /> : <Check size={15} className="mt-0.5 shrink-0" />}
          {error || notice}
        </p>
      )}

      {editing && (
        <form onSubmit={onSave} className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[1rem] font-semibold text-ink">
              {editing === "new" ? "New service" : "Edit service"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-md p-1.5 text-mute transition-colors hover:bg-tint hover:text-ink"
              aria-label="Close editor"
            >
              <X size={16} />
            </button>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="s-title">
                Title *
              </label>
              <input
                id="s-title"
                className="field"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                required
              />
            </div>
            <div>
              <label className="field-label" htmlFor="s-slug">
                URL slug
              </label>
              <input
                id="s-slug"
                className="field font-mono text-[0.8rem]"
                value={form.slug}
                onChange={(e) => set("slug", e.target.value)}
                placeholder={form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="s-icon">
                Icon
              </label>
              <select id="s-icon" className="field" value={form.icon} onChange={(e) => set("icon", e.target.value)}>
                {SERVICE_ICONS.map((i) => (
                  <option key={i.value} value={i.value}>
                    {i.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="s-published">
                Visibility
              </label>
              <select
                id="s-published"
                className="field"
                value={form.published ? "1" : "0"}
                onChange={(e) => set("published", e.target.value === "1")}
              >
                <option value="1">Published</option>
                <option value="0">Hidden</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="field-label" htmlFor="s-summary">
              Short description
            </label>
            <textarea
              id="s-summary"
              rows={2}
              className="field resize-y"
              value={form.summary}
              onChange={(e) => set("summary", e.target.value)}
            />
          </div>

          <div className="mt-4">
            <label className="field-label" htmlFor="s-description">
              Full description
            </label>
            <textarea
              id="s-description"
              rows={4}
              className="field resize-y"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="s-features">
                Features (one per line)
              </label>
              <textarea
                id="s-features"
                rows={6}
                className="field resize-y"
                value={featureText}
                onChange={(e) => setFeatureText(e.target.value)}
                placeholder={"Vulnerability Assessment\nSecurity Testing"}
              />
            </div>
            <div>
              <label className="field-label">Service image</label>
              <div className="flex gap-3">
                <div className="h-28 w-36 shrink-0 overflow-hidden rounded-md border border-line bg-tint">
                  {form.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={form.image} alt="" className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="flex-1 space-y-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept={ACCEPTED}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onImage(f);
                      e.target.value = "";
                    }}
                  />
                  <button type="button" className="btn btn-ghost w-full" onClick={() => fileRef.current?.click()}>
                    {progress !== null ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        {progress}%
                      </>
                    ) : (
                      <>
                        <ImagePlus size={15} />
                        Upload
                      </>
                    )}
                  </button>
                  {form.image && (
                    <button
                      type="button"
                      className="w-full py-1.5 text-[0.78rem] text-mute hover:text-red-600"
                      onClick={() => set("image", "")}
                    >
                      Remove image
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="s-seot">
                SEO title
              </label>
              <input
                id="s-seot"
                className="field"
                value={form.seoTitle}
                onChange={(e) => set("seoTitle", e.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="s-seod">
                SEO description
              </label>
              <input
                id="s-seod"
                className="field"
                value={form.seoDescription}
                onChange={(e) => set("seoDescription", e.target.value)}
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Save service
            </button>
          </div>
        </form>
      )}

      <ul className="space-y-3">
        {services.map((s, i) => (
          <li key={s.id} className="card p-5">
            <div className="flex flex-wrap items-start gap-4">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded border border-line bg-tint">
                {s.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                ) : null}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="label text-line-strong">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="text-[1rem] font-semibold text-ink">{s.title}</h3>
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[0.62rem] tracking-[0.14em] uppercase ${
                      s.published ? "bg-emerald-50 text-success" : "bg-tint text-mute"
                    }`}
                  >
                    {s.published ? "Published" : "Hidden"}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-[0.85rem] text-mute">{s.summary}</p>
                <p className="mt-1.5 font-mono text-[0.66rem] text-mute">/services/{s.slug}</p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => run(() => saveServiceAction(s.id, { ...s, published: !s.published }))}
                  className="rounded-md border border-line px-2.5 py-1.5 text-[0.72rem] text-ink transition-colors hover:border-ink"
                >
                  {s.published ? "Hide" : "Publish"}
                </button>
                <button
                  type="button"
                  aria-label="Move up"
                  disabled={i === 0}
                  onClick={() => run(() => moveServiceAction(s.id, -1))}
                  className="rounded-md border border-line p-1.5 text-mute hover:border-ink hover:text-ink disabled:opacity-30"
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  type="button"
                  aria-label="Move down"
                  disabled={i === services.length - 1}
                  onClick={() => run(() => moveServiceAction(s.id, 1))}
                  className="rounded-md border border-line p-1.5 text-mute hover:border-ink hover:text-ink disabled:opacity-30"
                >
                  <ChevronDown size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(s)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-[0.72rem] text-ink transition-colors hover:border-ink"
                >
                  <Pencil size={13} />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`Delete "${s.title}"?`)) run(() => deleteServiceAction(s.id));
                  }}
                  className="rounded-md border border-line p-1.5 text-mute transition-colors hover:border-red-300 hover:text-red-600"
                  aria-label="Delete service"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {services.length === 0 && !editing && (
        <div className="card p-8 text-[0.9rem] text-mute">
          No services yet. Add the first one to populate the services page.
        </div>
      )}
    </div>
  );
}
