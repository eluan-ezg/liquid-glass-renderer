# liquid-glass-renderer

[English](README.md) · [Español](docs/i18n/README.es.md)

**Liquid glass for the web in one dependency-free file.** Inspired by Apple's Liquid Glass and built with WebGL2, it gives real refraction, dispersion and Fresnel reflection, with a CSS `backdrop-filter` fallback. MIT.

![Liquid glass rendered in WebGL2: a pill refracting ceiling lights, two drops merging over a sunset, colour fringes, rain drops on glass](docs/hero.gif)

- **Real optics:** Snell refraction at both surfaces, Fresnel reflection on the edges and colour fringes from the Abbe number.
- **Shapes that merge:** rect, pill, circle and squircle, up to four at once, joined without a seam.
- **Surface effects:** rain drops, fluted glass, tiles, scratches, fog and frost.
- **Tiny:** about 23 kB, zero dependencies, ES module, CommonJS or a plain `<script>`, types included.
- **29 presets** in `presets/presets.json`, the same ones the [playground](https://eluan-ezg.github.io/liquid-glass-playground/) uses.

**[Live demo](https://eluan-ezg.github.io/liquid-glass-renderer/)** · **[Playground: tune and export a look](https://eluan-ezg.github.io/liquid-glass-playground/)** · [npm](packages/liquid-glass/) · [Good first issues](https://github.com/eluan-ezg/liquid-glass-renderer/labels/good%20first%20issue) · [Español](docs/i18n/README.es.md) · [日本語](README.ja.md)

## Quick start

```html
<canvas id="glass" style="position:fixed;inset:0;width:100%;height:100%"></canvas>
<script src="https://cdn.jsdelivr.net/gh/eluan-ezg/liquid-glass-renderer@v0.1.0/src/liquid-glass.js"></script>
<script>const img = new Image(); img.onload = () => LiquidGlass.mount(glass, { background: img, shapes: (w, h) => [{ x: w / 2, y: h / 2, w: 320, h: 96, shape: 'pill' }] }); img.src = 'your-photo.jpg';</script>
```

| | |
|---|---|
| ![Real refraction](docs/tiles/refraction.jpg) | ![Dispersion](docs/tiles/dispersion.jpg) |
| ![Shapes that merge](docs/tiles/merge.jpg) | ![Rain drops](docs/tiles/drops.jpg) |

<details>
<summary><b>API</b></summary>

- `LiquidGlass.mount(canvas, { background, shapes, params })` handles sizing, device pixel ratio and resize. It returns `{ update, redraw, refreshBackground, drawNow, destroy }`, or `null` without WebGL2.
- `LiquidGlass.create(canvas)` is the low-level renderer: `setBackground(source)`, `render(shapes, params, dpr)` and `destroy()`.
- `LiquidGlass.cssFallback(params, shape)` returns CSS declarations (`backdrop-filter`, rim and shadow) for browsers without WebGL2.
- `LiquidGlass.DEFAULTS` holds every parameter and its default value. All keys and ranges: [docs/parameters.md](docs/parameters.md).
- A shape is `{ x, y, w, h, shape, radius, rotation }` in CSS pixels, with `x, y` as the centre.
- The background is a picture you hand in: a canvas, an image or a video frame. Browsers do not let a page read its own live DOM.
- The glass only paints. Real buttons and text stay in the DOM above the canvas, so focus, links and screen readers keep working.

</details>

<details>
<summary><b>How the light works</b></summary>

- The shape is a signed distance field. Several shapes join through a smooth minimum, and the normal is the slope of the height field.
- Snell's law applies at the curved top and the flat bottom, with an air gap. The centre stays flat, so text under clear glass stays sharp.
- Dispersion follows Cauchy's formula fitted to `n_d` and the Abbe number, sampled across the spectrum.
- Reflection uses Schlick's Fresnel term: a glint on the lit edge and a soft counter reflection opposite.
- Every drop is a tiny spherical lens.

</details>

<details>
<summary><b>What is in this repo</b></summary>

| Path | What |
|---|---|
| `src/liquid-glass.js` | The renderer |
| `src/scenes.js` | Backgrounds drawn in code and content on the glass |
| `src/roles.js` | Role export runtime: one look per interface role, with an exactness test |
| `presets/presets.json` | Presets. `src/presets.js` is generated from it with `node tools/build-presets.mjs` |
| `packages/liquid-glass/` | The npm package `liquid-glass-renderer` |
| `examples/` | Button, card and merged pills |
| `tests/reference.html` | Pixel reference test: the title must start with PASS |

</details>

## Licence

| What | Licence |
|---|---|
| Everything in this repository | [MIT](LICENSE), Copyright (c) 2026 CleverEAde Tangarife Zäch |
| Photos in `docs/` | CC0, from the [playground's photo set](https://github.com/eluan-ezg/liquid-glass-playground/blob/main/assets/backgrounds/CREDITS.md) |

The [playground app](https://github.com/eluan-ezg/liquid-glass-playground) that uses this renderer has its own licence: PolyForm Noncommercial. Everything you export from it is MIT.

**Made by** CleverEAde Tangarife Zäch, maker of [Go and Grow](https://goandgrow.app). "Liquid glass" names a visual style; this project is not affiliated with Apple.
