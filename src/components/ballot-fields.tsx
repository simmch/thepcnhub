"use client";

import { useState, type ReactNode } from "react";
import { Check, Plus, Search, X } from "lucide-react";
import type { GuildMember } from "@/lib/awards";
import styles from "./ballot.module.css";

const batch = 40;

function Portrait({ member }: { member?: GuildMember }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={styles.portrait} aria-hidden="true">
      {member?.avatar_url && !failed ? (
        // Guild avatars can come from external Discord accounts.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={member.avatar_url} alt="" width={44} height={44} onError={() => setFailed(true)} />
      ) : Array.from(member?.display_name.trim() ?? "?")[0]?.toUpperCase()}
    </span>
  );
}

type FieldProps = {
  values: string[];
  onChange: (values: string[]) => void;
  disabled?: boolean;
  lead?: ReactNode;
};

export function MemberPicker({
  members, label, values, max, onChange, disabled, lead,
}: FieldProps & {
  members: GuildMember[];
  label: (id: string) => string;
  max: number;
}) {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(batch);
  const term = query.trim().replace(/^@/, "").toLowerCase();
  const roster = new Set(members.map((member) => member.discord_id));
  const matching = term ? members.filter((member) =>
    member.username.toLowerCase().includes(term) || member.display_name.toLowerCase().includes(term)
  ) : members;
  const full = values.length >= max && max > 1;
  const missing = values.filter((id) => !roster.has(id));

  function toggle(id: string) {
    if (values.includes(id)) {
      onChange(values.filter((value) => value !== id));
    } else if (!full) {
      onChange(max === 1 ? [id] : [...values, id]);
      if (query) {
        setQuery("");
        setShown(batch);
      }
    }
  }

  return (
    <>
      <label className={styles.search}>
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          value={query}
          disabled={disabled}
          aria-label="Search members by name or username"
          placeholder="Search name or @username"
          autoComplete="off"
          enterKeyHint="done"
          onChange={(event) => {
            setQuery(event.target.value);
            setShown(batch);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.nativeEvent.isComposing || !term) return;
            event.preventDefault();
            const exact = matching.filter((member) =>
              member.username.toLowerCase() === term ||
              (!query.trim().startsWith("@") && member.display_name.toLowerCase() === term)
            );
            const single = exact.length === 1 ? exact[0] : matching.length === 1 ? matching[0] : null;
            if (single && !values.includes(single.discord_id)) toggle(single.discord_id);
          }}
        />
        {query && (
          <button type="button" className={styles.clear} aria-label="Clear search" onClick={() => setQuery("")}>
            <X size={16} />
          </button>
        )}
      </label>
      <div className={styles.list} data-scroller="" inert={disabled}>
        {lead}
        <div className={styles.roster} role="group" aria-label={full ? "Members (remove a pick to choose someone else)" : "Members"}>
          {missing.map((id) => (
            <button type="button" key={id} aria-pressed onClick={() => toggle(id)}>
              <Portrait />
              <span><strong>{label(id)}</strong><small>Tap to remove</small></span>
              <i aria-hidden="true"><X size={16} /></i>
            </button>
          ))}
          {matching.slice(0, shown).map((member) => {
            const picked = values.includes(member.discord_id);
            return (
              <button
                type="button"
                key={member.discord_id}
                aria-pressed={picked}
                disabled={full && !picked}
                onClick={() => toggle(member.discord_id)}
              >
                <Portrait member={member} />
                <span>
                  <strong>{member.display_name}</strong>
                  {member.username && <small>@{member.username}</small>}
                </span>
                <i aria-hidden="true">{picked ? <Check size={18} strokeWidth={3} /> : <Plus size={17} />}</i>
              </button>
            );
          })}
        </div>
        {matching.length > shown && (
          <button type="button" className={styles.more} onClick={() => setShown(shown + batch)}>
            Show more members ({matching.length - shown} left)
          </button>
        )}
        {!matching.length && (
          <p className={styles.helper} role="status">
            {members.length ? "No matches. Try a different name or username." : "No eligible members are available right now."}
          </p>
        )}
        {full && <p className={styles.helper}>All {max} spots are filled. Tap a picked name to swap it out.</p>}
      </div>
    </>
  );
}

export function MomentPicker({ values, onChange, disabled, lead }: FieldProps) {
  const draft = values.at(-1) ?? "";
  const added = values.slice(0, -1);
  return (
    <>
      <textarea
        id="moment"
        className={styles.momentField}
        maxLength={500}
        value={draft}
        disabled={disabled}
        aria-label="Your nomination: a quote, moment, joke or event"
        placeholder="Type a quote, moment, joke or event"
        onChange={(event) => onChange([...added, event.target.value])}
      />
      <div className={styles.list} data-scroller="" inert={disabled}>
        {lead}
        <div className={styles.moment}>
          <div className={styles.momentTools}>
            <button type="button" disabled={!draft.trim() || values.length >= 25}
              onClick={() => {
                onChange([...added, draft.trim(), ""]);
                document.getElementById("moment")?.focus();
              }}>
              <Plus size={16} aria-hidden="true" /> Add another
            </button>
            <span>{added.length + Number(Boolean(draft.trim()))} / 25 nominations · {draft.length} / 500</span>
          </div>
          {added.map((entry, i) => (
            <div className={styles.entry} key={i}>
              <span>{entry}</span>
              <button type="button" onClick={() => onChange(values.filter((_, j) => i !== j))} aria-label={`Remove nomination ${i + 1}`}>
                <X size={17} />
              </button>
            </div>
          ))}
          <p className={styles.caption}>Describe it so others recognize it. Each nomination counts once you save or move on.</p>
          <figure className={styles.examples}>
            <figcaption>Good nominations say who, where and what happened</figcaption>
            <blockquote>Nova’s “I’m not lost, the map is wrong” speech during the Friday raid.</blockquote>
            <blockquote>Kit leaving their mic on while singing to the cat in VC.</blockquote>
            <blockquote>The 3 a.m. lobby where everyone switched to pirate voices.</blockquote>
          </figure>
        </div>
      </div>
    </>
  );
}
