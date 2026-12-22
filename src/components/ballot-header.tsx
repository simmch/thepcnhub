import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import styles from "./ballot-header.module.css";

type BallotHeaderProps = {
  practice?: boolean;
  closeAt?: string | null;
};

export function BallotHeader({ practice = false, closeAt }: BallotHeaderProps) {
  const deadline = !practice && closeAt ? new Date(closeAt) : null;
  const valid = deadline && !Number.isNaN(deadline.getTime());
  const deadlineLabel = valid
    ? deadline.toLocaleString("en-US", {
      month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
      timeZone: "UTC", timeZoneName: "short",
    })
    : "";

  return (
    <header className={styles.header} data-practice={practice}>
      <Link href="/awards" className={styles.back} aria-label="Back to awards">
        <ArrowLeft aria-hidden="true" size={15} />
      </Link>
      <h1 className={styles.title}>{practice ? "Practice ballot" : "Your ballot"}</h1>
      <p className={styles.note}>
        {practice ? "Practice votes don’t count" : valid
          ? <>Submit by <time dateTime={deadline.toISOString()}>{deadlineLabel}</time></>
          : "Save progress, then submit"}
      </p>
    </header>
  );
}
