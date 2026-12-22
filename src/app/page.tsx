import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { ArchiveCover } from "@/components/archive-cover";
import { WrapTide } from "@/components/wrap-tide";
import { DemoShelf } from "@/components/demo-shelf";
import { ArtGallery, StoryIndex } from "@/components/archive";
import { UserIdentity } from "@/components/user-avatar";
import styles from "./home.module.css";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signedMediaUrl } from "@/lib/media";
import { votingState, type AwardSeason } from "@/lib/awards";
import type { Artwork, Work } from "@/lib/types";

async function hotScore(targetType: "work" | "artwork", id: number) {
  const supabase = await createClient();
  const [{ count: views }, { data: ratings }, { count: comments }] = await Promise.all([
    supabase.from("page_views").select("*", { count: "exact", head: true }).eq("target_type", targetType).eq("target_id", id),
    supabase.from("ratings").select("stars").eq("target_type", targetType).eq("target_id", id),
    supabase.from("comments").select("*", { count: "exact", head: true }).eq("target_type", targetType).eq("target_id", id),
  ]);
  const avg = ratings?.length ? ratings.reduce((sum, row) => sum + row.stars, 0) / ratings.length : 0;
  return (views ?? 0) + avg * 4 + (comments ?? 0) * 3;
}

export default async function HomePage() {
  const supabase = await createClient();
  const [{ data: works, count: workCount }, { data: artworks, count: artCount }, { data: featured }, { data: seasonData }] = await Promise.all([
    supabase.from("works").select("*, profiles(username, display_name, avatar_url)", { count: "exact" }).eq("status", "published").eq("visibility", "public").order("published_at", { ascending: false }).limit(12),
    supabase.from("artworks").select("*, profiles(username, display_name, avatar_url)", { count: "exact" }).eq("status", "published").eq("visibility", "public").order("published_at", { ascending: false }).limit(12),
    supabase.from("featured_items").select("*").order("sort_order"),
    supabase.from("award_seasons").select("*").eq("year", 2026).maybeSingle(),
  ]);
  const season = seasonData as AwardSeason | null;
  const state = season ? votingState(season) : "unscheduled";
  const awardsOpen = state === "open";

  const rankedWorks = await Promise.all(((works ?? []) as Work[]).map(async (work) => ({ work, score: await hotScore("work", work.id) })));
  const rankedArt = await Promise.all(((artworks ?? []) as Artwork[]).map(async (art) => ({ art, score: await hotScore("artwork", art.id) })));
  rankedWorks.sort((a, b) => b.score - a.score);
  rankedArt.sort((a, b) => b.score - a.score);

  const featuredWorks = ((works ?? []) as Work[]).filter((work) => featured?.some((item) => item.target_type === "work" && item.target_id === work.id));
  const artWithUrls = await Promise.all(rankedArt.slice(0, 6).map(async ({ art }) => ({ ...art, url: await signedMediaUrl(art.image_path) })));

  const picks = featuredWorks.length ? featuredWorks : ((works ?? []) as Work[]).slice(0, 3);
  const total = (workCount ?? 0) + (artCount ?? 0);
  const status = awardsOpen ? "Voting open" : season?.results_public ? "Results published" :
    state === "closed" ? "Voting closed. Results will be published by an admin." :
    state === "upcoming" ? "Voting opens soon" : "This season";

  return (
    <>
      <ArchiveCover votingOpen={awardsOpen} />
      <div id="explore" className={styles.archive}>
        <WrapTide />
        {picks.length > 0 && (
          <>
            <section>
              <SectionTitle title="Featured stories" href="/stories" action="All stories" />
              <div className="grid gap-8 md:grid-cols-3">
                {picks.map((work) => (
                  <Link key={work.id} href={`/stories/${work.slug}`} className="group border-t border-[var(--line)] pt-5">
                    {work.profiles?.display_name ? (
                      <p className="eyebrow">
                        <UserIdentity name={work.profiles.display_name} avatarUrl={work.profiles.avatar_url} />
                      </p>
                    ) : null}
                    <h3 className="serif mt-3 text-4xl group-hover:text-gold">{work.title}</h3>
                    <p className="mt-3 line-clamp-3 text-muted">{work.synopsis}</p>
                  </Link>
                ))}
              </div>
            </section>
            <section>
              <SectionTitle title="Hottest stories" href="/stories" action="All stories" />
              <StoryIndex stories={rankedWorks.slice(0, 4).map(({ work }) => work)} ranked />
            </section>
          </>
        )}

        {artWithUrls.length > 0 && (
          <section>
            <SectionTitle title="Latest art" href="/art" action="All art" />
            <ArtGallery pieces={artWithUrls} preview />
          </section>
        )}

        <DemoShelf />

        <Link href="/awards" className={styles.season}>
          <Image alt="" src="/images/awards-poster.webp" width={483} height={484} sizes="(max-width: 768px) 45vw, 25vw" />
          <div>
            <p className="eyebrow">{status}</p>
            <h2>2026 PCN <em>Awards</em></h2>
          </div>
          <span className="text-link">
            {awardsOpen ? "Cast your vote" : season?.results_public ? "Explore results" : "View awards"}
            <ArrowUpRight size={18} aria-hidden="true" />
          </span>
        </Link>

        <section className={styles.studio}>
          <div>
            <p className="eyebrow">{total ? `${total} public ${total === 1 ? "piece" : "pieces"}` : "PCN Studio"}</p>
            <h2>Write <em>with us.</em></h2>
          </div>
          <div className="max-w-lg text-muted md:justify-self-end">
            <p>Anyone can read, rate, and comment. PCN members can sign in with Discord to save favorites and request permission to publish stories and art.</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
              <Link href="/studio/demo" className="btn">Try the editor <ArrowUpRight size={18} aria-hidden="true" /></Link>
              <Link href="/me" className="text-link text-ink">Member access <ArrowUpRight size={17} aria-hidden="true" /></Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

function SectionTitle({ title, href, action }: { title: string; href: string; action: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h2 className="serif text-4xl sm:text-6xl">{title}</h2>
      <Link href={href} className="text-link">{action} <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </div>
  );
}
