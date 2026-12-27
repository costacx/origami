# Mini manual

## 1. Make your first origami

Copy the `assets` folder, and replace `scene.js` with this:

```js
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
```

Look at it: `python3 scripts/capture.py FOLDER sheet 1.4 1.9 2.7`. Render it: `python3 scripts/capture.py FOLDER video`.

It is a 3D space: x to the right, y up, z towards you. The floor is y = 0. The picture shows about 7 units across and goes from y = -1 to y = 11. Angles are in radians.

## 2. How to fold a sheet

`folding(w, h, steps, material)` makes a flat sheet, centred on (0, 0). Each step is a crease: `[x1, y1, x2, y2, angle]`.

- Walk from point 1 to point 2. **What is on your left gets folded.** Swap the points to fold the other side.
- Leave out the angle to fold it flat to the front. `-Math.PI` folds it behind.
- Another angle leaves the paper standing, like the wings of the plane. Only in the last step.
- Points are the ones you see at that moment, after the folds before it.
- `piece.fold(2.5)` shows two folds done and the third half way.

`{ diamond: true }` starts with a corner at the top. `FOLDS.crane`, `FOLDS.fox` and `FOLDS.dog` are ready for a sheet of size 2: `folding(3, 3, scaled(FOLDS.dog, 1.5), RED, { diamond: true })`.

## 3. The tools

**Paper**

| Tool | What it makes |
|---|---|
| `paper(color, {back, glow, crease})` | material. `back`: colour of the other side. `glow`: 0 to 1, for moons and lamps. `crease`: how worn the edges are |

**Pieces** (make them once, outside `paint`)

| Tool | What it makes |
|---|---|
| `crane(mat, size)` | crane. `flap(crane, angle)` moves its wings |
| `tree(height, mat, tiers, pleats)` | pleated tree |
| `fan(radius, pleats, mat)` · `curtain(w, h, strips, mat)` | fan and map, both with `.open(k)` |
| `spring([x, y, z], [x, y, z], width, folds, mat)` | accordion between two points |
| `pleats(r0, r1, height, n, mat)` · `gem(r, mat)` | skirt, lamp shade · folded diamond |
| `ground(mat)` · `ridge(height, mat)` · `sky([[0, color], …])` | scenery |
| `word(text, size, [mats], {gap, w, deep})` | folded letters, in `.letters` |
| `label(text, size, {color, ink, back})` | printed strip with its ends folded back |

**Your own figures**

| Tool | What it makes |
|---|---|
| `sheet(points, faces, mat)` | points `[x, y, z]`, and faces as lists of point numbers, counter-clockwise from outside |
| `skin(rings, mat)` | body through several rings of points: heads, boxes, tails |

**Put them on the stage:** `add(piece, x, y, z, parent)` · `group(x, y, z, parent)`. Then use `position`, `rotation` and `scale`, as always in three.js.

**`run()`** takes `camera`, `sun`, `dusk` (sky, ground and back glow colours), `background` and `fog`.

## 4. Choose the piece

| For | Use |
|---|---|
| The moment of magic | `folding`, big and in the centre, three to five folds |
| Birds, planes, boats | `crane`, or your own `sheet` |
| Animals | `sheet` for the head and the body, `skin` for the tail |
| Robots, houses, lanterns | `skin` and `spring` |
| Sun, moon, flowers, wheels | `fan` |
| Change of scene | `curtain` over everything |

## 5. Prompts to copy

**A journey**
> Use the origami skill. Vertical 8-second video: a red sheet folds into a paper plane, fold by fold, and flies over green pleated trees. A sun opens like a fan. Title "BON VOYAGE".

**A logo**
> Use the origami skill. A white sheet on a dark blue background folds into my logo, a simple house. Then my web address opens on a strip of paper. 5 seconds, 1080x1920.

**An animal**
> Use the origami skill. A grey sheet folds into the face of a dog, the dog sits up and wags its tail. Cream background, soft morning light. Title "GOOD BOY".

**A wish**
> Use the origami skill. Twelve cranes in different colours fly in a circle around a paper lantern that glows. At the end, the words "GET WELL SOON, MARTA". 10 seconds.

**A still**
> Use the origami skill. One vertical picture for a poster: a white paper whale jumping out of a sea of blue pleats, under a fan-shaped moon.

To correct a result, name the piece and the change: "longer ears", "the back of the paper in gold", "fewer trees", "slower folds".

## 6. If it does not look right

| You see | Do this |
|---|---|
| The wrong half gets folded | Swap the two points of the crease |
| A face has the colour of the back, or looks dark | Write its points in the opposite order |
| Plastic low-poly look | Lighter colours, `crease` at 0.3, and fewer, bigger facets |
| Two facets look like one | Move the point they share forwards or backwards |
| Everything is too bright | Lower `power` in `sun` to 400 |
| Fine lines on a thin wing | Turn it a little: the light is only grazing it |
