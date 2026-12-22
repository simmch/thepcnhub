import { SealedAwards } from "@/components/sealed-awards";
import Link from "next/link";
import { awardGroupsFor, type AwardCategory, type AwardSeason, type AwardWinner } from "@/lib/awards";
import { getCurrentProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "2026 PCN Wrap-up" };

export default async function AwardWrapUpPage() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const { data: seasonData } = await supabase.from("award_seasons").select("*").eq("year", 2026).maybeSingle();
  const season = seasonData as AwardSeason | null;
  if (!season || (!season.results_public && !profile?.is_admin)) {
    return <SealedAwards>Wrap-up is not public yet</SealedAwards>;
  }

  const { data: categories } = await supabase
    .from("award_categories")
    .select("*")
    .eq("season_id", season.id)
    .order("sort_order");
  const { data: winners } = await supabase.from("award_winners").select("*").eq("season_id", season.id);

  return (
    <article className="ceremony mx-auto max-w-3xl space-y-8">
      <div className="season-label">
        <Link href="/awards" className="text-link mb-6">Back to awards</Link>
        <p className="eyebrow">Year in review</p>
        <h1 className="serif mt-3 text-5xl sm:text-7xl">2026 PCN Wrap-up</h1>
        {!season.results_public && profile?.is_admin ? (
          <p role="status" className="mt-4 border border-[var(--line)] px-4 py-3 text-sm text-[var(--muted)]">
            These results are not public yet.
          </p>
        ) : null}
      </div>
      {season.wrap_up ? <p className="prose-pcn whitespace-pre-wrap">{season.wrap_up}</p> : (
        <p className="text-[var(--muted)]">The community wrap-up will land here after the award show.</p>
      )}
      {awardGroupsFor((categories ?? []) as AwardCategory[]).map((group) => (
        <section key={group}>
          <h2 className="serif text-4xl">{group}</h2>
          <ul className="mt-4 space-y-2">
            {((categories ?? []) as AwardCategory[])
              .filter((category) => category.group_name === group)
              .map((category) => {
                const winner = ((winners ?? []) as AwardWinner[]).find((item) => item.category_id === category.id);
                return (
                  <li key={category.id} className="grid gap-1 border-b border-[var(--line)] py-3 sm:grid-cols-2 sm:gap-6 sm:[&>span:last-child]:text-right">
                    <span className="text-[var(--muted)]">{category.name}</span>
                    <span>{winner?.winner_label ?? "—"}</span>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </article>
  );
}
