// ============================================================================
// AR OPTIMIZER & ADAPTIVE SE(3) TRACKER — DECAL PROYECTO MIAMI
// 1) Batching estático por material (~1,300 draw calls -> ~30 draw calls: 40x+)
// 2) Filtro adaptativo SE(3) Posición + Rotación (firme al detenerse, 1:1 sin
//    retraso ni despegue al mover la cámara del celular)
// 3) Gestos táctiles completos en modo "Fijar" (rotar 360°, inclinar y zoom)
// ============================================================================

export const MINDAR_OPTIMAL_CONFIG = {
  filterMinCF: 0.008,   // Respuesta base rápida sin desfase entre rotación y traslación
  filterBeta: 1500,     // Escala calibrada a MindAR 1.2.5 (timestamps en ms) -> cero arrastre
  warmupTolerance: 3,   // Detección y anclaje más rápido
  missTolerance: 8,     // Evita arrastrar pose congelada al apartar la cámara
  uiScanning: 'no',
  uiLoading: 'no',
};

function mergeGeometriesBatch(THREE, items) {
  let totalVerts = 0;
  const prepared = [];

  for (let i = 0; i < items.length; i++) {
    const { mesh, relMatrix } = items[i];
    const src = mesh.geometry;
    if (!src || !src.attributes || !src.attributes.position) continue;

    const g = src.index ? src.toNonIndexed() : src.clone();
    g.applyMatrix4(relMatrix);

    // Corregir orientación de triángulos si hubo reflexión negativa
    if (relMatrix.determinant() < 0) {
      const pos = g.attributes.position;
      const uv = g.attributes.uv;
      for (let v = 0; v < pos.count; v += 3) {
        for (let k = 0; k < 3; k++) {
          const tmp = pos.array[(v + 1) * 3 + k];
          pos.array[(v + 1) * 3 + k] = pos.array[(v + 2) * 3 + k];
          pos.array[(v + 2) * 3 + k] = tmp;
        }
        if (uv) {
          for (let k = 0; k < 2; k++) {
            const tmp = uv.array[(v + 1) * 2 + k];
            uv.array[(v + 1) * 2 + k] = uv.array[(v + 2) * 2 + k];
            uv.array[(v + 2) * 2 + k] = tmp;
          }
        }
      }
      g.computeVertexNormals();
    } else if (!g.attributes.normal) {
      g.computeVertexNormals();
    }

    const count = g.attributes.position.count;
    if (count > 0) {
      prepared.push({ g, count });
      totalVerts += count;
    } else {
      g.dispose();
    }
  }

  if (totalVerts === 0) return null;

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  let offset = 0;
  for (let i = 0; i < prepared.length; i++) {
    const { g, count } = prepared[i];
    positions.set(g.attributes.position.array, offset * 3);
    if (g.attributes.normal) {
      normals.set(g.attributes.normal.array, offset * 3);
    }
    if (g.attributes.uv && g.attributes.uv.array.length >= count * 2) {
      uvs.set(g.attributes.uv.array.subarray(0, count * 2), offset * 2);
    }
    offset += count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Combina mallas estáticas por material dentro de cada grupo lógico del modelo
 * preservando al 100% los modos (N1, N2, Elevar, Corte Bajo, Solo Muros, Techo y Cotas).
 */
export function optimizeARModel(THREE, model) {
  if (!model || !model.root || model.__optimized) return { before: 0, after: 0 };
  model.__optimized = true;

  const containers = [
    model.roofGroup,
    model.wallsGroup,
    model.furnitureGroup,
    model.terraceGroup,
    model.level2Group,
    model.level1Group,
  ].filter(Boolean);

  const containerSet = new Set(containers);
  const protectedSet = new Set([
    model.root,
    ...containers,
    model.labelsGroup,
    model.labelsGroupN1,
    model.labelsGroupN2,
    model.labels1,
    model.labels2,
    model.guideLinesGroup,
  ].filter(Boolean));

  // Forzar matrices actualizadas antes de fusionar
  const prevVis = containers.map((c) => c.visible);
  containers.forEach((c) => { c.visible = true; });
  model.root.updateMatrixWorld(true);

  let meshesBefore = 0;
  let meshesAfter = 0;

  for (const container of containers) {
    const invContainer = container.matrixWorld.clone().invert();
    const byMat = new Map();
    const toRemove = [];

    const walk = (node) => {
      for (let i = 0; i < node.children.length; i++) {
        const ch = node.children[i];
        if (containerSet.has(ch) || protectedSet.has(ch)) continue;
        if (ch.isSprite || ch.isLine) continue;
        if (ch.isMesh && ch.geometry && ch.material && !Array.isArray(ch.material)) {
          meshesBefore++;
          const relMatrix = invContainer.clone().multiply(ch.matrixWorld);
          let list = byMat.get(ch.material);
          if (!list) { list = []; byMat.set(ch.material, list); }
          list.push({ mesh: ch, relMatrix });
          toRemove.push(ch);
        } else if (ch.children && ch.children.length > 0) {
          walk(ch);
        }
      }
    };
    walk(container);

    // Crear 1 sola malla combinada por material (reducción ~35x-45x en draw calls)
    for (const [mat, list] of byMat.entries()) {
      if (list.length === 1) {
        // Dejar la malla sola intacta, pero desactivar frustumCulled para evitar parpadeos AR
        list[0].mesh.frustumCulled = false;
        const idx = toRemove.indexOf(list[0].mesh);
        if (idx !== -1) toRemove.splice(idx, 1);
        meshesAfter++;
        continue;
      }
      const mergedGeo = mergeGeometriesBatch(THREE, list);
      if (!mergedGeo) continue;
      const batchedMesh = new THREE.Mesh(mergedGeo, mat);
      batchedMesh.name = 'Batched_' + (mat.name || meshesAfter);
      batchedMesh.frustumCulled = false;
      batchedMesh.matrixAutoUpdate = false;
      batchedMesh.updateMatrix();
      container.add(batchedMesh);
      meshesAfter++;
    }

    // Remover mallas originales y liberar memoria GPU/RAM
    for (let i = 0; i < toRemove.length; i++) {
      const m = toRemove[i];
      if (m.parent) m.parent.remove(m);
      if (m.geometry) m.geometry.dispose();
    }

    // Limpiar subgrupos vacíos para acelerar el recorrido del grafo de escena
    const pruneEmpty = (node) => {
      for (let i = node.children.length - 1; i >= 0; i--) {
        const ch = node.children[i];
        if (protectedSet.has(ch) || ch.isMesh || ch.isSprite || ch.isLine) continue;
        pruneEmpty(ch);
        if (ch.children.length === 0) node.remove(ch);
      }
    };
    pruneEmpty(container);
  }

  containers.forEach((c, idx) => { c.visible = prevVis[idx]; });
  model.root.updateMatrixWorld(true);
  return { before: meshesBefore, after: meshesAfter };
}

/**
 * Filtro adaptativo SE(3) independiente para posición, rotación y escala.
 * - Al mantener el celular quieto: elimina micro-temblores para ver detalles nítidos.
 * - Al mover o inclinar el celular: sincronización 1:1 inmediata sin despegarse de la hoja.
 * - Rechaza picos ópticos aislados de 1 frame para evitar saltos bruscos.
 */
export function createAdaptivePoseTracker(THREE) {
  const rawPos = new THREE.Vector3();
  const rawQuat = new THREE.Quaternion();
  const rawScale = new THREE.Vector3();

  const filtPos = new THREE.Vector3();
  const filtQuat = new THREE.Quaternion();
  const filtScale = new THREE.Vector3(1, 1, 1);

  let synced = false;
  let spikeCount = 0;

  return {
    reset() {
      synced = false;
      spikeCount = 0;
    },
    isSynced() {
      return synced;
    },
    update(anchorGroup, targetGroup, dt = 0.016) {
      anchorGroup.updateMatrixWorld(true);
      anchorGroup.matrixWorld.decompose(rawPos, rawQuat, rawScale);

      if (
        !Number.isFinite(rawPos.x) ||
        !Number.isFinite(rawPos.y) ||
        !Number.isFinite(rawPos.z) ||
        !Number.isFinite(rawScale.x) ||
        rawScale.x <= 1e-5
      ) {
        return false;
      }

      if (!synced) {
        filtPos.copy(rawPos);
        filtQuat.copy(rawQuat);
        filtScale.copy(rawScale);
        targetGroup.position.copy(filtPos);
        targetGroup.quaternion.copy(filtQuat);
        targetGroup.scale.copy(filtScale);
        synced = true;
        spikeCount = 0;
        return true;
      }

      // Normalizar desplazamiento por distancia cámara-hoja (invariante a la escala)
      const depth = Math.max(0.35, filtPos.length());
      const dPos = rawPos.distanceTo(filtPos) / depth;
      const dRot = filtQuat.angleTo(rawQuat); // radianes

      // Rechazar saltos ópticos espurios de 1 solo frame
      if ((dPos > 0.42 || dRot > 0.85) && spikeCount < 2) {
        spikeCount++;
        return true;
      }
      spikeCount = 0;

      // Métrica de movimiento normalizada (combinando traslación y giro)
      const safeDt = Math.max(0.008, Math.min(0.06, dt));
      const frameNorm = 0.016 / safeDt; // corrige si el celular corre a 30fps o 60fps
      const motion = Math.max(dPos / 0.0038, dRot / 0.0085);

      let alphaPos, alphaRot, alphaScale;
      if (motion < 0.72) {
        // Celular quieto: bloqueo ultra-firme anti-temblor para inspeccionar detalles
        alphaPos = 0.06;
        alphaRot = 0.05;
        alphaScale = 0.05;
      } else {
        // Cámara en movimiento: rampa suave hasta 1.0 (sincronía exacta 1:1 con la hoja)
        const t = Math.min(1, (motion - 0.72) / 3.8);
        const s = t * t * (3 - 2 * t);
        alphaPos = Math.min(1, (0.24 + 0.76 * s) / Math.max(0.65, Math.min(1.0, frameNorm)));
        alphaRot = Math.min(1, (0.22 + 0.78 * s) / Math.max(0.65, Math.min(1.0, frameNorm)));
        alphaScale = 0.16 + 0.74 * s;
      }

      filtPos.lerp(rawPos, alphaPos);
      filtQuat.slerp(rawQuat, alphaRot);
      filtScale.lerp(rawScale, alphaScale);

      targetGroup.position.copy(filtPos);
      targetGroup.quaternion.copy(filtQuat);
      targetGroup.scale.copy(filtScale);
      return true;
    },
  };
}

/**
 * Optimiza WebGLRenderer para dispositivos móviles (evita render 3x DPR que satura GPU y traba MindAR).
 */
export function tuneRendererForMobile(THREE, renderer, isLiveAR = false) {
  if (!renderer) return;
  const maxDpr = isLiveAR ? 1.5 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
  if (renderer.shadowMap) renderer.shadowMap.enabled = false;
}

/**
 * Gestos táctiles fluidos en modo "Fijar":
 * - 1 dedo horizontal: rotar 360°
 * - 1 dedo vertical: inclinar vista para ver interiores
 * - 2 dedos (pellizco): zoom 0.65x .. 2.4x para inspeccionar detalles
 */
export function bindARInspectGestures(viewportEl, getState) {
  const pointers = new Map();
  let lastPinchDist = 0;
  let lastSingleX = 0;
  let lastSingleY = 0;
  let zoomFactor = 1.0;
  let tiltOffset = 0.0;

  const applyTransform = () => {
    const st = getState();
    if (!st || !st.arModel || !st.arHolder) return;
    st.arModel.root.scale.setScalar(zoomFactor);
    st.arHolder.rotation.x = Math.PI / 2 + tiltOffset;
  };

  viewportEl.addEventListener('pointerdown', (e) => {
    const st = getState();
    if (!st || !st.frozen) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      lastSingleX = e.clientX;
      lastSingleY = e.clientY;
    } else if (pointers.size === 2) {
      const pts = [...pointers.values()];
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  });

  window.addEventListener('pointermove', (e) => {
    const st = getState();
    if (!st || !st.frozen || !pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 1 && st.arModel && st.arHolder) {
      const dx = e.clientX - lastSingleX;
      const dy = e.clientY - lastSingleY;
      lastSingleX = e.clientX;
      lastSingleY = e.clientY;
      st.arModel.root.rotation.y += dx * 0.0085;
      tiltOffset = Math.max(-0.45, Math.min(0.55, tiltOffset + dy * 0.0045));
      applyTransform();
    } else if (pointers.size === 2) {
      const pts = [...pointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist > 10 && dist > 10) {
        zoomFactor = Math.max(0.65, Math.min(2.4, zoomFactor * (dist / lastPinchDist)));
        applyTransform();
      }
      lastPinchDist = dist;
    }
  });

  const endPtr = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size === 1) {
      const pt = [...pointers.values()][0];
      lastSingleX = pt.x;
      lastSingleY = pt.y;
    }
    if (pointers.size < 2) lastPinchDist = 0;
  };
  window.addEventListener('pointerup', endPtr);
  window.addEventListener('pointercancel', endPtr);

  return {
    reset() {
      zoomFactor = 1.0;
      tiltOffset = 0.0;
      const st = getState();
      if (st?.arModel) {
        st.arModel.root.rotation.y = 0;
        st.arModel.root.scale.setScalar(1.0);
      }
      if (st?.arHolder) {
        st.arHolder.rotation.set(Math.PI / 2, 0, 0);
      }
    },
  };
}

/**
 * Precarga en segundo plano (sin bloquear pantalla) el target .mind para apertura AR instantánea.
 */
export function preloadARAssets(mindTargetUrl) {
  const run = () => {
    if (mindTargetUrl) fetch(mindTargetUrl, { cache: 'force-cache' }).catch(() => {});
  };
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(run, { timeout: 1500 });
  } else {
    setTimeout(run, 400);
  }
}
