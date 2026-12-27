// fold.js: folded paper in real 3D. Flat facets, creases that catch the light, and a back of another colour. The floor is y = 0.
import * as T from './three.js';
const { sin, cos, PI, max, min, hypot } = Math; let sd = 31; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; export const rnd = (a = 0, b = 1) => a + (b - a) * R();
export const stage = new T.Scene(); await document.fonts.load('800 40px Poppins');
// ---- paper: fibres, and one shader for the back and the creases ----
const fibre = (() => { const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = '#d9d9d9'; g.fillRect(0, 0, n, n); for (let i = 0; i < 9000; i++) { const l = R() < 0.5; g.strokeStyle = l ? `rgba(255,255,255,${rnd(0.05, 0.3)})` : `rgba(90,90,90,${rnd(0.03, 0.16)})`; g.lineWidth = rnd(0.4, 1.4); const x = R() * n, y = R() * n, a = R() * 7, L = rnd(3, 16); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a) * L / 2 + rnd(-3, 3), y + sin(a) * L / 2, x + cos(a) * L, y + sin(a) * L); g.stroke(); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; })();
export function paper(color, { back = '#f7f2e8', glow = 0, rough = 0.82, crease = 0.3 } = {}) {
  const m = new T.MeshStandardMaterial({ color, map: fibre, bumpMap: fibre, bumpScale: 0.9, roughness: rough, side: T.DoubleSide, flatShading: true, emissive: glow ? color : '#000', emissiveIntensity: glow }); m.shadowSide = T.DoubleSide;
  m.onBeforeCompile = (s) => { s.uniforms.uBack = { value: new T.Color(back) }; s.uniforms.uCrease = { value: crease };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 edge; varying vec3 vEdge;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEdge = edge;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vEdge; uniform vec3 uBack; uniform float uCrease;').replace('#include <color_fragment>', `#include <color_fragment>
      if (!gl_FrontFacing) diffuseColor.rgb = uBack * texture2D(map, vMapUv).rgb; diffuseColor.rgb *= 1.16; float e = min(vEdge.x, min(vEdge.y, vEdge.z)), w = max(fwidth(e), 0.006);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.5 + 0.5, uCrease * (1.0 - smoothstep(0.006, 0.006 + w * 1.3, e))); diffuseColor.rgb *= 1.0 - 0.1 * (1.0 - smoothstep(0.02, 0.16, e));`); }; return m;
}
/** Triangles of flat faces, with the distance to each crease. faces: lists of points [x, y, z] */
function shape(faces) {
  const p = [], uv = [], ed = []; for (const f of faces) for (let i = 1; i < f.length - 1; i++) {
    const t = [f[0], f[i], f[i + 1]].map((k) => new T.Vector3(...k)), u = t[1].clone().sub(t[0]), n = u.clone().cross(t[2].clone().sub(t[0])), area = n.length(); n.normalize(); u.normalize(); const v = n.clone().cross(u);
    const real = [true, i === f.length - 2, i === 1], H = [t[1].distanceTo(t[2]), t[2].distanceTo(t[0]), t[0].distanceTo(t[1])].map((l) => area / max(l, 1e-6));
    t.forEach((q, k) => { p.push(q.x, q.y, q.z); uv.push(q.dot(u) * 0.55 + n.x, q.dot(v) * 0.55 + n.y); ed.push(...[0, 1, 2].map((j) => real[j] ? (j === k ? H[j] : 0) : 9)); });
  } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('edge', new T.Float32BufferAttribute(ed, 3)); g.computeVertexNormals(); return g;
}
const mesh = (g, mat) => { const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
/** Any folded shape. points: [x, y, z]. faces: lists of 3 or more points, counter-clockwise seen from the printed side */
export const sheet = (points, faces, mat) => mesh(shape(faces.map((f) => f.map((k) => points[k]))), mat);

// ---- a flat sheet that really folds ----
/** Sheet of w x h, centred, facing you. steps: [x1, y1, x2, y2, angle]: folds what is to the left of the line from 1 to 2.
    angle: PI folds it flat to the front, -PI behind. Only the last step may stop half way.
    Returns a mesh with .fold(k): 0 is flat, 1 the first fold done, 1.5 half way through the second */
export function folding(w, h, steps, mat, { diamond = false } = {}) {
  const r = diamond ? [[0, -h / 2, 0], [w / 2, 0, 0], [0, h / 2, 0], [-w / 2, 0, 0]] : [[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0]], m = mesh(shape([r]), mat); m.steps = steps.length; let last = 0;
  m.fold = (k) => {
    k = max(0, min(steps.length, k)); if (k === last) return m; last = k; let P = [r];
    for (let n = 0; n < k; n++) {
      const [x, y, X, Y, a = PI] = steps[n], q = min(1, k - n), e = a * q * q * (3 - 2 * q), L = hypot(X - x, Y - y), ux = (X - x) / L, uy = (Y - y) / L, side = (p) => (p[0] - x) * -uy + (p[1] - y) * ux, z = P.flat().map((p) => p[2]), up = a > 0, z0 = Math.abs(a) < PI ? (up ? min(...z) : max(...z)) : up ? max(...z) + 0.004 : min(...z) - 0.004, c = cos(e), s = sin(e), N = [];
      for (const f of P) { const A = [], B = []; f.forEach((p, i) => { const o = f[(i + 1) % f.length], d = side(p), g = side(o); if (d >= -1e-6) A.push(p); if (d <= 1e-6) B.push(p); if ((d > 1e-6 && g < -1e-6) || (d < -1e-6 && g > 1e-6)) { const t = d / (d - g), v = p.map((_, j) => p[j] + (o[j] - p[j]) * t); A.push(v); B.push(v); } }); if (B.length > 2 && B.some((p) => side(p) < -1e-6)) N.push(B); if (A.length > 2 && A.some((p) => side(p) > 1e-6)) N.push(A.map((p) => { const d = side(p), u = p[2] - z0, D = d * c - u * s; return [p[0] - uy * (D - d), p[1] + ux * (D - d), z0 + d * s + u * c]; })); }
      P = N; if (k - n >= 1 && Math.abs(a) >= PI) { const Z = [...new Set(P.map((f) => f[0][2].toFixed(4)))].map(Number).sort((i, j) => i - j); P = P.map((f) => { const l = Z.indexOf(Number(f[0][2].toFixed(4))) * 0.008; return f.map((p) => [p[0], p[1], l]); }); }   // press the layers together
    }
    m.geometry.dispose(); m.geometry = shape(P); return m;
  }; return m;
}
/** Folds to use with folding(size, size, FOLDS.x, mat, { diamond: true }), for a size of 2. Multiply them with scaled() */
export const FOLDS = {
  crane: [[-1, 0, 1, 0, -PI], [0, 1, 0, -1], [0, 0, -0.5, -0.5]],
  fox: [[1, 0, -1, 0, -PI], [-1, 0.56, 1, 0.56, -PI], [0.839, 0.545, 0, 0, -PI], [0, 0, -0.839, 0.545, -PI]],
  dog: [[-1, 0, 1, 0, -PI], [0.35, 0, 1.179, -0.559], [-1.179, -0.559, -0.35, 0], [0.4, -0.8, -0.4, -0.8]],
};
export const scaled = (steps, s) => steps.map(([a, b, c, d, e]) => [a * s, b * s, c * s, d * s, e ?? PI]);
/** A map folded in n strips, hanging from its top edge. .open(k): 0 folded, 1 flat */
export function curtain(w, h, n, mat) { const m = mesh(shape([[[0, 0, 0], [1, 0, 0], [0, 1, 0]]]), mat), H = h / n; let last = -1; m.open = (k) => { if (k === last) return m; last = k; const a = (1 - k) * 1.5 + 0.05, V = [], F = []; for (let i = 0; i <= n; i++) V.push([-i * H * cos(a), i % 2 ? H * sin(a) : 0]); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const x = -w / 2 + j * w / 4, X = x + w / 4; F.push([[x, ...V[i + 1]], [X, ...V[i + 1]], [X, ...V[i]], [x, ...V[i]]]); } m.geometry.dispose(); m.geometry = shape(F); return m; }; return m.open(0); }
/** Round pleated fan: sun, moon, flower. .open(k) */
export function fan(r, n, mat, deep = 0.42) { const m = mesh(shape([[[0, 0, 0], [1, 0, 0], [0, 1, 0]]]), mat); let last = -1; m.open = (k) => { if (k === last) return m; last = k; const F = [], q = (i) => { const a = PI / 2 + i * PI / n * max(0.02, k); return [cos(a) * r, sin(a) * r, i % 2 ? r * deep : 0]; }; for (let i = 0; i < n * 2; i++) F.push([[0, 0, r * deep * 0.25], q(i), q(i + 1)]); m.geometry.dispose(); m.geometry = shape(F); return m; }; return m.open(1); }

/** Skin over rings of points, all with the same number of points. cap: closes the ends */
export function skin(rings, mat, cap = true) { const n = rings[0].length, P = rings.flat(), F = []; for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; F.push([a, b, b + n], [a, b + n, a + n]); } if (cap) { F.push(rings[0].map((_, i) => n - 1 - i)); F.push(rings[0].map((_, i) => (rings.length - 1) * n + i)); } return sheet(P, F, mat); }
export const add = (o, x = 0, y = 0, z = 0, parent = stage) => { o.position.set(x, y, z); parent.add(o); return o; };
export const group = (x = 0, y = 0, z = 0, parent = stage) => add(new T.Group(), x, y, z, parent);
/** Pleated cone, like a skirt: n pleats */
export function pleats(r0, r1, h, n, mat, dip = 0.7) { const a = [], b = []; for (let i = 0; i < n * 2; i++) { const t = i * PI / n, k = i % 2 ? dip : 1; a.push([cos(t) * r0 * k, i % 2 ? h * 0.05 : 0, -sin(t) * r0 * k]); b.push([cos(t) * r1 * k, h, -sin(t) * r1 * k]); } return skin([a, b], mat, false); }
export function tree(h, mat, tiers = 4, n = 8) { const g = new T.Group(); for (let i = 0; i < tiers; i++) { const k = i / tiers, r = h * 0.34 * (1 - k * 0.72), m = pleats(r, r * 0.12, h * 0.43 * (1 - k * 0.3), n, mat); add(m, 0, h * 0.8 * k * (1 - k * 0.12), 0, g); m.rotation.y = i * 0.4 + rnd(0, 0.5); } return g; }
/** Scenery: a sky that glows, a crumpled ground, a ridge of folded mountains */
export function sky(stops) { const c = document.createElement('canvas'); c.width = 4; c.height = 512; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 512); stops.forEach((s) => l.addColorStop(...s)); g.fillStyle = l; g.fillRect(0, 0, 4, 512); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return add(new T.Mesh(new T.PlaneGeometry(70, 40), new T.MeshBasicMaterial({ map: t, fog: false, toneMapped: false })), 0, 11, -32); }
export function ground(mat) { const P = [], F = [], nx = 14, nz = 12; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) P.push([(i - nx / 2) * 2.2 + rnd(-0.6, 0.6), rnd(-0.1, 0.1) - 0.1 + max(0, j - 7) * 0.28, 8 - j * 2.6 + rnd(-0.6, 0.6)]); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; F.push([a, a + 1, a + nx + 2], [a, a + nx + 2, a + nx + 1]); } return sheet(P, F, mat); }
export function ridge(h, mat, n = 16) { const P = [], F = [], f = rnd(0, 9); for (let i = 0; i <= n; i++) { const x = (i - n / 2) * 2.4; P.push([x, 0, (i % 2) * 1.4], [x, h * (0.55 + 0.45 * sin(i * 1.9 + f)) * (i % 2 ? 1 : 0.72), -1.5]); } for (let i = 0; i < n; i++) F.push([i * 2, i * 2 + 2, i * 2 + 3], [i * 2, i * 2 + 3, i * 2 + 1]); return sheet(P, F, mat); }
/** Folded diamond: hands, stars, noses */
export const gem = (r, mat) => sheet([[r, 0, 0], [-r, 0, 0], [0, r * 1.15, 0], [0, -r * 1.15, 0], [0, 0, r], [0, 0, -r]], [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]], mat);
/** Accordion: a paper spring from a to b */
export function spring(a, b, w, n, mat) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length(), rings = []; for (let i = 0; i <= n; i++) { const k = i % 2 ? w : w * 0.68; rings.push([[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, z]) => [x * k, L * i / n, -z * k])); } const m = skin(rings, mat); m.position.copy(A); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m; }
/** Crane. flap: -1 to 1. Returns a group with .wings */
export function crane(mat, s = 1) {
  const g = new T.Group(), W = []; g.add(sheet([[0, 0, 0.62], [0, 0, -0.62], [0, 0.3, 0], [0, -0.34, 0], [0.2, 0, 0], [-0.2, 0, 0]], [[0, 4, 2], [0, 2, 5], [1, 2, 4], [1, 5, 2], [0, 3, 4], [0, 5, 3], [1, 4, 3], [1, 3, 5]], mat));
  g.add(sheet([[0, -0.12, 0.35], [0.09, 0.1, 0.4], [-0.09, 0.1, 0.4], [0, 0.95, 1.12], [0, 0.72, 1.5], [0.05, 0.84, 1.06], [-0.05, 0.84, 1.06]], [[0, 1, 3], [0, 3, 2], [1, 2, 3], [3, 5, 4], [3, 4, 6], [5, 6, 4]], mat)); g.add(sheet([[0, -0.12, -0.35], [0.09, 0.1, -0.4], [-0.09, 0.1, -0.4], [0, 0.85, -1.4]], [[1, 0, 3], [0, 2, 3], [2, 1, 3]], mat));
  for (const m of [-1, 1]) { const w = group(m * 0.08, 0.12, 0, g); w.add(sheet([[0, 0, 0.5], [0, 0, -0.5], [m * 0.85, 0.16, 0.42], [m * 0.8, 0.1, -0.4], [m * 1.95, 0, -0.12], [m * 0.45, 0.12, 0]], [[0, 2, 5], [2, 4, 5], [4, 3, 5], [3, 1, 5], [1, 0, 5]].map((f) => m > 0 ? f : [...f].reverse()), mat)); w.side = m; W.push(w); } g.wings = W; g.scale.setScalar(s); return g;
}
export const flap = (c, a) => c.wings.forEach((w) => { w.rotation.z = w.side * a; });
// ---- letters: a strip folded along its middle and turned at every corner. Height 1 ----
const LET = {
  A: ['0,0 .4,1 .8,0', '.17,.32 .63,.32'], B: ['0,0 0,1 .4,1 .6,.86 .6,.66 .4,.54 .1,.54', '.3,.54 .48,.54 .7,.4 .7,.14 .48,0 .1,0'], C: ['.76,.8 .54,1 .3,1 .02,.72 .02,.28 .3,0 .54,0 .76,.2'], D: ['0,0 0,1 .36,1 .72,.7 .72,.3 .36,0 0,0 o'], E: ['.62,1 0,1 0,0 .62,0', '.1,.52 .52,.52'], F: ['.62,1 0,1 0,0', '.1,.52 .52,.52'],
  G: ['.78,.82 .56,1 .3,1 .02,.72 .02,.28 .3,0 .56,0 .8,.2 .8,.46 .46,.46'], H: ['0,0 0,1', '.7,0 .7,1', '.1,.5 .6,.5'], I: ['0,0 0,1'], J: ['.5,1 .5,.24 .3,0 .16,0 0,.2'], K: ['0,0 0,1', '.66,1 .12,.5 .68,0'], L: ['0,1 0,0 .58,0'], M: ['0,0 .04,1 .48,.36 .92,1 .96,0'], N: ['0,0 0,1 .7,0 .7,1'], O: ['.3,0 .02,.28 .02,.72 .3,1 .54,1 .82,.72 .82,.28 .54,0 o'],
  P: ['0,0 0,1 .44,1 .66,.84 .66,.6 .44,.44 .1,.44'], Q: ['.3,0 .02,.28 .02,.72 .3,1 .54,1 .82,.72 .82,.28 .54,0 o', '.5,.3 .86,-.06'], R: ['0,0 0,1 .44,1 .66,.84 .66,.62 .44,.46 .1,.46', '.32,.46 .7,0'], S: ['.66,.84 .48,1 .22,1 .02,.84 .02,.66 .2,.53 .48,.47 .66,.34 .66,.16 .48,0 .2,0 0,.16'], T: ['0,1 .74,1', '.37,.9 .37,0'], U: ['0,1 0,.26 .24,0 .48,0 .72,.26 .72,1'],
  V: ['0,1 .38,0 .76,1'], W: ['0,1 .22,0 .54,.72 .86,0 1.08,1'], X: ['0,1 .7,0', '0,0 .7,1'], Y: ['0,1 .36,.5 .72,1', '.36,.5 .36,0'], Z: ['0,1 .68,1 0,0 .68,0'], 0: ['.28,0 .02,.26 .02,.74 .28,1 .42,1 .68,.74 .68,.26 .42,0 o'], 1: ['0,.78 .24,1 .24,0'], 2: ['0,.8 .2,1 .46,1 .64,.82 .64,.64 0,0 .68,0'], 3: ['0,1 .6,1 .3,.6 .48,.58 .64,.42 .64,.18 .46,0 .16,0 0,.16'],
  4: ['.5,0 .5,1 0,.3 .7,.3'], 5: ['.6,1 .06,1 .04,.56 .42,.6 .64,.42 .64,.18 .46,0 .16,0 0,.14'], 6: ['.58,.98 .2,.72 .02,.36 .02,.2 .2,0 .46,0 .64,.18 .64,.38 .46,.56 .14,.5'], 7: ['0,1 .66,1 .24,0'], 8: ['.33,.53 .06,.7 .06,.86 .22,1 .44,1 .6,.86 .6,.7 .02,.32 .02,.16 .2,0 .46,0 .64,.16 .64,.32 .33,.53 o'], 9: ['.52,.46 .2,.44 .02,.62 .02,.82 .2,1 .46,1 .64,.8 .64,.6 .46,.24 .1,0'], '!': ['0,1 0,.36', '0,.06 0,-.06'], '-': ['0,.48 .4,.48'], '.': ['0,.06 0,-.06'],
};
for (const k in LET) LET[k] = LET[k].map((l) => l.split(' ').map((p) => p === 'o' ? 0 : p.split(',').map(Number)));
export function letter(ch, size, mat, { w = 0.13, deep = 0.13 } = {}) {
  const g = new T.Group(); let x1 = 0; (LET[ch] || []).forEach((l, li) => { const loop = l[l.length - 1] === 0, p = loop ? l.slice(0, -1).filter((q, i, z) => i < z.length - 1 || q[0] !== z[0][0] || q[1] !== z[0][1]) : l, n = p.length, dir = (a, b) => { const d = hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }, V = [], F = [];
    p.forEach((q, i) => { x1 = max(x1, q[0]); const a = loop || i > 0 ? dir(p[(i - 1 + n) % n], q) : null, b = loop || i < n - 1 ? dir(q, p[(i + 1) % n]) : null, u = a || b, v = b || a, N = [-(u[1] + v[1]), u[0] + v[0]], L = hypot(...N) || 1, c = max(0.42, (N[0] * -u[1] + N[1] * u[0]) / L), k = w / c / L, z = li * 0.05; V.push([(q[0] + N[0] * k) * size, (q[1] + N[1] * k) * size, z * size], [q[0] * size, q[1] * size, (z + deep) * size], [(q[0] - N[0] * k) * size, (q[1] - N[1] * k) * size, z * size]); });
    for (let i = 0; i < (loop ? n : n - 1); i++) { const a = i * 3, b = ((i + 1) % n) * 3; F.push([a, a + 1, b + 1, b], [a + 1, a + 2, b + 2, b + 1]); } if (!loop) { F.push([0, 2, 1]); const e = (n - 1) * 3; F.push([e, e + 1, e + 2]); } g.add(sheet(V, F, mat)); }); g.w = x1 * size; return g;
}
/** Word centred on x = 0. .letters: each one turns around its own middle */
export function word(text, size, mats, { gap = 0.36, w, deep } = {}) { const g = new T.Group(); let x = 0, n = 0; g.letters = []; for (const c of text.toUpperCase()) { if (c === ' ') { x += size * 0.5; continue; } const l = letter(c, size, mats[n++ % mats.length], { w, deep }), h = new T.Group(); h.position.x = x + l.w / 2; l.position.x = -l.w / 2; h.add(l); g.add(h); g.letters.push(h); x += l.w + gap * size; } g.letters.forEach((l) => { l.position.x -= (x - gap * size) / 2; }); return g; }
/** Text printed on a strip of paper with its ends folded back */
export function label(text, size, { color = '#1d2558', ink = '#fff4dc', back = '#ffc23a' } = {}) { const n = 200, c = document.createElement('canvas'), q = c.getContext('2d'), F = `800 ${n * 0.72}px Poppins`; q.font = F; const W = q.measureText(text).width + n * 0.9; c.width = W; c.height = n; q.fillStyle = color; q.fillRect(0, 0, W, n); q.globalAlpha = 0.18; q.globalCompositeOperation = 'overlay'; for (let y = 0; y < n; y += 512) for (let x = 0; x < W; x += 512) q.drawImage(fibre.image, x, y); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.font = F; q.fillStyle = ink; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, W / 2, n * 0.52); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const h = size * 1.4, w = W / n * h, g = new T.Group(); g.add(mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.8 }))); const B = paper(back); for (const s of [-1, 1]) g.add(sheet([[s * w / 2, -h / 2, 0], [s * w / 2, h / 2, 0], [s * (w / 2 - h * 0.1), -h * 0.72, -0.16], [s * (w / 2 + h * 0.55), h * 0.28, -0.16], [s * (w / 2 + h * 0.55), -h * 0.72, -0.16], [s * (w / 2 + h * 0.3), -h * 0.22, -0.16], [s * (w / 2 - h * 0.1), h * 0.28, -0.16]], [[0, 2, 6], s > 0 ? [2, 4, 5, 3, 6] : [6, 3, 5, 4, 2]], B)); return g; }
export { T };
