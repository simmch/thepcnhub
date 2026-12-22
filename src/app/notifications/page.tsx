import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export default async function NotificationsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-3xl wrap-anywhere">
      <Link className="text-link" href="/me">My account</Link>
      <header className="studio-banner"><h1 className="serif mt-3 text-[clamp(2.3rem,10vw,4.5rem)] leading-tight">Notifications</h1></header>
      <div className="mt-8 border-t border-[var(--line)]">
        {data?.length === 0 ? (
          <div className="space-y-3 py-6">
            <p className="text-[var(--muted)]">You have no notifications yet.</p>
            <Link className="text-link" href="/stories">Browse stories</Link>
          </div>
        ) : null}
        {(data ?? []).map((item) => (
          <Link key={item.id} href={`/stories/${item.payload?.slug}/${item.payload?.node_id}`} className="flex items-center justify-between gap-5 border-b border-[var(--line)] py-5 hover:text-[var(--gold)]">
            <div>
              <p className="eyebrow">{item.kind}</p>
              <h2 className="serif mt-2 text-2xl">{item.payload?.work_title}</h2>
              <p className="mt-1 text-[var(--muted)]">{item.payload?.chapter_title}</p>
            </div>
            <ArrowUpRight size={20} className="shrink-0" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </div>
  );
}
