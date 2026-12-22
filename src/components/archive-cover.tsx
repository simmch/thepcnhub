"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, MoveHorizontal } from "lucide-react";
import type { mountSignal } from "./signal-scene";
import styles from "./archive-cover.module.css";

const slides = [
  {
    title: <><span>Party</span> Chat</>, accent: "Network",
    label: "Stories", description: "Stories, art and shared moments from our Discord community.",
    image: "stories", href: "/stories", action: "Read stories",
  },
  {
    title: "Original", accent: "Art",
    label: "Art", description: "Explore the gallery of illustrations, prints and digital art.",
    image: "art", href: "/art", action: "Browse art",
  },
  {
    title: "PCN", accent: "Awards",
    label: "Awards", description: "Celebrate the people, campaigns and unforgettable moments of 2026.",
    image: "awards", href: "/awards", action: "Explore awards",
  },
];

const cyclic = (n: number) => ((n % slides.length) + slides.length) % slides.length;

export function ArchiveCover({ votingOpen }: { votingOpen: boolean }) {
  const [index, setIndex] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const guide = useRef<HTMLSpanElement>(null);
  const selected = useRef(0);
  const slide = slides[index];
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof mountSignal>>(undefined);
  const start = useRef<{ x: number; y: number; id: number; length: number } | null>(null);

  useEffect(() => {
    const element = canvas.current;
    const frame = element?.parentElement;
    if (!element || !frame) return;
    let active = true;
    import("./signal-scene").then(({ mountSignal }) => {
      if (active) scene.current = mountSignal(element, frame, selected.current);
    }).catch(() => {
      // Keep the server-rendered poster and native links on unsupported devices.
      delete element.dataset.ready;
    });
    return () => {
      active = false;
      scene.current?.destroy();
      scene.current = undefined;
    };
  }, []);

  function choose(next: number) {
    start.current = null;
    setPreview(null);
    guide.current?.style.removeProperty("--pull");
    const distance = cyclic(next - selected.current);
    selected.current += distance === 2 ? -1 : distance;
    scene.current?.rotate(selected.current, false);
    setIndex(cyclic(selected.current));
  }

  function destination(event: React.PointerEvent<HTMLDivElement>) {
    const drag = start.current;
    if (!drag) return selected.current;
    const dx = drag.x - event.clientX;
    const dy = event.clientY - drag.y;
    const snap = Math.abs(dx) > Math.min(52, drag.length * 0.3) && Math.abs(dx) > Math.abs(dy);
    return selected.current + (snap ? Math.sign(dx) : 0);
  }

  function move(event: React.PointerEvent<HTMLDivElement>) {
    const drag = start.current;
    if (drag?.id === event.pointerId) {
      const delta = Math.max(-1, Math.min(1, (drag.x - event.clientX) / drag.length));
      scene.current?.rotate(selected.current + delta, true);
      guide.current?.style.setProperty("--pull", String(Math.abs(delta)));
      setPreview(cyclic(destination(event)));
    } else if (event.pointerType === "mouse") {
      const rect = event.currentTarget.getBoundingClientRect();
      scene.current?.point(
        2 * (event.clientX - rect.left) / rect.width - 1,
        2 * (event.clientY - rect.top) / rect.height - 1,
      );
    }
  }

  return (
    <section aria-label="Explore PCN Hub" aria-roledescription="carousel" className={styles.cover} data-mode={slide.image}>
      <div
        className={styles.spread}
        onPointerMove={move}
        onPointerLeave={() => scene.current?.point(0, 0)}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest("a,button")) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          start.current = {
            x: event.clientX, y: event.clientY, id: event.pointerId,
            length: Math.max(120, Math.min(330, event.currentTarget.clientWidth * 0.36)),
          };
        }}
        onPointerCancel={() => {
          if (start.current) choose(selected.current);
        }}
        onPointerUp={(event) => {
          const drag = start.current;
          if (!drag || event.pointerId !== drag.id) return;
          choose(destination(event));
        }}
      >
        <div className={styles.scene} aria-hidden="true">
          <Image
            className={styles.poster}
            src={`/images/signal-${slide.image}.webp`}
            width={1217}
            height={1118}
            alt=""
            fetchPriority="high"
            loading="eager"
            unoptimized
          />
          <canvas ref={canvas} />
        </div>
        <div className={styles.intro} aria-live="polite" aria-atomic="true">
          <div className={styles.masthead}>
            <p className={styles.label}><span /> Community archive</p>
            <span ref={guide} className={styles.hint} data-active={preview !== null} aria-hidden="true">
              <MoveHorizontal size={17} />
              {preview === null ? "Drag to tune" : preview === index ? "Keep dragging" : slides[preview].label}
            </span>
          </div>
          <div key={slide.label} className={styles.titles}>
            <span className="sr-only">Slide {index + 1} of {slides.length}</span>
            <h1>{slide.title} <em>{slide.accent}</em></h1>
          </div>
          <div className={styles.description}>
            <p>{slide.description}</p>
            <div className={styles.actions}>
              <Link href={slide.href}>
                {index === 2 && votingOpen ? "Cast your vote" : slide.action}
                <ArrowUpRight size={19} aria-hidden="true" />
              </Link>
              <Link href={index === 0 ? "/art" : "/stories"}>
                {index === 0 ? "Browse art" : "Read stories"}
                <ArrowUpRight size={19} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.controls}>
        <a href="#explore" className={styles.scroll}>
          <ArrowDown size={18} aria-hidden="true" /> Explore the archive
        </a>
        <div className={styles.current} aria-hidden="true">
          <span>0{index + 1} / 03</span> {slide.label}
        </div>
        <div
          className={styles.channels}
          role="group"
          aria-label="Select a cover"
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            const next = cyclic(index + (event.key === "ArrowLeft" ? -1 : 1));
            choose(next);
            event.currentTarget.querySelectorAll("button")[next]?.focus();
          }}
        >
          {slides.map(({ label }, i) => (
            <button key={label} type="button" aria-pressed={index === i} onClick={() => choose(i)}>
              <span aria-hidden="true">0{i + 1}</span> {label}
            </button>
          ))}
        </div>
        <div className={styles.arrows}>
          <button aria-label="Previous slide" type="button" onClick={() => choose(index - 1)}>
            <ArrowLeft size={20} />
          </button>
          <button aria-label="Next slide" type="button" onClick={() => choose(index + 1)}>
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
