import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink } from "lucide-react";
import {
  addNode,
  deleteArc,
  deleteNode,
  deleteWork,
  moveArc,
  moveNode,
  renameArc,
  unpublishNode,
  updateNodeDetails,
  updateWorkSettings,
} from "@/app/actions";
import { ConfirmDelete } from "@/components/confirm-delete";
import { CoverUploader } from "@/components/cover-uploader";
import { PageUploader } from "@/components/page-uploader";
import { VisualPublishForm } from "@/components/publish-story";
import { RichEditor } from "@/components/rich-editor";
import { StudioPrint } from "@/components/studio-print";
import styles from "@/components/studio-writer.module.css";
import { signedMediaUrl, signedMediaUrls } from "@/lib/media";
import { getCurrentProfile } from "@/lib/session";
import { FORMAT_KEYS, SERIES_STATUS, STORY_FORMATS, formatInfo, groupByArc, isOneshot, splitArcBlocks } from "@/lib/story-formats";
import { createClient } from "@/lib/supabase/server";
import type { Work, WorkNode } from "@/lib/types";

function MoveButtons({
  workId,
  node,
  first,
  last,
  action,
  upLabel,
  downLabel,
}: {
  workId: number;
  node: WorkNode;
  first: boolean;
  last: boolean;
  action: (formData: FormData) => void | Promise<void>;
  upLabel: string;
  downLabel: string;
}) {
  return (
    <div className="flex shrink-0 gap-1">
      <form action={action}>
        <input type="hidden" name="work_id" value={workId} />
        <input type="hidden" name="node_id" value={node.id} />
        <input type="hidden" name="direction" value="up" />
        <button className="icon-btn" type="submit" disabled={first} aria-label={upLabel}><ArrowUp size={18} aria-hidden="true" /></button>
      </form>
      <form action={action}>
        <input type="hidden" name="work_id" value={workId} />
        <input type="hidden" name="node_id" value={node.id} />
        <input type="hidden" name="direction" value="down" />
        <button className="icon-btn" type="submit" disabled={last} aria-label={downLabel}><ArrowDown size={18} aria-hidden="true" /></button>
      </form>
    </div>
  );
}

