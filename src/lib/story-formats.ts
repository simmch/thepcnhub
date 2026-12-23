import type { StoryFormat, Work, WorkNode } from "@/lib/types";

type FormatInfo = {
  label: string;
  blurb: string;
  episode: string;
  visual: boolean;
};

export const STORY_FORMATS: Record<StoryFormat, FormatInfo> = {
  novel: { label: "Novel", blurb: "Long-form prose told in chapters.", episode: "Chapter", visual: false },
  light_novel: { label: "Light novel", blurb: "Serialized prose, often with volumes and illustrations.", episode: "Chapter", visual: false },
  short_story: { label: "Short story", blurb: "A short piece or an anthology of shorts.", episode: "Part", visual: false },
  comic: { label: "Comic", blurb: "Page-by-page artwork, read left to right.", episode: "Issue", visual: true },
  manga: { label: "Manga", blurb: "Page-by-page artwork, read right to left.", episode: "Chapter", visual: true },
  webtoon: { label: "Webtoon", blurb: "A tall vertical strip made for scrolling.", episode: "Episode", visual: true },
};

export const FORMAT_KEYS = Object.keys(STORY_FORMATS) as StoryFormat[];

export const SERIES_STATUS: Record<Work["series_status"], string> = {
  ongoing: "Ongoing",
  completed: "Completed",
  hiatus: "On hiatus",
};

export function isStoryFormat(value: string): value is StoryFormat {
  return value in STORY_FORMATS;
}

export function formatInfo(format: string | null | undefined) {
  return STORY_FORMATS[isStoryFormat(format ?? "") ? (format as StoryFormat) : "novel"];
}

export function isOneshot(work: { structure?: string | null } | null | undefined) {
  return work?.structure === "oneshot";
}

export function workKindLabel(work: { structure?: string | null; format?: string | null }) {
  return isOneshot(work) ? "One-shot" : formatInfo(work.format).label;
}

export type EpisodeEntry = { node: WorkNode; number: number };
export type ArcGroup = { arc: WorkNode | null; episodes: EpisodeEntry[] };
export type ArcBlock = { arc: WorkNode; chapters: WorkNode[] };

export function isArcNode(node: { kind?: string | null }) {
  return node.kind === "arc";
}

export function sortNodes<T extends { sort_order: number }>(nodes: T[]) {
  return [...nodes].sort((a, b) => a.sort_order - b.sort_order);
}

// Arcs are divider rows in the same sort_order list; an episode belongs to the nearest arc above it.
export function groupByArc(nodes: WorkNode[]): ArcGroup[] {
  const groups: ArcGroup[] = [{ arc: null, episodes: [] }];
  let number = 0;
  for (const node of sortNodes(nodes)) {
    if (isArcNode(node)) {
      groups.push({ arc: node, episodes: [] });
    } else {
      number += 1;
      groups[groups.length - 1].episodes.push({ node, number });
    }
  }
  return groups.filter((group, index) => index > 0 || group.episodes.length > 0);
}

// Named arc blocks keep prologue chapters outside the first arc.
export function splitArcBlocks(nodes: WorkNode[]): { prologue: WorkNode[]; blocks: ArcBlock[] } {
  const prologue: WorkNode[] = [];
  const blocks: ArcBlock[] = [];
  let current: ArcBlock | null = null;
  for (const node of sortNodes(nodes)) {
    if (isArcNode(node)) {
      current = { arc: node, chapters: [] };
      blocks.push(current);
    } else if (current) {
      current.chapters.push(node);
    } else {
      prologue.push(node);
    }
  }
  return { prologue, blocks };
}

export function flattenArcBlocks(prologue: WorkNode[], blocks: ArcBlock[]) {
  return [...prologue, ...blocks.flatMap((block) => [block.arc, ...block.chapters])];
}

export function moveArcBlock(nodes: WorkNode[], arcId: number, direction: -1 | 1) {
  const { prologue, blocks } = splitArcBlocks(nodes);
  const index = blocks.findIndex((block) => block.arc.id === arcId);
  const swap = index + direction;
  if (index < 0 || swap < 0 || swap >= blocks.length) return null;
  const next = [...blocks];
  [next[index], next[swap]] = [next[swap], next[index]];
  return flattenArcBlocks(prologue, next);
}

export function insertIndexForArcEnd(nodes: WorkNode[], arcId: number) {
  const ordered = sortNodes(nodes);
  const arcIndex = ordered.findIndex((node) => node.id === arcId && isArcNode(node));
  if (arcIndex < 0) return -1;
  let index = arcIndex + 1;
  while (index < ordered.length && !isArcNode(ordered[index])) index += 1;
  return index;
}

export function episodeList(nodes: WorkNode[]): EpisodeEntry[] {
  return groupByArc(nodes).flatMap((group) => group.episodes);
}

export function readingMinutes(html: string) {
  const words = html.replace(/<[^>]+>/g, " ").match(/\S+/g)?.length ?? 0;
  return Math.max(1, Math.round(words / 230));
}
