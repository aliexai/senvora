import type { Metadata } from "next";
import { getServices } from "@/lib/site";
import ServiceManager from "@/components/admin/service-manager";

export const metadata: Metadata = { title: "Services" };

export default async function AdminServicesPage() {
  const rows = await getServices(true);
  const services = rows.map((s) => ({ ...s, image: s.image ?? "" }));

  return (
    <div className="mx-auto max-w-5xl">
      <p className="label text-accent-deep">Offerings</p>
      <h1 className="mt-3 text-[1.9rem] font-semibold text-ink">Services</h1>
      <p className="mt-2 max-w-2xl text-[0.9rem] text-mute">
        Add, edit, reorder and publish the services shown on the website. Hidden services stay out of the public site
        and navigation.
      </p>
      <div className="mt-8">
        <ServiceManager services={services} />
      </div>
    </div>
  );
}
