"use client";

import { useState } from "react";
import { Save, Loader2, Check, AlertCircle } from "lucide-react";
import { saveContentAction } from "@/app/admin/actions";

export type FieldType = "text" | "textarea" | "jsonLines" | "jsonPairs" | "jsonSteps";

export type Field = {
  key: string;
  label: string;
  type: FieldType;
  rows?: number;
  hint?: string;
};

export type ContentGroup = {
  id: string;
  title: string;
  description?: string;
  fields: Field[];
};

function encode(type: FieldType, value: string): string {
  if (type === "jsonLines") {
    return JSON.stringify(
      value
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean),
    );
  }
  if (type === "jsonPairs") {
    const items = value
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        const [title, ...rest] = line.split("|");
        return { title: (title || "").trim(), body: rest.join("|").trim() };
      })
      .filter((i) => i.title);
    return JSON.stringify(items);
  }
  if (type === "jsonSteps") {
    const items = value
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const parts = line.split("|").map((p) => p.trim());
        return {
          step: parts[0] && /^\d{1,2}$/.test(parts[0]) ? parts[0] : String(idx + 1).padStart(2, "0"),
          title: (parts[0] && /^\d{1,2}$/.test(parts[0]) ? parts[1] : parts[0]) || "",
          body: (parts[0] && /^\d{1,2}$/.test(parts[0]) ? parts.slice(2) : parts.slice(1)).join(" | ").trim(),
        };
      })
      .filter((i) => i.title);
    return JSON.stringify(items);
  }
  return value;
}

function decode(type: FieldType, raw: string): string {
  if (!raw) return "";
  if (type === "jsonLines") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.join("\n") : "";
    } catch {
      return "";
    }
  }
  if (type === "jsonPairs") {
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return "";
      return parsed
        .map((i: { title?: string; body?: string }) => `${i.title ?? ""} | ${i.body ?? ""}`)
        .join("\n");
    } catch {
      return "";
    }
  }
  if (type === "jsonSteps") {
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return "";
      return parsed
        .map((i: { step?: string; title?: string; body?: string }) => `${i.step ?? ""} | ${i.title ?? ""} | ${i.body ?? ""}`)
        .join("\n");
    } catch {
      return "";
    }
  }
  return raw;
}

export default function ContentEditor({
  groups,
  values,
}: {
  groups: ContentGroup[];
  values: Record<string, string>;
}) {
  const [state, setState] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const g of groups) for (const f of g.fields) init[f.key] = decode(f.type, values[f.key] ?? "");
    return init;
  });
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "err"; msg: string } | null>(null);
  const [active, setActive] = useState(groups[0]?.id ?? "");

  const current = groups.find((g) => g.id === active) ?? groups[0];

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!current) return;
    setSaving(true);
    setStatus(null);
    try {
      const payload: Record<string, string> = {};
      for (const f of current.fields) payload[f.key] = encode(f.type, state[f.key] ?? "");
      const res = await saveContentAction(payload);
      if (!res.ok) throw new Error(res.error || "Could not save.");
      setStatus({ kind: "ok", msg: res.message || "Saved." });
    } catch (err) {
      setStatus({ kind: "err", msg: err instanceof Error ? err.message : "Could not save." });
    } finally {
      setSaving(false);
    }
  }

  if (!current) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <nav className="lg:col-span-3" aria-label="Content sections">
        <ul className="space-y-1.5">
          {groups.map((g) => (
            <li key={g.id}>
              <button
                type="button"
                onClick={() => {
                  setActive(g.id);
                  setStatus(null);
                }}
                className={`w-full rounded-md border px-3.5 py-2.5 text-left text-[0.85rem] transition-colors ${
                  g.id === current.id
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-white text-ink-soft hover:border-ink"
                }`}
              >
                {g.title}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <form onSubmit={onSave} className="card p-6 lg:col-span-9">
        <h2 className="text-[1.05rem] font-semibold text-ink">{current.title}</h2>
        {current.description && <p className="mt-1.5 text-[0.85rem] text-mute">{current.description}</p>}

        <div className="mt-6 space-y-5">
          {current.fields.map((f) => (
            <div key={f.key}>
              <label className="field-label" htmlFor={`c-${f.key}`}>
                {f.label}
              </label>
              {f.type === "text" ? (
                <input
                  id={`c-${f.key}`}
                  className="field"
                  value={state[f.key] ?? ""}
                  onChange={(e) => setState((s) => ({ ...s, [f.key]: e.target.value }))}
                />
              ) : (
                <textarea
                  id={`c-${f.key}`}
                  rows={f.rows ?? 4}
                  className="field resize-y"
                  value={state[f.key] ?? ""}
                  onChange={(e) => setState((s) => ({ ...s, [f.key]: e.target.value }))}
                />
              )}
              {(f.hint || f.type !== "text") && (
                <p className="mt-1.5 font-mono text-[0.66rem] leading-relaxed text-mute">
                  {f.hint ??
                    (f.type === "jsonLines"
                      ? "One item per line."
                      : f.type === "jsonPairs"
                        ? "One item per line — Title | Description"
                        : f.type === "jsonSteps"
                          ? "One step per line — NN | Title | Description"
                          : "")}
                </p>
              )}
            </div>
          ))}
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

        <div className="mt-6 flex justify-end">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            Save this section
          </button>
        </div>
      </form>
    </div>
  );
}
