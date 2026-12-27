// scene.js: the example. Sheets fold into cranes, a pleated forest opens, a robot and a fox get folded, and a map unfolds with the signature.
import { run, ease, ramp, pop } from './stage.js';
import { stage, paper, sheet, skin, add, group, folding, FOLDS, scaled, curtain, fan, pleats, tree, spring, gem, crane, flap, sky, ground, ridge, word, label } from './fold.js';
const { sin, cos, PI, max, min, floor } = Math, END = 7.2, DUR = 10.4, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const SNOW = paper('#c4d8f6', { back: '#9db8e4' }), ICE = paper('#86a6dc', { back: '#c4d8f6' }), DEEP = paper('#4b67a8', { back: '#a9c3e6' }), CREAM = paper('#fbf3e2'), WHITE = paper('#ffffff'), ORANGE = paper('#f2702c', { back: '#ffe3c2' }), RED = paper('#d8344a', { back: '#ffd7d7' }), YELLOW = paper('#ffc23a', { back: '#fff0c0' }), TEAL = paper('#2aa39a', { back: '#d5f2ec' });
const NAVY = paper('#1d2558', { crease: 0.12 }), MINT = paper('#8ff6e8', { glow: 0.75, crease: 0 }), PINK = paper('#ff9aa8', { crease: 0 }), DARK = paper('#2a1f2c'), MOON = paper('#ffc445', { glow: 0.42 });

// ---- the forest at dusk ----
const world = group(); world.add(sky([[0, '#141a45'], [0.35, '#2f2f74'], [0.55, '#8a4a80'], [0.68, '#e8764a'], [0.78, '#ffc068'], [1, '#ffd58a']]), ground(paper('#6480c4', { crease: 0.2 })));
const HILLS = [[-20, 0.5, 6.4, DEEP], [-15, 0.2, 4.2, ICE]].map(([z, y, h, m]) => add(ridge(h, m), 0, y, z, world)), DISC = add(fan(1.75, 10, MOON), 1.9, 6.7, -9, world);
const TREES = [[-3.6, 1.4, 5.0, SNOW], [3.9, 0.6, 5.8, SNOW], [-4.6, -3, 6.6, ICE], [4.9, -4, 6.4, ICE], [-2.6, -6, 4.6, SNOW], [2.4, -7, 4.8, SNOW], [-6.4, -8, 6, DEEP], [6.8, -9, 6.6, DEEP], [0.2, -11, 4.6, ICE], [-3.5, -11, 4.2, DEEP], [3.8, -12, 4.6, DEEP]].map(([x, z, h, m]) => add(tree(h, m), x, 0, z, world));
const TITLE = add(word('ORIGAMI', 0.9, [ORANGE, YELLOW, WHITE, TEAL, RED, YELLOW, WHITE], { gap: 0.33 }), 0, 8.95, 1, world);

// ---- sheets that fold into cranes: [colour, size, where it folds, start] ----
const BIRDS = [[RED, 3.2, [0, 5.4, 3], 0.2, 0.62], [TEAL, 2.3, [-1.75, 3.1, 3], 0.75, 0.5], [WHITE, 2.3, [1.75, 3.4, 3], 1.1, 0.46]].map(([m, size, at, start, s]) => ({ at, start, s, page: add(folding(size, size, scaled(FOLDS.crane, size / 2), m, { diamond: true }), ...at, world), size, bird: add(crane(m), 0, 0, 0, world) }));
const SCOUT = add(crane(YELLOW), 0, 0, 0, world);
/** Where bird n flies at second t: a slow ring in the sky */
const ring = (n, t) => { const a = t * 0.95 + n * 2.1; return [2.05 * cos(a), 7.15 + 0.5 * sin(a * 2 + n) + n * 0.12, 0.4 + 1.6 * sin(a)]; };
function fly(c, p, q, s, beat) { c.position.set(...p); const dx = q[0] - p[0], dz = q[2] - p[2]; c.rotation.set(-0.12, Math.atan2(dx, dz + 0.0001), 0.1); c.scale.setScalar(s); flap(c, beat); }

