"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Star, Eye, EyeOff, FlaskConical } from "lucide-react";
import { deleteProjectAction, setProjectFlagAction } from "@/app/admin/actions";

export default function ProjectRowActions({
  id,
  title,
  status,
  featured,
  sample,
}: {
  id: string;
  title: string;
  status: string;
  featured: boolean;
  sample: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function run(fn: () => Promise<{ ok: boolean; error?: string }>) {
    startTransition(async () => {
      const res = await fn();
      if (!res.ok) setError(res.error || "Action failed.");
      else {
        setError("");
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      {error && <p className="w-full text-right text-[0.72rem] text-red-600">{error}</p>}

      <button
        type="button"
        disabled={pending}
        onClick={() => run(() => setProjectFlagAction(id, "status", status === "published" ? "draft" : "published"))}
        title={status === "published" ? "Unpublish" : "Publish"}
        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[0.72rem] font-medium transition-colors disabled:opacity-50 ${
          status === "published"
            ? "border-emerald-200 bg-emerald-50 text-success hover:border-emerald-400"
            : "border-line bg-white text-mute hover:border-ink hover:text-ink"
        }`}
      >
        {status === "published" ? <Eye size={13} /> : <EyeOff size={13} />}
        {status === "published" ? "Published" : "Draft"}
      </button>

      <button
        type="button"
        disabled={pending}
        onClick={() => run(() => setProjectFlagAction(id, "featured", !featured))}
        title={featured ? "Remove from featured" : "Feature project"}
        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[0.72rem] font-medium transition-colors disabled:opacity-50 ${
          featured
            ? "border-accent bg-accent-soft text-accent-deep"
            : "border-line bg-white text-mute hover:border-ink hover:text-ink"
        }`}
      >
        <Star size={13} fill={featured ? "currentColor" : "none"} />
        {featured ? "Featured" : "Feature"}
      </button>

      <button
        type="button"
        disabled={pending}
        onClick={() => run(() => setProjectFlagAction(id, "sample", !sample))}
        title={sample ? "Mark as real project" : "Mark as sample"}
        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[0.72rem] font-medium transition-colors disabled:opacity-50 ${
          sample ? "border-line bg-tint text-ink-soft" : "border-line bg-white text-mute hover:border-ink hover:text-ink"
        }`}
      >
        <FlaskConical size={13} />
        {sample ? "Sample" : "Real"}
      </button>

      <a
        href={`/admin/projects/${id}`}
        className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2.5 py-1.5 text-[0.72rem] font-medium text-ink transition-colors hover:border-ink"
      >
        <Pencil size={13} />
        Edit
      </a>

      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm(`Delete "${title}"? This cannot be undone.`)) {
            run(() => deleteProjectAction(id));
          }
        }}
        title="Delete project"
        className="inline-flex items-center rounded-md border border-line bg-white p-1.5 text-mute transition-colors hover:border-red-300 hover:text-red-600 disabled:opacity-50"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}
