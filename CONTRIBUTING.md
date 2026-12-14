# Contributing

Thanks for helping. The renderer has no libraries and no build step, so it is easy to get started.

## Where to start

- Look for issues labelled [`good first issue`](https://github.com/eluan-ezg/liquid-glass-renderer/labels/good%20first%20issue) or [`help wanted`](https://github.com/eluan-ezg/liquid-glass-renderer/labels/help%20wanted). Comment "I'd like to take this" and the issue is yours.
- **Add a preset.** Tune a look in the [playground](https://eluan-ezg.github.io/liquid-glass-playground/), choose **Export → JSON only**, and add an entry to `presets/presets.json`. Then run `node tools/build-presets.mjs`.
- **Write a wrapper** for React, Vue, Svelte or a web component. See `packages/README.md`.

## Run and check

```sh
git clone https://github.com/eluan-ezg/liquid-glass-renderer.git
cd liquid-glass-renderer
npx serve .        # or: python -m http.server 8000
```

1. Open `tests/reference.html`. The page title must start with `PASS`. If you changed the shader on purpose, open `tests/reference.html?generate` and replace `tests/reference-expected.js` with the printed values.
2. Open the files in `examples/` and `index.html`. The console must show no errors.
3. Run `node tools/build-presets.mjs --check`.
4. In `packages/liquid-glass/`, run `npm test`.

## Rules

- No runtime dependencies, no build step for the renderer.
- A new parameter needs four things: a default in `DEFAULTS`, a uniform in the shader, a row in the parameter docs, and a type in `packages/liquid-glass/index.d.ts`.
- Every source file starts with `// SPDX-License-Identifier: MIT`.
- Keep each pull request small and about one topic.

## Licence

Contributions are accepted under the [MIT licence](LICENSE). Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).
