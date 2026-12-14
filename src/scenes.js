// SPDX-License-Identifier: MIT
/*! Liquid Glass Playground · scenes · MIT License · Copyright (c) 2026 CleverEAde Tangarife Zäch
 *  Everything behind the glass is drawn in code: website layouts, surfaces, gradients, generated photo stand-ins.
 *  LGScenes.picture(widthPx, heightPx, scale, backgroundId, options) -> canvas
 *    scale: device pixels per CSS pixel · options.safe: { x, y, w, h } the free area in CSS px (layouts sit there)
 *    options.apps: optional data for the app row scene ({ title, kicker, link, apps: [[id, name, line, status, colour]] });
 *      without it neutral placeholder apps are drawn · options.icons: optional { id: loaded image } for that row · options.photo: a loaded image
 *  LGScenes.overlay(contentId, options) -> HTML for the content on the glass
 *  LGScenes.layoutOverlay(element, shape, contentId, options) -> fits the content inside the shape, never past its edge
 */
(function (global) {
  'use strict';
  function factory() {
    var FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, Roboto, sans-serif';
    function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

    // [id, name, family, light background?]
    var BACKGROUNDS = [
      ['apps', 'App row', 'web', false], ['landing', 'Landing page', 'web', false], ['pricing', 'Pricing', 'web', true],
      ['dashboard', 'App UI', 'web', true], ['blog', 'Blog grid', 'web', false], ['article', 'Article', 'web', true],
      ['tabbar', 'Tab bar', 'surface', true], ['band', 'Colour band', 'surface', false], ['grid', 'Grid', 'surface', false],
      ['dots', 'Dots', 'surface', true], ['stripes', 'Stripes', 'surface', false],
      ['night', 'Night', 'colour', false], ['dusk', 'Dusk', 'colour', false], ['sea', 'Sea', 'colour', false],
      ['neon', 'Neon', 'colour', false], ['light', 'Light', 'colour', true], ['grey', 'Grey', 'colour', true],
      ['landscape', 'Landscape (generated)', 'photo', false], ['beach', 'Beach (generated)', 'photo', true]
    ];
    var FAMILIES = [['web', 'Websites'], ['surface', 'Surfaces'], ['colour', 'Colour'], ['photo', 'Generated']];
    var CONTENT = [['none', 'None'], ['text', 'Text'], ['button', 'Button'], ['icon', 'Icon'], ['icons', 'Icon row'], ['tabs', 'Tab bar'], ['nav', 'Nav bar'], ['search', 'Search'], ['toggle', 'Toggle'], ['badge', 'Badge'], ['toast', 'Toast'], ['card', 'Card'], ['hero', 'Hero'], ['modal', 'Modal'], ['sidebar', 'Sidebar']];
    function info(id) { for (var i = 0; i < BACKGROUNDS.length; i++) if (BACKGROUNDS[i][0] === id) return BACKGROUNDS[i]; return null; }
    function isLight(id) { var b = info(id); return b ? b[3] : !!(global.LG_PHOTOS || []).filter(function (p) { return p.id === id && p.light; }).length; }

    /* ---------- drawing helpers ---------- */
    function rr(x, X, Y, W, H, R) { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, W, H, R); else x.rect(X, Y, W, H); }
    function font(x, weight, size) { x.font = weight + ' ' + size + 'px ' + FONT; }
    function wrap(x, text, maxW) {
      var words = text.split(' '), lines = [], line = '';
      words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
      if (line) lines.push(line); return lines;
    }
    function fitText(x, text, weight, size, maxW) { font(x, weight, size); var w = x.measureText(text).width; if (w > maxW) { size *= maxW / w; font(x, weight, size); } return size; }
    function glow(x, w, h, cx, cy, r, c) { var g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    function lin(x, x0, y0, x1, y1, stops) { var g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }
    function check(x, X, Y, s, col) { x.strokeStyle = col; x.lineWidth = 1.8 * s; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 4 * s, Y + 4 * s); x.lineTo(X + 11 * s, Y - 4 * s); x.stroke(); }

    /* ---------- colour backgrounds ---------- */
    function colour(x, w, h, id) {
      var m = Math.max(w, h);
      if (id === 'light') { x.fillStyle = '#eceef2'; x.fillRect(0, 0, w, h); glow(x, w, h, w * 0.2, h * 0.1, m * 0.7, 'rgba(255,255,255,.9)'); glow(x, w, h, w * 0.85, h * 0.9, m * 0.5, 'rgba(190,205,230,.6)'); }
      else if (id === 'dusk') { x.fillStyle = lin(x, 0, 0, w, h, [[0, '#24183f'], [0.5, '#9c3e66'], [1, '#eea05a']]); x.fillRect(0, 0, w, h); }
      else if (id === 'sea') { x.fillStyle = lin(x, 0, 0, w * 0.3, h, [[0, '#062436'], [0.55, '#0d6a78'], [1, '#69cdbc']]); x.fillRect(0, 0, w, h); }
      else if (id === 'neon') { x.fillStyle = '#09090f'; x.fillRect(0, 0, w, h); glow(x, w, h, w * 0.25, h * 0.65, m * 0.45, 'rgba(255,63,164,.6)'); glow(x, w, h, w * 0.75, h * 0.35, m * 0.42, 'rgba(45,226,255,.5)'); }
      else if (id === 'grey') { x.fillStyle = lin(x, 0, 0, 0, h, [[0, '#c4c8cd'], [1, '#a3a8ae']]); x.fillRect(0, 0, w, h); glow(x, w, h, w * 0.3, h * 0.2, m * 0.6, 'rgba(255,255,255,.35)'); }
      else { x.fillStyle = '#0e1015'; x.fillRect(0, 0, w, h); glow(x, w, h, w * 0.3, h * 0.2, m * 0.7, 'rgba(46,64,120,.55)'); glow(x, w, h, w * 0.8, h * 0.85, m * 0.5, 'rgba(110,60,140,.35)'); }
    }

    /* ---------- websites (laid out inside the free area S, in CSS px times s) ---------- */
    function container(S, s, maxW) { var cw = Math.min(S.w - 48, maxW || 1000); return { x: (S.x + (S.w - cw) / 2) * s, y: S.y * s, w: cw * s, h: S.h * s }; }
    function contours(x, w, h, s, col) {
      x.strokeStyle = col; x.lineWidth = Math.max(1, s);
      for (var k = 0; k < 14; k++) { x.beginPath(); for (var X = 0; X <= w; X += 12 * s) { var y = h * (0.06 + k * 0.075) + Math.sin(X / (190 * s) + k * 0.7) * 26 * s + Math.sin(X / (73 * s) + k) * 7 * s; if (X) x.lineTo(X, y); else x.moveTo(X, y); } x.stroke(); }
    }
    // Neutral placeholder apps for the app row scene: generic names and simple shapes, free to copy under MIT.
    // A page can hand in its own row through options.apps and options.icons.
    var APPS = [
      ['journal', 'Journal', 'Daily pages', 'Live', '#f2c14e'],
      ['run-club', 'Run club', 'Weekly runs', 'Beta', '#7fd6a8'],
      ['notes', 'Notes', 'Quick capture', 'Live', '#8fc4ff'],
      ['crew', 'Crew', 'Group plans', 'Soon', '#ffad94'],
      ['quest', 'Quest', 'Play outside', 'Live', '#c8b0ff']
    ];
    var APP_NOTE = 'The app logos and app names of the app row scene were deliberately left out: they are proprietary and not covered by the MIT licence. Neutral placeholder shapes stand in for them.';
    var APP_ROW = { kicker: 'YOUR APPS', title: 'Five apps, one row.', apps: APPS };
    // Where the kicker line of the app row sits, in CSS px. A page can put a real link there.
    function appRowLayout(S) {
      var cw = Math.min(S.w - 48, 1000, 760), top = S.y + S.h / 2 + 40 - 66;
      return { x: S.x + S.w / 2, y: top - 112, width: cw };
    }
    // A neutral placeholder icon: a coloured rounded square with one white shape.
    function placeholderIcon(x, ix, iy, is, colour, k) {
      x.fillStyle = lin(x, ix, iy, ix + is, iy + is, [[0, colour], [1, 'rgba(20,24,40,.9)']]); rr(x, ix, iy, is, is, is * 0.24); x.fill();
      var cx = ix + is / 2, cy = iy + is / 2, r = is * 0.22; x.fillStyle = 'rgba(255,255,255,.92)'; x.strokeStyle = 'rgba(255,255,255,.92)'; x.lineWidth = is * 0.07;
      x.beginPath();
      if (k % 5 === 0) { x.arc(cx, cy, r, 0, 7); x.fill(); }
      else if (k % 5 === 1) { x.moveTo(cx, cy - r * 1.1); x.lineTo(cx + r * 1.1, cy + r * 0.8); x.lineTo(cx - r * 1.1, cy + r * 0.8); x.closePath(); x.fill(); }
      else if (k % 5 === 2) { rr(x, cx - r, cy - r, r * 2, r * 2, r * 0.35); x.fill(); }
      else if (k % 5 === 3) { x.arc(cx, cy, r, 0, 7); x.stroke(); }
      else { x.moveTo(cx, cy - r * 1.2); x.lineTo(cx + r * 1.2, cy); x.lineTo(cx, cy + r * 1.2); x.lineTo(cx - r * 1.2, cy); x.closePath(); x.fill(); }
    }
    function apps(x, w, h, s, S, icons, row) {
      row = row && row.apps && row.apps.length ? row : APP_ROW; var list = row.apps;
      x.fillStyle = '#0a0b16'; x.fillRect(0, 0, w, h);
      glow(x, w, h, w * 0.2, h * 0.15, Math.max(w, h) * 0.6, 'rgba(60,70,150,.45)'); glow(x, w, h, w * 0.85, h * 0.9, Math.max(w, h) * 0.5, 'rgba(30,110,120,.3)');
      contours(x, w, h, s, 'rgba(255,255,255,.06)');
      var C = container(S, s, 760), n = list.length, iw = Math.min(124 * s, C.w / n), rowW = iw * n, X0 = C.x + (C.w - rowW) / 2;
      var cy = (S.y + S.h / 2 + 40) * s, top = cy - 66 * s;
      x.textAlign = 'center';
      // With a link the kicker is a real button in the page, so the picture leaves its place empty.
      if (!row.link) { x.fillStyle = 'rgba(255,255,255,.55)'; font(x, 600, 12 * s); x.fillText(String(row.kicker || '').toUpperCase(), C.x + C.w / 2, top - 112 * s); }
      x.fillStyle = '#f4f5f8'; var hs = fitText(x, row.title || '', 760, 40 * s, C.w); x.fillText(row.title || '', C.x + C.w / 2, top - 112 * s + hs * 1.3);
      list.forEach(function (a, i) {
        var mx = X0 + iw * (i + 0.5), is = Math.min(60 * s, iw * 0.62), ix = mx - is / 2, img = icons && icons[a[0]];
        x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 14 * s; x.shadowOffsetY = 6 * s;
        if (img && img.complete && img.naturalWidth) { rr(x, ix, top, is, is, is * 0.24); x.clip(); x.shadowColor = 'transparent'; x.drawImage(img, ix, top, is, is); }
        else placeholderIcon(x, ix, top, is, a[4], i);
        x.restore();
        x.fillStyle = '#f4f5f8'; fitText(x, a[1], 700, 14 * s, iw - 10 * s); x.fillText(a[1], mx, top + is + 24 * s);
        x.fillStyle = 'rgba(255,255,255,.6)'; fitText(x, a[2], 450, 11.5 * s, iw - 10 * s); x.fillText(a[2], mx, top + is + 42 * s);
        x.fillStyle = 'rgba(255,255,255,.78)'; var st = fitText(x, a[3], 600, 10.5 * s, iw - 22 * s), tw = x.measureText(a[3]).width;
        x.fillText(a[3], mx + 5 * s, top + is + 62 * s); x.fillStyle = a[4]; x.beginPath(); x.arc(mx - tw / 2 - 3 * s, top + is + 62 * s - st * 0.35, 3 * s, 0, 7); x.fill();
      });
      x.textAlign = 'left';
    }
    function landing(x, w, h, s, S) {
      x.fillStyle = '#0c0e13'; x.fillRect(0, 0, w, h); glow(x, w, h, w * 0.7, h * 0.3, Math.max(w, h) * 0.5, 'rgba(90,80,255,.35)'); glow(x, w, h, w * 0.85, h * 0.7, Math.max(w, h) * 0.35, 'rgba(255,110,140,.25)');
      var C = container(S, s, 1040), hy = C.y + 18 * s;
      x.fillStyle = 'rgba(255,255,255,.04)'; x.fillRect(0, C.y, w, 60 * s); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(0, C.y + 60 * s, w, s);
      x.fillStyle = lin(x, C.x, hy, C.x + 22 * s, hy + 22 * s, [[0, '#9b8cff'], [1, '#ff8fab']]); rr(x, C.x, hy, 22 * s, 22 * s, 7 * s); x.fill();
      x.fillStyle = '#fff'; font(x, 700, 16 * s); x.fillText('Northwind', C.x + 32 * s, hy + 16 * s);
      var links = ['Product', 'Pricing', 'Docs', 'Blog'], lx = C.x + C.w * 0.36;
      font(x, 500, 14 * s); x.fillStyle = 'rgba(255,255,255,.72)';
      if (C.w / s > 560) links.forEach(function (l) { x.fillText(l, lx, hy + 16 * s); lx += x.measureText(l).width + 26 * s; });
      x.fillStyle = '#fff'; rr(x, C.x + C.w - 92 * s, hy - 6 * s, 92 * s, 34 * s, 17 * s); x.fill(); x.fillStyle = '#0c0e13'; font(x, 650, 13 * s); x.textAlign = 'center'; x.fillText('Sign up', C.x + C.w - 46 * s, hy + 15 * s); x.textAlign = 'left';
      var two = C.w / s > 700, tw = two ? C.w * 0.54 : C.w, ty = C.y + 60 * s + Math.max(30 * s, (C.h - 60 * s - 330 * s) / 2);
      x.fillStyle = 'rgba(255,255,255,.08)'; rr(x, C.x, ty, 168 * s, 28 * s, 14 * s); x.fill(); x.fillStyle = '#c9c2ff'; font(x, 600, 12 * s); x.fillText('New  ·  Version 2.0', C.x + 14 * s, ty + 18.5 * s);
      x.fillStyle = '#fff'; var fs = Math.min(58 * s, tw / 6.2); font(x, 780, fs); x.fillText('Build calm', C.x, ty + 40 * s + fs); x.fillText('interfaces.', C.x, ty + 40 * s + fs * 2.05);
      x.fillStyle = 'rgba(255,255,255,.62)'; font(x, 400, 16 * s); var sub = wrap(x, 'A design system for products that stay out of the way. Clear type, quiet colour, honest motion.', tw - 20 * s);
      sub.forEach(function (l, i) { x.fillText(l, C.x, ty + 70 * s + fs * 2.05 + i * 24 * s); });
      var by = ty + 98 * s + fs * 2.05 + sub.length * 24 * s;
      x.fillStyle = '#fff'; rr(x, C.x, by, 140 * s, 44 * s, 22 * s); x.fill(); x.fillStyle = '#0c0e13'; font(x, 650, 14 * s); x.fillText('Get started', C.x + 30 * s, by + 27 * s);
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = s; rr(x, C.x + 154 * s, by + 0.5 * s, 130 * s, 43 * s, 22 * s); x.stroke(); x.fillStyle = '#fff'; x.fillText('Live demo', C.x + 184 * s, by + 27 * s);
      if (two) {
        var mx = C.x + C.w * 0.6, mw = C.w * 0.4, my = ty, mh = 300 * s;
        x.fillStyle = lin(x, mx, my, mx + mw, my + mh, [[0, '#6d5cff'], [0.55, '#c86bd8'], [1, '#ff9a7a']]); rr(x, mx, my, mw, mh, 22 * s); x.fill();
        x.fillStyle = 'rgba(255,255,255,.9)'; rr(x, mx + 20 * s, my + 20 * s, mw - 40 * s, 40 * s, 12 * s); x.fill();
        x.fillStyle = 'rgba(255,255,255,.25)'; for (var i = 0; i < 3; i++) { rr(x, mx + 20 * s + i * (mw - 40 * s) / 3, my + 80 * s, (mw - 40 * s) / 3 - 10 * s, 120 * s, 14 * s); x.fill(); }
        x.fillStyle = 'rgba(255,255,255,.5)'; rr(x, mx + 20 * s, my + 220 * s, (mw - 40 * s) * 0.7, 12 * s, 6 * s); x.fill(); rr(x, mx + 20 * s, my + 244 * s, (mw - 40 * s) * 0.45, 12 * s, 6 * s); x.fill();
      }
    }
    function pricing(x, w, h, s, S) {
      x.fillStyle = '#f4f5f7'; x.fillRect(0, 0, w, h); glow(x, w, h, w * 0.5, 0, Math.max(w, h) * 0.6, 'rgba(255,255,255,.9)');
      var C = container(S, s, 940), cols = C.w / s > 620 ? 3 : 2, gap = 16 * s, cw = (C.w - gap * (cols - 1)) / cols, ch = 300 * s;
      var top = C.y + Math.max(20 * s, (C.h - 90 * s - ch) / 2);
      x.textAlign = 'center'; x.fillStyle = '#14161b'; fitText(x, 'Simple pricing', 760, 34 * s, C.w); x.fillText('Simple pricing', C.x + C.w / 2, top + 30 * s);
      x.fillStyle = '#6b7079'; font(x, 400, 15 * s); x.fillText('Start free. Upgrade when it helps.', C.x + C.w / 2, top + 58 * s); x.textAlign = 'left';
      var plans = [['Starter', '$0', ['1 project', 'Community help', 'Basic export']], ['Pro', '$12', ['Unlimited projects', 'Priority help', 'All exports']], ['Team', '$29', ['Shared library', 'Roles and access', 'Audit log']]];
      plans.slice(0, cols).forEach(function (p, i) {
        var X = C.x + i * (cw + gap), Y = top + 86 * s, dark = i === 1;
        x.fillStyle = dark ? '#16181e' : '#ffffff'; rr(x, X, Y, cw, ch, 20 * s); x.fill();
        if (!dark) { x.strokeStyle = '#e1e3e8'; x.lineWidth = s; rr(x, X + 0.5 * s, Y + 0.5 * s, cw - s, ch - s, 20 * s); x.stroke(); }
        x.fillStyle = dark ? '#b8adff' : '#5b5fef'; font(x, 650, 13 * s); x.fillText(p[0].toUpperCase(), X + 22 * s, Y + 34 * s);
        x.fillStyle = dark ? '#fff' : '#14161b'; font(x, 780, 40 * s); x.fillText(p[1], X + 22 * s, Y + 86 * s);
        var pw = x.measureText(p[1]).width; x.fillStyle = dark ? 'rgba(255,255,255,.55)' : '#7b808a'; font(x, 450, 14 * s); x.fillText('/ month', X + 30 * s + pw, Y + 86 * s);
        p[2].forEach(function (f, k) { check(x, X + 22 * s, Y + 128 * s + k * 30 * s, s, dark ? '#9be3b5' : '#2fa864'); x.fillStyle = dark ? 'rgba(255,255,255,.85)' : '#30333a'; font(x, 450, 14 * s); x.fillText(f, X + 44 * s, Y + 133 * s + k * 30 * s); });
        x.fillStyle = dark ? '#fff' : '#14161b'; rr(x, X + 22 * s, Y + ch - 66 * s, cw - 44 * s, 42 * s, 21 * s); x.fill();
        x.fillStyle = dark ? '#14161b' : '#fff'; font(x, 650, 14 * s); x.textAlign = 'center'; x.fillText(i ? 'Choose ' + p[0] : 'Start free', X + cw / 2, Y + ch - 40 * s); x.textAlign = 'left';
      });
    }
    function dashboard(x, w, h, s, S) {
      x.fillStyle = '#eef0f4'; x.fillRect(0, 0, w, h);
      var C = container(S, s, 1000), side = C.w / s > 640 ? 170 * s : 0, top = C.y + 20 * s, H = C.h - 40 * s;
      if (side) {
        x.fillStyle = '#ffffff'; rr(x, C.x, top, side - 14 * s, H, 18 * s); x.fill();
        x.fillStyle = '#14161b'; font(x, 750, 15 * s); x.fillText('Orbit', C.x + 20 * s, top + 34 * s);
        ['Overview', 'Projects', 'Messages', 'Reports', 'Settings'].forEach(function (n, i) {
          if (i === 0) { x.fillStyle = '#eef0ff'; rr(x, C.x + 10 * s, top + 54 * s, side - 34 * s, 34 * s, 10 * s); x.fill(); }
          x.fillStyle = i === 0 ? '#4b4fe0' : '#5d626c'; font(x, i ? 500 : 650, 13.5 * s); x.fillText(n, C.x + 22 * s, top + 76 * s + i * 40 * s);
        });
      }
      var X0 = C.x + side, W0 = C.w - side, gap = 14 * s, sw = (W0 - 2 * gap) / 3;
      [['Revenue', '$48.2k', '+12%'], ['Active users', '3,914', '+4%'], ['Churn', '1.8%', '-0.3%']].forEach(function (k, i) {
        var X = X0 + i * (sw + gap); x.fillStyle = '#fff'; rr(x, X, top, sw, 92 * s, 16 * s); x.fill();
        x.fillStyle = '#7b808a'; font(x, 500, 12.5 * s); x.fillText(k[0], X + 16 * s, top + 26 * s);
        x.fillStyle = '#14161b'; fitText(x, k[1], 750, 26 * s, sw - 70 * s); x.fillText(k[1], X + 16 * s, top + 62 * s);
        x.fillStyle = i === 2 ? '#d9534f' : '#2fa864'; font(x, 600, 12 * s); x.fillText(k[2], X + sw - 52 * s, top + 62 * s);
      });
      var cy = top + 92 * s + gap, chh = Math.max(120 * s, H - 92 * s - gap);
      var cwid = W0 > 520 * s ? W0 * 0.62 : W0;
      x.fillStyle = '#fff'; rr(x, X0, cy, cwid - gap / 2, chh, 16 * s); x.fill();
      x.fillStyle = '#14161b'; font(x, 650, 14 * s); x.fillText('Weekly activity', X0 + 16 * s, cy + 28 * s);
      var gx = X0 + 16 * s, gw = cwid - gap / 2 - 32 * s, gy = cy + 50 * s, gh = chh - 70 * s;
      x.strokeStyle = '#eceef2'; x.lineWidth = s; for (var i = 0; i < 4; i++) { x.beginPath(); x.moveTo(gx, gy + gh * i / 3); x.lineTo(gx + gw, gy + gh * i / 3); x.stroke(); }
      var pts = [0.62, 0.52, 0.56, 0.42, 0.45, 0.3, 0.33, 0.18], line = function () {   // a smooth curve through the points (Catmull-Rom as Bezier)
        var P = pts.map(function (v, i) { return [gx + gw * i / (pts.length - 1), gy + gh * v]; });
        x.beginPath(); x.moveTo(P[0][0], P[0][1]);
        for (var i = 0; i < P.length - 1; i++) { var a = P[Math.max(0, i - 1)], b = P[i], c2 = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
          x.bezierCurveTo(b[0] + (c2[0] - a[0]) / 6, b[1] + (c2[1] - a[1]) / 6, c2[0] - (d[0] - b[0]) / 6, c2[1] - (d[1] - b[1]) / 6, c2[0], c2[1]); }
      };
      line(); x.lineTo(gx + gw, gy + gh); x.lineTo(gx, gy + gh); x.closePath(); x.fillStyle = lin(x, 0, gy, 0, gy + gh, [[0, 'rgba(91,95,239,.28)'], [1, 'rgba(91,95,239,0)']]); x.fill();
      line(); x.strokeStyle = '#5b5fef'; x.lineWidth = 2.5 * s; x.stroke();
      if (cwid < W0) {
        var lx = X0 + cwid + gap / 2, lw = W0 - cwid - gap / 2; x.fillStyle = '#fff'; rr(x, lx, cy, lw, chh, 16 * s); x.fill();
        x.fillStyle = '#14161b'; font(x, 650, 14 * s); x.fillText('Team', lx + 16 * s, cy + 28 * s);
        [['Mara', '#ffb48a'], ['Jon', '#8fd3ff'], ['Ines', '#b9a6ff'], ['Theo', '#9be3b5']].forEach(function (p, i) {
          var yy = cy + 58 * s + i * 42 * s; if (yy > cy + chh - 20 * s) return;
          x.fillStyle = p[1]; x.beginPath(); x.arc(lx + 30 * s, yy, 14 * s, 0, 7); x.fill();
          x.fillStyle = '#30333a'; font(x, 550, 13.5 * s); x.fillText(p[0], lx + 54 * s, yy + 5 * s);
        });
      }
    }
    function blog(x, w, h, s, S) {
      x.fillStyle = '#101216'; x.fillRect(0, 0, w, h);
      var C = container(S, s, 1000), cols = C.w / s > 700 ? 3 : 2, gap = 18 * s, cw = (C.w - gap * (cols - 1)) / cols, ih = cw * 0.58, ch = ih + 92 * s;
      var rows = Math.max(1, Math.floor((C.h - 60 * s) / (ch + gap))), top = C.y + Math.max(16 * s, (C.h - 56 * s - rows * ch - (rows - 1) * gap) / 2);
      x.fillStyle = '#fff'; fitText(x, 'Journal', 760, 30 * s, C.w); x.fillText('Journal', C.x, top + 30 * s);
      var art = [['#ff9a62', '#ffcf6e'], ['#4facfe', '#00f2fe'], ['#a18cd1', '#fbc2eb'], ['#43e97b', '#38f9d7'], ['#fa709a', '#fee140'], ['#667eea', '#764ba2']];
      var titles = ['Designing with less', 'Why motion should be honest', 'Colour that carries meaning', 'Notes on calm software', 'Type at small sizes', 'The case for defaults'];
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var i = (r * cols + c) % 6, X = C.x + c * (cw + gap), Y = top + 56 * s + r * (ch + gap);
        x.save(); rr(x, X, Y, cw, ih, 16 * s); x.clip();
        x.fillStyle = lin(x, X, Y, X + cw, Y + ih, [[0, art[i][0]], [1, art[i][1]]]); x.fillRect(X, Y, cw, ih);
        x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(X + cw * 0.72, Y + ih * 0.35, ih * 0.16, 0, 7); x.fill();
        x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.moveTo(X, Y + ih); x.lineTo(X + cw * 0.35, Y + ih * 0.5); x.lineTo(X + cw * 0.6, Y + ih * 0.78); x.lineTo(X + cw * 0.8, Y + ih * 0.6); x.lineTo(X + cw, Y + ih * 0.85); x.lineTo(X + cw, Y + ih); x.fill();
        x.restore();
        x.fillStyle = 'rgba(255,255,255,.5)'; font(x, 600, 11.5 * s); x.fillText(['ESSAY', 'NOTES', 'GUIDE'][i % 3], X, Y + ih + 24 * s);
        x.fillStyle = '#f1f2f5'; font(x, 650, 17 * s); wrap(x, titles[i], cw).slice(0, 2).forEach(function (l, k) { x.fillText(l, X, Y + ih + 48 * s + k * 22 * s); });
      }
    }
    var ARTICLE = ['Light that meets glass at an angle bends towards the normal. How far it bends depends on the refractive index, about 1.5 for window glass and 1.33 for water.',
      'Every colour bends a little differently: blue more than red. The Abbe number says how strongly a glass splits white light into colours. Crown glass splits little, flint glass a lot.',
      'At a grazing angle a glass surface reflects almost everything, seen from above almost nothing. This is why the edge of a lens looks bright and its centre stays clear.',
      'Where two drops touch, the edge turns soft. A smooth minimum of two distance fields gives the same shape, and its slope gives the light its path.'];
    function article(x, w, h, s, S) {
      x.fillStyle = '#f6f4ef'; x.fillRect(0, 0, w, h);
      var C = container(S, s, 640), y = C.y + Math.max(26 * s, (C.h - 520 * s) / 2);
      x.fillStyle = '#8a6a3a'; font(x, 650, 12 * s); x.fillText('FIELD NOTES  ·  6 MIN READ', C.x, y + 12 * s);
      x.fillStyle = '#1b1c1f'; var hs = fitText(x, 'How glass bends light', 760, 40 * s, C.w); x.fillText('How glass bends light', C.x, y + 22 * s + hs);
      y += 22 * s + hs + 30 * s;
      font(x, 400, 17 * s); x.fillStyle = '#34363b';
      ARTICLE.forEach(function (p) { wrap(x, p, C.w).forEach(function (l) { if (y < h) x.fillText(l, C.x, y); y += 28 * s; }); y += 14 * s; });
    }
    function tabbar(x, w, h, s, S) {
      colour(x, w, h, 'grey');
      var cx = (S.x + S.w / 2) * s, cy = (S.y + S.h / 2) * s, bw = Math.min(440, S.w - 40) * s, bh = 76 * s, X = cx - bw / 2, Y = cy - bh / 2;
      x.fillStyle = 'rgba(0,0,0,.18)'; rr(x, X, Y + 10 * s, bw, bh, bh / 2); x.fill();
      x.fillStyle = '#0d0e10'; rr(x, X, Y, bw, bh, bh / 2); x.fill();
      x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = 2.2 * s; x.lineCap = 'round'; x.lineJoin = 'round';
      ['Home', 'Recent', 'People', 'Files'].forEach(function (label, i) {
        var ix = X + bw * (0.125 + i * 0.25), iy = Y + bh / 2 - 7 * s; x.globalAlpha = i === 0 ? 1 : 0.7; x.beginPath();
        if (i === 0) { x.moveTo(ix - 9 * s, iy + 8 * s); x.lineTo(ix - 9 * s, iy - s); x.lineTo(ix, iy - 9 * s); x.lineTo(ix + 9 * s, iy - s); x.lineTo(ix + 9 * s, iy + 8 * s); x.closePath(); }
        else if (i === 1) { x.arc(ix, iy, 9 * s, 0, 7); x.moveTo(ix, iy - 4 * s); x.lineTo(ix, iy); x.lineTo(ix + 4 * s, iy + 2 * s); }
        else if (i === 2) { x.arc(ix, iy - 3 * s, 5 * s, 0, 7); x.moveTo(ix - 9 * s, iy + 9 * s); x.quadraticCurveTo(ix, iy - s, ix + 9 * s, iy + 9 * s); }
        else { x.rect(ix - 9 * s, iy - 8 * s, 18 * s, 16 * s); x.moveTo(ix - 9 * s, iy - 2 * s); x.lineTo(ix + 9 * s, iy - 2 * s); }
        x.stroke(); font(x, 600, 11 * s); x.textAlign = 'center'; x.fillText(label, ix, iy + 25 * s); x.textAlign = 'left';
      });
      x.globalAlpha = 1;
    }
    function band(x, w, h, s, S) {
      x.fillStyle = '#0b0710'; x.fillRect(0, 0, w, h);
      var X0 = S.x * s, Y0 = S.y * s, W0 = S.w * s, H0 = S.h * s, cols = ['#ff7a3d', '#ff3d6e', '#b13dff', '#ffd27a'];
      x.save(); x.lineCap = 'round';
      cols.forEach(function (c, k) {
        x.strokeStyle = c; x.lineWidth = (64 - k * 13) * s; x.shadowColor = c; x.shadowBlur = 44 * s; x.globalAlpha = 0.85;
        x.beginPath(); x.moveTo(X0 + W0 * (0.04 + k * 0.03), Y0 + H0 * 1.1); x.bezierCurveTo(X0 + W0 * 0.06, Y0 + H0 * 0.05, X0 + W0 * 0.8, Y0 + H0 * (0.02 + k * 0.04), X0 + W0 * (0.98 - k * 0.04), Y0 + H0 * 1.1); x.stroke();
      });
      x.restore();
    }
    function pattern(x, w, h, s, id) {
      var i, X, Y;
      if (id === 'grid') {
        colour(x, w, h, 'sea'); var g = 32 * s; x.lineWidth = Math.max(1, s);
        for (i = 0, X = 0; X < w; X += g, i++) { x.strokeStyle = i % 4 ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.32)'; x.beginPath(); x.moveTo(Math.round(X) + 0.5, 0); x.lineTo(Math.round(X) + 0.5, h); x.stroke(); }
        for (i = 0, Y = 0; Y < h; Y += g, i++) { x.strokeStyle = i % 4 ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.32)'; x.beginPath(); x.moveTo(0, Math.round(Y) + 0.5); x.lineTo(w, Math.round(Y) + 0.5); x.stroke(); }
      } else if (id === 'dots') {
        colour(x, w, h, 'light'); x.fillStyle = 'rgba(30,34,44,.35)'; var a = 22 * s;
        for (Y = a / 2; Y < h; Y += a) for (X = a / 2; X < w; X += a) { x.beginPath(); x.arc(X, Y, 1.7 * s, 0, 7); x.fill(); }
      } else {
        var st = 22 * s, fc = ['#f1f2f5', '#15171c', '#ff6b5a', '#15171c', '#ffd34d', '#15171c', '#4dd0e1', '#15171c'];
        for (i = 0, X = 0; X < w; X += st, i++) { x.fillStyle = fc[i % fc.length]; x.fillRect(X, 0, st + 1, h); }
      }
    }
    // Stand-ins until real photos are chosen: a generated landscape at sunset and a bright beach
    function landscape(x, w, h, s) {
      var r = rng(7), hz = h * 0.62, i, X;
      x.fillStyle = lin(x, 0, 0, 0, hz, [[0, '#3b4a7a'], [0.45, '#c9767a'], [0.8, '#f2b27a'], [1, '#f7d9a4']]); x.fillRect(0, 0, w, hz);
      var sun = x.createRadialGradient(w * 0.66, hz * 0.86, 0, w * 0.66, hz * 0.86, h * 0.45); sun.addColorStop(0, 'rgba(255,240,200,1)'); sun.addColorStop(0.08, 'rgba(255,226,170,.95)'); sun.addColorStop(1, 'rgba(255,200,150,0)'); x.fillStyle = sun; x.fillRect(0, 0, w, hz);
      [['#8a6a86', 0.55, 0.16], ['#5d4a6e', 0.6, 0.11], ['#3a3150', 0.66, 0.07]].forEach(function (g, k) {
        x.fillStyle = g[0]; x.beginPath(); x.moveTo(0, hz);
        for (X = 0; X <= w; X += 8 * s) x.lineTo(X, h * g[1] - h * g[2] * (0.5 + 0.5 * Math.sin(X / w * (5 + k * 2.3) + k * 1.7) * Math.cos(X / w * (2.1 + k) + k)));
        x.lineTo(w, hz); x.closePath(); x.fill();
      });
      x.fillStyle = lin(x, 0, hz, 0, h, [[0, '#d79a84'], [0.3, '#7d6680'], [1, '#2a2840']]); x.fillRect(0, hz, w, h - hz);
      for (i = 0; i < 90; i++) { var y = hz + Math.pow(r(), 1.6) * (h - hz), len = (20 + r() * 120) * s * (0.4 + (y - hz) / (h - hz)); var cx = w * 0.66 + (r() - 0.5) * w * 0.25 * (1 + (y - hz) / (h - hz)); x.fillStyle = 'rgba(255,225,180,' + (0.12 + r() * 0.35) + ')'; x.fillRect(cx - len / 2, y, len, Math.max(1, 1.5 * s)); }
    }
    function beach(x, w, h, s) {
      var r = rng(11), hz = h * 0.48, i, k;
      x.fillStyle = lin(x, 0, 0, 0, hz, [[0, '#2f7fd8'], [1, '#a8d4f5']]); x.fillRect(0, 0, w, hz);
      for (i = 0; i < 9; i++) { var cx = r() * w, cy = r() * hz * 0.7, cr = (40 + r() * 90) * s;
        for (k = 0; k < 5; k++) { var g = x.createRadialGradient(cx + (k - 2) * cr * 0.5, cy, 0, cx + (k - 2) * cr * 0.5, cy, cr * 0.7); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, hz); } }
      x.fillStyle = lin(x, 0, hz, 0, hz + h * 0.12, [[0, '#1f8fb0'], [1, '#7fd3d0']]); x.fillRect(0, hz, w, h * 0.12);
      x.fillStyle = lin(x, 0, hz + h * 0.12, 0, h, [[0, '#f1e6cf'], [1, '#e2cfa6']]); x.fillRect(0, hz + h * 0.12, w, h);
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3 * s; x.beginPath(); for (var X = 0; X <= w; X += 10 * s) x.lineTo(X, hz + h * 0.12 + Math.sin(X / (60 * s)) * 4 * s); x.stroke();
    }
    function photo(x, w, h, img) {
      var k = Math.max(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
      x.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    }

    function picture(w, h, scale, id, opts) {
      opts = opts || {};
      var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
      var x = c.getContext('2d'), s = scale || 1, W = c.width, H = c.height;
      var S = opts.safe || { x: 0, y: 0, w: W / s, h: H / s };
      x.textBaseline = 'alphabetic';
      if (opts.photo && opts.photo.naturalWidth) photo(x, W, H, opts.photo);
      else if (id === 'apps') apps(x, W, H, s, S, opts.icons, opts.apps);
      else if (id === 'landing') landing(x, W, H, s, S);
      else if (id === 'pricing') pricing(x, W, H, s, S);
      else if (id === 'dashboard') dashboard(x, W, H, s, S);
      else if (id === 'blog') blog(x, W, H, s, S);
      else if (id === 'article') article(x, W, H, s, S);
      else if (id === 'tabbar') tabbar(x, W, H, s, S);
      else if (id === 'band') band(x, W, H, s, S);
      else if (id === 'grid' || id === 'dots' || id === 'stripes') pattern(x, W, H, s, id);
      else if (id === 'landscape') landscape(x, W, H, s);
      else if (id === 'beach') beach(x, W, H, s);
      else colour(x, W, H, id);
      return c;
    }

    /* ---------- content on the glass ---------- */
    var ICON = {
      plus: '<path d="M12 5v14M5 12h14"/>', back: '<path d="M15 5l-7 7 7 7"/>', play: '<path d="M8 5.5v13l10-6.5z"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
      home: '<path d="M4 11l8-7 8 7v9H4z"/>', search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>', person: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 5-5 8-5s6.5 1 8 5"/>',
      bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>', share: '<path d="M12 4v11M7 9l5-5 5 5"/><path d="M5 14v5h14v-5"/>', more: '<circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/>',
      check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
      chat: '<path d="M5 6h14v10H9l-4 3z"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>'
    };
    var ICONS = ['plus', 'play', 'heart', 'search', 'share', 'bell'];
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function icon(n) { return '<svg class="lg-sym" viewBox="0 0 24 24" aria-hidden="true">' + (ICON[n] || ICON.plus) + '</svg>'; }
    function overlay(id, o) {
      o = o || {};
      var DEF = { button: 'Continue', card: 'Weekly focus', nav: 'Northwind', search: 'Search', badge: 'New', toast: 'Saved to your library', hero: 'Build calm interfaces', modal: 'Delete this draft?' };
      var label = esc(o.label || DEF[id] || 'Liquid Glass');
      var inner = '';
      if (id === 'text') inner = '<span class="lg-text">' + label + '</span>';
      else if (id === 'button') inner = '<span class="lg-button">' + label + '</span>';
      else if (id === 'icon') inner = '<span class="lg-one">' + icon(o.icon || 'plus') + '</span>';
      else if (id === 'icons') inner = '<span class="lg-row">' + icon('back') + icon('heart') + icon('share') + icon('more') + '</span>';
      else if (id === 'tabs') inner = '<span class="lg-tabs">' + [['home', 'Home'], ['search', 'Search'], ['bell', 'Inbox'], ['person', 'Profile']].map(function (t, i) { return '<span' + (i === 0 ? ' class="on"' : '') + '>' + icon(t[0]) + '<small>' + t[1] + '</small></span>'; }).join('') + '</span>';
      else if (id === 'card') inner = '<span class="lg-card"><small>Today</small><b>' + label + '</b><span>Three calm hours, no meetings. Phone stays in the other room.</span><i>Start</i></span>';
      else if (id === 'nav') inner = '<span class="lg-nav"><b>' + label + '</b><span>Product</span><span>Pricing</span><span>Docs</span><i>Sign in</i></span>';
      else if (id === 'search') inner = '<span class="lg-search">' + icon('search') + '<span>' + label + '</span></span>';
      else if (id === 'toggle') inner = '<span class="lg-toggle"><i></i></span>';
      else if (id === 'badge') inner = '<span class="lg-badge"><i></i>' + label + '</span>';
      else if (id === 'toast') inner = '<span class="lg-toast">' + icon('check') + '<span>' + label + '</span></span>';
      else if (id === 'hero') inner = '<span class="lg-hero"><small>New</small><b>' + label + '</b><span>Glass that bends light, not attention.</span><i>Get started</i></span>';
      else if (id === 'modal') inner = '<span class="lg-modal"><b>' + label + '</b><span>The draft and its notes will be gone.</span><span class="lg-acts"><i>Cancel</i><i class="pri">Delete</i></span></span>';
      else if (id === 'sidebar') inner = '<span class="lg-side">' + [['home', 'Home'], ['grid', 'Projects'], ['chat', 'Messages'], ['gear', 'Settings']].map(function (t, i) { return '<span' + (i === 0 ? ' class="on"' : '') + '>' + icon(t[0]) + '<small>' + t[1] + '</small></span>'; }).join('') + '</span>';
      return inner ? '<div class="lg-in">' + inner + '</div>' : '';
    }
    // Keeps the content inside the shape. The free width at any height comes from the shape itself (rounded box,
    // pill, circle or squircle). The content first wraps, then gets smaller; as a last resort the element clips at the shape.
    function layoutOverlay(el, f, id, o) {
      o = o || {};
      if (!f || id === 'none' || !el.firstChild) { el.style.display = 'none'; return 1; }
      el.style.display = 'block';
      var w = f.shape === 'circle' ? Math.min(f.w, f.h) : f.w, h = f.shape === 'circle' ? w : f.h, m = Math.min(w, h), A = w / 2, B = h / 2;
      var n = o.superN || 4, r = f.shape === 'circle' || f.shape === 'pill' ? m / 2 : f.shape === 'squircle' ? 0.273 * m : Math.min(f.radius || 0, m / 2);
      function halfWidthAt(b) {
        b = Math.min(Math.max(b, 0), B);
        if (f.shape === 'squircle') return A * Math.pow(Math.max(0, 1 - Math.pow(b / B, n)), 1 / n);
        var d = b - (B - r); return d <= 0 ? A : (A - r) + Math.sqrt(Math.max(0, r * r - d * d));
      }
      var eh = Math.max(10, Math.min(24, (o.bezel || 18) * 0.6 + m * 0.04)), ev = Math.max(6, eh * 0.6);   // air between content and edge grows with the glass
      el.style.width = w + 'px'; el.style.height = h + 'px';
      el.style.transform = 'translate(' + (f.x - w / 2) + 'px,' + (f.y - h / 2) + 'px) rotate(' + (f.rotation || 0) + 'deg)';
      el.style.borderRadius = f.shape === 'circle' || f.shape === 'pill' ? '9999px' : r + 'px';
      var inn = el.firstChild, c = inn.firstChild;
      var light = o.textColor !== 'dark', ts = +o.textShadow || 0;
      el.style.color = light ? '#fff' : '#121419';
      el.style.textShadow = ts > 0 ? '0 1px ' + (2 + ts * 6).toFixed(1) + 'px rgba(' + (light ? '0,0,0' : '255,255,255') + ',' + (ts * 0.75).toFixed(2) + ')' : 'none';
      function pad(px) { inn.style.padding = ev + 'px ' + Math.max(0, px) + 'px'; }
      function check() {
        var hc = c.offsetHeight, cw = Math.max(c.offsetWidth, c.scrollWidth);
        return c.scrollHeight <= hc + 2 && hc / 2 <= B - ev + 0.5 && cw / 2 <= halfWidthAt(hc / 2) - eh + 0.5;
      }
      // Largest useful scale per content: [half width, half height, cap] of the content at scale 1.
      var NAT = { card: [125, 75, 1.15], tabs: [130, 24, 1.2], nav: [190, 12, 1.25], search: [90, 12, 1.3], toggle: [0, 14, 1.6], badge: [30, 9, 1.3], toast: [110, 12, 1.25], hero: [150, 80, 1.2], modal: [125, 52, 1.15], sidebar: [60, 82, 1.2] }[id];
      var bMax = B - ev, sc = NAT ? Math.min(NAT[2], NAT[0] ? (halfWidthAt(bMax * 0.8) - eh) / NAT[0] : 9, bMax / NAT[1]) : Math.min(1.3, bMax / 17);
      sc = Math.max(0.3, sc); var ok = false;
      for (var i = 0; i < 32; i++) {
        el.style.setProperty('--s', sc.toFixed(3));
        pad(A - (halfWidthAt(bMax) - eh));                                      // widest box that uses the full height
        var a2 = halfWidthAt(Math.min(c.offsetHeight / 2 + 1, bMax)) - eh;      // shorter content may use more width
        pad(A - a2);
        if ((ok = check()) || sc <= 0.3) break;
        sc *= 0.93;
      }
      el.dataset.fit = ok ? 'ok' : 'clipped';
      return sc;
    }
    var OVERLAY_CSS = [
      '.lg-on{position:absolute;left:0;top:0;pointer-events:none;overflow:hidden;transform-origin:50% 50%;font-family:' + FONT + ';-webkit-font-smoothing:antialiased}',
      '.lg-in{box-sizing:border-box;width:100%;height:100%;display:flex;align-items:center;justify-content:center;text-align:center}',
      '.lg-in>*{max-width:100%;box-sizing:border-box}',
      '.lg-one{display:flex}.lg-one .lg-sym{width:calc(34px*var(--s,1));height:calc(34px*var(--s,1))}',
      '.lg-text{font-weight:700;letter-spacing:-.02em;font-size:calc(28px*var(--s,1));line-height:1.1;overflow-wrap:anywhere}',
      '.lg-button{font-weight:600;font-size:calc(18px*var(--s,1));line-height:1.15;overflow-wrap:anywhere}',
      '.lg-sym{width:calc(30px*var(--s,1));height:calc(30px*var(--s,1));flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
      '.lg-row{display:flex;gap:calc(22px*var(--s,1))}.lg-row .lg-sym{width:calc(24px*var(--s,1));height:calc(24px*var(--s,1))}',
      '.lg-tabs{display:flex;width:100%;justify-content:space-around;gap:calc(6px*var(--s,1))}.lg-tabs>span{display:flex;flex-direction:column;align-items:center;gap:2px;opacity:.62;min-width:0}.lg-tabs>span.on{opacity:1}',
      '.lg-tabs .lg-sym{width:calc(22px*var(--s,1));height:calc(22px*var(--s,1))}.lg-tabs small{font-size:calc(10.5px*var(--s,1));font-weight:600;white-space:nowrap}',
      '.lg-card{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:calc(6px*var(--s,1));text-align:left;font-size:calc(14px*var(--s,1));line-height:1.35}',
      '.lg-card small{font-size:.8em;letter-spacing:.08em;text-transform:uppercase;opacity:.7}.lg-card b{font-size:1.4em;letter-spacing:-.015em;line-height:1.15;overflow-wrap:anywhere}.lg-card>span{opacity:.82}',
      '.lg-nav{width:100%;display:flex;align-items:center;gap:calc(18px*var(--s,1));font-size:calc(14px*var(--s,1));white-space:nowrap}.lg-nav b{font-weight:750;margin-right:auto;letter-spacing:-.01em}.lg-nav span{opacity:.78}',
      '.lg-nav i,.lg-hero i,.lg-acts i{font-style:normal;font-weight:600;padding:calc(6px*var(--s,1)) calc(14px*var(--s,1));border-radius:999px;background:rgba(128,128,128,.2);box-shadow:inset 0 0 0 1px rgba(128,128,128,.4)}',
      '.lg-search{width:100%;display:flex;align-items:center;gap:calc(10px*var(--s,1));font-size:calc(15px*var(--s,1));text-align:left}.lg-search span{opacity:.62;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lg-search .lg-sym{width:calc(20px*var(--s,1));height:calc(20px*var(--s,1));opacity:.8}',
      '.lg-toggle{width:100%;display:flex;justify-content:flex-end}.lg-toggle i{width:calc(26px*var(--s,1));height:calc(26px*var(--s,1));border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.3),inset 0 0 0 1px rgba(0,0,0,.06)}',
      '.lg-badge{display:inline-flex;align-items:center;gap:calc(6px*var(--s,1));font-weight:650;font-size:calc(13px*var(--s,1));white-space:nowrap}.lg-badge i{width:calc(7px*var(--s,1));height:calc(7px*var(--s,1));border-radius:50%;background:#46d38a}',
      '.lg-toast{display:flex;align-items:center;gap:calc(10px*var(--s,1));font-weight:600;font-size:calc(14px*var(--s,1));text-align:left}.lg-toast .lg-sym{width:calc(20px*var(--s,1));height:calc(20px*var(--s,1))}',
      '.lg-hero{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:calc(8px*var(--s,1));text-align:left;font-size:calc(15px*var(--s,1));line-height:1.35}.lg-hero small{font-size:.75em;letter-spacing:.1em;text-transform:uppercase;opacity:.7}.lg-hero b{font-size:2.1em;line-height:1.05;letter-spacing:-.025em;overflow-wrap:anywhere}.lg-hero>span{opacity:.82}.lg-hero i{margin-top:calc(6px*var(--s,1))}',
      '.lg-modal{width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:calc(8px*var(--s,1));text-align:left;font-size:calc(14px*var(--s,1));line-height:1.35}.lg-modal b{font-size:1.3em;letter-spacing:-.01em;overflow-wrap:anywhere}.lg-modal>span{opacity:.78}.lg-acts{align-self:stretch;display:flex;justify-content:flex-end;gap:calc(8px*var(--s,1));margin-top:calc(8px*var(--s,1))}.lg-acts .pri{background:rgba(229,72,77,.85);color:#fff;box-shadow:none}',
      '.lg-side{width:100%;display:flex;flex-direction:column;gap:calc(6px*var(--s,1));text-align:left}.lg-side>span{display:flex;align-items:center;gap:calc(10px*var(--s,1));padding:calc(8px*var(--s,1)) calc(10px*var(--s,1));border-radius:calc(12px*var(--s,1));opacity:.7;font-size:calc(14px*var(--s,1))}.lg-side>span.on{opacity:1;background:rgba(128,128,128,.22)}.lg-side .lg-sym{width:calc(20px*var(--s,1));height:calc(20px*var(--s,1))}.lg-side small{font-size:1em;font-weight:600}',
      '.lg-card i{font-style:normal;font-weight:600;margin-top:calc(6px*var(--s,1));padding:calc(7px*var(--s,1)) calc(16px*var(--s,1));border-radius:999px;background:rgba(128,128,128,.2);box-shadow:inset 0 0 0 1px rgba(128,128,128,.4)}'
    ].join('\n');

    return { BACKGROUNDS: BACKGROUNDS, FAMILIES: FAMILIES, CONTENT: CONTENT, ICONS: ICONS, ICON: ICON, APPS: APPS, appRowLayout: appRowLayout, APP_NOTE: APP_NOTE, OVERLAY_CSS: OVERLAY_CSS, info: info, isLight: isLight, picture: picture, overlay: overlay, layoutOverlay: layoutOverlay };
  }
  var S = factory();
  S.SOURCE = '/*! Liquid Glass scenes · SPDX-License-Identifier: MIT · Copyright (c) 2026 CleverEAde Tangarife Zäch */\n(function (global) {\n  \'use strict\';\n  global.LGScenes = (' + factory.toString() + ')();\n})(typeof window !== \'undefined\' ? window : globalThis);';
  global.LGScenes = S;
})(typeof window !== 'undefined' ? window : globalThis);
