/**
 * Dpto. C-501 Dúplex — Modelo 3D Arquitectónico CAD-Exacto (Proyecto MIAMI)
 * Escala: 1 unidad Three.js = 1 metro real.
 * Ejes locales antes de centrar:
 *   X: Oeste (0.00) -> Este (5.17 eje principal; 6.01 con Alacena NE)
 *   Z: Norte (0.00) -> Sur (13.43)
 *   Y: Altura (0.00 piso N1; 2.65 piso N2 Azotea apilado)
 */

const CX = 2.585; // Centro del eje principal 5.17 m (0.00..5.17)
const CZ = 6.715; // Centro longitudinal 13.43 m (0.00..13.43)
const FLOOR_H = 2.65; // Piso a piso entre Nivel 1 y Nivel 2
const WALL_H = 2.49;  // Altura de corte exacto (FLOOR_H 2.65 - losa N2 0.16) sin luz perimetral al apilar

function makeCanvasTex(width, height, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  drawFn(ctx, width, height);
  return { canvas: c, repeatX, repeatY };
}

function buildTextures(THREE) {
  const toTex = (spec, srgb = true) => {
    const tex = new THREE.CanvasTexture(spec.canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(spec.repeatX, spec.repeatY);
    if (srgb && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  // SPC Madera Roble Cálido
  const woodSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#c9a87c";
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const offset = (r % 2) * 84;
      const tone = 188 + ((r * 17) % 24);
      ctx.fillStyle = `rgb(${tone}, ${Math.round(tone * 0.82)}, ${Math.round(tone * 0.61)})`;
      ctx.fillRect(0, y + 1, w, rh - 2);
      ctx.strokeStyle = "rgba(110,75,42,0.22)";
      ctx.lineWidth = 1;
      for (let g = 0; g < 6; g++) {
        ctx.beginPath();
        ctx.moveTo(0, y + 4 + g * 4.5);
        ctx.bezierCurveTo(w * 0.3, y + 3 + g * 4.5, w * 0.7, y + 6 + g * 4.5, w, y + 4 + g * 4.5);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(85,58,32,0.35)";
      ctx.fillRect((offset + 128) % w, y, 2, rh);
      ctx.fillRect(0, y, w, 1.4);
    }
  }, 4, 8);

  // Porcelanato Gris 60x60
  const greyTileSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#b9c0c7";
    ctx.fillRect(0, 0, w, h);
    const n = 2;
    const s = w / n;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const d = ((x + y) % 2) * 5;
        ctx.fillStyle = `rgb(${184 + d}, ${191 + d}, ${198 + d})`;
        ctx.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
      }
    }
    ctx.strokeStyle = "rgba(95,104,114,0.45)";
    ctx.lineWidth = 2;
    for (let i = 0; i <= n; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s, 0);
      ctx.lineTo(i * s, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * s);
      ctx.lineTo(w, i * s);
      ctx.stroke();
    }
  }, 5, 5);

  // Cerámico Marfil / Cocina & Lavandería
  const ivoryTileSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#e6e1d7";
    ctx.fillRect(0, 0, w, h);
    const n = 2;
    const s = w / n;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const d = ((x + y) % 2) * 4;
        ctx.fillStyle = `rgb(${232 + d}, ${227 + d}, ${217 + d})`;
        ctx.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
      }
    }
    ctx.strokeStyle = "rgba(165,158,145,0.42)";
    ctx.lineWidth = 2;
    for (let i = 0; i <= n; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s, 0);
      ctx.lineTo(i * s, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * s);
      ctx.lineTo(w, i * s);
      ctx.stroke();
    }
  }, 3, 3);

  // Césped Natural Área Verde
  const grassSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#487633";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      const gx = (i * 73) % w;
      const gy = (i * 137) % h;
      const v = (i % 5);
      ctx.fillStyle = v === 0 ? "#5a8e41" : v === 1 ? "#3b6528" : v === 2 ? "#659b49" : "#4d7f36";
      ctx.fillRect(gx, gy, 3, 4);
    }
  }, 4, 4);

  return {
    woodMap: toTex(woodSpec),
    greyTileMap: toTex(greyTileSpec),
    ivoryTileMap: toTex(ivoryTileSpec),
    grassMap: toTex(grassSpec),
  };
}

