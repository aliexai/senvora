"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Loader2,
  Save,
  Star,
  Trash2,
  ChevronUp,
  ChevronDown,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { saveProjectAction, addProjectImageAction, deleteProjectImageAction, moveProjectImageAction } from "@/app/admin/actions";
import { ACCEPTED, uploadImage, validateImageFile } from "@/lib/upload-client";
import type { ProjectInput } from "@/lib/admin-types";

type Category = { id: string; name: string };
type GalleryItem = { id: string; url: string; alt: string };

const EMPTY: ProjectInput = {
  title: "",
  slug: "",
  categoryId: "",
  status: "draft",
  featured: false,
  sample: true,
  projectDate: new Date().toISOString().slice(0, 10),
  excerpt: "",
  overview: "",
  problem: "",
  solution: "",
  outcome: "",
  clientIndustry: "",
  technologies: [],
  features: [],
  coverImage: "",
  videoUrl: "",
  projectUrl: "",
  seoTitle: "",
  seoDescription: "",
};

function lines(list: string[]) {
  return list.join("\n");
}

function parseLines(value: string) {
  return value
    .split(/\r?\n/)
    .map((v) => v.trim())
    .filter(Boolean);
}

export default function ProjectForm({
  categories,
  initial,
  projectId,
}: {
  categories: Category[];
  initial?: (ProjectInput & { id: string; images: GalleryItem[] }) | null;
  projectId?: string;
}) {
  const router = useRouter();
  const coverInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<ProjectInput>(initial ? { ...EMPTY, ...initial } : EMPTY);
  const [gallery, setGallery] = useState<GalleryItem[]>(initial?.images ?? []);
  const [techText, setTechText] = useState(lines(initial?.technologies ?? []));
  const [featureText, setFeatureText] = useState(lines(initial?.features ?? []));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [coverProgress, setCoverProgress] = useState<number | null>(null);
  const [galleryProgress, setGalleryProgress] = useState<number | null>(null);
  const [busyImage, setBusyImage] = useState("");

  const set = <K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function onCover(file: File) {
    const problem = validateImageFile(file);
    if (problem) return setError(problem);
    setError("");
    setCoverProgress(0);
    try {
      const { url } = await uploadImage(file, setCoverProgress);
      set("coverImage", url);
      setNotice("Cover image uploaded — remember to save the project.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setCoverProgress(null);
    }
  }

  async function onGallery(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError("");
    if (!projectId) {
      setError("Save the project first, then add gallery images.");
      return;
    }
    for (const file of Array.from(files)) {
      const problem = validateImageFile(file);
      if (problem) {
        setError(problem);
        continue;
      }
      setGalleryProgress(0);
      try {
        const { url } = await uploadImage(file, setGalleryProgress);
        const res = await addProjectImageAction(projectId, url, file.name.replace(/\.[^.]+$/, ""));
        if (!res.ok) throw new Error(res.error || "Could not add image.");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed.");
      } finally {
        setGalleryProgress(null);
      }
    }
    router.refresh();
    if (galleryInput.current) galleryInput.current.value = "";
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!form.title.trim()) return setError("Project title is required.");
    if (!form.excerpt.trim()) return setError("Short description is required.");

    setSaving(true);
    try {
      const payload: ProjectInput = {
        ...form,
        technologies: parseLines(techText),
        features: parseLines(featureText),
        slug: form.slug || form.title,
      };
      const res = await saveProjectAction(projectId ?? null, payload);
      if (!res.ok) throw new Error(res.error || "Could not save.");
      setNotice(res.message || "Saved.");
      router.push("/admin/projects");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the project.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-1.5 text-[0.85rem] text-mute transition-colors hover:text-ink"
        >
          <ArrowLeft size={15} />
          Back to projects
        </Link>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => set("featured", !form.featured)}
            className={`btn ${form.featured ? "btn-accent" : "btn-ghost"}`}
          >
            <Star size={15} fill={form.featured ? "currentColor" : "none"} />
            {form.featured ? "Featured" : "Feature"}
          </button>
          <button
            type="button"
            onClick={() => set("sample", !form.sample)}
            className={`btn ${form.sample ? "btn-ghost" : "btn-primary"}`}
            title="Sample entries are labelled on the public site"
          >
            {form.sample ? "Sample entry" : "Real project"}
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {form.status === "published" ? "Save & publish" : "Save draft"}
          </button>
        </div>
      </div>

      {(error || notice) && (
        <p
          className={`flex items-start gap-2 rounded-md border px-4 py-3 text-[0.85rem] ${
            error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {error ? <AlertCircle size={15} className="mt-0.5 shrink-0" /> : <Check size={15} className="mt-0.5 shrink-0" />}
          {error || notice}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-6">
            <h2 className="text-[0.95rem] font-semibold text-ink">Project details</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label className="field-label" htmlFor="p-title">
                  Title *
                </label>
                <input
                  id="p-title"
                  className="field"
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="e.g. Retail POS & Inventory Suite"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="p-slug">
                    URL slug
                  </label>
                  <input
                    id="p-slug"
                    className="field font-mono text-[0.8rem]"
                    value={form.slug}
                    onChange={(e) => set("slug", e.target.value)}
                    placeholder="generated-from-title"
                  />
                  <p className="mt-1.5 font-mono text-[0.66rem] text-mute">/projects/{form.slug || "…"}</p>
                </div>
                <div>
                  <label className="field-label" htmlFor="p-category">
                    Category
                  </label>
                  <select
                    id="p-category"
                    className="field"
                    value={form.categoryId}
                    onChange={(e) => set("categoryId", e.target.value)}
                  >
                    <option value="">Uncategorised</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="field-label" htmlFor="p-status">
                    Status
                  </label>
                  <select
                    id="p-status"
                    className="field"
                    value={form.status}
                    onChange={(e) => set("status", e.target.value as ProjectInput["status"])}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="p-date">
                    Project date
                  </label>
                  <input
                    id="p-date"
                    type="date"
                    className="field"
                    value={form.projectDate}
                    onChange={(e) => set("projectDate", e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="p-client">
                    Client / industry
                  </label>
                  <input
                    id="p-client"
                    className="field"
                    value={form.clientIndustry}
                    onChange={(e) => set("clientIndustry", e.target.value)}
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="p-excerpt">
                  Short description * (shown on cards)
                </label>
                <textarea
                  id="p-excerpt"
                  rows={2}
                  className="field resize-y"
                  value={form.excerpt}
                  onChange={(e) => set("excerpt", e.target.value)}
                  placeholder="One or two sentences summarising the project."
                  required
                />
              </div>

              <div>
                <label className="field-label" htmlFor="p-overview">
                  Project overview
                </label>
                <textarea
                  id="p-overview"
                  rows={4}
                  className="field resize-y"
                  value={form.overview}
                  onChange={(e) => set("overview", e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="p-problem">
                    Problem statement
                  </label>
                  <textarea
                    id="p-problem"
                    rows={5}
                    className="field resize-y"
                    value={form.problem}
                    onChange={(e) => set("problem", e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="p-solution">
                    Our solution
                  </label>
                  <textarea
                    id="p-solution"
                    rows={5}
                    className="field resize-y"
                    value={form.solution}
                    onChange={(e) => set("solution", e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="p-outcome">
                  Project outcome
                </label>
                <textarea
                  id="p-outcome"
                  rows={3}
                  className="field resize-y"
                  value={form.outcome}
                  onChange={(e) => set("outcome", e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-[0.95rem] font-semibold text-ink">Technologies & features</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="p-tech">
                  Technologies used (one per line)
                </label>
                <textarea
                  id="p-tech"
                  rows={6}
                  className="field resize-y font-mono text-[0.8rem]"
                  value={techText}
                  onChange={(e) => setTechText(e.target.value)}
                  placeholder={"Next.js\nPostgreSQL"}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="p-features">
                  Key features (one per line)
                </label>
                <textarea
                  id="p-features"
                  rows={6}
                  className="field resize-y"
                  value={featureText}
                  onChange={(e) => setFeatureText(e.target.value)}
                  placeholder={"Live stock tracking\nDaily reporting"}
                />
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="p-url">
                  Project link (optional)
                </label>
                <input
                  id="p-url"
                  className="field"
                  value={form.projectUrl}
                  onChange={(e) => set("projectUrl", e.target.value)}
                  placeholder="https://…"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="p-video">
                  Video URL (optional)
                </label>
                <input
                  id="p-video"
                  className="field"
                  value={form.videoUrl}
                  onChange={(e) => set("videoUrl", e.target.value)}
                  placeholder="YouTube / Vimeo link"
                />
              </div>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-[0.95rem] font-semibold text-ink">SEO</h2>
            <div className="mt-5 space-y-4">
              <div>
                <label className="field-label" htmlFor="p-seotitle">
                  Meta title
                </label>
                <input
                  id="p-seotitle"
                  className="field"
                  value={form.seoTitle}
                  onChange={(e) => set("seoTitle", e.target.value)}
                  placeholder={form.title}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="p-seodesc">
                  Meta description
                </label>
                <textarea
                  id="p-seodesc"
                  rows={3}
                  className="field resize-y"
                  value={form.seoDescription}
                  onChange={(e) => set("seoDescription", e.target.value)}
                  placeholder={form.excerpt}
                />
              </div>
            </div>
          </section>
        </div>

        {/* Media column */}
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-[0.95rem] font-semibold text-ink">Cover image</h2>
            <div className="mt-4 aspect-[4/3] overflow-hidden rounded-md border border-line bg-tint">
              {form.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.coverImage} alt="Cover preview" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-mute">
                  <ImagePlus size={22} />
                  <span className="label">No cover</span>
                </div>
              )}
            </div>

            <input
              ref={coverInput}
              type="file"
              accept={ACCEPTED}
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onCover(f);
                e.target.value = "";
              }}
            />
            <button type="button" className="btn btn-ghost mt-4 w-full" onClick={() => coverInput.current?.click()}>
              {coverProgress !== null ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Uploading {coverProgress}%
                </>
              ) : (
                <>
                  <ImagePlus size={15} />
                  {form.coverImage ? "Replace cover" : "Upload cover"}
                </>
              )}
            </button>
            {coverProgress !== null && (
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-line">
                <div
                  className="h-full bg-accent transition-all"
                  style={{ width: `${coverProgress}%` }}
                  aria-valuenow={coverProgress}
                />
              </div>
            )}
            {form.coverImage && (
              <button
                type="button"
                className="mt-2 flex w-full items-center justify-center gap-1.5 py-2 text-[0.8rem] text-mute transition-colors hover:text-red-600"
                onClick={() => set("coverImage", "")}
              >
                <Trash2 size={13} />
                Remove cover
              </button>
            )}
            <p className="mt-3 font-mono text-[0.65rem] leading-relaxed text-mute">
              JPG · PNG · WEBP · MAX 5 MB
            </p>
          </section>

          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[0.95rem] font-semibold text-ink">Gallery</h2>
              <span className="label text-mute">{gallery.length} img</span>
            </div>

            {!projectId && (
              <p className="mt-3 rounded-md border border-line bg-tint px-3 py-2.5 text-[0.78rem] leading-relaxed text-mute">
                Save the project once to enable gallery uploads.
              </p>
            )}

            <ul className="mt-4 space-y-2.5">
              {gallery.map((img, i) => (
                <li
                  key={img.id}
                  className={`flex items-center gap-2.5 rounded-md border border-line p-2 ${
                    busyImage === img.id ? "opacity-60" : ""
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="" className="h-12 w-16 shrink-0 rounded object-cover" />
                  <span className="min-w-0 flex-1 truncate font-mono text-[0.66rem] text-mute">
                    {String(i + 1).padStart(2, "0")} · {img.alt || "image"}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      aria-label="Move up"
                      disabled={i === 0 || Boolean(busyImage)}
                      onClick={async () => {
                        setBusyImage(img.id);
                        await moveProjectImageAction(projectId!, img.id, -1);
                        setBusyImage("");
                        router.refresh();
                      }}
                      className="rounded border border-line p-1.5 text-mute hover:border-ink hover:text-ink disabled:opacity-30"
                    >
                      <ChevronUp size={13} />
                    </button>
                    <button
                      type="button"
                      aria-label="Move down"
                      disabled={i === gallery.length - 1 || Boolean(busyImage)}
                      onClick={async () => {
                        setBusyImage(img.id);
                        await moveProjectImageAction(projectId!, img.id, 1);
                        setBusyImage("");
                        router.refresh();
                      }}
                      className="rounded border border-line p-1.5 text-mute hover:border-ink hover:text-ink disabled:opacity-30"
                    >
                      <ChevronDown size={13} />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete image"
                      disabled={Boolean(busyImage)}
                      onClick={async () => {
                        if (!confirm("Delete this image?")) return;
                        setBusyImage(img.id);
                        await deleteProjectImageAction(img.id);
                        setBusyImage("");
                        router.refresh();
                      }}
                      className="rounded border border-line p-1.5 text-mute hover:border-red-300 hover:text-red-600"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <input
              ref={galleryInput}
              type="file"
              accept={ACCEPTED}
              multiple
              className="hidden"
              onChange={(e) => onGallery(e.target.files)}
            />
            <button
              type="button"
              className="btn btn-ghost mt-4 w-full"
              onClick={() => galleryInput.current?.click()}
              disabled={!projectId || galleryProgress !== null}
            >
              {galleryProgress !== null ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Uploading {galleryProgress}%
                </>
              ) : (
                <>
                  <ImagePlus size={15} />
                  Add images
                </>
              )}
            </button>
            {galleryProgress !== null && (
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-line">
                <div className="h-full bg-accent transition-all" style={{ width: `${galleryProgress}%` }} />
              </div>
            )}
          </section>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2 pb-6">
        <Link href="/admin/projects" className="btn btn-ghost">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          {form.status === "published" ? "Save & publish" : "Save draft"}
        </button>
      </div>
    </form>
  );
}
