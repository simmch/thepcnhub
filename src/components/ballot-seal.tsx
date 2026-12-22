"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Group, MeshStandardMaterial } from "three";
import styles from "./ballot.module.css";

export type BallotPulse = {
  select: number;
  remove: number;
  save: number;
};

export const SLOTS = 8;
const VIEW = Math.tan(11 * Math.PI / 180) * 6.2;

function spanFor(aspect: number) {
  return Math.min(0.88, 11 / (2 * VIEW * aspect));
}
const idlePulse: BallotPulse = { select: 0, remove: 0, save: 0 };

export function figureHeight(aspect: number) {
  const gap = 2 * VIEW * aspect * spanFor(aspect) / SLOTS;
  const scale = Math.min(aspect > 4 ? 1.15 : 0.8, gap / 0.95);
  return `${scale * 1.64 / 2.4 * 100}%`;
}

export function slotLeft(i: number, aspect: number) {
  const span = spanFor(aspect);
  return `${(1 - span) / 2 * 100 + (i + 0.5) * span / SLOTS * 100}%`;
}

type ShelfState = { lit: number; capacity: number; pulse: BallotPulse };

export function BallotSeal({ lit, capacity, pulse = idlePulse }: { lit: number; capacity: number; pulse?: BallotPulse }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef<ShelfState>({ lit, capacity, pulse });
  const [live, setLive] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [aspect, setAspect] = useState(3);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new ResizeObserver(() => {
      if (el.clientWidth && el.clientHeight) setAspect(el.clientWidth / el.clientHeight);
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    state.current = { lit, capacity, pulse };
  }, [lit, capacity, pulse]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let stopped = false;
    let frame = 0;
    let dispose = () => {};

    const halt = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      dispose();
      dispose = () => {};
      setLive(false);
    };

    const start = () => {
      if (stopped || motion.matches) return;
      Promise.all([
        import("three"),
        import("three/examples/jsm/lights/RectAreaLightUniformsLib.js"),
        import("three/examples/jsm/environments/RoomEnvironment.js"),
        import("three/examples/jsm/postprocessing/EffectComposer.js"),
        import("three/examples/jsm/postprocessing/RenderPass.js"),
        import("three/examples/jsm/postprocessing/UnrealBloomPass.js"),
        import("three/examples/jsm/postprocessing/OutputPass.js"),
      ]).then(([T, { RectAreaLightUniformsLib }, { RoomEnvironment }, { EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }]) => {
        if (stopped || motion.matches || !el.isConnected) return;
        const probe = document.createElement("canvas").getContext("webgl2");
        if (!probe) return;
        probe.getExtension("WEBGL_lose_context")?.loseContext();

        const phone = matchMedia("(width < 64rem)").matches;
        const renderer = new T.WebGLRenderer({ canvas: el, antialias: true, powerPreference: "low-power" });
        renderer.setClearColor(0x070506, 1);
        renderer.toneMapping = T.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        RectAreaLightUniformsLib.init();

        const scene = new T.Scene();
        scene.background = new T.Color(0x070506);
        const pmrem = new T.PMREMGenerator(renderer);
        const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = env;
        scene.environmentIntensity = 0.55;

        const camera = new T.PerspectiveCamera(22, 3, 0.1, 60);
        const shelf = new T.Group();
        scene.add(shelf);

        const profile = [
          [0, 0], [0.34, 0], [0.34, 0.08], [0.22, 0.12], [0.2, 0.2], [0.1, 0.26], [0.08, 0.56],
          [0.15, 0.66], [0.2, 0.86], [0.17, 1.0], [0.11, 1.06], [0.12, 1.16], [0.08, 1.26], [0, 1.3],
        ].map(([x, y]) => new T.Vector2(x, y));
        const body = new T.LatheGeometry(profile, phone ? 28 : 40);
        const plinth = new T.BoxGeometry(0.78, 0.14, 0.6);
        const star = new T.OctahedronGeometry(0.12, 0);

        type Slot = { group: Group; mirror: Group; mat: MeshStandardMaterial; level: number; rise: number; x: number };
        const slots: Slot[] = [];
        const plinthMat = new T.MeshStandardMaterial({ color: 0x17120e, metalness: 0.4, roughness: 0.35 });
        for (let i = 0; i < SLOTS; i++) {
          const mat = new T.MeshStandardMaterial({ color: 0x6b4526, metalness: 1, roughness: 0.28, emissive: 0xffa53d, emissiveIntensity: 0 });
          const make = () => {
            const g = new T.Group();
            const figure = new T.Mesh(body, mat);
            figure.position.y = 0.14;
            const top = new T.Mesh(star, mat);
            top.position.y = 1.52;
            const base = new T.Mesh(plinth, plinthMat);
            base.position.y = 0.07;
            g.add(base, figure, top);
            return g;
          };
          const group = make();
          const mirror = make();
          mirror.scale.y = -1;
          shelf.add(group, mirror);
          slots.push({ group, mirror, mat, level: 0, rise: 0, x: 0 });
        }

        const sheen = document.createElement("canvas");
        sheen.width = 256;
        sheen.height = 64;
        const paint = sheen.getContext("2d");
        if (paint) {
          paint.fillStyle = "#060403";
          paint.fillRect(0, 0, 256, 64);
          const glow = paint.createRadialGradient(128, 30, 4, 128, 30, 120);
          glow.addColorStop(0, "#2e1b0b");
          glow.addColorStop(0.5, "#140c06");
          glow.addColorStop(1, "#060403");
          paint.fillStyle = glow;
          paint.fillRect(0, 0, 256, 64);
        }
        const floorMap = new T.CanvasTexture(sheen);
        floorMap.colorSpace = T.SRGBColorSpace;
        const floorMat = new T.MeshBasicMaterial({ map: floorMap, transparent: true, opacity: 0.86 });
        const floor = new T.Mesh(new T.PlaneGeometry(80, 12), floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.z = 2;
        scene.add(floor);

        const warm = new T.RectAreaLight(0xffb85a, 5, 14, 3);
        warm.position.set(-6, 3, 4);
        warm.lookAt(-1.5, 0.6, 0);
        const ember = new T.RectAreaLight(0xff6a3a, 4, 14, 3);
        ember.position.set(6, 3, 4);
        ember.lookAt(1.5, 0.6, 0);
        const key = new T.DirectionalLight(0xfff1d6, 2.2);
        key.position.set(0, 5, 6);
        const sweepLight = new T.PointLight(0xffd79a, 0, 4.5, 1.6);
        sweepLight.position.set(0, 1.2, 1.4);
        scene.add(warm, ember, key, sweepLight);

        const composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));
        const bloom = new UnrealBloomPass(new T.Vector2(256, 64), 0.35, 0.5, 0.82);
        composer.addPass(bloom);
        composer.addPass(new OutputPass());

        let halfWidth = 4;
        const layout = () => {
          const w = el.clientWidth;
          const h = el.clientHeight;
          if (!w || !h) return;
          renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75));
          renderer.setSize(w, h, false);
          composer.setPixelRatio(renderer.getPixelRatio());
          composer.setSize(w, h);
          camera.aspect = w / h;
          const distance = 6.2;
          camera.position.set(0, 1.2, distance);
          camera.lookAt(0, 1.0, 0);
          camera.updateProjectionMatrix();
          halfWidth = Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * distance * camera.aspect;
          const span = spanFor(camera.aspect);
          const gap = halfWidth * 2 * span / SLOTS;
          const scale = Math.min(camera.aspect > 4 ? 1.15 : 0.8, gap / 0.95);
          slots.forEach((slot, i) => {
            slot.x = -halfWidth * span + gap * (i + 0.5);
            slot.group.position.x = slot.mirror.position.x = slot.x;
            slot.group.scale.set(scale, scale, scale);
            slot.mirror.scale.set(scale, -scale, scale);
          });
          warm.width = ember.width = halfWidth * 1.6;
          composer.render();
        };
        const size = new ResizeObserver(layout);
        size.observe(el);

        let visible = true;
        const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
        observer.observe(el);

        const lost = (event: Event) => {
          event.preventDefault();
          halt();
        };
        el.addEventListener("webglcontextlost", lost);

        const seen = { ...state.current.pulse };
        let sweepAt = -1e9;
        let sweepFrom = 0;
        let saveAt = -1e9;
        let prev = 0;
        let clock = 0;

        const draw = (now: number) => {
          frame = requestAnimationFrame(draw);
          if (!visible || document.hidden) return;
          if (now - prev < 32) return;
          const dt = Math.min(0.06, (now - prev) / 1000 || 0.03);
          prev = now;
          clock += dt;
          const { lit: count, capacity: cap, pulse: next } = state.current;

          if (next.select !== seen.select) {
            seen.select = next.select;
            sweepAt = now;
            sweepFrom = slots[Math.max(0, Math.min(SLOTS - 1, count - 1))].x;
            slots[Math.max(0, count - 1)].rise = 1;
          }
          if (next.save !== seen.save) {
            seen.save = next.save;
            saveAt = now;
          }
          seen.remove = next.remove;

          const sweepT = (now - sweepAt) / 450;
          const saveT = (now - saveAt) / 900;
          const saving = saveT >= 0 && saveT < 1.4;
          const sweeping = sweepT >= 0 && sweepT < 1;
          const idleX = ((clock % 6) / 6) * 2 - 1;

          slots.forEach((slot, i) => {
            const target = i < count ? 1 : 0;
            const rate = target > slot.level ? 0.35 : 0.22;
            slot.level += (target - slot.level) * rate;
            slot.rise *= 0.9;
            let flash = 0;
            if (sweeping) flash += Math.max(0, 1 - Math.abs(Math.abs(slot.x - sweepFrom) - sweepT * halfWidth * 2) / 0.9) * 0.9;
            if (saving && i < count) {
              const local = saveT * 1.4 - i / SLOTS * 0.6;
              flash += Math.max(0, Math.sin(Math.min(1, Math.max(0, local)) * Math.PI)) * 1.3;
            }
            const idle = Math.max(0, 1 - Math.abs(slot.x / halfWidth - idleX) * 3) * 0.25;
            const usable = i < cap ? 1 : 0.22;
            const base = 0.35 + 0.65 * slot.level;
            slot.mat.color.setRGB(0.42 * usable + 0.58 * slot.level, (0.27 * usable + 0.45 * slot.level) * base + 0.02, 0.15 * usable * base + 0.12 * slot.level);
            slot.mat.emissiveIntensity = slot.level * 0.42 + flash + idle * (0.4 + slot.level);
            const y = slot.rise * 0.07 + slot.level * 0.02;
            slot.group.position.y = y;
            slot.mirror.position.y = -y;
            slot.group.rotation.y = 0.35 * Math.sin(clock * 0.4 + i * 0.7);
            slot.mirror.rotation.y = slot.group.rotation.y;
          });

          const saveBeat = saving ? Math.sin(Math.min(1, saveT) * Math.PI) : 0;
          const sweepBeat = sweeping ? Math.sin(sweepT * Math.PI) : 0;
          bloom.strength = 0.35 + 0.25 * Math.max(sweepBeat, saveBeat);
          warm.intensity = 5 + 4 * saveBeat;
          ember.intensity = 4 + 3.5 * saveBeat;
          floorMat.opacity = 0.8 - 0.18 * saveBeat;
          sweepLight.position.x = idleX * halfWidth;
          sweepLight.intensity = 3.2 + 4 * sweepBeat;
          const drift = T.MathUtils.degToRad(Math.sin(clock * 0.06) * 3);
          camera.position.x = Math.sin(drift) * 6.2;
          camera.position.z = Math.cos(drift) * 6.2;
          camera.lookAt(0, 1.0, 0);
          composer.render();
        };

        layout();
        frame = requestAnimationFrame(draw);
        setLive(true);

        dispose = () => {
          cancelAnimationFrame(frame);
          size.disconnect();
          observer.disconnect();
          el.removeEventListener("webglcontextlost", lost);
          body.dispose();
          plinth.dispose();
          star.dispose();
          floor.geometry.dispose();
          floorMat.dispose();
          floorMap.dispose();
          plinthMat.dispose();
          slots.forEach((slot) => slot.mat.dispose());
          env.dispose();
          pmrem.dispose();
          composer.dispose();
          renderer.dispose();
        };
      }).catch(() => setLive(false));
    };

    const onMotion = () => {
      halt();
      if (!motion.matches) start();
    };
    motion.addEventListener("change", onMotion);
    const idle = window.requestIdleCallback ?? ((cb: IdleRequestCallback) => window.setTimeout(() => cb({ didTimeout: false, timeRemaining: () => 0 }), 120));
    const idleId = idle(() => start(), { timeout: 600 });

    return () => {
      stopped = true;
      halt();
      motion.removeEventListener("change", onMotion);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idleId as number);
      else window.clearTimeout(idleId as number);
    };
  }, []);

  return (
    <div className={styles.shelf} ref={box} data-live={live ? "true" : undefined} aria-hidden="true">
      <div className={styles.still}>
        <picture>
          <source media="(width >= 64rem)" srcSet="/images/ballot-shelf-wide.webp" />
          <source media="(height < 42rem)" srcSet="/images/ballot-shelf-short.webp" />
          <img src="/images/ballot-shelf.webp" alt="" />
        </picture>
        {Array.from({ length: SLOTS }, (_, i) => (
          <span key={i} data-lit={i < lit || undefined} data-closed={i >= capacity || undefined}
            style={{ left: slotLeft(i, aspect), height: figureHeight(aspect) } as CSSProperties} />
        ))}
      </div>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
