export type AwardKind = "person" | "duo" | "group" | "moment";

export type AwardSeason = {
  id: number;
  year: number;
  title: string;
  voting_starts_at: string | null;
  voting_ends_at: string | null;
  results_public: boolean;
  wrap_up: string | null;
};

export type AwardCategory = {
  id: number;
  season_id: number;
  slug: string;
  name: string;
  group_name: string;
  kind: AwardKind;
  sort_order: number;
  description?: string | null;
};

export type GuildMember = {
  discord_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
};

export type AwardVote = {
  id: number;
  ballot_id: number;
  category_id: number;
  nominee_key: string | null;
  nominee_label: string | null;
  moment_text: string | null;
  choice_group: string | null;
};

export type AwardWinner = {
  category_id: number;
  season_id: number;
  winner_label: string;
  winner_key: string | null;
  vote_count: number;
  notes: string | null;
};

export type BallotPayload = {
  picks: Record<string, string[]>;
  moments: Record<string, string[]>;
};

export type ExistingPick = {
  category_id: number;
  nominee_key?: string | null;
  nominee_label: string | null;
  moment_text: string | null;
};

export const AWARD_GROUPS = [
  "Community & Personality",
  "Comedy & Chaos",
  "Gaming",
  "D&D",
  "Notable Moments",
] as const;

export const AWARD_DESCRIPTIONS: Record<string, string> = {
  "best-boy": "The member who best embodied being a standout guy in PCN this year.",
  "best-girl": "The member who best embodied being a standout girl in PCN this year.",
  "best-dressed": "The member with the strongest style, fits, or drip.",
  "community-pillar": "The member who held PCN together and showed up for everyone.",
  "rookie-of-the-year": "The newest member who made the biggest impact on the community.",
  "lurker-of-the-year": "The quiet member whose presence still mattered.",
  "best-irl-meetup-participant": "The member who made in-person PCN hangouts better.",
  "best-conversationalist": "The member you most wanted in a conversation.",
  "best-debater": "The member who argued hardest and kept it interesting.",
  "best-idea-of-the-year": "The member who gave PCN the best idea it actually ran with.",
  "best-dj": "The member who owned the aux, playlists, or music moments.",
  "biggest-trendsetter": "The member who started the looks, jokes, or habits everyone copied.",
  "walking-encyclopedia": "The member who always had the answer, the lore, or the random fact.",
  "duo-of-the-year": "The pair whose chemistry defined the year. Pick two members.",
  "group-of-the-year": "The crew that made PCN better together. Pick two or more members.",
  "artist-of-the-year": "The member whose art stood out most this year.",
  "writer-of-the-year": "The member whose writing stood out most this year.",
  "mommy-of-the-year": "The member who brought the most caring, chaotic mom energy.",
  "daddy-of-the-year": "The member who brought the most caring, chaotic dad energy.",
  "funniest-of-the-year": "The member who made PCN laugh the most.",
  "best-laugh": "The member with the most contagious laugh.",
  "fire-starter": "The member who started the chaos and kept it going.",
  "biggest-main-eventer": "The member who turned ordinary moments into a show.",
  "most-disrespectful-affectionately": "The member whose roasts still felt like love.",
  "generational-glazer": "The member who hyped people up like it was a full-time job.",
  "public-enemy-1": "The member everyone loved to gang up on, in the best way.",
  "biggest-vc-instigator": "The member who stirred the pot as soon as they joined voice.",
  "best-gamer": "The strongest overall player in PCN this year.",
  "most-improved-gamer": "The member who leveled up the most as a player.",
  "best-teammate": "The member you most wanted on your team.",
  "clutch-player-of-the-year": "The member who showed up when the game was on the line.",
  "best-shot-caller": "The member whose calls won fights and matches.",
  "lab-monster-of-the-year": "The member who lived in practice, tech, and the lab.",
  "most-carried": "The member who got carried the hardest and still had a great time.",
  "biggest-rage-quitter": "The member most likely to rage, quit, or both.",
  "hard-mode-champion": "The member who took the hardest path and still won.",
  "quick-play-merchant-of-the-year": "The member who lived in quick play and still treated every match like a main event.",
  "most-improved-dnd-player": "The player who grew the most at the D&D table.",
  "best-dnd-character-voice": "The player whose character voices stole the session.",
  "best-dnd-roleplayer": "The player who stayed in character and made scenes better.",
  "dnd-character-of-the-year": "The member whose D&D character defined the year.",
  "honorary-npc-of-the-year": "The member who felt like an NPC in the best possible way.",
  "combat-mvp": "The player who carried combat when it counted.",
  "fake-dm-of-the-year": "The player who backseat-DMed the hardest.",
  "dms-worst-nightmare": "The player who caused the most beautiful table chaos.",
  "dnd-rookie-of-the-year": "The newest D&D player who made the biggest splash.",
  "most-memorable-death": "The player behind the most memorable character death.",
  "most-memorable-character-introduction": "The player behind the most memorable character introduction.",
  "quote-of-the-year": "The line everyone is still repeating.",
  "funniest-vc-moment": "The funniest thing that happened in voice chat.",
  "best-pcn-inside-joke": "The inside joke that defined the year.",
  "biggest-plot-twist": "The moment nobody saw coming.",
  "gaming-moment-of-the-year": "The gaming moment PCN will not forget.",
  "dnd-moment-of-the-year": "The D&D moment that defined the campaign year.",
  "most-unhinged-dnd-decision": "The wildest choice made at the table.",
  "most-wholesome-pcn-moment": "The kindest, warmest PCN moment of the year.",
  "pcn-moment-of-the-year": "The moment that felt the most like PCN.",
  "session-of-the-year": "The session everyone is still talking about.",
  "pcn-game-of-the-year": "The game PCN played that owned the year.",
  "rival-gamer-of-the-year": "The rivalry that made games better.",
  "best-new-event": "The new event that hit hardest.",
  "best-ad-lib": "The unscripted line or moment that landed perfectly.",
};

