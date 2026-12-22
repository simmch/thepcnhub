"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import styles from "./wrap-tide.module.css";

type Ripple = { x: number; y: number; radius: number; life: number };

export function WrapTide() {
  const source = useRef<HTMLAnchorElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      {mounted ? createPortal(<Waterfield source={source} />, document.body) : null}
      <Link ref={source} href="/wrap-up" className={styles.pool}>
        <span className={styles.rings} aria-hidden="true" />
        <span className={styles.shine} aria-hidden="true" />
        <p className={styles.eyebrow}>The year is still moving</p>
        <p className={styles.kicker}>2026</p>
        <h2>Step into the wrap-up.</h2>
        <p className={styles.copy}>
          72,170 messages. Forty-four slides. The arguments, the campaign, and the nights you were actually there.
        </p>
        <span className={styles.enter}>
          Enter <ArrowUpRight size={18} aria-hidden="true" />
        </span>
      </Link>
    </>
  );
}

function Waterfield({ source }: { source: RefObject<HTMLAnchorElement | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const context = element.getContext("2d");
    if (!context) return;

    const ripples: Ripple[] = [];
    const pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.42, tx: window.innerWidth * 0.5, ty: window.innerHeight * 0.42 };
    let frame = 0;
    let running = true;
    const fine = window.matchMedia("(pointer: fine)").matches;

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      element!.width = Math.floor(window.innerWidth * ratio);
      element!.height = Math.floor(window.innerHeight * ratio);
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function drop(x: number, y: number) {
      if (ripples.length > 14) ripples.shift();
      ripples.push({ x, y, radius: 8, life: 1 });
    }

    function fromSource() {
      const rect = source.current?.getBoundingClientRect();
      const width = window.innerWidth;
      const height = window.innerHeight;
      const sweep = (performance.now() / 40) % width;
      drop(sweep, height * (0.25 + (sweep / width) * 0.5));
      if (!rect || rect.bottom < 0 || rect.top > height) return;
      drop(rect.left + rect.width * 0.72, rect.top + rect.height * 0.55);
    }

    function draw() {
      if (!running) return;
      frame = requestAnimationFrame(draw);
      const width = window.innerWidth;
      const height = window.innerHeight;
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      context!.clearRect(0, 0, width, height);

      const glow = context!.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, Math.max(width, height) * 0.28);
      glow.addColorStop(0, "rgba(186, 224, 255, 0.7)");
      glow.addColorStop(0.45, "rgba(90, 150, 230, 0.28)");
      glow.addColorStop(1, "rgba(90, 150, 230, 0)");
      context!.fillStyle = glow;
      context!.fillRect(0, 0, width, height);

      const time = performance.now() / 1000;
      context!.lineWidth = 1.25;
      for (let band = 0; band < 5; band += 1) {
        context!.beginPath();
        context!.strokeStyle = `rgba(170, 214, 255, ${0.22 + band * 0.03})`;
        for (let x = 0; x <= width; x += 12) {
          const y = height * (0.18 + band * 0.16) + Math.sin(x * 0.012 + time * 0.7 + band) * (14 + band * 3);
          if (x === 0) context!.moveTo(x, y);
          else context!.lineTo(x, y);
        }
        context!.stroke();
      }

      for (let index = ripples.length - 1; index >= 0; index -= 1) {
        const ripple = ripples[index];
        ripple.radius += fine ? 2.4 : 3.2;
        ripple.life -= 0.008;
        if (ripple.life <= 0) {
          ripples.splice(index, 1);
          continue;
        }
        context!.beginPath();
        context!.strokeStyle = `rgba(214, 236, 255, ${ripple.life * 0.9})`;
        context!.lineWidth = 1.5 + ripple.life;
        context!.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
        context!.stroke();
      }
    }

    function point(event: PointerEvent) {
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      if (event.pointerType === "touch" || Math.hypot(event.movementX, event.movementY) > 18) drop(event.clientX, event.clientY);
    }

    resize();
    fromSource();
    frame = requestAnimationFrame(draw);
    const pulse = window.setInterval(fromSource, 1600);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", point, { passive: true });
    const onHide = () => {
      running = document.visibilityState === "visible";
      if (running) frame = requestAnimationFrame(draw);
      else cancelAnimationFrame(frame);
    };
    document.addEventListener("visibilitychange", onHide);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.clearInterval(pulse);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", point);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [source]);

  return <canvas ref={canvas} className={styles.field} aria-hidden="true" />;
}