export default async function StudioStoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ node?: string; published?: string; error?: string }>;
}) {
  const { id } = await params;
  const { node, published, error } = await searchParams;
  const profile = await getCurrentProfile();
  if (!profile?.is_author) redirect("/me");
  const supabase = await createClient();
  const { data: work } = await supabase.from("works").select("*").eq("id", Number(id)).maybeSingle();
  if (!work || (work.author_id !== profile.id && !profile.is_admin)) redirect("/studio");
  const story = work as Work;
  const info = formatInfo(story.format);
  const oneshot = isOneshot(story);
  const { data: nodes } = await supabase.from("work_nodes").select("*").eq("work_id", story.id).order("sort_order");
  const all = (nodes ?? []) as WorkNode[];
  const groups = groupByArc(all);
  const { blocks } = splitArcBlocks(all);
  const episodes = groups.flatMap((group) => group.episodes);
  const active = episodes.find((entry) => String(entry.node.id) === node) ?? episodes.at(-1);
  const { data: draft } = active && !info.visual
    ? await supabase.from("drafts").select("*").eq("node_id", active.node.id).eq("author_id", profile.id).maybeSingle()
    : { data: null };
  const cover = await signedMediaUrl(story.cover_path);
  const pageUrls = active && info.visual ? await signedMediaUrls(active.node.pages ?? []) : [];
  const publishedCount = episodes.filter((entry) => entry.node.status === "published").length;
  const arcIndexById = new Map(blocks.map((block, index) => [block.arc.id, index]));

  return (
    <div className={styles.desk} data-blank={!active} data-format={oneshot ? "oneshot" : "series"}>
      <header className={styles.head}>
        <div>
        <nav className={styles.nav} aria-label="Story">
          <Link href="/studio#work" className="text-link"><ArrowLeft size={16} aria-hidden="true" /> Studio</Link>
          <a className="text-link" href="#settings">{oneshot ? "Cover & details" : "Contents & details"}</a>
        </nav>
        <p className="eyebrow mt-3">{oneshot ? `One-shot · ${info.label}` : `${info.label} · ${SERIES_STATUS[story.series_status]}`} · {oneshot ? (story.status === "published" ? "Published" : "Draft") : `${publishedCount} of ${episodes.length} published`}</p>
        <h1>{story.title}</h1>
        {published === "1" && active?.node.status === "published" ? (
          <div className="publish-confirm mt-4" role="status">
            <p className="serif text-2xl">Published</p>
            <p className="mt-1 text-sm text-[var(--muted)]">This {oneshot ? "one-shot" : info.episode.toLowerCase()} is live.</p>
            <Link href={active ? `/stories/${story.slug}/${active.node.id}` : `/stories/${story.slug}`} className="text-link">View public page <ExternalLink size={16} aria-hidden="true" /></Link>
          </div>
        ) : story.status === "published" ? (
          <Link href={`/stories/${story.slug}`} className="text-link">View public page <ExternalLink size={16} aria-hidden="true" /></Link>
        ) : (
          <p className="text-sm text-[var(--muted)]">{oneshot ? "Publish this one-shot to make it public." : `Publish your first ${info.episode.toLowerCase()} to make this series public.`}</p>
        )}
        </div>
        <div className={styles.print}><StudioPrint station={oneshot ? "oneshot" : "series"} folded /></div>
      </header>

      <section className={styles.editor} aria-label="Editor">
        <h2 className="sr-only">Editor</h2>
        {active ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="eyebrow">{oneshot ? "One-shot" : `${info.episode} ${active.number}`} · {active.node.status === "published" ? "Published" : "Draft"}</p>
              <div className="flex flex-wrap gap-2">
                {active.node.status === "published" ? (
                  <>
                    <Link className="pill" href={`/stories/${story.slug}/${active.node.id}`}>Read it</Link>
                    <form action={unpublishNode}>
                      <input type="hidden" name="work_id" value={story.id} />
                      <input type="hidden" name="node_id" value={active.node.id} />
                      <button className="pill" type="submit">Unpublish</button>
                    </form>
                  </>
                ) : null}
                {oneshot ? null : (
                <ConfirmDelete
                  action={deleteNode}
                  fields={{ work_id: story.id, node_id: active.node.id }}
                  confirmText={`Delete ${info.episode.toLowerCase()} “${active.node.title}”? This removes that ${info.episode.toLowerCase()} only.`}
                  label={`Delete ${info.episode.toLowerCase()}`}
                  itemName={active.node.title}
                />
                )}
              </div>
            </div>

            <details className={styles.summary} key={active.node.id} open={info.visual}>
              <summary>{info.visual ? "Title and summary" : "Summary"}</summary>
              <form action={updateNodeDetails} className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
              <input type="hidden" name="work_id" value={story.id} />
              <input type="hidden" name="node_id" value={active.node.id} />
              {info.visual ? (
                <label className="grid gap-2 md:col-span-2">
                  <span className="text-sm">{info.episode} title</span>
                  <input className="input serif text-2xl" name="title" defaultValue={active.node.title} />
                </label>
              ) : null}
              <label className="grid gap-2">
                <span className="text-sm">Summary <span className="text-[var(--muted)]">(shown in the contents, optional)</span></span>
                <input className="input" name="summary" defaultValue={active.node.summary ?? ""} />
              </label>
              <button className="pill" type="submit">Save details</button>
              </form>
            </details>

            {info.visual ? (
              <>
                <PageUploader
                  key={active.node.id}
                  workId={story.id}
                  nodeId={active.node.id}
                  initialPages={(active.node.pages ?? []).map((path, index) => ({ path, url: pageUrls[index] }))}
                />
                {active.node.status !== "published" ? (
                  <VisualPublishForm
                    key={active.node.id}
                    workId={story.id}
                    nodeId={active.node.id}
                    visibility={story.visibility}
                    title={active.node.title}
                    summary={active.node.summary ?? ""}
                    disabled={!active.node.pages?.length}
                    label={oneshot ? "Publish one-shot" : `Publish ${info.episode.toLowerCase()} ${active.number}`}
                  />
                ) : published === "1" ? null : (
                  <p className="text-sm text-[var(--muted)]">This {oneshot ? "one-shot" : info.episode.toLowerCase()} is published.</p>
                )}
              </>
            ) : (
              <RichEditor
                key={active.node.id}
                workId={story.id}
                nodeId={active.node.id}
                visibility={story.visibility}
                initialTitle={draft?.title || active.node.title}
                initialBody={(draft?.body as Record<string, unknown>) || active.node.body}
                justPublished={published === "1"}
                publicHref={`/stories/${story.slug}/${active.node.id}`}
              />
            )}
          </>
        ) : (
          <div className="card grid gap-3 p-6 md:p-10">
            <p className="eyebrow">{info.label}</p>
            <h3 className="serif text-3xl">{oneshot ? "This one-shot is missing its page" : `Add your first ${info.episode.toLowerCase()}`}</h3>
            <p className="text-[var(--muted)]">
              {info.visual
                ? "Each entry holds its pages. Upload them in order and readers scroll straight through."
                : "Each entry opens a writing editor that saves as you type."}
            </p>
          </div>
        )}
      </section>
      <aside id="settings" className={styles.settings} aria-label="Story settings" tabIndex={-1}>
        {oneshot ? null : (
        <section className="card grid gap-4 p-4" aria-labelledby="arcs-heading">
          <div>
            <h2 id="arcs-heading" className="serif text-2xl">Arcs</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Arcs are headings. {info.episode}s under a heading belong to that arc. A series can have zero arcs, one arc, or as many as you need.</p>
          </div>
          {error === "arc-title" ? (
            <p className="text-sm text-[var(--gold)]" role="alert">An arc needs a name. The previous name stays if you leave the field blank.</p>
          ) : null}
          <form action={addNode} className="grid gap-3">
            <input type="hidden" name="work_id" value={story.id} />
            <input type="hidden" name="kind" value="arc" />
            <label className="grid gap-2">
              <span className="text-sm">New arc name</span>
              <input className="input" name="title" placeholder="Volume 2: The Long Night" required />
            </label>
            <button className="btn" type="submit">Add arc at the end</button>
          </form>
          {episodes.length ? (
            <form action={addNode} className="grid gap-3 border-t border-[var(--line)] pt-4">
              <input type="hidden" name="work_id" value={story.id} />
              <input type="hidden" name="kind" value="arc" />
              <label className="grid gap-2">
                <span className="text-sm">Insert arc above a {info.episode.toLowerCase()}</span>
                <select className="input" name="before_id" required defaultValue="">
                  <option value="" disabled>Choose a {info.episode.toLowerCase()}</option>
                  {episodes.map((entry) => (
                    <option key={entry.node.id} value={entry.node.id}>{info.episode} {entry.number}: {entry.node.title}</option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2">
                <span className="text-sm">Arc name</span>
                <input className="input" name="title" placeholder="The First Five" required />
              </label>
              <button className="btn-ghost btn" type="submit">Insert arc above that {info.episode.toLowerCase()}</button>
              <p className="text-xs text-[var(--muted)]">Use this to wrap existing {info.episode.toLowerCase()}s, such as 1–5, into one arc.</p>
            </form>
          ) : null}
        </section>
        )}

        {oneshot ? null : (
        <section aria-labelledby="contents-heading">
          <h2 id="contents-heading" className="eyebrow mb-3">Contents · in reading order</h2>
          {all.length ? (
            <ol className="studio-contents">
              {groups.map((group) => {
                const arcIndex = group.arc ? (arcIndexById.get(group.arc.id) ?? -1) : -1;
                return (
                <li key={group.arc?.id ?? "start"}>
                  {group.arc ? (
                    <div className="studio-arc">
                      <div className="min-w-0">
                        <span className="eyebrow" aria-hidden="true">Arc</span>
                        <span className="serif block text-lg">{group.arc.title}</span>
                      </div>
                      <form action={renameArc} className="studio-arc-rename">
                        <input type="hidden" name="work_id" value={story.id} />
                        <input type="hidden" name="node_id" value={group.arc.id} />
                        <label className="grid min-w-0 flex-1 gap-1">
                          <span className="sr-only">Rename arc {group.arc.title}</span>
                          <input className="input" name="title" defaultValue={group.arc.title} required />
                        </label>
                        <button className="pill" type="submit">Rename arc</button>
                      </form>
                      <div className="studio-arc-actions">
                        <MoveButtons
                          workId={story.id}
                          node={group.arc}
                          first={arcIndex <= 0}
                          last={arcIndex === blocks.length - 1}
                          action={moveArc}
                          upLabel={`Move arc ${group.arc.title} earlier with its ${info.episode.toLowerCase()}s`}
                          downLabel={`Move arc ${group.arc.title} later with its ${info.episode.toLowerCase()}s`}
                        />
                        <ConfirmDelete
                          action={deleteArc}
                          fields={{ work_id: story.id, node_id: group.arc.id }}
                          confirmText={`Remove the arc “${group.arc.title}”? This deletes the heading only. Chapters and episodes in this arc stay in the series.`}
                          label="Delete arc"
                          itemName={group.arc.title}
                        />
                      </div>
                      <form action={addNode} className="grid gap-2">
                        <input type="hidden" name="work_id" value={story.id} />
                        <input type="hidden" name="kind" value={info.episode.toLowerCase()} />
                        <input type="hidden" name="arc_id" value={group.arc.id} />
                        <label className="grid gap-1">
                          <span className="text-sm">Add {info.episode.toLowerCase()} under this arc</span>
                          <input className="input" name="title" placeholder={`${info.episode} ${episodes.length + 1}`} />
                        </label>
                        <button className="pill" type="submit">Add under {group.arc.title}</button>
                      </form>
                    </div>
                  ) : (
                    <p className="px-1 pb-2 text-xs text-[var(--muted)]">These {info.episode.toLowerCase()}s sit before the first arc.</p>
                  )}
                  <ol>
                    {group.episodes.map((entry) => (
                      <li key={entry.node.id} className="studio-episode" aria-current={active?.node.id === entry.node.id ? "page" : undefined}>
                        <Link href={`/studio/stories/${story.id}?node=${entry.node.id}`} className="min-w-0 flex-1 py-2">
                          <span className="block text-xs text-[var(--gold)]">
                            {info.episode} {entry.number} · {entry.node.status === "published" ? "Published" : "Draft"}
                          </span>
                          <span className="block">{entry.node.title}</span>
                        </Link>
                        <MoveButtons
                          workId={story.id}
                          node={entry.node}
                          first={all[0]?.id === entry.node.id}
                          last={all.at(-1)?.id === entry.node.id}
                          action={moveNode}
                          upLabel={`Move ${entry.node.title} earlier`}
                          downLabel={`Move ${entry.node.title} later`}
                        />
                      </li>
                    ))}
                  </ol>
                </li>
                );
              })}
            </ol>
          ) : (
            <p className="text-sm text-[var(--muted)]">Nothing here yet. Add your first {info.episode.toLowerCase()} below.</p>
          )}
        </section>
        )}

        {oneshot ? null : (
        <form action={addNode} className="card grid gap-3 p-4">
          <h2 className="serif text-xl">Add {info.episode.toLowerCase()}</h2>
          <input type="hidden" name="work_id" value={story.id} />
          <input type="hidden" name="kind" value={info.episode.toLowerCase()} />
          <label className="grid gap-2">
            <span className="text-sm">Title</span>
            <input className="input" name="title" placeholder={`${info.episode} ${episodes.length + 1}`} />
          </label>
          <button className="btn" type="submit">Add {info.episode.toLowerCase()} {episodes.length + 1}</button>
          <p className="text-xs text-[var(--muted)]">New entries go to the end, under the latest arc. Use Add under this arc to place one inside a chosen heading.</p>
        </form>
        )}
        <CoverUploader workId={story.id} title={story.title} initialUrl={cover} />

        <details className="card px-4">
          <summary className="min-h-11 py-3">{oneshot ? "One-shot details" : "Series details"}</summary>
          <form action={updateWorkSettings} className="grid grid-cols-1 gap-4 border-t border-[var(--line)] py-4">
            <input type="hidden" name="work_id" value={story.id} />
            <label className="grid gap-2">
              <span className="text-sm">Title</span>
              <input className="input" name="title" defaultValue={story.title} />
            </label>
            <label className="grid gap-2">
              <span className="text-sm">Synopsis</span>
              <textarea className="input min-h-24" name="synopsis" defaultValue={story.synopsis ?? ""} />
            </label>
            <label className="grid gap-2">
              <span className="text-sm">Format</span>
              <select className="input" name="format" defaultValue={story.format}>
                {FORMAT_KEYS.map((key) => <option key={key} value={key}>{STORY_FORMATS[key].label}</option>)}
              </select>
            </label>
            <label className="grid gap-2">
              <span className="text-sm">Genres <span className="text-[var(--muted)]">(comma separated)</span></span>
              <input className="input" name="genres" defaultValue={story.genres.join(", ")} placeholder="Fantasy, Comedy" />
            </label>
            {oneshot ? <input type="hidden" name="series_status" value="completed" /> : (
            <label className="grid gap-2">
              <span className="text-sm">Series status</span>
              <select className="input" name="series_status" defaultValue={story.series_status}>
                {Object.entries(SERIES_STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            )}
            <label className="grid gap-2">
              <span className="text-sm">Page order</span>
              <select className="input" name="reading_direction" defaultValue={story.reading_direction}>
                <option value="ltr">Left to right</option>
                <option value="rtl">Right to left (manga)</option>
              </select>
            </label>
            <label className="grid gap-2">
              <span className="text-sm">Visibility</span>
              <select className="input" name="visibility" defaultValue={story.visibility}>
                <option value="public">Public</option>
                <option value="unlisted">Unlisted (link only)</option>
                <option value="password">Password locked</option>
              </select>
            </label>
            <label className="grid gap-2">
              <span className="text-sm">New password if locked</span>
              <input className="input" type="password" name="password" autoComplete="new-password" />
            </label>
            <button className="btn" type="submit">Save details</button>
          </form>
        </details>

        <div className="mt-4">
          <ConfirmDelete
            action={deleteWork}
            fields={{ work_id: story.id }}
            confirmText={`Delete “${story.title}”? This removes the whole ${oneshot ? "one-shot" : "story"} and cannot be undone.`}
            label={oneshot ? "Delete one-shot" : "Delete story"}
            itemName={story.title}
          />
        </div>
      </aside>

    </div>
  );
}
