"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MailOpen, Reply, Trash2, Check } from "lucide-react";
import { deleteInquiryAction, setInquiryStatusAction } from "@/app/admin/actions";

export default function InquiryActions({
  id,
  status,
}: {
  id: string;
  status: string;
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
      {status !== "read" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => setInquiryStatusAction(id, "read"))}
          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2.5 py-1.5 text-[0.72rem] text-ink transition-colors hover:border-ink disabled:opacity-50"
        >
          <MailOpen size={13} />
          Mark read
        </button>
      )}
      {status !== "replied" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => setInquiryStatusAction(id, "replied"))}
          className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[0.72rem] text-success transition-colors hover:border-emerald-400 disabled:opacity-50"
        >
          <Reply size={13} />
          Mark replied
        </button>
      )}
      {status === "replied" && (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1.5 font-mono text-[0.68rem] tracking-wide text-success uppercase">
          <Check size={13} />
          Replied
        </span>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm("Delete this inquiry?")) run(() => deleteInquiryAction(id));
        }}
        className="rounded-md border border-line bg-white p-1.5 text-mute transition-colors hover:border-red-300 hover:text-red-600 disabled:opacity-50"
        aria-label="Delete inquiry"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}
