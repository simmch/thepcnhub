export type Person = { name: string; id: string };

export type RecapLink = { date: string; href?: string };

export type RecapSlide = { chapter: string; hue?: number } & (
  | { kind: "cover"; eyebrow: string; title: string; body: string }
  | { kind: "stat"; eyebrow: string; value: string; label: string; body?: string }
  | { kind: "bars"; eyebrow: string; title: string; rows: { label: string; value: number; person?: string }[]; note?: string }
  | { kind: "month"; month: string; headline: string; body: string; messages: number; people: number; topics: string[] }
  | { kind: "quote"; eyebrow: string; quote: string; who: string; context: string; reactions?: string; at: RecapLink }
  | { kind: "debate"; eyebrow: string; title: string; sides: { who: string; position: string }[]; outcome: string; at: RecapLink }
  | { kind: "list"; eyebrow: string; title: string; items: { title: string; body: string; at?: RecapLink }[] }
  | { kind: "awards"; eyebrow: string; title: string; items: { award: string; who: string; why: string; at?: RecapLink }[] }
  | { kind: "topics"; eyebrow: string; title: string; items: { topic: string; energy: string; body: string }[] }
);

export type Recap = { year: number; people: Record<string, string>; slides: RecapSlide[] };

export const discordProfile = (id: string) => `https://discord.com/users/${id}`;
