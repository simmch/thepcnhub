"use client";

import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { checkSpelling, publishNode, updateNodeDetails } from "@/app/actions";
import { SpellReview } from "@/components/spell-review";
import { replaceWholeWord, spellingKey, type SpellingIssue } from "@/lib/spellcheck-words";

function PublishButton({ disabled, checking, reviewing, label, onReview }: { disabled?: boolean; checking?: boolean; reviewing: boolean; label: string; onReview: () => void }) {
  const { pending } = useFormStatus();
  return (
    <>
      <button className="btn" type="button" disabled={disabled || checking || pending} onClick={onReview}>
        {checking ? "Checking spelling…" : label}
      </button>
      <button hidden disabled={!reviewing || pending} type="submit">
        {pending ? "Publishing…" : "Publish now"}
      </button>
    </>
  );
}

export function VisualPublishForm({
  workId,
  nodeId,
  visibility,
  title,
  summary,
  disabled,
  label,
}: {
  workId: number;
  nodeId: number;
  visibility: string;
  title: string;
  summary: string;
  disabled?: boolean;
  label: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [reviewing, setReviewing] = useState(false);
  const [checking, setChecking] = useState(false);
  const [issues, setIssues] = useState<SpellingIssue[]>([]);
  const [draftTitle, setDraftTitle] = useState(title);
  const [draftSummary, setDraftSummary] = useState(summary);
  const [error, setError] = useState("");
  const [publishing, setPublishing] = useState(false);

  async function beginReview() {
    setError("");
    setChecking(true);
    // Save details can refresh this node in place. Always review its latest values.
    setDraftTitle(title);
    setDraftSummary(summary);
    try {
      const found = await checkSpelling(`${title}\n${summary}`);
      setIssues(found);
      setReviewing(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not check spelling.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <>
      <form
        ref={formRef}
        action={publishNode}
        className="flex flex-wrap items-center justify-end gap-3"
        onSubmit={(event) => {
          if (reviewing) return;
          event.preventDefault();
          void beginReview();
        }}
      >
        <input type="hidden" name="work_id" value={workId} />
        <input type="hidden" name="node_id" value={nodeId} />
        <input type="hidden" name="visibility" value={visibility} />
        {disabled ? <span className="text-sm text-[var(--muted)]">Add pages before publishing.</span> : null}
        {checking ? <span role="status" className="text-sm text-[var(--muted)]">Checking spelling…</span> : null}
        {error ? <span role="alert" className="text-sm text-[var(--muted)]">{error}</span> : null}
        <PublishButton disabled={disabled} checking={checking} reviewing={reviewing} label={label} onReview={() => void beginReview()} />
      </form>
      {reviewing ? (
        <SpellReview
          title={draftTitle}
          body={draftSummary}
          issues={issues}
          onReplace={(from, to) => {
            setDraftTitle((value) => replaceWholeWord(value, from, to));
            setDraftSummary((value) => replaceWholeWord(value, from, to));
            setIssues((current) => current.filter((issue) => spellingKey(issue.word) !== spellingKey(from)));
          }}
          onClose={() => {
            setReviewing(false);
            formRef.current?.querySelector("button")?.focus();
          }}
          busy={publishing}
          onPublish={() => {
            void (async () => {
              setPublishing(true);
              try {
                const details = new FormData();
                details.set("work_id", String(workId));
                details.set("node_id", String(nodeId));
                details.set("title", draftTitle);
                details.set("summary", draftSummary);
                await updateNodeDetails(details);
                formRef.current?.requestSubmit();
              } catch (caught) {
                setError(caught instanceof Error ? caught.message : "Could not publish.");
                setPublishing(false);
              }
            })();
          }}
        />
      ) : null}
    </>
  );
}