// ---- the robot. Feet at y = 0 ----
const bot = group(-0.85, 0, 1.9), part = (x, y, z, p = bot) => group(x, y, z, p), oct = (w, h, c, z) => [[w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h + c], [-w + c, -h], [w - c, -h]].map(([x, y]) => [x, y, z]);
const legs = [-1, 1].map((s) => { const g = part(s * 0.42, 0.28, 0); g.add(spring([0, 0, 0], [0, 0.92, 0], 0.24, 6, CREAM)); return g; }), shoes = [-1, 1].map((s) => add(sheet([[-0.4, 0, -0.4], [0.4, 0, -0.4], [0.4, 0, 0.35], [0, 0, 0.85], [-0.4, 0, 0.35], [-0.24, 0.42, -0.25], [0.24, 0.42, -0.25], [0, 0.4, 0.3]], [[0, 5, 6, 1], [1, 6, 7, 2], [2, 7, 3], [3, 7, 4], [4, 7, 5, 0], [5, 7, 6]], ORANGE), s * 0.45, 0, 0.1, bot));
const body = part(0, 1.05, 0), top = part(0, 0, 0); { const q = (w, d, y, f) => [[w, y, d], [w, y, -d], [-w, y, -d], [-w, y, d], [0, y, d + f]]; const b = group(0, -1.05, 0, body); b.add(skin([q(0.98, 0.6, 1.05, 0.12), q(1.02, 0.66, 1.4, 0.3), q(0.72, 0.5, 2.7, 0.16)], CREAM), sheet([[-0.78, 2.7, 0.62], [0.12, 2.7, 0.86], [0.74, 1.24, 1.12], [0.02, 1.16, 1.24], [-1.06, 1.5, 0.86], [-0.2, 2, 1.02]], [[0, 4, 5], [4, 3, 5], [3, 2, 5], [2, 1, 5], [1, 0, 5]], ORANGE), sheet([[0.78, 2.7, 0.62], [-0.02, 2.7, 0.8], [0.3, 1.95, 1.0], [1.04, 1.5, 0.84]], [[0, 1, 2, 3]], RED), spring([0, 2.6, 0], [0, 3.05, 0], 0.3, 3, ICE)); }
const arms = [[-0.8, [-0.62, -1, 0.4]], [0.8, [0.75, 0.7, 0.5]]].map(([x, to]) => { const g = part(x, 2.35, 0.1); g.add(spring([0, 0, 0], to, 0.2, 8, CREAM)); add(gem(0.33, ORANGE), to[0] * 1.13, to[1] * 1.18, to[2] * 1.1, g).rotation.y = 0.5; return g; });
const head = part(0, 4.05, 0), eyes = [], shut = []; head.add(skin([oct(1.2, 0.85, 0.4, -0.95), oct(1.5, 1.12, 0.5, -0.35), oct(1.5, 1.12, 0.5, 0.45), oct(1.28, 0.9, 0.4, 0.85)], CREAM), sheet([...oct(1.1, 0.72, 0.34, 0.88), [0.1, 0.1, 0.94]], Array.from({ length: 8 }, (_, i) => [8, i, (i + 1) % 8]), NAVY));
for (const s of [-1, 1]) {
  eyes.push(add(sheet([[-0.3, -0.16, 0], [0, 0.22, 0.08], [0.3, -0.16, 0], [0.13, -0.16, 0], [0, 0.01, 0.06], [-0.13, -0.16, 0]], [[0, 5, 4, 1], [1, 4, 3, 2]], MINT), s * 0.5, 0.1, 0.96, head)); shut.push(add(sheet([[-0.28, -0.05, 0], [0.28, -0.05, 0], [0.28, 0.06, 0], [-0.28, 0.06, 0]], [[0, 1, 2, 3]], MINT), s * 0.5, 0.06, 0.98, head));
  add(sheet([[-0.13, 0, 0], [0, -0.08, 0.03], [0.13, 0, 0], [0, 0.08, 0.03]], [[0, 1, 3], [1, 2, 3]], PINK), s * 0.84, -0.32, 0.94, head); const e = pleats(0.42, 0.2, 0.3, 6, ORANGE, 0.86); e.rotation.z = -s * PI / 2; add(e, s * 1.5, 0, 0.05, head); add(gem(0.2, ORANGE), s * 1.74, 0, 0.05, head);
} const wire = part(0, 1.08, 0, head); wire.add(spring([0, 0, 0], [-0.08, 0.52, 0], 0.07, 6, ICE)); const perch = part(-0.08, 0.68, 0, wire);
/** m(start, length): how much is folded, 0 to 1 */
function robot(t, m, { look = 0, wave = 1 } = {}) {
  const z = (o, k) => { o.visible = k > 0.01; return max(0.01, k); }; shoes.forEach((o, i) => o.scale.setScalar(z(o, m(i * 0.08, 0.3)))); legs.forEach((o) => { o.scale.set(1, z(o, m(0.15, 0.35)), 1); }); body.scale.set(1, z(body, m(0.35, 0.4)), 1); body.position.y = 0.3 + 0.75 * m(0.15, 0.35); arms.forEach((o, i) => o.scale.setScalar(z(o, m(0.7 + i * 0.1, 0.35)))); head.scale.setScalar(z(head, m(0.6, 0.4))); wire.scale.setScalar(z(wire, m(0.95, 0.3)));
  arms[0].rotation.z = 0.1 * sin(t * 4); arms[1].rotation.z = wave * (0.12 + 0.22 * sin(t * 8)); head.rotation.set(-0.02, 0.1 + look, 0.05 + 0.035 * sin(t * 2.4)); wire.rotation.z = 0.12 * sin(t * 6); body.rotation.z = 0.015 * sin(t * 4); const c = t % 2.2 > 2.05; eyes.forEach((o) => { o.visible = !c; }); shut.forEach((o) => { o.visible = c; });
}

