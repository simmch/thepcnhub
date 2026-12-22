import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { UserAvatar } from "@/components/user-avatar";
import { createClient } from "@/lib/supabase/server";

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("*").eq("username", username).maybeSingle();
  if (!profile) notFound();
  const { data: works } = await supabase
    .from("works")
    .select("slug, title")
    .eq("author_id", profile.id)
    .eq("status", "published")
    .in("visibility", ["public", "password"]);
  const { data: artworks } = await supabase
    .from("artworks")
    .select("id, title")
    .eq("author_id", profile.id)
    .eq("status", "published")
    .in("visibility", ["public", "password"]);

  return (
    <div className="mx-auto max-w-5xl space-y-12 wrap-anywhere">
      <header className="studio-banner flex max-w-3xl flex-col items-start gap-5">
        <UserAvatar name={profile.display_name} avatarUrl={profile.avatar_url} size="lg" />
        <div className="min-w-0">
          <p className="eyebrow">@{profile.username}</p>
          <h1 className="serif mt-3 text-5xl md:text-7xl">{profile.display_name}</h1>
          {profile.bio ? <p className="mt-5 max-w-prose whitespace-pre-line text-lg text-[var(--muted)]">{profile.bio}</p> : null}
          <Link href="/people" className="text-link mt-4">Find people</Link>
        </div>
      </header>
      <div className="grid gap-10 md:grid-cols-2 md:gap-16">
        {[
          { title: "Stories", items: works?.map((work) => ({ title: work.title, href: `/stories/${work.slug}` })) },
          { title: "Art", items: artworks?.map((art) => ({ title: art.title, href: `/art/${art.id}` })) },
        ].map(({ title, items }) => (
          <section key={title}>
            <h2 className="serif border-b border-[var(--line)] pb-4 text-3xl md:text-4xl">{title}</h2>
            {items?.length === 0 ? <p className="pt-4 text-[var(--muted)]">No {title.toLowerCase()} published yet.</p> : null}
            {items?.map((item, index) => (
              <Link key={item.href} href={item.href} className="flex items-center gap-4 border-b border-[var(--line)] py-5 hover:text-[var(--gold)]">
                <span aria-hidden="true" className="eyebrow tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                <span className="serif flex-1 text-2xl">{item.title}</span>
                <ArrowUpRight className="shrink-0" size={20} aria-hidden="true" />
              </Link>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
