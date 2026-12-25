/* ============================================================================
 * luxury-showroom.js — Dos Perfiles (Cliente vs. Asesor) + Multi-Asesor por PIN
 * (José Luis / Pablo Jara / Sergio Guillén) + Estética Lujo + Lente 360° 52°
 * + Mini-Localizador del Complejo en ROJO + Botón Día / Atardecer
 * Sin claves en texto plano (solo hashes SHA-256).
 * Proyecto MIAMI · DECAL Properties S.A.C.
 * ============================================================================ */
(function () {
  'use strict';

  var ROLE_STORE = 'dcl_m501_role';
  var REAL_ROLE_STORE = 'dcl_m501_real_role';
  var ADVISOR_STORE = 'dcl_m501_advisor';
  var OK_STORE = 'dcl_m501_ok';

  // Solo hashes SHA-256 (jamás claves en texto plano)
  var ADMIN_ROLE_HASH = '1670074448047f435dff7cdffe57ff2064a28638d66eb6cac94518aa4f2237ea';
  var PABLO_HASH      = '13c7caf4e47eaa23e3b570ce7cb55bbb6582db58ef0363e3dc321e65f9f4ad3e';
  var SERGIO_HASH     = '557384d7d2bf0ffb47652c6bebf63f546bed38c08203a28f3185eab2893a10a1';

  var BASE_WA = '51922342926';
  var ADVISORS = {
    jose: {
      id: 'jose',
      name: 'José Luis Leguía',
      shortName: 'José Luis',
      phone: '+51 922 342 926',
      phoneLocal: '922 342 926',
      wa: '51922342926'
    },
    pablo: {
      id: 'pablo',
      name: 'Pablo Jara',
      shortName: 'Pablo Jara',
      phone: '+51 983 467 032',
      phoneLocal: '983 467 032',
      wa: '51983467032'
    },
    sergio: {
      id: 'sergio',
      name: 'Sergio Guillén',
      shortName: 'Sergio Guillén',
      phone: '+51 994 263 188',
      phoneLocal: '994 263 188',
      wa: '51994263188'
    }
  };

  function sha256(ascii) {
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var m = Math.pow, maxW = m(2, 32), i, j, res = '';
    var words = [], bl = ascii.length * 8;
    var hash = [], k = [], pc = 0, isComp = {};
    for (var cand = 2; pc < 64; cand++) {
      if (!isComp[cand]) {
        for (i = 0; i < 313; i += cand) isComp[i] = cand;
        hash[pc] = (m(cand, 0.5) * maxW) | 0;
        k[pc++] = (m(cand, 1 / 3) * maxW) | 0;
      }
    }
    ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    for (i = 0; i < ascii.length; i++) {
      j = ascii.charCodeAt(i);
      if (j >> 8) return '';
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = (bl / maxW) | 0;
    words[words.length] = bl | 0;
    for (j = 0; j < words.length;) {
      var w = words.slice(j, j += 16), oldH = hash;
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2];
        var a = hash[0], e = hash[4];
        var t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
          (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(t1 + t2) | 0].concat(hash);
        hash[4] = (hash[4] + t1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldH[i]) | 0;
    }
    for (i = 0; i < 8; i++) {
      for (j = 3; j + 1; j--) {
        var b = (hash[i] >> (j * 8)) & 255;
        res += ((b < 16) ? '0' : '') + b.toString(16);
      }
    }
    return res;
  }

  function safeGet(key) {
    try { return sessionStorage.getItem(key) || ''; } catch (_) { return ''; }
  }
  function safeSet(key, val) {
    try { sessionStorage.setItem(key, val); } catch (_) {}
  }

  function getActiveAdvisor() {
    var param = new URLSearchParams(window.location.search).get('asesor');
    if (param) {
      var p = String(param).toLowerCase().trim();
      if (ADVISORS[p]) return ADVISORS[p];
    }
    var stored = safeGet(ADVISOR_STORE);
    return ADVISORS[stored] || ADVISORS.jose;
  }

  function rewriteWaUrl(url, adv) {
    if (!url || !adv || adv.id === 'jose') return url;
    var s = String(url);
    if (s.indexOf(BASE_WA) === -1 && s.indexOf('wa.me/') === -1 && s.indexOf('api.whatsapp.com') === -1) return s;
    return s
      .replace(/51922342926/g, adv.wa)
      .replace(/Jos%C3%A9%20Luis%20Legu%C3%ADa/gi, encodeURIComponent(adv.name))
      .replace(/Jos%C3%A9%20Luis/gi, encodeURIComponent(adv.shortName))
      .replace(/Jose%20Luis/gi, encodeURIComponent(adv.shortName))
      .replace(/José Luis Leguía/g, adv.name)
      .replace(/José Luis/g, adv.shortName);
  }

  function rewriteContactText(str, adv) {
    if (!str || !adv || adv.id === 'jose') return str;
    return String(str)
      .replace(/\+51\s*922\s*342\s*926/g, adv.phone)
      .replace(/922\s*342\s*926/g, adv.phoneLocal)
      .replace(/51922342926/g, adv.wa)
      .replace(/José Luis Leguía Cerrón/g, adv.name)
      .replace(/José Luis Leguía/g, adv.name)
      .replace(/José Luis/g, adv.shortName);
  }

  function applyAdvisorToDom() {
    var adv = getActiveAdvisor();
    document.body.dataset.advisor = adv.id;

    // 0. Etiqueta de Asesor Comercial y enlace WhatsApp en la Ficha del Dpto. (#specsDrawer)
    document.querySelectorAll('.advisor-row span').forEach(function (sp) {
      sp.innerHTML = 'Asesor Comercial: <strong>' + adv.name + '</strong>';
    });
    var drawerWa = document.getElementById('drawerWaLink');
    if (drawerWa) {
      var curHref = drawerWa.getAttribute('href') || '';
      if (adv.id !== 'jose') {
        var updHref = rewriteWaUrl(curHref, adv);
        if (updHref !== curHref) drawerWa.setAttribute('href', updHref);
      }
      var expectedWaText = 'WhatsApp ' + adv.phone;
      if ((drawerWa.textContent || '').trim() !== expectedWaText) {
        drawerWa.textContent = expectedWaText;
      }
    }

    // 1. Enlaces wa.me / tel: en toda la página (gate, drawer, modal, etc.)
    document.querySelectorAll('a[href]').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      if (adv.id !== 'jose') {
        var nextHref = rewriteWaUrl(href, adv).replace(/tel:\+?51922342926/gi, 'tel:+' + adv.wa);
        if (nextHref !== href) a.setAttribute('href', nextHref);
        if (/\+?51\s*922\s*342\s*926|922\s*342\s*926|José Luis/.test(a.textContent || '')) {
          a.textContent = rewriteContactText(a.textContent, adv);
        }
      }
    });

    // 2. Textos de error / teléfono dentro del gate o modal
    var gateErr = document.getElementById('secPinError');
    if (gateErr && adv.id !== 'jose' && /922/.test(gateErr.textContent || '')) {
      gateErr.textContent = rewriteContactText(gateErr.textContent, adv);
    }

    // 3. Badge elegante del asesor asignado dentro del modal de cotización
    var qModal = document.getElementById('quoteModal');
    if (qModal) {
      var headerDiv = qModal.querySelector('.modal-header > div') || qModal.querySelector('.modal-card');
      if (headerDiv) {
        var pill = document.getElementById('advisorAssignedPill');
        if (!pill) {
          pill = document.createElement('div');
          pill.id = 'advisorAssignedPill';
          pill.className = 'advisor-assigned-pill';
          headerDiv.appendChild(pill);
        }
        pill.innerHTML = 'Asesor asignado: <strong>' + adv.name + '</strong> · ' + adv.phone;
      }
    }
  }

  var routingInstalled = false;
  function installAdvisorRouting() {
    if (routingInstalled) return;
    routingInstalled = true;

    // Interceptar window.open (usado por formulario de Cotizar / Visita)
    var origOpen = window.open;
    if (typeof origOpen === 'function') {
      window.open = function (url, target, features) {
        var adv = getActiveAdvisor();
        var nextUrl = rewriteWaUrl(url, adv);
        return origOpen.call(window, nextUrl, target, features);
      };
    }

    // Interceptar copiar resumen al portapapeles
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      var origWrite = navigator.clipboard.writeText.bind(navigator.clipboard);
      navigator.clipboard.writeText = function (text) {
        return origWrite(rewriteContactText(text, getActiveAdvisor()));
      };
    }

    applyAdvisorToDom();

    // Re-aplicar asesor cuando bundle.min.js reescribe #drawerWaLink al cambiar de unidad
    var waObserverInstalled = false;
    var patchingWa = false;
    function attachWaObserver() {
      if (waObserverInstalled) return;
      var drawerWaEl = document.getElementById('drawerWaLink');
      if (!drawerWaEl) return;
      waObserverInstalled = true;
      new MutationObserver(function () {
        if (patchingWa) return;
        patchingWa = true;
        try {
          applyAdvisorToDom();
        } finally {
          setTimeout(function () { patchingWa = false; }, 0);
        }
      }).observe(drawerWaEl, { attributes: true, attributeFilter: ['href'], childList: true, characterData: true });
    }
    attachWaObserver();
    setTimeout(attachWaObserver, 400);

    document.addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest('#btnOpenQuoteTop, #btnToggleSpecs, #drawerWaLink, [data-unit]')) {
        setTimeout(function () { attachWaObserver(); applyAdvisorToDom(); }, 80);
      }
    });
  }

  function setRole(role, realRole) {
    document.body.dataset.role = role;
    safeSet(ROLE_STORE, role);
    if (realRole) safeSet(REAL_ROLE_STORE, realRole);
    var effectiveReal = realRole || safeGet(REAL_ROLE_STORE) || role;
    document.body.classList.toggle('is-real-admin', effectiveReal === 'admin');
    var toggleBtn = document.getElementById('btnAdminPreviewToggle');
    if (toggleBtn) {
      toggleBtn.textContent = role === 'client' ? 'Modo Asesor' : 'Vista Cliente';
    }
  }

  function getExplicitUnitId() {
    var p = new URLSearchParams(window.location.search);
    var raw = p.get('unit') || p.get('dpto');
    return raw ? String(raw).trim().toLowerCase() : '';
  }

  // Interceptar envío del PIN en fase capture ANTES de bundle.min.js
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.id !== 'secPinForm') return;
    var input = document.getElementById('secPinInput');
    if (!input) return;
    var clean = String(input.value || '').trim().toUpperCase();
    var h = sha256('DECAL_ROLE_V1|' + clean);

    if (h === PABLO_HASH || h === SERGIO_HASH) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var advId = (h === PABLO_HASH) ? 'pablo' : 'sergio';
      safeSet(OK_STORE, '1');
      safeSet(ADVISOR_STORE, advId);
      setRole('client', 'client');
      window.location.reload();
      return;
    }

    if (h === ADMIN_ROLE_HASH) {
      safeSet(ADVISOR_STORE, 'jose');
      setRole('admin', 'admin');
    } else {
      safeSet(ADVISOR_STORE, 'jose');
      setRole('client', 'client');
    }
  }, true);

  function mountClientNav() {
    var topbar = document.getElementById('topbar');
    var right = topbar && topbar.querySelector('.topbar-right');
    if (!topbar || !right || document.getElementById('clientMainNav')) return;

    var nav = document.createElement('nav');
    nav.id = 'clientMainNav';
    nav.className = 'client-main-nav';
    nav.setAttribute('aria-label', 'Navegación principal');
    nav.innerHTML =
      '<button type="button" class="client-nav-btn is-active" data-cnav="towers">Complejo 3D</button>' +
      '<button type="button" class="client-nav-btn" data-cnav="plan">Plano 3D</button>' +
      '<button type="button" class="client-nav-btn" data-cnav="amenities">Áreas Comunes</button>' +
      '<a class="client-nav-btn" id="btnOpenPbr4k" href="pbr-walkthrough.html" style="text-decoration:none">PBR 4K</a>';
    topbar.insertBefore(nav, right);

    nav.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-cnav]');
      if (!btn) return;
      var target = btn.getAttribute('data-cnav');
      if (target === 'towers') {
        var tDock = document.querySelector('.dock-btn[data-target="towers"]');
        if (tDock) tDock.click();
        var mTab = document.querySelector('#towersSubnav [data-towers-tab="model3d"]');
        if (mTab) mTab.click();
      } else if (target === 'plan') {
        var pDock = document.querySelector('.dock-btn[data-target="plan"]');
        if (pDock) pDock.click();
      } else if (target === 'amenities') {
        var tDock2 = document.querySelector('.dock-btn[data-target="towers"]');
        if (tDock2) tDock2.click();
        setTimeout(function () {
          var aTab = document.querySelector('#towersSubnav [data-towers-tab="amenities"]');
          if (aTab) aTab.click();
        }, 260);
      }
      syncClientNav();
    });

    // Botón sutil Día / Atardecer para Clientes
    var lightBtn = document.createElement('button');
    lightBtn.type = 'button';
    lightBtn.id = 'btnClientDaySunset';
    lightBtn.className = 'btn-client-lighting';
    lightBtn.setAttribute('aria-label', 'Alternar luz Día o Atardecer');
    lightBtn.textContent = '☀ Día';
    var isSunset = false;
    lightBtn.addEventListener('click', function () {
      isSunset = !isSunset;
      var sel = isSunset ? '.solar-btn[data-solar-mode="sunset"]' : '.solar-btn[data-solar-mode="default"]';
      var b = document.querySelector(sel);
      if (b) b.click();
      lightBtn.classList.toggle('is-sunset', isSunset);
      lightBtn.textContent = isSunset ? '🌇 Atardecer' : '☀ Día';
    });
    right.insertBefore(lightBtn, right.firstChild);

    // Botón exclusivo para Asesores para alternar Vista Cliente / Modo Asesor
    var adminBtn = document.createElement('button');
    adminBtn.type = 'button';
    adminBtn.id = 'btnAdminPreviewToggle';
    adminBtn.className = 'btn-admin-preview';
    adminBtn.title = 'Alternar entre Vista Cliente y Modo Asesor';
    adminBtn.textContent = document.body.dataset.role === 'client' ? 'Modo Asesor' : 'Vista Cliente';
    adminBtn.addEventListener('click', function () {
      var next = document.body.dataset.role === 'client' ? 'admin' : 'client';
      setRole(next);
      if (next === 'client') ensureCommercialMinimap();
      syncClientNav();
    });
    right.insertBefore(adminBtn, right.firstChild);
  }

  function syncClientNav() {
    var nav = document.getElementById('clientMainNav');
    if (!nav) return;
    var activeKey = 'plan';
    if (document.body.classList.contains('mode-towers')) {
      activeKey = document.body.dataset.towersSubtab === 'amenities' ? 'amenities' : 'towers';
    }
    nav.querySelectorAll('.client-nav-btn').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-cnav') === activeKey);
    });
  }

  function ensureCommercialMinimap() {
    var frame = document.getElementById('minimapFrame');
    var btn = document.getElementById('btnSwitch2DMode');
    if (frame && btn && frame.classList.contains('mode-technical')) {
      btn.click();
    }
  }

  function mountComplexLocator() {
    var rail = document.getElementById('sideRailStack');
    var minimap = document.getElementById('minimapCard');
    if (!rail || document.getElementById('miamiComplexLocator')) return;

    var card = document.createElement('aside');
    card.id = 'miamiComplexLocator';
    card.className = 'complex-locator-card';
    card.setAttribute('aria-label', 'Ubicación del departamento en el complejo');
    if (window.innerWidth <= 820) card.classList.add('is-collapsed');

    if (minimap && minimap.parentNode === rail) {
      rail.insertBefore(card, minimap);
    } else {
      rail.appendChild(card);
    }

    var renderNow = function () {
      if (!window.MiamiComplexLocator) return;
      var unitEl = document.getElementById('minimapUnit');
      var raw = unitEl ? unitEl.textContent : 'C-501';
      window.MiamiComplexLocator.render(card, raw, {
        uid: 'main',
        actionLabel: 'Ver en 3D →',
        onOpenTowers: function () {
          var tDock = document.querySelector('.dock-btn[data-target="towers"]');
          if (tDock) tDock.click();
          var mTab = document.querySelector('#towersSubnav [data-towers-tab="model3d"]');
          if (mTab) mTab.click();
        }
      });
    };

    renderNow();
    var unitEl = document.getElementById('minimapUnit');
    if (unitEl) {
      new MutationObserver(renderNow).observe(unitEl, { childList: true, characterData: true, subtree: true });
    }
  }

  function getFeaturedUnitsFromUrl() {
    var params = new URLSearchParams(window.location.search);
    var raw = params.get('destacar') || params.get('units') || params.get('opciones') || '';
    if (!raw) return [];
    var seen = {};
    var list = [];
    raw.split(',').forEach(function (part) {
      var id = String(part || '').trim().toLowerCase();
      if (!id || !/^[a-d]-\d{3}$/.test(id) || seen[id]) return;
      seen[id] = true;
      list.push(id);
    });
    return list.slice(0, 6);
  }

  var featuredUnits = getFeaturedUnitsFromUrl();
  var featuredDismissed = false;
  var silverPatchDone = false;

  function patchSilverHighlightColors() {
    if (!featuredUnits.length || silverPatchDone) return;
    var attempts = 0;
    var apply = function () {
      if (silverPatchDone) return;
      if (!window.THREE || !window.THREE.Color || !window.THREE.Color.prototype) {
        if (++attempts < 40) setTimeout(apply, 100);
        return;
      }
      if (window.THREE.Color.prototype.__decalSilverPatched) {
        silverPatchDone = true;
        return;
      }
      var origSetHex = window.THREE.Color.prototype.setHex;
      window.THREE.Color.prototype.__decalSilverPatched = true;
      window.THREE.Color.prototype.setHex = function (hex, colorSpace) {
        if (featuredUnits.length && !featuredDismissed) {
          if (hex === 0x38bdf8) hex = 0xf1f5f9;
          else if (hex === 0x0284c7) hex = 0xdbe4f0;
          else if (hex === 0xe0f2fe) hex = 0xffffff;
        }
        return origSetHex.call(this, hex, colorSpace);
      };
      silverPatchDone = true;
    };
    apply();
  }

  function findUnitDirBtn(uid) {
    if (!uid) return null;
    var btn = document.querySelector('.dir-unit-btn[data-unit="' + uid + '"]');
    if (btn) return btn;
    var allTab = document.querySelector('.dir-tab-btn[data-dir-tower="all"]');
    if (allTab && !allTab.classList.contains('is-active')) {
      allTab.click();
      btn = document.querySelector('.dir-unit-btn[data-unit="' + uid + '"]');
      if (btn) return btn;
    }
    return null;
  }

  function isDirectoryReady() {
    return document.querySelectorAll('.dir-unit-btn[data-unit]').length > 0;
  }

  function partitionFeaturedUnits() {
    var valid = [];
    var unavailable = [];
    featuredUnits.forEach(function (uid) {
      if (findUnitDirBtn(uid)) valid.push(uid);
      else unavailable.push(uid);
    });
    return { valid: valid, unavailable: unavailable };
  }

  function formatUnitCode(id) {
    return String(id || '').toUpperCase();
  }

  function syncFeaturedBannerText(validCount) {
    var count = typeof validCount === 'number' ? validCount : partitionFeaturedUnits().valid.length;
    var bannerText = document.getElementById('towersFilterBannerText');
    if (bannerText && featuredUnits.length && !featuredDismissed) {
      if (count <= 0) {
        bannerText.textContent = 'Las opciones del enlace ya no están disponibles';
      } else {
        bannerText.textContent = count + (count === 1 ? ' opción recomendada resaltada en plata brillante' : ' opciones recomendadas resaltadas en plata brillante');
      }
    }
  }

  function syncFeaturedDockVisibility() {
    var dock = document.getElementById('decalFeaturedDock');
    if (!dock) return;
    var show = featuredUnits.length > 0 && !featuredDismissed && document.body.classList.contains('mode-towers') && !document.body.classList.contains('sec-locked');
    dock.hidden = !show;
  }

  function applyFeaturedHighlightWithRetry() {
    if (!featuredUnits.length || featuredDismissed) return;
    var attempts = 0;
    var tryApply = function () {
      if (featuredDismissed) return;
      if (isDirectoryReady() && window.MiamiTowers3D && typeof window.MiamiTowers3D.setHighlightedUnits === 'function') {
        var split = partitionFeaturedUnits();
        window.MiamiTowers3D.setHighlightedUnits(split.valid);
        syncFeaturedBannerText(split.valid.length);
        return;
      }
      if (++attempts < 40) setTimeout(tryApply, 150);
    };
    tryApply();
    // Re-aplicar brevemente por si runUnitFinder() inicial limpia el Set al montar
    setTimeout(tryApply, 900);
    setTimeout(tryApply, 1800);
  }

  function readUnitLabelMeta(id) {
    var btn = findUnitDirBtn(id);
    var code = formatUnitCode(id);
    if (!btn) return { available: false, code: code, sub: 'No disponible' };
    var areaEl = btn.querySelector('.dir-unit-area');
    var areaText = areaEl ? areaEl.textContent.replace(/\s+/g, ' ').trim() : '';
    var titleTxt = (btn.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
    var mArea = areaText ? [areaText] : (titleTxt.match(/(\d+(?:\.\d+)?\s*m²)/i) || (btn.textContent || '').match(/(\d+(?:\.\d+)?\s*m²)/i));
    var mDorm = titleTxt.match(/(\d+)\s*Dorm\.?/i);
    var parts = [];
    if (mArea && mArea[0]) parts.push(mArea[0].trim());
    if (mDorm && mDorm[1]) parts.push(mDorm[1] + 'D');
    return { available: true, code: code, sub: parts.join(' · ') };
  }

  function mountFeaturedDock() {
    if (!featuredUnits.length || featuredDismissed) {
      syncFeaturedDockVisibility();
      return;
    }
    var existing = document.getElementById('decalFeaturedDock');
    if (existing) {
      syncFeaturedDockVisibility();
      return;
    }
    // Esperar brevemente si el directorio aún no termina de montar para evitar falsos "No disponible"
    if (!isDirectoryReady()) {
      var waits = 0;
      var waitTimer = setInterval(function () {
        if (featuredDismissed || document.getElementById('decalFeaturedDock')) {
          clearInterval(waitTimer);
          return;
        }
        if (isDirectoryReady() || ++waits >= 30) {
          clearInterval(waitTimer);
          mountFeaturedDock();
        }
      }, 150);
      return;
    }

    var dock = document.createElement('aside');
    dock.id = 'decalFeaturedDock';
    dock.className = 'decal-featured-dock';
    dock.setAttribute('aria-label', 'Tus opciones recomendadas');

    var head = document.createElement('div');
    head.className = 'dfd-head';
    head.innerHTML =
      '<div class="dfd-title-wrap">' +
        '<span class="dfd-dot" aria-hidden="true"></span>' +
        '<span class="dfd-title">Tus opciones recomendadas</span>' +
      '</div>';

    var clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'dfd-clear';
    clearBtn.textContent = 'Ver todo ✕';
    clearBtn.addEventListener('click', function () {
      featuredDismissed = true;
      dock.hidden = true;
      if (window.MiamiTowers3D && typeof window.MiamiTowers3D.setHighlightedUnits === 'function') {
        window.MiamiTowers3D.setHighlightedUnits([]);
      }
      if (window.MiamiTowers3D && typeof window.MiamiTowers3D.setExternalHoverUnit === 'function') {
        window.MiamiTowers3D.setExternalHoverUnit(null);
      }
    });
    head.appendChild(clearBtn);
    dock.appendChild(head);

    var list = document.createElement('div');
    list.className = 'dfd-list';
    featuredUnits.forEach(function (uid) {
      var meta = readUnitLabelMeta(uid);
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.setAttribute('data-featured-unit', uid);

      if (!meta.available) {
        chip.className = 'dfd-chip is-unavailable';
        chip.disabled = true;
        chip.setAttribute('aria-disabled', 'true');
        chip.title = meta.code + ' ya no está disponible en la Maqueta 3D';
        chip.innerHTML =
          '<strong>' + meta.code + '</strong>' +
          '<small>No disponible</small>';
        list.appendChild(chip);
        return;
      }

      chip.className = 'dfd-chip';
      chip.innerHTML =
        '<strong>' + meta.code + '</strong>' +
        (meta.sub ? '<small>' + meta.sub + '</small>' : '');
      chip.addEventListener('mouseenter', function () {
        if (window.MiamiTowers3D && typeof window.MiamiTowers3D.setExternalHoverUnit === 'function') {
          window.MiamiTowers3D.setExternalHoverUnit(uid);
        }
      });
      chip.addEventListener('mouseleave', function () {
        if (window.MiamiTowers3D && typeof window.MiamiTowers3D.setExternalHoverUnit === 'function') {
          window.MiamiTowers3D.setExternalHoverUnit(null);
        }
      });
      chip.addEventListener('click', function () {
        var dirBtn = findUnitDirBtn(uid);
        if (!dirBtn) return;
        if (window.MiamiTowers3D && typeof window.MiamiTowers3D.setExternalHoverUnit === 'function') {
          window.MiamiTowers3D.setExternalHoverUnit(null);
        }
        dirBtn.click();
        setTimeout(function () {
          if (document.body.classList.contains('mode-towers')) {
            var planBtn = document.querySelector('.dock-btn[data-target="plan"]');
            if (planBtn) planBtn.click();
          }
        }, 80);
      });
      list.appendChild(chip);
    });
    dock.appendChild(list);

    document.body.appendChild(dock);
    syncFeaturedDockVisibility();
  }

  var postUnlockDone = false;
  function onUnlocked() {
    if (postUnlockDone) return;
    postUnlockDone = true;

    mountClientNav();
    mountComplexLocator();
    applyAdvisorToDom();

    var role = document.body.dataset.role || 'client';
    var explicitId = getExplicitUnitId();

    setTimeout(function () {
      if (explicitId) {
        var dirBtn = document.querySelector('[data-unit="' + explicitId + '"]');
        if (dirBtn) dirBtn.click();
        var planBtn = document.querySelector('.dock-btn[data-target="plan"]');
        if (planBtn) planBtn.click();
      } else {
        var attempts = 0;
        var ensureMaquetaStart = function () {
          attempts++;
          var tDock = document.querySelector('.dock-btn[data-target="towers"]');
          if (tDock && !document.body.classList.contains('mode-towers')) tDock.click();
          var mTab = document.querySelector('#towersSubnav [data-towers-tab="model3d"]');
          if (mTab && !mTab.classList.contains('is-active')) mTab.click();
          if ((!tDock || !document.body.classList.contains('mode-towers')) && attempts < 20) {
            setTimeout(ensureMaquetaStart, 100);
          } else {
            syncClientNav();
          }
        };
        ensureMaquetaStart();
        if (featuredUnits.length) {
          mountFeaturedDock();
          applyFeaturedHighlightWithRetry();
        }
      }

      if (role === 'client') {
        ensureCommercialMinimap();
        // Preseleccionar pestaña Buscador ANTES de colapsar (evita que el click burbujee y reabra)
        var searchTab = document.querySelector('.towers-card-tab[data-card-tab="search"]');
        if (searchTab) searchTab.click();
        var collapseCard = function () {
          var tc = document.getElementById('towersInfoCard');
          var tbtn = document.getElementById('btnToggleTowersCard');
          if (tc) {
            tc.classList.add('is-collapsed');
            if (tbtn) {
              tbtn.setAttribute('aria-expanded', 'false');
              var lbl = tbtn.querySelector('.collapse-label');
              if (lbl) lbl.textContent = 'Filtrar dptos.';
            }
          }
        };
        collapseCard();
        setTimeout(collapseCard, 350);
      }
      syncClientNav();
      applyAdvisorToDom();
    }, 320);
  }

  function patch360ArchitecturalLens() {
    var attempts = 0;
    var apply = function () {
      if (!window.THREE || !window.THREE.PerspectiveCamera || window.THREE.PerspectiveCamera.prototype.__decal360Patched) {
        if (++attempts < 40) setTimeout(apply, 150);
        return;
      }
      var proto = window.THREE.PerspectiveCamera.prototype;
      var orig = proto.updateProjectionMatrix;
      proto.__decal360Patched = true;
      proto.updateProjectionMatrix = function () {
        if (this.near === 1 && this.far === 1100 && typeof this.fov === 'number') {
          window.__decal360Cam = this;
          var rawFov = this.fov;
          // Lente arquitectónico natural: 68° -> 52° (recto ~35mm), rango 36°..60°
          var mapped = 36 + ((Math.max(38, Math.min(85, rawFov)) - 38) / (85 - 38)) * (60 - 36);
          this.fov = mapped;
          var res = orig.call(this);
          this.fov = rawFov;
          return res;
        }
        return orig.call(this);
      };

      // Cache-buster automático para p1-lobby-360.webp reparado (sin costura)
      if (window.THREE.TextureLoader && !window.THREE.TextureLoader.prototype.__decalTexPatched) {
        var origLoad = window.THREE.TextureLoader.prototype.load;
        window.THREE.TextureLoader.prototype.__decalTexPatched = true;
        window.THREE.TextureLoader.prototype.load = function (url, onLoad, onProg, onErr) {
          if (typeof url === 'string' && url.indexOf('p1-lobby-360.webp') !== -1 && url.indexOf('?v=9') === -1) {
            url = url.split('?')[0] + '?v=9';
          }
          return origLoad.call(this, url, onLoad, onProg, onErr);
        };
      }
    };
    apply();
  }

  // Cono radar 360° (triangulito de ángulo de visión) calibrado 1:1 con cada plano acotado/comercial
  // Convención CSS rotate(deg) sobre plano 2D: 0° = Arriba (Norte/-Z), 90° = Derecha (Este/+X Parque), 180° = Abajo (Sur/+Z), 270° = Izquierda (Oeste/-X Calle)
  var ROOM_BASE_YAW_ACOTADO = {
    'P1-A': {
      lobby: 90, ascensores: 0, gimnasio: 270, coworking: 270,
      petspa: 270, sum: 0, piscina: 0, parrilla: 270, parque: 0,
    },
    'A-201': {
      sala: 270, cocina: 270, balcon: 270, bv: 180,
      dormitorio: 0, bano: 180, dorm2: 270, dorm3: 270, bano2: 180,
    },
    'A-202': {
      sala: 90, cocina: 90, dormitorio: 90, bano: 270, bv: 180,
    },
    'A-203': {
      sala: 90, cocina: 90, dormitorio: 90, bano: 0, dorm2: 90, bano2: 90,
    },
    'A-204': {
      sala: 90, cocina: 90, dormitorio: 90, bano: 270,
    },
    'A-205': {
      sala: 270, cocina: 270, balcon: 270, bv: 180,
      dormitorio: 270, bano: 0, dorm2: 270, dorm3: 270, bano2: 0,
    },
    'A-305': {
      sala: 270, cocina: 270, balcon: 270, bv: 180,
      dormitorio: 270, bano: 0, dorm2: 270, dorm3: 270, bano2: 0,
    },
    'A-405': {
      sala: 270, cocina: 270, balcon: 270, bv: 180,
      dormitorio: 270, bano: 0, dorm2: 270, dorm3: 270, bano2: 0,
    },
    'A-501': {
      sala: 270, cocina: 270, balcon: 270, bv: 180,
      dormitorio: 0, bano: 180, dorm2: 270, dorm3: 270, bano2: 180,
      estar: 270, terraza: 270, bano_azotea: 0, lavanderia: 180,
    },
    'A-502': {
      sala: 90, cocina: 90, dormitorio: 90, bano: 0, bv: 180,
      estar: 180, terraza: 90, bano_azotea: 270, lavanderia: 0,
    },
    'A-503': {
      sala: 90, cocina: 90, dormitorio: 90, bano: 0, dorm2: 90, bano2: 90,
      estar: 0, terraza: 90, bv: 0, lavanderia: 0,
    },
    'A-504': {
      sala: 90, cocina: 90, dormitorio: 90, bano: 180,
      terraza: 90, estar: 0, lavanderia: 0, bv: 270,
    },
  };

  // Rotación horaria adicional cuando el minimapa está en modo Plano Comercial vs Plano Acotado
  var COMMERCIAL_PLAN_ROTATION_DEG = {
    'A-501': 270,
    'A-502': 90,
    'A-503': 90,
    'A-504': 90,
  };

  function getPlanBaseDeg(unitCode, roomId, title, isCommercial) {
    var uKey = String(unitCode || '').trim().toUpperCase();
    var rKey = String(roomId || '').trim().toLowerCase();
    if (uKey && rKey && ROOM_BASE_YAW_ACOTADO[uKey] && typeof ROOM_BASE_YAW_ACOTADO[uKey][rKey] === 'number') {
      var deg = ROOM_BASE_YAW_ACOTADO[uKey][rKey];
      if (isCommercial && typeof COMMERCIAL_PLAN_ROTATION_DEG[uKey] === 'number') {
        deg += COMMERCIAL_PLAN_ROTATION_DEG[uKey];
      }
      return ((deg % 360) + 360) % 360;
    }
    return getPlanBaseDegByTitle(title);
  }

  function getPlanBaseDegByTitle(title) {
    var t = String(title || '').toLowerCase();
    if (t.indexOf('lobby') !== -1) return 90;
    if (t.indexOf('ascensor') !== -1) return 0;
    if (t.indexOf('gimnasio') !== -1) return 270;
    if (t.indexOf('coworking') !== -1) return 270;
    if (t.indexOf('pet') !== -1) return 270;
    if (t.indexOf('sum') !== -1) return 0;
    if (t.indexOf('piscina') !== -1) return 0;
    if (t.indexOf('parrilla') !== -1) return 270;
    if (t.indexOf('parque') !== -1) return 0;
    if (t.indexOf('baño principal') !== -1 || t.indexOf('b-p') !== -1) return 180;
    if (t.indexOf('baño secundario') !== -1 || t.indexOf('b-2') !== -1) return 0;
    if (t.indexOf('visita') !== -1 || t.indexOf('b-v') !== -1) return 270;
    if (t.indexOf('balcón') !== -1 || t.indexOf('balcon') !== -1) return 270;
    if (t.indexOf('cocina') !== -1) return 270;
    if (t.indexOf('sala') !== -1) return 270;
    if (t.indexOf('dormitorio') !== -1) return 270;
    return 0;
  }

  function installMinimapFovRadar() {
    if (window.__decalFovRadarInstalled) return;
    window.__decalFovRadarInstalled = true;

    var lastRoomKey = '';
    var roomBaseWorldDeg = null;
    var roomChangedAt = 0;
    var tmpDir = null;

    function getOrCreateCone(layer) {
      var cone = document.getElementById('minimapFovCone');
      if (!cone) {
        cone = document.createElement('div');
        cone.id = 'minimapFovCone';
        cone.className = 'minimap-fov-cone';
        cone.setAttribute('aria-hidden', 'true');
        cone.innerHTML =
          '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' +
          '<defs><radialGradient id="decalFovGrad" cx="50%" cy="50%" r="50%">' +
          '<stop offset="0%" stop-color="#38bdf8" stop-opacity="0.82"/>' +
          '<stop offset="55%" stop-color="#38bdf8" stop-opacity="0.36"/>' +
          '<stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>' +
          '</radialGradient></defs>' +
          '<path d="M50,50 L24,6 A52,52 0 0,1 76,6 Z" fill="url(#decalFovGrad)"/>' +
          '<line x1="50" y1="50" x2="26" y2="9" stroke="rgba(56,189,248,0.9)" stroke-width="1.8" stroke-linecap="round"/>' +
          '<line x1="50" y1="50" x2="74" y2="9" stroke="rgba(56,189,248,0.9)" stroke-width="1.8" stroke-linecap="round"/>' +
          '</svg>';
        layer.insertBefore(cone, layer.firstChild);
      } else if (cone.parentNode !== layer) {
        layer.insertBefore(cone, layer.firstChild);
      }
      return cone;
    }

    function tick() {
      try {
        var inRoom = document.body && document.body.classList.contains('mode-room');
        var layer = document.getElementById('minimapDotsLayer');
        var activeDot = layer ? layer.querySelector('.is-active') : null;
        var cam = window.__decal360Cam;

        if (!inRoom || !layer || !activeDot || !cam || !window.THREE) {
          var existing = document.getElementById('minimapFovCone');
          if (existing) existing.style.display = 'none';
          lastRoomKey = '';
          roomBaseWorldDeg = null;
        } else {
          var cone = getOrCreateCone(layer);
          cone.style.display = 'block';
          cone.style.left = activeDot.style.left || (activeDot.offsetLeft + activeDot.offsetWidth / 2) + 'px';
          cone.style.top = activeDot.style.top || (activeDot.offsetTop + activeDot.offsetHeight / 2) + 'px';

          if (!tmpDir) tmpDir = new window.THREE.Vector3();
          cam.getWorldDirection(tmpDir);
          var worldDeg = Math.atan2(tmpDir.z, tmpDir.x) * (180 / Math.PI);

          var unitEl = document.getElementById('minimapUnit');
          var unitCode = unitEl ? (unitEl.textContent || '').trim() : '';
          var activeDock = document.querySelector('button.dock-btn.is-active');
          var roomId = activeDock ? (activeDock.getAttribute('data-target') || '') : '';
          var headerEl = document.getElementById('roomHeaderName') || document.getElementById('minimapActiveLabel');
          var roomTitle = headerEl ? (headerEl.textContent || '').trim() : '';
          var frameEl = document.getElementById('minimapFrame');
          var isCommercial = !(frameEl && frameEl.classList.contains('mode-technical'));

          var roomKey = unitCode + ':' + (roomId || roomTitle);
          if (roomKey !== lastRoomKey) {
            lastRoomKey = roomKey;
            roomBaseWorldDeg = worldDeg;
            roomChangedAt = performance.now();
          } else if (performance.now() - roomChangedAt < 180) {
            // Re-fijar el ángulo base justo después de que bundle.min.js resetee la cámara del nuevo ambiente
            roomBaseWorldDeg = worldDeg;
          }

          var basePlanDeg = getPlanBaseDeg(unitCode, roomId, roomTitle, isCommercial);
          var finalDeg = basePlanDeg + (worldDeg - (roomBaseWorldDeg !== null ? roomBaseWorldDeg : worldDeg));
          finalDeg = ((finalDeg % 360) + 360) % 360;
          cone.style.transform = 'translate(-50%, -50%) rotate(' + finalDeg.toFixed(1) + 'deg)';
        }
      } catch (_) {}
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function init() {
    patch360ArchitecturalLens();
    installMinimapFovRadar();
    patchSilverHighlightColors();
    installAdvisorRouting();

    // Si entró con ?asesor=pablo|sergio guardar en sesión
    var urlAdv = new URLSearchParams(window.location.search).get('asesor');
    if (urlAdv && ADVISORS[String(urlAdv).toLowerCase()]) {
      safeSet(ADVISOR_STORE, String(urlAdv).toLowerCase());
    }

    var hasVipToken = new URLSearchParams(window.location.search).has('p');
    var storedRole = hasVipToken ? 'client' : (safeGet(ROLE_STORE) || 'client');
    var storedReal = hasVipToken ? 'client' : (safeGet(REAL_ROLE_STORE) || storedRole);
    setRole(storedRole, storedReal);

    mountClientNav();
    mountComplexLocator();
    applyAdvisorToDom();

    var obs = new MutationObserver(function () {
      syncClientNav();
      syncFeaturedDockVisibility();
      if (document.body.dataset.role === 'client') ensureCommercialMinimap();
      if (!document.body.classList.contains('sec-locked')) onUnlocked();
    });
    obs.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-towers-subtab', 'data-role'] });

    if (!document.body.classList.contains('sec-locked')) {
      onUnlocked();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
