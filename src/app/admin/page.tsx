import Link from "next/link";
import { redirect } from "next/navigation";
import { pinFeatured, reviewAuthorship } from "@/app/actions";
import { UserIdentity } from "@/components/user-avatar";
import { getCurrentProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) redirect("/");
  const supabase = await createClient();
  const { data: requests } = await supabase
    .from("authorship_requests")
    .select("*, profiles!authorship_requests_user_id_fkey(display_name, username, avatar_url)")
    .eq("status", "pending")
    .order("created_at");
  const { data: works } = await supabase.from("works").select("id, title").eq("status", "published").limit(20);
  const { data: artworks } = await supabase.from("artworks").select("id, title").eq("status", "published").limit(20);

  return (
    <div className="mx-auto max-w-5xl space-y-12 wrap-anywhere">
      <header className="studio-banner flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow">Party Chat Network</p>
          <h1 className="serif mt-3 text-5xl md:text-7xl">Admin</h1>
        </div>
        <Link href="/admin/awards" className="btn">Run 2026 PCN Awards</Link>
      </header>
      <section>
        <h2 className="serif border-b border-[var(--line)] pb-4 text-3xl">Authorship requests</h2>
        {requests?.length === 0 ? <p className="pt-4 text-[var(--muted)]">No pending requests.</p> : null}
        {(requests ?? []).map((request) => (
          <div key={request.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] py-5">
            <div className="min-w-0 flex-[1_1_18rem]">
              <h3 className="serif text-2xl">
                {request.profiles?.display_name ? (
                  <UserIdentity
                    name={request.profiles.display_name}
                    avatarUrl={request.profiles.avatar_url}
                    href={request.profiles.username ? `/u/${request.profiles.username}` : undefined}
                    size="md"
                  />
                ) : null}
              </h3>
              <p className="mt-1 text-[var(--muted)]">{request.message}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <form action={reviewAuthorship}>
                <input type="hidden" name="id" value={request.id} />
                <input type="hidden" name="user_id" value={request.user_id} />
                <input type="hidden" name="status" value="approved" />
                <button className="btn" type="submit">Approve<span className="sr-only"> {request.profiles?.display_name}</span></button>
              </form>
              <form action={reviewAuthorship}>
                <input type="hidden" name="id" value={request.id} />
                <input type="hidden" name="user_id" value={request.user_id} />
                <input type="hidden" name="status" value="denied" />
                <button className="btn btn-ghost" type="submit">Deny<span className="sr-only"> {request.profiles?.display_name}</span></button>
              </form>
            </div>
          </div>
        ))}
      </section>
      <div className="grid gap-10 md:grid-cols-2">
        {[
          { type: "work", title: "Pin stories", items: works, empty: "No published stories yet." },
          { type: "artwork", title: "Pin art", items: artworks, empty: "No published art yet." },
        ].map(({ type, title, items, empty }) => (
          <section key={type}>
            <h2 className="serif border-b border-[var(--line)] pb-4 text-3xl">{title}</h2>
            {items?.length === 0 ? <p className="pt-4 text-[var(--muted)]">{empty}</p> : null}
            {(items ?? []).map((item) => (
              <form key={item.id} action={pinFeatured} className="flex items-center justify-between gap-4 border-b border-[var(--line)] py-3">
                <span>{item.title}</span>
                <input type="hidden" name="target_type" value={type} />
                <input type="hidden" name="target_id" value={item.id} />
                <button className="pill shrink-0" type="submit">Feature<span className="sr-only"> {item.title}</span></button>
              </form>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
