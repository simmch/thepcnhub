import "server-only";
import nspell from "nspell";
import { editDistance, extractWords, looksLikeName, shouldSkipWord, type SpellingIssue } from "@/lib/spellcheck-words";

const EXTRA_WORDS = ["pcn", "pcnhub", "discord", "webtoon", "oneshot", "one-shot"];
const COMMON_TYPOS: Record<string, string[]> = {
  teh: ["the"],
  recieve: ["receive"],
  seperate: ["separate"],
  occured: ["occurred"],
  definately: ["definitely"],
  wierd: ["weird"],
  becuase: ["because"],
  freind: ["friend"],
  thier: ["their"],
  alot: ["a lot"],
};

let checkerPromise: Promise<ReturnType<typeof nspell>> | null = null;

async function getChecker() {
  if (!checkerPromise) {
    checkerPromise = (async () => {
      const loaded = await import("dictionary-en");
      const dictionary = await loaded.default;
      const spell = nspell(dictionary);
      for (const word of EXTRA_WORDS) spell.add(word);
      return spell;
    })();
  }
  return checkerPromise;
}

export async function findSpellingIssues(text: string): Promise<SpellingIssue[]> {
  const spell = await getChecker();
  const counts = new Map<string, { word: string; count: number }>();

  for (const word of extractWords(text)) {
    if (shouldSkipWord(word) || spell.correct(word) || spell.correct(word.toLowerCase())) continue;
    const key = word.toLowerCase();
    const current = counts.get(key);
    if (current) current.count += 1;
    else counts.set(key, { word, count: 1 });
  }

  return [...counts.values()].flatMap(({ word, count }) => {
    const suggestions = [...(COMMON_TYPOS[word.toLowerCase()] ?? []), ...spell.suggest(word)]
      .filter((value, index, list) => list.indexOf(value) === index)
      .slice(0, 5);
    if (looksLikeName(word) && !COMMON_TYPOS[word.toLowerCase()] && !suggestions.some((suggestion) => editDistance(word, suggestion) <= 1)) {
      return [];
    }
    return [{ word, count, suggestions }];
  });
}
