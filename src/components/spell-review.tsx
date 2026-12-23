"use client";

import { useEffect, useRef, useState } from "react";
import { highlightSpelling, spellingKey, type SpellingIssue } from "@/lib/spellcheck-words";

type Props = {
  title: string;
  body: string;
  issues: SpellingIssue[];
  busy?: boolean;
  onReplace: (from: string, to: string) => void;
  onClose: () => void;
  onPublish: () => void;
};

export function SpellReview({ title, body, issues, busy, onReplace, onClose, onPublish }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [ignored, setIgnored] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const remaining = issues.filter((issue) => !ignored.includes(spellingKey(issue.word)));
  const current = remaining[Math.min(index, Math.max(remaining.length - 1, 0))];
  const flagged = new Set(remaining.map((issue) => spellingKey(issue.word)));
  const markedTitle = highlightSpelling(title, flagged);
  const markedBody = highlightSpelling(body, flagged);

  useEffect(() => {
    const modal = dialog.current;
    modal?.showModal();
    modal?.querySelector("h2")?.focus({ preventScroll: true });
    return () => modal?.close();
  }, []);

  function dismiss() {
    if (busy) return;
    dialog.current?.close();
    onClose();
  }

  function ignore(word: string) {
    setIgnored((currentIgnored) => [...currentIgnored, spellingKey(word)]);
    setIndex(0);
  }

  return (
    <dialog
      ref={dialog}
      className="spell-review-panel card"
      aria-labelledby="spell-review-title"
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
    >
        <p className="eyebrow">Before you publish</p>
        <h2 id="spell-review-title" tabIndex={-1} className="serif mt-2 text-3xl">Look over the wording</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {remaining.length
            ? `${remaining.length} possible spelling ${remaining.length === 1 ? "issue" : "issues"} found. Fix them, ignore them, or publish anyway.`
            : "No spelling issues left. Read it once more, then publish."}
        </p>

        <div className="spell-review-doc">
          <p className="serif text-2xl">{renderMarks(markedTitle || "Untitled")}</p>
          <div className="mt-4 whitespace-pre-wrap text-[var(--muted)]">{renderMarks(markedBody || "No body text yet.")}</div>
        </div>

        {current ? (
          <div className="spell-review-issue">
            <p className="text-sm text-[var(--muted)]">Issue {Math.min(index + 1, remaining.length)} of {remaining.length}</p>
            <p className="serif mt-1 text-2xl">{current.word}</p>
            <p className="text-sm text-[var(--muted)]">Appears {current.count} {current.count === 1 ? "time" : "times"}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {current.suggestions.length ? current.suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="pill"
                  onClick={() => {
                    onReplace(current.word, suggestion);
                    setIndex(0);
                  }}
                >
                  Use {suggestion}
                </button>
              )) : <p className="text-sm text-[var(--muted)]">No suggestion. Edit the word yourself or ignore it.</p>}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="pill" onClick={() => ignore(current.word)}>Ignore</button>
              <button
                type="button"
                className="pill"
                disabled={index >= remaining.length - 1}
                onClick={() => setIndex((value) => Math.min(value + 1, remaining.length - 1))}
              >
                Next issue
              </button>
            </div>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          <button type="button" className="pill" onClick={dismiss} disabled={busy}>Back to editing</button>
          <button type="button" className="btn" onClick={onPublish} disabled={busy}>
            {busy ? "Publishing…" : remaining.length ? "Publish anyway" : "Publish"}
          </button>
        </div>
        {busy ? <p role="status" className="mt-3 text-sm text-[var(--muted)]">Publishing… this can take a moment.</p> : null}
    </dialog>
  );
}

function renderMarks(text: string) {
  return text.split(/(\[\[[^\]]+\]\])/g).map((part, index) => {
    const marked = part.startsWith("[[") && part.endsWith("]]");
    return marked ? <mark key={index} className="spell-mark">{part.slice(2, -2)}</mark> : <span key={index}>{part}</span>;
  });
}
