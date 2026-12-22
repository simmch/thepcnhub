"use client";

import { createClient } from "@/lib/supabase/client";

const MAX_BYTES = 15 * 1024 * 1024;

function isImage(file: File) {
  return file.type.startsWith("image/") || /\.(png|jpe?g|gif|webp|avif|heic|heif)$/i.test(file.name);
}

function sniffImageType(bytes: Uint8Array) {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 6 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return "image/gif";
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return "image/webp";
  if (bytes.length >= 12 && bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]).toLowerCase();
    if (brand.startsWith("hei") || brand === "mif1" || brand === "msf1") return "image/heic";
    if (brand === "avif" || brand === "avis") return "image/avif";
  }
  return null;
}

async function inspectImage(file: File) {
  const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const sniffed = sniffImageType(header);
  if (isImage(file) || sniffed) {
    return sniffed || contentTypeFor(file);
  }
  return null;
}

function contentTypeFor(file: File) {
  if (file.type) return file.type;
  const name = file.name.toLowerCase();
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".gif")) return "image/gif";
  if (name.endsWith(".webp")) return "image/webp";
  if (name.endsWith(".avif")) return "image/avif";
  if (name.endsWith(".heic")) return "image/heic";
  if (name.endsWith(".heif")) return "image/heif";
  return "image/jpeg";
}

async function asDisplayableImage(file: File, contentType: string) {
  const heic = contentType.includes("hei") || /\.hei[cf]$/i.test(file.name);
  if (!heic || typeof createImageBitmap !== "function") return { file, contentType };
  try {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) return { file, contentType };
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!blob) return { file, contentType };
    const name = (file.name || "image").replace(/\.hei[cf]$/i, "") + ".jpg";
    return { file: new File([blob], name, { type: "image/jpeg" }), contentType: "image/jpeg" };
  } catch {
    return { file, contentType };
  }
}

function uploadToken() {
  // crypto.randomUUID is missing on HTTP origins and some mobile browsers.
  const webCrypto = globalThis.crypto;
  if (webCrypto && typeof webCrypto.randomUUID === "function") {
    return webCrypto.randomUUID().slice(0, 8);
  }
  if (webCrypto && typeof webCrypto.getRandomValues === "function") {
    const bytes = new Uint8Array(4);
    webCrypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  return Math.random().toString(16).slice(2, 10).padEnd(8, "0");
}

export async function uploadToMedia(file: File, folder: string) {
  const detected = await inspectImage(file);
  if (!detected) throw new Error(`${file.name || "That file"} is not an image.`);
  if (file.size > MAX_BYTES) throw new Error(`${file.name || "That file"} is over 15 MB.`);
  const prepared = await asDisplayableImage(file, detected);
  if (prepared.file.size > MAX_BYTES) throw new Error(`${file.name || "That file"} is over 15 MB.`);
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Sign in again to upload.");
  const safe = (prepared.file.name || "image").toLowerCase().replace(/[^a-z0-9._-]/g, "-").slice(-60) || "image";
  const path = `${auth.user.id}/${folder}/${Date.now()}-${uploadToken()}-${safe}`;
  const { error } = await supabase.storage.from("media").upload(path, prepared.file, {
    upsert: false,
    contentType: prepared.contentType,
    cacheControl: "31536000",
  });
  if (error) throw new Error(error.message);
  return path;
}

export async function previewUrl(path: string) {
  const supabase = createClient();
  const { data } = await supabase.storage.from("media").createSignedUrl(path, 60 * 60);
  return data?.signedUrl ?? null;
}

export function byNaturalName(a: File, b: File) {
  return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" });
}
