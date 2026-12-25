import * as THREE from 'three';

/**
 * Controlador de Navegación 1.ª Persona + Presets por Ambiente + Colisión AABB
 */
export function createWalkController({ camera, controls, unitSpec }) {
  const cx = unitSpec.boundsM.centerX;
  const cz = unitSpec.boundsM.centerZ;
  const floorH = unitSpec.heightsM.floorToFloor;

  function buildColliders(walls) {
    return (walls || []).map((w) => ({
      minX: w[0] - cx,
      maxX: w[1] - cx,
      minZ: w[2] - cz,
      maxZ: w[3] - cz,
    }));
  }

  const collidersL1 = buildColliders(unitSpec.level1?.walls);
  const collidersL2 = buildColliders(unitSpec.level2?.walls);
  const bounds = {
    minX: (unitSpec.boundsM.xMin ?? 0) - cx + 0.32,
    maxX: (unitSpec.boundsM.xMax ?? 6.0) - cx - 0.32,
    minZ: (unitSpec.boundsM.zMin ?? 0) - cz + 0.32,
    maxZ: (unitSpec.boundsM.zMax ?? 13.43) - cz - 0.32,
  };

  let firstPerson = false;
  let activeLevel = 1;
  let anim = null;
  const keys = new Set();

  function onKeyDown(e) {
    if (!firstPerson) return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      keys.add(k);
    }
  }
  function onKeyUp(e) {
    keys.delete(e.key.toLowerCase());
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  function collides(px, pz, r = 0.26) {
    if (px < bounds.minX || px > bounds.maxX || pz < bounds.minZ || pz > bounds.maxZ) return true;
    const list = activeLevel === 2 ? collidersL2 : collidersL1;
    for (const b of list) {
      if (px + r > b.minX && px - r < b.maxX && pz + r > b.minZ && pz - r < b.maxZ) {
        return true;
      }
    }
    return false;
  }

  function goToPreset(presetId) {
    const preset = (unitSpec.cameraPresets || []).find((p) => p.id === presetId);
    if (!preset) return null;

    const startPos = camera.position.clone();
    const startTgt = controls.target.clone();
    let endPos, endTgt;

    if (preset.id === 'planta_3d' || preset.pos) {
      firstPerson = false;
      controls.minDistance = 2.0;
      controls.maxDistance = 42.0;
      controls.maxPolarAngle = Math.PI * 0.485;
      endPos = new THREE.Vector3(...(preset.pos || [9.5, 9.0, 11.5]));
      endTgt = new THREE.Vector3(...(preset.target || [0, 2.0, 0]));
    } else {
      firstPerson = true;
      activeLevel = preset.level || 1;
      controls.minDistance = 0.05;
      controls.maxDistance = 1.2;
      controls.maxPolarAngle = Math.PI * 0.85;
      const eye = new THREE.Vector3(preset.eye[0] - cx, preset.eye[1], preset.eye[2] - cz);
      const look = new THREE.Vector3(preset.lookAt[0] - cx, preset.lookAt[1], preset.lookAt[2] - cz);
      const dir = look.clone().sub(eye).normalize().multiplyScalar(0.6);
      endPos = eye;
      endTgt = eye.clone().add(dir);
    }

    anim = {
      t0: performance.now(),
      duration: 750,
      startPos,
      startTgt,
      endPos,
      endTgt,
    };
    return preset;
  }

  const fwd = new THREE.Vector3();
  const right = new THREE.Vector3();
  const upVec = new THREE.Vector3(0, 1, 0);

  function update(dt) {
    if (anim) {
      const p = Math.min(1, (performance.now() - anim.t0) / anim.duration);
      const t = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      camera.position.lerpVectors(anim.startPos, anim.endPos, t);
      controls.target.lerpVectors(anim.startTgt, anim.endTgt, t);
      if (p >= 1) anim = null;
      return;
    }

    if (!firstPerson || keys.size === 0) return;

    camera.getWorldDirection(fwd);
    fwd.y = 0;
    if (fwd.lengthSq() < 1e-6) return;
    fwd.normalize();
    right.crossVectors(fwd, upVec).normalize();

    let mx = 0, mz = 0;
    if (keys.has('w') || keys.has('arrowup')) { mx += fwd.x; mz += fwd.z; }
    if (keys.has('s') || keys.has('arrowdown')) { mx -= fwd.x; mz -= fwd.z; }
    if (keys.has('d') || keys.has('arrowright')) { mx += right.x; mz += right.z; }
    if (keys.has('a') || keys.has('arrowleft')) { mx -= right.x; mz -= right.z; }

    const len = Math.hypot(mx, mz);
    if (len < 1e-5) return;
    const step = (2.4 * dt) / len;
    const dx = mx * step;
    const dz = mz * step;

    // Deslizamiento suave por eje contra muros
    const curX = camera.position.x;
    const curZ = camera.position.z;
    let movedX = 0, movedZ = 0;
    if (!collides(curX + dx, curZ)) movedX = dx;
    if (!collides(curX + movedX, curZ + dz)) movedZ = dz;

    if (movedX !== 0 || movedZ !== 0) {
      camera.position.x += movedX;
      camera.position.z += movedZ;
      controls.target.x += movedX;
      controls.target.z += movedZ;
    }
    camera.position.y = activeLevel === 2 ? floorH + 1.65 : 1.65;
  }

  return {
    goToPreset,
    update,
    isFirstPerson: () => firstPerson,
    dispose() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    },
  };
}
