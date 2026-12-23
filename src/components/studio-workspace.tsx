"use client";

import { ArtUploader } from "@/components/art-uploader";
import { ConfirmDelete } from "@/components/confirm-delete";
import { createWork, deleteArtwork, deleteDraft, deleteWork } from "@/app/actions";
import { FORMAT_KEYS, STORY_FORMATS, formatInfo, isOneshot } from "@/lib/story-formats";
import type { Artwork, Work } from "@/lib/types";
import { StudioPrint, type StudioStation } from "./studio-print";
import styles from "./studio-workspace.module.css";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

type DraftRow = { id: number; title: string | null; updated_at: string; work_id: number | null; node_id: number | null };
type StoryRow = Pick<Work, "id" | "title" | "format" | "structure" | "status">;
type ArtRow = Pick<Artwork, "id" | "title" | "status" | "visibility">;

const STATIONS = [
  { id: "series", label: "New series" },
  { id: "oneshot", label: "New one-shot" },
  { id: "art", label: "Upload art" },
  { id: "work", label: "Your work" },
] as const;

function stationFromHash(hash: string): StudioStation | null {
  const value = hash.replace(/^#/, "");
  if (value === "series" || value === "story") return "series";
  if (value === "oneshot") return "oneshot";
  if (value === "art" || value === "upload") return "art";
  if (value === "work" || value === "drafts") return "work";
  return null;
}

export function StudioWorkspace({
  stories,
  drafts,
  artworks,
  artUrls,
}: {
  stories: StoryRow[];
  drafts: DraftRow[];
  artworks: ArtRow[];
  artUrls: (string | null)[];
}) {
  const [station, setStation] = useState<StudioStation | null>(null);
  const [preview, setPreview] = useState<StudioStation>("series");
  const root = useRef<HTMLDivElement>(null);
  const lastStation = useRef<StudioStation | null>(null);
  const current = station ?? preview;
  const index = STATIONS.findIndex((item) => item.id === current);
  const previous = STATIONS[(index + STATIONS.length - 1) % STATIONS.length];
  const next = STATIONS[(index + 1) % STATIONS.length];

  useEffect(() => {
    const apply = () => setStation(stationFromHash(window.location.hash));
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  const openStation = useCallback((id: StudioStation | null) => {
    setStation(id);
    const url = new URL(window.location.href);
    url.hash = id ?? "";
    history.replaceState(history.state, "", url);
  }, []);

  useEffect(() => {
    const last = lastStation.current;
    lastStation.current = station;
    if (!station && !last) return;
    const target = station ? "h2" : `[data-open="${last}"]`;
    const selected = root.current?.querySelector<HTMLElement>(target);
    selected?.focus({ preventScroll: true });
    if (station && window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
    if (!station) selected?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [station]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (event.defaultPrevented || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey || document.querySelector("dialog[open]")) return;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      if (event.key === "Escape" && station) openStation(null);
      if (event.key === "ArrowRight") openStation(station ? next.id : "series");
      if (event.key === "ArrowLeft") openStation(station ? previous.id : "work");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openStation, station, next, previous]);

  const hints = {
    series: "Chapters, episodes or arcs",
    oneshot: "A single story or comic",
    art: artworks.length ? `Gallery · ${artworks.length} ${artworks.length === 1 ? "piece" : "pieces"}` : "Add to your gallery",
    work: stories.length || drafts.length ? `${stories.length} ${stories.length === 1 ? "story" : "stories"} · ${drafts.length} ${drafts.length === 1 ? "draft" : "drafts"}` : "Stories and drafts",
  };

  return (
    <div ref={root} className={styles.stage} data-current={current} data-opened={!!station}>
      <div className={styles.art}>
        <StudioPrint station={current} folded={!!station}/>
      </div>
      <section className={styles.home} hidden={!!station}>
        <p className="eyebrow">Party Chat Network</p>
        <h1>Studio<span>.</span></h1>
        <nav aria-label="Studio">
          {STATIONS.map(({ id, label }, i) => (
            <button
              key={id}
              type="button"
              data-open={id}
              data-active={current === id}
              onClick={() => openStation(id)}
              onPointerMove={(event) => { if (event.pointerType === "mouse") setPreview(id); }}
              onFocus={() => setPreview(id)}
            >
              <span className={styles.number}>0{i + 1}</span>
              <span>{label}<small>{hints[id]}</small></span>
              <ArrowUpRight aria-hidden="true" />
            </button>
          ))}
        </nav>
      </section>
      <section className={styles.room} hidden={!station} aria-labelledby="station-heading">
        <div className={styles.controls}>
          <button type="button" onClick={() => openStation(null)}>
            <ArrowLeft size={18} aria-hidden="true" /> Studio
          </button>
          <button type="button" onClick={() => openStation(previous.id)} aria-label={`Previous · ${previous.label}`}>
            <ArrowLeft size={18} aria-hidden="true"/>
          </button>
          <span className={styles.number}>0{index + 1} / 04</span>
          <button type="button" onClick={() => openStation(next.id)} aria-label={`Next · ${next.label}`}>
            <ArrowRight size={18} aria-hidden="true"/>
          </button>
        </div>
        <h2 key={station} tabIndex={-1} id="station-heading">{STATIONS[index].label}</h2>
        {/* Keep fields and file selection mounted while their station is closed. */}
        <div hidden={station !== "series"}><StoryForm structure="series" /></div>
        <div hidden={station !== "oneshot"}><StoryForm structure="oneshot" /></div>
        <div hidden={station !== "art"}><ArtStation active={station === "art"} artworks={artworks} artUrls={artUrls} /></div>
        <div hidden={station !== "work"}><WorkStation stories={stories} drafts={drafts} /></div>
      </section>
    </div>
  );
}

function CreateButton({ oneshot }: { oneshot: boolean }) {
  const { pending } = useFormStatus();
  return <button className="btn" type="submit" disabled={pending}>
    {pending ? "Creating…" : oneshot ? "Create one-shot" : "Create series"}
    <ArrowRight size={18} aria-hidden="true" />
  </button>;
}

function StoryForm({ structure }: { structure: "series" | "oneshot" }) {
  return (
    <form action={createWork} className={styles.storyForm}>
      <input type="hidden" name="structure" value={structure} />
      <label>
        Title
        <input className="input" name="title" required />
      </label>
      <fieldset className={`format-picker ${styles.formats}`}>
        <legend>Format</legend>
        {FORMAT_KEYS.map((key, index) => (
          <label key={key}>
            <input type="radio" name="format" value={key} defaultChecked={index === 0} />
            <span>{STORY_FORMATS[key].label}</span>
          </label>
        ))}
      </fieldset>
      <label>
        <span>Synopsis <span className="text-muted">(optional)</span></span>
        <textarea rows={2} className="input" name="synopsis" />
      </label>
      <CreateButton oneshot={structure === "oneshot"} />
    </form>
  );
}

function ArtStation({
  active,
  artworks,
  artUrls,
}: {
  active: boolean;
  artworks: ArtRow[];
  artUrls: (string | null)[];
}) {
  return (
    <div className={styles.collection}>
      <ArtUploader active={active} count={artworks.length} heading={false} />
      <section className={styles.list}>
        <h3 className="serif text-3xl">Your gallery</h3>
        {artworks.length === 0 ? <p className="text-[var(--muted)]">No art yet.</p> : null}
        {artworks.map((art, index) => (
          <div key={art.id} className={styles.row}>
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
    </div>
  );
}

function WorkStation({
  stories,
  drafts,
}: {
  stories: StoryRow[];
  drafts: DraftRow[];
}) {
  return (
    <div className={styles.collection}>
      <section className={styles.list}>
        <h3 className="serif text-3xl">Stories</h3>
        {stories.length === 0 ? <p className="text-[var(--muted)]">No stories yet.</p> : null}
        {stories.map((work) => (
          <div key={work.id} className={styles.row}>
            <Link href={`/studio/stories/${work.id}`} className="flex min-w-0 flex-1 items-center justify-between gap-5 hover:text-[var(--gold)]">
              <div className="grid min-w-0 items-center gap-1">
                <span className="eyebrow">{isOneshot(work) ? `One-shot · ${formatInfo(work.format).label}` : formatInfo(work.format).label} · {work.status}</span>
                <h4 className="serif text-2xl">{work.title}</h4>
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
      <section className={styles.list}>
        <h3 className="serif text-3xl">Drafts</h3>
        {drafts.length === 0 ? <p className="text-[var(--muted)]">No drafts yet.</p> : null}
        {drafts.map((draft) => (
          <div key={draft.id} className={styles.row}>
            <div className="min-w-0 flex-[1_1_10rem]">
              {draft.work_id && draft.node_id ? (
                <Link className="text-link" href={`/studio/stories/${draft.work_id}?node=${draft.node_id}`}>
                  {draft.title || "Untitled draft"} <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              ) : <p>{draft.title || "Untitled draft"}</p>}
              <time className="block text-sm text-muted" dateTime={draft.updated_at}>{new Date(draft.updated_at).toLocaleString("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC</time>
            </div>
            <ConfirmDelete
              action={deleteDraft}
              fields={{ draft_id: draft.id }}
              confirmText={`Delete the saved draft “${draft.title || "Untitled draft"}”? This cannot be undone.`}
              label="Delete draft"
              itemName={draft.title || "Untitled draft"}
            />
          </div>
        ))}
      </section>
    </div>
  );
}
