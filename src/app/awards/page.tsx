import { AwardSculpture } from "@/components/award-sculpture";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AwardCountdown } from "@/components/award-countdown";
import { filledCategoryCount, votingState, type AwardCategory, type AwardSeason } from "@/lib/awards";
import { getCurrentProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "2026 PCN Awards" };

export default async function AwardsPage() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const { data } = await supabase.from("award_seasons").select("*").eq("year", 2026).maybeSingle();
  const season = data as AwardSeason | null;
  const state = season ? votingState(season) : "unscheduled";
  const { data: categories } = season
    ? await supabase.from("award_categories").select("id, kind").eq("season_id", season.id)
    : { data: [] };
  const { data: memberBallot } = season && profile?.is_guild_member
    ? await supabase.from("award_ballots").select("id, submitted_at").eq("season_id", season.id).eq("voter_id", profile.id).maybeSingle()
    : { data: null };
  const { data: memberVotes } = memberBallot
    ? await supabase.from("award_votes").select("category_id, nominee_label, moment_text").eq("ballot_id", memberBallot.id)
    : { data: [] };
  const filled = filledCategoryCount((categories ?? []) as Pick<AwardCategory, "id" | "kind">[], memberVotes ?? []);
  const total = categories?.length ?? 0;

  return (
    <div className="ceremony">
      <section className="grid items-center gap-6 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="eyebrow">Party Chat Network　 /　 2026</p>
          <h1 className="ceremony-title">
            PCN <em className="text-[var(--gold-2)]">Awards</em>
          </h1>
          <p className="mt-5 max-w-xl text-muted sm:text-lg">
            Vote for the people, games, campaigns, and moments that defined the year. Only PCN members can cast a ballot.
          </p>
          <div className="mt-8 border-y border-[var(--line)] py-5">
            {season?.voting_ends_at && state === "open" ? (
              <AwardCountdown target={season.voting_ends_at} label="Voting closes in" doneLabel="Voting closed" />
            ) : season?.voting_starts_at && state === "upcoming" ? (
              <AwardCountdown target={season.voting_starts_at} label="Voting opens in" doneLabel="Voting is open" />
            ) : (
              <div className="space-y-2">
                <p className="eyebrow">{state === "closed" ? "Voting closed" : "Voting dates to be announced"}</p>
                {state === "closed" && !season?.results_public ? (
                  <p className="text-sm text-muted">Results will be published by an admin.</p>
                ) : null}
              </div>
            )}
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {state === "open" && profile?.is_guild_member ? (
              memberBallot?.submitted_at ? (
                <Link href="/awards/vote" className="btn">Ballot submitted <ArrowUpRight size={18} aria-hidden="true" /></Link>
              ) : memberBallot ? (
                <Link href="/awards/vote" className="btn">
                  Continue your ballot ({filled} of {total} filled) <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              ) : (
                <Link href="/awards/vote" className="btn">Start your ballot <ArrowUpRight size={18} aria-hidden="true" /></Link>
              )
            ) : null}
            {state === "open" && !profile ? (
              <Link href="/login" className="btn">Sign in with Discord to vote <ArrowUpRight size={18} aria-hidden="true" /></Link>
            ) : null}
            {state === "open" && profile && !profile.is_guild_member ? (
              <p className="text-muted">Voting is limited to PCN guild members.</p>
            ) : null}
            {season?.results_public ? <Link href="/awards/results" className="btn">See winners</Link> : null}
            {season?.results_public ? <Link href="/awards/wrap-up" className="btn btn-ghost">Read the wrap-up</Link> : null}
            {profile?.is_admin && !season?.results_public ? (
              <Link href="/awards/results" className="btn btn-ghost">View winners</Link>
            ) : null}
            {profile?.is_admin ? <Link href="/admin/awards" className="btn btn-ghost">Admin controls</Link> : null}
          </div>
        </div>
        <AwardSculpture />
      </section>
      <section className="mt-10 grid gap-9 border-t border-[var(--line)] pt-9 md:mt-20 md:grid-cols-2 md:gap-16">
        <div>
          <h2 className="serif text-4xl">How voting works</h2>
          <p className="mt-3 max-w-prose leading-relaxed text-muted">
            Save progress anytime and come back later. Only submitted ballots count, and submitting locks your ballot. Pick two names for a duo and at least two for a group. Write in as many notable moments as you like.
          </p>
          <Link href="/awards/vote/practice" className="text-link mt-3">Try a practice ballot <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <div>
          <h2 className="serif text-4xl">Results</h2>
          <p className="mt-3 max-w-prose leading-relaxed text-muted">
            {state === "closed" && !season?.results_public
              ? "Voting is closed. Results stay sealed until an admin publishes them."
              : "Ballots stay private while voting is open. After voting closes, results stay sealed until an admin publishes them."}
          </p>
        </div>
      </section>
    </div>
  );
}
