// SPDX-License-Identifier: MIT
// Builds dist/ from the one renderer file in the repo, src/liquid-glass.js. No dependencies.
// dist/liquid-glass.js   classic script, sets window.LiquidGlass (for <script> and CDNs)
// dist/liquid-glass.cjs  CommonJS (require)
// dist/liquid-glass.mjs  ES module: default export plus named exports, no global left behind
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, '../../src/liquid-glass.js'), 'utf8');
const pkg = JSON.parse(readFileSync(join(here, 'package.json'), 'utf8'));
const version = /VERSION: '([^']+)'/.exec(src);
if (!version || version[1] !== pkg.version) throw new Error('Version in src/liquid-glass.js (' + (version && version[1]) + ') and package.json (' + pkg.version + ') differ');

const call = "})(typeof window !== 'undefined' ? window : globalThis);";
if (src.trimEnd().slice(-call.length) !== call) throw new Error('Unexpected end of src/liquid-glass.js; update build.mjs');
const body = src.trimEnd().slice(0, -call.length);

const esm = src.slice(0, src.indexOf('*/') + 2) + '\n' +
  "const __g = typeof window !== 'undefined' ? window : globalThis;\n" +
  'const __had = Object.prototype.hasOwnProperty.call(__g, "LiquidGlass"), __prev = __g.LiquidGlass;\n' +
  body.slice(src.indexOf('*/') + 2) + '})(__g);\n' +
  'const LiquidGlass = __g.LiquidGlass;\n' +
  'if (__had) __g.LiquidGlass = __prev; else delete __g.LiquidGlass;\n' +
  'export default LiquidGlass;\n' +
  'export const { create, mount, cssFallback, DEFAULTS, VERSION, SOURCE } = LiquidGlass;\n';

mkdirSync(join(here, 'dist'), { recursive: true });
writeFileSync(join(here, 'dist/liquid-glass.js'), src);
writeFileSync(join(here, 'dist/liquid-glass.cjs'), src);
writeFileSync(join(here, 'dist/liquid-glass.mjs'), esm);
// The renderer is MIT licensed; the package ships the repository LICENSE.
writeFileSync(join(here, 'LICENSE'), readFileSync(join(here, '../../LICENSE'), 'utf8'));
console.log('built dist/ for', pkg.name, pkg.version);
