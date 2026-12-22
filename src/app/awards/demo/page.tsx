import { AwardShow } from "@/components/award-show";
import { buildDemoWinners, DEMO_WRAP_UP } from "@/lib/award-demo";
import { type AwardCategory } from "@/lib/awards";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Award show demo" };

export default async function AwardDemoPage() {
  const supabase = await createClient();
  const { data: season } = await supabase.from("award_seasons").select("id").eq("year", 2026).maybeSingle();
  const { data: categories } = season
    ? await supabase.from("award_categories").select("*").eq("season_id", season.id).order("sort_order")
    : { data: [] };

  const awardCategories = (categories ?? []) as AwardCategory[];

  return (
    <AwardShow
      categories={awardCategories}
      winners={buildDemoWinners(awardCategories)}
      wrapUp={DEMO_WRAP_UP}
      demo
    />
  );
}
