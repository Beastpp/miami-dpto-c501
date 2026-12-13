// ============================================================================
// AR OPTIMIZER + GYRO-FUSED SE(3) TRACKER + NATIVE WEBXR 6-DOF SLAM (ARCORE)
// DECAL PROYECTO MIAMI
// ============================================================================

export const MINDAR_OPTIMAL_CONFIG = {
  filterMinCF: 0.0005,  // Suprime micro-vibración PnP antes del filtro SE(3)
  filterBeta: 85,       // Rampa rápida calibrada en ms para acompañar giros sin desfase
  warmupTolerance: 3,   // Anclaje rápido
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
 * Combina mallas estáticas por material dentro de cada grupo lógico (~20x menos draw calls).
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

    for (const [mat, list] of byMat.entries()) {
      if (list.length === 1) {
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

    for (let i = 0; i < toRemove.length; i++) {
      const m = toRemove[i];
      if (m.parent) m.parent.remove(m);
      if (m.geometry) m.geometry.dispose();
    }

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
 * Filtro adaptativo SE(3) fusionado con Giroscopio del celular (DeviceMotion).
 * - Cuando el giroscopio detecta mano quieta: bloquea ruido PnP de MindAR (cero temblor).
 * - Cuando el giroscopio detecta movimiento real: abre el filtro 1:1 sin retraso.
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
  let gyroActive = false;
  let gyroMagDeg = 0; // grados/seg de rotación real del teléfono
  let accelMag = 0;   // m/s² de traslación real del teléfono

  const onMotion = (e) => {
    const r = e.rotationRate;
    if (r && (r.alpha != null || r.beta != null || r.gamma != null)) {
      gyroActive = true;
      const g = Math.hypot(r.alpha || 0, r.beta || 0, r.gamma || 0);
      gyroMagDeg = gyroMagDeg * 0.65 + g * 0.35;
    }
    const a = e.acceleration;
    if (a && (a.x != null || a.y != null || a.z != null)) {
      const am = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
      accelMag = accelMag * 0.7 + am * 0.3;
    }
  };
  try {
    window.addEventListener('devicemotion', onMotion, { passive: true });
  } catch (_) {}

  return {
    reset() {
      synced = false;
      spikeCount = 0;
    },
    isSynced() {
      return synced;
    },
    dispose() {
      try { window.removeEventListener('devicemotion', onMotion); } catch (_) {}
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

      const depth = Math.max(0.35, filtPos.length());
      const dPos = rawPos.distanceTo(filtPos) / depth;
      const dRot = filtQuat.angleTo(rawQuat); // rad

      // Rechazar picos ópticos bruscos de 1-2 frames
      if ((dPos > 0.36 || dRot > 0.65) && spikeCount < 2) {
        spikeCount++;
        return true;
      }
      spikeCount = 0;

      // Combinar evidencia visual (con umbral anti-ruido PnP: 1.2% pos / 1.7° rot) + Giroscopio real
      const visualMotion = Math.max(dPos / 0.012, dRot / 0.030);
      const imuMotion = gyroActive ? Math.max(gyroMagDeg / 14.0, accelMag / 0.65) : visualMotion;
      const isPhoneStill = gyroActive
        ? (gyroMagDeg < 7.5 && accelMag < 0.35 && dPos < 0.035 && dRot < 0.065)
        : (visualMotion < 0.95);

      let alphaPos, alphaRot, alphaScale;
      if (isPhoneStill) {
        // Celular quieto: amortiguación ultra-fuerte para matar el temblor PnP de MindAR
        alphaPos = 0.035;
        alphaRot = 0.025;
        alphaScale = 0.025;
      } else {
        // Movimiento real del usuario: rampa inmediata hasta 1.0 (sincronía exacta con la hoja)
        const combined = Math.max(visualMotion, imuMotion);
        const t = Math.min(1, Math.max(0, (combined - 0.8) / 2.8));
        const s = t * t * (3 - 2 * t);
        alphaPos = 0.18 + 0.82 * s;
        alphaRot = 0.14 + 0.86 * s;
        alphaScale = 0.12 + 0.78 * s;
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
 * Optimiza WebGLRenderer para móviles.
 */
export function tuneRendererForMobile(THREE, renderer, isLiveAR = false) {
  if (!renderer) return;
  const maxDpr = isLiveAR ? 1.5 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
  if (renderer.shadowMap) renderer.shadowMap.enabled = false;
}

/**
 * Gestos táctiles fluidos en modo "Fijar" (MindAR) o sobre modelo colocado (WebXR):
 * - 1 dedo horizontal: rotar 360°
 * - 1 dedo vertical: inclinar vista (si enableTilt = true)
 * - 2 dedos (pellizco): zoom suave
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
 * ============================================================================
 * MODO AR ULTRA-ESTABLE 6-DOF SLAM (WebXR ARCore nativo en Android Chrome)
 * Exacta estabilidad de maqueta arquitectónica clavada a la mesa/hoja (0% temblor).
 * ============================================================================
 */
export async function isWebXRARSupported() {
  try {
    if (!navigator.xr || typeof navigator.xr.isSessionSupported !== 'function') return false;
    return await navigator.xr.isSessionSupported('immersive-ar');
  } catch (_) {
    return false;
  }
}

export async function startWebXRTabletopAR({
  THREE,
  container,
  createModelFn,
  addLightsFn,
  applyStateFn,
  unitName,
  onBanner,
  onToast,
  onEnd,
}) {
  const supported = await isWebXRARSupported();
  if (!supported) {
    throw new Error('WebXR ARCore no disponible en este navegador.');
  }

  const sessionInit = {
    requiredFeatures: ['hit-test'],
    optionalFeatures: ['dom-overlay', 'local-floor'],
    domOverlay: { root: document.body },
  };
  const session = await navigator.xr.requestSession('immersive-ar', sessionInit);

  // Hacer transparente html/body para que se vea la cámara real de ARCore
  const prevHtmlBg = document.documentElement.style.background;
  const prevBodyBg = document.body.style.background;
  document.documentElement.style.background = 'transparent';
  document.body.style.background = 'transparent';
  container.hidden = false;
  container.innerHTML = '';
  container.style.background = 'transparent';

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  tuneRendererForMobile(THREE, renderer, true);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType('local');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.02, 40);
  addLightsFn(scene);

  // Retícula dorada de anclaje en la mesa / hoja
  const reticleGeo = new THREE.RingGeometry(0.06, 0.085, 36).rotateX(-Math.PI / 2);
  const reticleMat = new THREE.MeshBasicMaterial({ color: 0xe2b659, side: THREE.DoubleSide });
  const reticle = new THREE.Mesh(reticleGeo, reticleMat);
  const reticleDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.016, 20).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x14b8a6, side: THREE.DoubleSide })
  );
  reticle.add(reticleDot);
  reticle.matrixAutoUpdate = false;
  reticle.visible = false;
  scene.add(reticle);

  // Maqueta 3D optimizada (~20x menos draw calls)
  const model = createModelFn(THREE);
  optimizeARModel(THREE, model);
  applyStateFn(model);

  const worldAnchor = new THREE.Group();
  worldAnchor.visible = false;
  const baseScale = 0.028; // ~40 cm reales sobre mesa/hoja A4 (escalable con pellizco)
  let scaleMult = 1.0;
  model.root.position.y = 0.145;
  model.root.scale.setScalar(baseScale);
  worldAnchor.add(model.root);
  scene.add(worldAnchor);

  let placed = false;
  let hitTestSource = null;
  let hitTestRequested = false;

  const placeAtReticle = () => {
    if (!reticle.visible) return;
    const p = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    reticle.matrix.decompose(p, q, s);
    worldAnchor.position.copy(p);
    // Mantener la maqueta 100% horizontal nivelada con la mesa (solo yaw hacia cámara)
    const camPos = new THREE.Vector3();
    camera.getWorldPosition(camPos);
    const yaw = Math.atan2(camPos.x - p.x, camPos.z - p.z);
    worldAnchor.rotation.set(0, yaw, 0);
    worldAnchor.visible = true;
    reticle.visible = false;
    placed = true;
    if (typeof model.playRiseAnimation === 'function') model.playRiseAnimation();
    onBanner?.(`${unitName} anclado 6-DOF · Camina alrededor o arrastra para rotar / 2 dedos zoom`, true);
    onToast?.('Maqueta anclada 6-DOF · 0% temblor');
  };

  // Tocar en el viewport coloca la maqueta; luego 1 dedo rota y 2 dedos hacen zoom
  const pointers = new Map();
  let lastX = 0;
  let lastPinch = 0;
  let moved = false;

  const onDown = (e) => {
    if (e.target.closest('button, a, .hud-dock, .hud-top, .modal-backdrop')) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = false;
    if (pointers.size === 1) lastX = e.clientX;
    else if (pointers.size === 2) {
      const pts = [...pointers.values()];
      lastPinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  };
  const onMove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!placed) return;
    if (pointers.size === 1) {
      const dx = e.clientX - lastX;
      if (Math.abs(dx) > 3) moved = true;
      lastX = e.clientX;
      model.root.rotation.y += dx * 0.009;
    } else if (pointers.size === 2) {
      moved = true;
      const pts = [...pointers.values()];
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinch > 10 && d > 10) {
        scaleMult = Math.max(0.45, Math.min(3.0, scaleMult * (d / lastPinch)));
        model.root.scale.setScalar(baseScale * scaleMult);
      }
      lastPinch = d;
    }
  };
  const onUp = (e) => {
    if (!pointers.has(e.pointerId)) return;
    const wasSingleTap = pointers.size === 1 && !moved;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) lastPinch = 0;
    if (wasSingleTap && !placed && reticle.visible) {
      placeAtReticle();
    }
  };

  window.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  onBanner?.('Apunta a tu mesa o a la hoja A4 y toca el círculo dorado para anclar...', false);

  await renderer.xr.setSession(session);
  const clk = new THREE.Clock();

  const cleanup = () => {
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    renderer.setAnimationLoop(null);
    renderer.dispose();
    container.innerHTML = '';
    container.style.background = '#000';
    container.hidden = true;
    document.documentElement.style.background = prevHtmlBg;
    document.body.style.background = prevBodyBg;
    onEnd?.();
  };

  session.addEventListener('end', cleanup);

  renderer.setAnimationLoop((timestamp, frame) => {
    const dt = Math.min(0.05, clk.getDelta());
    if (frame && !placed) {
      const refSpace = renderer.xr.getReferenceSpace();
      const xrSession = renderer.xr.getSession();
      if (!hitTestRequested && xrSession) {
        hitTestRequested = true;
        xrSession.requestReferenceSpace('viewer').then((viewerSpace) => {
          xrSession.requestHitTestSource({ space: viewerSpace }).then((src) => {
            hitTestSource = src;
          }).catch(() => {});
        }).catch(() => {});
      }
      if (hitTestSource && refSpace) {
        const hits = frame.getHitTestResults(hitTestSource);
        if (hits.length > 0) {
          const pose = hits[0].getPose(refSpace);
          if (pose) {
            reticle.visible = true;
            reticle.matrix.fromArray(pose.transform.matrix);
          }
        } else {
          reticle.visible = false;
        }
      }
    }
    model.updateAnimation(dt);
    renderer.render(scene, camera);
  });

  return {
    model,
    session,
    relocate() {
      placed = false;
      worldAnchor.visible = false;
      reticle.visible = false;
      onBanner?.('Apunta a la mesa o hoja A4 y toca el círculo dorado para reubicar...', false);
      onToast?.('Toca sobre la mesa/hoja para anclar');
    },
    async stop() {
      try { await session.end(); } catch (_) { cleanup(); }
    },
  };
}

/**
 * Precarga en segundo plano el target .mind para apertura AR instantánea.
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
