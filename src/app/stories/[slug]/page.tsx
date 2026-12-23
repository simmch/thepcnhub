import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, LockKeyhole } from "lucide-react";
import { recordView, toggleFavorite, toggleFollow, unlockContent } from "@/app/actions";
import { CommentThread } from "@/components/comment-thread";
import { RatingForm } from "@/components/rating-form";
import { UserIdentity } from "@/components/user-avatar";
import { signedMediaUrl } from "@/lib/media";
import { getCurrentProfile, isUnlocked } from "@/lib/session";
import { SERIES_STATUS, formatInfo, groupByArc, isOneshot } from "@/lib/story-formats";
import { loadPublicContentsNodes } from "@/lib/public-story-nodes";
import { createClient } from "@/lib/supabase/server";
import type { CommentRow, Work } from "@/lib/types";

const WEEK = 7 * 24 * 60 * 60 * 1000;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("works").select("title, synopsis").eq("slug", slug).maybeSingle();
  return data ? { title: data.title, description: data.synopsis ?? undefined } : {};
}

export default async function SeriesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  const { data: work } = await supabase
    .from("works")
    .select("*, profiles(username, display_name, avatar_url)")
    .eq("slug", slug)
    .maybeSingle();
  if (!work) notFound();
  const story = work as Work;
  await recordView("work", story.id);
  const info = formatInfo(story.format);
  const oneshot = isOneshot(story);

  const locked = story.visibility === "password" && story.author_id !== profile?.id && !(await isUnlocked("work", story.id));
  const [nodes, { data: ratings }, { data: comments }, cover] = await Promise.all([
    locked ? Promise.resolve([]) : loadPublicContentsNodes(supabase, story.id),
    supabase.from("ratings").select("stars").eq("target_type", "work").eq("target_id", story.id),
    supabase
      .from("comments")
      .select("*, profiles(username, display_name, avatar_url)")
      .eq("target_type", "work")
      .eq("target_id", story.id)
      .order("created_at", { ascending: false }),
    signedMediaUrl(story.cover_path),
  ]);
  const average = ratings?.length ? ratings.reduce((sum, row) => sum + row.stars, 0) / ratings.length : null;
  const groups = groupByArc(nodes).filter((group) => group.episodes.length > 0);
  const episodes = groups.flatMap((group) => group.episodes);
  const first = episodes[0];
  const latest = episodes.at(-1);
  // eslint-disable-next-line react-hooks/purity -- request-time freshness badge
  const now = Date.now();

  return (
    <article className="series mx-auto max-w-6xl [overflow-wrap:anywhere]">
      <Link href="/stories" className="text-link mb-6 min-h-11">
        <ArrowLeft size={16} aria-hidden="true" />
        All stories
      </Link>

      <header className="series-hero">
        {cover ? <div className="series-hero-glow" style={{ backgroundImage: `url(${JSON.stringify(cover)})` }} aria-hidden="true" /> : null}
        <div className="series-cover series-hero-cover">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt={`Cover art for ${story.title}`} />
          ) : (
            <span className="series-cover-blank" aria-hidden="true">{story.title.slice(0, 1)}</span>
          )}
        </div>
        <div className="min-w-0">
          <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{oneshot ? "One-shot" : info.label}</span>
            <span aria-hidden="true">·</span>
            <span>{oneshot ? info.label : SERIES_STATUS[story.series_status]}</span>
            {oneshot ? null : (
              <>
                <span aria-hidden="true">·</span>
                <span>{episodes.length} {info.episode.toLowerCase()}{episodes.length === 1 ? "" : "s"}</span>
              </>
            )}
            {locked ? <span className="flex items-center gap-1"><LockKeyhole size={13} aria-hidden="true" /> Password locked</span> : null}
          </p>
          <h1 className="serif mt-3 text-[clamp(2.6rem,6vw,5.5rem)] leading-[1.02] text-balance">{story.title}</h1>
          {story.profiles ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-[var(--muted)]">
              By{" "}
              <UserIdentity
                name={story.profiles.display_name}
                avatarUrl={story.profiles.avatar_url}
                href={story.profiles.username ? `/u/${story.profiles.username}` : undefined}
                className="text-[var(--gold)]"
              />
            </p>
          ) : null}
          {story.genres?.length ? (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Genres">
              {story.genres.map((genre) => <li key={genre} className="genre-chip">{genre}</li>)}
            </ul>
          ) : null}
          {story.synopsis ? <p className="mt-5 max-w-prose text-lg leading-relaxed text-[var(--muted)]">{story.synopsis}</p> : null}
          {!locked && first ? (
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={`/stories/${story.slug}/${first.node.id}`} className="btn">
                <BookOpen size={18} aria-hidden="true" /> {oneshot ? "Read this one-shot" : "Start reading"}
              </Link>
              {latest && latest !== first ? (
                <Link href={`/stories/${story.slug}/${latest.node.id}`} className="btn btn-ghost">
                  Latest: {info.episode} {latest.number} <ArrowRight size={18} aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          ) : null}
          <div className="mt-7 flex flex-wrap items-end gap-x-3 gap-y-5">
            <RatingForm targetType="work" targetId={story.id} average={average} />
            {profile?.is_guild_member ? (
              <>
                <form action={toggleFavorite}>
                  <input type="hidden" name="target_type" value="work" />
                  <input type="hidden" name="target_id" value={story.id} />
                  <button className="btn-ghost btn" type="submit">Favorite</button>
                </form>
                <form action={toggleFollow}>
                  <input type="hidden" name="author_id" value={story.author_id} />
                  <button className="btn-ghost btn" type="submit">Follow author</button>
                </form>
              </>
            ) : null}
          </div>
        </div>
      </header>

      {locked ? (
        <form action={unlockContent} className="card mx-auto mt-10 max-w-3xl p-5 sm:p-7">
          <input type="hidden" name="kind" value="work" />
          <input type="hidden" name="id" value={story.id} />
          <label className="mb-3 block text-sm" htmlFor="story-password">Story password</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input id="story-password" className="input min-w-0" type="password" name="password" />
            <button className="btn shrink-0" type="submit">Unlock story</button>
          </div>
        </form>
      ) : (
        <section className="mx-auto mt-14 max-w-3xl" aria-labelledby="contents">
          <h2 id="contents" className="serif mb-5 text-3xl md:text-4xl">{oneshot ? "The story" : "Contents"}</h2>
          {groups.length ? (
            <div className="space-y-10">
              {groups.map((group) => (
                <section key={group.arc?.id ?? "start"} aria-label={group.arc?.title ?? "Episodes"}>
                  {group.arc ? (
                    <h3 className="series-arc-title">
                      <span className="eyebrow" aria-hidden="true">Arc</span>
                      {group.arc.title}
                    </h3>
                  ) : null}
                  <ol className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
                    {group.episodes.map(({ node, number }) => (
                      <li key={node.id}>
                        <Link href={`/stories/${story.slug}/${node.id}`} className="group flex items-center gap-4 py-5 md:gap-7">
                          {oneshot ? null : (
                          <span aria-hidden="true" className="w-8 shrink-0 font-mono text-xs text-[var(--muted)] tabular-nums">
                            {String(number).padStart(2, "0")}
                          </span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="eyebrow flex flex-wrap items-center gap-2">
                              {oneshot ? "One-shot" : `${info.episode} ${number}`}
                              {node.published_at && now - new Date(node.published_at).getTime() < WEEK ? <span className="new-badge">New</span> : null}
                            </span>
                            <span className="serif mt-1 block text-2xl group-hover:text-[var(--gold)] md:text-3xl">{node.title}</span>
                            {node.summary ? <span className="mt-1 block text-sm text-[var(--muted)]">{node.summary}</span> : null}
                          </span>
                          {node.published_at ? (
                            <time className="hidden shrink-0 text-sm text-[var(--muted)] sm:block" dateTime={node.published_at}>
                              {new Date(node.published_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                            </time>
                          ) : null}
                          <ArrowRight size={20} aria-hidden="true" className="shrink-0 text-[var(--gold)] motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                        </Link>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          ) : (
            <p className="text-[var(--muted)]">Nothing has been published yet.</p>
          )}
        </section>
      )}

      <div className="mx-auto max-w-3xl">
        <CommentThread targetType="work" targetId={story.id} comments={(comments ?? []) as CommentRow[]} profile={profile} />
      </div>
    </article>
  );
}