// ---- the fox ----
const fox = group(1.85, 0, 2.5), den = group(0, 0, 0, fox), face = group(0, 1.72, 0.2, fox), tail = group(0.35, 0.15, -0.6, den);
den.add(sheet([[0, 1.65, 0.1], [0, 0.95, 0.62], [0.34, 0, 0.66], [-0.34, 0, 0.66], [0.68, 0, -0.5], [-0.68, 0, -0.5], [0, 1.15, -0.5], [0.42, 0.85, 0.15], [-0.42, 0.85, 0.15], [0, 0, -0.85], [0, 0.1, 0.5]], [[0, 7, 6], [0, 6, 8], [7, 4, 6], [6, 5, 8], [6, 4, 9], [6, 9, 5], [7, 2, 4], [8, 5, 3], [1, 2, 7], [1, 8, 3], [1, 10, 2], [1, 3, 10]], ORANGE), sheet([[0, 1.66, 0.2], [0.44, 0.95, 0.3], [-0.44, 0.95, 0.3], [0, 0.5, 0.78], [0, 1.05, 0.76]], [[0, 2, 4], [2, 3, 4], [3, 1, 4], [1, 0, 4]], WHITE));
face.add(sheet([[0, -0.36, 0.95], [0.78, 0.1, 0.1], [-0.78, 0.1, 0.1], [0, 0.42, 0.36], [0.2, 0.52, 0.1], [-0.2, 0.52, 0.1], [0.74, 0.42, 0], [-0.74, 0.42, 0], [0.62, 1.2, -0.02], [-0.62, 1.2, -0.02], [0, 0.15, -0.55], [0.42, 0.42, 0.24], [-0.42, 0.42, 0.24]], [[0, 1, 3], [0, 3, 2], [1, 6, 3], [3, 7, 2], [3, 6, 4], [3, 5, 7], [3, 4, 5], [4, 11, 8], [11, 6, 8], [5, 9, 12], [12, 9, 7], [10, 4, 6], [10, 7, 5], [10, 5, 4], [10, 6, 1], [10, 2, 7], [4, 8, 10], [6, 10, 8], [5, 10, 9], [7, 9, 10]], ORANGE), sheet([[0, -0.36, 0.96], [0.79, 0.1, 0.11], [-0.79, 0.1, 0.11], [0, -0.42, 0.25], [0.3, 0.03, 0.62], [-0.3, 0.03, 0.62]], [[0, 1, 4], [0, 5, 2], [0, 3, 1], [0, 2, 3]], WHITE)); add(gem(0.1, DARK), 0, -0.34, 0.95, face);
for (const s of [-1, 1]) add(sheet([[-0.18, -0.07, 0], [0, 0.1, 0.03], [0.18, -0.07, 0], [0, -0.01, 0.05]], [[0, 3, 1], [1, 3, 2]], DARK), s * 0.31, 0.17, 0.57, face).rotation.set(-0.5, s * 0.55, s * -0.08);
{ const T = [[0, 0, 0, 0.08], [0.55, 0.15, 0.1, 0.3], [0.95, 0.45, 0.25, 0.36], [1.05, 0.9, 0.35, 0.24]].map(([x, y, z, r]) => [[x + r, y, z], [x, y + r * 0.6, z - r], [x - r, y, z], [x, y - r * 0.6, z + r]]); tail.add(skin(T, ORANGE), skin([T[3], [0, 1, 2, 3].map(() => [0.98, 1.45, 0.4])], WHITE, false)); }
const MASK = add(folding(2.7, 2.7, scaled(FOLDS.fox, 1.35), ORANGE, { diamond: true }), 1.45, 2.2, 3.4, world);
function vixen(t, k, up, look = 0) { fox.visible = up > 0; den.scale.set(1, max(0.01, up), 1); den.visible = up > 0.02; face.position.y = 1.72 * max(up, 0.3) + 0.03 * sin(t * 5); face.scale.setScalar(1.05 * k); face.rotation.set(0.02 - 0.12 * look, 0.1 - 0.5 * look, -0.08 + 0.05 * sin(t * 2.6)); tail.rotation.set(0, 0.3 * sin(t * 7), 0.12 * sin(t * 7 + 1)); }

