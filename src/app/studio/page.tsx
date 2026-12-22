import { ArtUploader } from "@/components/art-uploader";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { redirect } from "next/navigation";
import { createWork, deleteDraft } from "@/app/actions";
import { getCurrentProfile } from "@/lib/session";
import { FORMAT_KEYS, STORY_FORMATS, formatInfo } from "@/lib/story-formats";
import { createClient } from "@/lib/supabase/server";

export default async function StudioPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/studio");
  if (!profile.is_author) redirect("/me");
  const supabase = await createClient();
  const { data: works } = await supabase.from("works").select("*").eq("author_id", profile.id).order("updated_at", { ascending: false });
  const { data: drafts } = await supabase.from("drafts").select("*").eq("author_id", profile.id).order("updated_at", { ascending: false });
  const { data: artworks } = await supabase.from("artworks").select("*").eq("author_id", profile.id).order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-5xl space-y-10 wrap-anywhere">
      <header className="studio-banner flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Party Chat Network</p>
          <h1 className="serif mt-3 text-5xl md:text-7xl">Your <em>studio</em></h1>
          <p className="mt-3 text-[var(--muted)]">Your drafts save automatically as you write.</p>
        </div>
        <a href="#upload" className="text-link">Upload art</a>
      </header>
      <form action={createWork} id="story" className="card grid grid-cols-1 gap-5 p-4 md:p-6">
        <div>
          <h2 className="serif text-3xl">Start a new series</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">A series holds the cover and details. You add chapters, episodes, and arcs inside it, in reading order.</p>
        </div>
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
      <section>
        <h2 className="serif border-b border-[var(--line)] pb-4 text-3xl">Your series</h2>
        {works?.length === 0 ? <p className="pt-4 text-[var(--muted)]">You haven’t started a series yet.</p> : null}
        {(works ?? []).map((work) => (
          <Link key={work.id} href={`/studio/stories/${work.id}`} className="flex items-center justify-between gap-5 border-b border-[var(--line)] py-5 hover:text-[var(--gold)]">
            <div className="grid items-center gap-2 sm:grid-cols-[11rem_minmax(0,1fr)]">
              <span className="eyebrow">{formatInfo(work.format).label} · {work.status}</span>
              <h3 className="serif text-2xl md:text-3xl">{work.title}</h3>
            </div>
            <ArrowUpRight size={20} className="shrink-0" aria-hidden="true" />
          </Link>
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
      <ArtUploader count={artworks?.length ?? 0} />
    </div>
  );
}
