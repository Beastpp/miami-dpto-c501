import * as THREE from 'three';

/**
 * Maqueta General 3D del Proyecto MIAMI (DECAL Properties S.A.C.)
 * - 4 Torres (A Kendall, B Brickell, C Keybiscayne, D Wynwood) de 5 pisos
 * - Parque Central Privado (+400 m², CERO juegos infantiles)
 * - Piscina Techada + Zona de Parrillas al Este de Torre A
 * - Hero Intro orbital + Selección con halo y cono de vista + Seamless Dive & Floor-Peel
 */
export function createMaquetaGeneral(scene, specs, onSelectUnit) {
  const group = new THREE.Group();
  group.name = 'MaquetaGeneralMiami';

  const brickMat = new THREE.MeshStandardMaterial({ color: 0x9b5a3c, roughness: 0.78, metalness: 0.04 });
  const slabMat = new THREE.MeshStandardMaterial({ color: 0x262a30, roughness: 0.55, metalness: 0.25 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x9fd0ea, roughness: 0.06, metalness: 0.05, transmission: 0.55, transparent: true, opacity: 0.72, ior: 1.52,
    emissive: new THREE.Color(0xffcf86), emissiveIntensity: 0.0,
  });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x3f5d24, roughness: 0.92, metalness: 0.0 });
  const paverMat = new THREE.MeshStandardMaterial({ color: 0x8e9399, roughness: 0.84, metalness: 0.0 });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xd6d2c9, roughness: 0.88, metalness: 0.0 });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x2fa8c4, roughness: 0.08, transmission: 0.5, ior: 1.33,
    emissive: new THREE.Color(0x168aad), emissiveIntensity: 0.0,
  });

  // Terreno 55.5 x 25.0 m
  const lot = new THREE.Mesh(new THREE.BoxGeometry(55.5, 0.4, 25.0), baseMat);
  lot.position.set(0, -0.2, 0);
  lot.receiveShadow = true;
  group.add(lot);

  // Parque Central Privado (+400 m², SIN juegos infantiles)
  const park = new THREE.Mesh(new THREE.BoxGeometry(30.0, 0.04, 10.6), grassMat);
  park.position.set(2.0, 0.02, 0.8);
  park.receiveShadow = true;
  group.add(park);

  const pathWalk = new THREE.Mesh(new THREE.BoxGeometry(24.0, 0.05, 2.2), paverMat);
  pathWalk.position.set(1.5, 0.025, 0.8);
  pathWalk.receiveShadow = true;
  group.add(pathWalk);

  // Palmeras estilizadas en Parque Privado
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b5340, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e6b2a, roughness: 0.85 });
  for (const [px, pz] of [[-7.5, 2.6], [-1.0, -1.8], [5.8, 2.8], [11.5, -1.2]]) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 4.2, 10), trunkMat);
    trunk.position.set(px, 2.1, pz);
    trunk.castShadow = true;
    group.add(trunk);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(1.45, 1.4, 8), leafMat);
    crown.position.set(px, 4.5, pz);
    crown.castShadow = true;
    group.add(crown);
  }

  // Helper de Torre de 5 pisos con bandas grafito + ladrillo terracota + vidrios
  const FLOOR_H = 2.65;
  const towerUpperGroups = [];
  function buildTower(name, cx, cz, w, d) {
    const tg = new THREE.Group();
    tg.name = name;
    for (let fl = 0; fl < 5; fl++) {
      const flGroup = new THREE.Group();
      flGroup.userData.floor = fl + 1;
      const yBase = fl * FLOOR_H;

      const body = new THREE.Mesh(new THREE.BoxGeometry(w, FLOOR_H - 0.26, d), brickMat.clone());
      body.position.set(cx, yBase + (FLOOR_H - 0.26) / 2, cz);
      body.castShadow = true;
      body.receiveShadow = true;
      flGroup.add(body);

      const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.26, d + 0.14), slabMat);
      band.position.set(cx, yBase + FLOOR_H - 0.13, cz);
      band.castShadow = true;
      flGroup.add(band);

      const win = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, FLOOR_H - 0.7, d + 0.04), glassMat);
      win.position.set(cx, yBase + FLOOR_H * 0.48, cz);
      flGroup.add(win);

      tg.add(flGroup);
      if (fl >= 3) towerUpperGroups.push(flGroup);
    }
    group.add(tg);
    return tg;
  }

  // Ubicacion real de las 4 Torres segun Planta Maestra
  buildTower('Torre_A_Kendall', -21.0, 0.0, 10.5, 22.0);
  buildTower('Torre_B_Brickell', -1.5, -8.5, 24.0, 7.2);
  buildTower('Torre_C_Keybiscayne', 21.0, 0.0, 10.5, 22.0);
  buildTower('Torre_D_Wynwood', 0.0, 8.8, 26.0, 6.8);

  // Piscina Techada + Zona Parrillas al Este de Torre A
  const pool = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 3.4), waterMat);
  pool.position.set(-13.4, 0.24, -8.2);
  group.add(pool);

  // Luces 3000K en Parque Central Privado + Piscina (activas > 18:15)
  const parkLights = [];
  for (const [lx, lz] of [[-7.0, 0.8], [0.0, 0.8], [7.0, 0.8], [13.0, 0.8]]) {
    const pl = new THREE.PointLight(0xffd28a, 0, 10, 2);
    pl.position.set(lx, 1.35, lz);
    group.add(pl);
    parkLights.push(pl);
  }
  const poolLight = new THREE.PointLight(0x52d1f7, 0, 7, 2);
  poolLight.position.set(-13.4, 1.2, -8.2);
  group.add(poolLight);

  // Volumen interactivo resaltado del Dpto Piloto C-501 (Torre C, Piso 5 + Azotea)
  const c501Box = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 4.8, 13.4),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.42,
      roughness: 0.3,
    })
  );
  c501Box.position.set(20.6, 4.5 * FLOOR_H, -3.8);
  c501Box.userData.unitId = 'C-501';
  group.add(c501Box);

  // Cono de vista arquitectonico de C-501 hacia interior/parque
  const coneGeo = new THREE.ConeGeometry(3.2, 8.5, 24, 1, true);
  coneGeo.rotateZ(Math.PI / 2);
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8, transparent: true, opacity: 0.20, side: THREE.DoubleSide, depthWrite: false,
  });
  const viewCone = new THREE.Mesh(coneGeo, coneMat);
  viewCone.position.set(14.5, 4.5 * FLOOR_H, -3.8);
  group.add(viewCone);

  scene.add(group);

  let hovered = false;
  let diving = false;
  let diveProgress = 0;

  function setHovered(on) {
    hovered = Boolean(on);
    c501Box.material.emissiveIntensity = hovered ? 0.78 : 0.35;
    c501Box.material.opacity = hovered ? 0.65 : 0.42;
    coneMat.opacity = hovered ? 0.38 : 0.20;
  }

  function startFloorPeelDive(camera, controls, onComplete) {
    if (diving) return;
    diving = true;
    const t0 = performance.now();
    const durationMs = 950;
    const startPos = camera.position.clone();
    const startTgt = controls.target.clone();
    const endPos = new THREE.Vector3(24.5, 19.5, 4.5);
    const endTgt = c501Box.position.clone();

    const step = (now) => {
      diveProgress = Math.min(1, (now - t0) / durationMs);
      // Cubic-bezier easeInOut
      const t = diveProgress < 0.5
        ? 4 * diveProgress * diveProgress * diveProgress
        : 1 - Math.pow(-2 * diveProgress + 2, 3) / 2;

      camera.position.lerpVectors(startPos, endPos, t);
      controls.target.lerpVectors(startTgt, endTgt, t);
      // Floor-peel suave de pisos superiores
      for (const fg of towerUpperGroups) {
        fg.position.y = t * 2.2;
        fg.traverse((ch) => {
          if (ch.isMesh && ch.material) {
            ch.material.transparent = true;
            ch.material.opacity = Math.max(0.18, 1.0 - t * 0.82);
          }
        });
      }
      controls.update();
      if (diveProgress < 1) {
        requestAnimationFrame(step);
      } else {
        diving = false;
        if (onComplete) onComplete();
      }
    };
    requestAnimationFrame(step);
  }

  function resetFloorPeel() {
    for (const fg of towerUpperGroups) {
      fg.position.y = 0;
      fg.traverse((ch) => {
        if (ch.isMesh && ch.material && ch.material !== glassMat) {
          ch.material.transparent = false;
          ch.material.opacity = 1.0;
        }
      });
    }
  }

  function setNightFactor(f) {
    const nf = THREE.MathUtils.clamp(f, 0, 1);
    glassMat.emissiveIntensity = nf * 0.85;
    waterMat.emissiveIntensity = nf * 0.45;
    poolLight.intensity = nf * 0.9;
    for (const pl of parkLights) pl.intensity = nf * 1.4;
  }

  return {
    group,
    c501Hitbox: c501Box,
    setHovered,
    setNightFactor,
    startFloorPeelDive,
    resetFloorPeel,
    dispose() { scene.remove(group); },
  };
}
