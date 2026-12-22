import { redirect } from "next/navigation";
import { BallotLocked } from "@/components/ballot-locked";
import { BallotStage } from "@/components/ballot-stage";
import { votingState, type AwardCategory, type AwardSeason } from "@/lib/awards";
import { hasDiscordBot, loadAllGuildMembers, syncGuildMembersFromDiscord, syncGuildMembersFromHub } from "@/lib/discord-members";
import { getCurrentProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Your ballot" };

export default async function AwardVotePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (!profile.is_guild_member) redirect("/awards");

  if (hasDiscordBot()) {
    await syncGuildMembersFromDiscord();
  } else {
    await syncGuildMembersFromHub();
  }

  const supabase = await createClient();
  const { data: seasonData } = await supabase.from("award_seasons").select("*").eq("year", 2026).maybeSingle();
  const season = seasonData as AwardSeason | null;
  if (!season || votingState(season) !== "open") redirect("/awards");

  const { data: categories } = await supabase
    .from("award_categories")
    .select("*")
    .eq("season_id", season.id)
    .order("sort_order");
  const members = await loadAllGuildMembers(supabase);
  const { data: ballot } = await supabase
    .from("award_ballots")
    .select("id, submitted_at, last_category_id, updated_at")
    .eq("season_id", season.id)
    .eq("voter_id", profile.id)
    .maybeSingle();
  const { data: votes } = ballot
    ? await supabase.from("award_votes").select("category_id, nominee_key, nominee_label, moment_text").eq("ballot_id", ballot.id)
    : { data: [] };

  const list = (categories ?? []) as AwardCategory[];
  const existing = votes ?? [];

  if (ballot?.submitted_at) {
    return (
      <div className="ceremony ballot-page mx-auto max-w-6xl">
        <BallotLocked
          categories={list}
          members={members}
          existing={existing}
          submittedAt={ballot.submitted_at}
        />
      </div>
    );
  }

  return (
    <div className="ceremony ballot-page mx-auto max-w-6xl">
      <BallotStage
        closeAt={season.voting_ends_at}
        rosterLimited={!hasDiscordBot()}
        categories={list}
        members={members}
        existing={existing}
        lastCategoryId={ballot?.last_category_id ?? null}
        draftSavedAt={ballot?.updated_at ?? null}
      />
    </div>
  );
}
