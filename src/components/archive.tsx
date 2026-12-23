import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { UserIdentity } from "@/components/user-avatar";
import { formatInfo, isOneshot } from "@/lib/story-formats";
import type { Artwork, Work } from "@/lib/types";

export function CollectionHeading({
  type,
  empty,
  contributeHref,
  contributeLabel,
}: {
  type: "stories" | "art";
  empty: boolean;
  contributeHref: string;
  contributeLabel: string;
}) {
  const stories = type === "stories";
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-4 md:gap-7 md:pb-10">
      <div>
        <p className="eyebrow flex items-center gap-3">
          <span aria-hidden="true" className={`size-2 rounded-full ${stories ? "bg-[#668bff]" : "bg-[#db9eff]"}`} />
          Community archive
        </p>
        <h1 className="mt-4 text-[min(18vw,9rem)] leading-[0.96] font-[570] tracking-[-0.075em] md:text-[min(10vw,10rem)]">
          {stories ? "Stories" : <>Art <em className="serif text-[#dcbaff]">gallery</em></>}
        </h1>
      </div>
      <div className="max-w-[28rem]">
        <p className="text-pretty text-muted">
          {empty
            ? stories
              ? "Meet a railway conductor and a goblin with a pencil in our first demo edition."
              : "Explore three original prints in our first demo edition."
            : stories
              ? "Read a story, or add your own. PCN members can publish after signing in."
              : "Browse the gallery, or add a piece. PCN members can publish after signing in."}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link href={contributeHref} className="btn">{contributeLabel} <ArrowUpRight size={18} aria-hidden="true" /></Link>
          <Link href="/people" className="btn btn-ghost">Find people</Link>
          {stories && <Link href="/studio/demo" className="text-link">Try the editor <ArrowUpRight size={18} aria-hidden="true" /></Link>}
        </div>
      </div>
    </header>
  );
}

export function StoryIndex({ stories, ranked = false }: { stories: Work[]; ranked?: boolean }) {
  const Heading = ranked ? "h3" : "h2";
  return (
    <ol className="divide-y divide-[var(--line)] border-y border-[var(--line)] wrap-anywhere">
      {stories.map((story, index) => (
        <li key={story.id}>
          <Link className="group flex items-center gap-4 py-6 sm:gap-10 sm:py-8" href={`/stories/${story.slug}`}>
            <span className="font-mono text-xs text-gold">{String(index + 1).padStart(2, "0")}</span>
            <div className="min-w-0 flex-1 items-center gap-8 md:grid md:grid-cols-[3fr_1fr]">
              <div>
                {story.visibility === "password" && (
                  <p className="eyebrow mb-2 flex items-center gap-2"><LockKeyhole size={14} aria-hidden="true" /> Password locked</p>
                )}
                <Heading className="serif text-3xl transition-colors group-hover:text-gold group-focus-visible:text-gold sm:text-5xl">{story.title}</Heading>
                {!ranked && story.synopsis && <p className="mt-2 max-w-prose text-muted">{story.synopsis}</p>}
              </div>
              {story.profiles?.display_name ? (
                <p className="mt-2 text-sm text-muted md:mt-0">
                  <UserIdentity name={story.profiles.display_name} avatarUrl={story.profiles.avatar_url} />
                </p>
              ) : null}
            </div>
            <ArrowUpRight aria-hidden="true" size={23} className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function SeriesGrid({ stories }: { stories: (Work & { coverUrl: string | null; episodeCount: number })[] }) {
  return (
    <ol className="series-grid">
      {stories.map((story, index) => {
        const info = formatInfo(story.format);
        return (
          <li key={story.id} style={{ "--i": Math.min(index, 8) } as CSSProperties}>
            <Link href={`/stories/${story.slug}`} className="group block">
              <div className="series-cover">
                {story.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={story.coverUrl} alt="" loading={index < 4 ? "eager" : "lazy"} />
                ) : (
                  <span className="series-cover-blank" aria-hidden="true">{story.title.slice(0, 1)}</span>
                )}
                <span className="series-format">{isOneshot(story) ? "One-shot" : info.label}</span>
                {story.visibility === "password" ? (
                  <span className="series-lock"><LockKeyhole size={13} aria-hidden="true" /><span className="sr-only">Password locked</span></span>
                ) : null}
              </div>
              <h2 className="serif mt-3 text-2xl leading-tight group-hover:text-gold group-focus-visible:text-gold">{story.title}</h2>
            </Link>
            <p className="mt-1 text-sm text-muted">
              {isOneshot(story) ? "One-shot" : `${story.episodeCount} ${info.episode.toLowerCase()}${story.episodeCount === 1 ? "" : "s"}`}
              {story.profiles?.display_name ? (
                <>
                  {" · "}
                  {story.profiles.username ? (
                    <Link href={`/u/${story.profiles.username}`} className="hover:text-gold">{story.profiles.display_name}</Link>
                  ) : story.profiles.display_name}
                </>
              ) : null}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

export function ArtGallery({ pieces, preview = false }: {
  pieces: (Artwork & { url: string | null })[];
  preview?: boolean;
}) {
  const Heading = preview ? "h3" : "h2";
  return (
    <div className={preview ? "grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3" : "columns-1 gap-6 sm:columns-2 lg:columns-3"}>
      {pieces.map((art) => (
        <article key={art.id} className="group mb-10 min-w-0 break-inside-avoid wrap-anywhere">
          <Link href={`/art/${art.id}`} className="block">
            <div className="overflow-hidden bg-bg-soft">
              {art.url ? (
                // Signed URLs are short-lived. Load user artwork directly from private storage.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={art.url} alt={art.title} loading={preview ? "lazy" : "eager"} className={`w-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03] ${preview ? "aspect-[4/3] object-cover" : ""}`} />
              ) : (
                <p className="flex aspect-[4/3] items-center justify-center gap-3 text-muted">
                  {art.visibility === "password" ? <><LockKeyhole size={18} aria-hidden="true" /> Password locked</> : "Preview unavailable"}
                </p>
              )}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <Heading className="serif text-3xl group-hover:text-gold group-focus-visible:text-gold">{art.title}</Heading>
              <ArrowUpRight aria-hidden="true" size={20} className="shrink-0" />
            </div>
          </Link>
          {art.profiles?.display_name ? (
            <p className="mt-1 text-sm text-muted">
              <UserIdentity
                name={art.profiles.display_name}
                avatarUrl={art.profiles.avatar_url}
                href={art.profiles.username ? `/u/${art.profiles.username}` : undefined}
              />
            </p>
          ) : null}
        </article>
      ))}
    </div>
  );
}
