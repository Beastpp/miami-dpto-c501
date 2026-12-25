import * as THREE from 'three';

/**
 * Maqueta General 3D del Proyecto MIAMI (DECAL Properties S.A.C.)
 * - 4 Torres (A Kendall, B Brickell, C Keybiscayne, D Wynwood) con balcones, celosías y jardines en azotea
 * - Parque Central Privado (+400 m², fuente circular, bancas de madera, adoquines, CERO juegos infantiles)
 * - Piscina Techada + Zona de Parrillas al Este de Torre A
 * - Hero Intro orbital + Selección con halo y cono de vista + Seamless Dive & Floor-Peel
 */
export function createMaquetaGeneral(scene, specs, onSelectUnit) {
  const group = new THREE.Group();
  group.name = 'MaquetaGeneralMiami';

  const texLoader = new THREE.TextureLoader();
  const woodTex = texLoader.load('assets/textures-4k/melamina_madera_18mm_albedo.webp');
  woodTex.wrapS = THREE.RepeatWrapping;
  woodTex.wrapT = THREE.RepeatWrapping;
  woodTex.repeat.set(4, 1);
  woodTex.colorSpace = THREE.SRGBColorSpace;

  const grassTex = texLoader.load('assets/textures-4k/cesped_natural_c501_albedo.webp');
  grassTex.wrapS = THREE.RepeatWrapping;
  grassTex.wrapT = THREE.RepeatWrapping;
  grassTex.repeat.set(6, 3);
  grassTex.colorSpace = THREE.SRGBColorSpace;

  const brickMat = new THREE.MeshStandardMaterial({ map: woodTex, color: 0xb56d49, roughness: 0.72, metalness: 0.04 });
  const slabMat = new THREE.MeshStandardMaterial({ color: 0x262a30, roughness: 0.48, metalness: 0.30 });
  const louverMat = new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.40, metalness: 0.45 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xaad4eb, roughness: 0.06, metalness: 0.05, transmission: 0.58, transparent: true, opacity: 0.72, ior: 1.52,
    emissive: new THREE.Color(0xffcf86), emissiveIntensity: 0.0,
  });
  const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, color: 0xffffff, roughness: 0.90, metalness: 0.0 });
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x2c5c24, roughness: 0.88, metalness: 0.0 });
  const paverMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.82, metalness: 0.0 });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xd6d2c9, roughness: 0.88, metalness: 0.0 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xb8b2a6, roughness: 0.78, metalness: 0.02 });
  const benchWoodMat = new THREE.MeshStandardMaterial({ color: 0x9a643b, roughness: 0.58, metalness: 0.02 });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x2fa8c4, roughness: 0.08, transmission: 0.5, ior: 1.33,
    emissive: new THREE.Color(0x168aad), emissiveIntensity: 0.0,
  });

  // Terreno 55.5 x 25.0 m
  const lot = new THREE.Mesh(new THREE.BoxGeometry(55.5, 0.4, 25.0), baseMat);
  lot.position.set(0, -0.2, 0);
  lot.receiveShadow = true;
  group.add(lot);

  // Parque Central Privado (+400 m², adoquines, fuente circular, bancas; SIN juegos infantiles)
  const park = new THREE.Mesh(new THREE.BoxGeometry(30.0, 0.04, 10.6), grassMat);
  park.position.set(2.0, 0.02, 0.8);
  park.receiveShadow = true;
  group.add(park);

  const pathWalk = new THREE.Mesh(new THREE.BoxGeometry(24.0, 0.05, 2.2), paverMat);
  pathWalk.position.set(1.5, 0.025, 0.8);
  pathWalk.receiveShadow = true;
  group.add(pathWalk);

  // Fuente circular de piedra en centro del Parque Privado
  const fountainRim = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.38, 28), stoneMat);
  fountainRim.position.set(1.5, 0.19, 0.8);
  fountainRim.castShadow = true;
  group.add(fountainRim);
  const fountainWater = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.32, 24), waterMat);
  fountainWater.position.set(1.5, 0.22, 0.8);
  group.add(fountainWater);

  // Bancas de madera en sendero del parque
  for (const [bx, bz] of [[-4.5, 2.2], [7.5, -0.6]]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.55), benchWoodMat);
    seat.position.set(bx, 0.44, bz);
    seat.castShadow = true;
    group.add(seat);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.48), slabMat);
    legL.position.set(bx - 0.72, 0.22, bz);
    const legR = legL.clone();
    legR.position.x = bx + 0.72;
    group.add(legL, legR);
  }

  // Palmeras realistas con penacho de frondas curvas
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b5340, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e6b2a, roughness: 0.82 });
  for (const [px, pz] of [[-7.5, 2.6], [-1.5, -1.8], [5.8, 2.8], [11.5, -1.2]]) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.21, 4.4, 10), trunkMat);
    trunk.position.set(px, 2.2, pz);
    trunk.castShadow = true;
    group.add(trunk);
    for (let f = 0; f < 7; f++) {
      const ang = (f * Math.PI * 2) / 7;
      const frond = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.06, 0.34), leafMat);
      frond.position.set(px + Math.cos(ang) * 0.75, 4.35, pz + Math.sin(ang) * 0.75);
      frond.rotation.y = -ang;
      frond.rotation.z = -0.28;
      frond.castShadow = true;
      group.add(frond);
    }
  }

  // Helper de Torre de 5 pisos con balcones volados, celosías y jardinera verde superior
  const FLOOR_H = 2.65;
  const towerUpperGroups = [];
  function buildTower(name, cx, cz, w, d) {
    const tg = new THREE.Group();
    tg.name = name;
    for (let fl = 0; fl < 5; fl++) {
      const flGroup = new THREE.Group();
      flGroup.userData.floor = fl + 1;
      const yBase = fl * FLOOR_H;

      const body = new THREE.Mesh(new THREE.BoxGeometry(w, FLOOR_H - 0.24, d), brickMat.clone());
      body.position.set(cx, yBase + (FLOOR_H - 0.24) / 2, cz);
      body.castShadow = true;
      body.receiveShadow = true;
      flGroup.add(body);

      // Losa volada + baranda cristal en balcones
      const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.32, 0.24, d + 0.32), slabMat);
      band.position.set(cx, yBase + FLOOR_H - 0.12, cz);
      band.castShadow = true;
      flGroup.add(band);

      const win = new THREE.Mesh(new THREE.BoxGeometry(w - 0.35, FLOOR_H - 0.65, d + 0.06), glassMat);
      win.position.set(cx, yBase + FLOOR_H * 0.48, cz);
      flGroup.add(win);

      // Celosias verticales oscuras en fachada
      const numLouvers = w > d ? 5 : 4;
      for (let lv = 0; lv < numLouvers; lv++) {
        const lx = w > d ? cx - w * 0.38 + lv * (w * 0.19) : cx + (w * 0.5 + 0.04) * (lv % 2 === 0 ? 1 : -1);
        const lz = w > d ? cz + (d * 0.5 + 0.04) * (lv % 2 === 0 ? 1 : -1) : cz - d * 0.35 + lv * (d * 0.23);
        const louver = new THREE.Mesh(new THREE.BoxGeometry(0.16, FLOOR_H - 0.24, 0.16), louverMat);
        louver.position.set(lx, yBase + (FLOOR_H - 0.24) / 2, lz);
        flGroup.add(louver);
      }

      if (fl === 4) {
        const roofHedge = new THREE.Mesh(new THREE.BoxGeometry(w - 0.5, 0.55, d - 0.5), hedgeMat);
        roofHedge.position.set(cx, yBase + FLOOR_H + 0.27, cz);
        flGroup.add(roofHedge);
      }

      tg.add(flGroup);
      if (fl >= 3) towerUpperGroups.push(flGroup);
    }
    group.add(tg);
    return tg;
  }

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
      const t = diveProgress < 0.5
        ? 4 * diveProgress * diveProgress * diveProgress
        : 1 - Math.pow(-2 * diveProgress + 2, 3) / 2;

      camera.position.lerpVectors(startPos, endPos, t);
      controls.target.lerpVectors(startTgt, endTgt, t);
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
