import { AwardSculpture } from "./award-sculpture";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function SealedAwards({ children }: { children: React.ReactNode }) {
  return (
    <section className="ceremony mx-auto flex min-h-[50svh] max-w-2xl flex-col items-center justify-center text-center">
      <div className="mb-4 w-48"><AwardSculpture /></div>
      <p className="eyebrow">2026 PCN Awards</p>
      <h1 className="serif mt-4 text-5xl text-balance sm:text-7xl">{children}</h1>
      <p className="mt-5 max-w-sm text-muted">Admins will publish the winners and the year-end wrap-up after voting closes.</p>
      <Link href="/awards" className="btn btn-ghost mt-8"><ArrowLeft size={17} aria-hidden="true" /> Back to awards</Link>
    </section>
  );
}
