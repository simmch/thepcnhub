import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { deleteArtwork, recordView, toggleFavorite, unlockContent } from "@/app/actions";
import { CommentThread } from "@/components/comment-thread";
import { ConfirmDelete } from "@/components/confirm-delete";
import { RatingForm } from "@/components/rating-form";
import { UserIdentity } from "@/components/user-avatar";
import { signedMediaUrl } from "@/lib/media";
import { getCurrentProfile, isUnlocked } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import type { Artwork, CommentRow } from "@/lib/types";

export default async function ArtworkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  const { data } = await supabase.from("artworks").select("*, profiles(username, display_name, avatar_url)").eq("id", Number(id)).maybeSingle();
  if (!data) notFound();
  const art = data as Artwork;
  await recordView("artwork", art.id);
  const locked = art.visibility === "password" && art.author_id !== profile?.id && !(await isUnlocked("artwork", art.id));
  const url = locked ? null : await signedMediaUrl(art.image_path);
  const { data: ratings } = await supabase.from("ratings").select("stars").eq("target_type", "artwork").eq("target_id", art.id);
  const average = ratings?.length ? ratings.reduce((sum, row) => sum + row.stars, 0) / ratings.length : null;
  const { data: comments } = await supabase
    .from("comments")
    .select("*, profiles(username, display_name, avatar_url)")
    .eq("target_type", "artwork")
    .eq("target_id", art.id)
    .order("created_at", { ascending: false });

  return (
    <article className="mx-auto max-w-4xl [overflow-wrap:anywhere]">
      <Link href="/art" className="text-link mb-8 min-h-11">
        <ArrowLeft size={16} aria-hidden="true" />
        All art
      </Link>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={art.title} className="mb-8 max-h-[80svh] w-full object-contain md:mb-12" />
      ) : null}
      <header className="gallery-label">
        {locked ? (
          <p className="eyebrow mb-4 flex items-center gap-2">
            <LockKeyhole size={14} aria-hidden="true" /> Password locked
          </p>
        ) : null}
        <h1 className="serif text-[clamp(2.5rem,6vw,5rem)] leading-[1.04] text-balance">{art.title}</h1>
        {art.profiles ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-[var(--muted)]">
            Art by{" "}
            <UserIdentity
              name={art.profiles.display_name}
              avatarUrl={art.profiles.avatar_url}
              href={art.profiles.username ? `/u/${art.profiles.username}` : undefined}
              className="text-[var(--gold)]"
            />
          </p>
        ) : null}
        {art.caption ? <p className="mt-5 max-w-prose text-lg leading-relaxed whitespace-pre-wrap text-[var(--muted)]">{art.caption}</p> : null}
        {profile && (profile.id === art.author_id || profile.is_admin) ? (
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/studio#art" className="text-link">Manage in Studio</Link>
            <ConfirmDelete
              action={deleteArtwork}
              fields={{ artwork_id: art.id }}
              confirmText={`Delete “${art.title}”? This removes the artwork and cannot be undone.`}
              label="Delete artwork"
              itemName={art.title}
            />
          </div>
        ) : null}
      </header>
      {locked ? (
        <form action={unlockContent} className="card mt-8 p-5 sm:p-7">
          <input type="hidden" name="kind" value="artwork" />
          <input type="hidden" name="id" value={art.id} />
          <label className="mb-3 block text-sm" htmlFor="art-password">Artwork password</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input id="art-password" className="input min-w-0" type="password" name="password" />
            <button className="btn shrink-0" type="submit">Unlock artwork</button>
          </div>
        </form>
      ) : null}
      <div className="mt-8 flex flex-wrap items-end gap-x-3 gap-y-5">
        <RatingForm targetType="artwork" targetId={art.id} average={average} />
        {profile?.is_guild_member ? (
          <form action={toggleFavorite}>
            <input type="hidden" name="target_type" value="artwork" />
            <input type="hidden" name="target_id" value={art.id} />
            <button className="btn-ghost btn" type="submit">Favorite</button>
          </form>
        ) : null}
      </div>
      <CommentThread targetType="artwork" targetId={art.id} comments={(comments ?? []) as CommentRow[]} profile={profile} />
    </article>
  );
}
