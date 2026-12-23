import Link from "next/link";
import { CollectionHeading, SeriesGrid } from "@/components/archive";
import { DemoShelf } from "@/components/demo-shelf";
import { signedMediaUrls } from "@/lib/media";
import { contributeAction } from "@/lib/contribute";
import { getCurrentProfile } from "@/lib/session";
import { FORMAT_KEYS, STORY_FORMATS, isStoryFormat } from "@/lib/story-formats";
import { createClient } from "@/lib/supabase/server";
import type { Work } from "@/lib/types";

export const metadata = { title: "Stories" };

export default async function StoriesPage({ searchParams }: { searchParams: Promise<{ format?: string }> }) {
  const { format } = await searchParams;
  const active = format && isStoryFormat(format) ? format : null;
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  const contribute = contributeAction(profile, "stories");
  let query = supabase
    .from("works")
    .select("*, profiles(username, display_name, avatar_url), work_nodes(count)")
    .eq("status", "published")
    .in("visibility", ["public", "password"])
    .eq("work_nodes.status", "published")
    .neq("work_nodes.kind", "arc")
    .order("updated_at", { ascending: false });
  if (active) query = query.eq("format", active);
  const { data } = await query;
  const rows = (data ?? []) as (Work & { work_nodes: { count: number }[] })[];
  const covers = await signedMediaUrls(rows.map((row) => row.cover_path).filter((path): path is string => Boolean(path)));
  let coverIndex = 0;
  const stories = rows.map((row) => ({
    ...row,
    coverUrl: row.cover_path ? covers[coverIndex++] : null,
    episodeCount: row.work_nodes?.[0]?.count ?? 0,
  }));

  return (
    <div className="grid grid-cols-1 gap-6 md:gap-10">
      <CollectionHeading
        type="stories"
        empty={stories.length === 0 && !active}
        contributeHref={contribute.href}
        contributeLabel={contribute.label}
      />
      <nav className="flex flex-wrap gap-2" aria-label="Filter by format">
        <Link href="/stories" className={`pill ${active ? "" : "pill-active"}`} aria-current={active ? undefined : "page"}>All</Link>
        {FORMAT_KEYS.map((key) => (
          <Link key={key} href={`/stories?format=${key}`} className={`pill ${active === key ? "pill-active" : ""}`} aria-current={active === key ? "page" : undefined}>
            {STORY_FORMATS[key].label}
          </Link>
        ))}
      </nav>
      {stories.length > 0 ? (
        <SeriesGrid stories={stories} />
      ) : active ? (
        <p className="text-muted">No {STORY_FORMATS[active].label.toLowerCase()} stories yet.</p>
      ) : null}
      {!active ? <DemoShelf collection="stories" /> : null}
    </div>
  );
}
