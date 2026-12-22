import { BufferGeometry, Float32BufferAttribute, ShaderMaterial, Vector3 } from "three";

// Bent, rounded billets. The extra profile loops turn the polished corners
// into the two flat cut ends rather than leaving a tube open.
export function arcGeometry(radius: number, width: number, depth: number) {
  const geometry = new BufferGeometry();
  const vertices: number[] = [];
  const coords: number[] = [];
  const indices: number[] = [];
  const steps = 144;
  const sides = 32;
  const bevel = Math.min(width * 0.33, 0.026);
  const profile = (v: number) => Math.sign(v) * Math.abs(v) ** 0.62;
  for (let i = -4; i <= steps + 4; i++) {
    const u = Math.max(0, Math.min(1, i / steps));
    const end = Math.max(-i, i - steps, 0);
    const round = Math.sin(Math.min(3, end) * Math.PI / 6);
    const trim = (1 - Math.cos(Math.min(3, end) * Math.PI / 6)) * bevel;
    const theta = (u * 1.52 - 0.26) * Math.PI + (i < 0 ? -1 : 1) * round * bevel / radius;
    const wave = 0.07 * Math.sin(2 * theta - radius * 0.88);
    for (let j = 0; j < sides; j++) {
      const v = j / sides * Math.PI * 2;
      const x = end === 4 ? 0 : profile(Math.cos(v)) * (width - trim);
      const z = end === 4 ? 0 : profile(Math.sin(v)) * (depth - trim);
      vertices.push((radius + x) * Math.cos(theta), (radius + x) * Math.sin(theta), z + wave);
      coords.push(u, z / depth);
      if (i === steps + 4) continue;
      const a = (i + 4) * sides + j;
      const b = (i + 4) * sides + ((j + 1) % sides);
      indices.push(a, a + sides, b, b, a + sides, b + sides);
    }
  }
  geometry.setIndex(indices);
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(coords, 2));
  geometry.computeVertexNormals();
  return geometry;
}

export type SignalLight = {
  tint: { value: Vector3 };
  sweep: { value: number };
  origin: { value: Vector3 };
  time: { value: number };
};

export function alloy(light: SignalLight, enamel: number, engraved = false) {
  return new ShaderMaterial({
    uniforms: { ...light, enamel: { value: enamel }, engraved: { value: engraved } },
    vertexShader: `
      varying vec3 vNormal, vEye;
      varying vec2 vUv;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.);
        vEye = -p.xyz;
        vNormal = normalMatrix * normal;
        vUv = uv;
        gl_Position = projectionMatrix * p;
      }
    `,
    fragmentShader: `
      uniform vec3 tint, origin;
      uniform float enamel, sweep, time;
      uniform bool engraved;
      varying vec3 vNormal, vEye;
      varying vec2 vUv;

      // Analytic studio panorama. Long, narrow softboxes give the bevels
      // a continuous reflected horizon even as the camera crosses the arc.
      float softbox(float d, float width, float fade) {
        return 1. - smoothstep(width, width + fade, abs(d));
      }
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vEye);
        vec3 r = reflect(-v, n);
        float edge = pow(1. - clamp(dot(n, v), 0., 1.), 3.);
        float key = r.y + 0.31 * r.x - 0.16 * r.z;
        float fill = r.x - 0.49 * r.z + 0.12 * r.y;
        float rim = r.y * 0.77 - r.x * 0.5 + r.z * 0.32;
        float high = softbox(key - 0.41, 0.023, 0.16) + softbox(key - 0.60, 0.003, 0.016);
        high += softbox(fill + 0.55, 0.014, 0.06) * 0.83;
        high += softbox(rim + 0.45, 0.01, 0.04) * 0.9;
        float lit = 0.1 + 0.65 * softbox(key - 0.53, 0.06, 0.44)
          + 0.52 * softbox(fill - 0.89, 0.08, 0.33)
          + 0.65 * softbox(rim + 0.64, 0.075, 0.23);
        float varnish = clamp(enamel, 0., 1.);
        vec3 silver = mix(vec3(0.8, 0.85, 0.91), vec3(0.97, 0.97, 1.), n.y * 0.5 + 0.5);
        vec3 metal = mix(silver, tint, varnish);
        float prism = 0.5 + 0.5 * sin(5. * rim + 0.3 * time);
        vec3 reflected = mix(tint, mix(tint.gbr, vec3(0.86, 0.92, 1.), 0.8), prism * 0.36);
        vec3 col = metal * lit * (1. - 0.33 * varnish);
        col += reflected * (0.11 + 0.37 * varnish) * softbox(r.y + 0.22, 0.1, 0.59);
        col += mix(silver, tint, 0.64 * varnish) * high;
        col += 0.37 * edge * mix(tint, silver, 0.63);
        col += (tint + 0.35) * softbox(fill - 0.04, 0.005, 0.033) * 0.62;
        if (engraved) {
          float groove = abs(abs(vUv.y) - 0.63);
          float aa = max(0.001, fwidth(vUv.y));
          float edgeLine = 1. - smoothstep(0.018, 0.018 + aa, groove);
          col *= 1. - edgeLine * 0.65;
          float tick = fract(vUv.x * 144.);
          float index = softbox(tick - 0.5, 0.045, 0.05) * softbox(vUv.y + 0.41, 0.065, 0.02);
          col += index * 0.45 * (1. - smoothstep(0.003, 0.008, fwidth(vUv.x)));
        }
        // Phase follows distance from the moving transmitter, so the pressure
        // wave travels across the band stack in order, even mid-turn.
        float front = distance(-vEye, origin) - (0.21 + 2.32 * sweep);
        col += (tint + 0.46) * (softbox(front, 0.006, 0.14) * 0.85
          + softbox(front + 0.16, 0.003, 0.027) * 0.5);
        // The positive out-of-range values designate light conducting trim.
        if (enamel > 1.) col += tint * 0.64 + 0.15;
        float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584))));
        // Soft shoulder retains channel detail in overlapping strip highlights.
        col = min(col, 0.55) + 0.45 * (1. - exp(-max(col - 0.55, 0.) * 2.22));
        gl_FragColor = vec4(col + (grain - 0.5) * 0.018, 1.);
      }
    `,
  });
}
