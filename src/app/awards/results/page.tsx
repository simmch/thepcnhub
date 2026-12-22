import { SealedAwards } from "@/components/sealed-awards";
import Link from "next/link";
import { awardGroupsFor, type AwardCategory, type AwardSeason, type AwardWinner } from "@/lib/awards";
import { getCurrentProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Winners" };

export default async function AwardResultsPage() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const { data: seasonData } = await supabase.from("award_seasons").select("*").eq("year", 2026).maybeSingle();
  const season = seasonData as AwardSeason | null;
  if (!season || (!season.results_public && !profile?.is_admin)) {
    return <SealedAwards>Results are still sealed</SealedAwards>;
  }

  const { data: categories } = await supabase
    .from("award_categories")
    .select("*")
    .eq("season_id", season.id)
    .order("sort_order");
  const { data: winners } = await supabase.from("award_winners").select("*").eq("season_id", season.id);

  return (
    <div className="ceremony mx-auto max-w-5xl space-y-12">
      <div className="season-label">
        <Link href="/awards" className="text-link mb-6">Back to awards</Link>
        <p className="eyebrow">2026 PCN Awards</p>
        <h1 className="serif mt-3 text-5xl sm:text-7xl">Winners</h1>
        {!season.results_public && profile?.is_admin ? (
          <p role="status" className="mt-4 border border-[var(--line)] px-4 py-3 text-sm text-[var(--muted)]">
            These results are not public yet.
          </p>
        ) : null}
      </div>
      {awardGroupsFor((categories ?? []) as AwardCategory[]).map((group) => (
        <section key={group} className="space-y-3">
          <h2 className="serif text-4xl">{group}</h2>
          {((categories ?? []) as AwardCategory[])
            .filter((category) => category.group_name === group)
            .map((category) => {
              const winner = ((winners ?? []) as AwardWinner[]).find((item) => item.category_id === category.id);
              return (
                <div key={category.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] py-4">
                  <div>
                    <p className="text-sm text-[var(--muted)]">{category.name}</p>
                    <p className="serif text-2xl">{winner?.winner_label ?? "Pending"}</p>
                  </div>
                  {winner?.vote_count ? <span className="text-[var(--gold)]">{winner.vote_count} votes</span> : null}
                </div>
              );
            })}
        </section>
      ))}
    </div>
  );
}
