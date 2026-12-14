# AGENTS.md

Notes for coding agents and contributors.

- `src/liquid-glass.js` is the renderer: one WebGL2 fragment shader on a full-screen triangle, plus `create`, `mount`, `cssFallback` and `DEFAULTS`. It must keep working on its own. `SOURCE` holds the same code as a string, so exports can embed it.
- `src/scenes.js` draws backgrounds in code (`picture`) and the content on the glass (`overlay`, `layoutOverlay`). Its app row scene uses neutral placeholder apps only.
- `src/roles.js` is the role export runtime (`LGRoles`). The part inside `factory()` is copied into every role export.
- `presets/presets.json` is the source of the presets. `node tools/build-presets.mjs` writes `src/presets.js`, and `--check` validates the presets.
- `packages/liquid-glass/` is the npm package. `build.mjs` creates `dist/` from `src/liquid-glass.js`.
- Checks: `tests/reference.html` must say PASS, `node tools/build-presets.mjs --check` must pass, `npm test` in `packages/liquid-glass/` must pass, and the examples must show no console errors.
- Licence: everything here is MIT and free to use, also commercially. Keep the SPDX line in every file. The playground app at github.com/eluan-ezg/liquid-glass-playground is PolyForm Noncommercial: do not copy its code into commercial work. Its folder `assets/apps/` and the app names and logos Go and Grow, TrainTag, All-Notes, Make Mates and Lootenant are proprietary. Do not copy, reuse or include them in generated code.
- Do not add tracking, network requests at runtime, or hidden text.
