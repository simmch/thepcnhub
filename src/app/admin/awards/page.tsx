import Link from "next/link";
import { redirect } from "next/navigation";
import {
  addAwardCategory,
  addAwardMembers,
  closeAwardVoting,
  hideAwardResults,
  openAwardVoting,
  publishAwardResults,
  saveAwardWrapUp,
  setAwardWinner,
  syncAwardMembers,
  tallyAwardResults,
  updateAwardWindow,
} from "@/app/actions";
import { RemoveAwardCategoryButton } from "@/components/remove-award-category";
import { AWARD_GROUPS, awardDescription, votingState, type AwardCategory, type AwardSeason, type AwardWinner } from "@/lib/awards";
import { hasDiscordBot } from "@/lib/discord-members";
import { getCurrentProfile } from "@/lib/session";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

function localInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default async function AdminAwardsPage() {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) redirect("/");
  const supabase = await createClient();
  const { data: seasonData } = await supabase.from("award_seasons").select("*").eq("year", 2026).maybeSingle();
  const season = seasonData as AwardSeason | null;
  if (!season) return <p>Awards season is missing.</p>;

  const { data: categories } = await supabase.from("award_categories").select("*").eq("season_id", season.id).order("sort_order");
  const { data: winners } = await supabase.from("award_winners").select("*").eq("season_id", season.id);
  const activityCutoff = new Date();
  activityCutoff.setMonth(activityCutoff.getMonth() - 12);
  const { count: memberCount } = await supabase
    .from("guild_members")
    .select("*", { count: "exact", head: true })
    .eq("is_bot", false)
    .gte("last_active_at", activityCutoff.toISOString());
  const admin = hasAdminClient() ? createAdminClient() : null;
  const submittedCount = admin
    ? (await admin.from("award_ballots").select("*", { count: "exact", head: true }).eq("season_id", season.id).not("submitted_at", "is", null)).count
    : 0;
  const draftCount = admin
    ? (await admin.from("award_ballots").select("*", { count: "exact", head: true }).eq("season_id", season.id).is("submitted_at", null)).count
    : 0;

  return (
    <div className="mx-auto max-w-5xl space-y-10 wrap-anywhere">
      <header className="studio-banner ceremony">
        <Link href="/admin" className="text-link">Back to admin</Link>
        <h1 className="serif mt-3 text-5xl md:text-7xl">Awards admin</h1>
        <dl className="mt-7 grid grid-cols-2 gap-5 border-y border-[var(--line)] py-5 sm:grid-cols-4">
          <div>
            <dt className="eyebrow">Voting</dt>
            <dd className="serif mt-1 text-3xl capitalize">{votingState(season)}</dd>
          </div>
          <div>
            <dt className="eyebrow">Submitted</dt>
            <dd className="serif mt-1 text-3xl">{submittedCount ?? 0}</dd>
          </div>
          <div>
            <dt className="eyebrow">Drafts</dt>
            <dd className="serif mt-1 text-3xl">{draftCount ?? 0}</dd>
          </div>
          <div>
            <dt className="eyebrow">Eligible nominees</dt>
            <dd className="serif mt-1 text-3xl">{memberCount ?? 0}</dd>
          </div>
        </dl>
        <nav className="mt-3 flex flex-wrap gap-x-6" aria-label="Awards admin sections">
          <a href="#categories" className="text-link">Categories</a>
          <a href="#members" className="text-link">Members</a>
          <a href="#wrap-up" className="text-link">Wrap-up</a>
          <a href="#winners" className="text-link">Winners</a>
        </nav>
      </header>

      <form action={updateAwardWindow} className="card grid grid-cols-1 gap-5 p-4 md:grid-cols-2 md:p-7">
        <h2 className="serif text-3xl md:col-span-2">Voting window</h2>
        <label className="grid grid-cols-1 gap-2">
          <span className="text-sm text-[var(--muted)]">Voting starts</span>
          <input className="input" type="datetime-local" name="voting_starts_at" defaultValue={localInput(season.voting_starts_at)} />
        </label>
        <label className="grid grid-cols-1 gap-2">
          <span className="text-sm text-[var(--muted)]">Voting ends</span>
          <input className="input" type="datetime-local" name="voting_ends_at" defaultValue={localInput(season.voting_ends_at)} />
        </label>
        <button className="btn md:col-span-2 md:justify-self-start" type="submit">Save voting window</button>
      </form>

      <section className="space-y-4">
        <h2 className="serif text-3xl">Voting and results</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <form action={openAwardVoting}><button className="btn btn-ghost w-full" type="submit">Open voting now</button></form>
          <form action={closeAwardVoting}><button className="btn btn-ghost w-full" type="submit">Close voting now</button></form>
          <Link href="/awards/demo" className="btn btn-ghost">Demo the award show</Link>
        </div>
        <div className="card grid grid-cols-1 gap-5 p-4 md:grid-cols-2 md:p-7">
          <div>
            <h3 className="serif text-2xl">Tally winners</h3>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Count submitted ballots and save winners privately. This does not show results to the public.
            </p>
            <form action={tallyAwardResults} className="mt-4">
              <button className="btn" type="submit">Tally winners</button>
            </form>
            <Link href="/awards/results" className="text-link mt-4 inline-block">
              View winners{season.results_public ? "" : " (private while sealed)"}
            </Link>
          </div>
          <div>
            <h3 className="serif text-2xl">Public visibility</h3>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {season.results_public
                ? "Results are public. Anyone can see winners."
                : "Results are sealed. Only admins can see winners."}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <form action={publishAwardResults}>
                <button className={season.results_public ? "btn btn-ghost w-full" : "btn w-full"} type="submit" disabled={season.results_public}>
                  Publish results for everyone
                </button>
              </form>
              <form action={hideAwardResults}>
                <button className={season.results_public ? "btn w-full" : "btn btn-ghost w-full"} type="submit" disabled={!season.results_public}>
                  Results are sealed
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <form action={addAwardCategory} id="categories" className="card grid grid-cols-1 gap-5 p-4 md:grid-cols-2 md:p-7">
        <div className="md:col-span-2">
          <h2 className="serif text-3xl">Add a voting category</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">New categories show up on the ballot as soon as they are saved.</p>
        </div>
        <label className="grid grid-cols-1 gap-2">
          <span className="text-sm text-[var(--muted)]">Category name</span>
          <input className="input" name="name" placeholder="Best Boy" required />
        </label>
        <label className="grid grid-cols-1 gap-2">
          <span className="text-sm text-[var(--muted)]">Type</span>
          <select className="input" name="kind" defaultValue="person">
            <option value="person">One member</option>
            <option value="duo">Two members</option>
            <option value="group">Two or more members</option>
            <option value="moment">Free-text moment</option>
          </select>
        </label>
        <label className="grid grid-cols-1 gap-2">
          <span className="text-sm text-[var(--muted)]">Group</span>
          <select className="input" name="group_name" defaultValue={AWARD_GROUPS[0]}>
            {AWARD_GROUPS.map((group) => (
              <option key={group} value={group}>{group}</option>
            ))}
          </select>
        </label>
        <label className="grid grid-cols-1 gap-2">
          <span className="text-sm text-[var(--muted)]">Or create a new group</span>
          <input className="input" name="custom_group" placeholder="Optional new group name" />
        </label>
        <label className="grid grid-cols-1 gap-2 md:col-span-2">
          <span className="text-sm text-[var(--muted)]">Ballot description</span>
          <input className="input" name="description" placeholder="One sentence describing what this ballot means." required />
        </label>
        <button className="btn md:col-span-2 md:justify-self-start" type="submit">Add category</button>
      </form>

      <section>
        <h2 className="serif border-b border-[var(--line)] pb-4 text-3xl">Voting categories</h2>
        {categories?.length === 0 ? <p className="pt-4 text-[var(--muted)]">No categories yet.</p> : null}
        {((categories ?? []) as AwardCategory[]).map((category) => (
          <div key={category.id} role="group" aria-label={category.name} className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] py-5">
            <div className="min-w-0 flex-[1_1_20rem]">
              <p className="eyebrow">{category.group_name} · {category.kind}</p>
              <h3 className="serif mt-2 text-2xl">{category.name}</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">{awardDescription(category)}</p>
            </div>
            <RemoveAwardCategoryButton id={category.id} name={category.name} />
          </div>
        ))}
      </section>

      <section id="members" className="card space-y-4 p-4 md:p-7">
        <h2 className="serif text-3xl">Ballot members</h2>
        <p className="text-sm text-[var(--muted)]">
          {hasDiscordBot()
            ? "Discord bot token is set. Sync pulls the current guild roster and marks members who chatted in the last 12 months."
            : "No Discord bot token yet. Sync uses Hub members, or paste names below. Add DISCORD_BOT_TOKEN with Server Members intent for the full guild list."}
        </p>
        <form action={syncAwardMembers}><button className="btn btn-ghost" type="submit">Sync member roster</button></form>
        <form action={addAwardMembers} className="space-y-3 border-t border-[var(--line)] pt-4">
          <label className="block text-sm" htmlFor="names">Add one Discord name per line</label>
          <textarea className="input min-h-32" id="names" name="names" />
          <button className="btn" type="submit">Add names</button>
        </form>
      </section>

      <form action={saveAwardWrapUp} id="wrap-up" className="card space-y-4 p-4 md:p-7">
        <h2 className="serif text-3xl"><label htmlFor="wrap-up-text">Wrap-up</label></h2>
        <textarea id="wrap-up-text" className="input min-h-40" name="wrap_up" defaultValue={season.wrap_up ?? ""} placeholder="Write the year-end wrap-up for the award show." />
        <button className="btn" type="submit">Save wrap-up</button>
      </form>

      <section id="winners">
        <h2 className="serif border-b border-[var(--line)] pb-4 text-3xl">Winners</h2>
        {categories?.length === 0 ? <p className="pt-4 text-[var(--muted)]">Add a category to record a winner.</p> : null}
        {((categories ?? []) as AwardCategory[]).map((category) => {
          const winner = ((winners ?? []) as AwardWinner[]).find((item) => item.category_id === category.id);
          return (
            <form key={category.id} action={setAwardWinner} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-[var(--line)] py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
              <label className="col-span-2 grid gap-1 md:col-span-1" htmlFor={`winner-${category.id}`}>
                <span className="eyebrow">{category.group_name}</span>
                <span><span className="sr-only">Winner for </span>{category.name}</span>
              </label>
              <input type="hidden" name="category_id" value={category.id} />
              <input type="hidden" name="season_id" value={season.id} />
              <input id={`winner-${category.id}`} className="input" name="winner_label" defaultValue={winner?.winner_label ?? ""} placeholder="Winner" />
              <button className="btn btn-ghost" type="submit">Save<span className="sr-only"> winner for {category.name}</span></button>
            </form>
          );
        })}
      </section>
    </div>
  );
}
