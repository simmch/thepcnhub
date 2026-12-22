"use client";

import { Type } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const SETTINGS_KEY = "pcn:reader";
type Settings = { size: "s" | "m" | "l" | "xl"; face: "serif" | "sans"; theme: "night" | "sepia" };
const DEFAULTS: Settings = { size: "m", face: "serif", theme: "night" };

function readSettings(): Settings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") };
  } catch {
    return DEFAULTS;
  }
}

function applySettings(settings: Settings) {
  const root = document.querySelector<HTMLElement>("[data-reader]");
  if (!root) return;
  root.dataset.size = settings.size;
  root.dataset.face = settings.face;
  root.dataset.theme = settings.theme;
}

export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const root = document.querySelector<HTMLElement>("[data-reader-body]");
      if (!root || !bar.current) return;
      const rect = root.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const done = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
      bar.current.style.transform = `scaleX(${done})`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return <div className="reading-progress" aria-hidden="true"><div ref={bar} /></div>;
}

export function ReaderSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const stored = readSettings();
    applySettings(stored);
    const frame = requestAnimationFrame(() => setSettings(stored));
    return () => cancelAnimationFrame(frame);
  }, []);

  function change(patch: Partial<Settings>) {
    const next = { ...settings, ...patch };
    setSettings(next);
    applySettings(next);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  }

  const option = <K extends keyof Settings>(key: K, value: Settings[K], label: string) => (
    <button type="button" className={`pill ${settings[key] === value ? "pill-active" : ""}`} aria-pressed={settings[key] === value} onClick={() => change({ [key]: value } as Partial<Settings>)}>
      {label}
    </button>
  );

  return (
    <div className="reader-settings">
      <button type="button" className="pill" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Type size={16} aria-hidden="true" /> Text
      </button>
      {open ? (
        <div className="reader-settings-panel" role="group" aria-label="Reading settings">
          <p className="eyebrow">Size</p>
          <div className="flex flex-wrap gap-2">
            {option("size", "s", "Small")}
            {option("size", "m", "Medium")}
            {option("size", "l", "Large")}
            {option("size", "xl", "Huge")}
          </div>
          <p className="eyebrow">Typeface</p>
          <div className="flex flex-wrap gap-2">
            {option("face", "serif", "Book")}
            {option("face", "sans", "Clean")}
          </div>
          <p className="eyebrow">Page</p>
          <div className="flex flex-wrap gap-2">
            {option("theme", "night", "Night")}
            {option("theme", "sepia", "Paper")}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function RevealProse({ html }: { html: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const blocks = [...element.children] as HTMLElement[];
    const fold = window.innerHeight * 1.05;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    for (const block of blocks) {
      if (block.getBoundingClientRect().top < fold) continue;
      block.classList.add("reveal-block");
      observer.observe(block);
    }
    return () => observer.disconnect();
  }, [html]);
  return <div ref={root} className="prose-pcn reader-prose" data-reader-body dangerouslySetInnerHTML={{ __html: html }} />;
}

export function PageStrip({ pages, format, title }: { pages: (string | null)[]; format: string; title: string }) {
  return (
    <ol className={`page-strip page-strip-${format}`} data-reader-body>
      {pages.map((url, index) => (
        <li key={index}>
          {url ? <LazyPage url={url} alt={`${title}, page ${index + 1} of ${pages.length}`} eager={index < 2} /> : <p className="page-missing">Page {index + 1} could not load.</p>}
        </li>
      ))}
    </ol>
  );
}

function LazyPage({ url, alt, eager }: { url: string; alt: string; eager: boolean }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={`strip-page ${loaded ? "is-loaded" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        ref={(image) => { if (image?.complete && image.naturalWidth && !loaded) setLoaded(true); }}
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}
