"use client";

import { ArrowLeft, ArrowRight, Check, ChevronDown, Info, ListChecks, PencilLine, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { saveAwardBallot, submitAwardBallot } from "@/app/actions";
import { awardDescription, awardGroupsFor, type AwardCategory, type ExistingPick, type GuildMember, type BallotPayload } from "@/lib/awards";
import { MemberPicker, MomentPicker } from "./ballot-fields";
import { BallotLocked } from "./ballot-locked";
import { BallotSeal, SLOTS, type BallotPulse } from "./ballot-seal";
import styles from "./ballot.module.css";

export type { ExistingPick };

type Entries = Record<number, string[]>;
const practiceKey = "pcn-practice-ballot-2026";

type PracticeStore = {
  entries: Entries;
  lastCategoryId: number | null;
  submittedAt: string | null;
};

function isEntries(value: unknown): value is Entries {
  return !!value && typeof value === "object" && Object.values(value).every((items) =>
    Array.isArray(items) && items.every((item) => typeof item === "string"));
}

function readPractice(): PracticeStore | null {
  try {
    const raw = localStorage.getItem(practiceKey) ?? sessionStorage.getItem(practiceKey);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (data && isEntries(data.entries)) {
      return {
        entries: data.entries,
        lastCategoryId: typeof data.lastCategoryId === "number" ? data.lastCategoryId : null,
        submittedAt: typeof data.submittedAt === "string" ? data.submittedAt : null,
      };
    }
    if (isEntries(data)) return { entries: data, lastCategoryId: null, submittedAt: null };
  } catch {
    // Practice still works in memory when tab storage is unavailable.
  }
  return null;
}

function writePractice(store: PracticeStore) {
  localStorage.setItem(practiceKey, JSON.stringify(store));
  sessionStorage.removeItem(practiceKey);
}

function resumeIndex(ordered: AwardCategory[], lastCategoryId?: number | null) {
  if (lastCategoryId == null) return 0;
  const index = ordered.findIndex((item) => item.id === lastCategoryId);
  return index >= 0 ? index : 0;
}

function clock(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function initialEntries(existing: ExistingPick[], members: GuildMember[]) {
  const entries: Entries = {};
  for (const row of existing) {
    let value = row.moment_text || row.nominee_key;
    if (!value && row.nominee_label) {
      const matches = members.filter((person) => person.display_name === row.nominee_label);
      value = matches.length === 1 ? matches[0].discord_id : row.nominee_label;
    }
    if (value) (entries[row.category_id] ??= []).push(value);
  }
  return entries;
}

function capacityOf(category: AwardCategory) {
  return category.kind === "person" ? 1 : category.kind === "duo" ? 2 : SLOTS;
}

export function AwardBallot({
  categories, members, existing, practice = false, rosterLimited, caption,
  lastCategoryId = null, draftSavedAt = null, submittedAt = null,
}: {
  categories: AwardCategory[];
  members: GuildMember[];
  existing: ExistingPick[];
  practice?: boolean;
  rosterLimited?: boolean;
  caption?: ReactNode;
  lastCategoryId?: number | null;
  draftSavedAt?: string | null;
  submittedAt?: string | null;
}) {
  const router = useRouter();
  const groups = useMemo(() => awardGroupsFor(categories).map((name) => ({
    name, items: categories.filter((category) => category.group_name === name),
  })), [categories]);
  const ordered = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const roster = useMemo(() => new Map(members.map((person) => [person.discord_id, person])), [members]);
  const [entries, setEntries] = useState<Entries>(() => initialEntries(existing, members));
  const [position, setPosition] = useState(() => resumeIndex(ordered, lastCategoryId));
  const [review, setReview] = useState(false);
  const [unfilledOnly, setUnfilledOnly] = useState(false);
  const resumeName = !practice && lastCategoryId != null
    ? ordered.find((item) => item.id === lastCategoryId)?.name
    : undefined;
  const [feedback, setFeedback] = useState(() => (
    resumeName ? `Welcome back, picking up at ${resumeName}` : ""
  ));
  const [dirty, setDirty] = useState(false);
  const [showPicks, setShowPicks] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(draftSavedAt);
  const [lockedAt, setLockedAt] = useState<string | null>(submittedAt);
  const [pulse, setPulse] = useState<BallotPulse>({ select: 0, remove: 0, save: 0 });
  const [pending, startTransition] = useTransition();
  const [autosaving, setAutosaving] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLElement>(null);
  const welcomed = useRef(false);
  const entriesRef = useRef(entries);
  const positionRef = useRef(position);
  const saveChain = useRef(Promise.resolve());
  const savedSig = useRef<string | null>(null);
  const submitting = useRef(false);
  entriesRef.current = entries;
  positionRef.current = position;

  const bump = (kind: keyof BallotPulse) => setPulse((current) => ({ ...current, [kind]: current[kind] + 1 }));

  useEffect(() => {
    if (!practice) return;
    const raf = requestAnimationFrame(() => {
      const stored = readPractice();
      if (!stored) return;
      setEntries(stored.entries);
      setPosition(resumeIndex(ordered, stored.lastCategoryId));
      setSavedAt(stored.submittedAt ? stored.submittedAt : stored.lastCategoryId != null ? new Date().toISOString() : null);
      setLockedAt(stored.submittedAt);
      if (stored.lastCategoryId != null && !welcomed.current) {
        const item = ordered.find((category) => category.id === stored.lastCategoryId);
        if (item) {
          welcomed.current = true;
          setFeedback(`Welcome back, picking up at ${item.name}`);
        }
      }
    });
    return () => cancelAnimationFrame(raf);
    // Resume a practice ballot from this browser once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practice]);

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (!feedback || pending) return;
    const timer = window.setTimeout(() => setFeedback(""), 4200);
    return () => window.clearTimeout(timer);
  }, [feedback, pending]);

  const index = Math.min(position, Math.max(0, ordered.length - 1));
  const category = ordered[index];
  const groupName = category?.group_name;
  const autosaveTimer = useRef(0);

  function signatureOf(source: Entries, categoryId: number | null) {
    return JSON.stringify({ source, categoryId });
  }

  function lenientPayload(source: Entries): BallotPayload {
    const next: BallotPayload = { picks: {}, moments: {} };
    for (const item of ordered) {
      const list = source[item.id] ?? [];
      if (item.kind === "moment") {
        next.moments[String(item.id)] = list.map((text) => text.trim()).filter(Boolean);
      } else {
        next.picks[String(item.id)] = list.filter((id) => roster.has(id));
      }
    }
    return next;
  }

  function currentCategoryId() {
    return ordered[Math.min(positionRef.current, Math.max(0, ordered.length - 1))]?.id ?? null;
  }

  async function persist(source: Entries, categoryId: number | null, announce: boolean) {
    if (submitting.current) return;
    const sig = signatureOf(source, categoryId);
    if (!announce && (savedSig.current === null || sig === savedSig.current)) return;
    const at = new Date().toISOString();
    if (practice) {
      if (submitting.current) return;
      try {
        writePractice({ entries: source, lastCategoryId: categoryId, submittedAt: null });
      } catch {
        if (announce) setFeedback("Storage is unavailable. Practice picks stay on this page only.");
        return;
      }
      savedSig.current = sig;
      setSavedAt(at);
      if (signatureOf(entriesRef.current, currentCategoryId()) === sig) setDirty(false);
      if (announce) {
        bump("save");
        setFeedback(`Saved ${clock(at)}. Submit when you're done.`);
      }
      return;
    }
    setAutosaving(true);
    try {
      if (submitting.current) return;
      await saveAwardBallot(lenientPayload(source), { lastCategoryId: categoryId });
      if (submitting.current) return;
      savedSig.current = sig;
      setSavedAt(at);
      if (signatureOf(entriesRef.current, currentCategoryId()) === sig) setDirty(false);
      if (announce) {
        bump("save");
        setFeedback(`Saved ${clock(at)}. Submit when you're done.`);
      }
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Could not save ballot. Your latest picks stay on this page.");
    } finally {
      setAutosaving(false);
    }
  }

  function enqueue(source: Entries, categoryId: number | null, announce: boolean) {
    saveChain.current = saveChain.current
      .then(() => persist(source, categoryId, announce))
      .catch(() => undefined);
  }

  useEffect(() => {
    if (lockedAt) return;
    const categoryId = ordered[index]?.id ?? null;
    const sig = signatureOf(entries, categoryId);
    if (savedSig.current === null) {
      savedSig.current = sig;
      return;
    }
    if (sig === savedSig.current) return;
    autosaveTimer.current = window.setTimeout(() => enqueue(entries, categoryId, false), 700);
    return () => window.clearTimeout(autosaveTimer.current);
    // enqueue closes over the latest roster and season for this render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries, position, lockedAt, index]);

  useEffect(() => {
    return () => {
      window.clearTimeout(autosaveTimer.current);
      if (submitting.current || savedSig.current === null) return;
      enqueue(entriesRef.current, currentCategoryId(), false);
    };
    // Flush the latest picks if they leave the ballot before the debounce.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (lockedAt) return;
    function flushNow() {
      window.clearTimeout(autosaveTimer.current);
      enqueue(entriesRef.current, currentCategoryId(), false);
    }
    function onHide() {
      if (document.visibilityState === "hidden") flushNow();
    }
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flushNow);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flushNow);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lockedAt]);

  useEffect(() => {
    const current = chips.current?.querySelector<HTMLElement>("[aria-current]");
    if (current) current.scrollIntoView({ block: "nearest", inline: "nearest" });
    else chips.current?.scrollTo({ left: 0 });
  }, [groupName, review]);

  if (!category) return <p className="text-muted">The ballot has no categories yet.</p>;
  const values = entries[category.id] ?? [];

  function label(id: string) {
    const member = roster.get(id);
    if (!member) return `${existing.find((v) => v.nominee_key === id)?.nominee_label ?? id} (unavailable)`;
    return member.username && member.username !== member.display_name
      ? `${member.display_name} (@${member.username})` : member.display_name;
  }

  function complete(item: AwardCategory) {
    const picks = entries[item.id] ?? [];
    if (item.kind === "moment") return picks.some((value) => value.trim());
    if (picks.some((id) => !roster.has(id))) return false;
    if (item.kind === "group") return picks.length >= 2 && picks.length <= 8;
    return picks.length === (item.kind === "person" ? 1 : 2);
  }

  const filled = ordered.filter(complete).length;
  const written = values.filter((value) => value.trim());
  const picked = category.kind === "moment" ? written.length : values.length;
  const capacity = capacityOf(category);
  const lit = Math.min(SLOTS, review ? filled : picked);
  const slots = review ? Math.min(SLOTS, ordered.length) : capacity;

  function update(next: string[]) {
    const previous = entries[category.id] ?? [];
    setFeedback("");
    setDirty(true);
    setEntries((old) => ({ ...old, [category.id]: next }));
    if (category.kind === "moment") {
      const before = previous.filter((value) => value.trim()).length;
      const after = next.filter((value) => value.trim()).length;
      if (after > before) bump("select");
      else if (after < before) bump("remove");
      return;
    }
    if (next.length > previous.length || next.some((id) => !previous.includes(id))) bump("select");
    else if (next.length < previous.length) bump("remove");
  }

  function navigate(next: number, toReview = false) {
    setPosition(next);
    setReview(toReview);
    setShowPicks(false);
    setConfirming(false);
    setUnfilledOnly(false);
    requestAnimationFrame(() => {
      const list = frame.current?.querySelector<HTMLElement>("[data-scroller]");
      if (list) list.scrollTop = 0;
      title.current?.focus({ preventScroll: true });
      const top = title.current?.getBoundingClientRect().top ?? 0;
      const header = document.querySelector("body > div header, header")?.getBoundingClientRect().bottom ?? 0;
      if (top < header) title.current?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }

  function payload(): BallotPayload | null {
    const next: BallotPayload = { picks: {}, moments: {} };
    for (const item of ordered) {
      const list = entries[item.id] ?? [];
      if (item.kind === "moment") {
        next.moments[String(item.id)] = list.map((text) => text.trim()).filter(Boolean);
      } else {
        if (list.length && !complete(item)) {
          setConfirming(false);
          navigate(ordered.indexOf(item));
          setFeedback(list.some((id) => !roster.has(id))
            ? "Remove unavailable members before saving."
            : "Choose another member or clear this pick to skip.");
          return null;
        }
        next.picks[String(item.id)] = list;
      }
    }
    return next;
  }

  function submit() {
    const next = payload();
    if (!next) return;
    submitting.current = true;
    window.clearTimeout(autosaveTimer.current);
    const at = new Date().toISOString();
    if (practice) {
      void saveChain.current.then(() => {
        try {
          writePractice({ entries, lastCategoryId: category.id, submittedAt: at });
          savedSig.current = signatureOf(entries, category.id);
          setSavedAt(at);
          setDirty(false);
          bump("save");
          setLockedAt(at);
          setConfirming(false);
        } catch {
          submitting.current = false;
          setFeedback("Storage is unavailable. Practice picks stay on this page only.");
        }
      });
      return;
    }
    startTransition(async () => {
      try {
        await saveChain.current;
        await submitAwardBallot(next, { lastCategoryId: category.id });
        setSavedAt(at);
        setDirty(false);
        bump("save");
        setLockedAt(at);
        setConfirming(false);
        router.refresh();
      } catch (error) {
        submitting.current = false;
        setFeedback(error instanceof Error ? error.message : "Could not submit ballot. Please try again.");
      }
    });
  }

  const countLabel = category.kind === "moment"
    ? `${picked} written`
    : category.kind === "group" ? `${picked} of 2–8 picked` : `${picked} of ${capacity} picked`;
  const rule = category.kind === "person" ? "Choose one member." : category.kind === "duo"
    ? "Choose two members." : category.kind === "group" ? "Choose two to eight members." : "Write in nominations, up to 25.";
  const names = category.kind === "moment" ? written : values.map(label);
  const help = category.kind === "person" ? "Tap one name to pick it." : category.kind === "duo"
    ? "Tap two names to pick a duo." : category.kind === "group" ? "Tap two to eight names for the group."
    : "Type a nomination above, then Add another.";

  function removePick(value: string) {
    if (category.kind === "moment") {
      const at = values.indexOf(value);
      update(at === values.length - 1 ? [...values.slice(0, -1), ""] : values.filter((_, i) => i !== at));
    } else update(values.filter((v) => v !== value));
  }
  const skipped = ordered.length - filled;
  const existingFromEntries: ExistingPick[] = ordered.flatMap((item): ExistingPick[] => {
    const list = (entries[item.id] ?? []).filter((value) => value.trim());
    if (item.kind === "moment") {
      return list.map((text) => ({ category_id: item.id, nominee_label: null, moment_text: text }));
    }
    return list.map((id) => ({
      category_id: item.id,
      nominee_key: id,
      nominee_label: label(id),
      moment_text: null,
    }));
  });
  const status = pending ? (confirming ? "Submitting…" : "Saving…") : autosaving ? "Saving…" : feedback;
  const last = index + 1 === ordered.length;
  const savedNote = autosaving
    ? "Saving…"
    : savedAt
      ? `Saved ${clock(savedAt)}. Submit when you're done.`
      : "Picks save automatically. Submit when you're done.";

  if (lockedAt) {
    return (
      <BallotLocked
        practice={practice}
        categories={categories}
        members={members}
        existing={existingFromEntries.length ? existingFromEntries : existing}
        submittedAt={lockedAt}
        onReset={practice ? () => {
          try {
            localStorage.removeItem(practiceKey);
            sessionStorage.removeItem(practiceKey);
          } catch { /* ignore */ }
          savedSig.current = null;
          submitting.current = false;
          setEntries({});
          setPosition(0);
          setReview(false);
          setLockedAt(null);
          setSavedAt(null);
          setDirty(false);
          setFeedback("");
        } : undefined}
      />
    );
  }

  const guide = (
    <details className={styles.info}>
      <summary aria-label="About this category and how to vote"><Info size={18} aria-hidden="true" /></summary>
      <div>
        {!review && <p><strong>{category.name}.</strong> {awardDescription(category)}</p>}
        <p>{review ? "Check every category, then submit. A partial ballot is fine: skipped categories simply get no vote." : rule}{" "}
          {review ? "Tap a category to jump back and change it. Submitting locks your ballot." : category.kind === "moment"
            ? "Type one nomination, then use Add another for the next. Remove any you change your mind about."
            : "A tap picks a name right away; tap it again to remove it. Search finds display names and @usernames."}</p>
        {review && <p>Person awards take one member, duo awards two, group awards two to eight. Notable moments take written nominations.</p>}
        {practice ? <p>Practice uses sample nominees. Practice votes don’t count. They stay in this browser and come back if the page closes. Submit to lock this practice ballot.</p> : (
          <p>Picks save automatically. Only a submitted ballot counts. Submitting locks it. Nominees must have posted in a server or voice-channel chat in the last 12 months.</p>
        )}
        {!practice && rosterLimited && <p>The Discord roster is unavailable. Only eligible Hub members are listed.</p>}
      </div>
    </details>
  );

  return (
    <div className={styles.frame} ref={frame} data-review={review || undefined}>
      <div className={styles.bar}>
        <p className={styles.progress}>
          <b>{filled}/{ordered.length}</b> filled
          <span aria-hidden="true"> · </span>
          {review ? "Review" : `Category ${index + 1} of ${ordered.length}`}
        </p>
        <label className={styles.jump}>
          Jump <ChevronDown size={15} aria-hidden="true" />
          <select aria-label="Jump to a category" value="" onChange={(event) => navigate(Number(event.target.value))}>
            <option value="" disabled>Choose a category</option>
            {groups.map(({ name, items }) => (
              <optgroup key={name} label={name}>
                {items.map((item) => (
                  <option key={item.id} value={ordered.indexOf(item)}>{complete(item) ? "✓ " : ""}{item.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <button className={styles.review} type="button" aria-pressed={review} onClick={() => navigate(index, !review)}>
          {review ? <ArrowLeft size={16} aria-hidden="true" /> : <ListChecks size={16} aria-hidden="true" />}
          {review ? "Resume" : "Review"}
        </button>
        <span className={styles.meter} aria-hidden="true"><i style={{ width: `${filled * 100 / ordered.length}%` }} /></span>
      </div>

      <div className={styles.stage}>
        <BallotSeal lit={lit} capacity={slots} pulse={pulse} />
        {caption}
        <p className={styles.toast} role="status" data-show={status ? "" : undefined}>
          {status && <><Check size={14} aria-hidden="true" /> {status}</>}
        </p>
      </div>

      <div className={styles.titleRow}>
        <h2 id="ballot-title" ref={title} tabIndex={-1} className="serif">
          {review ? "Review your picks" : category.name}
        </h2>
        {review || !names.length ? (
          <span className={styles.count} data-done={review ? undefined : complete(category) || undefined}>
            {review ? `${filled} of ${ordered.length}` : countLabel}
          </span>
        ) : (
          <button type="button" className={styles.count} data-done={complete(category) || undefined}
            aria-expanded={showPicks} aria-controls="ballot-picks" onClick={() => setShowPicks(!showPicks)}>
            {countLabel} <ChevronDown size={14} aria-hidden="true" />
          </button>
        )}
        {guide}
      </div>

      <nav aria-label="Award groups" className={styles.groups} ref={chips}>
        {groups.map(({ name, items }) => (
          <div key={name} className={styles.group}>
            <button type="button" aria-current={!review && category.group_name === name ? "step" : undefined}
              onClick={() => navigate(ordered.indexOf(items.find((item) => !complete(item)) ?? items[0]))}>
              {name} <span>{items.filter(complete).length}/{items.length}</span>
            </button>
            <ul>
              {items.map((item) => (
                <li key={item.id}>
                  <button type="button" aria-current={!review && item.id === category.id ? "page" : undefined}
                    onClick={() => navigate(ordered.indexOf(item))}>
                    <span>{item.name}</span>
                    {complete(item) && <Check size={15} aria-label="Filled" />}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {review ? (
        <>
          <label className={styles.search} data-static="">
            <span><input type="checkbox" checked={unfilledOnly} onChange={(event) => setUnfilledOnly(event.target.checked)} /> Show unfinished only</span>
            <span>{ordered.length - filled} left</span>
          </label>
          <div className={styles.list} data-scroller="">
            <div className={styles.summary}>
              {unfilledOnly && filled === ordered.length && <p className={styles.helper}>All categories are filled.</p>}
              {groups.map(({ name, items }) => {
                const visible = unfilledOnly ? items.filter((item) => !complete(item)) : items;
                if (!visible.length) return null;
                return (
                  <section key={name}>
                    <h3>{name}</h3>
                    {visible.map((item) => {
                      const selected = (entries[item.id] ?? []).filter((s) => s.trim());
                      return (
                        <button key={item.id} type="button" onClick={() => navigate(ordered.indexOf(item))}>
                          <span>
                            <strong>{item.name}</strong>
                            <span>{selected.length ? (item.kind === "moment" ? selected : selected.map(label)).join(" · ") : "Skipped"}</span>
                            {!!selected.length && !complete(item) && <b>Needs attention</b>}
                          </span>
                          {complete(item) ? <Check size={18} aria-label="Filled" /> : <PencilLine size={18} aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </section>
                );
              })}
            </div>
          </div>
        </>
      ) : category.kind === "moment" ? (
        <MomentPicker key={category.id} values={values} onChange={update} disabled={pending} />
      ) : (
        <MemberPicker key={category.id} members={members} values={values} onChange={update} label={label}
          disabled={pending} max={capacity} />
      )}

      <div className={styles.dock}>
        {!review && names.length ? (
          <button type="button" className={styles.picks} aria-expanded={showPicks} aria-controls="ballot-picks"
            onClick={() => setShowPicks(!showPicks)}>
            <b>{names.length} {category.kind === "moment" ? "written" : "picked"}:</b> <span>{names.join(", ")}</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>
        ) : (
          <p className={styles.picks}>{review ? savedNote : help}</p>
        )}
        {showPicks && !review && names.length > 0 && (
          <div id="ballot-picks" className={styles.pickSheet} role="group" aria-label="Your picks for this category">
            <p>{names.length} {category.kind === "moment" ? "written" : "picked"} · tap to remove</p>
            <div>
              {(category.kind === "moment" ? written : values).map((value, i) => (
                <button type="button" key={`${value}-${i}`} onClick={() => removePick(value)}
                  aria-label={`Remove ${category.kind === "moment" ? value : label(value)}`}>
                  <span>{category.kind === "moment" ? value : label(value)}</span> <X size={14} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}
        {confirming && (
          <div className={styles.confirm} role="dialog" aria-modal="true" aria-labelledby="submit-title">
            <h3 id="submit-title">Submit and lock your ballot?</h3>
            <p>
              You can’t change it after submitting.
              {skipped ? ` ${skipped} ${skipped === 1 ? "category is" : "categories are"} skipped.` : " Every category is filled."}
            </p>
            <div>
              <button type="button" className={styles.next} onClick={() => setConfirming(false)}>Keep editing</button>
              <button type="button" className={styles.save} disabled={pending} onClick={submit}>
                {pending ? "Submitting…" : "Submit ballot"}
              </button>
            </div>
          </div>
        )}
        <div data-review={review || undefined}>
          {review ? (
            <button type="button" onClick={() => setConfirming(true)} className={styles.save} disabled={pending}>
              Submit ballot
            </button>
          ) : (
            <>
              <button type="button" className={styles.back} aria-label="Previous category"
                disabled={index === 0} onClick={() => navigate(index - 1)}>
                <ArrowLeft size={19} />
              </button>
              <button type="button" className={styles.next}
                onClick={() => last ? navigate(index, true) : navigate(index + 1)}>
                {last ? "Review" : picked ? "Next" : "Skip"}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
