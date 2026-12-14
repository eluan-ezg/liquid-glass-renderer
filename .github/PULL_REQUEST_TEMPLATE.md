## What does this change?

<!-- One or two sentences. Link the issue: "Closes #12". -->

## How did you check it?

- [ ] `index.html` and `examples/`: no console errors
- [ ] `tests/reference.html` title starts with `PASS` (or I regenerated the reference on purpose and say why below)
- [ ] `node tools/build-presets.mjs --check` and `npm test` in `packages/liquid-glass/` pass
- [ ] Browsers I tried: <!-- e.g. Chrome 131, Safari 18 -->

## Screenshot or short clip

<!-- For visual changes: before and after. -->

## Checklist

- [ ] No new libraries, no build step
- [ ] Every new file starts with an SPDX line
- [ ] New parameters have a default, a uniform, a type in index.d.ts and a row in docs/parameters.md
