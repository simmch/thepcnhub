import {
  ConeGeometry, Group, MathUtils, Mesh, PerspectiveCamera, Scene, SphereGeometry,
  Vector3, WebGLRenderer, BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial,
  AdditiveBlending,
} from "three";
import { alloy, arcGeometry, type SignalLight } from "./signal-material";

const clamp = MathUtils.clamp;

// Dust caught in the light on a tilted orbit. Depth testing lets the
// trail disappear behind the curved pieces as they fan apart.
function filament(light: SignalLight) {
  const vertices: number[] = [];
  const sizes: number[] = [];
  for (let i = 0; i < 1050; i++) {
    const theta = i * 2.39996;
    const spread = i < 720 ? 0.012 : 0.55;
    const r = 2.05 + Math.sin(i * 36.179) * spread;
    vertices.push(r * Math.cos(theta), spread * Math.sin(i * 74.43), r * Math.sin(theta));
    sizes.push(i % 43 === 0 ? 5.2 : 0.7 + (i % 9) / 7);
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geo.setAttribute("size", new Float32BufferAttribute(sizes, 1));
  return new Points(geo, new ShaderMaterial({
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    uniforms: { ...light },
    vertexShader: `
      attribute float size;
      varying float power;
      uniform float time, sweep;
      void main() {
        float wave = 1. - smoothstep(0., 0.52, abs(2.45 * sweep - length(position)));
        vec4 p = modelViewMatrix * vec4(position * (1. + 0.04 * wave), 1.);
        power = 0.55 + 0.3 * sin(2. * time + position.z * 8.) + 0.44 * wave;
        gl_Position = projectionMatrix * p;
        gl_PointSize = max(1., size * 10. / -p.z);
      }
    `,
    fragmentShader: `
      uniform vec3 tint;
      varying float power;
      void main() {
        float falloff = 1. - smoothstep(0., 0.5, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(mix(tint, vec3(1.), 0.42), power * falloff);
      }
    `,
  }));
}

export function mountSignal(canvas: HTMLCanvasElement, frame: HTMLElement, initial: number) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 30);
  const light = {
    tint: { value: new Vector3() }, origin: { value: new Vector3() },
    time: { value: 0 }, sweep: { value: 2 },
  };
  const chrome = alloy(light, 0.13);
  const lacquer = alloy(light, 0.96, true);
  const enamel = alloy(light, 0.92);
  const trim = alloy(light, 1.15);
  const silver = alloy(light, 0.19, true);

  const sculpture = new Group();
  const stream = filament(light);
  scene.add(sculpture, stream);

  // The three open arcs and circular transmitter come from PCN's mark.
  // Each arc has a solid spine, six separated leaves and an inlaid rim.
  const bands = [0.73, 1.14, 1.56].map((radius, i) => {
    const band = new Group();
    sculpture.add(band);
    const body = new Mesh(arcGeometry(radius, 0.137, 0.147), i === 1 ? silver : lacquer);
    const edge = new Mesh(arcGeometry(radius + 0.088, 0.012, 0.012), chrome);
    edge.position.z = 0.15;
    const wire = new Mesh(arcGeometry(radius - 0.123, 0.013, 0.015), trim);
    wire.position.z = 0.133;
    band.add(body, edge, wire);
    const leaf = arcGeometry(radius, 0.107, 0.016);
    const leaves = Array.from({ length: 6 }, (_, j) => {
      const page = new Mesh(leaf, j === 5 || j % 3 === 0 ? silver : lacquer);
      page.position.z = -0.175 - j * 0.052;
      band.add(page);
      return page;
    });
    return { band, leaves };
  });

  const core = new Mesh(new SphereGeometry(0.405, 64, 48), chrome);
  const transmitter = new Group();
  const prism = new Mesh(new ConeGeometry(0.73, 0.95, 3, 1, false, 0), enamel);
  const base = new Mesh(new ConeGeometry(0.764, 0.99, 3, 1, false, 0), chrome);
  base.position.y = -0.08;
  transmitter.add(prism, base);
  sculpture.add(core, transmitter);

  let target = initial, angle = initial;
  let mouseX = 0, mouseY = 0, x = 0, y = 0;
  let scroll = 0, scrollTarget = 0;
  let sweep = 0, impulse = 0, held = false;
  let visible = true, alive = true;
  let raf = 0, last = 0, elapsed = 0;
  const blue = new Vector3(0.042, 0.235, 1);
  const violet = new Vector3(0.84, 0.34, 1);
  const amber = new Vector3(1, 0.5, 0.105);

  function draw(now: number) {
    raf = 0;
    if (!visible || !alive || document.hidden || context?.isContextLost()) return;
    const dt = Math.min(0.05, (now - last) * 0.001);
    last = now;
    const still = motion.matches;
    const damp = (from: number, to: number, rate: number) => still ? to : MathUtils.damp(from, to, rate, dt);
    angle = damp(angle, target, held ? 28 : 8);
    x = damp(x, still ? 0 : mouseX, 8);
    y = damp(y, still ? 0 : mouseY, 8);
    scroll = damp(scroll, still ? 0 : scrollTarget, 6);
    impulse = damp(impulse, 0, 3.5);
    sweep = still ? 1 : Math.min(1, sweep + dt * 0.91);
    elapsed += still ? 0 : dt;
    const pulse = Math.sin(sweep * Math.PI);
    const position = MathUtils.euclideanModulo(angle, 3);
    const art = Math.max(0, 1 - Math.abs(position - 1));
    const awards = Math.max(0, 1 - Math.abs(position - 2));
    const stories = 1 - art - awards;
    const turn = Math.sin(angle * Math.PI) ** 2;

    light.time.value = elapsed;
    light.sweep.value = held ? turn * 0.62 : sweep;
    light.tint.value.copy(blue).multiplyScalar(stories).addScaledVector(violet, art).addScaledVector(amber, awards);
    sculpture.rotation.set(
      -0.20 * stories + 0.32 * art - y * 0.28 + scroll * 0.48,
      -0.54 * stories + x * 0.42 - 0.16 * awards + 0.86 * turn + impulse * 0.24,
      -0.34 * stories + 0.45 * art + 0.08 * x - 0.34 * scroll,
      "ZXY",
    );
    sculpture.scale.setScalar(0.91 * stories + 0.76 * art + 0.77 * awards - turn * 0.075 + scroll * 0.035);
    sculpture.position.y = 0.075 * stories - 0.095 * art + 0.012 * awards + scroll * 0.15;
    bands.forEach(({ band, leaves }, i) => {
      const offset = i - 1;
      const resonance = Math.exp(-((sweep * 7 - (2 + i)) ** 2));
      band.rotation.set(
        stories * (offset * 0.103) + art * (1.07 + offset * 0.23) - awards * 0.3,
        offset * (0.085 + 0.19 * art) + turn * 0.73 * offset,
        stories * offset * -0.066 + art * i * 1.81 + awards * Math.PI + pulse * offset * 0.115,
        "ZXY",
      );
      band.position.set(art * offset * 0.26, awards * (0.58 + offset * 0.16), -offset * 0.08 + 0.21 * resonance);
      band.scale.set(1 + art * 0.2 - awards * 0.22, 1 - awards * 0.1, 1);
      leaves.forEach((page, j) => {
        const f = j / leaves.length;
        page.rotation.z = f * (-0.14 * stories + 0.68 * art - 0.13 * awards + turn * offset + resonance * 0.3);
        page.position.z = -0.18 - j * (0.052 + 0.018 * stories + 0.024 * pulse + turn * 0.04);
      });
    });
    core.position.set(0, awards * 0.57, 0.1 + pulse * 0.13);
    core.scale.setScalar(1 + art * 0.34 + awards * 0.15);
    camera.updateMatrixWorld();
    core.getWorldPosition(light.origin.value).applyMatrix4(camera.matrixWorldInverse);
    transmitter.position.set(0, -1.136 - awards * 0.08, 0.03);
    transmitter.scale.setScalar(1 - art * 0.999 + awards * 0.12);
    transmitter.rotation.y = 0.21 + 0.68 * x + 0.98 * turn;
    stream.rotation.set(0.24 - 0.16 * y, elapsed * 0.085 + angle * 1.25, 0.55 - awards * 0.58, "ZXY");
    renderer.render(scene, camera);
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
    if (!still && (
      sweep < 1 || impulse > 0.002 || Math.abs(angle - target) > 0.0004 ||
      Math.abs(x - mouseX) + Math.abs(y - mouseY) + Math.abs(scroll - scrollTarget) > 0.001
    )) wake();
  }

  function wake() {
    if (!raf && alive && visible && !document.hidden) raf = requestAnimationFrame(draw);
  }
  function updateScroll() {
    if (!visible) return;
    const rect = frame.getBoundingClientRect();
    scrollTarget = clamp(-rect.top / rect.height, 0, 1);
    wake();
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(2, Math.max(1.5, window.devicePixelRatio), Math.sqrt(1650000 / (w * h))));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = 7.8 / Math.min(1.05, camera.aspect);
    camera.updateProjectionMatrix();
    updateScroll();
  }
  function lost(event: Event) {
    event.preventDefault();
    delete canvas.dataset.ready;
  }
  const resizeObserver = new ResizeObserver(resize);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) updateScroll();
  });
  observer.observe(frame);
  resizeObserver.observe(canvas);
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("scroll", updateScroll, { passive: true });
  motion.addEventListener("change", wake);
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", wake);
  resize();
  return {
    point(a: number, b: number) {
      mouseX = a;
      mouseY = b;
      if (!motion.matches) wake();
    },
    rotate(next: number, dragging: boolean) {
      if (dragging && motion.matches) return;
      target = next;
      held = dragging;
      if (!held) {
        impulse = 1;
        sweep = 0;
      }
      wake();
    },
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      observer.disconnect();
      window.removeEventListener("scroll", updateScroll);
      document.removeEventListener("visibilitychange", wake);
      motion.removeEventListener("change", wake);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", wake);
      const shapes = new Set<BufferGeometry>();
      scene.traverse((item) => {
        if (item instanceof Mesh || item instanceof Points) shapes.add(item.geometry);
      });
      shapes.forEach((geo) => geo.dispose());
      [chrome, silver, lacquer, enamel, trim, stream.material].forEach((material) => material.dispose());
      renderer.dispose();
    },
  };
}
