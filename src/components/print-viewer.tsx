"use client";

import { useRef, useState, type ReactNode } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";

export function PrintViewer({ width, height, children }: {
  width: number;
  height: number;
  children: ReactNode;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const Icon = zoomed ? ZoomOut : ZoomIn;

  function zoom(x = 0.5, y = 0.5) {
    const box = viewport.current;
    if (!box) return;
    setZoomed(!zoomed);
    if (zoomed) return;
    requestAnimationFrame(() => {
      box.scrollLeft = x * box.scrollWidth - box.clientWidth / 2;
      box.scrollTop = y * box.scrollHeight - box.clientHeight / 2;
    });
  }

  return (
    <div
      className="mx-auto w-full min-w-0"
      style={{ maxWidth: `${(67 * width) / height}svh` }}
      onKeyDown={(event) => {
        const box = viewport.current;
        if (!zoomed || !box) return;
        if (event.key === "Escape") setZoomed(false);
        const dx = Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft");
        const dy = Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp");
        if (dx || dy) {
          event.preventDefault();
          box.scrollBy(dx * box.clientWidth / 5, dy * box.clientHeight / 5);
        }
      }}
    >
      <div
        ref={viewport}
        className="overflow-auto [scrollbar-width:thin]"
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        <button
          type="button"
          className={`block max-w-none focus-visible:outline-offset-[-4px] ${zoomed ? "w-[240%] cursor-zoom-out" : "w-full cursor-zoom-in"}`}
          onClick={(event) => {
            if (event.detail === 0) return zoom();
            const bounds = event.currentTarget.getBoundingClientRect();
            zoom((event.clientX - bounds.left) / bounds.width, (event.clientY - bounds.top) / bounds.height);
          }}
          onPointerMove={(event) => {
            const box = viewport.current;
            if (!zoomed || !box || event.pointerType !== "mouse" || event.buttons) return;
            const bounds = box.getBoundingClientRect();
            box.scrollLeft = (event.clientX - bounds.left) / bounds.width * (box.scrollWidth - box.clientWidth);
            box.scrollTop = (event.clientY - bounds.top) / bounds.height * (box.scrollHeight - box.clientHeight);
          }}
        >
          <span className="sr-only">{zoomed ? "Zoom out of " : "Zoom into "}</span>
          {children}
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
        <button type="button" onClick={() => zoom()} className="text-link">
          <Icon size={18} aria-hidden="true" /> {zoomed ? "Zoom out" : "Zoom in"}
        </button>
        {zoomed && <p className="text-sm text-muted">Pan or use the arrow keys</p>}
      </div>
    </div>
  );
}
