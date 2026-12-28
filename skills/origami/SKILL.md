---
name: origami
description: >-
  Builds origami animations, videos, scenes and lettering in code, in real 3D: sheets that fold along their creases, cranes,
  pleated trees, fans, accordion arms, faceted animals and letters made of folded strips, exported as MP4 (vertical 9:16 or
  any size). Use when something should look folded, like origami, pleated or faceted paper, or when the user asks for
  papiroflexia, papel plegado or grullas. Not for printed pop-up books, flat paper collage, or instructions to fold a real
  model.
license: MIT
metadata:
  author: Ricardo Xalma (CostaCX)
  version: "1.1.0"
---

# Origami

Origami is **one flat sheet, straight creases and nothing else**. No curves, no glue, no drawing on top: shape comes from facets, and each facet takes the light in its own way. `assets/fold.js` folds, `assets/stage.js` is the light, the camera and the clock, and `assets/scene.js` a finished example.

Answer, and write the lettering, in the user's language.

## The seven rules

1. **Only flat facets and straight edges.** If something needs a curve, use more folds: fans, pleats, eight sides.
2. **One figure, one colour.** The second colour is the back of the sheet. Details are small extra sheets, few of them.
3. **Neighbouring facets need different angles.** If two look the same, move a point until the light separates them.
4. **Fewer faces than you think.** A fox head is twenty triangles. Look for the silhouette first: ears, snout, wings.
5. **Show the folding at least once.** A flat sheet that becomes something is the magic of the style.
6. **Light from one side, warm glow behind.** Shadows on the ground tell how high things fly.
7. **Quiet stage.** Plain paper, two or three background tones, and bright colours only on the characters.

## Steps

1. **List the figures.** For each one: ready-made piece, folded sheet (`folding`) or points and faces (`sheet`, `skin`).
2. **Copy** `assets/` to a working folder. Rewrite `scene.js` for the user's subject: it is a CostaCX example, so change the character, the words and the signature.
3. **Make the pieces once** at the top of the file. The floor is y = 0, and the picture shows about 7 units across and 12 up.
4. **Move them in every pose** inside `paint(t)`.
5. **Contact sheet:** `python3 scripts/capture.py FOLDER sheet 1 3 5`. Look at one frame at full size too: `sheet 3 --size 1080x1920 --stills`.
6. **Video:** `python3 scripts/capture.py FOLDER video` writes `video.mp4` with sound. Watch it before delivering it.

`MANUAL.md` has every tool, a worked example and ready-made prompts.

`references/style.md` has the numbers behind the look, a palette, times and five subjects: read it before you choose colours and speeds. `examples/plane.js` is a second, shorter scene.

## How it moves

- **Folding:** `piece.fold(ramp(t, start, 1) * 3)`. A third of a second per fold.
- **Swap:** when a folded sheet has the right outline, hide it and show the finished 3D figure, slightly bigger for one or two poses. That is how the sheets become cranes and the fox.
- **Unfolding scenery:** trees open by scaling x and z, mountains stand up turning around x, fans and maps have `.open(k)`.
- **Letters** open with `scale.x` from 0 to 1 and a quarter turn.
- **Springs** stretch: scale them along their length for legs, arms and necks.
- **Alive:** wings with `flap()`, a small sway of the head, a tail that wags. Bodies stay stiff.

## Before rendering

- [ ] Every figure can be recognised by its outline alone.
- [ ] No facet has its back to the camera by mistake: if a face shows the other colour, reverse its points.
- [ ] Sheets stay inside the picture while they fold.
- [ ] Words are at most 7 letters long at size 0.9. For longer ones, make them smaller.
- [ ] For vertical social video: nothing important against the right edge or in the bottom fifth, except the signature.

## Do not

- Round corners, bevel edges or add gradients to the paper.
- Copy a model by a known origami designer, or a character from a film. Design the user's own.
- Promise that a figure can be folded for real. `folding()` follows real creases, but the 3D figures are drawings in space.
- Leave "COSTACX", its robot or its website in someone else's video.

## Requirements

`pip install -r scripts/requirements.txt`, Chrome or Chromium, and ffmpeg. three.js and the font are included, so it works offline.