// ---- the signature, on an unfolded map ----
const MAP = curtain(5.6, 9.6, 8, TEAL); add(MAP, 0, 9.35, 4.4).visible = false; const sign = group(), SUN = add(fan(2.75, 14, YELLOW, 0.16), 0, 4.1, -0.75, sign), SHELF = add(skin([[[2.7, 0, 0.9], [2.7, 0, -0.5], [-2.7, 0, -0.5], [-2.7, 0, 0.9]], [[2.9, 0.28, 1.1], [2.9, 0.28, -0.5], [-2.9, 0.28, -0.5], [-2.9, 0.28, 1.1]]], NAVY), 0, 1.75, 0.4, sign);
const BY = add(word('MADE BY', 0.5, [WHITE], { gap: 0.4 }), 0, 9.1, -0.62, sign), NAME = add(word('COSTACX', 0.78, [ORANGE, YELLOW, WHITE, RED, ORANGE, YELLOW, WHITE], { gap: 0.33 }), 0, 7.55, -0.62, sign), WEB = add(label('costacx.com', 0.56), 0, 0.6, 0.95, sign);
/** Letters open like strips that were folded in two */
const unfold = (w, t, start, gap) => w.letters.forEach((l, i) => { const k = pop(t, start + i * gap, 0.35); l.visible = k > 0; l.scale.set(max(0.02, k), 1, 1); l.rotation.set(-0.12, [0.16, -0.12][i % 2] + 1.5 * (1 - k) + 0.05 * sin(t * 2.2 + i), [0.03, -0.03, 0.02][i % 3]); });