export function awardDescription(category: Pick<AwardCategory, "slug" | "description" | "name">) {
  return category.description?.trim() || AWARD_DESCRIPTIONS[category.slug] || `Vote for ${category.name}.`;
}

export function awardGroupsFor(categories: Pick<AwardCategory, "group_name">[]) {
  const groups: string[] = [];
  for (const group of AWARD_GROUPS) {
    if (categories.some((category) => category.group_name === group)) groups.push(group);
  }
  for (const category of categories) {
    if (!groups.includes(category.group_name)) groups.push(category.group_name);
  }
  return groups;
}

export function votingState(season: AwardSeason, now = new Date()) {
  const start = season.voting_starts_at ? new Date(season.voting_starts_at) : null;
  const end = season.voting_ends_at ? new Date(season.voting_ends_at) : null;
  if (!start || !end) return "unscheduled" as const;
  if (now < start) return "upcoming" as const;
  if (now > end) return "closed" as const;
  return "open" as const;
}

export function nomineeKey(label: string, discordId?: string | null) {
  if (discordId) return discordId;
  return `writein:${label.trim().toLowerCase().replace(/\s+/g, " ")}`;
}

export function comboKey(labels: string[]) {
  return labels
    .map((label) => label.trim().toLowerCase())
    .filter(Boolean)
    .sort()
    .join(" + ");
}

export function comboLabel(labels: string[]) {
  return labels.map((label) => label.trim()).filter(Boolean).join(" + ");
}

export function filledCategoryCount(
  categories: Pick<AwardCategory, "id" | "kind">[],
  votes: Array<{ category_id: number; nominee_label: string | null; moment_text: string | null }>,
) {
  return categories.filter((category) => {
    const rows = votes.filter((vote) => vote.category_id === category.id);
    if (category.kind === "moment") return rows.some((vote) => vote.moment_text?.trim());
    const names = rows.map((vote) => vote.nominee_label).filter(Boolean);
    if (category.kind === "group") return names.length >= 2 && names.length <= 8;
    return names.length === (category.kind === "person" ? 1 : 2);
  }).length;
}