function makeMaterials(THREE, texs) {
  return {
    wallBody: new THREE.MeshStandardMaterial({ color: 0xf1eee9, roughness: 0.85, metalness: 0.02 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0x5c5a56, roughness: 0.75, metalness: 0.05 }),
    slabEdge: new THREE.MeshStandardMaterial({ color: 0xd9d4cc, roughness: 0.88, metalness: 0.02 }),
    woodFloor: new THREE.MeshStandardMaterial({ map: texs.woodMap, roughness: 0.62, metalness: 0.04 }),
    greyTile: new THREE.MeshStandardMaterial({ map: texs.greyTileMap, roughness: 0.52, metalness: 0.05 }),
    ivoryTile: new THREE.MeshStandardMaterial({ map: texs.ivoryTileMap, roughness: 0.48, metalness: 0.04 }),
    grass: new THREE.MeshStandardMaterial({ map: texs.grassMap, roughness: 0.94, metalness: 0.0 }),
    oakWood: new THREE.MeshStandardMaterial({ color: 0xb78452, roughness: 0.56, metalness: 0.04 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x5c422c, roughness: 0.62, metalness: 0.05 }),
    closetWhite: new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.55, metalness: 0.03 }),
    quartz: new THREE.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.25, metalness: 0.08 }),
    darkFrame: new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.42, metalness: 0.55 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xc2c7ce, roughness: 0.28, metalness: 0.82 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xaad4eb,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.1,
      side: THREE.DoubleSide,
    }),
    fabricLight: new THREE.MeshStandardMaterial({ color: 0xd8d4cd, roughness: 0.88, metalness: 0.0 }),
    fabricWarm: new THREE.MeshStandardMaterial({ color: 0x9b8e7e, roughness: 0.86, metalness: 0.0 }),
    bedSheet: new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.82, metalness: 0.0 }),
    rug: new THREE.MeshStandardMaterial({ color: 0xc8c2b7, roughness: 0.95, metalness: 0.0 }),
    plantLeaf: new THREE.MeshStandardMaterial({ color: 0x3b6e2f, roughness: 0.78, metalness: 0.0 }),
    roofGlass: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.42,
      roughness: 0.5,
      metalness: 0.05,
    }),
  };
}

function makeRoomLabelSprite(THREE, title, dim) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 148;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(15, 23, 36, 0.88)";
  ctx.beginPath();
  ctx.roundRect(14, 14, 484, 120, 26);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#e6b85c";
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 40px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, 256, 56);

  if (dim) {
    ctx.fillStyle = "#ffd87a";
    ctx.font = "600 32px system-ui, -apple-system, sans-serif";
    ctx.fillText(dim, 256, 102);
  }

  const tex = new THREE.CanvasTexture(c);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(1.55, 0.45, 1);
  sp.renderOrder = 20;
  return sp;
}

