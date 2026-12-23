import { ArtUploader } from "@/components/art-uploader";
import { ConfirmDelete } from "@/components/confirm-delete";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { redirect } from "next/navigation";
import { createWork, deleteArtwork, deleteDraft, deleteWork } from "@/app/actions";
import { signedMediaUrls } from "@/lib/media";
import { getCurrentProfile } from "@/lib/session";
import { FORMAT_KEYS, STORY_FORMATS, formatInfo, isOneshot } from "@/lib/story-formats";
import { createClient } from "@/lib/supabase/server";
import type { Artwork, Work } from "@/lib/types";

export default async function StudioPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/studio");
  if (!profile.is_author) redirect("/me");
  const supabase = await createClient();
  const { data: works } = await supabase.from("works").select("*").eq("author_id", profile.id).order("updated_at", { ascending: false });
  const { data: drafts } = await supabase.from("drafts").select("*").eq("author_id", profile.id).order("updated_at", { ascending: false });
  const { data: artworks } = await supabase.from("artworks").select("*").eq("author_id", profile.id).order("created_at", { ascending: false });
  const stories = (works ?? []) as Work[];
  const gallery = (artworks ?? []) as Artwork[];
  const artUrls = await signedMediaUrls(gallery.map((art) => art.image_path));

  return (
    <div className="mx-auto max-w-5xl space-y-10 wrap-anywhere">
      <header className="studio-banner flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Party Chat Network</p>
          <h1 className="serif mt-3 text-5xl md:text-7xl">Your <em>studio</em></h1>
          <p className="mt-3 text-[var(--muted)]">Your drafts save automatically as you write.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <a href="#art" className="text-link">Your art</a>
          <a href="#upload" className="text-link">Upload art</a>
        </div>
      </header>
      <form action={createWork} id="story" className="card grid grid-cols-1 gap-5 p-4 md:p-6">
        <div>
          <h2 className="serif text-3xl">Start a new series</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">A series holds the cover and details. You add chapters, episodes, and arcs inside it, in reading order.</p>
        </div>
        <input type="hidden" name="structure" value="series" />
        <fieldset className="format-picker">
          <legend className="mb-3 text-sm">What are you making?</legend>
          {FORMAT_KEYS.map((key, index) => (
            <label key={key}>
              <input type="radio" name="format" value={key} defaultChecked={index === 0} />
              <span className="serif text-xl">{STORY_FORMATS[key].label}</span>
              <span className="text-sm text-[var(--muted)]">{STORY_FORMATS[key].blurb}</span>
            </label>
          ))}
        </fieldset>
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]">
          <label className="grid gap-2">
            <span className="text-sm">Series title</span>
            <input className="input" name="title" required />
          </label>
          <label className="grid gap-2">
            <span className="text-sm">Short synopsis <span className="text-[var(--muted)]">(optional)</span></span>
            <input className="input" name="synopsis" />
          </label>
          <button className="btn" type="submit">Create series</button>
        </div>
      </form>
      <form action={createWork} id="oneshot" className="card grid grid-cols-1 gap-5 p-4 md:p-6">
        <div>
          <h2 className="serif text-3xl">Start a one-shot</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">A one-shot is a single standalone piece. It is not a series, and it has no arcs or extra parts.</p>
        </div>
        <input type="hidden" name="structure" value="oneshot" />
        <fieldset className="format-picker">
          <legend className="mb-3 text-sm">What are you making?</legend>
          {FORMAT_KEYS.map((key, index) => (
            <label key={`oneshot-${key}`}>
              <input type="radio" name="format" value={key} defaultChecked={index === 0} />
              <span className="serif text-xl">{STORY_FORMATS[key].label}</span>
              <span className="text-sm text-[var(--muted)]">{STORY_FORMATS[key].blurb}</span>
            </label>
          ))}
        </fieldset>
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]">
          <label className="grid gap-2">
            <span className="text-sm">One-shot title</span>
            <input className="input" name="title" required />
          </label>
          <label className="grid gap-2">
            <span className="text-sm">Short synopsis <span className="text-[var(--muted)]">(optional)</span></span>
            <input className="input" name="synopsis" />
          </label>
          <button className="btn" type="submit">Create one-shot</button>
        </div>
      </form>
      <section>
        <h2 className="serif border-b border-[var(--line)] pb-4 text-3xl">Your stories</h2>
        {stories.length === 0 ? <p className="pt-4 text-[var(--muted)]">You haven’t started a story yet.</p> : null}
        {stories.map((work) => (
          <div key={work.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] py-5">
            <Link href={`/studio/stories/${work.id}`} className="flex min-w-0 flex-1 items-center justify-between gap-5 hover:text-[var(--gold)]">
              <div className="grid items-center gap-2 sm:grid-cols-[11rem_minmax(0,1fr)]">
                <span className="eyebrow">{isOneshot(work) ? `One-shot · ${formatInfo(work.format).label}` : formatInfo(work.format).label} · {work.status}</span>
                <h3 className="serif text-2xl md:text-3xl">{work.title}</h3>
              </div>
              <ArrowUpRight size={20} className="shrink-0" aria-hidden="true" />
            </Link>
            <ConfirmDelete
              action={deleteWork}
              fields={{ work_id: work.id }}
              confirmText={`Delete “${work.title}”? This removes the whole ${isOneshot(work) ? "one-shot" : "story"} and cannot be undone.`}
              label="Delete"
              itemName={work.title}
            />
          </div>
        ))}
      </section>
      <section>
        <h2 className="serif border-b border-[var(--line)] pb-4 text-3xl">Saved drafts</h2>
        {drafts?.length === 0 ? <p className="pt-4 text-[var(--muted)]">No saved drafts yet.</p> : null}
        <div>
          {(drafts ?? []).map((draft) => (
            <div key={draft.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] py-4">
              <div className="min-w-0 flex-[1_1_10rem]">
                <p>{draft.title || "Untitled draft"}</p>
                <time className="text-sm text-[var(--muted)]" dateTime={draft.updated_at}>{new Date(draft.updated_at).toLocaleString()}</time>
              </div>
              <form action={deleteDraft}>
                <input type="hidden" name="draft_id" value={draft.id} />
                <button className="pill" type="submit">Delete draft<span className="sr-only"> {draft.title || "Untitled draft"}</span></button>
              </form>
            </div>
          ))}
        </div>
      </section>
      <section id="art">
        <h2 className="serif border-b border-[var(--line)] pb-4 text-3xl">Your art</h2>
        {gallery.length === 0 ? <p className="pt-4 text-[var(--muted)]">You haven’t uploaded any art yet.</p> : null}
        {gallery.map((art, index) => (
          <div key={art.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] py-4">
            <Link href={`/art/${art.id}`} className="flex min-w-0 flex-1 items-center gap-4 hover:text-[var(--gold)]">
              {artUrls[index] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={artUrls[index] ?? ""} alt="" className="h-16 w-16 shrink-0 object-cover" />
              ) : (
                <span className="grid h-16 w-16 shrink-0 place-items-center bg-[var(--bg-soft)] text-xs text-[var(--muted)]">Art</span>
              )}
              <span className="min-w-0">
                <span className="serif block text-2xl">{art.title}</span>
                <span className="text-sm text-[var(--muted)]">{art.status} · {art.visibility}</span>
              </span>
            </Link>
            <ConfirmDelete
              action={deleteArtwork}
              fields={{ artwork_id: art.id }}
              confirmText={`Delete “${art.title}”? This removes the artwork and cannot be undone.`}
              label="Delete"
              itemName={art.title}
            />
          </div>
        ))}
      </section>
      <ArtUploader count={gallery.length} />
    </div>
  );
}
