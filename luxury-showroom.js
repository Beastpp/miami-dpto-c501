/* ============================================================================
 * luxury-showroom.js — Dos Perfiles (Cliente vs. Asesor) + Estética Lujo
 * + Mini-Localizador del Complejo en ROJO + Botón Día / Atardecer
 * Sin claves en texto plano (solo hash SHA-256 del rol administrador).
 * Proyecto MIAMI · DECAL Properties S.A.C.
 * ============================================================================ */
(function () {
  'use strict';

  var ROLE_KEY = 'dcl_m501_role';
  var REAL_ROLE_KEY = 'dcl_m501_real_role';
  var ADMIN_ROLE_HASH = '1670074448047f435dff7cdffe57ff2064a28638d66eb6cac94518aa4f2237ea';

  // SHA-256 puro en JS para validar el rol sin exponer claves en texto plano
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

  function setRole(role, realRole) {
    document.body.dataset.role = role;
    safeSet(ROLE_KEY, role);
    if (realRole) {
      safeSet(REAL_ROLE_KEY, realRole);
    }
    var effectiveReal = realRole || safeGet(REAL_ROLE_KEY) || role;
    document.body.classList.toggle('is-real-admin', effectiveReal === 'admin');
    var toggleBtn = document.getElementById('btnAdminPreviewToggle');
    if (toggleBtn) {
      toggleBtn.textContent = role === 'client' ? 'Modo Asesor' : 'Vista Cliente';
    }
  }

  function hasExplicitUnitParam() {
    var p = new URLSearchParams(window.location.search);
    return Boolean(p.get('unit') || p.get('dpto') || p.get('vista') === 'plano');
  }

  function getExplicitUnitId() {
    var p = new URLSearchParams(window.location.search);
    var raw = p.get('unit') || p.get('dpto');
    return raw ? String(raw).trim().toLowerCase() : '';
  }

  // Interceptar envío del PIN en fase capture ANTES de que bundle.min.js limpie el gate
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.id !== 'secPinForm') return;
    var input = document.getElementById('secPinInput');
    if (!input) return;
    var clean = String(input.value || '').trim().toUpperCase();
    var isAdmin = sha256('DECAL_ROLE_V1|' + clean) === ADMIN_ROLE_HASH;
    setRole(isAdmin ? 'admin' : 'client', isAdmin ? 'admin' : 'client');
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
      '<button type="button" class="client-nav-btn" data-cnav="amenities">Áreas Comunes</button>';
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

  var postUnlockDone = false;
  function onUnlocked() {
    if (postUnlockDone) return;
    postUnlockDone = true;

    mountClientNav();
    mountComplexLocator();

    var role = document.body.dataset.role || 'client';
    var explicitId = getExplicitUnitId();

    setTimeout(function () {
      if (explicitId) {
        var dirBtn = document.querySelector('[data-unit="' + explicitId + '"]');
        if (dirBtn) dirBtn.click();
        var planBtn = document.querySelector('.dock-btn[data-target="plan"]');
        if (planBtn) planBtn.click();
      } else {
        // Inicio limpio en Maqueta 3D de las 4 Torres (como Vinode/Kozielska)
        var tDock = document.querySelector('.dock-btn[data-target="towers"]');
        if (tDock && !document.body.classList.contains('mode-towers')) tDock.click();
      }

      if (role === 'client') {
        ensureCommercialMinimap();
        // Preseleccionar pestaña Buscador ANTES de colapsar (evita que el click burbujee y reabra la tarjeta!)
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
        // Solo afecta la cámara esférica 360° (near=1, far=1100 en bundle.min.js)
        if (this.near === 1 && this.far === 1100 && typeof this.fov === 'number') {
          var rawFov = this.fov;
          // Lente arquitectónico natural: 68° (ultra-angular) -> 52° (recto 35mm), rango 36°..60°
          var mapped = 36 + ((Math.max(38, Math.min(85, rawFov)) - 38) / (85 - 38)) * (60 - 36);
          this.fov = mapped;
          var res = orig.call(this);
          this.fov = rawFov;
          return res;
        }
        return orig.call(this);
      };
    };
    apply();
  }

  function init() {
    patch360ArchitecturalLens();
    // Si entró con token VIP (?p=) siempre es Cliente
    var hasVipToken = new URLSearchParams(window.location.search).has('p');
    var storedRole = hasVipToken ? 'client' : (safeGet(ROLE_KEY) || 'client');
    var storedReal = hasVipToken ? 'client' : (safeGet(REAL_ROLE_KEY) || storedRole);
    setRole(storedRole, storedReal);

    mountClientNav();
    mountComplexLocator();

    // Observar cambios de vista / subtab / desbloqueo
    var obs = new MutationObserver(function () {
      syncClientNav();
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
