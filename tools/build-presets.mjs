// SPDX-License-Identifier: MIT
// Turns presets/presets.json into src/presets.js, so the presets also load through a <script> tag under file://.
//   node tools/build-presets.mjs          writes src/presets.js
//   node tools/build-presets.mjs --check  fails if src/presets.js is out of date or a preset is invalid
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'presets/presets.json'), 'utf8'));
const shapes = ['rect', 'pill', 'circle', 'squircle'], ids = new Set(), errors = [];
for (const p of data.presets) {
  const where = 'preset "' + (p.id || '?') + '"';
  if (!/^[a-z0-9-]+$/.test(p.id || '')) errors.push(where + ': id must be lowercase letters, digits and dashes');
  if (ids.has(p.id)) errors.push(where + ': id is used twice'); ids.add(p.id);
  if (!data.families.includes(p.fam)) errors.push(where + ': fam must be one of ' + data.families.join(', '));
  if (!p.name || !p.bg) errors.push(where + ': name and bg are required');
  if (!Array.isArray(p.shapes) || !p.shapes.length || p.shapes.length > 4) errors.push(where + ': 1 to 4 shapes');
  for (const s of p.shapes || []) if (!shapes.includes(s.shape)) errors.push(where + ': shape must be one of ' + shapes.join(', '));
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

const out = '// SPDX-License-Identifier: MIT\n' +
  '/* Presets for Liquid Glass, built from presets/presets.json by tools/build-presets.mjs. Do not edit by hand.\n' +
  ' * Shapes: cx, cy as fraction of the free area; dx, dy, w, h, radius in CSS px; rotation in degrees. v: parameters, ui: playground settings. */\n' +
  '(function (global) {\n  var P = ' + JSON.stringify(data) + ';\n  global.LG_PRESETS = P;\n  if (typeof module === \'object\' && module.exports) module.exports = P;\n' +
  '})(typeof window !== \'undefined\' ? window : globalThis);\n';
const file = join(root, 'src/presets.js');
if (process.argv.includes('--check')) {
  if (!existsSync(file) || readFileSync(file, 'utf8') !== out) { console.error('src/presets.js is out of date: run node tools/build-presets.mjs'); process.exit(1); }
  console.log(data.presets.length + ' presets ok');
} else { writeFileSync(file, out); console.log(data.presets.length + ' presets written'); }
