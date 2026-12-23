export type SpellingIssue = {
  word: string;
  suggestions: string[];
  count: number;
};

const WORD = /[A-Za-z]+(?:'[A-Za-z]+)?/g;

export function extractWords(text: string) {
  return text.match(WORD) ?? [];
}

export function shouldSkipWord(word: string) {
  if (word.length < 2) return true;
  if (word === word.toUpperCase() && word.length <= 4) return true;
  return false;
}

export function highlightSpelling(text: string, words: Set<string>) {
  if (!text) return "";
  return text.replace(WORD, (word) => (words.has(word.toLowerCase()) ? `[[${word}]]` : word));
}

export function replaceWholeWord(text: string, from: string, to: string) {
  const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(`\\b${escaped}\\b`, "gi"), (match) => {
    if (match === match.toUpperCase()) return to.toUpperCase();
    if (match[0] === match[0]?.toUpperCase()) return to.charAt(0).toUpperCase() + to.slice(1);
    return to;
  });
}

export function replaceWholeWordInHtml(html: string, from: string, to: string) {
  return html.replace(/(<[^>]+>)|([^<]+)/g, (chunk, tag: string | undefined, text: string | undefined) => {
    if (tag) return tag;
    return replaceWholeWord(text ?? chunk, from, to);
  });
}

export function looksLikeName(word: string) {
  return /^[A-Z][a-z]+(?:'[A-Za-z]+)?$/.test(word);
}

export function editDistance(left: string, right: string) {
  const a = left.toLowerCase();
  const b = right.toLowerCase();
  const rows = Array.from({ length: a.length + 1 }, (_, i) => i);
  for (let j = 1; j <= b.length; j += 1) {
    let previous = rows[0];
    rows[0] = j;
    for (let i = 1; i <= a.length; i += 1) {
      const current = rows[i];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i] = Math.min(rows[i] + 1, rows[i - 1] + 1, previous + cost);
      previous = current;
    }
  }
  return rows[a.length];
}
