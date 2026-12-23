import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, List } from "lucide-react";
import { recordView } from "@/app/actions";
import { CommentThread } from "@/components/comment-thread";
import { PageStrip, ReaderSettings, ReadingProgress, RevealProse } from "@/components/reader";
import { UserIdentity } from "@/components/user-avatar";
import { signedMediaUrl, signedMediaUrls } from "@/lib/media";
import { getCurrentProfile, isUnlocked } from "@/lib/session";
import { episodeList, formatInfo, groupByArc, isArcNode, isOneshot, readingMinutes } from "@/lib/story-formats";
import { loadPublicReaderNodes } from "@/lib/public-story-nodes";
import { createClient } from "@/lib/supabase/server";
import type { CommentRow, Work } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ slug: string; nodeId: string }> }) {
  const { slug, nodeId } = await params;
  const supabase = await createClient();
  const { data: work } = await supabase.from("works").select("id, title").eq("slug", slug).maybeSingle();
  if (!work) return {};
  const { data: node } = await supabase
    .from("work_nodes")
    .select("title, kind, status")
    .eq("id", Number(nodeId))
    .eq("work_id", work.id)
    .maybeSingle();
  if (!node || isArcNode(node) || node.status !== "published") return { title: work.title };
  return { title: `${node.title} · ${work.title}` };
}

export default async function EpisodePage({
  params,
}: {
  params: Promise<{ slug: string; nodeId: string }>;
}) {
  const { slug, nodeId } = await params;
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  const { data: work } = await supabase.from("works").select("*, profiles(username, display_name, avatar_url)").eq("slug", slug).maybeSingle();
  if (!work) notFound();
  const story = work as Work;
  const locked = story.visibility === "password" && story.author_id !== profile?.id && !(await isUnlocked("work", story.id));
  if (locked) notFound();

  const published = await loadPublicReaderNodes(supabase, story.id);
  const episodes = episodeList(published);
  const index = episodes.findIndex((entry) => entry.node.id === Number(nodeId));
  if (index < 0) notFound();
  const { node: chapter, number } = episodes[index];
  const previous = episodes[index - 1];
  const next = episodes[index + 1];
  const arc = groupByArc(published).find((group) => group.episodes.some((entry) => entry.node.id === chapter.id))?.arc;
  const info = formatInfo(story.format);
  const oneshot = isOneshot(story);
  const visual = info.visual && chapter.pages?.length > 0;

  await recordView("work_node", chapter.id);
  const [cover, pages, { data: comments }] = await Promise.all([
    signedMediaUrl(story.cover_path),
    visual ? signedMediaUrls(chapter.pages) : Promise.resolve([]),
    supabase
      .from("comments")
      .select("*, profiles(username, display_name, avatar_url)")
      .eq("target_type", "work_node")
      .eq("target_id", chapter.id)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <article className="reader" data-reader data-size="m" data-face="serif" data-theme="night">
      <ReadingProgress />
      <nav className="reader-bar" aria-label="Story navigation">
        <Link href={`/stories/${story.slug}`} className="reader-bar-series">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" />
          ) : null}
          <span className="min-w-0 truncate">{story.title}</span>
        </Link>
        {oneshot ? null : <span className="hidden text-sm text-[var(--muted)] tabular-nums sm:inline">{number} / {episodes.length}</span>}
        {!visual ? <ReaderSettings /> : null}
      </nav>

      <header className={`reader-head ${visual ? "reader-head-visual" : ""}`}>
        <p className="eyebrow">{oneshot ? "One-shot" : `${arc ? `${arc.title} · ` : ""}${info.episode} ${number}`}</p>
        <h1 className="serif text-balance">{chapter.title}</h1>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-[var(--muted)]">
          {story.profiles ? (
            <UserIdentity
              name={story.profiles.display_name}
              avatarUrl={story.profiles.avatar_url}
              href={story.profiles.username ? `/u/${story.profiles.username}` : undefined}
              className="text-[var(--gold)]"
            />
          ) : null}
          <span>{visual ? `${chapter.pages.length} pages` : `${readingMinutes(chapter.body_html)} min read`}</span>
          {story.format === "manga" && story.reading_direction === "rtl" ? <span>Panels read right to left</span> : null}
        </div>
      </header>

      {visual ? (
        <PageStrip pages={pages} format={story.format} title={chapter.title} />
      ) : chapter.body_html ? (
        <RevealProse html={chapter.body_html} />
      ) : (
        <p className="reader-empty" data-reader-body>This {oneshot ? "one-shot" : info.episode.toLowerCase()} has no content yet.</p>
      )}

      <footer className="reader-end">
        <p className="eyebrow">{oneshot ? "End of one-shot" : `End of ${info.episode.toLowerCase()} ${number}`}</p>
        <div className="reader-end-nav">
          {previous ? (
            <Link href={`/stories/${story.slug}/${previous.node.id}`} className="reader-end-link">
              <ArrowLeft size={18} aria-hidden="true" />
              <span><span className="block text-xs text-[var(--muted)]">Previous</span>{previous.node.title}</span>
            </Link>
          ) : <span />}
          <Link href={`/stories/${story.slug}`} className="reader-end-link reader-end-contents">
            <List size={18} aria-hidden="true" /> {oneshot ? "Story page" : "Contents"}
          </Link>
          {next ? (
            <Link href={`/stories/${story.slug}/${next.node.id}`} className="reader-end-link reader-end-next">
              <span><span className="block text-xs text-[var(--bg)]/70">Next · {info.episode} {next.number}</span>{next.node.title}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          ) : (
            <p className="reader-end-caught">You’re all caught up.</p>
          )}
        </div>
      </footer>

      <div className="mx-auto max-w-2xl">
        <CommentThread targetType="work_node" targetId={chapter.id} comments={(comments ?? []) as CommentRow[]} profile={profile} />
      </div>
    </article>
  );
}
