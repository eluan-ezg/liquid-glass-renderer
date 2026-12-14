# liquid-glass-renderer

Liquid glass for the web in one small file, with no dependencies. A WebGL2 shader bends whatever lies behind a shape the way real glass does:

- refraction after Snell's law;
- Fresnel reflection;
- colour fringes from the Abbe number;
- shapes that merge into each other;
- drops, scratches, fluted glass, tiles, fog.

This is the renderer behind [Liquid Glass Playground](https://eluan-ezg.github.io/liquid-glass-playground/). Source: [eluan-ezg/liquid-glass-renderer](https://github.com/eluan-ezg/liquid-glass-renderer). Tune a look there, export it, and use the values here.

- About 23 kB packed, zero dependencies, MIT.
- Works as an ES module, as CommonJS or as a classic `<script>`.
- Without WebGL2, `mount` returns `null`. `cssFallback` then gives you a `backdrop-filter` version instead.

## Install

```sh
npm install liquid-glass-renderer
```

Or load it from a CDN, without any install:

```html
<!-- classic script, sets window.LiquidGlass -->
<script src="https://cdn.jsdelivr.net/npm/liquid-glass-renderer@0/dist/liquid-glass.js"></script>
<!-- or -->
<script src="https://unpkg.com/liquid-glass-renderer@0/dist/liquid-glass.js"></script>
```

```html
<script type="module">
  import LiquidGlass from 'https://cdn.jsdelivr.net/npm/liquid-glass-renderer@0/dist/liquid-glass.mjs';
</script>
```

## Use

```js
import { mount, cssFallback } from 'liquid-glass-renderer';

const canvas = document.querySelector('#glass');          // a canvas that covers the area behind your UI
const glass = mount(canvas, {
  background: (w, h, dpr) => myCanvasOrImage,             // a picture of what lies behind the glass
  shapes: (w, h) => [{ x: w / 2, y: h / 2, w: 320, h: 96, shape: 'pill' }],
  params: { bezel: 18, thickness: 14, gap: 12, dispersion: 6 }
});

if (!glass) {
  // No WebGL2: use the CSS fallback on your element instead
  myElement.style.cssText += cssFallback({ frost: 12 }, { w: 320, h: 96, shape: 'pill' });
}

// later
glass.update({ params: { frost: 6 } });
glass.destroy();
```

- A shape is `{ x, y, w, h, shape, radius, rotation }` in CSS pixels, with `x, y` as the centre. `shape` is `rect`, `pill`, `circle` or `squircle`. You can use up to four shapes. `params.merge` (in px) lets them flow together.
- `create(canvas)` is the low-level renderer: `setBackground(source)`, `render(shapes, params, dpr)` and `destroy()`.
- `DEFAULTS` holds every parameter with its default. Ranges are in the [parameter table](https://github.com/eluan-ezg/liquid-glass-renderer/blob/main/docs/parameters.md).
- The glass only paints. Keep your real buttons and text in the DOM on top of the canvas, so focus, links and screen readers keep working.
- The renderer cannot read the live DOM behind it; browsers do not allow that. You hand it a picture instead: a canvas you draw, an image or a video frame.

TypeScript types are included.

## Licence

MIT, Copyright (c) 2026 CleverEAde Tangarife Zäch. You can use it freely, also commercially.

The playground app in the same repository has its own licence (PolyForm Noncommercial). Code you export from the playground is MIT.
