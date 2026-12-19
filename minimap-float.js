/* ============================================================================
 * minimap-float.js — Permite mover, maximizar al ~50% y redimensionar
 * manualmente la ventana #minimapCard (PLANO 2D Comercial / Acotado)
 * Proyecto MIAMI · DECAL Inmobiliaria
 * v2: Saca #minimapCard del stacking context de .side-rail-stack (z-index:35)
 *     al pasar a modo flotante y escucha gestos en window para control total.
 * ============================================================================ */
(function () {
  'use strict';

  const ICON_EXPAND =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
    '<polyline points="15 3 21 3 21 9"></polyline>' +
    '<polyline points="9 21 3 21 3 15"></polyline>' +
    '<line x1="21" y1="3" x2="14" y2="10"></line>' +
    '<line x1="3" y1="21" x2="10" y2="14"></line></svg>';

  const ICON_RESTORE =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
    '<polyline points="4 14 10 14 10 20"></polyline>' +
    '<polyline points="20 10 14 10 14 4"></polyline>' +
    '<line x1="14" y1="10" x2="21" y2="3"></line>' +
    '<line x1="3" y1="21" x2="10" y2="14"></line></svg>';

  function init() {
    const card = document.getElementById('minimapCard');
    if (!card || card.dataset.floatReady === '1') return;
    card.dataset.floatReady = '1';

    const origParent = card.parentNode;
    const origNextSibling = card.nextSibling;

    const header = card.querySelector('.minimap-header');
    const titleGroup = card.querySelector('.minimap-title-group');
    const actions = card.querySelector('.minimap-actions');
    const collapseBtn = document.getElementById('btnToggleMinimap');
    if (!header || !actions) return;

    // 1. Indicador visual de agarre
    if (titleGroup && !titleGroup.querySelector('.minimap-drag-grip')) {
      const grip = document.createElement('span');
      grip.className = 'minimap-drag-grip';
      grip.setAttribute('aria-hidden', 'true');
      grip.textContent = '⋮⋮';
      titleGroup.insertBefore(grip, titleGroup.firstChild);
    }

    // 2. Botón Expandir al 50% / Acoplar
    let expandBtn = document.getElementById('btnExpandMinimap');
    if (!expandBtn) {
      expandBtn = document.createElement('button');
      expandBtn.type = 'button';
      expandBtn.id = 'btnExpandMinimap';
      expandBtn.className = 'minimap-expand-btn';
      expandBtn.title = 'Expandir al 50% / Acoplar';
      expandBtn.setAttribute('aria-label', 'Expandir plano 2D al 50 por ciento o acoplar');
      expandBtn.setAttribute('aria-pressed', 'false');
      expandBtn.innerHTML = ICON_EXPAND + '<span>50%</span>';
      if (collapseBtn && collapseBtn.parentNode === actions) {
        actions.insertBefore(expandBtn, collapseBtn);
      } else {
        actions.appendChild(expandBtn);
      }
    }

    // 3. Manejador de redimensionamiento manual (esquina inferior derecha)
    let resizeHandle = document.getElementById('minimapResizeHandle');
    if (!resizeHandle) {
      resizeHandle = document.createElement('div');
      resizeHandle.id = 'minimapResizeHandle';
      resizeHandle.className = 'minimap-resize-handle';
      resizeHandle.title = 'Arrastra para agrandar o achicar la ventana';
      resizeHandle.setAttribute('aria-label', 'Redimensionar ventana del plano 2D');
      card.appendChild(resizeHandle);
    }

    let isFloating = false;
    let isExpanded50 = false;

    function getTopClearance() {
      const topbar = document.getElementById('topbar');
      if (topbar) {
        const tb = topbar.getBoundingClientRect();
        if (tb.bottom > 0 && tb.bottom < 160) return Math.max(76, Math.round(tb.bottom + 10));
      }
      return 76;
    }

    function updateButton() {
      const active = isExpanded50 || isFloating;
      expandBtn.classList.toggle('is-active', active);
      expandBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (isExpanded50) {
        expandBtn.innerHTML = ICON_RESTORE + '<span>Acoplar</span>';
        expandBtn.title = 'Restaurar tamaño y posición original (o doble clic en encabezado)';
      } else if (isFloating) {
        expandBtn.innerHTML = ICON_EXPAND + '<span>50%</span>';
        expandBtn.title = 'Expandir al 50% de la pantalla (doble clic en encabezado para acoplar)';
      } else {
        expandBtn.innerHTML = ICON_EXPAND + '<span>50%</span>';
        expandBtn.title = 'Expandir plano 2D al 50% para comparar contra el 3D';
      }
    }

    function clampRect(left, top, width) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 8;
      const maxW = Math.max(220, Math.round(vw * 0.85));
      const clampedW = Math.max(220, Math.min(width, maxW));
      const minTop = Math.min(getTopClearance(), Math.max(margin, vh - 80));
      const minVisibleHeader = 48;
      const clampedLeft = Math.max(margin, Math.min(left, vw - Math.min(clampedW, 180) - margin));
      const clampedTop = Math.max(minTop, Math.min(top, vh - minVisibleHeader - margin));
      return { left: Math.round(clampedLeft), top: Math.round(clampedTop), width: Math.round(clampedW) };
    }

    function portalToBody() {
      if (card.parentNode !== document.body) {
        document.body.appendChild(card);
      }
    }

    function restoreToDockParent() {
      if (origParent && card.parentNode !== origParent) {
        if (origNextSibling && origNextSibling.parentNode === origParent) {
          origParent.insertBefore(card, origNextSibling);
        } else {
          origParent.appendChild(card);
        }
      }
    }

    function detachToFloating() {
      if (isFloating) {
        portalToBody();
        return;
      }
      const rect = card.getBoundingClientRect();
      isFloating = true;
      portalToBody();
      card.classList.add('is-floating');
      const r = clampRect(rect.left, rect.top, rect.width);
      const maxH = Math.max(220, window.innerHeight - r.top - 24);
      card.style.left = r.left + 'px';
      card.style.top = r.top + 'px';
      card.style.width = r.width + 'px';
      card.style.height = '';
      card.style.maxHeight = maxH + 'px';
      updateButton();
    }

    function restoreDocked() {
      isFloating = false;
      isExpanded50 = false;
      card.classList.remove('is-floating', 'is-expanded-50', 'is-dragging', 'is-resizing');
      card.style.left = '';
      card.style.top = '';
      card.style.width = '';
      card.style.height = '';
      card.style.maxHeight = '';
      restoreToDockParent();
      updateButton();
    }

    function expandTo50() {
      if (card.classList.contains('is-collapsed') && collapseBtn) {
        collapseBtn.click();
      }
      isFloating = true;
      isExpanded50 = true;
      portalToBody();
      card.classList.add('is-floating', 'is-expanded-50');
      const targetW = Math.round(Math.max(340, Math.min(window.innerWidth * 0.50, 760)));
      const safeTop = getTopClearance();
      const targetMaxH = Math.max(260, Math.round(window.innerHeight - safeTop - 24));
      const r = clampRect(16, safeTop, targetW);
      card.style.left = r.left + 'px';
      card.style.top = r.top + 'px';
      card.style.width = r.width + 'px';
      card.style.height = '';
      card.style.maxHeight = targetMaxH + 'px';
      updateButton();
    }

    expandBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isExpanded50) restoreDocked();
      else expandTo50();
    });

    header.addEventListener('dblclick', (e) => {
      if (e.target.closest('button')) return;
      if (isFloating) restoreDocked();
      else expandTo50();
    });

    // Arrastre libre por el encabezado (listeners en window + stopPropagation)
    let dragState = null;

    function startDrag(clientX, clientY, pointerId) {
      detachToFloating();
      const rect = card.getBoundingClientRect();
      dragState = {
        pointerId,
        startX: clientX,
        startY: clientY,
        origLeft: rect.left,
        origTop: rect.top,
        width: rect.width,
      };
      card.classList.add('is-dragging');
    }

    function moveDrag(clientX, clientY) {
      if (!dragState) return;
      const nx = dragState.origLeft + (clientX - dragState.startX);
      const ny = dragState.origTop + (clientY - dragState.startY);
      const r = clampRect(nx, ny, dragState.width);
      card.style.left = r.left + 'px';
      card.style.top = r.top + 'px';
      const maxH = Math.max(220, window.innerHeight - r.top - 16);
      const curMaxH = parseInt(card.style.maxHeight || '0', 10);
      if (curMaxH > maxH) card.style.maxHeight = maxH + 'px';
    }

    function endDrag() {
      if (!dragState) return;
      dragState = null;
      card.classList.remove('is-dragging');
    }

    header.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('button')) return;
      e.preventDefault();
      e.stopPropagation();
      startDrag(e.clientX, e.clientY, e.pointerId);
    });

    header.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || e.target.closest('button')) return;
      e.stopPropagation();
    });

    window.addEventListener('pointermove', (e) => {
      if (dragState && (dragState.pointerId == null || e.pointerId === dragState.pointerId)) {
        moveDrag(e.clientX, e.clientY);
      }
      if (resizeState && (resizeState.pointerId == null || e.pointerId === resizeState.pointerId)) {
        moveResize(e.clientX, e.clientY);
      }
    }, { passive: true });

    window.addEventListener('mousemove', (e) => {
      if (dragState) moveDrag(e.clientX, e.clientY);
      if (resizeState) moveResize(e.clientX, e.clientY);
    });

    window.addEventListener('pointerup', () => { endDrag(); endResize(); });
    window.addEventListener('pointercancel', () => { endDrag(); endResize(); });
    window.addEventListener('mouseup', () => { endDrag(); endResize(); });

    // Redimensionamiento manual desde esquina inferior derecha
    let resizeState = null;

    function startResize(clientX, clientY, pointerId) {
      detachToFloating();
      const rect = card.getBoundingClientRect();
      resizeState = {
        pointerId,
        startX: clientX,
        startY: clientY,
        origW: rect.width,
        origH: rect.height,
        left: rect.left,
        top: rect.top,
      };
      isExpanded50 = false;
      card.classList.remove('is-expanded-50');
      card.classList.add('is-resizing');
      updateButton();
    }

    function moveResize(clientX, clientY) {
      if (!resizeState) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dx = clientX - resizeState.startX;
      const dy = clientY - resizeState.startY;
      const maxW = Math.min(Math.round(vw * 0.85), Math.round(vw - resizeState.left - 8));
      const newW = Math.round(Math.max(220, Math.min(resizeState.origW + dx, maxW)));
      const maxH = Math.min(Math.round(vh * 0.88), Math.round(vh - resizeState.top - 8));
      const newH = Math.round(Math.max(180, Math.min(resizeState.origH + dy, maxH)));
      card.style.width = newW + 'px';
      card.style.maxHeight = newH + 'px';
      card.style.height = newH + 'px';
    }

    function endResize() {
      if (!resizeState) return;
      resizeState = null;
      card.classList.remove('is-resizing');
    }

    resizeHandle.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      startResize(e.clientX, e.clientY, e.pointerId);
    });

    resizeHandle.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      e.stopPropagation();
    });

    // Ajuste al cambiar tamaño del navegador
    window.addEventListener('resize', () => {
      if (!isFloating) return;
      const rect = card.getBoundingClientRect();
      const targetW = isExpanded50
        ? Math.round(Math.max(340, Math.min(window.innerWidth * 0.50, 760)))
        : rect.width;
      const r = clampRect(rect.left, rect.top, targetW);
      card.style.left = r.left + 'px';
      card.style.top = r.top + 'px';
      card.style.width = r.width + 'px';
      const maxH = Math.max(220, Math.round(window.innerHeight - r.top - 16));
      const curMaxH = parseInt(card.style.maxHeight || '0', 10);
      if (isExpanded50 || !curMaxH || curMaxH > maxH) {
        card.style.maxHeight = maxH + 'px';
      }
    });

    updateButton();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
