import type { Metadata } from "next";
import { getCategories } from "@/lib/site";
import ProjectForm from "@/components/admin/project-form";

export const metadata: Metadata = { title: "New project" };

export default async function NewProjectPage() {
  const categories = await getCategories();

  return (
    <div className="mx-auto max-w-6xl">
      <p className="label text-accent-deep">Portfolio</p>
      <h1 className="mt-3 text-[1.9rem] font-semibold text-ink">Add project</h1>
      <p className="mt-2 max-w-2xl text-[0.9rem] text-mute">
        Create a case study. Save it as a draft first if the details are not ready — drafts never appear on the public
        website.
      </p>
      <div className="mt-8">
        <ProjectForm categories={categories} />
      </div>
    </div>
  );
}
