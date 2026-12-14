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
assert.match(esm.cssFallback(esm.DEFAULTS, { w: 200, h: 60, shape: 'pill' }), /backdrop-filter/);

const cjs = require('./dist/liquid-glass.cjs');
assert.equal(cjs.VERSION, esm.VERSION);
assert.equal(typeof cjs.mount, 'function');
console.log('ok', esm.VERSION);
