"use client";

import { ArrowDown, ArrowUp, ImagePlus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { setEpisodePages } from "@/app/actions";
import { byNaturalName, previewUrl, uploadToMedia } from "@/lib/upload-media";

type Page = { path: string; url: string | null };

export function PageUploader({
  workId,
  nodeId,
  initialPages,
}: {
  workId: number;
  nodeId: number;
  initialPages: Page[];
}) {
  const router = useRouter();
  const [pages, setPages] = useState(initialPages);
  const [status, setStatus] = useState(initialPages.length ? "Pages saved" : "No pages yet");
  const [busy, setBusy] = useState(false);

  async function save(next: Page[], message = "Pages saved") {
    setPages(next);
    setStatus("Saving…");
    try {
      await setEpisodePages({ workId, nodeId, pages: next.map((page) => page.path) });
      setStatus(message);
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Save failed");
    }
  }

  async function add(list: FileList | null) {
    if (!list?.length) return;
    const files = [...list].sort(byNaturalName);
    setBusy(true);
    const added: Page[] = [];
    try {
      for (const [index, file] of files.entries()) {
        setStatus(`Uploading ${index + 1} of ${files.length}…`);
        const path = await uploadToMedia(file, `works/${workId}/episodes/${nodeId}`);
        added.push({ path, url: await previewUrl(path) });
      }
      await save([...pages, ...added], `${added.length} page${added.length === 1 ? "" : "s"} added`);
    } catch (error) {
      if (added.length) await save([...pages, ...added]);
      setStatus(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  function move(index: number, by: number) {
    const next = [...pages];
    const target = index + by;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    void save(next, "Order saved");
  }

  return (
    <section className="card grid gap-4 p-4 md:p-6" aria-labelledby="pages-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 id="pages-heading" className="serif text-2xl">Pages</h3>
          <p className="text-sm text-[var(--muted)]">Select several images at once. They are ordered by file name (page-01, page-02…).</p>
        </div>
        <label className={`btn ${busy ? "pointer-events-none opacity-50" : ""}`}>
          <ImagePlus size={18} aria-hidden="true" /> Add pages
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={busy}
            onChange={(event) => {
              void add(event.target.files);
              event.target.value = "";
            }}
          />
        </label>
      </div>
      <p role="status" className="text-sm tabular-nums text-[var(--muted)]">{status} · {pages.length} page{pages.length === 1 ? "" : "s"}</p>
      {pages.length ? (
        <ol className="page-grid">
          {pages.map((page, index) => (
            <li key={page.path}>
              <div className="page-thumb">
                {page.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={page.url} alt={`Page ${index + 1}`} loading="lazy" />
                ) : null}
                <span>{index + 1}</span>
              </div>
              <div className="flex justify-center gap-1">
                <button type="button" className="icon-btn" aria-label={`Move page ${index + 1} earlier`} disabled={index === 0} onClick={() => move(index, -1)}>
                  <ArrowUp size={16} aria-hidden="true" />
                </button>
                <button type="button" className="icon-btn" aria-label={`Move page ${index + 1} later`} disabled={index === pages.length - 1} onClick={() => move(index, 1)}>
                  <ArrowDown size={16} aria-hidden="true" />
                </button>
                <button type="button" className="icon-btn" aria-label={`Remove page ${index + 1}`} onClick={() => void save(pages.filter((_, i) => i !== index), "Page removed")}>
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
