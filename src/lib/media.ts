import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";

export async function signedMediaUrl(path: string | null | undefined) {
  if (!path) return null;
  if (!hasAdminClient()) return null;
  const admin = createAdminClient();
  const { data } = await admin.storage.from("media").createSignedUrl(path, 60 * 60);
  return data?.signedUrl ?? null;
}

export async function signedMediaUrls(paths: string[]) {
  if (!paths.length || !hasAdminClient()) return paths.map(() => null);
  const admin = createAdminClient();
  const { data } = await admin.storage.from("media").createSignedUrls(paths, 60 * 60);
  const byPath = new Map((data ?? []).map((item) => [item.path, item.signedUrl]));
  return paths.map((path) => byPath.get(path) ?? null);
}
