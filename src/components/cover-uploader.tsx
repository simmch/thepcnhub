"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { setWorkCover } from "@/app/actions";
import { previewUrl, uploadToMedia } from "@/lib/upload-media";

export function CoverUploader({ workId, title, initialUrl }: { workId: number; title: string; initialUrl: string | null }) {
  const router = useRouter();
  const [url, setUrl] = useState(initialUrl);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function choose(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setStatus("Uploading cover…");
    try {
      const path = await uploadToMedia(file, `works/${workId}/cover`);
      await setWorkCover({ workId, path });
      setUrl(await previewUrl(path));
      setStatus("Cover saved");
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await setWorkCover({ workId, path: null });
      setUrl(null);
      setStatus("Cover removed");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-3">
      <div className="series-cover">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={`Cover for ${title}`} />
        ) : (
          <span className="series-cover-blank" aria-hidden="true">{title.slice(0, 1)}</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className={`pill ${busy ? "opacity-50" : ""}`}>
          <ImagePlus size={16} aria-hidden="true" />
          {url ? "Replace cover" : "Add cover art"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={busy}
            onChange={(event) => {
              void choose(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>
        {url ? (
          <button type="button" className="pill" onClick={remove} disabled={busy}>
            <Trash2 size={16} aria-hidden="true" /> Remove
          </button>
        ) : null}
      </div>
      <p role="status" className="text-sm text-[var(--muted)]">{status || "Portrait art works best, about 2:3."}</p>
    </div>
  );
}
