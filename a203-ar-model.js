import { createProFurniture } from './ar-furniture-pro.js?v=2';

/**
 * Dpto. A-203 Flat (2 Dorm · 76.74 m² · Típico A-203 / A-303 / A-403)
 * Modelo 3D Arquitectónico CAD-Exacto (Proyecto MIAMI · Torre A · Kendall)
 * Escala: 1 unidad Three.js = 1 metro real.
 * Ejes locales antes de centrar:
 *   X: Oeste (0.00, Pasillo/Ingreso) -> Este (5.20, Fachada 100% Vista Parque Central Privado)
 *   Z: Norte (0.00, Baño 1 + Ducto) -> Sur (15.46, Sala-Comedor)
 *   Y: Altura (0.00 piso acabado; 2.49 altura corte muros)
 */

const CX = 2.60;   // Centro en X (0.00..5.20)
const CZ = 7.73;   // Centro en Z (0.00..15.46)
const WALL_H = 2.49;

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

  // Enchape cerámico blanco tipo ladrillo 10.7x27 cm (Salpicadero Cocina — Memoria Oficial MIAMI)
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

  // Enchape cerámico blanco 30x60 cm (Paredes Baño Principal y Secundario — Memoria Oficial MIAMI)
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
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath(); ctx.moveTo(0, r * rh); ctx.lineTo(w, r * rh); ctx.stroke();
    }
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath(); ctx.moveTo(c * cw, 0); ctx.lineTo(c * cw, h); ctx.stroke();
    }
  }, 1, 1);

  // Melamina tipo madera vertical (Muebles bajos cocina Memoria MIAMI)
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
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(gx + 3, h * 0.35, gx - 3, h * 0.7, gx, h);
      ctx.stroke();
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
    rugMap: toTex(rugSpec),
    subwayMap: toTex(subwaySpec),
    bathWallMap: toTex(bathTile30x60Spec),
    woodMelMap: toTex(woodMelSpec),
  };
}

function makeMaterials(THREE, texs) {
  return {
    wallBody: new THREE.MeshStandardMaterial({ color: 0xe3ded4, roughness: 0.90, metalness: 0.01 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0x4b4945, roughness: 0.78, metalness: 0.04 }),
    slabEdge: new THREE.MeshStandardMaterial({ color: 0xcfcac0, roughness: 0.90, metalness: 0.02 }),
    woodFloor: new THREE.MeshStandardMaterial({ map: texs.woodMap, bumpMap: texs.woodMap, bumpScale: 0.012, roughness: 0.60, metalness: 0.03 }),
    greyTile: new THREE.MeshStandardMaterial({ color: 0xc6ccd4, map: texs.greyTileMap, roughness: 0.52, metalness: 0.04 }),
    ivoryTile: new THREE.MeshStandardMaterial({ color: 0xe8e1d4, map: texs.ivoryTileMap, roughness: 0.48, metalness: 0.03 }),
    oakWood: new THREE.MeshStandardMaterial({ color: 0xb78452, roughness: 0.54, metalness: 0.04 }),
    walnutWood: new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.50, metalness: 0.05 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x453528, roughness: 0.58, metalness: 0.05 }),
    closetWhite: new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.48, metalness: 0.02 }),
    cabinetWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xede9e1, roughness: 0.42, metalness: 0.03 }),
    cabinetGap: new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.74, metalness: 0.10 }),
    woodMelamine: new THREE.MeshStandardMaterial({ map: texs.woodMelMap, roughness: 0.50, metalness: 0.04 }),
    subwayTile: new THREE.MeshStandardMaterial({ map: texs.subwayMap, roughness: 0.28, metalness: 0.04 }),
    bathWallTile: new THREE.MeshStandardMaterial({ map: texs.bathWallMap, roughness: 0.26, metalness: 0.04 }),
    cedarWood: new THREE.MeshStandardMaterial({ color: 0x7b4226, roughness: 0.46, metalness: 0.05 }),
    glossWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xf0eee8, roughness: 0.24, metalness: 0.06 }),
    zocaloSPC: new THREE.MeshStandardMaterial({ color: 0xa67648, roughness: 0.50, metalness: 0.04 }),
    zocaloGris: new THREE.MeshStandardMaterial({ color: 0x8e969e, roughness: 0.46, metalness: 0.06 }),
    zocaloMarfil: new THREE.MeshStandardMaterial({ color: 0xcfc7b8, roughness: 0.48, metalness: 0.04 }),
    castIron: new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.78, metalness: 0.35 }),
    burnerAlum: new THREE.MeshStandardMaterial({ color: 0xb8bec6, roughness: 0.34, metalness: 0.62 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xf1efea, roughness: 0.22, metalness: 0.04 }),
    porcelainInner: new THREE.MeshStandardMaterial({ color: 0xdbe0e5, roughness: 0.26, metalness: 0.05 }),
    quartz: new THREE.MeshStandardMaterial({ color: 0xeeebe4, roughness: 0.28, metalness: 0.06 }),
    darkFrame: new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.38, metalness: 0.55 }),
    blackFridge: new THREE.MeshStandardMaterial({ color: 0x1a1d21, roughness: 0.28, metalness: 0.36 }),
    blackFridgeHandle: new THREE.MeshStandardMaterial({ color: 0x353b42, roughness: 0.22, metalness: 0.44 }),
    blackGlass: new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.12, metalness: 0.35 }),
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

