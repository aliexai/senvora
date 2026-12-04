import Link from "next/link";
import Logo from "@/components/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-tint px-6 text-center">
      <Logo />
      <p className="label mt-10 text-accent-deep">Error 404</p>
      <h1 className="mt-5 max-w-lg text-[1.9rem] leading-tight font-semibold text-ink sm:text-[2.4rem]">
        This page could not be found.
      </h1>
      <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-mute">
        The address may be mistyped, or the page may have been unpublished from the admin dashboard.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          Back to home
        </Link>
        <Link href="/projects" className="btn btn-ghost">
          View projects
        </Link>
      </div>
    </div>
  );
}
