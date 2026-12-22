"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { publishArtwork } from "@/app/actions";
import { uploadToMedia } from "@/lib/upload-media";

export function ArtUploader({ count }: { count: number }) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState("");

  function showPreview(file: File | undefined) {
    setPreview((current) => {
      if (current) URL.revokeObjectURL(current);
      return file ? URL.createObjectURL(file) : "";
    });
  }

  async function submit(formData: FormData) {
    const file = formData.get("image");
    if (!(file instanceof File) || file.size === 0) {
      setStatus("Choose an image.");
      return;
    }
    setBusy(true);
    setStatus("Uploading image…");
    let path = "";
    try {
      path = await uploadToMedia(file, "art");
      setStatus("Publishing…");
      const id = await publishArtwork({
        title: String(formData.get("title") ?? ""),
        caption: String(formData.get("caption") ?? ""),
        visibility: String(formData.get("visibility") ?? "public"),
        password: String(formData.get("password") ?? ""),
        path,
      });
      router.push(`/art/${id}`);
      router.refresh();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Upload failed.");
      setBusy(false);
    }
  }

  return (
    <form action={submit} id="upload" className="card grid grid-cols-1 gap-5 p-4 md:grid-cols-2 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 md:col-span-2">
        <h2 className="serif text-3xl">Upload art</h2>
        <p className="text-sm text-[var(--muted)]">Uploads · {count}</p>
      </div>
      <label className="grid min-w-0 gap-2">
        <span className="text-sm">Artwork title</span>
        <input className="input" name="title" required disabled={busy} />
      </label>
      <label className="grid min-w-0 gap-2">
        <span className="text-sm">Image</span>
        <input
          className="input"
          type="file"
          name="image"
          accept="image/*"
          required
          disabled={busy}
          onChange={(event) => showPreview(event.target.files?.[0])}
        />
        <span className="text-sm text-[var(--muted)]">PNG, JPG, GIF, WebP, or a phone photo. Up to 15 MB.</span>
      </label>
      {preview ? (
        <figure className="md:col-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Selected artwork" className="max-h-80 w-full object-contain" />
          <figcaption className="mt-2 text-sm text-[var(--muted)]">Preview only. Publish to add it to the gallery.</figcaption>
        </figure>
      ) : null}
      <label className="grid gap-2 md:col-span-2">
        <span className="text-sm">Caption <span className="text-[var(--muted)]">(optional)</span></span>
        <textarea className="input min-h-24" name="caption" disabled={busy} />
      </label>
      <label className="grid gap-2">
        <span className="text-sm">Visibility</span>
        <select className="input" name="visibility" defaultValue="public" disabled={busy}>
          <option value="public">Public</option>
          <option value="password">Password locked</option>
        </select>
      </label>
      <label className="grid gap-2">
        <span className="text-sm">Password if locked</span>
        <input className="input" type="password" name="password" autoComplete="new-password" disabled={busy} />
      </label>
      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <button className="btn" type="submit" disabled={busy}>{busy ? "Publishing…" : "Publish art"}</button>
        <p role="status" className="text-sm text-[var(--muted)]">{status}</p>
      </div>
    </form>
  );
}