function paint(t) {
  const end = t >= END; world.visible = !end; sign.visible = end; const holder = end ? sign : world; if (bot.parent !== holder) holder.add(bot, fox, SCOUT);
  if (!end) {
    unfold(TITLE, t, 0.1, 0.1); HILLS.forEach((h, i) => { const k = pop(t, 0.75 + i * 0.2, 0.55); h.visible = k > 0; h.rotation.x = -PI / 2 * (1 - k); }); DISC.open(ease(ramp(t, 1.15, 0.7))); DISC.visible = t > 1.15; DISC.rotation.z = -0.12 * t;
    TREES.forEach((g, i) => { const k = pop(t, 1.35 + i * 0.09, 0.5), b = 1 + 0.02 * sin(t * 2.5 + i); g.visible = k > 0; g.scale.set(max(0.04, k * b), max(0.3, min(1, 0.3 + k)), max(0.04, k * b)); g.children.forEach((c, j) => { c.rotation.y += 0; c.position.x = 0.02 * j * sin(t * 1.6 + i); }); });
    BIRDS.forEach(({ at, start, s, page, size, bird }, n) => {
      const k = ramp(t, start, 1.05) * 3, u = t - start - 1.1, go = ease(ramp(u, 0.25, 0.95)); page.visible = t > start - 0.35 && u < 0; const born = pop(t, start - 0.35, 0.3); page.scale.setScalar(max(0.01, born)); page.fold(k); page.rotation.set(-0.12, 0.35 * sin(t * 1.3 + n) + 0.5 * (1 - born), 0.08 * sin(t * 2 + n)); const d = ease(ramp(k, 1, 2)); page.position.set(at[0] + size * 0.2 * d, at[1] + size * 0.14 * ease(k / 3), at[2]);
      bird.visible = u >= 0; if (u >= 0) { const p = mix(at, ring(n, t), go), q = mix(at, ring(n, t + 0.08), ease(ramp(u + 0.08, 0.25, 0.95))); if (go === 0) q[0] += 0.6; fly(bird, p, q, s * (1.7 - 0.7 * go) * pop(u + 0.05, 0, 0.25), u < 0.25 ? 1.35 - 3 * u : 0.35 + 0.65 * sin(t * 9 + n * 2)); }
    });
    robot(t, (a, d) => pop(t, 2.45 + a, d), { look: 0.28 * ease(ramp(t, 4.7, 0.4)) * (1 - ease(ramp(t, 5.8, 0.4))) }); bot.position.set(-0.85, 0.05 * max(0, sin(t * 5)) * ramp(t, 4, 0.3), 1.9); bot.scale.setScalar(0.88);
    const k = ramp(t, 3.35, 1.15) * 4, born = pop(t, 3.05, 0.3); MASK.visible = t > 3.05 && k < 4; MASK.scale.setScalar(max(0.01, born)); MASK.fold(k); MASK.rotation.set(-0.1, -0.25 + 0.2 * sin(t * 1.7), 0); MASK.position.y = 2.2 - 0.35 * ease(k / 4);
    fox.position.set(1.85, 0, 2.5); fox.rotation.y = -0.4; fox.scale.setScalar(1.12); vixen(t, k >= 4 ? 0.85 + 0.15 * pop(t, 4.5, 0.25) : 0, k >= 4 ? 0.3 + 0.7 * pop(t, 4.5, 0.45) : 0, ease(ramp(t, 5.1, 0.4)));
    const s = ease(ramp(t, 4.7, 1.0)), P = (v) => { const q = ease(ramp(v, 4.7, 1.0)); return [4.6 - 5.55 * q, 7.4 - 2.05 * q + 0.9 * sin(q * PI), 3.4 - 1.5 * q]; }; SCOUT.visible = t > 4.7; if (s < 1) { fly(SCOUT, P(t), P(t + 0.08), 0.42, 0.3 + 0.7 * sin(t * 12)); if (SCOUT.parent !== world) world.add(SCOUT); } else { perch.add(SCOUT); SCOUT.position.set(0, 0, 0); SCOUT.rotation.set(0, 0.9, 0); SCOUT.scale.setScalar(0.42 / 0.88 * 0.95); flap(SCOUT, 0.75 + 0.15 * sin(t * 5)); }
  } else {
    const u = t - END, m = (a, d) => pop(u, 0.55 + a * 0.6, d); unfold(BY, u, 0.1, 0.05); unfold(NAME, u, 0.45, 0.1); SUN.visible = u > 0.2; SUN.open(ease(ramp(u, 0.2, 0.6))); SUN.rotation.z = -0.1 * u; SHELF.scale.setScalar(max(0.01, pop(u, 0.35, 0.3)));
    robot(t, m, { look: 0.05 }); bot.position.set(-0.75, 2.03, 0.55); bot.scale.setScalar(0.68); fox.position.set(1.35, 2.03, 0.9); fox.rotation.y = -0.35; fox.scale.setScalar(0.86); const f = pop(u, 1.0, 0.4); vixen(t, f, f);
    perch.add(SCOUT); SCOUT.visible = u > 1.2; SCOUT.position.set(0, 0, 0); SCOUT.rotation.set(0, 0.9, 0); SCOUT.scale.setScalar(0.45 * pop(u, 1.2, 0.3)); flap(SCOUT, 0.7 + 0.3 * sin(t * 7)); const w = pop(u, 1.5, 0.35); WEB.visible = w > 0; WEB.scale.set(max(0.02, w), 1, 1); WEB.rotation.set(-0.05, 0.03 * sin(t * 2), 0.015);
  }
  const k = ease(ramp(t, END - 0.75, 0.7)); MAP.visible = k > 0; MAP.open(k * 0.93); const far = end ? 16.1 / 10.5 : 1; MAP.scale.setScalar(far); MAP.position.set(0, end ? 11.6 : 9.35, end ? -1.2 : 4.4);
}
const sounds = [...[0, 1, 2, 3, 4, 5, 6].map((i) => [0.1 + i * 0.1, 'tick', 0.5]), ...[0.2, 0.55, 0.9, 1.1, 1.45, 1.8].map((a) => [a, 'scratch', 0.4]), [1.3, 'pop', 0.6], [1.6, 'whoosh', 0.6], [1.85, 'pop', 0.5], [2.2, 'pop', 0.5], [2.5, 'whoosh', 0.5], ...[0, 1, 2, 3].map((i) => [2.5 + i * 0.2, 'pop', 0.5]), ...[0, 1, 2, 3].map((i) => [3.4 + i * 0.29, 'scratch', 0.45]), [4.5, 'pop', 0.8], [4.75, 'whoosh', 0.5], [5.7, 'chime', 0.5], [END - 0.72, 'whoosh', 0.9], ...[0, 1, 2, 3].map((i) => [END - 0.65 + i * 0.14, 'tick', 0.6]), ...[0, 1, 2, 3, 4, 5, 6].map((i) => [END + 0.47 + i * 0.1, 'tick', 0.5]), [END + 0.6, 'pop', 0.6], [END + 1, 'pop', 0.6], [END + 1.55, 'whoosh', 0.5], [END + 1.8, 'chime', 0.7]];   // [second, type, volume]
run({ paint, dur: DUR, sounds });
