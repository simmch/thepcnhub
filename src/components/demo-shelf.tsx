import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { prints, stories, type DemoPrint } from "@/lib/demo-edition";
import styles from "./demo-shelf.module.css";

export function DemoImage({ print, decorative = false }: { print: DemoPrint; decorative?: boolean }) {
  return (
    <Image
      className={styles.image}
      src={`/demos/${print.slug}.svg`}
      alt={decorative ? "" : print.alt}
      width={print.width}
      height={print.height}
      loading={decorative ? "lazy" : "eager"}
      unoptimized
    />
  );
}

function PrintList() {
  return (
    <div className={styles.prints}>
      {prints.map((print) => (
        <Link key={print.slug} href={`/demo/${print.slug}`} className={styles.print}>
          <DemoImage print={print} decorative />
          <div className={styles.caption}>
            <h3>{print.title}</h3>
            <ArrowUpRight aria-hidden="true" size={20} />
          </div>
          <p>{print.medium} · Demo</p>
        </Link>
      ))}
    </div>
  );
}

function StoryList({ illustrated }: { illustrated: boolean }) {
  return (
    <div className={styles.stories}>
      {stories.map((story) => (
        <Link key={story.slug} href={`/demo/${story.slug}`} className={styles.story}>
          {illustrated && <DemoImage print={story.print} decorative />}
          <div>
            <p className="eyebrow">Demo story · {story.genre}</p>
            <h3 className="serif">{story.title}</h3>
            <p className={styles.synopsis}>{story.synopsis}</p>
          </div>
          <ArrowUpRight aria-hidden="true" size={26} />
        </Link>
      ))}
    </div>
  );
}

export function DemoShelf({ collection }: { collection?: "art" | "stories" }) {
  return (
    <section className={styles.shelf} data-collection={collection} id="after-hours" aria-labelledby="edition-title">
      <header className={styles.heading}>
        <div>
          <p className="eyebrow">Demo edition</p>
          <h2 id="edition-title">After <em>hours</em></h2>
        </div>
        {collection ? (
          <Link className="text-link" href={collection === "art" ? "/stories#after-hours" : "/art#after-hours"}>
            {collection === "art" ? "Stories" : "Prints"} <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
        ) : (
          <p className="text-muted">Two short stories and three prints</p>
        )}
      </header>
      {collection !== "stories" && <PrintList />}
      {collection !== "art" && <StoryList illustrated={collection === "stories"} />}
    </section>
  );
}