export function createC501DuplexModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "C501_Duplex_Root";

  const level1Group = new THREE.Group();
  level1Group.name = "Nivel_1";
  const level2Group = new THREE.Group();
  level2Group.name = "Nivel_2_Azotea";
  level2Group.position.y = FLOOR_H;

  const roofGroup = new THREE.Group();
  roofGroup.name = "Techo_N2";
  roofGroup.visible = false;
  level2Group.add(roofGroup);

  const labelsGroupN1 = new THREE.Group();
  labelsGroupN1.name = "Cotas_N1";
  const labelsGroupN2 = new THREE.Group();
  labelsGroupN2.name = "Cotas_N2";
  level1Group.add(labelsGroupN1);
  level2Group.add(labelsGroupN2);

  const guideLinesGroup = new THREE.Group();
  guideLinesGroup.name = "Guias_Apilado";
  guideLinesGroup.visible = false;

  // Helpers que convierten coordenadas CAD (x: 0..6.01, z: 0..13.43) a espacio centrado
  const px = (x) => x - CX;
  const pz = (z) => z - CZ;

  function addBox(parent, x0, x1, y0, y1, z0, z1, mat) {
    const w = Math.max(0.005, x1 - x0);
    const h = Math.max(0.005, y1 - y0);
    const d = Math.max(0.005, z1 - z0);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh);
    return mesh;
  }

  // Muro con tapa oscura gris arriba estilo maqueta arquitectónica 3D
  function addWall(parent, x0, x1, z0, z1, height = WALL_H, yBase = 0) {
    const capH = 0.035;
    if (height > capH) {
      addBox(parent, x0, x1, yBase, yBase + height - capH, z0, z1, mats.wallBody);
      addBox(parent, x0, x1, yBase + height - capH, yBase + height, z0, z1, mats.wallCap);
    } else {
      addBox(parent, x0, x1, yBase, yBase + height, z0, z1, mats.wallCap);
    }
  }

  // Ventana con alfeizar, dintel, marco oscuro y cristal translúcido
  function addWindowSegment(parent, x0, x1, z0, z1, sillH, topH = WALL_H, mullions = 2) {
    if (sillH > 0.02) {
      addWall(parent, x0, x1, z0, z1, sillH, 0);
    }
    const winH = topH - sillH;
    const isNS = (x1 - x0) < (z1 - z0); // muro norte-sur (vertical en plano)
    const cx = (x0 + x1) * 0.5;
    const cz = (z0 + z1) * 0.5;
    // Vidrio central
    if (isNS) {
      addBox(parent, cx - 0.012, cx + 0.012, sillH, topH - 0.02, z0 + 0.02, z1 - 0.02, mats.glass);
      // Marco exterior superior/inferior/verticales
      addBox(parent, cx - 0.025, cx + 0.025, sillH, sillH + 0.03, z0, z1, mats.darkFrame);
      addBox(parent, cx - 0.025, cx + 0.025, topH - 0.04, topH, z0, z1, mats.darkFrame);
      for (let i = 0; i <= mullions; i++) {
        const mz = z0 + ((z1 - z0) * i) / mullions;
        addBox(parent, cx - 0.025, cx + 0.025, sillH, topH, mz - 0.018, mz + 0.018, mats.darkFrame);
      }
    } else {
      addBox(parent, x0 + 0.02, x1 - 0.02, sillH, topH - 0.02, cz - 0.012, cz + 0.012, mats.glass);
      addBox(parent, x0, x1, sillH, sillH + 0.03, cz - 0.025, cz + 0.025, mats.darkFrame);
      addBox(parent, x0, x1, topH - 0.04, topH, cz - 0.025, cz + 0.025, mats.darkFrame);
      for (let i = 0; i <= mullions; i++) {
        const mx = x0 + ((x1 - x0) * i) / mullions;
        addBox(parent, mx - 0.018, mx + 0.018, sillH, topH, cz - 0.025, cz + 0.025, mats.darkFrame);
      }
    }
  }

  // Puerta batiente con pivote en bisagra y ángulo de apertura CAD exacto
  // dirAng: ángulo de puerta CERRADA en plano XZ (0 = +X, PI/2 = +Z, PI = -X, -PI/2 = -Z)
  // swingRad: rotación alrededor de Y desde posición cerrada (+ antihorario, - horario)
  function addDoor(parent, hx, hz, width, dirRad, swingRad, height = 2.08) {
    const pivot = new THREE.Group();
    pivot.position.set(px(hx), 0, pz(hz));
    pivot.rotation.y = dirRad + swingRad;

    const leaf = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.042), mats.oakWood);
    leaf.position.set(width * 0.5, height * 0.5, 0);
    pivot.add(leaf);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.075), mats.steel);
    handle.position.set(width - 0.09, 0.98, 0);
    pivot.add(handle);

    parent.add(pivot);
  }

  // =========================================================================
  // NIVEL 1 — ESTRUCTURA Y AMBIENTES SEGÚN C-501 PLANO 2D ACOTADO CAD
  // =========================================================================

  // Losa base N1 (cuerpo principal 5.17 x 13.43 + saliente Alacena NE)
  addBox(level1Group, 0.00, 5.17, -0.14, 0.00, 0.00, 13.43, mats.slabEdge);
  addBox(level1Group, 5.17, 6.01, -0.14, 0.00, 0.70, 2.35, mats.slabEdge);

  // Acabados de piso Nivel 1 (y = 0.00..0.015)
  addBox(level1Group, 0.15, 3.37, 0.00, 0.015, 0.17, 2.35, mats.ivoryTile);   // Cocina
  addBox(level1Group, 3.52, 5.86, 0.00, 0.015, 0.85, 2.23, mats.ivoryTile);   // Alacena
  addBox(level1Group, 0.15, 5.05, 0.00, 0.012, 2.35, 7.46, mats.woodFloor);   // Sala-Comedor + Pasillo + Estudio
  addBox(level1Group, 2.17, 4.46, 0.00, 0.016, 7.46, 8.79, mats.greyTile);    // Baño 2
  addBox(level1Group, 2.17, 5.05, 0.00, 0.016, 8.91, 10.21, mats.greyTile);   // Baño 1
  addBox(level1Group, 0.15, 2.17, 0.00, 0.012, 7.46, 13.28, mats.woodFloor);  // Hall + Dorm 1 W
  addBox(level1Group, 2.17, 5.05, 0.00, 0.012, 10.21, 13.28, mats.woodFloor); // Dorm 1 E

  // Muros perimetrales Nivel 1
  // Oeste (x: 0.00..0.15) con vano de INGRESO z: 3.10..4.05
  addWall(level1Group, 0.00, 0.15, 0.00, 3.10);
  addWall(level1Group, 0.00, 0.15, 4.05, 13.43);
  // Puerta de ingreso principal: bisagra oeste-norte (0.15, 3.10), cerrada hacia +Z (-PI/2), abre hacia SE (+55 deg = +0.96 rad)
  addDoor(level1Group, 0.15, 3.10, 0.94, -Math.PI / 2, 0.98);

  // Norte Cocina & Alacena
  addWall(level1Group, 0.00, 3.52, 0.00, 0.17);
  addWall(level1Group, 3.37, 3.52, 0.17, 0.85);
  addWall(level1Group, 3.37, 6.01, 0.70, 0.85);
  addWall(level1Group, 5.86, 6.01, 0.85, 2.35);
  // Sur Alacena: sólido 3.37..5.17 + ventana 5.17..5.86
  addWall(level1Group, 3.37, 5.17, 2.23, 2.35);
  addWindowSegment(level1Group, 5.17, 5.86, 2.23, 2.35, 1.10, WALL_H, 1);

  // Muro Este principal (x: 5.05..5.17, z: 2.35..13.43) con mampara y ventanas CAD exactas
  addWindowSegment(level1Group, 5.05, 5.17, 2.35, 2.95, WALL_H, WALL_H, 1); // pilastra norte Sala -> solid
  addWindowSegment(level1Group, 5.05, 5.17, 2.95, 5.35, 0.05, WALL_H, 3);    // Mampara Sala-Comedor
  addWall(level1Group, 5.05, 5.17, 5.35, 6.20);
  addWindowSegment(level1Group, 5.05, 5.17, 6.20, 7.34, 0.95, WALL_H, 2);    // Ventana Estudio
  addWall(level1Group, 5.05, 5.17, 7.34, 8.91);
  addWindowSegment(level1Group, 5.05, 5.17, 8.91, 9.60, 1.55, WALL_H, 1);    // Ventana alta Baño 1
  addWall(level1Group, 5.05, 5.17, 9.60, 10.33);
  addWindowSegment(level1Group, 5.05, 5.17, 10.33, 12.10, 0.80, WALL_H, 2);  // Ventana Dorm Principal
  addWall(level1Group, 5.05, 5.17, 12.10, 13.43);

  // Muro Sur exterior (z: 13.28..13.43)
  addWall(level1Group, 0.00, 5.17, 13.28, 13.43);

  // Tabiques interiores & Puertas N1 según CAD
  // Alacena oeste: 3.37..3.52, z: 0.85..1.40 + puerta z: 1.40..2.23 bisagra sur (3.52, 2.23), cerrada hacia -Z (PI/2), abre hacia NE (-0.98)
  addWall(level1Group, 3.37, 3.52, 0.85, 1.40);
  addDoor(level1Group, 3.52, 2.23, 0.82, Math.PI / 2, -0.98);

  // Estudio (2.88 x 1.87)
  addWall(level1Group, 2.05, 5.05, 5.35, 5.47);
  addWall(level1Group, 2.05, 2.17, 5.47, 6.45);
  // Puerta Estudio: bisagra sur (2.17, 7.34), cerrada hacia -Z (PI/2), abre hacia NE (-0.98)
  addDoor(level1Group, 2.17, 7.34, 0.88, Math.PI / 2, -0.98);

  // Baño 2 (2.29 x 1.33) + Ducto Este (4.46..5.05)
  addWall(level1Group, 2.05, 5.05, 7.34, 7.46);
  addWall(level1Group, 2.05, 2.17, 8.22, 8.79);
  addWall(level1Group, 4.46, 4.58, 7.46, 8.79);
  addBox(level1Group, 4.58, 5.05, 0.00, WALL_H, 7.46, 8.79, mats.wallBody); // Ducto sanitario
  addBox(level1Group, 4.58, 5.05, WALL_H - 0.035, WALL_H, 7.46, 8.79, mats.wallCap);
  // Puerta Baño 2: bisagra norte (2.17, 7.46), cerrada hacia +Z (-PI/2), abre hacia SE (+0.98)
  addDoor(level1Group, 2.17, 7.46, 0.75, -Math.PI / 2, 0.98);

  // Baño 1 (2.88 x 1.30)
  addWall(level1Group, 2.05, 5.05, 8.79, 8.91);
  addWall(level1Group, 2.05, 2.17, 8.91, 9.45);
  addWall(level1Group, 2.05, 5.05, 10.21, 10.33);
  // Puerta Baño 1: bisagra sur (2.17, 10.21), cerrada hacia -Z (PI/2), abre hacia NE (-0.98)
  addDoor(level1Group, 2.17, 10.21, 0.75, Math.PI / 2, -0.98);

  // Dormitorio Principal acceso norte
  addWall(level1Group, 0.15, 1.10, 8.85, 8.97);
  // Puerta Dorm 1: bisagra oeste (1.10, 8.97), cerrada hacia +X (0), abre hacia SE (-0.98)
  addDoor(level1Group, 1.10, 8.97, 0.94, 0, -0.98);

  // Escalera lineal N1 -> N2 (x: 0.15..1.05, z: 5.35..8.85, 15 pasos subiendo hacia el Sur)
  const numSteps = 15;
  const zStart = 5.35;
  const tread = (8.85 - 5.35) / numSteps;
  const riser = FLOOR_H / numSteps;
  for (let i = 0; i < numSteps; i++) {
    const yTop = (i + 1) * riser;
    const z0 = zStart + i * tread;
    addBox(level1Group, 0.15, 1.05, Math.max(0, yTop - 0.16), yTop, z0, z0 + tread + 0.01, mats.oakWood);
  }
  // Baranda vidrio + pasamano inclinada al borde este de escalera (x = 1.05)
  const railGeo = new THREE.BoxGeometry(0.035, 0.045, 3.60);
  const rail = new THREE.Mesh(railGeo, mats.darkFrame);
  rail.position.set(px(1.05), 0.72 + FLOOR_H * 0.45, pz(7.10));
  rail.rotation.x = -Math.atan2(FLOOR_H, 3.50);
  level1Group.add(rail);

  // Mobiliario Nivel 1
  // Cocina: muebles en U + encimera de cuarzo + cocina 4 hornillas + lavadero + refrigeradora + isla con 2 banquetas
  addBox(level1Group, 0.16, 0.78, 0.015, 0.88, 0.18, 2.18, mats.oakWood);
  addBox(level1Group, 0.16, 0.80, 0.88, 0.92, 0.18, 2.18, mats.quartz);
  addBox(level1Group, 0.78, 2.38, 0.015, 0.88, 0.18, 0.78, mats.oakWood);
  addBox(level1Group, 0.78, 2.40, 0.88, 0.92, 0.18, 0.80, mats.quartz);
  // Encimera / barra desayuno sur de cocina
  addBox(level1Group, 0.78, 2.42, 0.015, 0.88, 1.78, 2.25, mats.oakWood);
  addBox(level1Group, 0.78, 2.44, 0.88, 0.93, 1.76, 2.32, mats.quartz);
  // Estufa negra 4 quemadores y lavadero
  addBox(level1Group, 1.25, 1.95, 0.92, 0.95, 0.24, 0.74, mats.darkFrame);
  addBox(level1Group, 0.25, 0.68, 0.92, 0.94, 0.92, 1.48, mats.steel);
  // Refrigeradora
  addBox(level1Group, 2.48, 3.24, 0.015, 1.78, 0.20, 0.82, mats.steel);
  // 2 Banquetas barra
  addBox(level1Group, 1.18, 1.50, 0.015, 0.65, 2.36, 2.66, mats.darkWood);
  addBox(level1Group, 1.78, 2.10, 0.015, 0.65, 2.36, 2.66, mats.darkWood);

  // Alacena estantería en U
  addBox(level1Group, 3.55, 5.82, 0.015, 2.00, 0.88, 1.28, mats.oakWood);
  addBox(level1Group, 5.42, 5.82, 0.015, 2.00, 1.28, 2.20, mats.oakWood);

  // Sala-Comedor: mesa redonda + 4 sillas, mueble TV bajo, sofá 3 cuerpos + mesa centro + alfombra
  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.05, 24), mats.oakWood);
  tbl.position.set(px(2.05), 0.76, pz(3.55));
  level1Group.add(tbl);
  const tblLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.74, 14), mats.darkWood);
  tblLeg.position.set(px(2.05), 0.37, pz(3.55));
  level1Group.add(tblLeg);
  for (let c = 0; c < 4; c++) {
    const a = (Math.PI / 4) + (c * Math.PI) / 2;
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.50, 0.40), mats.fabricWarm);
    ch.position.set(px(2.05 + Math.cos(a) * 0.76), 0.42, pz(3.55 + Math.sin(a) * 0.76));
    ch.rotation.y = -a;
    level1Group.add(ch);
  }
  addBox(level1Group, 3.40, 4.78, 0.015, 0.50, 2.38, 2.74, mats.darkWood); // Mueble TV
  addBox(level1Group, 2.95, 4.92, 0.015, 0.03, 3.15, 5.20, mats.rug);      // Alfombra Sala
  // Sofá 3 cuerpos + respaldo
  addBox(level1Group, 3.05, 4.82, 0.03, 0.42, 4.35, 5.18, mats.fabricLight);
  addBox(level1Group, 3.05, 4.82, 0.42, 0.78, 5.02, 5.20, mats.fabricLight);
  addBox(level1Group, 3.55, 4.35, 0.03, 0.38, 3.35, 3.92, mats.oakWood);   // Mesa de centro

  // Estudio: escritorio corrido norte + silla + sofá auxiliar
  addBox(level1Group, 2.22, 4.98, 0.72, 0.77, 5.52, 6.12, mats.oakWood);
  addBox(level1Group, 3.45, 3.95, 0.015, 0.65, 6.18, 6.62, mats.darkFrame);
  addBox(level1Group, 2.65, 4.35, 0.015, 0.48, 6.90, 7.30, mats.fabricLight);

  // Baño 2: vanitorio + inodoro + mampara + ducha
  addBox(level1Group, 2.20, 2.95, 0.016, 0.80, 8.28, 8.76, mats.quartz);
  addBox(level1Group, 3.08, 3.50, 0.016, 0.44, 8.15, 8.74, mats.quartz);
  addBox(level1Group, 3.65, 3.68, 0.016, 2.00, 7.48, 8.76, mats.glass);

  // Baño 1: vanitorio + inodoro + ducha 1.00 m con mampara
  addBox(level1Group, 2.20, 3.02, 0.016, 0.80, 8.93, 9.42, mats.quartz);
  addBox(level1Group, 3.18, 3.60, 0.016, 0.44, 8.93, 9.52, mats.quartz);
  addBox(level1Group, 4.02, 4.05, 0.016, 2.00, 8.93, 10.19, mats.glass);

  // Dormitorio Principal: clóset oeste (.60), clóset este (.60), cama Queen + veladores + alfombra
  addBox(level1Group, 0.16, 0.75, 0.015, 2.20, 8.99, 13.26, mats.closetWhite);
  addBox(level1Group, 4.45, 5.04, 0.015, 2.20, 11.15, 13.26, mats.closetWhite);
  addBox(level1Group, 1.45, 3.75, 0.015, 0.03, 10.80, 13.10, mats.rug);
  addBox(level1Group, 1.75, 3.45, 0.03, 0.48, 11.10, 13.20, mats.bedSheet);
  addBox(level1Group, 1.72, 3.48, 0.48, 1.15, 13.10, 13.25, mats.fabricWarm); // Cabecera
  addBox(level1Group, 1.78, 3.42, 0.48, 0.56, 11.12, 12.10, mats.fabricWarm); // Piecera/edredón
  addBox(level1Group, 1.15, 1.65, 0.03, 0.48, 12.75, 13.22, mats.darkWood);    // Velador Izq
  addBox(level1Group, 3.55, 4.05, 0.03, 0.48, 12.75, 13.22, mats.darkWood);    // Velador Der

  // Etiquetas de cotas Nivel 1
  const n1Labels = [
    ["COCINA FDV", "3.22 × 2.18 m", 1.75, 1.65, 1.18],
    ["ALACENA", "2.34 × 1.38 m", 4.70, 1.65, 1.52],
    ["SALA - COMEDOR", "4.90 × 3.00 m", 2.90, 1.75, 3.85],
    ["ESTUDIO", "2.88 × 1.87 m", 3.60, 1.65, 6.40],
    ["BAÑO 2", "2.29 × 1.33 m", 3.25, 1.55, 8.12],
    ["BAÑO 1", "2.88 × 1.30 m", 3.55, 1.55, 9.56],
    ["DORM. PRINCIPAL", "3.70 × 4.31 m", 2.60, 1.75, 11.75],
  ];
  for (const [t, d, lx, ly, lz] of n1Labels) {
    const sp = makeRoomLabelSprite(THREE, t, d);
    sp.position.set(px(lx), ly, pz(lz));
    labelsGroupN1.add(sp);
  }

  // =========================================================================
  // NIVEL 2 (AZOTEA) — CON HUECO REAL DE ESCALERA Y BARANDA TEMPLADA CAD
  // =========================================================================

  // Losa estructural N2 (0.16 m de espesor bajo y=0 del N2) dejando ABIERTO el hueco de escalera x:0.15..1.05, z:5.35..8.85
  addBox(level2Group, 0.00, 5.17, -0.16, 0.00, 0.00, 5.35, mats.slabEdge);     // Zona Norte + Terraza
  addBox(level2Group, 3.80, 6.01, -0.16, 0.00, 1.06, 2.35, mats.slabEdge);     // Ala NE Área Verde
  addBox(level2Group, 0.00, 0.15, -0.16, 0.00, 5.35, 8.85, mats.slabEdge);     // Borde oeste junto a hueco escalera
  addBox(level2Group, 1.05, 5.17, -0.16, 0.00, 5.35, 8.85, mats.slabEdge);     // Sala Estar junto a escalera
  addBox(level2Group, 0.00, 5.17, -0.16, 0.00, 8.85, 13.43, mats.slabEdge);    // Zona Baño Vis + Lavandería + Área Verde Sur

  // Acabados de piso Nivel 2 (y = 0.00..0.015 locales de level2Group)
  addBox(level2Group, 0.15, 3.80, 0.00, 0.02, 0.15, 3.00, mats.grass);         // Área Verde Norte principal
  addBox(level2Group, 3.80, 5.86, 0.00, 0.02, 1.18, 2.23, mats.grass);         // Área Verde NE
  addBox(level2Group, 0.15, 4.44, 0.00, 0.015, 3.00, 5.35, mats.greyTile);     // Terraza (4.29 x 2.35)
  addBox(level2Group, 4.56, 5.05, 0.00, 0.02, 2.35, 5.35, mats.grass);         // Jardinera Este Terraza (0.50 x 3.00)
  addBox(level2Group, 4.44, 4.56, 0.00, 0.14, 2.35, 5.35, mats.wallBody);      // Sardinel jardinera
  addBox(level2Group, 1.05, 5.05, 0.00, 0.015, 5.35, 8.88, mats.greyTile);     // Sala de Estar (4.00 x 3.43)
  addBox(level2Group, 0.15, 2.05, 0.00, 0.015, 8.85, 10.21, mats.greyTile);    // Llegada escalera N2 (1.90 x 1.36)
  addBox(level2Group, 2.17, 5.05, 0.00, 0.016, 8.91, 10.21, mats.greyTile);    // Baño Vis N2
  addBox(level2Group, 0.15, 2.76, 0.00, 0.015, 10.33, 13.28, mats.ivoryTile);  // Lavandería sin techar
  addBox(level2Group, 2.88, 5.05, 0.00, 0.02, 10.33, 13.28, mats.grass);       // Área Verde Sur sin techar
  addBox(level2Group, 2.76, 2.88, 0.00, 0.16, 10.33, 13.28, mats.wallBody);    // Sardinel Lavandería / Área Verde Sur

  // Muros y Parapetos Nivel 2 exactos
  // Perímetro Área Verde Norte + Ala NE (MURO H=2.50 CAD -> cutaway 2.49 m)
  addWall(level2Group, 0.00, 3.95, 0.00, 0.15, WALL_H);
  addWall(level2Group, 3.80, 3.95, 0.15, 1.21, WALL_H);
  addWall(level2Group, 3.80, 6.01, 1.06, 1.21, WALL_H);
  addWall(level2Group, 5.86, 6.01, 1.21, 2.35, WALL_H);
  addWall(level2Group, 5.05, 6.01, 2.23, 2.35, WALL_H);
  // Muro Oeste continuo N2
  addWall(level2Group, 0.00, 0.15, 0.15, 13.43, WALL_H);

  // Terraza borde Este: ALFEIZER H=0.60 + BARANDA DE CRISTAL TEMPLADO + PASAMANOS ACERO H=1.20
  addWall(level2Group, 5.05, 5.17, 2.35, 5.35, 0.60, 0);
  addBox(level2Group, 5.09, 5.13, 0.60, 1.18, 2.35, 5.35, mats.glass);
  addBox(level2Group, 5.08, 5.14, 1.18, 1.22, 2.35, 5.35, mats.steel);
  for (let p = 0; p <= 3; p++) {
    const pz0 = 2.37 + p * 0.98;
    addBox(level2Group, 5.07, 5.15, 0.60, 1.20, pz0, pz0 + 0.04, mats.steel);
  }

  // Mampara corrediza de 4 hojas Terraza / Sala de Estar (z: 5.35..5.47, x: 1.05..5.05)
  addWall(level2Group, 0.15, 1.17, 5.35, 5.47, WALL_H); // Pilar oeste escalera
  addWindowSegment(level2Group, 1.17, 5.05, 5.35, 5.47, 0.02, WALL_H, 4);

  // Muro Este Sala Estar (con ventana) + Ducto + Baño Vis + Área Verde Sur (H=1.80)
  addWall(level2Group, 5.05, 5.17, 5.35, 5.75, WALL_H);
  addWindowSegment(level2Group, 5.05, 5.17, 5.75, 7.46, 0.85, WALL_H, 2);
  addWall(level2Group, 5.05, 5.17, 7.46, 8.91, WALL_H);
  addWindowSegment(level2Group, 5.05, 5.17, 8.91, 9.60, 1.55, WALL_H, 1);
  addWall(level2Group, 5.05, 5.17, 9.60, 10.33, WALL_H);
  addWall(level2Group, 5.05, 5.17, 10.33, 13.43, 1.80); // MURO H=1.80 CAD
  addWall(level2Group, 0.00, 5.17, 13.28, 13.43, WALL_H); // MURO SUR H=2.50 CAD

  // Ducto Este en Sala de Estar alineado verticalmente sobre Ducto Baño 2 N1
  addBox(level2Group, 4.46, 5.05, 0.015, WALL_H, 7.46, 8.79, mats.wallBody);
  addBox(level2Group, 4.46, 5.05, WALL_H - 0.035, WALL_H, 7.46, 8.79, mats.wallCap);

  // Baño Visita Azotea + Puerta + Puerta salida a Lavandería
  addWall(level2Group, 2.05, 5.05, 8.79, 8.91, WALL_H);
  addWall(level2Group, 2.05, 2.17, 8.91, 9.45, WALL_H);
  addDoor(level2Group, 2.17, 10.21, 0.75, Math.PI / 2, -0.98); // Puerta Baño Vis N2 hacia NE
  addWall(level2Group, 1.05, 5.05, 10.21, 10.33, WALL_H);       // Muro sur Baño Vis + pasillo hacia escalera
  addDoor(level2Group, 0.15, 10.21, 0.88, 0, 0.98);             // Puerta Lavandería bisagra oeste abre hacia Norte

  // Baranda vidrio seguridad alrededor del hueco de escalera en N2 (x=1.05, z: 5.35..8.85)
  addBox(level2Group, 1.03, 1.07, 0.015, 0.95, 5.47, 8.85, mats.glass);
  addBox(level2Group, 1.02, 1.08, 0.95, 0.99, 5.47, 8.85, mats.steel);

  // Techo opcional Sala Estar + Escalera + Baño Vis N2
  addBox(roofGroup, 0.00, 5.17, WALL_H, WALL_H + 0.14, 5.35, 10.33, mats.roofGlass);

  // Mobiliario Nivel 2
  // Área Verde Norte: sillones lounge + mesita + 4 macetas con plantas
  for (const [cx0, cz0] of [[1.05, 0.95], [1.95, 0.95], [0.95, 1.95], [4.90, 1.72]]) {
    addBox(level2Group, cx0 - 0.34, cx0 + 0.34, 0.02, 0.56, cz0 - 0.34, cz0 + 0.34, mats.fabricWarm);
  }
  for (const [pxp, pzp] of [[0.45, 0.45], [3.45, 0.45], [5.45, 1.45], [0.45, 2.70]]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.32, 12), mats.closetWhite);
    pot.position.set(px(pxp), 0.18, pz(pzp));
    level2Group.add(pot);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.30, 0), mats.plantLeaf);
    crown.position.set(px(pxp), 0.52, pz(pzp));
    level2Group.add(crown);
  }
  // Terraza: mesa exterior + sillas + parrilla carbón
  addBox(level2Group, 0.95, 2.25, 0.015, 0.74, 3.65, 4.55, mats.oakWood);
  addBox(level2Group, 0.45, 0.85, 0.015, 0.52, 3.70, 4.50, mats.fabricLight);
  addBox(level2Group, 2.35, 2.75, 0.015, 0.52, 3.70, 4.50, mats.fabricLight);
  const bbq = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.25, 0.92, 14), mats.darkFrame);
  bbq.position.set(px(3.85), 0.48, pz(3.55));
  level2Group.add(bbq);

  // Sala de Estar N2: alfombra, sofá, poltrona, mesa centro, TV console
  addBox(level2Group, 2.15, 4.45, 0.015, 0.03, 5.95, 8.15, mats.rug);
  addBox(level2Group, 2.35, 4.15, 0.03, 0.44, 5.90, 6.68, mats.fabricLight);
  addBox(level2Group, 1.55, 2.18, 0.03, 0.48, 6.85, 7.45, mats.fabricWarm);
  addBox(level2Group, 2.80, 3.65, 0.03, 0.38, 6.95, 7.52, mats.oakWood);
  addBox(level2Group, 2.40, 4.05, 0.015, 0.52, 8.32, 8.70, mats.darkWood);

  // Baño Vis N2: vanitorio + inodoro + mampara
  addBox(level2Group, 2.22, 3.02, 0.016, 0.80, 8.93, 9.42, mats.quartz);
  addBox(level2Group, 3.18, 3.60, 0.016, 0.44, 8.93, 9.52, mats.quartz);
  addBox(level2Group, 4.02, 4.05, 0.016, 2.00, 8.93, 10.19, mats.glass);

  // Lavandería: lavadero + lavadora + secadora en franja oeste 0.65 m
  addBox(level2Group, 0.18, 0.82, 0.015, 0.88, 10.85, 11.45, mats.quartz);
  addBox(level2Group, 0.18, 0.82, 0.015, 0.88, 11.58, 12.22, mats.closetWhite);
  addBox(level2Group, 0.18, 0.82, 0.015, 0.88, 12.35, 12.98, mats.closetWhite);

  const n2Labels = [
    ["ÁREA VERDE N2", "3.65 × 2.97 m", 2.00, 1.45, 1.55],
    ["TERRAZA", "4.29 × 2.35 m", 2.30, 1.45, 4.18],
    ["SALA ESTAR N2", "4.00 × 3.43 m", 3.05, 1.75, 7.10],
    ["BAÑO VIS N2", "2.88 × 1.30 m", 3.55, 1.55, 9.56],
    ["LAVANDERÍA N2", "2.61 × 2.95 m", 1.45, 1.55, 11.80],
    ["JARDÍN SUR", "2.18 × 2.96 m", 3.96, 1.45, 11.80],
  ];
  for (const [t, d, lx, ly, lz] of n2Labels) {
    const sp = makeRoomLabelSprite(THREE, t, d);
    sp.position.set(px(lx), ly, pz(lz));
    labelsGroupN2.add(sp);
  }

  // Guías verticales cian cuando se eleva N2 (exploded)
  const guideMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 });
  for (const [gx, gz] of [[0.05, 0.05], [5.12, 2.35], [0.05, 13.38], [5.12, 13.38]]) {
    const geom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(px(gx), 0.1, pz(gz)),
      new THREE.Vector3(px(gx), 6.2, pz(gz)),
    ]);
    guideLinesGroup.add(new THREE.Line(geom, guideMat));
  }

  root.add(level1Group);
  root.add(level2Group);
  root.add(guideLinesGroup);

  let mode = "stacked";
  let targetY = FLOOR_H;
  let n2VisibleTarget = true;

  function setMode(nextMode) {
    mode = nextMode;
    if (nextMode === "stacked") {
      level1Group.visible = true;
      level2Group.visible = true;
      n2VisibleTarget = true;
      targetY = FLOOR_H;
      guideLinesGroup.visible = false;
    } else if (nextMode === "exploded") {
      level1Group.visible = true;
      level2Group.visible = true;
      n2VisibleTarget = true;
      targetY = 6.20;
      guideLinesGroup.visible = true;
    } else if (nextMode === "n1") {
      level1Group.visible = true;
      level2Group.visible = false;
      n2VisibleTarget = false;
      guideLinesGroup.visible = false;
    } else if (nextMode === "n2") {
      level1Group.visible = false;
      level2Group.visible = true;
      n2VisibleTarget = true;
      targetY = 0.0;
      guideLinesGroup.visible = false;
    }
  }

  function updateAnimation(dt = 0.016) {
    if (!n2VisibleTarget) return;
    const alpha = Math.min(1, dt * 8.0);
    level2Group.position.y += (targetY - level2Group.position.y) * alpha;
  }

  function setLabelsVisible(visible) {
    labelsGroupN1.visible = Boolean(visible);
    labelsGroupN2.visible = Boolean(visible);
  }

  function setRoofVisible(visible) {
    roofGroup.visible = Boolean(visible);
  }

  return {
    root,
    level1Group,
    level2Group,
    roofGroup,
    labelsGroupN1,
    labelsGroupN2,
    guideLinesGroup,
    setMode,
    getMode: () => mode,
    updateAnimation,
    setLabelsVisible,
    setRoofVisible,
    dims: {
      width: 6.01,
      mainWidth: 5.17,
      length: 13.43,
      floorHeight: FLOOR_H,
      centerX: CX,
      centerZ: CZ,
    },
  };
}
