"use client";

import type { AwardCategory, ExistingPick, GuildMember } from "@/lib/awards";
import { AwardBallot } from "./award-ballot";
import { BallotHeader } from "./ballot-header";

export function BallotStage({
  categories, members, existing, practice = false, closeAt, rosterLimited,
  lastCategoryId = null, draftSavedAt = null, submittedAt = null,
}: {
  categories: AwardCategory[];
  members: GuildMember[];
  existing: ExistingPick[];
  practice?: boolean;
  closeAt?: string | null;
  rosterLimited?: boolean;
  lastCategoryId?: number | null;
  draftSavedAt?: string | null;
  submittedAt?: string | null;
}) {
  return (
    <AwardBallot
      practice={practice}
      rosterLimited={rosterLimited}
      categories={categories}
      members={members}
      existing={existing}
      lastCategoryId={lastCategoryId}
      draftSavedAt={draftSavedAt}
      submittedAt={submittedAt}
      caption={<BallotHeader practice={practice} closeAt={closeAt} />}
    />
  );
}
