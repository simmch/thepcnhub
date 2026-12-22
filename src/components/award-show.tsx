"use client";

import { AwardSculpture } from "./award-sculpture";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { awardDescription, awardGroupsFor, type AwardCategory } from "@/lib/awards";
import type { DemoAwardWinner } from "@/lib/award-demo";
import styles from "./awards.module.css";

type ShowSlide =
  | { kind: "intro" }
  | { kind: "award"; category: AwardCategory; winner: DemoAwardWinner | undefined }
  | { kind: "winners" }
  | { kind: "wrap" };

export function AwardShow({
  categories,
  winners,
  wrapUp,
  demo = false,
}: {
  categories: AwardCategory[];
  winners: DemoAwardWinner[];
  wrapUp: string;
  demo?: boolean;
}) {
  const slides = useMemo<ShowSlide[]>(() => {
    const awardSlides = categories.map((category) => ({
      kind: "award" as const,
      category,
      winner: winners.find((winner) => winner.category_id === category.id),
    }));
    return [{ kind: "intro" }, ...awardSlides, { kind: "winners" }, { kind: "wrap" }];
  }, [categories, winners]);

  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const slide = slides[index] ?? slides[0];

  const stage = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if (slide.kind !== "award" || !revealed || !stage.current) return;
    const panel = stage.current;
    function align(){
      const bar = panel.nextElementSibling;
      const fixed = bar && ["sticky","fixed"].includes(getComputedStyle(bar).position);
      const top = (document.querySelector("header")?.getBoundingClientRect().height ?? 92)+8;
      const limit = innerHeight - (innerWidth<1024?72:0) - (fixed?bar.getBoundingClientRect().height:0) - 2;
      const stageRect = panel.getBoundingClientRect();
      const focus = panel.querySelector(".award-reveal") || panel.querySelector("h1") || panel;
      const rect = stageRect.height <= limit-top ? stageRect : focus.getBoundingClientRect();
      if(rect.top<top || rect.bottom>limit){
        window.scrollBy({top:rect.top-top-Math.max(0,(limit-top-rect.height)/2),behavior:"instant"});
      }
    }
    const frame=requestAnimationFrame(align);
    window.addEventListener("resize",align);
    return ()=>{cancelAnimationFrame(frame); window.removeEventListener("resize",align)};
  },[slide,revealed]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [index]);

  const go = useCallback((next: number) => {
    setIndex(Math.max(0, Math.min(slides.length - 1, next)));
    setRevealed(false);
  }, [slides.length]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target instanceof HTMLElement) {
        if (event.target.isContentEditable || event.target.closest("input, textarea, select")) return;
        if (event.key === " " && event.target.closest("button, a, [role=button]")) return;
      }
      if (event.key === "ArrowRight" || event.key === " ") {
        event.preventDefault();
        if (slide.kind === "award" && !revealed) setRevealed(true);
        else go(index + 1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(index - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, revealed, slide.kind]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (slide.kind === "award" && !revealed) {
        setRevealed(true);
        return;
      }
      if (index >= slides.length - 1) {
        setPlaying(false);
        return;
      }
      go(index + 1);
    }, slide.kind === "award" && !revealed ? 1400 : 2200);
    return () => window.clearTimeout(timer);
  }, [go, playing, index, revealed, slide.kind, slides.length]);

  return (
    <div className={`ceremony ${styles.show} ${styles.demoShow} space-y-4 wrap-anywhere md:space-y-6`}>
      {demo ? (
        <div className={`border-l-2 border-[var(--gold)] pl-4 text-sm text-[var(--muted)] ${styles.demoNote}`}>
          <strong className="text-[var(--gold)]">Demo award show.</strong> These winners are samples for preview only. Official results stay sealed until an admin publishes them.
        </div>
      ) : null}

      <div ref={stage} data-slide={slide.kind} className={`card p-5 md:p-10 ${styles.stage}`}>
        {(slide.kind === "intro" || slide.kind === "award" || slide.kind === "wrap") && <AwardSculpture phase={index} winner={revealed} />}
        {slide.kind === "intro" ? (
          <div className="contents">
            <div>
              <p className="eyebrow">Party Chat Network</p>
              <h1 className="serif mt-3 text-4xl sm:text-5xl md:text-7xl">2026 PCN <em className="text-[var(--gold-2)]">Awards</em></h1>
              <p className="mt-4 max-w-xl text-muted sm:text-lg">
                Reveal each winner as you go, or start auto-play to watch the show.
              </p>
            </div>
          </div>
        ) : null}

        {slide.kind === "award" ? (
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[var(--gold)]">{slide.category.group_name}</p>
            <h1 className="serif mt-4 text-3xl sm:text-4xl md:text-6xl">{slide.category.name}</h1>
            <p className="mt-3 max-w-2xl text-[var(--muted)]">{awardDescription(slide.category)}</p>
            {revealed ? (
              <div className="award-reveal mt-6 md:mt-10">
                <p className="text-sm uppercase tracking-[0.25em] text-[var(--gold)]">Winner</p>
                <p className="serif mt-3 text-3xl sm:text-4xl md:text-5xl">{slide.winner?.winner_label ?? "Pending"}</p>
                {slide.winner?.vote_count ? (
                  <p className="mt-3 text-[var(--gold)]">{slide.winner.vote_count} votes</p>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {slide.kind === "winners" ? (
          <div>
            <div className={styles.band} aria-hidden="true" />
            <p className="text-sm uppercase tracking-[0.3em] text-[var(--gold)]">And the winners are</p>
            <h1 className="serif mt-3 text-4xl md:text-5xl">2026 PCN Awards</h1>
            <div className="mt-8 space-y-8">
              {awardGroupsFor(categories).map((group) => (
                <section key={group} className="space-y-3">
                  <h2 className="serif text-2xl">{group}</h2>
                  {categories.filter((category) => category.group_name === group).map((category) => {
                    const winner = winners.find((item) => item.category_id === category.id);
                    return (
                      <div key={category.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-3">
                        <div>
                          <p className="text-sm text-[var(--muted)]">{category.name}</p>
                          <p className="serif text-2xl">{winner?.winner_label ?? "Pending"}</p>
                        </div>
                        {winner?.vote_count ? <span className="text-[var(--gold)]">{winner.vote_count} votes</span> : null}
                      </div>
                    );
                  })}
                </section>
              ))}
            </div>
          </div>
        ) : null}

        {slide.kind === "wrap" ? (
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-[var(--gold)]">Year in review</p>
            <h1 className="serif mt-3 text-4xl md:text-5xl">2026 PCN Wrap-up</h1>
            <p className="prose-pcn mt-6 max-w-2xl">{wrapUp}</p>
          </div>
        ) : null}
      </div>

      <div className={styles.controls}>
        <div className="flex flex-wrap items-center justify-between gap-x-3 text-sm">
          <p className="text-[var(--muted)] tabular-nums" aria-live={playing ? "off" : "polite"} aria-atomic="true">
            {index + 1} of {slides.length}
            {demo ? <span className={styles.demoTag}> · Samples, not real results</span> : null}
            <span className="sr-only">
              {slide.kind === "award" ? slide.category.name : slide.kind}
              {slide.kind === "award" && revealed ? ` Winner: ${slide.winner?.winner_label ?? "Pending"}` : ""}
            </span>
          </p>
          <Link href="/awards" className="inline-flex min-h-11 items-center text-[var(--gold)]" aria-label="Back to awards"><span className={styles.backLong}>Back to awards</span><span className={styles.backShort}>Awards</span></Link>
        </div>
        <div className={styles.actions}>
          <button className="btn btn-ghost" type="button" onClick={() => go(index - 1)} disabled={index === 0}>
            Back
          </button>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => setPlaying((current) => !current)}
          >
            {playing ? "Pause" : "Auto-play"}
          </button>
          <button className="btn btn-ghost" type="button" aria-label="Skip to winners"
            disabled={slide.kind === "winners" || slide.kind === "wrap"}
            onClick={() => go(slides.findIndex((item) => item.kind === "winners"))}>
            Winners
          </button>
          <button
            className="btn"
            type="button"
            aria-label={slide.kind === "award" && !revealed ? "Reveal winner" : index === slides.length - 1 ? "Replay from the start" : undefined}
            onClick={() => slide.kind === "award" && !revealed ? setRevealed(true) : index === slides.length - 1 ? go(0) : go(index + 1)}
          >
            {slide.kind === "award" && !revealed ? "Reveal" : index === slides.length - 1 ? "Replay" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
