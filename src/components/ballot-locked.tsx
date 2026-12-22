"use client";

import Link from "next/link";
import { awardDescription, awardGroupsFor, type AwardCategory, type ExistingPick, type GuildMember } from "@/lib/awards";
import styles from "./ballot.module.css";

function pickLabel(row: ExistingPick, members: GuildMember[]) {
  if (row.moment_text?.trim()) return row.moment_text.trim();
  const member = members.find((person) => person.discord_id === row.nominee_key);
  if (member) return member.username && member.username !== member.display_name
    ? `${member.display_name} (@${member.username})` : member.display_name;
  return row.nominee_label || row.nominee_key || "";
}

export function BallotLocked({
  categories, members, existing, submittedAt, practice = false, onReset,
}: {
  categories: AwardCategory[];
  members: GuildMember[];
  existing: ExistingPick[];
  submittedAt: string;
  practice?: boolean;
  onReset?: () => void;
}) {
  const groups = awardGroupsFor(categories).map((name) => ({
    name, items: categories.filter((category) => category.group_name === name),
  }));
  const when = new Date(submittedAt);
  const valid = !Number.isNaN(when.getTime());

  return (
    <div className={styles.locked}>
      <p className="eyebrow">{practice ? "Practice" : "2026 PCN Awards"}</p>
      <h1 className="serif">Ballot submitted</h1>
      <p>
        {practice ? "This practice ballot is locked for this visit. Practice votes don’t count." : "Your ballot is locked. These picks count when voting closes."}
        {valid && (
          <> Submitted{" "}
            <time dateTime={when.toISOString()}>
              {when.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
            </time>.
          </>
        )}
      </p>
      {groups.map(({ name, items }) => (
        <section key={name}>
          <h2>{name}</h2>
          {items.map((item) => {
            const rows = existing.filter((row) => row.category_id === item.id);
            const labels = rows.map((row) => pickLabel(row, members)).filter(Boolean);
            return (
              <div key={item.id}>
                <strong>{item.name}</strong>
                <span>{labels.length ? labels.join(" · ") : "Skipped"}</span>
                <em>{awardDescription(item)}</em>
              </div>
            );
          })}
        </section>
      ))}
      <p>
        <Link href="/awards" className="btn">Back to awards</Link>
        {onReset ? (
          <button type="button" className="btn btn-ghost" onClick={onReset}>Start a new practice</button>
        ) : null}
      </p>
    </div>
  );
}
