"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, LayoutGrid, X } from "lucide-react";
import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { discordProfile, type Recap, type RecapLink, type RecapSlide } from "@/lib/recap";
import styles from "./recap-deck.module.css";

const formatDate = (date: string) =>
  new Date(`${date.slice(0, 10)}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export function RecapDeck({ recap }: { recap: Recap }) {
  const { slides } = recap;
  const [index, setIndex] = useState(0);
  const [overview, setOverview] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, next));
    setIndex(clamped);
    history.replaceState(null, "", `#${clamped + 1}`);
  }, [slides.length]);

  useEffect(() => {
    const read = () => {
      const fromHash = Number(location.hash.slice(1));
      if (fromHash >= 1 && fromHash <= slides.length) setIndex(fromHash - 1);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [slides.length]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select")) return;
      if (event.key === "Escape") setOverview(false);
      if (overview) return;
      if (["ArrowRight", "PageDown", " "].includes(event.key)) { event.preventDefault(); go(index + 1); }
      if (["ArrowLeft", "PageUp"].includes(event.key)) { event.preventDefault(); go(index - 1); }
      if (event.key === "Home") go(0);
      if (event.key === "End") go(slides.length - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, overview, slides.length]);

  useEffect(() => { stage.current?.scrollTo({ top: 0 }); }, [index]);

  const slide = slides[index];
  const chapters = slides.reduce<{ chapter: string; start: number }[]>((list, item, i) => {
    if (list.at(-1)?.chapter !== item.chapter) list.push({ chapter: item.chapter, start: i });
    return list;
  }, []);

  return (
    <section className={styles.deck} aria-roledescription="slideshow" aria-label={`PCN ${recap.year} wrap-up`} style={{ "--hue": slide.hue ?? 225 } as CSSProperties}>
      <div className={styles.aurora} aria-hidden="true" />
      <div className={styles.progress} aria-hidden="true">
        {slides.map((_, i) => <span key={i} data-state={i < index ? "done" : i === index ? "now" : undefined} />)}
      </div>
      <header className={styles.top}>
        <p className={styles.chapter}>{slide.chapter}</p>
        <p className={styles.count} aria-live="polite">{index + 1} / {slides.length}</p>
        <button type="button" className={styles.iconButton} onClick={() => setOverview(true)} aria-label="All slides">
          <LayoutGrid size={18} aria-hidden="true" />
        </button>
      </header>

      <div
        ref={stage}
        className={styles.stage}
        onTouchStart={(event) => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }}
        onTouchEnd={(event) => {
          if (!touch.current) return;
          const dx = event.changedTouches[0].clientX - touch.current.x;
          const dy = event.changedTouches[0].clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(index + (dx < 0 ? 1 : -1));
        }}
      >
        <article key={index} className={styles.slide} aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`}>
          <SlideBody slide={slide} people={recap.people} />
        </article>
      </div>

      <nav className={styles.controls} aria-label="Slide controls">
        <button type="button" className={styles.navButton} onClick={() => go(index - 1)} disabled={index === 0}>
          <ArrowLeft size={18} aria-hidden="true" /> <span>Back</span>
        </button>
        <button type="button" className={`${styles.navButton} ${styles.next}`} onClick={() => go(index + 1)} disabled={index === slides.length - 1}>
          <span>{index === 0 ? "Start" : "Next"}</span> <ArrowRight size={18} aria-hidden="true" />
        </button>
      </nav>

      {overview ? (
        <div className={styles.overview} role="dialog" aria-modal="true" aria-label="All slides">
          <div className={styles.overviewHead}>
            <h2 className="serif text-4xl">Jump to</h2>
            <button type="button" className={styles.iconButton} onClick={() => setOverview(false)} aria-label="Close" autoFocus>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <ol className={styles.chapters}>
            {chapters.map((chapter, i) => {
              const end = chapters[i + 1]?.start ?? slides.length;
              return (
                <li key={chapter.start}>
                  <button type="button" onClick={() => { go(chapter.start); setOverview(false); }} aria-current={index >= chapter.start && index < end ? "true" : undefined}>
                    <span>{chapter.chapter}</span>
                    <small>{end - chapter.start} slide{end - chapter.start === 1 ? "" : "s"}</small>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      ) : null}
    </section>
  );
}

function Rich({ text, people }: { text: string; people: Record<string, string> }) {
  const parts = text.split(/@\{([^}]+)\}/g);
  return (
    <>
      {parts.map((part, i) => (i % 2 ? <Tag key={i} name={part} people={people} /> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}

function Tag({ name, people }: { name: string; people: Record<string, string> }) {
  const id = people[name];
  if (!id) return <strong>{name}</strong>;
  return <a className={styles.tag} href={discordProfile(id)} target="_blank" rel="noreferrer">@{name}</a>;
}

function Source({ at }: { at?: RecapLink }) {
  if (!at) return null;
  return at.href ? (
    <a className={styles.source} href={at.href} target="_blank" rel="noreferrer">
      {formatDate(at.date)} <ArrowUpRight size={13} aria-hidden="true" /><span className="sr-only"> (open in Discord)</span>
    </a>
  ) : <span className={styles.source}>{formatDate(at.date)}</span>;
}

function SlideBody({ slide, people }: { slide: RecapSlide; people: Record<string, string> }): ReactNode {
  const r = (text: string) => <Rich text={text} people={people} />;
  switch (slide.kind) {
    case "cover":
      return (
        <div className={styles.cover}>
          <p className={styles.eyebrow}>{slide.eyebrow}</p>
          <h1 className={styles.mega}>{slide.title}</h1>
          <p className={styles.lede}>{r(slide.body)}</p>
        </div>
      );
    case "stat":
      return (
        <div className={styles.center}>
          <p className={styles.eyebrow}>{slide.eyebrow}</p>
          <p className={styles.value}>{slide.value}</p>
          <p className={styles.valueLabel}>{r(slide.label)}</p>
          {slide.body ? <p className={styles.lede}>{r(slide.body)}</p> : null}
        </div>
      );
    case "bars": {
      const max = Math.max(...slide.rows.map((row) => row.value));
      return (
        <div>
          <p className={styles.eyebrow}>{slide.eyebrow}</p>
          <h2 className={styles.title}>{r(slide.title)}</h2>
          <ol className={styles.bars}>
            {slide.rows.map((row, i) => (
              <li key={row.label} style={{ "--w": row.value / max, "--i": i } as CSSProperties}>
                <span className={styles.barLabel}>{row.person ? <Tag name={row.person} people={people} /> : row.label}</span>
                <span className={styles.barTrack}><span /></span>
                <span className={styles.barValue}>{row.value.toLocaleString()}</span>
              </li>
            ))}
          </ol>
          {slide.note ? <p className={styles.note}>{r(slide.note)}</p> : null}
        </div>
      );
    }
    case "month":
      return (
        <div className={styles.month}>
          <p className={styles.monthName} aria-hidden="true">{slide.month}</p>
          <p className={styles.eyebrow}>{slide.month} 2026</p>
          <h2 className={styles.title}>{r(slide.headline)}</h2>
          <p className={styles.lede}>{r(slide.body)}</p>
          <dl className={styles.monthStats}>
            <div><dt>Messages</dt><dd>{slide.messages.toLocaleString()}</dd></div>
            <div><dt>People talking</dt><dd>{slide.people}</dd></div>
          </dl>
          <ul className={styles.chips}>{slide.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
        </div>
      );
    case "quote":
      return (
        <figure className={styles.quote}>
          <p className={styles.eyebrow}>{slide.eyebrow}</p>
          <blockquote>{slide.quote}</blockquote>
          <figcaption>
            <span>— <Tag name={slide.who} people={people} /></span>
            {slide.reactions ? <span className={styles.reactions}>{slide.reactions}</span> : null}
            <Source at={slide.at} />
          </figcaption>
          <p className={styles.note}>{r(slide.context)}</p>
        </figure>
      );
    case "debate":
      return (
        <div>
          <p className={styles.eyebrow}>{slide.eyebrow}</p>
          <h2 className={styles.title}>{r(slide.title)}</h2>
          <div className={styles.versus}>
            {slide.sides.map((side, i) => (
              <Fragment key={side.who}>
                {i > 0 ? <span className={styles.vs} aria-hidden="true">vs</span> : null}
                <div className={styles.side}>
                  <Tag name={side.who} people={people} />
                  <p>{r(side.position)}</p>
                </div>
              </Fragment>
            ))}
          </div>
          <p className={styles.outcome}>{r(slide.outcome)}</p>
          <Source at={slide.at} />
        </div>
      );
    case "list":
      return (
        <div>
          <p className={styles.eyebrow}>{slide.eyebrow}</p>
          <h2 className={styles.title}>{r(slide.title)}</h2>
          <ol className={styles.list}>
            {slide.items.map((item, i) => (
              <li key={i} style={{ "--i": i } as CSSProperties}>
                <div className={styles.listHead}><h3>{r(item.title)}</h3><Source at={item.at} /></div>
                <p>{r(item.body)}</p>
              </li>
            ))}
          </ol>
        </div>
      );
    case "awards":
      return (
        <div>
          <p className={styles.eyebrow}>{slide.eyebrow}</p>
          <h2 className={styles.title}>{r(slide.title)}</h2>
          <ul className={styles.awards}>
            {slide.items.map((item, i) => (
              <li key={i} style={{ "--i": i } as CSSProperties}>
                <p className={styles.award}>{item.award}</p>
                <Tag name={item.who} people={people} />
                <p>{r(item.why)}</p>
                <Source at={item.at} />
              </li>
            ))}
          </ul>
        </div>
      );
    case "topics":
      return (
        <div>
          <p className={styles.eyebrow}>{slide.eyebrow}</p>
          <h2 className={styles.title}>{r(slide.title)}</h2>
          <ul className={styles.topics}>
            {slide.items.map((item, i) => (
              <li key={i} style={{ "--i": i } as CSSProperties}>
                <div className={styles.listHead}><h3>{item.topic}</h3><span className={styles.energy}>{item.energy}</span></div>
                <p>{r(item.body)}</p>
              </li>
            ))}
          </ul>
        </div>
      );
  }
}
