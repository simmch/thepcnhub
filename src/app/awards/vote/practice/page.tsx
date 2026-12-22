import { BallotStage } from "@/components/ballot-stage";
import type { AwardCategory, GuildMember } from "@/lib/awards";

export const metadata = { title: "Practice ballot" };

const sampleCategories: Pick<AwardCategory, "name" | "slug" | "group_name" | "kind" | "description">[] = [
  { name: "Community Pillar", slug: "community-pillar", group_name: "Community & Personality", kind: "person" },
  { name: "Duo of the Year", slug: "duo-of-the-year", group_name: "Community & Personality", kind: "duo" },
  { name: "Group of the Year", slug: "group-of-the-year", group_name: "Community & Personality", kind: "group" },
  { name: "Funniest Moment", slug: "funniest-moment", group_name: "Comedy & Chaos", kind: "moment",
    description: "The quote, bit or voice-chat disaster that had everyone crying laughing. Describe it so others recognize it." },
];

const categories = sampleCategories.map((category, index) => ({
  ...category, id: index + 1, season_id: 0, sort_order: index,
}));

const members: GuildMember[] = ["Aster Vale", "Echo Finch", "Juniper North", "Kit Moon", "Nova Hale", "Rue Sol", "Vale Park", "Mira Lake", "Indigo Moss"].map((name, index) => ({
  discord_id: `sample-${index}`,
  username: name.toLowerCase().replace(" ", "."),
  display_name: name,
  avatar_url: null,
}));

export default function PracticeBallotPage() {
  return (
    <div className="ceremony ballot-page mx-auto max-w-6xl">
      <BallotStage practice categories={categories} members={members} existing={[]} />
    </div>
  );
}
