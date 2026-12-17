import { createProFurniture } from './ar-furniture-pro.js?v=2';

/**
 * Dpto. A-503 Dúplex / Penthouse (2 Dorm + Sala de Estar · 159.11 m² = 100.45 m² Tech + 58.66 m² Terraza/Jardín)
 * Modelo 3D Arquitectónico CAD-Exacto (Proyecto MIAMI · Torre A · Kendall · Piso 5)
 * Escala: 1 unidad Three.js = 1 metro real.
 * Ejes locales antes de centrar:
 *   X: Oeste (0.00, Ingreso / Baño Vis / Jardín) -> Este (5.20, Fachada 100% Vista Parque Central Privado)
 *   Z: Norte (0.00, Baño 1 + Ducto NW / Jardín N2) -> Sur (15.46, Cocina + Escalera / Sala de Estar N2)
 *   Y: Nivel 1 (0.00..2.49), Nivel 2 (FLOOR2_Y = 2.65 apilado / EXPLODED_Y = 3.95 elevado)
 */

const CX = 2.60;
const CZ = 7.73;
const WALL_H = 2.49;
const FLOOR2_Y = 2.65;
const EXPLODED_Y = 3.95;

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

  const rugSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#c8c4bd";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = (y % 6 === 0) ? "rgba(92,86,80,0.12)" : "rgba(255,254,250,0.12)";
      ctx.fillRect(0, y, w, 1.5);
    }
    for (let x = 0; x < w; x += 4) {
      ctx.fillStyle = (x % 8 === 0) ? "rgba(84,78,72,0.09)" : "rgba(255,254,250,0.09)";
      ctx.fillRect(x, 0, 1.5, h);
    }
  }, 2, 2);

  // Enchape cerámico blanco tipo ladrillo 10.7x27 cm (Salpicadero Cocina)
  const subwaySpec = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#eae6df";
    ctx.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows, cols = 3, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const v = 232 + ((r * 3 + c * 5 + 10) % 7);
        ctx.fillStyle = `rgb(${v},${v - 2},${v - 5})`;
        ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      }
    }
    ctx.strokeStyle = "#79838f";
    ctx.lineWidth = 4;
    for (let r = 0; r <= rows; r++) {
      const y = r * rh;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      if (r < rows) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = 0; c <= cols; c++) {
          const x = (c * cw + off) % w;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rh); ctx.stroke();
        }
      }
    }
  }, 1, 1);

  // Enchape cerámico blanco 30x60 cm (Paredes Baños B-P, B-2, B-V N2)
  const bathTile30x60Spec = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#e5e3de";
    ctx.fillRect(0, 0, w, h);
    const rows = 4, rh = h / rows, cols = 2, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = 228 + ((r + c) % 2) * 4;
        ctx.fillStyle = `rgb(${v},${v},${v - 3})`;
        ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
    ctx.strokeStyle = "#7c8692";
    ctx.lineWidth = 4;
    for (let r = 0; r <= rows; r++) { ctx.beginPath(); ctx.moveTo(0, r * rh); ctx.lineTo(w, r * rh); ctx.stroke(); }
    for (let c = 0; c <= cols; c++) { ctx.beginPath(); ctx.moveTo(c * cw, 0); ctx.lineTo(c * cw, h); ctx.stroke(); }
  }, 1, 1);

  const woodMelSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#8a603c";
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) {
      const t = 122 + ((x * 13) % 24);
      ctx.fillStyle = `rgb(${t}, ${Math.round(t * 0.69)}, ${Math.round(t * 0.44)})`;
      ctx.fillRect(x, 0, 4, h);
    }
    ctx.strokeStyle = "rgba(58,36,18,0.22)";
    ctx.lineWidth = 1;
    for (let g = 0; g < 18; g++) {
      const gx = (g * 15) % w;
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.bezierCurveTo(gx + 3, h * 0.35, gx - 3, h * 0.7, gx, h); ctx.stroke();
    }
  }, 2, 1);

  function loadPhotoTex(url) {
    const tex = new THREE.TextureLoader().load(url);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  return {
    woodMap: loadPhotoTex('./tex-spc-oak-miami.jpg?v=1'),
    greyTileMap: loadPhotoTex('./tex-porcelanato-gris-60x60.jpg?v=1'),
    ivoryTileMap: loadPhotoTex('./tex-ceramico-marfil-60x60.jpg?v=1'),
    grassMap: loadPhotoTex('./tex-pasto-natural-miami.jpg?v=1'),
    rugMap: toTex(rugSpec),
    subwayMap: toTex(subwaySpec),
    bathWallMap: toTex(bathTile30x60Spec),
    woodMelMap: toTex(woodMelSpec),
  };
}

