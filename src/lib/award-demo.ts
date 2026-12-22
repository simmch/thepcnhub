import { comboLabel, type AwardCategory } from "@/lib/awards";

export type DemoAwardWinner = {
  category_id: number;
  winner_label: string;
  vote_count: number;
  notes: string | null;
};

const SAMPLE_NAMES = [
  "Nova Hale",
  "Rook Calder",
  "Mira Solenne",
  "Jett Marlow",
  "Pax Ellison",
  "Lumen Voss",
  "Kite Arden",
  "Vesper Quinn",
  "Ash Remy",
  "Quinn Hart",
  "Sol Avery",
  "Nico Vale",
];

const MOMENT_SAMPLES: Record<string, string> = {
  "quote-of-the-year": "\"We're not lost, the map is just emotionally unavailable.\"",
  "funniest-vc-moment": "The mute button failed during the boss fight pep talk.",
  "best-pcn-inside-joke": "The sacred rule that nobody queues without snacks.",
  "biggest-plot-twist": "The quiet lurker hosted the entire finale.",
  "gaming-moment-of-the-year": "The 1 HP clutch that saved the tournament run.",
  "dnd-moment-of-the-year": "The tavern argument that became campaign canon.",
  "most-unhinged-dnd-decision": "Negotiating with the dragon using a stolen pie.",
  "most-wholesome-pcn-moment": "The server staying up late to help a new member settle in.",
  "pcn-moment-of-the-year": "The night the whole server piled into one voice channel.",
  "session-of-the-year": "The session that ran long and still felt too short.",
  "pcn-game-of-the-year": "The game that owned every weekend lobby.",
  "rival-gamer-of-the-year": "The rivalry that made every rematch louder.",
  "best-new-event": "The new community night that filled the server.",
  "best-ad-lib": "The unscripted line that became the year's catchphrase.",
};

function pickName(index: number) {
  return SAMPLE_NAMES[index % SAMPLE_NAMES.length];
}

export function buildDemoWinners(categories: AwardCategory[]): DemoAwardWinner[] {
  return categories.map((category, index) => {
    if (category.kind === "moment") {
      return {
        category_id: category.id,
        winner_label: MOMENT_SAMPLES[category.slug] ?? `Sample winner for ${category.name}.`,
        vote_count: 9 + (index % 11),
        notes: "Demo result",
      };
    }

    if (category.kind === "duo") {
      return {
        category_id: category.id,
        winner_label: comboLabel([pickName(index), pickName(index + 3)]),
        vote_count: 8 + (index % 9),
        notes: "Demo result",
      };
    }

    if (category.kind === "group") {
      return {
        category_id: category.id,
        winner_label: comboLabel([pickName(index), pickName(index + 2), pickName(index + 5)]),
        vote_count: 7 + (index % 8),
        notes: "Demo result",
      };
    }

    return {
      category_id: category.id,
      winner_label: pickName(index * 2),
      vote_count: 10 + (index % 13),
      notes: "Demo result",
    };
  });
}

export const DEMO_WRAP_UP =
  "This is a preview of the 2026 PCN award show. After voting closes, the real winners and the year-end wrap-up will land here for the community.";
