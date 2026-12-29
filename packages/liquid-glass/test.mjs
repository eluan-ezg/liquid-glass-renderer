// SPDX-License-Identifier: MIT
// Smoke test without a browser: every build loads and exposes the same API.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

const esm = await import('./dist/liquid-glass.mjs');
assert.equal(typeof esm.default.mount, 'function');
assert.equal(typeof esm.create, 'function');
assert.equal(typeof esm.cssFallback, 'function');
assert.equal(esm.DEFAULTS.ior, 1.517);
assert.equal(globalThis.LiquidGlass, undefined, 'the ES module must not leave a global behind');
const pill = esm.cssFallback(esm.DEFAULTS, { w: 200, h: 60, shape: 'pill' });
assert.match(pill, /backdrop-filter/);
assert.match(pill, /border-radius: 999px;/);
assert.match(pill, /backdrop-filter: blur\(1\.0px\)/);

const rect = esm.cssFallback(
  { ...esm.DEFAULTS, frost: 6, tint: '#123456' },
  { w: 200, h: 60, shape: 'rect', radius: 12, rotation: -15 }
);
assert.match(rect, /border-radius: 12px;/);
assert.match(rect, /backdrop-filter: blur\(7\.0px\)/);
assert.match(rect, /background: rgba\(18, 52, 86, /);
assert.match(rect, /transform: rotate\(-15deg\);/);

const cjs = require('./dist/liquid-glass.cjs');
assert.equal(cjs.VERSION, esm.VERSION);
assert.equal(typeof cjs.mount, 'function');
console.log('ok', esm.VERSION);