function makeMaterials(THREE, texs) {
  return {
    wallBody: new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.88, metalness: 0.01 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0x4f4d49, roughness: 0.76, metalness: 0.04 }),
    slabEdge: new THREE.MeshStandardMaterial({ color: 0xd3cec4, roughness: 0.88, metalness: 0.02 }),
    woodFloor: new THREE.MeshStandardMaterial({ map: texs.woodMap, bumpMap: texs.woodMap, bumpScale: 0.012, roughness: 0.58, metalness: 0.03 }),
    greyTile: new THREE.MeshStandardMaterial({ color: 0xd2d7de, map: texs.greyTileMap, roughness: 0.50, metalness: 0.04 }),
    ivoryTile: new THREE.MeshStandardMaterial({ color: 0xeae3d6, map: texs.ivoryTileMap, roughness: 0.46, metalness: 0.03 }),
    grass: new THREE.MeshStandardMaterial({ map: texs.grassMap, roughness: 0.94, metalness: 0.0 }),
    oakWood: new THREE.MeshStandardMaterial({ color: 0xb78452, roughness: 0.54, metalness: 0.04 }),
    walnutWood: new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.50, metalness: 0.05 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x453528, roughness: 0.58, metalness: 0.05 }),
    closetWhite: new THREE.MeshStandardMaterial({ color: 0xedeae3, roughness: 0.46, metalness: 0.02 }),
    cabinetWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.38, metalness: 0.03 }),
    cabinetGap: new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.72, metalness: 0.10 }),
    woodMelamine: new THREE.MeshStandardMaterial({ map: texs.woodMelMap, roughness: 0.50, metalness: 0.04 }),
    subwayTile: new THREE.MeshStandardMaterial({ map: texs.subwayMap, roughness: 0.24, metalness: 0.05 }),
    bathWallTile: new THREE.MeshStandardMaterial({ map: texs.bathWallMap, roughness: 0.22, metalness: 0.05 }),
    cedarWood: new THREE.MeshStandardMaterial({ color: 0x7b4226, roughness: 0.46, metalness: 0.05 }),
    glossWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.20, metalness: 0.06 }),
    zocaloSPC: new THREE.MeshStandardMaterial({ color: 0xa67648, roughness: 0.50, metalness: 0.04 }),
    zocaloGris: new THREE.MeshStandardMaterial({ color: 0x8e969e, roughness: 0.46, metalness: 0.06 }),
    zocaloMarfil: new THREE.MeshStandardMaterial({ color: 0xcfc7b8, roughness: 0.48, metalness: 0.04 }),
    castIron: new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.78, metalness: 0.35 }),
    burnerAlum: new THREE.MeshStandardMaterial({ color: 0xb8bec6, roughness: 0.34, metalness: 0.62 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.22, metalness: 0.04 }),
    porcelainInner: new THREE.MeshStandardMaterial({ color: 0xdbe0e5, roughness: 0.26, metalness: 0.05 }),
    quartz: new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.26, metalness: 0.06 }),
    darkFrame: new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.38, metalness: 0.55 }),
    blackFridge: new THREE.MeshStandardMaterial({ color: 0x1a1d21, roughness: 0.28, metalness: 0.36 }),
    blackFridgeHandle: new THREE.MeshStandardMaterial({ color: 0x353b42, roughness: 0.22, metalness: 0.44 }),
    blackGlass: new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.12, metalness: 0.35 }),
    kamadoRed: new THREE.MeshStandardMaterial({ color: 0x8f2424, roughness: 0.26, metalness: 0.14 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xd0d6dc, roughness: 0.28, metalness: 0.38 }),
    inoxSatin: new THREE.MeshStandardMaterial({ color: 0xdce2e8, roughness: 0.28, metalness: 0.35 }),
    inoxSinkInner: new THREE.MeshStandardMaterial({ color: 0xb2bbc4, roughness: 0.32, metalness: 0.36 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xf2f6fa, roughness: 0.15, metalness: 0.34 }),
    aluminumHandle: new THREE.MeshStandardMaterial({ color: 0x8f9aa6, roughness: 0.28, metalness: 0.62 }),
    aluminumPost: new THREE.MeshStandardMaterial({ color: 0x6c7682, roughness: 0.34, metalness: 0.58 }),
    warmLed: new THREE.MeshBasicMaterial({ color: 0xffd78a }),
    mirrorGlass: new THREE.MeshStandardMaterial({ color: 0xcfe0ef, roughness: 0.12, metalness: 0.35 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xc2e0f0,
      transparent: true,
      opacity: 0.26,
      roughness: 0.05,
      metalness: 0.12,
      side: THREE.DoubleSide,
    }),
    novaSeam: new THREE.MeshStandardMaterial({
      color: 0xf0f6fa,
      transparent: true,
      opacity: 0.52,
      roughness: 0.1,
      metalness: 0.22,
    }),
    novaRail: new THREE.MeshStandardMaterial({ color: 0x2f2722, roughness: 0.34, metalness: 0.56 }),
    fabricLight: new THREE.MeshStandardMaterial({ color: 0xdcd7cf, roughness: 0.88, metalness: 0.0 }),
    fabricCream: new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.86, metalness: 0.0 }),
    fabricWarm: new THREE.MeshStandardMaterial({ color: 0x9b8e7e, roughness: 0.86, metalness: 0.0 }),
    fabricCharcoal: new THREE.MeshStandardMaterial({ color: 0x56524d, roughness: 0.88, metalness: 0.0 }),
    bedSheet: new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.82, metalness: 0.0 }),
    duvetGrey: new THREE.MeshStandardMaterial({ color: 0xb9b4ac, roughness: 0.86, metalness: 0.0 }),
    rug: new THREE.MeshStandardMaterial({ map: texs.rugMap, roughness: 0.95, metalness: 0.0 }),
    plantLeaf: new THREE.MeshStandardMaterial({ color: 0x3b6e2f, roughness: 0.72, metalness: 0.0, side: THREE.DoubleSide }),
    plantLeafLight: new THREE.MeshStandardMaterial({ color: 0x52883f, roughness: 0.70, metalness: 0.0, side: THREE.DoubleSide }),
    soil: new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.96, metalness: 0.0 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0xc2b8ac, roughness: 0.65, metalness: 0.02 }),
    roofGlass: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.38,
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
  ctx.font = "700 38px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, 256, 56);

  if (dim) {
    ctx.fillStyle = "#ffd87a";
    ctx.font = "600 30px system-ui, -apple-system, sans-serif";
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

export function createA503DuplexModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "A503_Duplex_Root";

  const level1Group = new THREE.Group();
  level1Group.name = "Nivel1_A503";

  const level2Group = new THREE.Group();
  level2Group.name = "Nivel2_A503";
  level2Group.position.y = FLOOR2_Y;

  const roofGroup = new THREE.Group();
  roofGroup.name = "Techo_A503";
  roofGroup.visible = false;
  level2Group.add(roofGroup);

  const labels1 = new THREE.Group();
  labels1.name = "Labels_N1";
  level1Group.add(labels1);

  const labels2 = new THREE.Group();
  labels2.name = "Labels_N2";
  level2Group.add(labels2);

  const px = (x) => x - CX;
  const pz = (z) => z - CZ;

  const {
    addDetailedSofa,
    addDetailedArmchair,
    addDetailedDiningChair,
    addDetailedDiningTable,
    addDetailedCoffeeTable,
    addDetailedTVConsole,
    addDetailedBed,
    addDetailedToilet,
    addDetailedPlant,
  } = createProFurniture(THREE, mats, px, pz);

  function addBox(parent, x0, x1, y0, y1, z0, z1, mat) {
    const w = Math.max(0.005, x1 - x0);
    const h = Math.max(0.005, y1 - y0);
    const d = Math.max(0.005, z1 - z0);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh);
    return mesh;
  }

  function addFloorBox(parent, x0, x1, y0, y1, z0, z1, mat, tileW = 2.40, tileD = 2.40) {
    const w = Math.max(0.005, x1 - x0);
    const h = Math.max(0.005, y1 - y0);
    const d = Math.max(0.005, z1 - z0);
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    uv.setXY(8,  x0 / tileW, z0 / tileD);
    uv.setXY(9,  x1 / tileW, z0 / tileD);
    uv.setXY(10, x0 / tileW, z1 / tileD);
    uv.setXY(11, x1 / tileW, z1 / tileD);
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh);
    return mesh;
  }

  function addZocalo(parent, x0, x1, z0, z1, h = 0.07, mat = mats.zocaloSPC) {
    addBox(parent, x0, x1, 0.015, 0.015 + h, z0, z1, mat);
    addBox(parent, x0, x1, 0.015 + h, 0.015 + h + 0.007, z0, z1, mat === mats.zocaloSPC ? mats.darkWood : mats.cabinetGap);
  }

  function addWall(parent, x0, x1, z0, z1, height = WALL_H, yBase = 0) {
    const capH = 0.035;
    if (height > capH) {
      addBox(parent, x0, x1, yBase, yBase + height - capH, z0, z1, mats.wallBody);
      addBox(parent, x0, x1, yBase + height - capH, yBase + height, z0, z1, mats.wallCap);
    } else {
      addBox(parent, x0, x1, yBase, yBase + height, z0, z1, mats.wallCap);
    }
  }

  function addWindowSegment(parent, x0, x1, z0, z1, sillH, topH = WALL_H, panes = 3, isMampara = false) {
    if (sillH > 0.02) addWall(parent, x0, x1, z0, z1, sillH, 0);
    const isNS = (x1 - x0) < (z1 - z0);
    const cx = (x0 + x1) * 0.5;
    const cz = (z0 + z1) * 0.5;
    const isFullHeight = sillH <= 0.15;
    const railY0 = Math.max(sillH + 0.45, 0.88);
    const railY1 = railY0 + 0.04;

    if (isNS) {
      addBox(parent, cx - 0.026, cx + 0.026, sillH, sillH + 0.032, z0, z1, mats.novaRail);
      addBox(parent, cx - 0.026, cx + 0.026, topH - 0.04, topH, z0, z1, mats.novaRail);
      addBox(parent, cx - 0.026, cx + 0.026, sillH, topH, z0, z0 + 0.022, mats.novaRail);
      addBox(parent, cx - 0.026, cx + 0.026, sillH, topH, z1 - 0.022, z1, mats.novaRail);
      if (isFullHeight && !isMampara) {
        addBox(parent, cx - 0.038, cx + 0.038, railY0, railY1, z0, z1, mats.novaRail);
        addBox(parent, cx - 0.008, cx + 0.008, sillH + 0.032, railY0, z0 + 0.022, z1 - 0.022, mats.glass);
        for (let i = 0; i < panes; i++) {
          const za = z0 + 0.022 + ((z1 - z0 - 0.044) * i) / panes;
          const zb = z0 + 0.022 + ((z1 - z0 - 0.044) * (i + 1)) / panes;
          const off = (i % 2 === 0) ? -0.009 : 0.009;
          addBox(parent, cx + off - 0.005, cx + off + 0.005, railY1, topH - 0.04, za, zb, mats.glass);
        }
        for (let i = 1; i < panes; i++) {
          const mz = z0 + ((z1 - z0) * i) / panes;
          addBox(parent, cx - 0.012, cx + 0.012, sillH + 0.032, railY0, mz - 0.004, mz + 0.004, mats.novaSeam);
          addBox(parent, cx - 0.015, cx + 0.015, railY1, topH - 0.04, mz - 0.004, mz + 0.004, mats.novaSeam);
        }
      } else {
        for (let i = 0; i < panes; i++) {
          const za = z0 + 0.022 + ((z1 - z0 - 0.044) * i) / panes;
          const zb = z0 + 0.022 + ((z1 - z0 - 0.044) * (i + 1)) / panes;
          const off = (i % 2 === 0) ? -0.008 : 0.008;
          addBox(parent, cx + off - 0.005, cx + off + 0.005, sillH + 0.032, topH - 0.04, za, zb, mats.glass);
        }
        for (let i = 1; i < panes; i++) {
          const mz = z0 + ((z1 - z0) * i) / panes;
          addBox(parent, cx - 0.014, cx + 0.014, sillH + 0.032, topH - 0.04, mz - 0.004, mz + 0.004, mats.novaSeam);
        }
        if (isMampara && panes >= 2) {
          const hMat = mats.chrome || mats.novaRail;
          for (let i = 1; i < panes; i++) {
            const mz = z0 + ((z1 - z0) * i) / panes;
            addBox(parent, cx - 0.022, cx + 0.022, 0.96, 1.26, mz + 0.047, mz + 0.063, hMat);
          }
        }
      }
    } else {
      addBox(parent, x0, x1, sillH, sillH + 0.032, cz - 0.026, cz + 0.026, mats.novaRail);
      addBox(parent, x0, x1, topH - 0.04, topH, cz - 0.026, cz + 0.026, mats.novaRail);
      addBox(parent, x0, x0 + 0.022, sillH, topH, cz - 0.026, cz + 0.026, mats.novaRail);
      addBox(parent, x1 - 0.022, x1, sillH, topH, cz - 0.026, cz + 0.026, mats.novaRail);
      if (isFullHeight && !isMampara) {
        addBox(parent, x0, x1, railY0, railY1, cz - 0.038, cz + 0.038, mats.novaRail);
        addBox(parent, x0 + 0.022, x1 - 0.022, sillH + 0.032, railY0, cz - 0.008, cz + 0.008, mats.glass);
        for (let i = 0; i < panes; i++) {
          const xa = x0 + 0.022 + ((x1 - x0 - 0.044) * i) / panes;
          const xb = x0 + 0.022 + ((x1 - x0 - 0.044) * (i + 1)) / panes;
          const off = (i % 2 === 0) ? -0.009 : 0.009;
          addBox(parent, xa, xb, railY1, topH - 0.04, cz + off - 0.005, cz + off + 0.005, mats.glass);
        }
        for (let i = 1; i < panes; i++) {
          const mx = x0 + ((x1 - x0) * i) / panes;
          addBox(parent, mx - 0.004, mx + 0.004, sillH + 0.032, railY0, cz - 0.012, cz + 0.012, mats.novaSeam);
          addBox(parent, mx - 0.004, mx + 0.004, railY1, topH - 0.04, cz - 0.015, cz + 0.015, mats.novaSeam);
        }
      } else {
        for (let i = 0; i < panes; i++) {
          const xa = x0 + 0.022 + ((x1 - x0 - 0.044) * i) / panes;
          const xb = x0 + 0.022 + ((x1 - x0 - 0.044) * (i + 1)) / panes;
          const off = (i % 2 === 0) ? -0.008 : 0.008;
          addBox(parent, xa, xb, sillH + 0.032, topH - 0.04, cz + off - 0.005, cz + off + 0.005, mats.glass);
        }
        for (let i = 1; i < panes; i++) {
          const mx = x0 + ((x1 - x0) * i) / panes;
          addBox(parent, mx - 0.004, mx + 0.004, sillH + 0.032, topH - 0.04, cz - 0.014, cz + 0.014, mats.novaSeam);
        }
        if (isMampara && panes >= 2) {
          const hMat = mats.chrome || mats.novaRail;
          for (let i = 1; i < panes; i++) {
            const mx = x0 + ((x1 - x0) * i) / panes;
            addBox(parent, mx + 0.047, mx + 0.063, 0.96, 1.26, cz - 0.022, cz + 0.022, hMat);
          }
        }
      }
    }
  }

  function addWallTilePanel(parent, x0, x1, y0, y1, z0, z1, mat, tileW = 0.81, tileH = 0.856) {
    const w = Math.max(0.005, x1 - x0);
    const h = Math.max(0.005, y1 - y0);
    const d = Math.max(0.005, z1 - z0);
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    const uZ = d / tileW, vY = h / tileH;
    for (const base of [0, 4]) {
      uv.setXY(base + 0, 0, vY); uv.setXY(base + 1, uZ, vY);
      uv.setXY(base + 2, 0, 0);  uv.setXY(base + 3, uZ, 0);
    }
    const uX = w / tileW;
    for (const base of [16, 20]) {
      uv.setXY(base + 0, 0, vY); uv.setXY(base + 1, uX, vY);
      uv.setXY(base + 2, 0, 0);  uv.setXY(base + 3, uX, 0);
    }
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh);
    return mesh;
  }

  function addPart(parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (rx || ry || rz) m.rotation.set(rx, ry, rz);
    parent.add(m);
    return m;
  }

  function placeGroup(parent, x, y, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(px(x), y, pz(z));
    g.rotation.y = rotY;
    parent.add(g);
    return g;
  }

  function addDoor(parent, hx, hz, width, angleRad, height = 2.08, isMain = false) {
    const pivot = new THREE.Group();
    pivot.position.set(px(hx), 0, pz(hz));
    pivot.rotation.y = angleRad;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.042), isMain ? mats.cedarWood : mats.glossWhiteDoor);
    leaf.position.set(width * 0.5, height * 0.5, 0);
    pivot.add(leaf);
    if (isMain) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.026, 0.085), mats.chrome);
      handle.position.set(width - 0.09, 0.98, 0);
      pivot.add(handle);
    } else {
      for (const sz of [-0.042, 0.042]) {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), mats.chrome);
        knob.position.set(width - 0.09, 0.96, sz);
        pivot.add(knob);
      }
    }
    parent.add(pivot);
  }

  function addDetailedVanity(parent, cx, cz, width, rotY = 0, hasCabinet = true) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    if (hasCabinet) addPart(g, new THREE.BoxGeometry(width, 0.54, 0.44), mats.oakWood, 0, 0.47, 0);
    addPart(g, new THREE.BoxGeometry(width + 0.02, 0.04, 0.46), mats.quartz, 0, 0.76, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.016, 10, 24), mats.porcelain);
    rim.rotation.x = Math.PI / 2; rim.scale.set(1.22, 0.88, 1); rim.position.set(0, 0.786, 0.025); g.add(rim);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.022, 22), mats.porcelainInner);
    inner.scale.set(1.20, 1, 0.86); inner.position.set(0, 0.775, 0.025); g.add(inner);
    addPart(g, new THREE.CylinderGeometry(0.024, 0.024, 0.008, 14), mats.chrome, 0, 0.787, 0.025);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.024, 0.01, 14), mats.chrome, 0, 0.785, -0.155);
    addPart(g, new THREE.CylinderGeometry(0.015, 0.017, 0.13, 14), mats.chrome, 0, 0.85, -0.155);
    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.90, -0.155),
      new THREE.Vector3(0, 0.93, -0.105),
      new THREE.Vector3(0, 0.905, -0.045),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 14, 0.010, 10, false), mats.chrome));
    addPart(g, new THREE.BoxGeometry(0.012, 0.012, 0.065), mats.chrome, 0, 0.925, -0.13, -0.22, 0, 0);
    addPart(g, new THREE.BoxGeometry(width * 0.86, 0.76, 0.025), mats.warmLed, 0, 1.48, -0.215);
    addPart(g, new THREE.BoxGeometry(width * 0.82, 0.72, 0.03), mats.mirrorGlass, 0, 1.48, -0.205);
  }

  function addDetailedShowerX(parent, xGlass, z0, z1, showerWallX, showerWallZ, headDir = "W") {
    const midZ = (z0 + z1) * 0.5;
    addBox(parent, xGlass - 0.01, xGlass + 0.01, 0.08, 1.98, z0 + 0.02, midZ + 0.01, mats.glass);
    addBox(parent, xGlass + 0.012, xGlass + 0.032, 0.08, 1.98, midZ - 0.03, z1 - 0.02, mats.glass);
    addBox(parent, xGlass - 0.015, xGlass + 0.035, 1.95, 1.99, z0 + 0.01, z1 - 0.01, mats.chrome);
    addBox(parent, xGlass + 0.004, xGlass + 0.055, 0.95, 1.12, midZ + 0.05, midZ + 0.08, mats.chrome);

    const isX = headDir === "W" || headDir === "E";
    const s = headDir === "W" ? 1 : (headDir === "E" ? -1 : 0);
    const sz = headDir === "N" ? 1 : (headDir === "S" ? -1 : 0);
    const hx = isX ? showerWallX + s * 0.24 : showerWallX;
    const hz = !isX ? showerWallZ + sz * 0.24 : showerWallZ;
    if (isX) {
      addBox(parent, showerWallX, hx, 2.02, 2.05, showerWallZ - 0.012, showerWallZ + 0.012, mats.chrome);
    } else {
      addBox(parent, showerWallX - 0.012, showerWallX + 0.012, 2.02, 2.05, showerWallZ, hz, mats.chrome);
    }
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.018, 18), mats.chrome);
    head.position.set(px(hx), 2.00, pz(hz));
    parent.add(head);
    const mx = isX ? showerWallX + s * 0.02 : showerWallX;
    const mz = !isX ? showerWallZ + sz * 0.02 : showerWallZ;
    addBox(parent, mx - 0.03, mx + 0.03, 1.02, 1.12, mz - 0.03, mz + 0.03, mats.chrome);
  }

  function addDetailedShowerZ(parent, zGlass, x0, x1, showerWallX, showerWallZ, headDir = "N") {
    const midX = (x0 + x1) * 0.5;
    addBox(parent, x0 + 0.02, midX + 0.01, 0.08, 1.98, zGlass - 0.01, zGlass + 0.01, mats.glass);
    addBox(parent, midX - 0.03, x1 - 0.02, 0.08, 1.98, zGlass + 0.012, zGlass + 0.032, mats.glass);
    addBox(parent, x0 + 0.01, x1 - 0.01, 1.95, 1.99, zGlass - 0.015, zGlass + 0.035, mats.chrome);
    addBox(parent, midX + 0.05, midX + 0.08, 0.95, 1.12, zGlass + 0.004, zGlass + 0.055, mats.chrome);
    const sz = headDir === "N" ? 1 : -1;
    const hz = showerWallZ + sz * 0.24;
    addBox(parent, showerWallX - 0.012, showerWallX + 0.012, 2.02, 2.05, showerWallZ, hz, mats.chrome);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.018, 18), mats.chrome);
    head.position.set(px(showerWallX), 2.00, pz(hz));
    parent.add(head);
    const mz = showerWallZ + sz * 0.02;
    addBox(parent, showerWallX - 0.03, showerWallX + 0.03, 1.02, 1.12, mz - 0.03, mz + 0.03, mats.chrome);
  }

  function addEncimeraGasFDV60(parent, cx, cz, yTop, rotY = 0) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.60, 0.018, 0.51), mats.blackGlass, 0, 0.009, 0);
    const burners = [
      [-0.145,  0.065, 0.062, true],
      [-0.145, -0.125, 0.042, false],
      [ 0.145, -0.125, 0.042, false],
      [ 0.145,  0.065, 0.030, false],
    ];
    for (const [bx, bz, r, isTriple] of burners) {
      addPart(g, new THREE.CylinderGeometry(r * 0.92, r, 0.016, 18), mats.burnerAlum, bx, 0.024, bz);
      addPart(g, new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.008, 18), mats.castIron, bx, 0.034, bz);
      if (isTriple) {
        addPart(g, new THREE.CylinderGeometry(r * 0.42, r * 0.46, 0.014, 14), mats.burnerAlum, bx, 0.036, bz);
        addPart(g, new THREE.CylinderGeometry(r * 0.36, r * 0.36, 0.006, 14), mats.castIron, bx, 0.044, bz);
      }
      const gw = 0.22, gd = 0.19, gh = 0.042;
      addPart(g, new THREE.BoxGeometry(gw, 0.012, 0.014), mats.castIron, bx, gh, bz - gd * 0.5);
      addPart(g, new THREE.BoxGeometry(gw, 0.012, 0.014), mats.castIron, bx, gh, bz + gd * 0.5);
      addPart(g, new THREE.BoxGeometry(0.014, 0.012, gd), mats.castIron, bx - gw * 0.5, gh, bz);
      addPart(g, new THREE.BoxGeometry(0.014, 0.012, gd), mats.castIron, bx + gw * 0.5, gh, bz);
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addPart(g, new THREE.BoxGeometry(0.012, 0.028, 0.012), mats.castIron, bx + sx * gw * 0.48, 0.028, bz + sz * gd * 0.48);
        }
      }
      addPart(g, new THREE.BoxGeometry(0.075, 0.011, 0.012), mats.castIron, bx - 0.07, gh + 0.003, bz);
      addPart(g, new THREE.BoxGeometry(0.075, 0.011, 0.012), mats.castIron, bx + 0.07, gh + 0.003, bz);
      addPart(g, new THREE.BoxGeometry(0.012, 0.011, 0.065), mats.castIron, bx, gh + 0.003, bz - 0.06);
      addPart(g, new THREE.BoxGeometry(0.012, 0.011, 0.065), mats.castIron, bx, gh + 0.003, bz + 0.06);
    }
    for (let k = 0; k < 4; k++) {
      const kx = 0.02 + k * 0.072;
      addPart(g, new THREE.CylinderGeometry(0.018, 0.020, 0.026, 14), mats.castIron, kx, 0.029, 0.215);
      addPart(g, new THREE.CylinderGeometry(0.015, 0.015, 0.005, 14), mats.chrome, kx, 0.043, 0.215);
    }
    return g;
  }

  function addLavaderoInox3D(parent, cx, cz, yTop, rotY = 0, wL = 0.48, wD = 0.40, depth = 0.17) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    const r = 0.026;
    addPart(g, new THREE.BoxGeometry(wL + 2 * r, 0.012, r), mats.inoxSatin, 0, 0.006, -wD * 0.5 - r * 0.5);
    addPart(g, new THREE.BoxGeometry(wL + 2 * r, 0.012, r), mats.inoxSatin, 0, 0.006,  wD * 0.5 + r * 0.5);
    addPart(g, new THREE.BoxGeometry(r, 0.012, wD), mats.inoxSatin, -wL * 0.5 - r * 0.5, 0.006, 0);
    addPart(g, new THREE.BoxGeometry(r, 0.012, wD), mats.inoxSatin,  wL * 0.5 + r * 0.5, 0.006, 0);
    addPart(g, new THREE.BoxGeometry(wL, 0.012, wD), mats.inoxSinkInner, 0, -depth, 0);
    addPart(g, new THREE.BoxGeometry(wL, depth, 0.01), mats.inoxSinkInner, 0, -depth * 0.5, -wD * 0.5);
    addPart(g, new THREE.BoxGeometry(wL, depth, 0.01), mats.inoxSinkInner, 0, -depth * 0.5,  wD * 0.5);
    addPart(g, new THREE.BoxGeometry(0.01, depth, wD), mats.inoxSinkInner, -wL * 0.5, -depth * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(0.01, depth, wD), mats.inoxSinkInner,  wL * 0.5, -depth * 0.5, 0);
    addPart(g, new THREE.CylinderGeometry(0.032, 0.032, 0.006, 16), mats.chrome, 0, -depth + 0.009, 0);
    addPart(g, new THREE.CylinderGeometry(0.020, 0.024, 0.026, 14), mats.chrome, 0, 0.024, -wD * 0.5 - 0.018);
    addPart(g, new THREE.CylinderGeometry(0.011, 0.013, 0.14, 12), mats.chrome, 0, 0.10, -wD * 0.5 - 0.018);
    const spout = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.16, -wD * 0.5 - 0.018),
      new THREE.Vector3(0, 0.27, -wD * 0.5 + 0.03),
      new THREE.Vector3(0, 0.25, -wD * 0.5 + 0.13),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(spout, 12, 0.009, 10, false), mats.chrome));
    return g;
  }

  function addLavarropaAmazonas3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.042, 0.53, 0.042), mats.porcelain, -0.18, 0.265, -0.17);
    addPart(g, new THREE.BoxGeometry(0.042, 0.53, 0.042), mats.porcelain,  0.18, 0.265, -0.17);
    addPart(g, new THREE.BoxGeometry(0.042, 0.53, 0.042), mats.porcelain, -0.18, 0.265,  0.17);
    addPart(g, new THREE.BoxGeometry(0.042, 0.53, 0.042), mats.porcelain,  0.18, 0.265,  0.17);
    addPart(g, new THREE.BoxGeometry(0.49, 0.04, 0.45), mats.porcelain, 0, 0.55, 0);
    addPart(g, new THREE.BoxGeometry(0.51, 0.035, 0.47), mats.porcelain, 0, 0.84, 0);
    addPart(g, new THREE.BoxGeometry(0.49, 0.28, 0.025), mats.porcelain, 0, 0.70, -0.21);
    addPart(g, new THREE.BoxGeometry(0.49, 0.28, 0.025), mats.porcelain, 0, 0.70,  0.21);
    addPart(g, new THREE.BoxGeometry(0.025, 0.28, 0.45), mats.porcelain, -0.23, 0.70, 0);
    addPart(g, new THREE.BoxGeometry(0.025, 0.28, 0.45), mats.porcelain,  0.23, 0.70, 0);
    addPart(g, new THREE.BoxGeometry(0.44, 0.014, 0.40), mats.porcelainInner, 0, 0.578, 0);
    for (let s = 0; s < 5; s++) {
      addPart(g, new THREE.BoxGeometry(0.16, 0.014, 0.016), mats.porcelain, -0.11, 0.71 - s * 0.028, 0.02 + s * 0.038, 0.42, 0, 0);
    }
    addPart(g, new THREE.CylinderGeometry(0.012, 0.014, 0.14, 10), mats.chrome, 0, 0.92, -0.19);
    const spout = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.98, -0.19),
      new THREE.Vector3(0, 1.05, -0.14),
      new THREE.Vector3(0, 1.02, -0.04),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(spout, 10, 0.008, 8, false), mats.chrome));
    return g;
  }

  function addRefriNegra3D(parent, cx, cz, rotY = 0, W = 0.72, H = 1.80, D = 0.64) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const bodyD = D - 0.055;
    const doorT = 0.048;
    const fz = D * 0.5 - doorT * 0.5;
    addPart(g, new THREE.BoxGeometry(W, H, bodyD), mats.blackFridge, 0, H * 0.5, -0.027);
    addPart(g, new THREE.BoxGeometry(W - 0.01, H - 0.02, 0.012), mats.blackGlass, 0, H * 0.5, fz - doorT * 0.5 - 0.002);
    const upH = H - 0.63;
    const doorW = (W - 0.016) * 0.5;
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge, -(doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge,  (doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(W, 0.57, doorT), mats.blackFridge, 0, 0.325, fz);
    const hZ = D * 0.5 + 0.022;
    for (const sx of [-0.045, 0.045]) {
      addPart(g, new THREE.CylinderGeometry(0.009, 0.009, 0.54, 10), mats.blackFridgeHandle, sx, 1.14, hZ);
      addPart(g, new THREE.BoxGeometry(0.014, 0.016, 0.026), mats.blackFridgeHandle, sx, 1.38, D * 0.5 + 0.010);
      addPart(g, new THREE.BoxGeometry(0.014, 0.016, 0.026), mats.blackFridgeHandle, sx, 0.90, D * 0.5 + 0.010);
    }
    addPart(g, new THREE.CylinderGeometry(0.009, 0.009, W * 0.68, 10), mats.blackFridgeHandle, 0, 0.535, hZ, 0, 0, Math.PI / 2);
    addPart(g, new THREE.BoxGeometry(0.15, 0.25, 0.012), mats.blackGlass, -W * 0.25, 1.18, D * 0.5 + 0.002);
    addPart(g, new THREE.BoxGeometry(0.08, 0.014, 0.014), mats.chrome, -W * 0.25, 1.28, D * 0.5 + 0.004);
    return g;
  }

  function addCampanaFDVClass60(parent, wallX, wallZ, yBottom, rotY = 0) {
    const g = placeGroup(parent, wallX, yBottom, wallZ, rotY);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0); shape.lineTo(0.49, 0); shape.lineTo(0.49, 0.04); shape.lineTo(0.34, 0.14); shape.lineTo(0, 0.14); shape.closePath();
    const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.60, bevelEnabled: false });
    extrudeGeo.rotateY(-Math.PI / 2);
    extrudeGeo.translate(0.30, 0, 0);
    g.add(new THREE.Mesh(extrudeGeo, mats.inoxSatin));
    addPart(g, new THREE.BoxGeometry(0.18, 0.008, 0.035), mats.darkFrame, 0, 0.108, 0.39, 0.59, 0, 0);
    for (let i = 0; i < 5; i++) addPart(g, new THREE.BoxGeometry(0.014, 0.012, 0.008), mats.darkFrame, -0.06 + i * 0.024, 0.022, 0.494);
    addPart(g, new THREE.BoxGeometry(0.05, 0.010, 0.006), mats.darkFrame, 0.18, 0.022, 0.493);
    addPart(g, new THREE.BoxGeometry(0.52, 0.006, 0.32), mats.darkFrame, 0, -0.002, 0.27);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed, -0.17, -0.002, 0.07);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed,  0.17, -0.002, 0.07);
    return g;
  }

  function addUpperCabinetRow(parent, x0, x1, z0, z1, y0, y1, faceDir, numDoors) {
    const gap = 0.008;
    const doorT = 0.018;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    const span = isXFace ? (z1 - z0) : (x1 - x0);
    const doors = numDoors || Math.max(1, Math.round(span / 0.40));
    const step = span / doors;
    if (faceDir === "+Z") {
      addBox(parent, x0, x1, y0, y1, z0, z1 - doorT - 0.006, mats.closetWhite);
      addBox(parent, x0 + 0.005, x1 - 0.005, y0 + 0.005, y1 - 0.005, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        addBox(parent, x0 + i * step + gap * 0.5, x0 + (i + 1) * step - gap * 0.5, y0 + 0.004, y1 - 0.004, z1 - doorT, z1, mats.cabinetWhiteDoor);
      }
    } else if (faceDir === "-Z") {
      addBox(parent, x0, x1, y0, y1, z0 + doorT + 0.006, z1, mats.closetWhite);
      addBox(parent, x0 + 0.005, x1 - 0.005, y0 + 0.005, y1 - 0.005, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        addBox(parent, x0 + i * step + gap * 0.5, x0 + (i + 1) * step - gap * 0.5, y0 + 0.004, y1 - 0.004, z0, z0 + doorT, mats.cabinetWhiteDoor);
      }
    }
  }

  function addLowerCabinetRow(parent, x0, x1, z0, z1, yBottom, yTop, faceDir, numDoors, drawerIdx = -1, topDrop = 0) {
    const gap = 0.008;
    const doorT = 0.020;
    const toeH = 0.095;
    const golaH = 0.028;
    const doorY0 = yBottom + toeH;
    const doorY1 = yTop - golaH;
    const bodyY1 = yTop - topDrop;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    const span = isXFace ? (z1 - z0) : (x1 - x0);
    const doors = numDoors || Math.max(1, Math.round(span / 0.48));
    const step = span / doors;

    if (faceDir === "+Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0, z1 - 0.06, mats.darkWood);
      addBox(parent, x0, x1, doorY0, bodyY1, z0, z1 - doorT - 0.006, mats.woodMelamine);
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      addBox(parent, x0, x1, doorY1, yTop, z1 - doorT - 0.015, z1 - 0.004, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5, xb = x0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) {
          const h3 = (doorY1 - doorY0) / 3;
          for (let d = 0; d < 3; d++) addBox(parent, xa, xb, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, z1 - doorT, z1, mats.woodMelamine);
        } else {
          addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z1 - doorT, z1, mats.woodMelamine);
        }
      }
    } else if (faceDir === "-Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0 + 0.06, z1, mats.darkWood);
      addBox(parent, x0, x1, doorY0, bodyY1, z0 + doorT + 0.006, z1, mats.woodMelamine);
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      addBox(parent, x0, x1, doorY1, yTop, z0 + 0.004, z0 + doorT + 0.015, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5, xb = x0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) {
          const h3 = (doorY1 - doorY0) / 3;
          for (let d = 0; d < 3; d++) addBox(parent, xa, xb, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, z0, z0 + doorT, mats.woodMelamine);
        } else {
          addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z0, z0 + doorT, mats.woodMelamine);
        }
      }
    } else if (faceDir === "-X") {
      addBox(parent, x0 + 0.06, x1, yBottom, doorY0, z0 + 0.005, z1 - 0.005, mats.darkWood);
      addBox(parent, x0 + doorT + 0.006, x1, doorY0, bodyY1, z0, z1, mats.woodMelamine);
      if (topDrop > 0) {
        addBox(parent, x0 + doorT + 0.006, x1, bodyY1, yTop, z0, z0 + 0.02, mats.woodMelamine);
        addBox(parent, x0 + doorT + 0.006, x1, bodyY1, yTop, z1 - 0.02, z1, mats.woodMelamine);
      }
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, doorY0 + 0.005, doorY1, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      addBox(parent, x0 + 0.004, x0 + doorT + 0.015, doorY1, yTop, z0, z1, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const za = z0 + i * step + gap * 0.5, zb = z0 + (i + 1) * step - gap * 0.5;
        addBox(parent, x0, x0 + doorT, doorY0 + 0.004, doorY1 - 0.004, za, zb, mats.woodMelamine);
      }
    }
  }

  function addNichoMicroondas3D(parent, x0, x1, z0, z1, y0, yTop, faceDir) {
    const nichoH = 0.40;
    const yMid = y0 + nichoH;
    const t = 0.020;
    addBox(parent, x0, x1, y0, y0 + t, z0, z1, mats.closetWhite);
    addBox(parent, x0, x1, yMid - t, yMid, z0, z1, mats.closetWhite);
    addBox(parent, x0, x0 + t, y0 + t, yMid - t, z0, z1, mats.closetWhite);
    addBox(parent, x1 - t, x1, y0 + t, yMid - t, z0, z1, mats.closetWhite);
    const bz0 = faceDir === "+Z" ? z0 : z1 - t;
    addBox(parent, x0 + t, x1 - t, y0 + t, yMid - t, bz0, bz0 + t, mats.closetWhite);
    const mwW = (x1 - x0) - 0.085;
    const mwD = (z1 - z0) - 0.035;
    const mwH = 0.295;
    const cx = (x0 + x1) * 0.5;
    const cz = faceDir === "+Z" ? (z1 - mwD * 0.5 - 0.008) : (z0 + mwD * 0.5 + 0.008);
    const mg = placeGroup(parent, cx, y0 + t, cz, faceDir === "+Z" ? 0 : Math.PI);
    addPart(mg, new THREE.BoxGeometry(mwW, mwH, mwD), mats.blackFridge, 0, mwH * 0.5, 0);
    addPart(mg, new THREE.BoxGeometry(mwW * 0.68, mwH * 0.78, 0.014), mats.blackGlass, -mwW * 0.12, mwH * 0.5, mwD * 0.5 + 0.004);
    addPart(mg, new THREE.BoxGeometry(0.012, mwH * 0.66, 0.022), mats.chrome, mwW * 0.23, mwH * 0.5, mwD * 0.5 + 0.012);
    addPart(mg, new THREE.BoxGeometry(mwW * 0.20, 0.042, 0.012), mats.blackGlass, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.004);
    addPart(mg, new THREE.BoxGeometry(0.055, 0.016, 0.014), mats.warmLed, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.006);
    addPart(mg, new THREE.CylinderGeometry(0.016, 0.016, 0.018, 12), mats.chrome, mwW * 0.36, mwH * 0.34, mwD * 0.5 + 0.008, Math.PI / 2, 0, 0);
    addUpperCabinetRow(parent, x0, x1, z0, z1, yMid, yTop, faceDir, 2);
  }

  function addClosetMIAMI(parent, x0, x1, z0, z1, faceDir, doors, yTop = 2.30, singleEdge = "min") {
    const doorT = 0.018;
    const isX = faceDir === "+X" || faceDir === "-X";
    const span = isX ? (z1 - z0) : (x1 - x0);
    const step = span / doors;
    const drawHandle = (uPos) => {
      const y0 = 0.94, y1 = 1.36;
      const p1a = 0.99, p1b = 1.006, p2a = 1.294, p2b = 1.310;
      if (faceDir === "+Z") {
        addBox(parent, uPos - 0.007, uPos + 0.007, p1a, p1b, z1 + 0.001, z1 + 0.027, mats.aluminumPost);
        addBox(parent, uPos - 0.007, uPos + 0.007, p2a, p2b, z1 + 0.001, z1 + 0.027, mats.aluminumPost);
        addBox(parent, uPos - 0.008, uPos + 0.008, y0, y1, z1 + 0.028, z1 + 0.044, mats.aluminumHandle);
      } else if (faceDir === "+X") {
        addBox(parent, x1 + 0.001, x1 + 0.027, p1a, p1b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x1 + 0.001, x1 + 0.027, p2a, p2b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x1 + 0.028, x1 + 0.044, y0, y1, uPos - 0.008, uPos + 0.008, mats.aluminumHandle);
      }
    };
    const handlePosForDoor = (i, u0, u1) => {
      if (doors === 1) return singleEdge === "max" ? (u1 - 0.055) : (u0 + 0.055);
      if (i % 2 === 0) return (i + 1 < doors) ? (u1 - 0.048) : (u0 + 0.048);
      return u0 + 0.048;
    };
    if (faceDir === "+Z") {
      addBox(parent, x0, x1, 0.015, yTop, z0, z1 - doorT - 0.006, mats.closetWhite);
      addBox(parent, x0 + 0.004, x1 - 0.004, 0.065, yTop - 0.004, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      addBox(parent, x0, x1, 0.015, 0.064, z1 - doorT - 0.005, z1 - 0.012, mats.closetWhite);
      for (let i = 0; i < doors; i++) {
        const u0 = x0 + i * step + (i === 0 ? 0.002 : 0.003);
        const u1 = x0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
        addBox(parent, u0, u1, 0.066, yTop - 0.003, z1 - doorT, z1, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    } else if (faceDir === "+X") {
      addBox(parent, x0, x1 - doorT - 0.006, 0.015, yTop, z0, z1, mats.closetWhite);
      addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, 0.065, yTop - 0.004, z0 + 0.004, z1 - 0.004, mats.cabinetGap);
      addBox(parent, x1 - doorT - 0.005, x1 - 0.012, 0.015, 0.064, z0, z1, mats.closetWhite);
      for (let i = 0; i < doors; i++) {
        const u0 = z0 + i * step + (i === 0 ? 0.002 : 0.003);
        const u1 = z0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
        addBox(parent, x1 - doorT, x1, 0.066, yTop - 0.003, u0, u1, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    }
  }

  function addGardenShrub(parent, cx, cz, scale = 1.0, yBase = 0.24) {
    const g = placeGroup(parent, cx, yBase, cz, 0);
    g.scale.setScalar(scale);
    const leafGeo = new THREE.BoxGeometry(0.11, 0.014, 0.50);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + (i % 2) * 0.18;
      const tier = i % 2;
      const pivot = new THREE.Group();
      pivot.position.set(0, 0.06 + tier * 0.08, 0);
      pivot.rotation.y = a;
      const blade = new THREE.Mesh(leafGeo, tier === 0 ? mats.plantLeaf : mats.plantLeafLight);
      blade.position.set(0, 0.20, 0.22);
      blade.rotation.x = tier === 0 ? 0.50 : 0.86;
      pivot.add(blade);
      g.add(pivot);
    }
    return g;
  }

  function addKamado3D(parent, cx, cz) {
    const g = placeGroup(parent, cx, 0.016, cz, 0);
    addPart(g, new THREE.BoxGeometry(0.92, 0.04, 0.58), mats.darkFrame, 0, 0.12, 0);
    for (const sx of [-0.40, 0.40]) for (const sz of [-0.24, 0.24]) addPart(g, new THREE.CylinderGeometry(0.035, 0.035, 0.08, 10), mats.darkFrame, sx, 0.04, sz);
    for (const sx of [-0.34, 0.34]) for (const sz of [-0.22, 0.22]) addPart(g, new THREE.BoxGeometry(0.05, 0.56, 0.05), mats.darkFrame, sx, 0.40, sz);
    addPart(g, new THREE.BoxGeometry(0.32, 0.03, 0.42), mats.oakWood, -0.52, 0.72, 0);
    addPart(g, new THREE.BoxGeometry(0.32, 0.03, 0.42), mats.oakWood,  0.52, 0.72, 0);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.31, 20, 16), mats.kamadoRed);
    body.scale.set(1.0, 1.28, 1.0); body.position.set(0, 0.70, 0); g.add(body);
    addPart(g, new THREE.TorusGeometry(0.305, 0.018, 10, 24), mats.chrome, 0, 0.72, 0, Math.PI / 2, 0, 0);
    addPart(g, new THREE.CylinderGeometry(0.06, 0.08, 0.11, 14), mats.castIron, 0, 1.12, 0);
    addPart(g, new THREE.BoxGeometry(0.24, 0.03, 0.05), mats.oakWood, 0, 0.78, 0.34);
    return g;
  }

  function addBarStool3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    for (const sx of [-0.15, 0.15]) for (const sz of [-0.15, 0.15]) {
      addPart(g, new THREE.CylinderGeometry(0.014, 0.011, 0.68, 10), mats.darkFrame, sx, 0.34, sz);
    }
    addPart(g, new THREE.BoxGeometry(0.30, 0.016, 0.016), mats.darkFrame, 0, 0.24, -0.15);
    addPart(g, new THREE.BoxGeometry(0.30, 0.016, 0.016), mats.darkFrame, 0, 0.24,  0.15);
    addPart(g, new THREE.BoxGeometry(0.016, 0.016, 0.30), mats.darkFrame, -0.15, 0.24, 0);
    addPart(g, new THREE.BoxGeometry(0.016, 0.016, 0.30), mats.darkFrame,  0.15, 0.24, 0);
    addPart(g, new THREE.BoxGeometry(0.34, 0.055, 0.34), mats.fabricCream, 0, 0.70, 0);
    addPart(g, new THREE.BoxGeometry(0.32, 0.16, 0.05), mats.fabricWarm, 0, 0.84, 0.15);
    return g;
  }

  // =========================================================================
  // NIVEL 1 (PISO 5 · SALA + KITCHENETTE + ESCALERA + 2 DORM + 2 BAÑOS)
  // =========================================================================
  // 1.1 Losa Base N1 (5.20 × 15.46 m)
  addBox(level1Group, 1.86, 5.20, -0.14, 0.00, 0.00, 1.63, mats.slabEdge);  // Saliente Baño 1 + Ducto NW
  addBox(level1Group, 0.00, 5.20, -0.14, 0.00, 1.63, 15.46, mats.slabEdge); // Cuerpo Principal N1

  // 1.2 Pisos N1 (SPC Roble Natural + Baños Gris + Kitchenette Marfil)
  addFloorBox(level1Group, 0.15, 5.08, 0.00, 0.014, 1.78, 8.01, mats.woodFloor, 2.40, 2.16);   // Dorm 1 + Dorm 2 + Pasillo N
  addFloorBox(level1Group, 0.15, 1.76, 0.00, 0.014, 8.01, 9.43, mats.woodFloor, 2.40, 2.16);   // Pasillo frente Baño 2
  addFloorBox(level1Group, 0.15, 5.08, 0.00, 0.014, 9.43, 12.25, mats.woodFloor, 2.40, 2.16);  // Sala - Comedor
  addFloorBox(level1Group, 0.15, 1.38, 0.00, 0.014, 12.25, 14.30, mats.woodFloor, 2.40, 2.16); // Circulación Oeste hacia Escalera
  addFloorBox(level1Group, 0.15, 5.08, 0.00, 0.014, 14.30, 15.31, mats.woodFloor, 2.40, 2.16); // Zona Escalera (proyección abierta 100% SPC)
  addFloorBox(level1Group, 2.71, 5.08, 0.002, 0.020, 0.15, 1.78, mats.greyTile, 2.40, 2.40);   // Baño 1 Principal
  addFloorBox(level1Group, 1.88, 5.08, 0.002, 0.020, 8.01, 9.31, mats.greyTile, 2.40, 2.40);   // Baño 2 Secundario
  addFloorBox(level1Group, 1.38, 5.08, 0.002, 0.018, 12.25, 14.30, mats.ivoryTile, 2.40, 2.40);// Kitchenette abierta (Cerámico marfil)

  // 1.3 Envolvente Perimetral N1 + Fachada Este 100% Vista Parque (Sistema Nova)
  addWall(level1Group, 1.86, 5.20, 0.00, 0.15);                  // Norte Baño 1 + Ducto NW
  addWall(level1Group, 1.86, 2.71, 0.15, 1.63, WALL_H);          // Ducto sanitario NW Baño 1
  addWall(level1Group, 0.00, 1.98, 1.63, 1.78);                  // Norte Dorm 1 tramo Oeste
  addWall(level1Group, 1.98, 4.30, 1.63, 1.78);                  // Sur Baño 1 (vano puerta 4.30..5.08)
  addWall(level1Group, 4.18, 4.30, 1.78, 2.48);                  // Tabique 0.12 m costado Este clóset Dorm 1
  addDoor(level1Group, 5.05, 1.74, 0.72, Math.PI / 2);           // Puerta B-P abre 90° Norte pegada muro Este

  // Muro Oeste N1 (x = 0.00..0.15) con Puerta Principal Cedro (z = 9.50..10.40) + Ducto/Caja Escalera Sur
  addWall(level1Group, 0.00, 0.15, 1.63, 9.50);
  addDoor(level1Group, 0.15, 9.52, 0.88, 0, 2.08, true);         // Puerta Principal Cedro + palanca abre 90° Este bajo B-2
  addWall(level1Group, 0.00, 0.15, 10.40, 15.46);
  addWall(level1Group, 0.00, 5.20, 15.31, 15.46);                // Muro Sur exterior N1

  // Fachada Este N1 (x = 5.08..5.20) — 1:1 CAD A-503 (SIN celosía, con ventana Kitchenette)
  addWall(level1Group, 5.08, 5.20, 0.15, 0.55);
  addWindowSegment(level1Group, 5.08, 5.20, 0.55, 1.45, 1.55, WALL_H, 1);  // Ventana alta Baño 1
  addWall(level1Group, 5.08, 5.20, 1.45, 3.05);
  addWindowSegment(level1Group, 5.08, 5.20, 3.05, 4.95, 0.85, WALL_H, 2);  // Ventana Sistema Nova Dorm 1
  addWall(level1Group, 5.08, 5.20, 4.95, 6.45);
  addWindowSegment(level1Group, 5.08, 5.20, 6.45, 7.80, 0.85, WALL_H, 2);  // Ventana Sistema Nova Dorm 2
  addWall(level1Group, 5.08, 5.20, 7.80, 8.15);
  addWindowSegment(level1Group, 5.08, 5.20, 8.15, 9.05, 1.55, WALL_H, 1);  // Ventana alta Baño 2
  addWall(level1Group, 5.08, 5.20, 9.05, 9.55);
  addWindowSegment(level1Group, 5.08, 5.20, 9.55, 11.75, 0.04, WALL_H, 3); // Mampara Piso-Techo Sistema Nova Sala-Comedor
  addWall(level1Group, 5.08, 5.20, 11.75, 12.80);
  addWindowSegment(level1Group, 5.08, 5.20, 12.80, 13.95, 1.05, WALL_H, 2);// Ventana Sistema Nova sobre lavadero Kitchenette
  addWall(level1Group, 5.08, 5.20, 13.95, 15.31);

  // 1.4 Tabiques Interiores N1 y Puertas 90°
  addWall(level1Group, 1.29, 5.08, 5.18, 5.30);                  // Divisor Dorm 1 | Dorm 2
  addWall(level1Group, 1.29, 1.41, 5.30, 7.00);                  // Tabique vertical Oeste Dorm 2 detrás clóset
  addWall(level1Group, 1.07, 2.01, 7.00, 7.12);                  // Barra T invertida: mocheta Oeste 1.07..1.29 + cierre Sur clóset 1.41..2.01
  addDoor(level1Group, 0.17, 7.08, 0.90, Math.PI / 2);           // Puerta Suite Dorm 1 abre 90° Norte pegada muro Oeste

  addWall(level1Group, 1.76, 5.08, 7.89, 8.01);                  // Muro Norte B-2 / Sur Dorm 2 (alinea a muro Oeste B-2 1.76..1.88)
  addDoor(level1Group, 2.01, 7.84, 0.76, 0);                     // Puerta Dorm 2 alineada a tip Este tabique T, abre 90° Este
  addWall(level1Group, 1.76, 1.88, 8.75, 9.43);                  // Muro Oeste B-2 tramo sólido (vano puerta 8.01..8.75)
  addDoor(level1Group, 1.90, 8.04, 0.70, 0);                     // Puerta B-2 abre 90° Este pegada muro Norte B-2
  addWall(level1Group, 1.76, 5.08, 9.31, 9.43);                  // Muro Sur B-2 / Norte Sala-Comedor

  // Muro divisor Kitchenette | Escalera N1 (deja ingreso 0.90 m en x = 0.15..1.05!)
  addWall(level1Group, 1.05, 5.08, 14.30, 14.42);

  // 1.5 Clósets Dorm 1 y Dorm 2
  addClosetMIAMI(level1Group, 0.15, 4.18, 1.78, 2.38, "+Z", 7, 2.30);
  addClosetMIAMI(level1Group, 1.41, 2.01, 5.30, 7.00, "+X", 3, 2.30);

  // 1.6 Baño 1 Principal y Baño 2 Secundario N1 (4 muros enchapados 30×60 + doble mampara)
  addWallTilePanel(level1Group, 2.71, 2.726, 0.02, WALL_H - 0.04, 0.15, 1.63, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 2.71, 5.08, 0.02, WALL_H - 0.04, 0.15, 0.166, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 2.71, 4.28, 0.02, WALL_H - 0.04, 1.614, 1.63, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 5.064, 5.08, 0.02, WALL_H - 0.04, 0.15, 0.55, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 5.064, 5.08, 0.02, 1.55, 0.55, 1.45, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 5.064, 5.08, 0.02, WALL_H - 0.04, 1.45, 1.63, mats.bathWallTile, 1.20, 1.20);
  addBox(level1Group, 3.54, 3.62, 0.016, 0.095, 0.15, 1.63, mats.greyTile);
  addDetailedShowerX(level1Group, 3.58, 0.16, 1.62, 2.73, 0.89, "W");
  addDetailedToilet(level1Group, 4.02, 0.458, 0);
  addDetailedVanity(level1Group, 4.68, 0.39, 0.66, 0, true);

  addWallTilePanel(level1Group, 1.88, 5.08, 0.02, WALL_H - 0.04, 8.01, 8.026, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 1.88, 5.08, 0.02, WALL_H - 0.04, 9.294, 9.31, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 1.88, 1.896, 0.02, WALL_H - 0.04, 8.75, 9.31, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 5.064, 5.08, 0.02, WALL_H - 0.04, 8.01, 8.15, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 5.064, 5.08, 0.02, 1.55, 8.15, 9.05, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 5.064, 5.08, 0.02, WALL_H - 0.04, 9.05, 9.31, mats.bathWallTile, 1.20, 1.20);
  addBox(level1Group, 4.14, 4.22, 0.016, 0.095, 8.01, 9.31, mats.greyTile);
  addDetailedShowerX(level1Group, 4.18, 8.02, 9.30, 4.63, 8.03, "N");
  addDetailedToilet(level1Group, 3.45, 9.002, Math.PI);
  addDetailedVanity(level1Group, 2.52, 9.07, 0.72, Math.PI, true);

  // 1.7 Dormitorios N1
  addBox(level1Group, 2.95, 4.82, 0.015, 0.024, 5.40, 7.65, mats.rug);
  addDetailedBed(level1Group, 3.88, 6.34, 1.25, 1.92, Math.PI, "left");
  addBox(level1Group, 1.40, 4.20, 0.015, 0.024, 2.85, 5.05, mats.rug);
  addDetailedBed(level1Group, 2.80, 4.12, 1.56, 1.96, 0, "both");

  // 1.8 Sala - Comedor N1 (z = 9.43..12.25)
  addBox(level1Group, 2.55, 4.92, 0.015, 0.024, 9.72, 11.75, mats.rug);
  addDetailedSofa(level1Group, 4.52, 10.72, 1.86, 0.82, Math.PI / 2);  // Respaldo Este frente a mampara, mira Oeste (-X) hacia mesa y poltrona
  addDetailedCoffeeTable(level1Group, 3.48, 10.72, 0.44, 0.26, 0.36);
  addDetailedArmchair(level1Group, 2.75, 10.35, -Math.PI * 0.62);
  addDetailedPlant(level1Group, 4.78, 9.75, 0.62, 0.02);

  // Comedor redondo 4 sillas (Oeste Sala, z = 11.20)
  const dtX = 1.48, dtZ = 11.20;
  addDetailedDiningTable(level1Group, dtX, dtZ, 0.50, true);
  for (let c = 0; c < 4; c++) {
    const a = (Math.PI / 4) + (c * Math.PI) / 2;
    const cx = dtX + Math.cos(a) * 0.58;
    const cz = dtZ + Math.sin(a) * 0.58;
    addDetailedDiningChair(level1Group, cx, cz, Math.atan2(-(dtX - cx), -(dtZ - cz)));
  }

  // 1.9 Kitchenette Abierta U-Shape (z = 12.25..14.30 — CERO mueble alto sobre refri + nicho microondas)
  // Refri Negro esquina SW Cocina (mira Norte -Z hacia Kitchenette, SIN mueble alto encima)
  addRefriNegra3D(level1Group, 1.76, 13.94, Math.PI, 0.72, 1.80, 0.64);
  // Mostrador Sur (x = 2.16..5.08, z = 13.70..14.30): Encimera FDV 4 hornillas + Campana FDV + Nicho Microondas
  addLowerCabinetRow(level1Group, 2.16, 4.46, 13.70, 14.28, 0.016, 0.86, "-Z", 4, 0);
  addBox(level1Group, 2.14, 5.08, 0.86, 0.90, 13.68, 14.30, mats.quartz);
  addWallTilePanel(level1Group, 2.14, 5.08, 0.90, 1.62, 14.278, 14.30, mats.subwayTile, 0.81, 0.856);
  addEncimeraGasFDV60(level1Group, 3.45, 13.99, 0.90, Math.PI);
  addNichoMicroondas3D(level1Group, 2.16, 3.08, 13.94, 14.28, 1.56, WALL_H - 0.035, "-Z");
  addUpperCabinetRow(level1Group, 3.08, 3.82, 13.94, 14.28, 1.70, WALL_H - 0.035, "-Z", 2);
  addCampanaFDVClass60(level1Group, 3.45, 14.28, 1.56, Math.PI);
  addUpperCabinetRow(level1Group, 3.82, 4.95, 13.94, 14.28, 1.56, WALL_H - 0.035, "-Z", 2);
  addBox(level1Group, 3.84, 4.92, 1.545, 1.56, 13.98, 14.26, mats.warmLed);
  // Mostrador Este bajo ventana (x = 4.48..5.08, z = 12.85..13.70): Poza Inox 3D
  addLowerCabinetRow(level1Group, 4.48, 5.06, 12.85, 13.70, 0.016, 0.86, "-X", 2, -1, 0.20);
  addBox(level1Group, 4.46, 5.08, 0.86, 0.90, 12.85, 13.06, mats.quartz);
  addBox(level1Group, 4.46, 5.08, 0.86, 0.90, 13.56, 13.70, mats.quartz);
  addBox(level1Group, 4.94, 5.08, 0.86, 0.90, 13.06, 13.56, mats.quartz);
  addBox(level1Group, 4.46, 4.58, 0.86, 0.90, 13.06, 13.56, mats.quartz);
  addWallTilePanel(level1Group, 5.058, 5.08, 0.90, 1.05, 12.80, 13.95, mats.subwayTile, 0.81, 0.856);
  addLavaderoInox3D(level1Group, 4.76, 13.31, 0.90, -Math.PI / 2, 0.48, 0.40, 0.17);
  // Península Desayunador (x = 2.65..5.08, z = 12.25..12.85) + 2 sillas altas mirando Sur (+Z) hacia barra
  addLowerCabinetRow(level1Group, 2.65, 5.06, 12.35, 12.85, 0.016, 0.88, "+Z", 4);
  addBox(level1Group, 2.63, 5.08, 0.88, 0.92, 12.23, 12.86, mats.quartz);
  addBarStool3D(level1Group, 3.15, 11.98, Math.PI);
  addBarStool3D(level1Group, 4.00, 11.98, Math.PI);

  // 1.10 Escalera N1: ÚNICAMENTE peldaños continuos 1..7 (x = 1.05..2.80, piso SPC 100% libre bajo proyección punteada!)
  for (let i = 0; i < 7; i++) {
    const sx0 = 1.05 + i * 0.25;
    const hStep = (i + 1) * 0.185;
    addBox(level1Group, sx0, sx0 + 0.25, 0.014, hStep - 0.03, 14.42, 15.31, mats.wallBody);
    addBox(level1Group, sx0 - 0.01, sx0 + 0.25, hStep - 0.03, hStep, 14.42, 15.31, mats.oakWood);
  }

  // 1.11 Zócalos Oficiales N1 (1 mm FUERA de muro, CERO Z-fighting, CERO cruces de puertas ni pasos)
  // Dormitorio 1
  addZocalo(level1Group, 0.151, 0.165, 2.38, 6.16, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 4.301, 4.315, 1.78, 2.495, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 4.18, 4.301, 2.481, 2.495, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 4.165, 4.179, 2.38, 2.495, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 5.065, 5.079, 1.78, 5.18, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 1.29, 5.065, 5.165, 5.179, 0.07, mats.zocaloSPC);
  // Pasillo Oeste + Acceso Dorm 2 (tabique T invertida ┴) + Caja B-2
  addZocalo(level1Group, 0.151, 0.165, 7.10, 9.50, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 1.275, 1.289, 5.18, 7.00, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 1.07, 1.275, 6.985, 6.999, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 1.055, 1.069, 6.985, 7.135, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 1.07, 2.01, 7.121, 7.135, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 1.745, 1.759, 8.75, 9.43, 0.07, mats.zocaloSPC);
  // Dormitorio 2
  addZocalo(level1Group, 2.01, 5.065, 5.301, 5.315, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 5.065, 5.079, 5.30, 7.89, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 2.01, 5.065, 7.875, 7.889, 0.07, mats.zocaloSPC);
  // Sala - Comedor + Circulación Escalera N1 (CERO cruce puerta Cedro z=9.50..10.40 ni mampara Este z=9.55..11.75)
  addZocalo(level1Group, 1.76, 5.065, 9.431, 9.445, 0.07, mats.zocaloSPC);   // Norte Sala (respaldo B-2)
  addZocalo(level1Group, 5.065, 5.079, 9.431, 9.55, 0.07, mats.zocaloSPC);   // Este Sala tramo Norte antes mampara
  addZocalo(level1Group, 5.065, 5.079, 11.75, 12.25, 0.07, mats.zocaloSPC);  // Este Sala después mampara hasta península
  addZocalo(level1Group, 0.151, 0.165, 10.40, 15.295, 0.07, mats.zocaloSPC); // Oeste continuo sur puerta Cedro hasta fondo escalera
  addZocalo(level1Group, 1.05, 1.38, 14.285, 14.299, 0.07, mats.zocaloSPC);  // Tramo libre acceso escalera (fuera de muebles/refri Kitchenette)
  addZocalo(level1Group, 1.05, 5.079, 14.421, 14.435, 0.07, mats.zocaloSPC); // Cara Sur muro escalera bajo tramo proyectado (paso 0.15..1.05 libre)
  addZocalo(level1Group, 0.151, 5.079, 15.295, 15.309, 0.07, mats.zocaloSPC);// Sur bajo escalera

  // =========================================================================
  // NIVEL 2 AZOTEA (100% PORCELANATO GRIS 60×60 + ESTAR + B-V + TERRAZA + LAVANDERÍA + JARDINES)
  // =========================================================================
  // 2.1 Losa estructural N2 (hueco escalera 1.05..4.18, z=14.42..15.31 queda 100% ABIERTO!)
  addBox(level2Group, -1.53, 1.86, -0.14, 0.00, 2.64, 11.41, mats.slabEdge); // Jardín W (3.24 m CAD) + Baño Vis N2
  addBox(level2Group, 1.86, 5.20, -0.14, 0.00, 0.00, 14.42, mats.slabEdge);  // Jardín N + Lavandería + Terraza + Sala de Estar N2
  addBox(level2Group, 0.90, 1.86, -0.14, 0.00, 11.41, 14.42, mats.slabEdge); // Losa Oeste Sala de Estar N2
  addBox(level2Group, 0.90, 1.05, -0.14, 0.00, 14.42, 15.46, mats.slabEdge); // Muro Oeste Estar
  addBox(level2Group, 1.05, 4.18, -0.14, 0.00, 15.31, 15.46, mats.slabEdge); // Muro Sur hueco escalera
  addBox(level2Group, 4.18, 5.20, -0.14, 0.00, 14.42, 15.46, mats.slabEdge); // Desembarco escalera N2 en Sala de Estar

  // Piso 100% Porcelanato Gris 60x60 en TODA N2 techada y Terraza (CERO madera SPC, CERO porcelanato sobre hueco escalera)
  addFloorBox(level2Group, 1.05, 5.08, 0.00, 0.015, 11.41, 14.30, mats.greyTile, 2.40, 2.40);   // Sala de Estar N2 (100% Porcelanato Gris)
  addFloorBox(level2Group, 4.18, 5.08, 0.00, 0.015, 14.30, 15.31, mats.greyTile, 2.40, 2.40);   // Desembarco escalera N2
  addFloorBox(level2Group, -1.38, -0.05, 0.00, 0.015, 8.87, 11.29, mats.greyTile, 2.40, 2.40);  // Baño Vis N2 (1.33 m CAD)
  addFloorBox(level2Group, 0.07, 4.55, 0.00, 0.015, 6.57, 11.41, mats.greyTile, 2.40, 2.40);    // Terraza Abierta (4.70 m × 4.48 m)
  addFloorBox(level2Group, 2.01, 5.08, 0.00, 0.015, 4.17, 6.42, mats.greyTile, 2.40, 2.40);     // Lavandería N2 abierta al cielo (100% Porcelanato Gris)

  // 2.2 Envolvente Azotea: Muros H=2.50 m en Jardines, Lavandería, Baño Vis y Sala de Estar
  // Sala de Estar N2 (x = 0.90..5.20, z = 11.29..15.46)
  addWall(level2Group, 0.90, 1.05, 11.29, 15.46);                // Muro Oeste Sala Estar
  addWall(level2Group, 0.90, 5.20, 15.31, 15.46);                // Muro Sur exterior Azotea
  addWall(level2Group, 5.08, 5.20, 11.41, 15.31);                // Muro Este Sala Estar
  addWall(level2Group, 1.05, 1.60, 11.29, 11.41);                // Mocheta Oeste mampara Estar
  addWindowSegment(level2Group, 1.60, 4.65, 11.29, 11.41, 0.04, WALL_H, 3, true); // Mampara corrediza Sistema Nova Estar -> Terraza
  addWall(level2Group, 4.65, 5.20, 11.29, 11.41);                // Mocheta Este mampara Estar

  // Escalera N2 (mismo sentido Oeste -> Este, desembarco x=4.18..5.08 100% ABIERTO hacia Sala Estar!)
  for (let i = 0; i < 13; i++) {
    const sx0 = 1.05 + i * 0.2407;
    const hStep = -FLOOR2_Y + (i + 1) * (FLOOR2_Y / 14);
    addBox(level2Group, sx0, sx0 + 0.2407, hStep - 0.16, hStep - 0.03, 14.42, 15.31, mats.wallBody);
    addBox(level2Group, sx0 - 0.01, sx0 + 0.2407, hStep - 0.03, hStep, 14.42, 15.31, mats.oakWood);
  }
  // Baranda de vidrio templado + pasamanos inox cerrando únicamente el pozo (x = 1.05..4.18, z = 14.34)
  addBox(level2Group, 1.05, 4.18, 0.015, 1.00, 14.35, 14.38, mats.glass);
  addBox(level2Group, 1.05, 4.19, 0.99, 1.03, 14.34, 14.39, mats.chrome);
  for (const bx of [1.07, 2.10, 3.14, 4.16]) {
    addBox(level2Group, bx - 0.02, bx + 0.02, 0.015, 1.02, 14.34, 14.39, mats.chrome);
  }

  // Baño Completo N2 (B-V, x = -1.53..0.07, z = 8.75..11.41 — CON ducha Norte + doble mampara según acotado CAD)
  addWall(level2Group, -1.53, 0.07, 8.75, 8.87);                 // Norte B-V
  addWall(level2Group, -1.53, -1.38, 8.87, 11.41);               // Oeste B-V
  addWall(level2Group, -1.53, 1.05, 11.29, 11.41);               // Sur B-V + enlace limpio hacia muro Oeste Estar 0.90..1.05
  addWall(level2Group, -0.05, 0.07, 8.87, 10.50);                // Este B-V (vano puerta z = 10.50..11.29 desde Terraza)
  addDoor(level2Group, -0.07, 11.26, 0.72, Math.PI);             // Puerta B-V abre 90° Oeste pegada muro Sur interior
  addWallTilePanel(level2Group, -1.38, -1.364, 0.02, WALL_H - 0.04, 8.87, 11.29, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level2Group, -1.38, -0.05, 0.02, WALL_H - 0.04, 8.87, 8.886, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level2Group, -1.38, -0.05, 0.02, WALL_H - 0.04, 11.274, 11.29, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level2Group, -0.066, -0.05, 0.02, WALL_H - 0.04, 8.87, 10.50, mats.bathWallTile, 1.20, 1.20);
  addBox(level2Group, -1.38, -0.05, 0.016, 0.095, 9.64, 9.72, mats.greyTile); // Sardinel ducha Norte B-V
  addDetailedShowerZ(level2Group, 9.68, -1.37, -0.06, -0.71, 8.89, "N");     // Doble mampara + regadera muro Norte
  addDetailedToilet(level2Group, -1.05, 10.12, Math.PI / 2);     // Inodoro pegado enchape Oeste
  addDetailedVanity(level2Group, -1.14, 10.88, 0.58, Math.PI / 2, true); // Vanitorio con mueble completo libre de puerta

  // Fachada Este Terraza (x = 5.08..5.20, z = 6.42..11.41): ALFEIZER H = 0.60 + BARANDA CRISTAL H = 1.20 m CAD
  addWall(level2Group, 5.08, 5.20, 6.42, 11.41, 0.60, 0);
  addBox(level2Group, 5.125, 5.155, 0.60, 1.18, 6.57, 11.29, mats.glass);
  addBox(level2Group, 5.115, 5.165, 1.17, 1.22, 6.57, 11.29, mats.chrome);
  for (let pzPost = 6.60; pzPost <= 11.28; pzPost += 1.16) {
    addBox(level2Group, 5.115, 5.165, 0.60, 1.20, pzPost - 0.022, pzPost + 0.022, mats.chrome);
  }

  // Lavandería N2 + Área Verde Norte (1:1 CAD A-503: 6.27 m interior, murito jardinera 30 cm z = 4.05..4.17)
  addWall(level2Group, 1.86, 5.20, 0.00, 0.15, WALL_H, 0);       // Muro Norte H=2.50
  addWall(level2Group, 1.86, 2.01, 0.15, 6.57, WALL_H, 0);       // Muro Oeste recto continuo H=2.50 (CERO quiebre)
  addWall(level2Group, 5.08, 5.20, 0.15, 6.57, WALL_H, 0);       // Muro Este recto continuo H=2.50 (6.27 m CAD)
  addWall(level2Group, 2.01, 2.66, 0.15, 1.63, WALL_H, 0);       // Ducto sanitario NW dentro esquina NW
  addWall(level2Group, 2.01, 3.25, 6.42, 6.57, WALL_H, 0);       // Muro Sur Lavandería tramo Oeste (vano puerta 3.25..4.05)
  addWall(level2Group, 4.05, 5.08, 6.42, 6.57, WALL_H, 0);       // Muro Sur Lavandería tramo Este
  addDoor(level2Group, 3.27, 6.40, 0.76, Math.PI / 2);           // Puerta Lavandería abre 90° Norte dentro Lavandería pegada jamba Oeste
  // Lavadora (Norte) + Lavarropa Trébol Amazonas 2.0 Blanco (Sur) respaldados muro Oeste x = 2.01 mirando Este +X
  addBox(level2Group, 2.03, 2.65, 0.02, 0.86, 4.82, 5.46, mats.darkFrame);
  const wDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.04, 18), mats.blackGlass);
  wDrum.rotation.z = Math.PI / 2; wDrum.position.set(px(2.66), 0.48, pz(5.14)); level2Group.add(wDrum);
  const wRing = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.02, 8, 20), mats.chrome);
  wRing.rotation.y = Math.PI / 2; wRing.position.set(px(2.67), 0.48, pz(5.14)); level2Group.add(wRing);
  addLavarropaAmazonas3D(level2Group, 2.31, 5.95, Math.PI / 2);

  // Áreas Verdes / Jardines Privados N2 ENCAJONADAS EN SARDINEL +30 cm + CÉSPED REALISTA
  // 1) Área Verde Norte detrás de Lavandería (junto a murito jardinera 30 cm z = 4.05..4.17)
  addFloorBox(level2Group, 2.66, 5.08, 0.00, 0.24, 0.15, 1.63, mats.grass, 2.60, 2.60);
  addFloorBox(level2Group, 2.01, 5.08, 0.00, 0.24, 1.63, 4.05, mats.grass, 2.60, 2.60);
  addWall(level2Group, 2.01, 5.08, 4.05, 4.17, 0.30, 0);         // Murito jardinera H=0.30 m entre Lavandería y Jardín Norte!
  // 2) Área Verde Oeste en L (3.24 m CAD Norte, x = -1.38..1.86, z = 2.79..6.45 + x = -1.38..-0.05, z = 6.45..8.75)
  addWall(level2Group, -1.53, -1.38, 2.79, 8.75, WALL_H, 0);     // Muro H=2.50 Oeste Jardín W (3.24 m al Oeste de x=1.86)
  addWall(level2Group, -1.53, 1.86, 2.64, 2.79, WALL_H, 0);      // Muro H=2.50 Norte Jardín W topando muro Lavandería x=1.86
  addFloorBox(level2Group, -1.38, 1.86, 0.00, 0.24, 2.79, 6.45, mats.grass, 2.60, 2.60);
  addFloorBox(level2Group, -1.38, -0.05, 0.00, 0.24, 6.45, 8.75, mats.grass, 2.60, 2.60);
  addWall(level2Group, -0.05, 1.86, 6.45, 6.57, 0.30, 0);        // Sardinel +30 cm Norte Terraza frente Jardín W
  addWall(level2Group, -0.05, 0.07, 6.57, 8.75, 0.30, 0);        // Sardinel +30 cm Oeste Terraza frente Jardín W
  // 3) Jardinera Este Terraza (+30 cm sardinel y pasto junto a baranda vista parque)
  addFloorBox(level2Group, 4.65, 5.08, 0.00, 0.24, 6.57, 11.29, mats.grass, 2.60, 2.60);
  addWall(level2Group, 4.55, 4.65, 6.57, 11.29, 0.30, 0);        // Sardinel +30 cm jardinera Este Terraza
  // Arbustos ornamentales sobre césped (CERO mobiliario sobre pasto)
  addGardenShrub(level2Group, -0.55, 4.65, 0.95, 0.24);
  addGardenShrub(level2Group,  0.95, 4.65, 0.95, 0.24);
  addGardenShrub(level2Group, -0.72, 7.60, 0.90, 0.24);
  addGardenShrub(level2Group,  3.65, 2.35, 1.05, 0.24);
  addGardenShrub(level2Group,  4.86, 8.95, 0.45, 0.24);

  // Mobiliario Sala de Estar N2 (x = 1.05..5.08, z = 11.41..14.30 — 100% Porcelanato Gris)
  addBox(level2Group, 1.45, 4.55, 0.016, 0.025, 11.85, 14.05, mats.rug);
  addDetailedSofa(level2Group, 2.35, 13.75, 1.95, 0.82, 0);
  addDetailedCoffeeTable(level2Group, 2.45, 12.68, 0.46, 0.28, 0.36);
  addDetailedArmchair(level2Group, 4.05, 12.75, Math.PI * 0.52, mats.fabricCream);
  addDetailedPlant(level2Group, 4.68, 11.82, 0.68, 0.02);

  // Mobiliario Terraza N2 (Porcelanato Gris x = 0.07..4.55, z = 6.57..11.29 — Lounge + Kamado + Comedor Exterior)
  addDetailedSofa(level2Group, 2.35, 7.22, 1.90, 0.78, Math.PI, mats.oakWood, mats.fabricWarm);
  addBox(level2Group, 1.85, 2.85, 0.02, 0.36, 7.78, 8.25, mats.oakWood);
  addKamado3D(level2Group, 1.05, 9.00);
  addBox(level2Group, 2.25, 3.30, 0.73, 0.77, 9.45, 10.45, mats.oakWood);
  for (const sx of [2.33, 3.22]) for (const sz of [9.53, 10.37]) addBox(level2Group, sx - 0.03, sx + 0.03, 0.02, 0.73, sz - 0.03, sz + 0.03, mats.darkWood);
  addDetailedDiningChair(level2Group, 2.77, 9.18, Math.PI);
  addDetailedDiningChair(level2Group, 2.77, 10.72, 0);
  addDetailedDiningChair(level2Group, 1.97, 9.95, -Math.PI / 2);
  addDetailedDiningChair(level2Group, 3.53, 9.95,  Math.PI / 2);

  // Zócalos N2 (Cerámico Gris h = 10 cm, 1 mm fuera de muro, CERO cruces de puertas o mamparas)
  addZocalo(level2Group, 1.051, 1.065, 11.41, 15.295, 0.10, mats.zocaloGris);   // Oeste Estar
  addZocalo(level2Group, 1.051, 5.065, 15.295, 15.309, 0.10, mats.zocaloGris);  // Sur Estar + Escalera
  addZocalo(level2Group, 5.065, 5.079, 11.41, 15.295, 0.10, mats.zocaloGris);   // Este Estar + Desembarco
  addZocalo(level2Group, 4.65, 5.065, 11.411, 11.425, 0.10, mats.zocaloGris);   // Mocheta Este mampara Estar
  addZocalo(level2Group, 1.065, 1.60, 11.411, 11.425, 0.10, mats.zocaloGris);   // Mocheta Oeste mampara Estar
  addZocalo(level2Group, 0.07, 0.90, 11.275, 11.289, 0.10, mats.zocaloGris);    // Norte muro Estar frente a Terraza (entre B-V y Estar)
  addZocalo(level2Group, 0.071, 0.085, 8.75, 10.50, 0.10, mats.zocaloGris);     // Exterior Este B-V frente a Terraza
  addZocalo(level2Group, 2.011, 2.025, 4.17, 4.79, 0.10, mats.zocaloGris);      // Interior Oeste Lavandería Norte de lavadora
  addZocalo(level2Group, 5.065, 5.079, 4.17, 6.419, 0.10, mats.zocaloGris);     // Interior Este Lavandería
  addZocalo(level2Group, 2.025, 3.25, 6.405, 6.419, 0.10, mats.zocaloGris);     // Interior Sur Lavandería Oeste de puerta
  addZocalo(level2Group, 4.05, 5.065, 6.405, 6.419, 0.10, mats.zocaloGris);     // Interior Sur Lavandería Este de puerta
  addZocalo(level2Group, 1.86, 3.25, 6.571, 6.585, 0.10, mats.zocaloGris);      // Exterior Sur Lavandería hacia Terraza (Oeste puerta)
  addZocalo(level2Group, 4.05, 4.55, 6.571, 6.585, 0.10, mats.zocaloGris);      // Exterior Sur Lavandería hacia Terraza (Este puerta)

  // Techo traslúcido SOLO sobre áreas techadas N2 (Sala de Estar + Baño N2; Lavandería, Terraza y Jardines quedan abiertos al cielo!)
  addBox(roofGroup, 0.90, 5.20, WALL_H + 0.01, WALL_H + 0.09, 11.29, 15.46, mats.roofGlass); // Estar N2
  addBox(roofGroup, -1.53, 0.07, WALL_H + 0.01, WALL_H + 0.09, 8.75, 11.41, mats.roofGlass); // Baño N2

  // =========================================================================
  // RÓTULOS CAD (N1 & N2)
  // =========================================================================
  const l1 = [
    ["BAÑO PRINCIPAL", "2.35 × 1.48 m", 3.90, 1.75, 0.90],
    ["DORM. PRINCIPAL", "4.93 × 2.80 m", 2.65, 1.75, 3.85],
    ["DORM. 2", "3.07 × 2.59 m", 3.45, 1.75, 6.60],
    ["BAÑO 2", "3.20 × 1.30 m", 3.45, 1.75, 8.65],
    ["SALA - COMEDOR", "4.93 × 2.41 m", 2.65, 1.85, 10.65],
    ["KITCHENETTE FDV", "3.60 × 2.05 m", 3.40, 1.85, 13.30],
  ];
  for (const [t, d, lx, ly, lz] of l1) {
    const sp = makeRoomLabelSprite(THREE, t, d); sp.position.set(px(lx), ly, pz(lz)); labels1.add(sp);
  }

  const l2 = [
    ["JARDÍN NORTE", "Área Verde N2", 3.65, 1.45, 2.35],
    ["LAVANDERÍA N2", "3.07 × 2.25 m", 3.60, 1.75, 5.30],
    ["JARDÍN OESTE", "Área Verde N2", 0.25, 1.45, 4.70],
    ["BAÑO N2", "2.54 × 1.33 m", -0.71, 1.75, 10.05],
    ["TERRAZA PARQUE", "4.75 × 4.48 m", 2.35, 1.85, 8.95],
    ["SALA DE ESTAR N2", "4.03 × 3.00 m", 3.05, 1.85, 12.85],
  ];
  for (const [t, d, lx, ly, lz] of l2) {
    const sp = makeRoomLabelSprite(THREE, t, d); sp.position.set(px(lx), ly, pz(lz)); labels2.add(sp);
  }

  root.add(level1Group);
  root.add(level2Group);

  // =========================================================================
  // CONTROL DE MODOS (Apilado, Elevar N2, Solo N1, Solo N2) + ANIMACIÓN RISE
  // =========================================================================
  let mode = "stacked";
  let targetY2 = FLOOR2_Y;
  let labelsEnabled = true;
  let riseActive = false, riseElapsed = 0;
  const RISE_N1_END = 0.85, RISE_N2_START = 0.60, RISE_TOTAL = 1.55;

  function easeOutCubic(t) { const c = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1 - c, 3); }

  function syncLabelsVisibility() {
    labels1.visible = labelsEnabled && !riseActive && (mode === "n1" || mode === "exploded");
    labels2.visible = labelsEnabled && !riseActive && (mode === "stacked" || mode === "exploded" || mode === "n2");
  }

  function playRiseAnimation() {
    riseActive = true; riseElapsed = 0;
    level1Group.visible = (mode !== "n2");
    level1Group.scale.y = 0.015;
    if (mode === "n1") { level2Group.visible = false; }
    else { level2Group.visible = true; level2Group.scale.y = 0.015; level2Group.position.y = (mode === "n2") ? 0 : FLOOR2_Y * 0.08; }
    syncLabelsVisibility();
  }

  function setMode(nextMode) {
    mode = nextMode || "stacked";
    riseActive = false;
    level1Group.scale.y = 1.0;
    level2Group.scale.y = 1.0;
    if (mode === "stacked") { level1Group.visible = true; level2Group.visible = true; targetY2 = FLOOR2_Y; }
    else if (mode === "exploded") { level1Group.visible = true; level2Group.visible = true; targetY2 = EXPLODED_Y; }
    else if (mode === "n1") { level1Group.visible = true; level2Group.visible = false; targetY2 = FLOOR2_Y; }
    else if (mode === "n2") { level1Group.visible = false; level2Group.visible = true; targetY2 = 0.0; }
    syncLabelsVisibility();
  }

  function updateAnimation(dt = 0.016) {
    if (riseActive) {
      riseElapsed += dt;
      const p1 = easeOutCubic(riseElapsed / RISE_N1_END);
      if (mode !== "n2") level1Group.scale.y = 0.015 + 0.985 * p1;
      if (mode !== "n1") {
        const p2 = easeOutCubic((riseElapsed - RISE_N2_START) / (RISE_TOTAL - RISE_N2_START));
        const destY = mode === "exploded" ? EXPLODED_Y : mode === "n2" ? 0 : FLOOR2_Y;
        level2Group.scale.y = 0.015 + 0.985 * p2;
        level2Group.position.y = destY * (0.08 + 0.92 * p2);
      }
      if (riseElapsed >= RISE_TOTAL) {
        riseActive = false;
        level1Group.scale.y = 1.0; level2Group.scale.y = 1.0;
        level2Group.position.y = targetY2;
        syncLabelsVisibility();
      }
      return;
    }
    const diff = targetY2 - level2Group.position.y;
    if (Math.abs(diff) > 0.002) level2Group.position.y += diff * Math.min(1, dt * 8.5);
    else level2Group.position.y = targetY2;
  }

  function setLabelsVisible(v) { labelsEnabled = Boolean(v); syncLabelsVisibility(); }
  function setRoofVisible(v) { roofGroup.visible = Boolean(v); }

  syncLabelsVisibility();

  return {
    root, level1Group, level2Group, roofGroup, labels1, labels2,
    setMode, getMode: () => mode, playRiseAnimation, updateAnimation, setLabelsVisible, setRoofVisible,
    dims: { width: 5.20, length: 15.46, wallHeight: WALL_H, floor2Y: FLOOR2_Y, centerX: CX, centerZ: CZ },
  };
}
