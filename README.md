# Origami

**An origami animation skill for AI agents.** Paper that folds in front of you, in real 3D: flat facets, creases that catch the light, a back of another colour, pleated trees, accordion arms and letters made of folded strips. All in code: no image generator, no models to download and no footage.

<p align="center"><img src="media/demo.webp" width="300" alt="Sheets of paper fold into cranes, a pleated forest opens at dusk, and a paper robot waves next to a paper fox"></p>

<p align="center"><a href="media/demo.mp4">Watch the full video with sound</a></p>

<p align="center"><img src="media/storyboard.jpg" width="800" alt="Ten frames of the example video"></p>

The storyboard reads from left to right, top row first. The letters open, a red sheet folds in two and in two again, and it flies away as a crane. Mountains stand up, the moon opens like a fan, and the forest unfolds. In the second row, an orange sheet folds into the face of a fox next to the robot, the fox sits down, and a yellow crane lands on the antenna. Then a big map unfolds over everything, with the signature on it.

## Install

```bash
npx skills add costacx/origami
```

Or copy `skills/origami/` into your agent's skills folder. In the Claude app, zip that folder and upload it as a skill.

## Ask for it

> Use the origami skill. Vertical 8-second video: a red sheet folds into a paper plane, fold by fold, and flies over green pleated trees. A sun opens like a fan. Title "BON VOYAGE".

> Use the origami skill. A white sheet on a dark blue background folds into my logo, a simple house. Then my web address opens on a strip of paper. 5 seconds, 1080x1920.

More prompts, and a step-by-step guide, in the [mini manual](skills/origami/MANUAL.md).

## What it does

- **Sheets that really fold.** You give the crease lines, and the paper is cut into facets and turned around each one, layer over layer.
- **Paper with two sides,** in any two colours, with fibres and worn creases.
- **Ready-made pieces:** cranes that flap, pleated trees, fans, accordion springs, folded gems, mountains and maps.
- **Any other figure** from a list of points and faces.
- **Lettering from folded strips:** A to Z, numbers and a few signs, plus printed labels.
- **Soft studio light** with real shadows, and a glow behind the scene.
- **MP4 export** in any size, with simple synthesised sounds.

## Frames

| | | |
|---|---|---|
| ![A red sheet becoming a crane](media/frame-1.jpg) | ![The paper robot and the paper fox in the forest](media/frame-2.jpg) | ![The signature, on an unfolded map](media/frame-3.jpg) |

## Try it without an agent

You need Python, Chrome and ffmpeg.

```bash
pip install -r skills/origami/scripts/requirements.txt
python3 skills/origami/scripts/capture.py skills/origami/assets sheet   # contact sheet
python3 skills/origami/scripts/capture.py skills/origami/assets video   # 1080x1920 MP4
```

To play it live, run `python3 -m http.server -d skills/origami/assets` and open `http://localhost:8000`.

## More animation skills

| Skill | Look |
|---|---|
| [claymation](https://github.com/costacx/claymation) | plasticine sculpted by hand, fingerprints included |
| [cubism](https://github.com/costacx/cubism) | front and profile at once, in bold colour planes |
| [linocut](https://github.com/costacx/linocut) | white cuts carved into black ink |
| [pixel-art](https://github.com/costacx/pixel-art) | a true 180x320 grid, dithering and sprites |
| [needle-felting](https://github.com/costacx/needle-felting) | soft wool, fuzzy edges and felt leaves |
| [cardboard](https://github.com/costacx/cardboard) | boxes, tape and corrugated edges in 3D |
| [wooden-puppets](https://github.com/costacx/wooden-puppets) | carved blocks, chipped paint and twisted cord |
| [embroidery](https://github.com/costacx/embroidery) | satin stitch, frayed patches and a needle that sews |
| [cutout](https://github.com/costacx/cutout) | magazine cuttings, halftone dots and ransom-note letters |

They install the same way: `npx skills add costacx/<name>`.

## Credits

Made by Ricardo Xalma, [CostaCX](https://costacx.com).

MIT licensed. See [NOTICE](NOTICE.md) for three.js, the font and the CostaCX brand.
