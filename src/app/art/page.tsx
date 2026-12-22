import { CollectionHeading, ArtGallery } from "@/components/archive";
import { DemoShelf } from "@/components/demo-shelf";
import { contributeAction } from "@/lib/contribute";
import { signedMediaUrl } from "@/lib/media";
import { getCurrentProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import type { Artwork } from "@/lib/types";

export const metadata = { title: "Art gallery" };

export default async function ArtPage() {
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  const contribute = contributeAction(profile, "art");
  const { data } = await supabase
    .from("artworks")
    .select("*, profiles(username, display_name, avatar_url)")
    .eq("status", "published")
    .in("visibility", ["public", "password"])
    .order("published_at", { ascending: false });
  const artworks = await Promise.all(((data ?? []) as Artwork[]).map(async (art) => ({
    ...art,
    url: art.visibility === "public" ? await signedMediaUrl(art.image_path) : null,
  })));

  return (
    <div className="grid grid-cols-1 gap-6 md:gap-12">
      <CollectionHeading
        type="art"
        empty={artworks.length === 0}
        contributeHref={contribute.href}
        contributeLabel={contribute.label}
      />
      {artworks.length > 0 && <ArtGallery pieces={artworks} />}
      <DemoShelf collection="art" />
    </div>
  );
}
