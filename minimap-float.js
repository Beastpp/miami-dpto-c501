/* ============================================================================
 * minimap-float.js — Permite mover, maximizar al ~50% y redimensionar
 * manualmente la ventana #minimapCard (PLANO 2D Comercial / Acotado)
 * Proyecto MIAMI · DECAL Inmobiliaria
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

    // 2. Botón Expandir al 50% / Restaurar
    let expandBtn = document.getElementById('btnExpandMinimap');
    if (!expandBtn) {
      expandBtn = document.createElement('button');
      expandBtn.type = 'button';
      expandBtn.id = 'btnExpandMinimap';
      expandBtn.className = 'minimap-expand-btn';
      expandBtn.title = 'Expandir al 50% / Restaurar tamaño';
      expandBtn.setAttribute('aria-label', 'Expandir plano 2D al 50 por ciento o restaurar');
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
      const minVisibleHeader = 44;
      const clampedLeft = Math.max(margin, Math.min(left, vw - Math.min(clampedW, 180) - margin));
      const clampedTop = Math.max(margin, Math.min(top, vh - minVisibleHeader - margin));
      return { left: Math.round(clampedLeft), top: Math.round(clampedTop), width: Math.round(clampedW) };
    }

    function detachToFloating() {
      if (isFloating) return;
      const rect = card.getBoundingClientRect();
      isFloating = true;
      card.classList.add('is-floating');
      const r = clampRect(rect.left, rect.top, rect.width);
      card.style.left = r.left + 'px';
      card.style.top = r.top + 'px';
      card.style.width = r.width + 'px';
      card.style.maxHeight = Math.round(window.innerHeight * 0.84) + 'px';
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
      updateButton();
    }

    function expandTo50() {
      if (card.classList.contains('is-collapsed') && collapseBtn) {
        collapseBtn.click();
      }
      isFloating = true;
      isExpanded50 = true;
      card.classList.add('is-floating', 'is-expanded-50');
      const targetW = Math.round(Math.max(340, Math.min(window.innerWidth * 0.50, 760)));
      const targetMaxH = Math.round(window.innerHeight * 0.84);
      const r = clampRect(16, 68, targetW);
      card.style.left = r.left + 'px';
      card.style.top = r.top + 'px';
      card.style.width = r.width + 'px';
      card.style.height = '';
      card.style.maxHeight = targetMaxH + 'px';
      updateButton();
    }

    expandBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isExpanded50) {
        restoreDocked();
      } else {
        expandTo50();
      }
    });

    header.addEventListener('dblclick', (e) => {
      if (e.target.closest('button')) return;
      if (isFloating) restoreDocked();
      else expandTo50();
    });

    // Arrastre por el encabezado (mouse + táctil)
    let dragState = null;
    header.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest('button')) return;
      e.preventDefault();
      detachToFloating();
      const rect = card.getBoundingClientRect();
      dragState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origLeft: rect.left,
        origTop: rect.top,
        width: rect.width,
      };
      card.classList.add('is-dragging');
      try { header.setPointerCapture(e.pointerId); } catch (_) {}
    });

    header.addEventListener('pointermove', (e) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const nx = dragState.origLeft + (e.clientX - dragState.startX);
      const ny = dragState.origTop + (e.clientY - dragState.startY);
      const r = clampRect(nx, ny, dragState.width);
      card.style.left = r.left + 'px';
      card.style.top = r.top + 'px';
    });

    function endDrag(e) {
      if (!dragState || (e && e.pointerId !== dragState.pointerId)) return;
      try { header.releasePointerCapture(dragState.pointerId); } catch (_) {}
      dragState = null;
      card.classList.remove('is-dragging');
    }
    header.addEventListener('pointerup', endDrag);
    header.addEventListener('pointercancel', endDrag);

    // Redimensionamiento manual desde esquina inferior derecha
    let resizeState = null;
    resizeHandle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      e.stopPropagation();
      detachToFloating();
      const rect = card.getBoundingClientRect();
      resizeState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origW: rect.width,
        origH: rect.height,
        left: rect.left,
        top: rect.top,
      };
      isExpanded50 = false;
      card.classList.remove('is-expanded-50');
      card.classList.add('is-resizing');
      updateButton();
      try { resizeHandle.setPointerCapture(e.pointerId); } catch (_) {}
    });

    resizeHandle.addEventListener('pointermove', (e) => {
      if (!resizeState || e.pointerId !== resizeState.pointerId) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dx = e.clientX - resizeState.startX;
      const dy = e.clientY - resizeState.startY;
      const maxW = Math.min(Math.round(vw * 0.85), Math.round(vw - resizeState.left - 8));
      const newW = Math.round(Math.max(220, Math.min(resizeState.origW + dx, maxW)));
      const maxH = Math.min(Math.round(vh * 0.88), Math.round(vh - resizeState.top - 8));
      const newH = Math.round(Math.max(180, Math.min(resizeState.origH + dy, maxH)));
      card.style.width = newW + 'px';
      card.style.maxHeight = newH + 'px';
    });

    function endResize(e) {
      if (!resizeState || (e && e.pointerId !== resizeState.pointerId)) return;
      try { resizeHandle.releasePointerCapture(resizeState.pointerId); } catch (_) {}
      resizeState = null;
      card.classList.remove('is-resizing');
    }
    resizeHandle.addEventListener('pointerup', endResize);
    resizeHandle.addEventListener('pointercancel', endResize);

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
      const maxH = Math.round(window.innerHeight * 0.86);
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
