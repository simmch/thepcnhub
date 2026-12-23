import Link from "next/link";
import { Trial } from "@/components/rich-editor";
import { StudioPrint } from "@/components/studio-print";
import styles from "@/components/studio-writer.module.css";

export const metadata = { title: "Try the writing studio" };

export default function TrialPage() {
  return (
    <section className={styles.demo}>
      <header className={styles.head}>
        <div>
          <p className="eyebrow">Studio / Practice draft</p>
          <h1>Writing <em>room</em></h1>
          <p className={styles.intro}>
            This draft stays in your browser. <Link className="underline" href="/login">Sign in</Link> to publish as a Party Chat Network member or request access.
          </p>
        </div>
        <div className={styles.print}><StudioPrint station="series" /></div>
      </header>
      <Trial />
    </section>
  );
}
