// plane.js: second example. A red sheet folds itself into a plane and flies away. Copy it over assets/scene.js to see it.
import { run, ease, ramp, pop } from './stage.js';
import { paper, add, group, folding, fan, tree, ridge, ground, sky, crane, flap, word } from './fold.js';
const { sin, PI } = Math, RED = paper('#d8344a', { back: '#ffffff' }), YELLOW = paper('#ffc23a', { glow: 0.3 }), GREEN = paper('#6fae7a', { back: '#cfe6c4' }), BLUE = paper('#5f92c8'), WHITE = paper('#ffffff');

// 1. the pieces, made once
sky([[0, '#3f8fc8'], [0.5, '#9fd4e4'], [0.8, '#ffe9bf'], [1, '#ffe9bf']]); add(ground(paper('#9cc98a', { crease: 0.2 })));
const HILLS = add(ridge(6, BLUE), 0, 0, -17), SUN = add(fan(1.7, 12, YELLOW), -2, 6.6, -8);
const TREES = [[-3.4, 1, 4], [3.6, 0, 4.8], [-3.8, -4, 5], [2.6, -5, 4], [0, -8, 4.4]].map(([x, z, h]) => add(tree(h, GREEN), x, 0, z));
// a plane: two corners, two wings, and one last fold that stays open. Lines go from (x, y) to (X, Y); their left side moves
const PLANE = folding(1.4, 2, [[-0.7, 0.3, 0, 1], [0, 1, 0.7, 0.3], [-0.7, -0.69, 0, 1], [0, 1, 0.7, -0.69], [0, -1, 0, 1, 1.1]], RED), FLIGHT = group(0, 3.2, 3); FLIGHT.add(PLANE); PLANE.scale.setScalar(1.5);
const TITLE = add(word('BON VOYAGE', 0.56, [RED, WHITE, YELLOW]), 0, 8.8, 1), BIRD = add(crane(WHITE, 0.5), 2.2, 6.2, 0);

// 2. every pose
function paint(t) {
  TITLE.letters.forEach((l, i) => { const k = pop(t, 0.1 + i * 0.07, 0.35); l.scale.x = Math.max(0.02, k); l.rotation.y = 1.5 * (1 - k); });
  HILLS.rotation.x = -PI / 2 * (1 - pop(t, 0.3)); SUN.open(ease(ramp(t, 0.6, 0.6))); SUN.rotation.z = -0.2 * t;
  TREES.forEach((g, i) => { const k = Math.max(0.04, pop(t, 0.5 + i * 0.1)); g.scale.set(k, Math.min(1, 0.3 + k), k); });
  PLANE.fold(ramp(t, 0.6, 1.6) * 5); const go = ramp(t, 2.4, 1.6), q = go * go;
  FLIGHT.position.set(-1.6 * ease(ramp(t, 2.3, 0.5)) + 6.5 * q, 3.2 + 0.2 * sin(t * 3) + 2.4 * q, 3 - 5 * q); FLIGHT.rotation.set(-0.9 * ease(ramp(t, 2.1, 0.4)), 0, -1.2 * ease(ramp(t, 2.2, 0.5)));
  flap(BIRD, 0.3 + 0.6 * sin(t * 9)); BIRD.position.x = 3.4 - 1.1 * t; BIRD.rotation.y = -1.3;
}
run({ paint, dur: 4, fog: ['#dff0ea', 20, 60], dusk: { sky: '#ffffff', ground: '#cfe0b0', soft: 1.5, glow: '#fff0c0', power: 60 }, sounds: [[0.3, 'whoosh'], [0.6, 'scratch'], [0.95, 'scratch'], [1.3, 'scratch'], [1.6, 'scratch'], [1.95, 'scratch'], [2.5, 'whoosh'], [3.2, 'chime']] });
