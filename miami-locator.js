/* ============================================================================
 * miami-locator.js — Mini-Localizador Vectorial del Complejo Proyecto MIAMI
 * Muestra las 4 torres en gris arquitectónico difuminado, el departamento
 * activo resaltado en ROJO vivo y la columna vertical de piso (P1–P5/Azotea).
 * Compatible como script clásico en index.html y cargado en las 16 págs. AR.
 * ============================================================================ */
(function () {
  'use strict';

  var TOWER_NAMES = {
    A: 'Torre A · Kendall',
    B: 'Torre B · Brickell',
    C: 'Torre C · Keybiscayne',
    D: 'Torre D · Wynwood',
    S: 'Sótanos · Cocheras'
  };

  // Siluetas oficiales (u, v en 0..100) fieles a towers3d.js
  var TOWER_SHELLS = [
    { id: 'A', label: 'A', u0: 7.4,  v0: 0.0,  u1: 23.6, v1: 100.0, lx: 15.5, ly: 50.0 },
    { id: 'B', label: 'B', u0: 28.8, v0: 2.5,  u1: 73.6, v1: 46.6,  lx: 51.2, ly: 22.0 },
    { id: 'C', label: 'C', u0: 79.2, v0: 0.0,  u1: 95.4, v1: 100.0, lx: 87.3, ly: 50.0 },
    { id: 'D', label: 'D', u0: 28.8, v0: 74.5, u1: 73.6, v1: 100.0, lx: 51.2, ly: 89.0 }
  ];

  // Huellas exactas por unidad (fieles a towers3d.js)
  var UNIT_COORDS = {
    // --- TORRE A · KENDALL ---
    'a-p1':  { t: 'A', u0: 7.4,  v0: 0.0,  u1: 23.6, v1: 80.8, fl: [1], lbl: 'Piso 1 · Áreas Comunes', view: 'Parque & Calle' },
    'a-201': { t: 'A', u0: 7.4,  v0: 0.0,  u1: 15.6, v1: 42.5, fl: [2], lbl: 'Piso 2', view: 'Vista Calle' },
    'a-202': { t: 'A', u0: 15.6, v0: 0.0,  u1: 23.6, v1: 32.0, fl: [2], lbl: 'Piso 2', view: 'Parcial Parque' },
    'a-203': { t: 'A', u0: 16.2, v0: 32.0, u1: 23.6, v1: 68.0, fl: [2], lbl: 'Piso 2', view: 'Parque 100%' },
    'a-204': { t: 'A', u0: 15.6, v0: 68.0, u1: 23.6, v1: 100.0, fl: [2], lbl: 'Piso 2', view: 'Parcial Parque' },
    'a-205': { t: 'A', u0: 7.4,  v0: 55.5, u1: 15.6, v1: 100.0, fl: [2], lbl: 'Piso 2', view: 'Vista Calle' },
    'a-305': { t: 'A', u0: 7.4,  v0: 55.5, u1: 15.6, v1: 100.0, fl: [3], lbl: 'Piso 3', view: 'Vista Calle' },
    'a-405': { t: 'A', u0: 7.4,  v0: 55.5, u1: 15.6, v1: 100.0, fl: [4], lbl: 'Piso 4', view: 'Vista Calle' },
    'a-501': { t: 'A', u0: 7.4,  v0: 0.0,  u1: 15.6, v1: 42.5, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Vista Calle', dx: true },
    'a-502': { t: 'A', u0: 15.6, v0: 0.0,  u1: 23.6, v1: 32.0, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Parcial Parque', dx: true },
    'a-503': { t: 'A', u0: 16.2, v0: 32.0, u1: 23.6, v1: 68.0, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Parque 100%', dx: true },
    'a-504': { t: 'A', u0: 15.6, v0: 68.0, u1: 23.6, v1: 100.0, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Parcial Parque', dx: true },

    // --- TORRE B · BRICKELL ---
    'b-101': { t: 'B', u0: 33.0, v0: 2.5,  u1: 50.2, v1: 26.5, fl: [1], lbl: 'Piso 1 + Terraza', view: 'Terraza Norte' },
    'b-102': { t: 'B', u0: 52.0, v0: 2.5,  u1: 69.5, v1: 26.5, fl: [1], lbl: 'Piso 1 + Terraza', view: 'Terraza Norte' },
    'b-104': { t: 'B', u0: 40.0, v0: 29.0, u1: 61.2, v1: 52.5, fl: [1], lbl: 'Piso 1 + Terraza', view: 'Parque 100%' },
    'b-201': { t: 'B', u0: 33.0, v0: 10.2, u1: 50.2, v1: 26.5, fl: [2], lbl: 'Piso 2', view: 'Vista Interna' },
    'b-301': { t: 'B', u0: 33.0, v0: 10.2, u1: 50.2, v1: 26.5, fl: [3], lbl: 'Piso 3', view: 'Vista Interna' },
    'b-401': { t: 'B', u0: 33.0, v0: 10.2, u1: 50.2, v1: 26.5, fl: [4], lbl: 'Piso 4', view: 'Vista Interna' },
    'b-202': { t: 'B', u0: 52.0, v0: 10.2, u1: 69.5, v1: 26.5, fl: [2], lbl: 'Piso 2', view: 'Vista Interna' },
    'b-302': { t: 'B', u0: 52.0, v0: 10.2, u1: 69.5, v1: 26.5, fl: [3], lbl: 'Piso 3', view: 'Vista Interna' },
    'b-402': { t: 'B', u0: 52.0, v0: 10.2, u1: 69.5, v1: 26.5, fl: [4], lbl: 'Piso 4', view: 'Vista Interna' },
    'b-203': { t: 'B', u0: 61.4, v0: 26.8, u1: 73.6, v1: 46.6, fl: [2], lbl: 'Piso 2', view: 'Parque 100%' },
    'b-303': { t: 'B', u0: 61.4, v0: 26.8, u1: 73.6, v1: 46.6, fl: [3], lbl: 'Piso 3', view: 'Parque 100%' },
    'b-204': { t: 'B', u0: 40.0, v0: 29.0, u1: 61.2, v1: 46.6, fl: [2], lbl: 'Piso 2', view: 'Parque 100%' },
    'b-304': { t: 'B', u0: 40.0, v0: 29.0, u1: 61.2, v1: 46.6, fl: [3], lbl: 'Piso 3', view: 'Parque 100%' },
    'b-205': { t: 'B', u0: 28.8, v0: 26.8, u1: 39.8, v1: 46.6, fl: [2], lbl: 'Piso 2', view: 'Parque 100%' },
    'b-305': { t: 'B', u0: 28.8, v0: 26.8, u1: 39.8, v1: 46.6, fl: [3], lbl: 'Piso 3', view: 'Parque 100%' },
    'b-405': { t: 'B', u0: 28.8, v0: 26.8, u1: 39.8, v1: 46.6, fl: [4], lbl: 'Piso 4', view: 'Parque 100%' },
    'b-501': { t: 'B', u0: 33.0, v0: 10.2, u1: 50.2, v1: 26.5, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Vista Interna', dx: true },
    'b-502': { t: 'B', u0: 52.0, v0: 10.2, u1: 69.5, v1: 26.5, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Vista Interna', dx: true },
    'b-503': { t: 'B', u0: 61.4, v0: 26.8, u1: 73.6, v1: 46.6, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Parque 100%', dx: true },
    'b-504': { t: 'B', u0: 39.8, v0: 26.8, u1: 61.4, v1: 46.6, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Parque 100%', dx: true },
    'b-505': { t: 'B', u0: 28.8, v0: 26.8, u1: 39.8, v1: 46.6, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Parque 100%', dx: true },

    // --- TORRE C · KEYBISCAYNE ---
    'c-101': { t: 'C', u0: 88.2, v0: 52.0, u1: 95.4, v1: 92.5, fl: [1], lbl: 'Piso 1 + Terraza', view: 'Vista Interna' },
    'c-103': { t: 'C', u0: 73.8, v0: 28.5, u1: 86.6, v1: 72.5, fl: [1], lbl: 'Piso 1 + Terraza', view: 'Parque 100%' },
    'c-105': { t: 'C', u0: 88.2, v0: 10.5, u1: 95.4, v1: 44.0, fl: [1], lbl: 'Piso 1 + Terraza', view: 'Vista Interna' },
    'c-201': { t: 'C', u0: 88.2, v0: 52.0, u1: 95.4, v1: 92.5, fl: [2], lbl: 'Piso 2', view: 'Vista Interna' },
    'c-301': { t: 'C', u0: 88.2, v0: 52.0, u1: 95.4, v1: 92.5, fl: [3], lbl: 'Piso 3', view: 'Vista Interna' },
    'c-401': { t: 'C', u0: 88.2, v0: 52.0, u1: 95.4, v1: 92.5, fl: [4], lbl: 'Piso 4', view: 'Vista Interna' },
    'c-202': { t: 'C', u0: 79.2, v0: 73.0, u1: 88.0, v1: 100.0, fl: [2], lbl: 'Piso 2', view: 'Parcial Parque' },
    'c-302': { t: 'C', u0: 79.2, v0: 73.0, u1: 88.0, v1: 100.0, fl: [3], lbl: 'Piso 3', view: 'Parcial Parque' },
    'c-402': { t: 'C', u0: 79.2, v0: 73.0, u1: 88.0, v1: 100.0, fl: [4], lbl: 'Piso 4', view: 'Parcial Parque' },
    'c-203': { t: 'C', u0: 79.2, v0: 28.5, u1: 86.6, v1: 72.5, fl: [2], lbl: 'Piso 2', view: 'Parque 100%' },
    'c-303': { t: 'C', u0: 79.2, v0: 28.5, u1: 86.6, v1: 72.5, fl: [3], lbl: 'Piso 3', view: 'Parque 100%' },
    'c-403': { t: 'C', u0: 79.2, v0: 28.5, u1: 86.6, v1: 72.5, fl: [4], lbl: 'Piso 4', view: 'Parque 100%' },
    'c-204': { t: 'C', u0: 79.2, v0: 0.0,  u1: 87.2, v1: 28.0, fl: [2], lbl: 'Piso 2', view: 'Parcial Parque' },
    'c-304': { t: 'C', u0: 79.2, v0: 0.0,  u1: 87.2, v1: 28.0, fl: [3], lbl: 'Piso 3', view: 'Parcial Parque' },
    'c-404': { t: 'C', u0: 79.2, v0: 0.0,  u1: 87.2, v1: 28.0, fl: [4], lbl: 'Piso 4', view: 'Parcial Parque' },
    'c-205': { t: 'C', u0: 87.8, v0: 16.0, u1: 95.4, v1: 44.0, fl: [2], lbl: 'Piso 2', view: 'Vista Interna' },
    'c-305': { t: 'C', u0: 87.8, v0: 16.0, u1: 95.4, v1: 44.0, fl: [3], lbl: 'Piso 3', view: 'Vista Interna' },
    'c-405': { t: 'C', u0: 87.8, v0: 16.0, u1: 95.4, v1: 44.0, fl: [4], lbl: 'Piso 4', view: 'Vista Interna' },
    'c-206': { t: 'C', u0: 87.8, v0: 0.0,  u1: 95.4, v1: 15.5, fl: [2], lbl: 'Piso 2', view: 'Vista Interna' },
    'c-306': { t: 'C', u0: 87.8, v0: 0.0,  u1: 95.4, v1: 15.5, fl: [3], lbl: 'Piso 3', view: 'Vista Interna' },
    'c-406': { t: 'C', u0: 87.8, v0: 0.0,  u1: 95.4, v1: 15.5, fl: [4], lbl: 'Piso 4', view: 'Vista Interna' },
    'c-501': { t: 'C', u0: 88.0, v0: 52.0, u1: 95.4, v1: 92.5, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Vista Interna', dx: true },
    'c-502': { t: 'C', u0: 79.2, v0: 73.0, u1: 87.6, v1: 100.0, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Parcial Parque', dx: true },
    'c-503': { t: 'C', u0: 79.2, v0: 28.5, u1: 86.6, v1: 72.5, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Parque 100%', dx: true },
    'c-504': { t: 'C', u0: 79.2, v0: 0.0,  u1: 87.6, v1: 28.0, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Parcial Parque', dx: true },
    'c-505': { t: 'C', u0: 88.2, v0: 10.5, u1: 95.4, v1: 44.0, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Vista Interna', dx: true },

    // --- TORRE D · WYNWOOD ---
    'd-101': { t: 'D', u0: 31.3, v0: 74.5, u1: 49.4, v1: 100.0, fl: [1], lbl: 'Piso 1 + Terraza', view: 'Parque 100%' },
    'd-102': { t: 'D', u0: 54.6, v0: 74.5, u1: 73.6, v1: 100.0, fl: [1], lbl: 'Piso 1 + Terraza', view: 'Parque 100%' },
    'd-301': { t: 'D', u0: 28.8, v0: 81.2, u1: 49.4, v1: 100.0, fl: [3], lbl: 'Piso 3', view: 'Parque 100%' },
    'd-401': { t: 'D', u0: 28.8, v0: 81.2, u1: 49.4, v1: 100.0, fl: [4], lbl: 'Piso 4', view: 'Parque 100%' },
    'd-202': { t: 'D', u0: 54.6, v0: 81.2, u1: 73.6, v1: 100.0, fl: [2], lbl: 'Piso 2', view: 'Parque 100%' },
    'd-302': { t: 'D', u0: 54.6, v0: 81.2, u1: 73.6, v1: 100.0, fl: [3], lbl: 'Piso 3', view: 'Parque 100%' },
    'd-402': { t: 'D', u0: 54.6, v0: 81.2, u1: 73.6, v1: 100.0, fl: [4], lbl: 'Piso 4', view: 'Parque 100%' },
    'd-502': { t: 'D', u0: 54.6, v0: 81.2, u1: 73.6, v1: 100.0, fl: [5, 6], lbl: 'Piso 5 + Azotea', view: 'Parque 100%', dx: true },

    // --- SÓTANOS ---
    's-1':   { t: 'S', u0: 7.4,  v0: 0.0,  u1: 95.4, v1: 100.0, fl: [-1], lbl: 'Sótano 1', view: 'Cocheras E-1 a E-46' },
    's-2':   { t: 'S', u0: 7.4,  v0: 0.0,  u1: 95.4, v1: 100.0, fl: [-2], lbl: 'Sótano 2', view: 'Cocheras y Depósitos' }
  };

  function normalizeUnitId(raw) {
    if (!raw) return 'c-501';
    var s = String(raw).trim().toLowerCase().replace(/\s+/g, '');
    if (UNIT_COORDS[s]) return s;
    // ar-a-p1.html -> a-p1, ar-c501.html -> c-501, C501 -> c-501, P1-A -> a-p1
    s = s.replace(/^ar-/, '').replace(/\.html$/, '');
    if (UNIT_COORDS[s]) return s;
    if (s === 'p1-a' || s === 'p1a' || s === 'planta1' || s === 'areascomunes') return 'a-p1';
    var m = s.match(/^([abcd])(\d{3}|-?p1)$/);
    if (m) {
      var cand = m[1] + '-' + m[2].replace(/^-/, '');
      if (UNIT_COORDS[cand]) return cand;
    }
    var mS = s.match(/^s-?([12])$/);
    if (mS) return 's-' + mS[1];
    return 'c-501';
  }

  function getUnitMeta(raw) {
    var id = normalizeUnitId(raw);
    var d = UNIT_COORDS[id] || UNIT_COORDS['c-501'];
    return {
      id: id,
      code: id.toUpperCase(),
      tower: d.t,
      towerName: TOWER_NAMES[d.t] || '',
      floorLabel: d.lbl,
      floors: d.fl,
      isDuplex: Boolean(d.dx),
      view: d.view,
      box: { u0: d.u0, v0: d.v0, u1: d.u1, v1: d.v1 }
    };
  }

  function buildFloorStackHtml(meta) {
    if (meta.tower === 'S') {
      var sLevels = [
        { k: -1, t: 'S1' },
        { k: -2, t: 'S2' }
      ];
      return sLevels.map(function (lv) {
        var on = meta.floors.indexOf(lv.k) !== -1;
        return '<div class="mloc-floor' + (on ? ' is-active' : '') + '">' + lv.t + '</div>';
      }).join('');
    }
    var levels = [
      { k: 6, t: 'AZ' },
      { k: 5, t: 'P5' },
      { k: 4, t: 'P4' },
      { k: 3, t: 'P3' },
      { k: 2, t: 'P2' },
      { k: 1, t: 'P1' }
    ];
    return levels.map(function (lv) {
      var on = meta.floors.indexOf(lv.k) !== -1;
      return '<div class="mloc-floor' + (on ? ' is-active' : '') + '">' + lv.t + '</div>';
    }).join('');
  }

  function render(container, unitId, opts) {
    if (!container) return;
    opts = opts || {};
    var meta = getUnitMeta(unitId);
    var b = meta.box;

    // Coordenadas SVG: mapa 200x110 (proporción 2.22:1 terreno + margen calle izq.)
    var mapX = 22, mapY = 10, mapW = 166, mapH = 90;
    var sx = function (u) { return +(mapX + (u / 100) * mapW).toFixed(1); };
    var sy = function (v) { return +(mapY + (v / 100) * mapH).toFixed(1); };
    var sw = function (u0, u1) { return +(((u1 - u0) / 100) * mapW).toFixed(1); };
    var sh = function (v0, v1) { return +(((v1 - v0) / 100) * mapH).toFixed(1); };

    var filterId = 'mlocBlur_' + (opts.uid || 'main');
    var glowId = 'mlocGlow_' + (opts.uid || 'main');

    var towersSvg = TOWER_SHELLS.map(function (tw) {
      var isSame = tw.id === meta.tower;
      return (
        '<rect x="' + sx(tw.u0) + '" y="' + sy(tw.v0) + '" width="' + sw(tw.u0, tw.u1) + '" height="' + sh(tw.v0, tw.v1) + '" rx="2.2" ' +
        'fill="' + (isSame ? 'rgba(148,163,184,0.34)' : 'rgba(100,116,139,0.22)') + '" ' +
        'stroke="rgba(203,213,225,' + (isSame ? '0.45' : '0.20') + ')" stroke-width="0.9" />' +
        '<text x="' + sx(tw.lx) + '" y="' + sy(tw.ly) + '" text-anchor="middle" dominant-baseline="middle" ' +
        'font-size="8.5" font-weight="700" fill="rgba(226,232,240,' + (isSame ? '0.52' : '0.26') + ')" ' +
        'font-family="Montserrat, system-ui, sans-serif">' + tw.label + '</text>'
      );
    }).join('');

    var rx = sx(b.u0), ry = sy(b.v0), rw = Math.max(8, sw(b.u0, b.u1)), rh = Math.max(8, sh(b.v0, b.v1));
    var cx = +(rx + rw / 2).toFixed(1), cy = +(ry + rh / 2).toFixed(1);

    // Etiqueta del código siempre legible dentro o justo encima del área roja
    var pillTxt = meta.code === 'A-P1' ? 'P1' : meta.code;
    var showInside = rw >= 30 && rh >= 14;
    var labelSvg = showInside
      ? '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" dominant-baseline="middle" font-size="6.8" font-weight="800" fill="#ffffff" font-family="Montserrat, sans-serif">' + pillTxt + '</text>'
      : '';

    var collapsed = container.classList.contains('is-collapsed');
    var actionLabel = opts.actionLabel || 'Ver en 3D →';
    var isAr = Boolean(opts.isAr);

    container.innerHTML =
      '<div class="mloc-head">' +
        '<div class="mloc-head-copy">' +
          '<span class="mloc-kicker">UBICACIÓN EN COMPLEJO</span>' +
          '<strong class="mloc-title">' + meta.code + ' · ' + meta.floorLabel + '</strong>' +
        '</div>' +
        '<button type="button" class="mloc-min-btn" title="Minimizar / expandir ubicación" aria-label="Minimizar ubicación">' +
          (collapsed ? '+' : '−') +
        '</button>' +
      '</div>' +
      '<div class="mloc-body">' +
        '<div class="mloc-visual">' +
          '<svg class="mloc-svg" viewBox="0 0 198 110" role="img" aria-label="Mapa gris del complejo con ' + meta.code + ' resaltado en rojo">' +
            '<defs>' +
              '<filter id="' + filterId + '" x="-20%" y="-20%" width="140%" height="140%">' +
                '<feGaussianBlur stdDeviation="2.0" />' +
              '</filter>' +
              '<filter id="' + glowId + '" x="-45%" y="-45%" width="190%" height="190%">' +
                '<feGaussianBlur stdDeviation="2.8" result="b" />' +
                '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>' +
              '</filter>' +
            '</defs>' +
            // Fondo terreno + calle
            '<rect x="' + mapX + '" y="' + mapY + '" width="' + mapW + '" height="' + mapH + '" rx="4" fill="rgba(148,163,184,0.06)" stroke="rgba(148,163,184,0.18)" stroke-width="0.7" />' +
            '<line x1="15" y1="8" x2="15" y2="102" stroke="rgba(226,232,240,0.16)" stroke-width="1.2" stroke-dasharray="3 3" />' +
            '<text x="9" y="55" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90 9 55)" font-size="4.9" letter-spacing="0.9" fill="rgba(203,213,225,0.48)" font-family="Montserrat, sans-serif">BATALLÓN CONCEPCIÓN</text>' +
            // Parque Central suave
            '<rect x="' + sx(26.5) + '" y="' + sy(29.0) + '" width="' + sw(26.5, 75.5) + '" height="' + sh(29.0, 71.0) + '" rx="5" fill="rgba(100,116,139,0.12)" stroke="rgba(148,163,184,0.16)" stroke-width="0.6" stroke-dasharray="2 2" />' +
            '<text x="' + sx(51) + '" y="' + sy(57) + '" text-anchor="middle" dominant-baseline="middle" font-size="5.2" letter-spacing="0.6" fill="rgba(203,213,225,0.34)" font-family="Montserrat, sans-serif">PARQUE PRIVADO</text>' +
            // Capa difuminada gris de fondo (efecto glass / arquitectónico)
            '<g filter="url(#' + filterId + ')" opacity="0.65">' +
              TOWER_SHELLS.map(function (tw) {
                return '<rect x="' + sx(tw.u0) + '" y="' + sy(tw.v0) + '" width="' + sw(tw.u0, tw.u1) + '" height="' + sh(tw.v0, tw.v1) + '" rx="3" fill="#64748b" />';
              }).join('') +
            '</g>' +
            // Siluetas nítidas suaves de las 4 torres
            towersSvg +
            // Halo + Huella del departamento activo en ROJO
            '<rect x="' + (rx - 1.5) + '" y="' + (ry - 1.5) + '" width="' + (rw + 3) + '" height="' + (rh + 3) + '" rx="3" fill="rgba(239,68,68,0.45)" filter="url(#' + glowId + ')" />' +
            '<rect class="mloc-red-unit" x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="2" fill="#ef4444" stroke="#fee2e2" stroke-width="1.2" />' +
            labelSvg +
          '</svg>' +
          '<div class="mloc-floors" aria-label="Altura del piso">' + buildFloorStackHtml(meta) + '</div>' +
        '</div>' +
        '<div class="mloc-foot">' +
          '<span class="mloc-meta">' + meta.towerName + ' · ' + meta.view + '</span>' +
          (isAr
            ? '<a class="mloc-action" href="./index.html?unit=' + encodeURIComponent(meta.id) + '">' + actionLabel + '</a>'
            : '<button type="button" class="mloc-action">' + actionLabel + '</button>') +
        '</div>' +
      '</div>';

    var minBtn = container.querySelector('.mloc-min-btn');
    if (minBtn) {
      minBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var next = !container.classList.contains('is-collapsed');
        container.classList.toggle('is-collapsed', next);
        minBtn.textContent = next ? '+' : '−';
      });
    }
    if (!isAr) {
      var actBtn = container.querySelector('.mloc-action');
      if (actBtn && typeof opts.onOpenTowers === 'function') {
        actBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          opts.onOpenTowers(meta.id);
        });
      }
      var svgEl = container.querySelector('.mloc-svg');
      if (svgEl && typeof opts.onOpenTowers === 'function') {
        svgEl.style.cursor = 'pointer';
        svgEl.addEventListener('click', function () { opts.onOpenTowers(meta.id); });
      }
    }
  }

  window.MiamiComplexLocator = {
    render: render,
    getUnitMeta: getUnitMeta,
    normalizeUnitId: normalizeUnitId
  };
})();