export function createA203FlatModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "A203_Flat_Root";

  const level1Group = new THREE.Group();
  level1Group.name = "Planta_A203";

  const wallsGroup = new THREE.Group();
  wallsGroup.name = "Muros_A203";
  level1Group.add(wallsGroup);

  const furnitureGroup = new THREE.Group();
  furnitureGroup.name = "Mobiliario_A203";
  level1Group.add(furnitureGroup);

  const roofGroup = new THREE.Group();
  roofGroup.name = "Techo_A203";
  roofGroup.visible = false;
  level1Group.add(roofGroup);

  const labelsGroup = new THREE.Group();
  labelsGroup.name = "Cotas_A203";
  level1Group.add(labelsGroup);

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
    addBox(parent, x0, x1, 0.014, 0.014 + h, z0, z1, mat);
    addBox(parent, x0, x1, 0.014 + h, 0.014 + h + 0.007, z0, z1, mat === mats.zocaloSPC ? mats.darkWood : mats.cabinetGap);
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

  // Sistema Nova dual-axis (X o Z) sin parantes verticales negros intermedios
  function addWindowSegment(parent, x0, x1, z0, z1, sillH, topH = WALL_H, panes = 3) {
    if (sillH > 0.02) {
      addWall(parent, x0, x1, z0, z1, sillH, 0);
    }
    if (topH - sillH <= 0.05) return;
    const isNS = (x1 - x0) < (z1 - z0);
    const cx = (x0 + x1) * 0.5;
    const cz = (z0 + z1) * 0.5;
    const isFullHeight = sillH <= 0.15 && (topH - sillH) > 1.80;
    const railY0 = 0.93, railY1 = 1.02;

    if (isNS) {
      addBox(parent, cx - 0.026, cx + 0.026, sillH, sillH + 0.032, z0, z1, mats.novaRail);
      addBox(parent, cx - 0.026, cx + 0.026, topH - 0.04, topH, z0, z1, mats.novaRail);
      addBox(parent, cx - 0.026, cx + 0.026, sillH, topH, z0, z0 + 0.022, mats.novaRail);
      addBox(parent, cx - 0.026, cx + 0.026, sillH, topH, z1 - 0.022, z1, mats.novaRail);
      if (isFullHeight) {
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
      }
    } else {
      addBox(parent, x0, x1, sillH, sillH + 0.032, cz - 0.026, cz + 0.026, mats.novaRail);
      addBox(parent, x0, x1, topH - 0.04, topH, cz - 0.026, cz + 0.026, mats.novaRail);
      addBox(parent, x0, x0 + 0.022, sillH, topH, cz - 0.026, cz + 0.026, mats.novaRail);
      addBox(parent, x1 - 0.022, x1, sillH, topH, cz - 0.026, cz + 0.026, mats.novaRail);
      if (isFullHeight) {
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
      }
    }
  }

  // Celosía de aluminio negro dual-axis (X o Z) de piso a techo
  function addCelosia(parent, x0, x1, z0, z1, y0 = 0.04, y1 = WALL_H) {
    const isNS = (x1 - x0) < (z1 - z0);
    const cx = (x0 + x1) * 0.5;
    const cz = (z0 + z1) * 0.5;
    if (isNS) {
      addBox(parent, cx - 0.04, cx + 0.04, y0, y1, z0, z0 + 0.04, mats.darkFrame);
      addBox(parent, cx - 0.04, cx + 0.04, y0, y1, z1 - 0.04, z1, mats.darkFrame);
      addBox(parent, cx - 0.04, cx + 0.04, y0, y0 + 0.04, z0, z1, mats.darkFrame);
      addBox(parent, cx - 0.04, cx + 0.04, y1 - 0.04, y1, z0, z1, mats.darkFrame);
      const slats = 18;
      for (let i = 1; i < slats; i++) {
        const sy = y0 + ((y1 - y0) * i) / slats;
        addBox(parent, cx - 0.035, cx + 0.035, sy - 0.018, sy + 0.018, z0 + 0.04, z1 - 0.04, mats.darkFrame);
      }
    } else {
      addBox(parent, x0, x0 + 0.04, y0, y1, cz - 0.04, cz + 0.04, mats.darkFrame);
      addBox(parent, x1 - 0.04, x1, y0, y1, cz - 0.04, cz + 0.04, mats.darkFrame);
      addBox(parent, x0, x1, y0, y0 + 0.04, cz - 0.04, cz + 0.04, mats.darkFrame);
      addBox(parent, x0, x1, y1 - 0.04, y1, cz - 0.04, cz + 0.04, mats.darkFrame);
      const slats = 18;
      for (let i = 1; i < slats; i++) {
        const sy = y0 + ((y1 - y0) * i) / slats;
        addBox(parent, x0 + 0.04, x1 - 0.04, sy - 0.018, sy + 0.018, cz - 0.035, cz + 0.035, mats.darkFrame);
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

  function placeGroup(parent, x, y, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(px(x), y, pz(z));
    g.rotation.y = rotY;
    parent.add(g);
    return g;
  }

  function addPart(parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (rx || ry || rz) m.rotation.set(rx, ry, rz);
    parent.add(m);
    return m;
  }

  function addDetailedVanity(parent, cx, cz, width, rotY = 0, hasCabinet = true) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    if (hasCabinet) {
      addPart(g, new THREE.BoxGeometry(width, 0.54, 0.42), mats.oakWood, 0, 0.47, 0);
    }
    addPart(g, new THREE.BoxGeometry(width + 0.02, 0.04, 0.44), mats.quartz, 0, 0.76, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.016, 10, 24), mats.porcelain);
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(1.20, 0.86, 1);
    rim.position.set(0, 0.786, 0.025);
    g.add(rim);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.022, 22), mats.porcelainInner);
    inner.scale.set(1.18, 1, 0.84);
    inner.position.set(0, 0.775, 0.025);
    g.add(inner);
    addPart(g, new THREE.CylinderGeometry(0.024, 0.024, 0.008, 14), mats.chrome, 0, 0.787, 0.025);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.024, 0.01, 14), mats.chrome, 0, 0.785, -0.15);
    addPart(g, new THREE.CylinderGeometry(0.015, 0.017, 0.13, 14), mats.chrome, 0, 0.85, -0.15);
    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.90, -0.15),
      new THREE.Vector3(0, 0.93, -0.10),
      new THREE.Vector3(0, 0.905, -0.045),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 14, 0.010, 10, false), mats.chrome));
    addPart(g, new THREE.BoxGeometry(0.012, 0.012, 0.065), mats.chrome, 0, 0.925, -0.125, -0.22, 0, 0);
    addPart(g, new THREE.BoxGeometry(width * 0.86, 0.76, 0.025), mats.warmLed, 0, 1.48, -0.205);
    addPart(g, new THREE.BoxGeometry(width * 0.82, 0.72, 0.03), mats.mirrorGlass, 0, 1.48, -0.195);
    return g;
  }

  function addLavaderoInox3D(parent, cx, cz, yTop, rotY = 0, wL = 0.48, wD = 0.40, depth = 0.17) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    const rimW = 0.022;
    const inW = wL - rimW * 2;
    const inD = wD - rimW * 2;
    const t = 0.008;

    addPart(g, new THREE.BoxGeometry(wL, 0.008, rimW), mats.inoxSatin, 0, 0.004, -(inD + rimW) * 0.5);
    addPart(g, new THREE.BoxGeometry(wL, 0.008, rimW), mats.inoxSatin, 0, 0.004,  (inD + rimW) * 0.5);
    addPart(g, new THREE.BoxGeometry(rimW, 0.008, inD), mats.inoxSatin, -(inW + rimW) * 0.5, 0.004, 0);
    addPart(g, new THREE.BoxGeometry(rimW, 0.008, inD), mats.inoxSatin,  (inW + rimW) * 0.5, 0.004, 0);

    addPart(g, new THREE.BoxGeometry(inW + t * 2, depth, t), mats.inoxSinkInner, 0, -depth * 0.5 + 0.002, -inD * 0.5);
    addPart(g, new THREE.BoxGeometry(inW + t * 2, depth, t), mats.inoxSinkInner, 0, -depth * 0.5 + 0.002,  inD * 0.5);
    addPart(g, new THREE.BoxGeometry(t, depth, inD), mats.inoxSinkInner, -inW * 0.5, -depth * 0.5 + 0.002, 0);
    addPart(g, new THREE.BoxGeometry(t, depth, inD), mats.inoxSinkInner,  inW * 0.5, -depth * 0.5 + 0.002, 0);
    addPart(g, new THREE.BoxGeometry(inW, 0.008, inD), mats.inoxSinkInner, 0, -depth + 0.004, 0);

    const diagLen = Math.hypot(inW * 0.82, inD * 0.82);
    const diagAng = Math.atan2(inD, inW);
    addPart(g, new THREE.BoxGeometry(diagLen, 0.002, 0.004), mats.inoxSatin, 0, -depth + 0.009, 0, 0,  diagAng, 0);
    addPart(g, new THREE.BoxGeometry(diagLen, 0.002, 0.004), mats.inoxSatin, 0, -depth + 0.009, 0, 0, -diagAng, 0);

    addPart(g, new THREE.BoxGeometry(0.082, 0.006, 0.082), mats.chrome, 0, -depth + 0.010, -0.025);
    addPart(g, new THREE.CylinderGeometry(0.028, 0.028, 0.007, 16), mats.darkFrame, 0, -depth + 0.011, -0.025);
    addPart(g, new THREE.BoxGeometry(0.044, 0.003, 0.006), mats.chrome, 0, -depth + 0.014, -0.025);
    addPart(g, new THREE.BoxGeometry(0.006, 0.003, 0.044), mats.chrome, 0, -depth + 0.014, -0.025);
    addPart(g, new THREE.BoxGeometry(0.056, 0.016, 0.006), mats.chrome, 0, -0.042, -inD * 0.5 + 0.005);
    addPart(g, new THREE.BoxGeometry(0.042, 0.008, 0.007), mats.darkFrame, 0, -0.042, -inD * 0.5 + 0.006);

    const fz = -(wD * 0.5 + 0.042);
    addPart(g, new THREE.CylinderGeometry(0.026, 0.028, 0.010, 16), mats.chrome, 0, 0.005, fz);
    addPart(g, new THREE.CylinderGeometry(0.020, 0.022, 0.105, 16), mats.chrome, 0, 0.058, fz);
    addPart(g, new THREE.CylinderGeometry(0.014, 0.014, 0.028, 12), mats.chrome, 0.024, 0.072, fz, 0, 0, Math.PI / 2);
    addPart(g, new THREE.CylinderGeometry(0.006, 0.008, 0.085, 10), mats.chrome, 0.036, 0.105, fz + 0.015, 0.25, 0, -0.18);
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.100, fz),
      new THREE.Vector3(0, 0.265, fz),
      new THREE.Vector3(0, 0.345, fz + 0.065),
      new THREE.Vector3(0, 0.340, fz + 0.150),
      new THREE.Vector3(0, 0.275, fz + 0.195),
      new THREE.Vector3(0, 0.235, fz + 0.198),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 24, 0.0105, 12, false), mats.chrome));
    addPart(g, new THREE.CylinderGeometry(0.0135, 0.0125, 0.020, 14), mats.chrome, 0, 0.228, fz + 0.198);
    return g;
  }

  function addLavarropaAmazonas3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const W = 0.56, D = 0.54;
    const yBase = 0.56, yRim = 0.85;
    const wallT = 0.042;

    addPart(g, new THREE.BoxGeometry(0.24, 0.03, 0.24), mats.porcelain, 0, 0.015, -0.04);
    addPart(g, new THREE.CylinderGeometry(0.095, 0.115, 0.55, 16), mats.porcelain, 0, 0.295, -0.04);
    addPart(g, new THREE.BoxGeometry(0.46, 0.055, 0.055), mats.porcelain, 0, 0.55, -D * 0.5 + 0.035);
    addPart(g, new THREE.CylinderGeometry(0.018, 0.018, 0.14, 10), mats.chrome, 0, 0.52, 0.05);

    addPart(g, new THREE.BoxGeometry(W, 0.065, D), mats.porcelain, 0, yBase + 0.032, 0);
    addPart(g, new THREE.BoxGeometry(wallT, yRim - yBase, D), mats.porcelain, -W * 0.5 + wallT * 0.5, (yBase + yRim) * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(wallT, yRim - yBase, D), mats.porcelain,  W * 0.5 - wallT * 0.5, (yBase + yRim) * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(W - wallT * 2, yRim - yBase, wallT), mats.porcelain, 0, (yBase + yRim) * 0.5,  D * 0.5 - wallT * 0.5);
    addPart(g, new THREE.BoxGeometry(W - wallT * 2, yRim - yBase, 0.095), mats.porcelain, 0, (yBase + yRim) * 0.5, -D * 0.5 + 0.0475);
    addPart(g, new THREE.BoxGeometry(W, 0.075, 0.036), mats.porcelain, 0, yRim + 0.0375, -D * 0.5 + 0.018);

    const inW = W - wallT * 2;
    addPart(g, new THREE.BoxGeometry(inW, 0.012, 0.24), mats.porcelainInner, 0, yBase + 0.068, -0.055);
    addPart(g, new THREE.CylinderGeometry(0.032, 0.032, 0.008, 16), mats.chrome, 0, yBase + 0.075, -0.065);
    addPart(g, new THREE.CylinderGeometry(0.020, 0.020, 0.010, 14), mats.darkFrame, 0, yBase + 0.076, -0.065);

    const slope = new THREE.Mesh(new THREE.BoxGeometry(inW - 0.004, 0.024, 0.25), mats.porcelainInner);
    slope.position.set(0, 0.725, 0.12);
    slope.rotation.x = -0.68;
    g.add(slope);
    for (let r = 0; r < 6; r++) {
      const t = (r + 0.5) / 6;
      const ry = 0.655 + t * 0.145;
      const rz = 0.035 + t * 0.175;
      addPart(g, new THREE.BoxGeometry(inW - 0.035, 0.011, 0.015), mats.porcelain, 0, ry, rz, -0.68, 0, 0);
    }

    const fz = -D * 0.5 + 0.068;
    addPart(g, new THREE.CylinderGeometry(0.024, 0.026, 0.010, 14), mats.chrome, 0, yRim + 0.005, fz);
    addPart(g, new THREE.CylinderGeometry(0.017, 0.019, 0.085, 14), mats.chrome, 0, yRim + 0.048, fz);
    addPart(g, new THREE.CylinderGeometry(0.011, 0.011, 0.026, 10), mats.chrome, 0.020, yRim + 0.062, fz, 0, 0, Math.PI / 2);
    addPart(g, new THREE.BoxGeometry(0.010, 0.010, 0.062), mats.chrome, 0.032, yRim + 0.062, fz + 0.024);
    const lCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, yRim + 0.080, fz),
      new THREE.Vector3(0, yRim + 0.190, fz),
      new THREE.Vector3(0, yRim + 0.245, fz + 0.055),
      new THREE.Vector3(0, yRim + 0.235, fz + 0.130),
      new THREE.Vector3(0, yRim + 0.185, fz + 0.155),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lCurve, 20, 0.0095, 10, false), mats.chrome));
    addPart(g, new THREE.CylinderGeometry(0.012, 0.011, 0.018, 12), mats.chrome, 0, yRim + 0.178, fz + 0.155);
    return g;
  }

  // Ducha cruzando en X = xGlass (desde z0 hasta z1), con doble mampara cristal templado y regadera en muro sólido
  function addDetailedShowerX(parent, xGlass, z0, z1, showerWallX, showerWallZ, wallSide = "W") {
    const midZ = (z0 + z1) * 0.5;
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, z0 + 0.01, midZ - 0.01, mats.glass);
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, midZ + 0.01, z1 - 0.01, mats.glass);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 2.00, 2.04, z0, z1, mats.chrome);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 0.02, 2.02, midZ - 0.015, midZ + 0.015, mats.chrome);
    addBox(parent, xGlass - 0.04, xGlass + 0.04, 0.96, 1.18, midZ + 0.10, midZ + 0.13, mats.chrome);
    const rotY = wallSide === "W" ? Math.PI / 2 : wallSide === "S" ? Math.PI : 0;
    const sg = placeGroup(parent, showerWallX, 0.02, showerWallZ, rotY);
    addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0, 2.02, 0.15, Math.PI / 2, 0, 0);
    addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0, 1.98, 0.29);
    const drainX = wallSide === "W" ? showerWallX + 0.38 : showerWallX;
    const drainZ = wallSide === "W" ? showerWallZ : showerWallZ + 0.35;
    addPart(parent, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, px(drainX), 0.03, pz(drainZ));
  }

  function addUpperCabinetRow(parent, x0, x1, z0, z1, y0, y1, faceDir, numDoors) {
    const gap = 0.008;
    const doorT = 0.020;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    const span = isXFace ? (z1 - z0) : (x1 - x0);
    const doors = numDoors || Math.max(1, Math.round(span / 0.40));
    const step = span / doors;

    if (faceDir === "+Z") {
      addBox(parent, x0, x1, y0, y1, z0, z1 - doorT - 0.006, mats.closetWhite);
      addBox(parent, x0 + 0.005, x1 - 0.005, y0 + 0.005, y1 - 0.005, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5;
        const xb = x0 + (i + 1) * step - gap * 0.5;
        addBox(parent, xa, xb, y0 + 0.004, y1 - 0.004, z1 - doorT, z1, mats.cabinetWhiteDoor);
      }
    } else if (faceDir === "-Z") {
      addBox(parent, x0, x1, y0, y1, z0 + doorT + 0.006, z1, mats.closetWhite);
      addBox(parent, x0 + 0.005, x1 - 0.005, y0 + 0.005, y1 - 0.005, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5;
        const xb = x0 + (i + 1) * step - gap * 0.5;
        addBox(parent, xa, xb, y0 + 0.004, y1 - 0.004, z0, z0 + doorT, mats.cabinetWhiteDoor);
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
    const span = x1 - x0;
    const doors = numDoors || Math.max(1, Math.round(span / 0.48));
    const step = span / doors;

    if (faceDir === "+Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0, z1 - 0.06, mats.darkWood);
      addBox(parent, x0, x1, doorY0, bodyY1, z0, z1 - doorT - 0.006, mats.woodMelamine);
      if (topDrop > 0) {
        addBox(parent, x0, x0 + 0.02, bodyY1, yTop, z0, z1 - doorT - 0.006, mats.woodMelamine);
        addBox(parent, x1 - 0.02, x1, bodyY1, yTop, z0, z1 - doorT - 0.006, mats.woodMelamine);
      }
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      addBox(parent, x0, x1, doorY1, yTop, z1 - doorT - 0.015, z1 - 0.004, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5;
        const xb = x0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) {
          const h3 = (doorY1 - doorY0) / 3;
          for (let d = 0; d < 3; d++) {
            addBox(parent, xa, xb, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, z1 - doorT, z1, mats.woodMelamine);
          }
        } else {
          addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z1 - doorT, z1, mats.woodMelamine);
        }
      }
    } else if (faceDir === "-Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0 + 0.06, z1, mats.darkWood);
      addBox(parent, x0, x1, doorY0, bodyY1, z0 + doorT + 0.006, z1, mats.woodMelamine);
      if (topDrop > 0) {
        addBox(parent, x0, x0 + 0.02, bodyY1, yTop, z0 + doorT + 0.006, z1, mats.woodMelamine);
        addBox(parent, x1 - 0.02, x1, bodyY1, yTop, z0 + doorT + 0.006, z1, mats.woodMelamine);
      }
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      addBox(parent, x0, x1, doorY1, yTop, z0 + 0.004, z0 + doorT + 0.015, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5;
        const xb = x0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) {
          const h3 = (doorY1 - doorY0) / 3;
          for (let d = 0; d < 3; d++) {
            addBox(parent, xa, xb, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, z0, z0 + doorT, mats.woodMelamine);
          }
        } else {
          addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z0, z0 + doorT, mats.woodMelamine);
        }
      }
    }
  }

  function addCampanaFDVClass60(parent, wallX, wallZ, yBottom, rotY = 0) {
    const g = placeGroup(parent, wallX, yBottom, wallZ, rotY);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(0.49, 0);
    shape.lineTo(0.49, 0.04);
    shape.lineTo(0.34, 0.14);
    shape.lineTo(0, 0.14);
    shape.closePath();
    const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.60, bevelEnabled: false });
    extrudeGeo.rotateY(-Math.PI / 2);
    extrudeGeo.translate(0.30, 0, 0);
    g.add(new THREE.Mesh(extrudeGeo, mats.inoxSatin));

    addPart(g, new THREE.BoxGeometry(0.18, 0.008, 0.035), mats.darkFrame, 0, 0.108, 0.39, 0.59, 0, 0);
    for (let i = 0; i < 5; i++) {
      addPart(g, new THREE.BoxGeometry(0.014, 0.012, 0.008), mats.darkFrame, -0.06 + i * 0.024, 0.022, 0.494);
    }
    addPart(g, new THREE.BoxGeometry(0.05, 0.010, 0.006), mats.darkFrame, 0.18, 0.022, 0.493);
    addPart(g, new THREE.BoxGeometry(0.52, 0.006, 0.32), mats.darkFrame, 0, -0.002, 0.27);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed, -0.17, -0.002, 0.07);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed,  0.17, -0.002, 0.07);
    return g;
  }

  // =========================================================================
  // 1. LOSA BASE Y PISOS ACABADOS (1:1 CAD A-203 · 5.20 × 15.46 m)
  // =========================================================================
  addBox(level1Group, 1.86, 5.20, -0.14, 0.00, 0.00, 1.63, mats.slabEdge);  // Saliente Baño 1 + Ducto NW
  addBox(level1Group, 0.00, 5.20, -0.14, 0.00, 1.63, 15.46, mats.slabEdge); // Cuerpo Principal A-203

  // Piso SPC Roble Natural fotorrealista 1:1 en Dormitorios, Pasillo y Sala-Comedor
  addFloorBox(level1Group, 0.15, 5.08, 0.00, 0.014, 1.78, 8.01, mats.woodFloor, 2.40, 2.16);  // Dorm 1 + Dorm 2 + Pasillo N
  addFloorBox(level1Group, 0.15, 1.76, 0.00, 0.014, 8.01, 9.43, mats.woodFloor, 2.40, 2.16);  // Pasillo frente Baño 2
  addFloorBox(level1Group, 0.15, 1.35, 0.00, 0.014, 9.43, 11.96, mats.woodFloor, 2.40, 2.16); // Hall ingreso frente Cocina
  addFloorBox(level1Group, 0.15, 5.08, 0.00, 0.014, 11.96, 15.31, mats.woodFloor, 2.40, 2.16);// Sala - Comedor

  // Porcelanato gris 60x60 en Baño 1 y Baño 2 (sin cruzar tabiques ni coplanar con SPC)
  addFloorBox(level1Group, 2.71, 5.08, 0.002, 0.020, 0.15, 1.78, mats.greyTile, 2.40, 2.40);  // B-P (incl. umbral puerta)
  addFloorBox(level1Group, 1.88, 5.08, 0.002, 0.020, 8.01, 9.31, mats.greyTile, 2.40, 2.40);  // B-2

  // Cerámico marfil 60x60 en Cocina y Lavandería
  addFloorBox(level1Group, 1.35, 5.08, 0.002, 0.020, 9.43, 11.84, mats.ivoryTile, 2.40, 2.40);// Cocina - Lav

  // =========================================================================
  // 2. MUROS PERIMETRALES, VENTANAS SISTEMA NOVA Y CELOSÍA (FACHADA ESTE PARQUE)
  // =========================================================================
  // Norte Baño 1 + Ducto NW cerrado limpio
  addWall(wallsGroup, 1.86, 5.20, 0.00, 0.15);
  addWall(wallsGroup, 1.86, 2.71, 0.15, 1.63, WALL_H); // Ducto sanitario NW Baño 1 (cap limpio sin z-fighting)

  // Norte Clóset Dorm 1 (Oeste hasta Ducto) + Sur Baño 1 (con vano puerta 4.28..5.08)
  addWall(wallsGroup, 0.00, 1.98, 1.63, 1.78);
  addWall(wallsGroup, 1.98, 4.30, 1.63, 1.78);
  addWall(wallsGroup, 4.18, 4.30, 1.78, 2.48); // Tabique 0.12 m costado Este clóset Dorm 1
  addDoor(wallsGroup, 5.05, 1.74, 0.72, Math.PI / 2); // Puerta B-P abre 90° Norte pegada muro Este

  // Muro Oeste exterior continuo (x = 0.00..0.15) con Puerta Principal Cedro + palanca (z = 12.00..12.90)
  addWall(wallsGroup, 0.00, 0.15, 1.63, 12.00);
  addDoor(wallsGroup, 0.15, 12.02, 0.88, 0, 2.08, true); // Puerta Principal Cedro abre 90° bajo muro Cocina
  addWall(wallsGroup, 0.00, 0.15, 12.90, 15.46);

  // Muro Sur exterior (z = 15.31..15.46)
  addWall(wallsGroup, 0.00, 5.20, 15.31, 15.46);

  // Fachada Este 100% Vista Parque (x = 5.08..5.20, z = 0.15..15.31) — 1:1 Acotado
  addWall(wallsGroup, 5.08, 5.20, 0.15, 0.55);
  addWindowSegment(wallsGroup, 5.08, 5.20, 0.55, 1.45, 1.55, WALL_H, 1);  // Ventana alta Baño 1 (0.90 m CAD)
  addWall(wallsGroup, 5.08, 5.20, 1.45, 3.05);                            // Muro + placa Norte Dorm 1
  addWindowSegment(wallsGroup, 5.08, 5.20, 3.05, 4.95, 0.85, WALL_H, 2);  // Ventana Sistema Nova Dorm 1 (1.90 m CAD)
  addWall(wallsGroup, 5.08, 5.20, 4.95, 6.45);                            // Tabique + placa Norte Dorm 2
  addWindowSegment(wallsGroup, 5.08, 5.20, 6.45, 7.80, 0.85, WALL_H, 2);  // Ventana Sistema Nova Dorm 2 (1.35 m CAD)
  addWall(wallsGroup, 5.08, 5.20, 7.80, 8.15);
  addWindowSegment(wallsGroup, 5.08, 5.20, 8.15, 9.05, 1.55, WALL_H, 1);  // Ventana alta Baño 2 (0.90 m CAD)
  addWall(wallsGroup, 5.08, 5.20, 9.05, 9.43);
  addCelosia(wallsGroup, 5.08, 5.20, 9.43, 11.84, 0.04, WALL_H);          // Celosía Aluminio Negro Lavandería-Cocina piso a techo
  addWall(wallsGroup, 5.08, 5.20, 11.84, 12.10);
  addWindowSegment(wallsGroup, 5.08, 5.20, 12.10, 15.15, 0.04, WALL_H, 3);// Mampara Piso-Techo Sistema Nova Sala-Comedor (3.05 m CAD)
  addWall(wallsGroup, 5.08, 5.20, 15.15, 15.31);

  // =========================================================================
  // 3. TABIQUES INTERIORES Y PUERTAS (100% ABIERTAS A 90°, CERO CHOQUES)
  // =========================================================================
  // Divisor Dorm 1 | Dorm 2 (pasillo Oeste libre x = 0.15..1.07 + tabique T invertida ┴)
  addWall(wallsGroup, 1.29, 5.08, 5.18, 5.30);
  addWall(wallsGroup, 1.29, 1.41, 5.30, 7.00);          // Tabique vertical Oeste Dorm 2 detrás clóset
  addWall(wallsGroup, 1.07, 2.01, 7.00, 7.12);          // Barra T invertida: mocheta Oeste + cierre Sur clóset Dorm 2
  addDoor(wallsGroup, 0.17, 7.08, 0.90, Math.PI / 2);   // Puerta ingreso Suite Dorm 1 abre 90° Norte pegada muro Oeste

  // Divisor Dorm 2 | Baño 2 + puerta Dorm 2 + caja B-2
  addWall(wallsGroup, 1.76, 5.08, 7.89, 8.01);          // Muro Norte B-2 / Sur Dorm 2 (alinea a muro Oeste B-2 1.76..1.88)
  addDoor(wallsGroup, 2.01, 7.84, 0.76, 0);             // Puerta Dorm 2 alineada a tip Este tabique T, abre 90° Este
  addWall(wallsGroup, 1.76, 1.88, 8.75, 9.43);          // Muro Oeste B-2 tramo Sur (vano puerta 8.01..8.75)
  addDoor(wallsGroup, 1.90, 8.04, 0.70, 0);             // Puerta B-2 abre 90° Este pegada muro Norte B-2

  // Caja Cocina - Lavandería (x = 1.35..5.08, z = 9.31..11.96)
  addWall(wallsGroup, 1.35, 5.08, 9.31, 9.43);          // Muro Norte Cocina / Sur B-2
  addWall(wallsGroup, 1.35, 1.47, 9.43, 10.30);         // Muro Oeste Cocina tramo Norte
  addWall(wallsGroup, 1.35, 1.47, 11.15, 11.96);        // Muro Oeste Cocina tramo Sur (vano puerta 10.30..11.15)
  addDoor(wallsGroup, 1.47, 11.16, 0.76, 0);            // Puerta Cocina abre 90° Este dentro de Cocina
  addWall(wallsGroup, 1.35, 5.08, 11.84, 11.96);        // Muro Sur Cocina / Norte Sala-Comedor

  // =========================================================================
  // 4. CLÓSETS MELAMINA BLANCA 18mm + TIRADORES ALUMINIO 3D (MEMORIA MIAMI)
  // =========================================================================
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

  addClosetMIAMI(furnitureGroup, 0.15, 4.18, 1.78, 2.38, "+Z", 7, 2.30); // Clóset Norte Dorm 1 (7 puertas)
  addClosetMIAMI(furnitureGroup, 1.41, 2.01, 5.30, 7.00, "+X", 3, 2.30); // Clóset Oeste Dorm 2 (3 puertas)

  // =========================================================================
  // 5. BAÑOS COMPLETOS (30×60 BLANCO + SARDINEL + DOBLE MAMPARA + LED)
  // =========================================================================
  // Baño 1 Principal (x = 2.71..5.08, z = 0.15..1.63)
  addWallTilePanel(wallsGroup, 2.71, 2.726, 0.02, WALL_H - 0.04, 0.15, 1.63, mats.bathWallTile, 1.20, 1.20); // Oeste (Ducto)
  addWallTilePanel(wallsGroup, 2.71, 5.08, 0.02, WALL_H - 0.04, 0.15, 0.166, mats.bathWallTile, 1.20, 1.20); // Norte
  addWallTilePanel(wallsGroup, 2.71, 4.28, 0.02, WALL_H - 0.04, 1.614, 1.63, mats.bathWallTile, 1.20, 1.20); // Sur (hasta puerta)
  addWallTilePanel(wallsGroup, 5.064, 5.08, 0.02, WALL_H - 0.04, 0.15, 0.55, mats.bathWallTile, 1.20, 1.20); // Este tramo Norte
  addWallTilePanel(wallsGroup, 5.064, 5.08, 0.02, 1.55, 0.55, 1.45, mats.bathWallTile, 1.20, 1.20);          // Este bajo ventana alta
  addWallTilePanel(wallsGroup, 5.064, 5.08, 0.02, WALL_H - 0.04, 1.45, 1.63, mats.bathWallTile, 1.20, 1.20); // Este tramo Sur
  addBox(furnitureGroup, 3.54, 3.62, 0.016, 0.095, 0.15, 1.63, mats.greyTile);                            // Sardinel B-P
  addDetailedShowerX(furnitureGroup, 3.58, 0.16, 1.62, 2.73, 0.89, "W");                                   // Doble mampara + regadera Oeste
  addDetailedToilet(furnitureGroup, 4.02, 0.458, 0);                                                       // Inodoro pegado muro Norte
  addDetailedVanity(furnitureGroup, 4.68, 0.37, 0.66, 0, true);                                            // Vanitorio + LED muro Norte

  // Baño 2 Secundario (x = 1.88..5.08, z = 8.01..9.31)
  addWallTilePanel(wallsGroup, 1.88, 5.08, 0.02, WALL_H - 0.04, 8.01, 8.026, mats.bathWallTile, 1.20, 1.20); // Norte
  addWallTilePanel(wallsGroup, 1.88, 5.08, 0.02, WALL_H - 0.04, 9.294, 9.31, mats.bathWallTile, 1.20, 1.20); // Sur
  addWallTilePanel(wallsGroup, 1.88, 1.896, 0.02, WALL_H - 0.04, 8.75, 9.31, mats.bathWallTile, 1.20, 1.20); // Oeste (tramo sólido)
  addWallTilePanel(wallsGroup, 5.064, 5.08, 0.02, WALL_H - 0.04, 8.01, 8.15, mats.bathWallTile, 1.20, 1.20); // Este ducha tramo Norte
  addWallTilePanel(wallsGroup, 5.064, 5.08, 0.02, 1.55, 8.15, 9.05, mats.bathWallTile, 1.20, 1.20);          // Este ducha bajo ventana alta
  addWallTilePanel(wallsGroup, 5.064, 5.08, 0.02, WALL_H - 0.04, 9.05, 9.31, mats.bathWallTile, 1.20, 1.20); // Este ducha tramo Sur
  addBox(furnitureGroup, 4.14, 4.22, 0.016, 0.095, 8.01, 9.31, mats.greyTile);                            // Sardinel B-2
  addDetailedShowerX(furnitureGroup, 4.18, 8.02, 9.30, 4.63, 8.03, "N");                                   // Doble mampara + regadera muro Norte
  addDetailedToilet(furnitureGroup, 3.45, 9.002, Math.PI);                                                 // Inodoro pegado muro Sur
  addDetailedVanity(furnitureGroup, 2.52, 9.07, 0.72, Math.PI, true);                                      // Vanitorio mueble roble B-2 + cuarzo + ovalín + LED muro Sur

  // =========================================================================
  // 6. COCINA & LAVANDERÍA (MEMORIA MIAMI: CERO MUEBLE ALTO SOBRE REFRI)
  // =========================================================================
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

  // Refrigerador Negro esquina NW Cocina (SIN mueble alto encima)
  addRefriNegra3D(furnitureGroup, 1.88, 9.78, 0, 0.72, 1.80, 0.64);

  // Mostrador Norte Cocina (x = 2.30..4.20, z = 9.43..10.03): Poza Inox 3D + Cuarzo blanco + Salpicadero 10.7x27 + Muebles altos blancos
  addLowerCabinetRow(furnitureGroup, 2.30, 4.20, 9.45, 10.03, 0.016, 0.86, "+Z", 4, 0, 0.20);
  addBox(furnitureGroup, 2.28, 3.01, 0.86, 0.90, 9.43, 10.05, mats.quartz);
  addBox(furnitureGroup, 3.49, 4.22, 0.86, 0.90, 9.43, 10.05, mats.quartz);
  addBox(furnitureGroup, 3.01, 3.49, 0.86, 0.90, 9.43, 9.54, mats.quartz);
  addBox(furnitureGroup, 3.01, 3.49, 0.86, 0.90, 9.94, 10.05, mats.quartz);
  addWallTilePanel(furnitureGroup, 2.28, 4.22, 0.90, 1.62, 9.43, 9.452, mats.subwayTile, 0.81, 0.856);
  addLavaderoInox3D(furnitureGroup, 3.25, 9.74, 0.90, 0, 0.48, 0.40, 0.17);
  addUpperCabinetRow(furnitureGroup, 2.30, 4.20, 9.45, 9.80, 1.56, WALL_H - 0.035, "+Z", 4);
  addBox(furnitureGroup, 2.32, 4.18, 1.545, 1.56, 9.46, 9.76, mats.warmLed);

  // Mostrador Sur Cocina (x = 1.55..4.15, z = 11.24..11.84): Encimera Gas FDV 4 hornillas + Campana FDV + Nicho Microondas + Muebles altos
  addLowerCabinetRow(furnitureGroup, 1.55, 4.15, 11.24, 11.83, 0.016, 0.86, "-Z", 5, 1);
  addBox(furnitureGroup, 1.53, 4.17, 0.86, 0.90, 11.22, 11.84, mats.quartz);
  addWallTilePanel(furnitureGroup, 1.53, 4.17, 0.90, 1.62, 11.818, 11.84, mats.subwayTile, 0.81, 0.856);
  addEncimeraGasFDV60(furnitureGroup, 2.85, 11.53, 0.90, Math.PI);
  addUpperCabinetRow(furnitureGroup, 1.55, 2.55, 11.48, 11.83, 1.56, WALL_H - 0.035, "-Z", 2);
  addUpperCabinetRow(furnitureGroup, 2.55, 3.15, 11.48, 11.83, 1.70, WALL_H - 0.035, "-Z", 2);
  addCampanaFDVClass60(furnitureGroup, 2.85, 11.83, 1.56, Math.PI);
  addNichoMicroondas3D(furnitureGroup, 3.15, 4.15, 11.48, 11.83, 1.56, WALL_H - 0.035, "-Z");
  addBox(furnitureGroup, 1.57, 2.53, 1.545, 1.56, 11.52, 11.82, mats.warmLed);

  // Sector Lavandería Este frente a Celosía: Lavarropa Trébol Amazonas 2.0 (Norte) + 1 Lavadora carga frontal (Sur)
  addLavarropaAmazonas3D(furnitureGroup, 4.70, 9.74, 0);
  addBox(furnitureGroup, 4.38, 5.02, 0.02, 0.86, 11.18, 11.80, mats.darkFrame);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.04, 18), mats.blackGlass);
  drum.rotation.x = Math.PI / 2;
  drum.position.set(px(4.70), 0.48, pz(11.17));
  furnitureGroup.add(drum);
  const drumRing = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.02, 8, 20), mats.chrome);
  drumRing.position.set(px(4.70), 0.48, pz(11.16));
  furnitureGroup.add(drumRing);

  // =========================================================================
  // 7. SALA - COMEDOR (x = 0.15..5.08, z = 11.96..15.31)
  // =========================================================================
  // Comedor redondo 4 sillas (Oeste Sala, z = 13.72)
  const dtX = 1.48, dtZ = 13.72;
  addDetailedDiningTable(furnitureGroup, dtX, dtZ, 0.50, true);
  for (let c = 0; c < 4; c++) {
    const a = (Math.PI / 4) + (c * Math.PI) / 2;
    const cx = dtX + Math.cos(a) * 0.58;
    const cz = dtZ + Math.sin(a) * 0.58;
    addDetailedDiningChair(furnitureGroup, cx, cz, Math.atan2(-(dtX - cx), -(dtZ - cz)));
  }

  // Sala (Este junto a mampara): Mueble TV muro Norte (z = 11.96), Sofá muro Sur (z = 15.31), Alfombra, Mesa de Centro, Poltrona y Planta
  addDetailedTVConsole(furnitureGroup, 3.85, 12.19, 1.38, 0);
  addBox(furnitureGroup, 2.55, 4.92, 0.015, 0.024, 12.75, 14.98, mats.rug);
  addDetailedSofa(furnitureGroup, 3.88, 14.84, 1.82, 0.82, 0); // Respaldo contra Sur (z=15.31), mira hacia TV Norte (-Z)
  addDetailedCoffeeTable(furnitureGroup, 3.88, 13.72, 0.44, 0.26, 0.36);
  addDetailedArmchair(furnitureGroup, 2.75, 13.55, -Math.PI * 0.58);
  addDetailedPlant(furnitureGroup, 4.78, 12.35, 0.62, 0.02);

  // =========================================================================
  // 8. DORMITORIOS (CAMAS ACOLCHADAS REALISTAS 3D — 1:1 ACOTADO A-203)
  // =========================================================================
  // Dormitorio 2 (cama 1.25 x 1.92 m, cabecera al Norte z=5.30, velador lado Este interior)
  addBox(furnitureGroup, 2.95, 4.82, 0.015, 0.024, 5.40, 7.65, mats.rug);
  addDetailedBed(furnitureGroup, 3.88, 6.34, 1.25, 1.92, Math.PI, "left");

  // Dormitorio Principal (Queen 1.56 x 1.96 m, cabecera al Sur z=5.18, 2 veladores)
  addBox(furnitureGroup, 1.40, 4.20, 0.015, 0.024, 2.85, 5.05, mats.rug);
  addDetailedBed(furnitureGroup, 2.80, 4.12, 1.56, 1.96, 0, "both");

  // =========================================================================
  // 8B. ZÓCALOS OFICIALES MEMORIA MIAMI (1 mm FUERA DE MURO, CERO Z-FIGHTING, CERO CRUCES)
  // =========================================================================
  // Dormitorio 1
  addZocalo(wallsGroup, 0.151, 0.165, 2.38, 6.16, 0.07, mats.zocaloSPC);   // Oeste Dorm 1 (desde clóset Norte hasta hoja puerta abierta 90°)
  addZocalo(wallsGroup, 4.301, 4.315, 1.78, 2.495, 0.07, mats.zocaloSPC);  // Cara Este tabique clóset Dorm 1
  addZocalo(wallsGroup, 4.18, 4.301, 2.481, 2.495, 0.07, mats.zocaloSPC);  // Remate Sur tabique clóset Dorm 1
  addZocalo(wallsGroup, 4.165, 4.179, 2.38, 2.495, 0.07, mats.zocaloSPC);  // Cara Oeste saliente tabique clóset Dorm 1
  addZocalo(wallsGroup, 5.065, 5.079, 1.78, 5.18, 0.07, mats.zocaloSPC);   // Este Dorm 1 completo (incluye nicho ingreso B-P y bajo ventana)
  addZocalo(wallsGroup, 1.29, 5.065, 5.165, 5.179, 0.07, mats.zocaloSPC);  // Sur Dorm 1 (muro divisor con Dorm 2; paso Oeste 0.15..1.29 libre)

  // Pasillo Oeste + Acceso Dorm 2 (tabique T invertida ┴) + Caja B-2 / Cocina
  addZocalo(wallsGroup, 0.151, 0.165, 7.10, 12.00, 0.07, mats.zocaloSPC);  // Oeste Pasillo (sur de puerta Dorm 1 hasta puerta Cedro)
  addZocalo(wallsGroup, 1.275, 1.289, 5.18, 7.00, 0.07, mats.zocaloSPC);   // Este Pasillo (cara Oeste tabique vertical Dorm 2)
  addZocalo(wallsGroup, 1.07, 1.275, 6.985, 6.999, 0.07, mats.zocaloSPC);  // Cara Norte mocheta T Oeste
  addZocalo(wallsGroup, 1.055, 1.069, 6.985, 7.135, 0.07, mats.zocaloSPC); // Punta Oeste tabique T
  addZocalo(wallsGroup, 1.07, 2.01, 7.121, 7.135, 0.07, mats.zocaloSPC);   // Cara Sur tabique T entrada Dorm 2
  addZocalo(wallsGroup, 1.745, 1.759, 8.75, 9.31, 0.07, mats.zocaloSPC);   // Exterior Oeste B-2 tramo sólido Sur de puerta (termina en retorno 9.31)
  addZocalo(wallsGroup, 1.35, 1.745, 9.295, 9.309, 0.07, mats.zocaloSPC);  // Retorno pasillo hacia Cocina Norte
  addZocalo(wallsGroup, 1.335, 1.349, 9.295, 10.30, 0.07, mats.zocaloSPC); // Exterior Oeste Cocina (Norte puerta Cocina)
  addZocalo(wallsGroup, 1.335, 1.349, 11.15, 11.960, 0.07, mats.zocaloSPC);// Exterior Oeste Cocina (Sur puerta Cocina)

  // Dormitorio 2
  addZocalo(wallsGroup, 2.01, 5.065, 5.301, 5.315, 0.07, mats.zocaloSPC);  // Norte Dorm 2 (desde clóset Oeste)
  addZocalo(wallsGroup, 5.065, 5.079, 5.30, 7.89, 0.07, mats.zocaloSPC);   // Este Dorm 2 (bajo ventana Dorm 2)
  addZocalo(wallsGroup, 2.01, 5.065, 7.875, 7.889, 0.07, mats.zocaloSPC);  // Sur Dorm 2 (puerta en z=7.84 queda libre)

  // Sala - Comedor (CERO cruce en mampara z = 12.10..15.15 ni puerta principal z = 12.00..12.90)
  addZocalo(wallsGroup, 0.151, 0.165, 12.90, 15.295, 0.07, mats.zocaloSPC);// Oeste Sala (sur puerta principal)
  addZocalo(wallsGroup, 0.151, 5.079, 15.295, 15.309, 0.07, mats.zocaloSPC);// Sur Sala
  addZocalo(wallsGroup, 1.335, 5.065, 11.961, 11.975, 0.07, mats.zocaloSPC);// Norte Sala (muro TV)
  addZocalo(wallsGroup, 5.065, 5.079, 11.961, 12.10, 0.07, mats.zocaloSPC); // Este Sala tramo Norte (antes mampara)
  addZocalo(wallsGroup, 5.065, 5.079, 15.15, 15.295, 0.07, mats.zocaloSPC); // Este Sala tramo Sur (después mampara)

  // Cocina-Lavandería Cerámico Marfil h = 10 cm (tramos libres)
  addZocalo(wallsGroup, 1.471, 1.485, 9.43, 10.30, 0.10, mats.zocaloMarfil);
  addZocalo(wallsGroup, 4.20, 5.08, 9.431, 9.445, 0.10, mats.zocaloMarfil);
  addZocalo(wallsGroup, 4.15, 5.08, 11.825, 11.839, 0.10, mats.zocaloMarfil);

  // =========================================================================
  // 9. TECHO TRASLÚCIDO OPCIONAL & RÓTULOS CAD
  // =========================================================================
  addBox(roofGroup, 1.86, 5.20, WALL_H + 0.01, WALL_H + 0.09, 0.00, 1.63, mats.roofGlass);
  addBox(roofGroup, 0.00, 5.20, WALL_H + 0.01, WALL_H + 0.09, 1.63, 15.46, mats.roofGlass);

  const roomLabels = [
    ["BAÑO PRINCIPAL", "2.35 × 1.48 m", 3.90, 1.75, 0.90],
    ["DORM. PRINCIPAL", "4.93 × 2.80 m", 2.65, 1.75, 3.85],
    ["DORM. 2", "3.07 × 2.59 m", 3.45, 1.75, 6.60],
    ["BAÑO 2", "3.20 × 1.30 m", 3.45, 1.75, 8.65],
    ["COCINA - LAV", "3.61 × 2.41 m", 3.25, 1.75, 10.65],
    ["SALA - COMEDOR", "4.93 × 3.35 m", 2.65, 1.85, 13.70],
  ];
  for (const [t, d, lx, ly, lz] of roomLabels) {
    const sp = makeRoomLabelSprite(THREE, t, d);
    sp.position.set(px(lx), ly, pz(lz));
    labelsGroup.add(sp);
  }

  root.add(level1Group);

  let mode = "full";
  let labelsEnabled = true;
  let riseActive = false;
  let riseElapsed = 0;
  const RISE_DURATION = 1.15;

  function easeOutCubic(t) {
    const c = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - c, 3);
  }

  function playRiseAnimation() {
    riseActive = true;
    riseElapsed = 0;
    level1Group.scale.y = 0.015;
    syncLabelsVisibility();
  }

  function syncLabelsVisibility() {
    labelsGroup.visible = labelsEnabled && !riseActive;
  }

  function setMode(nextMode) {
    mode = nextMode || "full";
    riseActive = false;
    level1Group.scale.y = 1.0;
    if (mode === "full") {
      wallsGroup.scale.y = 1.0;
      furnitureGroup.visible = true;
    } else if (mode === "low") {
      wallsGroup.scale.y = 0.52;
      furnitureGroup.visible = true;
    } else if (mode === "walls") {
      wallsGroup.scale.y = 1.0;
      furnitureGroup.visible = false;
    }
    syncLabelsVisibility();
  }

  function updateAnimation(dt) {
    if (!riseActive) return;
    riseElapsed += dt;
    const p = easeOutCubic(riseElapsed / RISE_DURATION);
    level1Group.scale.y = 0.015 + 0.985 * p;
    if (riseElapsed >= RISE_DURATION) {
      riseActive = false;
      level1Group.scale.y = 1.0;
      syncLabelsVisibility();
    }
  }

  function setLabelsVisible(visible) {
    labelsEnabled = Boolean(visible);
    syncLabelsVisibility();
  }

  function setRoofVisible(visible) {
    roofGroup.visible = Boolean(visible);
  }

  syncLabelsVisibility();

  return {
    root,
    level1Group,
    wallsGroup,
    furnitureGroup,
    roofGroup,
    labelsGroup,
    setMode,
    getMode: () => mode,
    playRiseAnimation,
    updateAnimation,
    setLabelsVisible,
    setRoofVisible,
    dims: {
      width: 5.20,
      mainWidth: 5.20,
      length: 15.46,
      wallHeight: WALL_H,
      centerX: CX,
      centerZ: CZ,
    },
  };
}
