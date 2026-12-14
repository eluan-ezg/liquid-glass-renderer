// SPDX-License-Identifier: MIT
/*! Liquid Glass roles · MIT License · Copyright (c) 2026 CleverEAde Tangarife Zäch
 * One look per interface role (buttons, navigation bar, modal ...), each with its own CSS class, stage marker and
 * an exactness test. The part inside factory() is copied into every role export, so a page that uses the export
 * runs exactly the same code as the playground.
 *
 *  LGRoles.mount(stage, { background })  stage: element with data-lg-role="<id>" that holds the .lg-<id> elements
 *  LGRoles.mountAll()                    mounts every [data-lg-role] stage of the page
 *  LGRoles.test()                        renders every role on the fixed test background, compares the block means
 *  LGRoles.fingerprint(params, shape)    block means of one look (16 x 10 blocks, RGB, mean times 100)
 */
(function (global) {
  'use strict';
  function factory() {
    var LG = global.LiquidGlass;
    var ROLES = [
      { id: 'buttons', name: 'Buttons', html: '<button class="lg-glass lg-buttons" type="button">Get started</button>' },
      { id: 'navbar', name: 'Navigation bar', html: '<nav class="lg-glass lg-navbar" aria-label="Main"><b>Northwind</b><a href="#">Product</a><a href="#">Pricing</a><a href="#">Docs</a></nav>' },
      { id: 'tabbar', name: 'Tab bar', html: '<nav class="lg-glass lg-tabbar" aria-label="Tabs"><a href="#" aria-current="page">Home</a><a href="#">Search</a><a href="#">Inbox</a><a href="#">Profile</a></nav>' },
      { id: 'cards', name: 'Cards', html: '<article class="lg-glass lg-cards"><small>Today</small><b>Weekly focus</b><span>Three calm hours, no meetings.</span></article>' },
      { id: 'modal', name: 'Modal', html: '<div class="lg-glass lg-modal" role="dialog" aria-label="Delete this draft?"><b>Delete this draft?</b><span>The draft and its notes will be gone.</span><span class="lg-acts"><button type="button">Cancel</button><button type="button">Delete</button></span></div>' },
      { id: 'sidebar', name: 'Sidebar', html: '<aside class="lg-glass lg-sidebar"><a href="#" aria-current="page">Home</a><a href="#">Projects</a><a href="#">Messages</a><a href="#">Settings</a></aside>' },
      { id: 'inputs', name: 'Inputs', html: '<input class="lg-glass lg-inputs" type="search" placeholder="Search" aria-label="Search">' },
      { id: 'chips', name: 'Chips and badges', html: '<span class="lg-glass lg-chips">New</span>' },
      { id: 'toasts', name: 'Toasts', html: '<div class="lg-glass lg-toasts" role="status">Saved to your library</div>' },
      { id: 'hero', name: 'Hero', html: '<section class="lg-glass lg-hero"><b>Build calm interfaces</b><span>Glass that bends light, not attention.</span></section>' }
    ];
    function role(id, name) {
      for (var i = 0; i < ROLES.length; i++) if (ROLES[i].id === id) return ROLES[i];
      return { id: id, name: name || id, html: '<div class="lg-glass lg-' + id + '">' + String(name || id).replace(/[&<>"]/g, '') + '</div>' };
    }
    // FNV-1a, 32 bit, as 8 hex digits. Identifies the shader and the values of a look.
    function hash(text) { var h = 0x811c9dc5; for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }

    /* ---------- exactness test ---------- */
    var W = 320, H = 200, BS = 20, TOL_BLOCK = 6, TOL_MEAN = 1.5;
    // Coloured cards with dark joints, only whole-pixel rectangles: the same on every browser.
    function testBackground() {
      var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
      x.fillStyle = '#1a1c22'; x.fillRect(0, 0, W, H);
      var cols = ['#ff8a65', '#ffd54f', '#81c784', '#64b5f6', '#ba68c8', '#4dd0e1', '#f06292', '#e0e0e0'];
      for (var r = 0; r < 9; r++) for (var k = -1; k < 9; k++) { x.fillStyle = cols[(k + r * 3 + 16) % cols.length]; x.fillRect(k * 40 + (r % 2 ? 20 : 0) + 2, r * 24 + 2, 36, 20); }
      return c;
    }
    // The shape of the look, scaled down to fit the test image (never up), centred, not rotated.
    function testShape(s) {
      var w = s.shape === 'circle' ? Math.min(s.w, s.h) : s.w, h = s.shape === 'circle' ? w : s.h, k = Math.min(1, 260 / w, 150 / h);
      return { x: W / 2, y: H / 2, w: Math.round(w * k), h: Math.round(h * k), shape: s.shape, radius: Math.round((s.radius || 0) * k), rotation: 0 };
    }
    var testCanvas = null, testRenderer = null, testBg = null;
    function fingerprint(params, shape) {
      if (!testRenderer) {
        testCanvas = document.createElement('canvas'); testCanvas.width = W; testCanvas.height = H;
        testRenderer = LG.create(testCanvas); if (!testRenderer) return null;
        testBg = testBackground(); testRenderer.setBackground(testBg);
      }
      var p = Object.assign({}, params); p.time = 0;
      testRenderer.render([testShape(shape)], p, 1);
      var gl = testRenderer.gl, px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
      var out = [];
      for (var by = 0; by < H / BS; by++) for (var bx = 0; bx < W / BS; bx++) {
        var sum = [0, 0, 0];
        for (var y = 0; y < BS; y++) for (var xx = 0; xx < BS; xx++) {
          var row = H - 1 - (by * BS + y), i = (row * W + bx * BS + xx) * 4; sum[0] += px[i]; sum[1] += px[i + 1]; sum[2] += px[i + 2];
        }
        out.push(Math.round(sum[0] / 4), Math.round(sum[1] / 4), Math.round(sum[2] / 4));
      }
      return out;
    }
    function compare(a, b) {
      if (!a || !b || a.length !== b.length) return { ok: false, maxBlock: null, mean: null };
      var max = 0, sum = 0;
      for (var i = 0; i < a.length; i++) { var d = Math.abs(a[i] - b[i]) / 100; max = Math.max(max, d); sum += d; }
      var mean = sum / a.length;
      return { ok: max <= TOL_BLOCK && mean <= TOL_MEAN, maxBlock: +max.toFixed(2), mean: +mean.toFixed(3) };
    }
    function data() { return global.LG_ROLES || { roles: {} }; }
    function test() {
      var roles = data().roles, out = { ok: true, shader: hash(LG.FRAG), roles: {} };
      if (data().shader && data().shader !== out.shader) out.shaderMismatch = true;
      Object.keys(roles).forEach(function (id) {
        var look = roles[id], r = compare(fingerprint(look.params, look.shape), look.reference);
        out.roles[id] = r; out.ok = out.ok && r.ok;
      });
      global.LG_ROLES_TEST = out;
      var el = document.getElementById('lg-test');
      if (el) el.textContent = 'Exactness test: ' + Object.keys(out.roles).map(function (id) { var r = out.roles[id]; return id + ' ' + (r.ok ? 'pass' : 'FAIL') + ' (largest block ' + r.maxBlock + ', mean ' + r.mean + ')'; }).join(' · ');
      return out;
    }

    /* ---------- live glass on a page ---------- */
    // A soft demo backdrop for the examples. On a real page pass what lies behind the stage instead.
    function demoBackground(pw, ph) {
      var c = document.createElement('canvas'); c.width = pw; c.height = ph; var x = c.getContext('2d');
      var g = x.createLinearGradient(0, 0, pw, ph); g.addColorStop(0, '#1d2a4a'); g.addColorStop(1, '#3a1d3f'); x.fillStyle = g; x.fillRect(0, 0, pw, ph);
      [['#ff7a59', 0.22, 0.35, 0.32], ['#46c2ff', 0.72, 0.62, 0.36], ['#ffd166', 0.55, 0.15, 0.22]].forEach(function (b) {
        var r = x.createRadialGradient(b[1] * pw, b[2] * ph, 0, b[1] * pw, b[2] * ph, b[3] * Math.max(pw, ph));
        r.addColorStop(0, b[0]); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, pw, ph);
      });
      x.fillStyle = 'rgba(255,255,255,0.10)';
      for (var i = 0; i < pw; i += Math.round(28 * pw / Math.max(1, pw / (global.devicePixelRatio || 1)))) x.fillRect(i, 0, Math.max(1, Math.round(pw / 400)), ph);
      return c;
    }
    function mount(stage, opts) {
      opts = opts || {};
      var id = stage.getAttribute('data-lg-role'), look = data().roles[id];
      if (!look || stage.__lg) return stage.__lg || null;
      var cv = document.createElement('canvas'); cv.className = 'lg-canvas'; cv.setAttribute('aria-hidden', 'true');
      stage.insertBefore(cv, stage.firstChild);
      var els = stage.querySelectorAll('.lg-' + id), bg = opts.background;
      var glass = LG.mount(cv, {
        params: look.params,
        shapes: function () {
          var sr = stage.getBoundingClientRect();
          return Array.prototype.slice.call(els, 0, 4).map(function (el) {
            var r = el.getBoundingClientRect(), w = r.width, h = r.height;
            return { x: r.left - sr.left + w / 2, y: r.top - sr.top + h / 2, w: w, h: h, shape: look.shape.shape, radius: Math.min(look.shape.radius || 0, Math.min(w, h) / 2), rotation: look.shape.rotation || 0 };
          });
        },
        background: typeof bg === 'function' ? bg : bg ? bg : demoBackground
      });
      if (glass) stage.classList.add('lg-live'); else cv.remove();
      stage.__lg = glass;
      return glass;
    }
    function mountAll(opts) { return Array.prototype.map.call(document.querySelectorAll('[data-lg-role]'), function (s) { return mount(s, opts); }); }
    return { ROLES: ROLES, role: role, hash: hash, testBackground: testBackground, testShape: testShape, fingerprint: fingerprint, compare: compare, test: test, mount: mount, mountAll: mountAll, demoBackground: demoBackground, TEST: { width: W, height: H, block: BS, tolBlock: TOL_BLOCK, tolMean: TOL_MEAN, dpr: 1 } };
  }
  var R = factory();
  R.SOURCE = '/*! Liquid Glass roles · SPDX-License-Identifier: MIT · Copyright (c) 2026 CleverEAde Tangarife Zäch */\n(function (global) {\n  \'use strict\';\n  global.LGRoles = (' + factory.toString() + ')();\n})(typeof window !== \'undefined\' ? window : globalThis);';
  global.LGRoles = R;
  // Every export of the playground is MIT licensed, even though the playground itself is not.
  R.EXPORT_LICENSE = 'SPDX-License-Identifier: MIT · Copyright (c) 2026 CleverEAde Tangarife Zäch · Made with Liquid Glass Playground. You may use, change and sell this code freely, also commercially; keep this notice.';

  /* ---------- building an export (playground only) ---------- */
  // looks: [{ id, name, source, params, shapes, background, ui }]
  function data(looks) {
    var LG = global.LiquidGlass, units = {};
    ((global.LGControls || {}).CONTROLS || []).forEach(function (c) { if (c.k.indexOf('f.') !== 0 && c.unit) units[c.k] = c.unit; });
    var out = { format: 'lg-roles', version: 1, license: R.EXPORT_LICENSE, runtime: LG.VERSION, shader: R.hash(LG.FRAG), created: new Date().toISOString().slice(0, 10),
      test: Object.assign({ background: 'cards' }, R.TEST), units: units, roles: {} };
    looks.forEach(function (l) {
      var params = Object.assign({}, LG.DEFAULTS, l.params); delete params.time;
      var f = l.shapes[0], shape = { shape: f.shape, w: f.shape === 'circle' ? Math.min(f.w, f.h) : f.w, h: f.shape === 'circle' ? Math.min(f.w, f.h) : f.h, radius: f.shape === 'rect' ? f.radius : f.shape === 'circle' || f.shape === 'pill' ? Math.min(f.w, f.h) / 2 : 0, rotation: f.rotation || 0 };
      out.roles[l.id] = { name: l.name, source: l.source || 'current', hash: R.hash(JSON.stringify(params) + JSON.stringify(shape)), params: params, shape: shape,
        playground: { background: l.background, ui: l.ui, shapes: l.shapes }, reference: R.fingerprint(params, shape) };
    });
    return out;
  }
  function css(d) {
    var LG = global.LiquidGlass, ids = Object.keys(d.roles);
    var head = '/* ' + R.EXPORT_LICENSE + ' */\n/* Liquid Glass roles, CSS part. Each .lg-<role> rule is the fallback without WebGL2 (blur, tint, rim, shadow; no refraction).\n' +
      '   Inside a stage with the class lg-live the WebGL glass is drawn behind the element, so the element itself turns transparent. */\n' +
      '.lg-glass { box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 18px; padding: 12px 22px; border: 0; margin: 0;\n' +
      '  font: 600 15px/1.3 system-ui, -apple-system, "Segoe UI", sans-serif; color: inherit; text-align: center; position: relative; z-index: 1; }\n' +
      '.lg-glass a { color: inherit; text-decoration: none; opacity: .78 } .lg-glass a[aria-current] { opacity: 1 }\n' +
      '.lg-glass b { font-weight: 700 } .lg-glass small { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; opacity: .7 }\n' +
      '.lg-glass button { font: inherit; color: inherit; border: 0; border-radius: 999px; padding: 7px 14px; background: rgba(128,128,128,.22); cursor: pointer }\n' +
      '[data-lg-role] { position: relative; isolation: isolate } [data-lg-role] > .lg-canvas { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0; display: block }\n' +
      '.lg-live .lg-glass { background: transparent !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; box-shadow: none !important; border-color: transparent !important }\n';
    return head + ids.map(function (id) {
      var r = d.roles[id], light = !r.playground.ui || r.playground.ui.textColor !== 'dark';
      var layout = { navbar: 'justify-content: flex-start; ', cards: 'flex-direction: column; align-items: flex-start; text-align: left; gap: 6px; ', modal: 'flex-direction: column; align-items: flex-start; text-align: left; gap: 8px; ',
        sidebar: 'flex-direction: column; align-items: stretch; text-align: left; gap: 10px; ', hero: 'flex-direction: column; gap: 10px; ', inputs: 'outline: none; text-align: left; ' }[id] || '';
      return '\n/* LG-ROLE: ' + id + ' · ' + r.name + ' · values hash ' + r.hash + ' */\n' +
        '.lg-' + id + ' {\n  ' + layout + 'color: ' + (light ? '#ffffff' : '#121419') + ';\n  ' + LG.cssFallback(r.params, r.shape).replace(/\n\s*/g, '\n  ') + '\n}\n' +
        (id === 'navbar' ? '.lg-navbar b { margin-right: auto }\n' : id === 'hero' ? '.lg-hero b { font-size: 34px; line-height: 1.05; letter-spacing: -.02em }\n' : id === 'modal' ? '.lg-modal .lg-acts { align-self: stretch; display: flex; justify-content: flex-end; gap: 8px }\n' : id === 'inputs' ? '.lg-inputs::placeholder { color: inherit; opacity: .6 }\n' : '') +
        '/* LG-ROLE END: ' + id + ' */\n';
    }).join('');
  }
  function header(d) {
    var ids = Object.keys(d.roles);
    return 'LIQUID GLASS ROLE EXPORT\n' + R.EXPORT_LICENSE + '\n' +
      'Format lg-roles 1 · runtime ' + d.runtime + ' · shader hash ' + d.shader + '\n\n' +
      'What this is: one self-contained HTML file with ' + ids.length + ' glass look' + (ids.length === 1 ? '' : 's') + ', one per interface role:\n' +
      ids.map(function (id) { return '  ' + id + ' (' + d.roles[id].name + '), values hash ' + d.roles[id].hash; }).join('\n') + '\n\n' +
      'Every role uses the same markers, so each part can be found by its role id:\n' +
      '  CSS:  /* LG-ROLE: <id> */ up to /* LG-ROLE END: <id> */, class .lg-<id>. Fallback without WebGL2.\n' +
      '  HTML: a stage element with data-lg-role="<id>" that holds the element with class lg-<id>.\n' +
      '  JSON: window.LG_ROLES.roles["<id>"]: exact values (params; units in LG_ROLES.units), shape, block-mean reference.\n' +
      '  Test: LGRoles.test() renders every role at 320 x 200 px, device pixel ratio 1, on a fixed test background\n' +
      '        and compares 16 x 10 block means with the reference (largest block at most 6, mean at most 1.5).\n\n' +
      'How to use a look on a page:\n' +
      '  1. Copy the two runtime scripts (LiquidGlass and LGRoles) and the LG_ROLES data unchanged. Do not round or rename values.\n' +
      '  2. Copy the CSS of the role. Wrap the element in a stage with data-lg-role="<id>" and give the element the class lg-<id>.\n' +
      '  3. Call LGRoles.mount(stage, { background: canvasOrImage }) with a picture of what lies behind the stage.\n' +
      '     Without a background the demo backdrop is used. Up to four .lg-<id> elements per stage share one canvas.\n' +
      '  4. Prove the look: open this file, the line "Exactness test" must say pass for every role.\n' +
      '     In another page call LGRoles.test() after loading LG_ROLES and check that the result has ok: true.\n' +
      'Without WebGL2 the stage gets no canvas and the .lg-<id> rule alone gives a blurred glass without refraction.' +
      (ids.some(function (id) { var pg = d.roles[id].playground || {}; return pg.background === 'apps'; }) ?
        '\n\nNote: The app logos and app names of the app row scene were deliberately left out: they are proprietary and not covered by the MIT licence. Neutral placeholder shapes stand in for them.' : '');
  }
  function html(d, withHeader) {
    var ids = Object.keys(d.roles);
    var top = withHeader ? '<!--\n' + header(d) + '\n-->\n' : '';
    return '<!DOCTYPE html>\n' + (withHeader ? '' : '<!-- ' + R.EXPORT_LICENSE + ' -->\n') + top + '<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Liquid Glass roles</title>\n<style>\n' +
      'body { margin: 0; padding: 28px; background: #0e1015; color: #e8e9ee; font: 14px/1.5 system-ui, sans-serif }\n' +
      '.lg-demo { margin: 0 0 22px; border-radius: 20px; overflow: hidden; min-height: 200px; display: flex; align-items: center; justify-content: center; padding: 40px 24px; background: #1d2a4a }\n' +
      '.lg-demo-label { margin: 0 0 8px; color: #aab; font-size: 12px; letter-spacing: .08em; text-transform: uppercase }\n#lg-test { font: 12px/1.6 ui-monospace, Consolas, monospace; color: #9fe0b8 }\n' +
      css(d) + '</style>\n</head>\n<body>\n<p id="lg-test">Exactness test: running</p>\n' +
      ids.map(function (id) {
        return '\n<!-- LG-ROLE: ' + id + ' · usage example -->\n<p class="lg-demo-label">' + d.roles[id].name.replace(/[&<>"]/g, '') + ' · data-lg-role="' + id + '"</p>\n' +
          '<div class="lg-demo" data-lg-role="' + id + '">\n  ' + R.role(id, d.roles[id].name).html + '\n</div>\n<!-- LG-ROLE END: ' + id + ' -->\n';
      }).join('') +
      '\n<script>\n' + global.LiquidGlass.SOURCE + '\n<\/script>\n<script>\n' + R.SOURCE + '\n<\/script>\n' +
      '<script>\n/* LG-ROLES DATA: exact values per role. Units of the params are in "units". */\nwindow.LG_ROLES = ' + json(d, 1) + ';\n<\/script>\n' +
      '<script>\nLGRoles.test();\nLGRoles.mountAll();\n<\/script>\n</body>\n</html>\n';
  }
  // Pretty JSON, but every block-mean reference stays on one line.
  function json(d, indent) {
    var refs = {}, c = JSON.parse(JSON.stringify(d));
    Object.keys(c.roles).forEach(function (id) { refs[id] = c.roles[id].reference; c.roles[id].reference = '@@REF:' + id + '@@'; });
    return JSON.stringify(c, null, indent).replace(/"@@REF:([a-z0-9-]+)@@"/g, function (m, id) { return JSON.stringify(refs[id]); });
  }
  function build(looks, kind) {
    var d = data(looks);
    if (kind === 'json') return json(d, 2);
    if (kind === 'css') return css(d);
    return html(d, kind === 'ai');
  }
  global.LGRolesBuild = { data: data, css: css, html: html, header: header, json: json, build: build };
})(typeof window !== 'undefined' ? window : globalThis);
