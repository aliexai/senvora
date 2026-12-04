"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Save, Check, AlertCircle } from "lucide-react";
import { saveContentAction } from "@/app/admin/actions";
import { ACCEPTED, uploadImage, validateImageFile } from "@/lib/upload-client";

const FIELDS = [
  { key: "ceo.name", label: "Full name" },
  { key: "ceo.designation", label: "Designation" },
  { key: "ceo.company", label: "Company" },
  { key: "ceo.location", label: "Location" },
  { key: "ceo.title", label: "Professional title" },
  { key: "ceo.headline", label: "LinkedIn headline" },
  { key: "ceo.quote", label: "Quote" },
  { key: "ceo.linkedin", label: "LinkedIn profile URL" },
  { key: "ceo.twitter", label: "X / Twitter URL" },
  { key: "ceo.github", label: "GitHub URL" },
  { key: "ceo.facebook", label: "Facebook URL" },
  { key: "ceo.instagram", label: "Instagram URL" },
];

export default function CeoEditor({ values }: { values: Record<string, string> }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const f of FIELDS) init[f.key] = values[f.key] ?? "";
    init["ceo.bio"] = values["ceo.bio"] ?? "";
    init["ceo.expertise"] = values["ceo.expertise"] ?? "";
    init["ceo.photo"] = values["ceo.photo"] ?? "";
    init["ceo.show"] = values["ceo.show"] ?? "true";
    return init;
  });
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [status, setStatus] = useState<{ kind: "ok" | "err"; msg: string } | null>(null);

  const set = (key: string, value: string) => setState((s) => ({ ...s, [key]: value }));

  async function onPhoto(file: File) {
    const problem = validateImageFile(file);
    if (problem) return setStatus({ kind: "err", msg: problem });
    setProgress(0);
    try {
      const { url } = await uploadImage(file, setProgress);
      set("ceo.photo", url);
      setStatus({ kind: "ok", msg: "Photo uploaded — save the profile to publish it." });
    } catch (err) {
      setStatus({ kind: "err", msg: err instanceof Error ? err.message : "Upload failed." });
    } finally {
      setProgress(null);
    }
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await saveContentAction(state);
      if (!res.ok) throw new Error(res.error || "Could not save.");
      setStatus({ kind: "ok", msg: "CEO profile saved." });
      router.refresh();
    } catch (err) {
      setStatus({ kind: "err", msg: err instanceof Error ? err.message : "Could not save." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSave} className="card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[1.05rem] font-semibold text-ink">CEO profile</h2>
          <p className="mt-1 text-[0.85rem] text-mute">
            Powers the “Meet the Vision Behind SENVORA” section on the homepage and About page.
          </p>
        </div>
        <label className="flex cursor-pointer items-center gap-2.5 rounded-md border border-line px-3.5 py-2 text-[0.82rem] text-ink">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#00C9E8]"
            checked={state["ceo.show"] !== "false"}
            onChange={(e) => set("ceo.show", e.target.checked ? "true" : "false")}
          />
          Show section
        </label>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="aspect-[4/5] overflow-hidden rounded-lg border border-line bg-tint">
            {state["ceo.photo"] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={state["ceo.photo"]} alt="CEO portrait" className="h-full w-full object-cover object-top" />
            ) : (
              <div className="flex h-full items-center justify-center text-[0.8rem] text-mute">No photo</div>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept={ACCEPTED}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onPhoto(f);
              e.target.value = "";
            }}
          />
          <button type="button" className="btn btn-ghost mt-3 w-full" onClick={() => fileRef.current?.click()}>
            {progress !== null ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                {progress}%
              </>
            ) : (
              <>
                <ImagePlus size={15} />
                Replace photo
              </>
            )}
          </button>
          <p className="mt-2 font-mono text-[0.65rem] text-mute">JPG · PNG · WEBP · MAX 5 MB</p>
        </div>

        <div className="space-y-4 md:col-span-8">
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.slice(0, 4).map((f) => (
              <div key={f.key}>
                <label className="field-label" htmlFor={f.key}>
                  {f.label}
                </label>
                <input
                  id={f.key}
                  className="field"
                  value={state[f.key]}
                  onChange={(e) => set(f.key, e.target.value)}
                />
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.slice(4, 8).map((f) => (
              <div key={f.key}>
                <label className="field-label" htmlFor={f.key}>
                  {f.label}
                </label>
                <input
                  id={f.key}
                  className="field"
                  type={f.key.endsWith("linkedin") ? "url" : "text"}
                  value={state[f.key]}
                  onChange={(e) => set(f.key, e.target.value)}
                  placeholder={f.key === "ceo.linkedin" ? "https://www.linkedin.com/in/…" : ""}
                />
                {f.key === "ceo.linkedin" && (
                  <p className="mt-1.5 font-mono text-[0.65rem] text-mute">Leave blank to hide the LinkedIn button.</p>
                )}
              </div>
            ))}
          </div>

          <div>
            <p className="field-label">Other social profiles</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {FIELDS.slice(8).map((f) => (
                <div key={f.key}>
                  <label className="sr-only" htmlFor={f.key}>
                    {f.label}
                  </label>
                  <input
                    id={f.key}
                    className="field"
                    type="url"
                    value={state[f.key]}
                    onChange={(e) => set(f.key, e.target.value)}
                    placeholder={f.label}
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="ceo.bio">
              Professional biography
            </label>
            <textarea
              id="ceo.bio"
              rows={7}
              className="field resize-y"
              value={state["ceo.bio"]}
              onChange={(e) => set("ceo.bio", e.target.value)}
            />
            <p className="mt-1.5 font-mono text-[0.65rem] text-mute">Separate paragraphs with a blank line.</p>
          </div>

          <div>
            <label className="field-label" htmlFor="ceo.expertise">
              Professional expertise (comma separated)
            </label>
            <textarea
              id="ceo.expertise"
              rows={3}
              className="field resize-y"
              value={state["ceo.expertise"]}
              onChange={(e) => set("ceo.expertise", e.target.value)}
            />
          </div>
        </div>
      </div>

      {status && (
        <p
          className={`mt-5 flex items-start gap-2 rounded-md border px-4 py-3 text-[0.85rem] ${
            status.kind === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {status.kind === "ok" ? (
            <Check size={15} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
          )}
          {status.msg}
        </p>
      )}

      <div className="mt-5 flex justify-end">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          Save CEO profile
        </button>
      </div>
    </form>
  );
}
