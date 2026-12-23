import { StudioWorkspace } from "@/components/studio-workspace";
import { redirect } from "next/navigation";
import { signedMediaUrls } from "@/lib/media";
import { getCurrentProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Studio" };

export default async function StudioPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/studio");
  if (!profile.is_author) redirect("/me");
  const supabase = await createClient();
  const { data: works } = await supabase.from("works").select("id, title, format, structure, status").eq("author_id", profile.id).order("updated_at", { ascending: false });
  const { data: drafts } = await supabase.from("drafts").select("id, title, updated_at, work_id, node_id").eq("author_id", profile.id).order("updated_at", { ascending: false });
  const { data: artworks } = await supabase.from("artworks").select("id, title, status, visibility, image_path").eq("author_id", profile.id).order("created_at", { ascending: false });
  const gallery = artworks ?? [];
  const artUrls = await signedMediaUrls(gallery.map((art) => art.image_path));

  return (
    <StudioWorkspace
      stories={works ?? []}
      drafts={drafts ?? []}
      artworks={gallery.map(({ id, title, status, visibility }) => ({ id, title, status, visibility }))}
      artUrls={artUrls}
    />
  );
}
