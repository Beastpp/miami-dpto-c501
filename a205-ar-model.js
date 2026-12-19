import { createProFurniture } from './ar-furniture-pro.js?v=2';

/**
 * Dpto. A-205 Flat (3 Dorm · 2.5 Baños · 91.81 m² · Típico A-205 / A-305 / A-405)
 * Modelo 3D Arquitectónico CAD-Exacto 1:1 (Proyecto MIAMI · Torre A · Kendall)
 * Dimensiones verificadas contra Planos acotados A-205, A-305, A-405.pdf:
 *   X: Oeste (0.00, Cocina + 3 Balcones Vista Calle) -> Este (7.05, B-2 + B-P)
 *   Z: Norte (0.00, Cocina + B-V) -> Sur (14.55, Dorm Principal)
 *   Y: Altura (0.00 piso acabado; 2.49 altura corte muros)
 */

const CX = 3.525;
const CZ = 7.275;
const WALL_H = 2.49;

function makeCanvasTex(width, height, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement("canvas"); c.width = width; c.height = height;
  drawFn(c.getContext("2d"), width, height); return { canvas: c, repeatX, repeatY };
}

function buildTextures(THREE) {
  const toTex = (spec, srgb = true) => {
    const tex = new THREE.CanvasTexture(spec.canvas);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(spec.repeatX, spec.repeatY);
    if (srgb && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true; return tex;
  };
  const rugSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#c8c4bd"; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) { ctx.fillStyle = (y % 6 === 0) ? "rgba(92,86,80,0.12)" : "rgba(255,254,250,0.12)"; ctx.fillRect(0, y, w, 1.5); }
    for (let x = 0; x < w; x += 4) { ctx.fillStyle = (x % 8 === 0) ? "rgba(84,78,72,0.09)" : "rgba(255,254,250,0.09)"; ctx.fillRect(x, 0, 1.5, h); }
  }, 2, 2);
  const subwaySpec = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#eae6df"; ctx.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows, cols = 3, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const y = r * rh, off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) { const x = c * cw + off, v = 232 + ((r * 3 + c * 5 + 10) % 7); ctx.fillStyle = `rgb(${v},${v - 2},${v - 5})`; ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4); }
    }
    ctx.strokeStyle = "#79838f"; ctx.lineWidth = 4;
    for (let r = 0; r <= rows; r++) { const y = r * rh; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); if (r < rows) { const off = (r % 2) * (cw * 0.5); for (let c = 0; c <= cols; c++) { const x = (c * cw + off) % w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rh); ctx.stroke(); } } }
  }, 1, 1);
  const bathTile30x60Spec = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#e5e3de"; ctx.fillRect(0, 0, w, h);
    const rows = 4, rh = h / rows, cols = 2, cw = w / cols;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const v = 228 + ((r + c) % 2) * 4; ctx.fillStyle = `rgb(${v},${v},${v - 3})`; ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4); }
    ctx.strokeStyle = "#7c8692"; ctx.lineWidth = 4;
    for (let r = 0; r <= rows; r++) { ctx.beginPath(); ctx.moveTo(0, r * rh); ctx.lineTo(w, r * rh); ctx.stroke(); }
    for (let c = 0; c <= cols; c++) { ctx.beginPath(); ctx.moveTo(c * cw, 0); ctx.lineTo(c * cw, h); ctx.stroke(); }
  }, 1, 1);
  const woodMelSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#8a603c"; ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) { const t = 122 + ((x * 13) % 24); ctx.fillStyle = `rgb(${t}, ${Math.round(t * 0.69)}, ${Math.round(t * 0.44)})`; ctx.fillRect(x, 0, 4, h); }
    ctx.strokeStyle = "rgba(58,36,18,0.22)"; ctx.lineWidth = 1;
    for (let g = 0; g < 18; g++) { const gx = (g * 15) % w; ctx.beginPath(); ctx.moveTo(gx, 0); ctx.bezierCurveTo(gx + 3, h * 0.35, gx - 3, h * 0.7, gx, h); ctx.stroke(); }
  }, 2, 1);
  function loadPhotoTex(url) {
    const tex = new THREE.TextureLoader().load(url);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace; return tex;
  }
  return {
    woodMap: loadPhotoTex('./tex-spc-oak-miami.jpg?v=1'),
    greyTileMap: loadPhotoTex('./tex-porcelanato-gris-60x60.jpg?v=1'),
    ivoryTileMap: loadPhotoTex('./tex-ceramico-marfil-60x60.jpg?v=1'),
    rugMap: toTex(rugSpec), subwayMap: toTex(subwaySpec), bathWallMap: toTex(bathTile30x60Spec), woodMelMap: toTex(woodMelSpec),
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
    glass: new THREE.MeshPhysicalMaterial({ color: 0xc2e0f0, transparent: true, opacity: 0.26, roughness: 0.05, metalness: 0.12, side: THREE.DoubleSide }),
    novaSeam: new THREE.MeshStandardMaterial({ color: 0xf0f6fa, transparent: true, opacity: 0.52, roughness: 0.1, metalness: 0.22 }),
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
    roofGlass: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.38, roughness: 0.5, metalness: 0.05 }),
  };
}

function makeRoomLabelSprite(THREE, title, dim) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 148;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(15, 23, 36, 0.88)"; ctx.beginPath(); ctx.roundRect(14, 14, 484, 120, 26); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = "#e6b85c"; ctx.stroke();
  ctx.fillStyle = "#f8fafc"; ctx.font = "700 38px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(title, 256, 56);
  if (dim) { ctx.fillStyle = "#ffd87a"; ctx.font = "600 30px system-ui, -apple-system, sans-serif"; ctx.fillText(dim, 256, 102); }
  const tex = new THREE.CanvasTexture(c); if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(1.55, 0.45, 1); sp.renderOrder = 20; return sp;
}

export function createA205FlatModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group(); root.name = "A205_Flat_Root";
  const level1Group = new THREE.Group(); level1Group.name = "Planta_A205";
  const wallsGroup = new THREE.Group(); wallsGroup.name = "Muros_A205"; level1Group.add(wallsGroup);
  const furnitureGroup = new THREE.Group(); furnitureGroup.name = "Mobiliario_A205"; level1Group.add(furnitureGroup);
  const roofGroup = new THREE.Group(); roofGroup.name = "Techo_A205"; roofGroup.visible = false; level1Group.add(roofGroup);
  const labelsGroup = new THREE.Group(); labelsGroup.name = "Cotas_A205"; level1Group.add(labelsGroup);

  const px = (x) => x - CX;
  const pz = (z) => z - CZ;

  const { addDetailedSofa, addDetailedArmchair, addDetailedDiningChair, addDetailedDiningTable, addDetailedCoffeeTable, addDetailedTVConsole, addDetailedBed, addDetailedToilet, addDetailedPlant } = createProFurniture(THREE, mats, px, pz);

  function addBox(parent, x0, x1, y0, y1, z0, z1, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.005, x1 - x0), Math.max(0.005, y1 - y0), Math.max(0.005, z1 - z0)), mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh); return mesh;
  }
  function addFloorBox(parent, x0, x1, y0, y1, z0, z1, mat, tileW = 2.40, tileD = 2.40) {
    const geo = new THREE.BoxGeometry(Math.max(0.005, x1 - x0), Math.max(0.005, y1 - y0), Math.max(0.005, z1 - z0));
    const uv = geo.attributes.uv;
    uv.setXY(8, x0 / tileW, z0 / tileD); uv.setXY(9, x1 / tileW, z0 / tileD);
    uv.setXY(10, x0 / tileW, z1 / tileD); uv.setXY(11, x1 / tileW, z1 / tileD); uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh); return mesh;
  }
  function addZocalo(parent, x0, x1, z0, z1, h = 0.07, mat = mats.zocaloSPC) {
    addBox(parent, x0, x1, 0.014, 0.014 + h, z0, z1, mat);
    addBox(parent, x0, x1, 0.014 + h, 0.014 + h + 0.007, z0, z1, mat === mats.zocaloSPC ? mats.darkWood : mats.cabinetGap);
  }
  function addWall(parent, x0, x1, z0, z1, height = WALL_H, yBase = 0) {
    const capH = 0.035;
    if (height > capH) { addBox(parent, x0, x1, yBase, yBase + height - capH, z0, z1, mats.wallBody); addBox(parent, x0, x1, yBase + height - capH, yBase + height, z0, z1, mats.wallCap); }
    else addBox(parent, x0, x1, yBase, yBase + height, z0, z1, mats.wallCap);
  }
  function addWindowSegment(parent, x0, x1, z0, z1, sillH, topH = WALL_H, panes = 3, isMampara = false) {
    if (sillH > 0.02) addWall(parent, x0, x1, z0, z1, sillH, 0);
    if (topH - sillH <= 0.05) return;
    const isNS = (x1 - x0) < (z1 - z0), cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
    const isFullHeight = sillH <= 0.15 && (topH - sillH) > 1.80, railY0 = 0.93, railY1 = 1.02;
    if (isNS) {
      addBox(parent, cx - 0.026, cx + 0.026, sillH, sillH + 0.032, z0, z1, mats.novaRail);
      addBox(parent, cx - 0.026, cx + 0.026, topH - 0.04, topH, z0, z1, mats.novaRail);
      addBox(parent, cx - 0.026, cx + 0.026, sillH, topH, z0, z0 + 0.022, mats.novaRail);
      addBox(parent, cx - 0.026, cx + 0.026, sillH, topH, z1 - 0.022, z1, mats.novaRail);
      if (isFullHeight && !isMampara) {
        addBox(parent, cx - 0.038, cx + 0.038, railY0, railY1, z0, z1, mats.novaRail);
        addBox(parent, cx - 0.008, cx + 0.008, sillH + 0.032, railY0, z0 + 0.022, z1 - 0.022, mats.glass);
        for (let i = 0; i < panes; i++) {
          const za = z0 + 0.022 + ((z1 - z0 - 0.044) * i) / panes, zb = z0 + 0.022 + ((z1 - z0 - 0.044) * (i + 1)) / panes, off = (i % 2 === 0) ? -0.009 : 0.009;
          addBox(parent, cx + off - 0.005, cx + off + 0.005, railY1, topH - 0.04, za, zb, mats.glass);
        }
        for (let i = 1; i < panes; i++) {
          const mz = z0 + ((z1 - z0) * i) / panes;
          addBox(parent, cx - 0.012, cx + 0.012, sillH + 0.032, railY0, mz - 0.004, mz + 0.004, mats.novaSeam);
          addBox(parent, cx - 0.015, cx + 0.015, railY1, topH - 0.04, mz - 0.004, mz + 0.004, mats.novaSeam);
        }
      } else {
        for (let i = 0; i < panes; i++) {
          const za = z0 + 0.022 + ((z1 - z0 - 0.044) * i) / panes, zb = z0 + 0.022 + ((z1 - z0 - 0.044) * (i + 1)) / panes, off = (i % 2 === 0) ? -0.008 : 0.008;
          addBox(parent, cx + off - 0.005, cx + off + 0.005, sillH + 0.032, topH - 0.04, za, zb, mats.glass);
        }
        for (let i = 1; i < panes; i++) { const mz = z0 + ((z1 - z0) * i) / panes; addBox(parent, cx - 0.014, cx + 0.014, sillH + 0.032, topH - 0.04, mz - 0.004, mz + 0.004, mats.novaSeam); }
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
      for (let i = 0; i < panes; i++) {
        const xa = x0 + 0.022 + ((x1 - x0 - 0.044) * i) / panes, xb = x0 + 0.022 + ((x1 - x0 - 0.044) * (i + 1)) / panes, off = (i % 2 === 0) ? -0.008 : 0.008;
        addBox(parent, xa, xb, sillH + 0.032, topH - 0.04, cz + off - 0.005, cz + off + 0.005, mats.glass);
      }
    }
  }
  function addBalconyRailingZ(parent, x0, x1, z0, z1) {
    const cx = (x0 + x1) * 0.5;
    addBox(parent, x0, x1, 0.00, 0.14, z0, z1, mats.wallBody);
    addBox(parent, cx - 0.010, cx + 0.010, 0.14, 1.01, z0 + 0.01, z1 - 0.01, mats.glass);
    addBox(parent, cx - 0.022, cx + 0.022, 1.01, 1.05, z0, z1, mats.novaRail);
  }
  // Celosía de aluminio negro piso-a-techo (Lavandería sin vidrio, según CAD y fachada)
  function addCelosia(parent, x0, x1, z0, z1, y0 = 0.04, y1 = WALL_H) {
    const cx = (x0 + x1) * 0.5;
    addBox(parent, cx - 0.04, cx + 0.04, y0, y1, z0, z0 + 0.04, mats.darkFrame);
    addBox(parent, cx - 0.04, cx + 0.04, y0, y1, z1 - 0.04, z1, mats.darkFrame);
    addBox(parent, cx - 0.04, cx + 0.04, y0, y0 + 0.04, z0, z1, mats.darkFrame);
    addBox(parent, cx - 0.04, cx + 0.04, y1 - 0.04, y1, z0, z1, mats.darkFrame);
    const slats = 18;
    for (let i = 1; i < slats; i++) {
      const sy = y0 + ((y1 - y0) * i) / slats;
      addBox(parent, cx - 0.035, cx + 0.035, sy - 0.018, sy + 0.018, z0 + 0.04, z1 - 0.04, mats.darkFrame);
    }
  }
  function addWallTilePanel(parent, x0, x1, y0, y1, z0, z1, mat, tileW = 0.81, tileH = 0.856) {
    const w = Math.max(0.005, x1 - x0), h = Math.max(0.005, y1 - y0), d = Math.max(0.005, z1 - z0);
    const geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv, uZ = d / tileW, vY = h / tileH, uX = w / tileW;
    for (const base of [0, 4]) { uv.setXY(base, 0, vY); uv.setXY(base + 1, uZ, vY); uv.setXY(base + 2, 0, 0); uv.setXY(base + 3, uZ, 0); }
    for (const base of [16, 20]) { uv.setXY(base, 0, vY); uv.setXY(base + 1, uX, vY); uv.setXY(base + 2, 0, 0); uv.setXY(base + 3, uX, 0); }
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, mat); mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5)); parent.add(mesh); return mesh;
  }
  function addDoor(parent, hx, hz, width, angleRad, height = 2.08, isMain = false) {
    const pivot = new THREE.Group(); pivot.position.set(px(hx), 0, pz(hz)); pivot.rotation.y = angleRad;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.042), isMain ? mats.cedarWood : mats.glossWhiteDoor);
    leaf.position.set(width * 0.5, height * 0.5, 0); pivot.add(leaf);
    if (isMain) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.026, 0.085), mats.chrome); h.position.set(width - 0.09, 0.98, 0); pivot.add(h); }
    else for (const sz of [-0.042, 0.042]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), mats.chrome); k.position.set(width - 0.09, 0.96, sz); pivot.add(k); }
    parent.add(pivot);
  }
  function placeGroup(parent, x, y, z, rotY = 0) { const g = new THREE.Group(); g.position.set(px(x), y, pz(z)); g.rotation.y = rotY; parent.add(g); return g; }
  function addPart(parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (rx || ry || rz) m.rotation.set(rx, ry, rz); parent.add(m); return m; }

  function addDetailedVanity(parent, cx, cz, width, rotY = 0) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    addPart(g, new THREE.BoxGeometry(width, 0.54, 0.42), mats.oakWood, 0, 0.47, 0);
    addPart(g, new THREE.BoxGeometry(width + 0.02, 0.04, 0.44), mats.quartz, 0, 0.76, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.016, 10, 24), mats.porcelain);
    rim.rotation.x = Math.PI / 2; rim.scale.set(1.20, 0.86, 1); rim.position.set(0, 0.786, 0.025); g.add(rim);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.022, 22), mats.porcelainInner);
    inner.scale.set(1.18, 1, 0.84); inner.position.set(0, 0.775, 0.025); g.add(inner);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.024, 0.01, 14), mats.chrome, 0, 0.785, -0.15);
    addPart(g, new THREE.CylinderGeometry(0.015, 0.017, 0.13, 14), mats.chrome, 0, 0.85, -0.15);
    addPart(g, new THREE.BoxGeometry(width * 0.86, 0.76, 0.025), mats.warmLed, 0, 1.48, -0.205);
    addPart(g, new THREE.BoxGeometry(width * 0.82, 0.72, 0.03), mats.mirrorGlass, 0, 1.48, -0.195);
    return g;
  }
  function addLavaderoInox3D(parent, cx, cz, yTop, rotY = 0, wL = 0.48, wD = 0.40, depth = 0.17) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    const rimW = 0.022, inW = wL - rimW * 2, inD = wD - rimW * 2, t = 0.008;
    addPart(g, new THREE.BoxGeometry(wL, 0.008, rimW), mats.inoxSatin, 0, 0.004, -(inD + rimW) * 0.5);
    addPart(g, new THREE.BoxGeometry(wL, 0.008, rimW), mats.inoxSatin, 0, 0.004,  (inD + rimW) * 0.5);
    addPart(g, new THREE.BoxGeometry(rimW, 0.008, inD), mats.inoxSatin, -(inW + rimW) * 0.5, 0.004, 0);
    addPart(g, new THREE.BoxGeometry(rimW, 0.008, inD), mats.inoxSatin,  (inW + rimW) * 0.5, 0.004, 0);
    addPart(g, new THREE.BoxGeometry(inW, 0.008, inD), mats.inoxSinkInner, 0, -depth + 0.004, 0);
    addPart(g, new THREE.BoxGeometry(inW + t * 2, depth, t), mats.inoxSinkInner, 0, -depth * 0.5 + 0.002, -inD * 0.5);
    addPart(g, new THREE.BoxGeometry(inW + t * 2, depth, t), mats.inoxSinkInner, 0, -depth * 0.5 + 0.002,  inD * 0.5);
    addPart(g, new THREE.BoxGeometry(t, depth, inD), mats.inoxSinkInner, -inW * 0.5, -depth * 0.5 + 0.002, 0);
    addPart(g, new THREE.BoxGeometry(t, depth, inD), mats.inoxSinkInner,  inW * 0.5, -depth * 0.5 + 0.002, 0);
    const fz = -(wD * 0.5 + 0.042);
    addPart(g, new THREE.CylinderGeometry(0.020, 0.022, 0.105, 16), mats.chrome, 0, 0.058, fz);
    const neckCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.10, fz), new THREE.Vector3(0, 0.26, fz), new THREE.Vector3(0, 0.34, fz + 0.08), new THREE.Vector3(0, 0.28, fz + 0.18), new THREE.Vector3(0, 0.23, fz + 0.19)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 20, 0.010, 10, false), mats.chrome));
    return g;
  }
  function addEncimeraGasFDV60(parent, cx, cz, yTop, rotY = 0) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.60, 0.018, 0.51), mats.blackGlass, 0, 0.009, 0);
    for (const [bx, bz, r] of [[-0.145, 0.065, 0.06], [-0.145, -0.125, 0.042], [0.145, -0.125, 0.042], [0.145, 0.065, 0.032]]) {
      addPart(g, new THREE.CylinderGeometry(r * 0.92, r, 0.016, 16), mats.burnerAlum, bx, 0.024, bz);
      addPart(g, new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.008, 16), mats.castIron, bx, 0.034, bz);
      addPart(g, new THREE.BoxGeometry(0.22, 0.012, 0.014), mats.castIron, bx, 0.042, bz - 0.095);
      addPart(g, new THREE.BoxGeometry(0.22, 0.012, 0.014), mats.castIron, bx, 0.042, bz + 0.095);
    }
    return g;
  }
  function addLavarropaAmazonas3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const W = 0.56, D = 0.54, yBase = 0.56, yRim = 0.85, wallT = 0.042;
    addPart(g, new THREE.BoxGeometry(0.24, 0.03, 0.24), mats.porcelain, 0, 0.015, -0.04);
    addPart(g, new THREE.CylinderGeometry(0.095, 0.115, 0.55, 16), mats.porcelain, 0, 0.295, -0.04);
    addPart(g, new THREE.BoxGeometry(W, 0.065, D), mats.porcelain, 0, yBase + 0.032, 0);
    addPart(g, new THREE.BoxGeometry(wallT, yRim - yBase, D), mats.porcelain, -W * 0.5 + wallT * 0.5, (yBase + yRim) * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(wallT, yRim - yBase, D), mats.porcelain,  W * 0.5 - wallT * 0.5, (yBase + yRim) * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(W - wallT * 2, yRim - yBase, wallT), mats.porcelain, 0, (yBase + yRim) * 0.5,  D * 0.5 - wallT * 0.5);
    addPart(g, new THREE.BoxGeometry(W - wallT * 2, yRim - yBase, 0.095), mats.porcelain, 0, (yBase + yRim) * 0.5, -D * 0.5 + 0.0475);
    addPart(g, new THREE.BoxGeometry(W - wallT * 2, 0.012, 0.24), mats.porcelainInner, 0, yBase + 0.068, -0.055);
    const slope = new THREE.Mesh(new THREE.BoxGeometry(W - wallT * 2 - 0.004, 0.024, 0.25), mats.porcelainInner);
    slope.position.set(0, 0.725, 0.12); slope.rotation.x = -0.68; g.add(slope);
    const fz = -D * 0.5 + 0.068;
    addPart(g, new THREE.CylinderGeometry(0.017, 0.019, 0.085, 14), mats.chrome, 0, yRim + 0.048, fz);
    const lCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, yRim + 0.08, fz), new THREE.Vector3(0, yRim + 0.22, fz), new THREE.Vector3(0, yRim + 0.23, fz + 0.12), new THREE.Vector3(0, yRim + 0.18, fz + 0.15)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lCurve, 18, 0.0095, 10, false), mats.chrome));
    return g;
  }
  function addDetailedShowerZ(parent, zGlass, x0, x1, showerWallX, showerWallZ, wallSide = "E") {
    const midX = (x0 + x1) * 0.5;
    addBox(parent, x0 + 0.01, midX - 0.01, 0.02, 2.02, zGlass - 0.012, zGlass + 0.012, mats.glass);
    addBox(parent, midX + 0.01, x1 - 0.01, 0.02, 2.02, zGlass - 0.012, zGlass + 0.012, mats.glass);
    addBox(parent, x0, x1, 2.00, 2.04, zGlass - 0.02, zGlass + 0.02, mats.chrome);
    addBox(parent, midX - 0.015, midX + 0.015, 0.02, 2.02, zGlass - 0.02, zGlass + 0.02, mats.chrome);
    addBox(parent, midX + 0.10, midX + 0.13, 0.96, 1.18, zGlass - 0.04, zGlass + 0.04, mats.chrome);
    const rotY = wallSide === "W" ? Math.PI / 2 : wallSide === "E" ? -Math.PI / 2 : wallSide === "S" ? Math.PI : 0;
    const sg = placeGroup(parent, showerWallX, 0.02, showerWallZ, rotY);
    addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0, 2.02, 0.15, Math.PI / 2, 0, 0);
    addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0, 1.98, 0.29);
    const drainX = wallSide === "E" ? showerWallX - 0.36 : showerWallX + 0.36;
    addPart(parent, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, px(drainX), 0.03, pz(showerWallZ));
  }
  function addUpperCabinetRow(parent, x0, x1, z0, z1, y0, y1, faceDir, numDoors) {
    const gap = 0.008, doorT = 0.020, span = x1 - x0, doors = numDoors || Math.max(1, Math.round(span / 0.40)), step = span / doors;
    if (faceDir === "+Z") {
      addBox(parent, x0, x1, y0, y1, z0, z1 - doorT - 0.006, mats.closetWhite);
      addBox(parent, x0 + 0.005, x1 - 0.005, y0 + 0.005, y1 - 0.005, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      for (let i = 0; i < doors; i++) addBox(parent, x0 + i * step + gap * 0.5, x0 + (i + 1) * step - gap * 0.5, y0 + 0.004, y1 - 0.004, z1 - doorT, z1, mats.cabinetWhiteDoor);
    } else if (faceDir === "-Z") {
      addBox(parent, x0, x1, y0, y1, z0 + doorT + 0.006, z1, mats.closetWhite);
      addBox(parent, x0 + 0.005, x1 - 0.005, y0 + 0.005, y1 - 0.005, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) addBox(parent, x0 + i * step + gap * 0.5, x0 + (i + 1) * step - gap * 0.5, y0 + 0.004, y1 - 0.004, z0, z0 + doorT, mats.cabinetWhiteDoor);
    }
  }
  function addLowerCabinetRow(parent, x0, x1, z0, z1, yBottom, yTop, faceDir, numDoors, drawerIdx = -1, topDrop = 0) {
    const gap = 0.008, doorT = 0.020, toeH = 0.095, golaH = 0.028, doorY0 = yBottom + toeH, doorY1 = yTop - golaH, bodyY1 = yTop - topDrop;
    const span = x1 - x0, doors = numDoors || Math.max(1, Math.round(span / 0.48)), step = span / doors;
    if (faceDir === "+Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0, z1 - 0.06, mats.darkWood);
      addBox(parent, x0, x1, doorY0, bodyY1, z0, z1 - doorT - 0.006, mats.woodMelamine);
      if (topDrop > 0) { addBox(parent, x0, x0 + 0.02, bodyY1, yTop, z0, z1 - doorT - 0.006, mats.woodMelamine); addBox(parent, x1 - 0.02, x1, bodyY1, yTop, z0, z1 - doorT - 0.006, mats.woodMelamine); }
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      addBox(parent, x0, x1, doorY1, yTop, z1 - doorT - 0.015, z1 - 0.004, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5, xb = x0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) { const h3 = (doorY1 - doorY0) / 3; for (let d = 0; d < 3; d++) addBox(parent, xa, xb, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, z1 - doorT, z1, mats.woodMelamine); }
        else addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z1 - doorT, z1, mats.woodMelamine);
      }
    } else if (faceDir === "-Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0 + 0.06, z1, mats.darkWood);
      addBox(parent, x0, x1, doorY0, bodyY1, z0 + doorT + 0.006, z1, mats.woodMelamine);
      if (topDrop > 0) { addBox(parent, x0, x0 + 0.02, bodyY1, yTop, z0 + doorT + 0.006, z1, mats.woodMelamine); addBox(parent, x1 - 0.02, x1, bodyY1, yTop, z0 + doorT + 0.006, z1, mats.woodMelamine); }
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      addBox(parent, x0, x1, doorY1, yTop, z0 + 0.004, z0 + doorT + 0.015, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5, xb = x0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) { const h3 = (doorY1 - doorY0) / 3; for (let d = 0; d < 3; d++) addBox(parent, xa, xb, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, z0, z0 + doorT, mats.woodMelamine); }
        else addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z0, z0 + doorT, mats.woodMelamine);
      }
    }
  }
  function addCampanaFDVClass60(parent, wallX, wallZ, yBottom, rotY = 0) {
    const g = placeGroup(parent, wallX, yBottom, wallZ, rotY);
    const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(0.49, 0); shape.lineTo(0.49, 0.04); shape.lineTo(0.34, 0.14); shape.lineTo(0, 0.14); shape.closePath();
    const eg = new THREE.ExtrudeGeometry(shape, { depth: 0.60, bevelEnabled: false }); eg.rotateY(-Math.PI / 2); eg.translate(0.30, 0, 0);
    g.add(new THREE.Mesh(eg, mats.inoxSatin));
    addPart(g, new THREE.BoxGeometry(0.52, 0.006, 0.32), mats.darkFrame, 0, -0.002, 0.27);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed, -0.17, -0.002, 0.07);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed,  0.17, -0.002, 0.07);
    return g;
  }
  function addClosetMIAMI(parent, x0, x1, z0, z1, faceDir, doors, yTop = 2.30) {
    const doorT = 0.018, span = z1 - z0, step = span / doors;
    const drawHandle = (uPos) => {
      const y0 = 0.94, y1 = 1.36, p1a = 0.99, p1b = 1.006, p2a = 1.294, p2b = 1.310;
      if (faceDir === "+X") {
        addBox(parent, x1 + 0.001, x1 + 0.027, p1a, p1b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x1 + 0.001, x1 + 0.027, p2a, p2b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x1 + 0.028, x1 + 0.044, y0, y1, uPos - 0.008, uPos + 0.008, mats.aluminumHandle);
      } else if (faceDir === "-X") {
        addBox(parent, x0 - 0.027, x0 - 0.001, p1a, p1b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x0 - 0.027, x0 - 0.001, p2a, p2b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x0 - 0.044, x0 - 0.028, y0, y1, uPos - 0.008, uPos + 0.008, mats.aluminumHandle);
      }
    };
    const handlePosForDoor = (i, u0, u1) => (i % 2 === 0 ? (i + 1 < doors ? u1 - 0.048 : u0 + 0.048) : u0 + 0.048);
    if (faceDir === "+X") {
      addBox(parent, x0, x1 - doorT - 0.006, 0.015, yTop, z0, z1, mats.closetWhite);
      addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, 0.065, yTop - 0.004, z0 + 0.004, z1 - 0.004, mats.cabinetGap);
      addBox(parent, x1 - doorT - 0.005, x1 - 0.012, 0.015, 0.064, z0, z1, mats.closetWhite);
      for (let i = 0; i < doors; i++) {
        const u0 = z0 + i * step + (i === 0 ? 0.002 : 0.003), u1 = z0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
        addBox(parent, x1 - doorT, x1, 0.066, yTop - 0.003, u0, u1, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    } else if (faceDir === "-X") {
      addBox(parent, x0 + doorT + 0.006, x1, 0.015, yTop, z0, z1, mats.closetWhite);
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, 0.065, yTop - 0.004, z0 + 0.004, z1 - 0.004, mats.cabinetGap);
      addBox(parent, x0 + 0.012, x0 + doorT + 0.005, 0.015, 0.064, z0, z1, mats.closetWhite);
      for (let i = 0; i < doors; i++) {
        const u0 = z0 + i * step + (i === 0 ? 0.002 : 0.003), u1 = z0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
        addBox(parent, x0, x0 + doorT, 0.066, yTop - 0.003, u0, u1, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    }
  }
  function addRefriNegra3D(parent, cx, cz, rotY = 0, W = 0.72, H = 1.80, D = 0.64) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const bodyD = D - 0.055, doorT = 0.048, fz = D * 0.5 - doorT * 0.5;
    addPart(g, new THREE.BoxGeometry(W, H, bodyD), mats.blackFridge, 0, H * 0.5, -0.027);
    const upH = H - 0.63, doorW = (W - 0.016) * 0.5;
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge, -(doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge,  (doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(W, 0.57, doorT), mats.blackFridge, 0, 0.325, fz);
    const hZ = D * 0.5 + 0.022;
    for (const sx of [-0.045, 0.045]) addPart(g, new THREE.CylinderGeometry(0.009, 0.009, 0.54, 10), mats.blackFridgeHandle, sx, 1.14, hZ);
    addPart(g, new THREE.CylinderGeometry(0.009, 0.009, W * 0.68, 10), mats.blackFridgeHandle, 0, 0.535, hZ, 0, 0, Math.PI / 2);
    return g;
  }
  function addNichoMicroondas3D(parent, x0, x1, z0, z1, y0, yTop, faceDir) {
    const nichoH = 0.40, yMid = y0 + nichoH, t = 0.020;
    addBox(parent, x0, x1, y0, y0 + t, z0, z1, mats.closetWhite);
    addBox(parent, x0, x1, yMid - t, yMid, z0, z1, mats.closetWhite);
    addBox(parent, x0, x0 + t, y0 + t, yMid - t, z0, z1, mats.closetWhite);
    addBox(parent, x1 - t, x1, y0 + t, yMid - t, z0, z1, mats.closetWhite);
    const bz0 = faceDir === "+Z" ? z0 : z1 - t;
    addBox(parent, x0 + t, x1 - t, y0 + t, yMid - t, bz0, bz0 + t, mats.closetWhite);
    const mwW = (x1 - x0) - 0.085, mwD = (z1 - z0) - 0.035, mwH = 0.295;
    const cx = (x0 + x1) * 0.5, cz = faceDir === "+Z" ? (z1 - mwD * 0.5 - 0.008) : (z0 + mwD * 0.5 + 0.008);
    const mg = placeGroup(parent, cx, y0 + t, cz, faceDir === "+Z" ? 0 : Math.PI);
    addPart(mg, new THREE.BoxGeometry(mwW, mwH, mwD), mats.blackFridge, 0, mwH * 0.5, 0);
    addPart(mg, new THREE.BoxGeometry(mwW * 0.68, mwH * 0.78, 0.014), mats.blackGlass, -mwW * 0.12, mwH * 0.5, mwD * 0.5 + 0.004);
    addPart(mg, new THREE.BoxGeometry(0.012, mwH * 0.66, 0.022), mats.chrome, mwW * 0.23, mwH * 0.5, mwD * 0.5 + 0.012);
    addPart(mg, new THREE.BoxGeometry(0.055, 0.016, 0.014), mats.warmLed, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.006);
    addUpperCabinetRow(parent, x0, x1, z0, z1, yMid, yTop, faceDir, 2);
  }
  function addWasher3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.018, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.60, 0.84, 0.58), mats.closetWhite, 0, 0.42, 0);
    addPart(g, new THREE.BoxGeometry(0.60, 0.03, 0.58), mats.quartz, 0, 0.845, 0);
    addPart(g, new THREE.CylinderGeometry(0.20, 0.20, 0.04, 20), mats.blackGlass, 0, 0.44, 0.29, Math.PI / 2, 0, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.02, 8, 20), mats.chrome); ring.position.set(0, 0.44, 0.305); g.add(ring);
    addPart(g, new THREE.BoxGeometry(0.56, 0.09, 0.02), mats.darkFrame, 0, 0.77, 0.292);
    return g;
  }

  // =========================================================================
  // 1. LOSA BASE Y PISOS ACABADOS (1:1 CAD A-205 · 7.05 × 14.55 m)
  // =========================================================================
  addBox(level1Group, 0.00, 5.82, -0.14, 0.00, 0.00, 12.68, mats.slabEdge);
  addBox(level1Group, 0.00, 5.55, -0.14, 0.00, 12.68, 14.55, mats.slabEdge);
  addBox(level1Group, 5.62, 7.05, -0.14, 0.00, 6.75, 9.52, mats.slabEdge);
  addBox(level1Group, 5.62, 6.45, -0.14, 0.00, 9.52, 10.05, mats.slabEdge);
  addBox(level1Group, 5.62, 7.05, -0.14, 0.00, 10.05, 12.68, mats.slabEdge);

  // SPC Roble Natural (sin superposiciones con cocina/baños/balcones)
  addFloorBox(level1Group, 4.36, 5.65, 0.00, 0.014, 2.10, 2.48, mats.woodFloor, 2.40, 2.16);  // Foyer ingreso
  addFloorBox(level1Group, 0.90, 5.65, 0.00, 0.014, 2.48, 12.68, mats.woodFloor, 2.40, 2.16); // Sala + Dorm 3 + Dorm 2 + Pasillo
  addFloorBox(level1Group, 0.90, 5.40, 0.00, 0.014, 12.68, 14.38, mats.woodFloor, 2.40, 2.16);// Dorm Principal
  addFloorBox(level1Group, 0.14, 0.90, 0.00, 0.014, 5.92, 6.90, mats.woodFloor, 2.40, 2.16);  // Clóset W Dorm 3
  addFloorBox(level1Group, 0.14, 0.90, 0.00, 0.014, 10.42, 11.55, mats.woodFloor, 2.40, 2.16);// Clóset W Dorm 2
  addFloorBox(level1Group, 0.14, 0.90, 0.00, 0.014, 13.50, 14.38, mats.woodFloor, 2.40, 2.16);// Clóset W Dorm 1

  // Balcones Oeste + Baños (Porcelanato Gris 60x60)
  addFloorBox(level1Group, 0.08, 0.90, 0.002, 0.014, 2.62, 5.80, mats.greyTile, 2.40, 2.40);
  addFloorBox(level1Group, 0.08, 0.90, 0.002, 0.014, 7.02, 10.30, mats.greyTile, 2.40, 2.40);
  addFloorBox(level1Group, 0.08, 0.90, 0.002, 0.014, 11.68, 13.38, mats.greyTile, 2.40, 2.40);
  addFloorBox(level1Group, 4.36, 5.65, 0.002, 0.020, 0.42, 1.98, mats.greyTile, 2.40, 2.40);  // B-V
  addFloorBox(level1Group, 5.62, 6.90, 0.002, 0.020, 6.88, 9.38, mats.greyTile, 2.40, 2.40);  // B-2
  addFloorBox(level1Group, 5.62, 6.90, 0.002, 0.020, 10.18, 12.55, mats.greyTile, 2.40, 2.40);// B-P

  // Cocina-Lavandería (Cerámico Marfil 60x60)
  addFloorBox(level1Group, 0.14, 4.24, 0.002, 0.020, 0.18, 2.48, mats.ivoryTile, 2.40, 2.40);

  // =========================================================================
  // 2. MUROS, TABIQUES, DUCTOS, BALCONES Y VENTANAS SISTEMA NOVA
  // =========================================================================
  addWall(wallsGroup, 0.00, 5.82, 0.00, 0.18);                        // Norte estructural
  addCelosia(wallsGroup, 0.00, 0.14, 0.18, 2.37, 0.04, WALL_H);     // Celosía aluminio negro piso-a-techo Lavandería (2.19 m CAD, sin vidrio)
  addWall(wallsGroup, 0.00, 0.14, 2.37, 2.62);                        // Pilastra estructural Sur Lavandería (0.25 m CAD)
  addWall(wallsGroup, 0.00, 3.48, 2.48, 2.62);                        // Sur Cocina (vano puerta 3.48..4.24)
  addWall(wallsGroup, 4.24, 4.36, 0.18, 2.55);                        // Cocina / B-V
  addWall(wallsGroup, 4.36, 5.65, 0.18, 0.42);                        // Muro cierre Norte Ducto B-V (sólido en esquina exterior)
  addWall(wallsGroup, 4.36, 4.55, 0.42, 0.54);
  addWindowSegment(wallsGroup, 4.55, 5.45, 0.42, 0.54, 1.65, WALL_H, 1); // Ventana alta B-V a ducto
  addWall(wallsGroup, 5.45, 5.65, 0.42, 0.54);
  addWall(wallsGroup, 4.24, 4.92, 1.98, 2.10);                        // Sur B-V (vano puerta x=4.92..5.65)
  addWall(wallsGroup, 5.65, 5.82, 0.18, 2.15);                        // Este B-V
  addWall(wallsGroup, 5.65, 5.82, 3.12, 6.85);                        // Este Sala/Hall (vano puerta ingreso z=2.15..3.12)

  // Balcón 1 (Sala)
  addBalconyRailingZ(wallsGroup, 0.02, 0.10, 2.62, 5.80);
  addWindowSegment(wallsGroup, 0.90, 0.98, 2.62, 5.80, 0.04, WALL_H, 3, true);
  addWall(wallsGroup, 0.00, 4.66, 5.80, 5.92);                        // Sala / Dorm 3

  // Balcón 2 (Dorm 3 + Dorm 2)
  addWall(wallsGroup, 0.00, 0.14, 5.92, 7.02);
  addWall(wallsGroup, 0.00, 0.98, 6.90, 7.02);
  addBalconyRailingZ(wallsGroup, 0.02, 0.10, 7.02, 10.30);
  addWindowSegment(wallsGroup, 0.90, 0.98, 7.02, 8.66, 0.04, WALL_H, 2, true); // Mampara Dorm 3
  addWall(wallsGroup, 0.80, 1.55, 8.66, 8.86);                        // Columna estructural Oeste divisor D3/D2
  addWall(wallsGroup, 1.55, 4.66, 8.70, 8.82);                        // Divisor Dorm 3 / Dorm 2 hasta x=4.66
  addWindowSegment(wallsGroup, 0.90, 0.98, 8.86, 10.30, 0.04, WALL_H, 2, true);// Mampara Dorm 2
  addWall(wallsGroup, 0.00, 0.98, 10.30, 10.42);
  addWall(wallsGroup, 0.00, 0.14, 10.42, 11.68);
  addWall(wallsGroup, 0.00, 4.66, 11.55, 11.68);                      // Divisor Dorm 2 / Dorm 1

  // Balcón 3 (Dorm 1)
  addBalconyRailingZ(wallsGroup, 0.02, 0.10, 11.68, 13.38);
  addWindowSegment(wallsGroup, 0.90, 0.98, 11.68, 13.38, 0.04, WALL_H, 2, true);
  addWall(wallsGroup, 0.00, 0.98, 13.38, 13.50);
  addWall(wallsGroup, 0.00, 0.14, 13.38, 14.55);
  addWall(wallsGroup, 0.00, 5.55, 14.38, 14.55);                      // Sur estructural
  addWall(wallsGroup, 5.40, 5.55, 12.68, 14.55);                      // Este Dorm 1
  addWall(wallsGroup, 4.78, 5.55, 12.55, 12.68);                      // Tapa Norte clóset Este Dorm 1

  // Tabiques Clósets Este Dorm 3 y Dorm 2 (puertas en x=4.60, z=7.72..8.70 y 8.82..9.55)
  addWall(wallsGroup, 4.54, 4.66, 5.92, 7.72);
  addWall(wallsGroup, 3.94, 4.66, 7.62, 7.72);
  addWall(wallsGroup, 4.54, 4.66, 9.55, 11.55);
  addWall(wallsGroup, 3.94, 4.66, 9.55, 9.65);
  addWall(wallsGroup, 4.66, 4.82, 9.55, 9.67);                        // Mocheta Oeste puerta suite corredor

  // Baños Este B-2 + Ducto + B-P (B-2 ducha Norte, puerta SW; B-P puerta NW, ducha Sur)
  addWall(wallsGroup, 5.52, 7.05, 6.75, 6.88);
  addWall(wallsGroup, 6.90, 7.05, 6.88, 9.52);
  addWall(wallsGroup, 5.52, 5.64, 6.88, 8.56);                        // Oeste B-2 (vano puerta z=8.56..9.38)
  addWall(wallsGroup, 5.52, 5.68, 9.38, 9.52);
  addWindowSegment(wallsGroup, 5.68, 6.32, 9.38, 9.52, 1.65, WALL_H, 1); // Ventana alta B-2 a ducto
  addWall(wallsGroup, 6.32, 7.05, 9.38, 9.52);
  addWall(wallsGroup, 5.52, 5.64, 9.52, 10.05);                       // Oeste ducto (soporta puerta suite corredor!)
  addWall(wallsGroup, 6.20, 6.45, 9.52, 10.05);                       // Placa estructural Este ducto (hueco central 5.64..6.20)
  addWall(wallsGroup, 5.52, 5.68, 10.05, 10.18);
  addWindowSegment(wallsGroup, 5.68, 6.32, 10.05, 10.18, 1.65, WALL_H, 1); // Ventana alta B-P a ducto
  addWall(wallsGroup, 6.32, 7.05, 10.05, 10.18);
  addWall(wallsGroup, 6.90, 7.05, 10.18, 12.68);
  addWall(wallsGroup, 5.52, 5.64, 10.98, 12.68);                      // Oeste B-P (vano puerta z=10.18..10.98)
  addWall(wallsGroup, 5.52, 7.05, 12.55, 12.68);

  // =========================================================================
  // 3. PUERTAS ABIERTAS 90° AL RAS DE SU MURO (1:1 ACOTADO A-205)
  // =========================================================================
  addDoor(wallsGroup, 5.65, 2.15, 0.88, Math.PI, 2.08, true);         // Ingreso Cedro: bisagra Norte, abre Oeste sobre muro B-V
  addDoor(wallsGroup, 5.60, 1.98, 0.64, Math.PI / 2);                 // B-V: bisagra Este, abre Norte dentro B-V
  addDoor(wallsGroup, 4.22, 2.48, 0.78, Math.PI / 2);                 // Cocina: bisagra Este, abre Norte al ras muro Cocina/B-V
  addDoor(wallsGroup, 4.60, 8.66, 0.78, Math.PI);                     // Dorm 3: bisagra Sur-Este, abre Oeste al ras divisor D3/D2
  addDoor(wallsGroup, 4.60, 8.86, 0.78, Math.PI);                     // Dorm 2: bisagra Norte-Este, abre Oeste al ras divisor D3/D2
  addDoor(wallsGroup, 5.495, 9.52, 0.70, -Math.PI / 2);                // Suite Dorm 1 corredor: bisagra Norte ducto, abre Sur sobre muro ducto
  addDoor(wallsGroup, 5.64, 9.34, 0.68, 0);                           // B-2: bisagra Sur, abre Este al ras muro Sur B-2
  addDoor(wallsGroup, 5.64, 10.22, 0.68, 0);                          // B-P: bisagra Norte, abre Este al ras muro Norte B-P

  // =========================================================================
  // 4. COCINA-LAV + B-V + SALA + DORMS 3/2/1 + B-2 + B-P
  // =========================================================================
  // Cocina - Lavandería (cero mueble alto sobre refri)
  addWasher3D(furnitureGroup, 0.54, 0.54, 0);
  addLowerCabinetRow(furnitureGroup, 1.04, 3.42, 0.18, 0.80, 0.016, 0.86, "+Z", 5, 1);
  addBox(furnitureGroup, 1.02, 3.44, 0.86, 0.90, 0.18, 0.82, mats.quartz);
  addWallTilePanel(furnitureGroup, 1.02, 3.44, 0.90, 1.62, 0.18, 0.202, mats.subwayTile, 0.81, 0.856);
  addEncimeraGasFDV60(furnitureGroup, 2.28, 0.50, 0.90, 0);
  addUpperCabinetRow(furnitureGroup, 1.04, 1.98, 0.18, 0.52, 1.56, WALL_H - 0.035, "+Z", 2);
  addUpperCabinetRow(furnitureGroup, 1.98, 2.58, 0.18, 0.52, 1.70, WALL_H - 0.035, "+Z", 2);
  addCampanaFDVClass60(furnitureGroup, 2.28, 0.18, 1.56, 0);
  addNichoMicroondas3D(furnitureGroup, 2.58, 3.42, 0.18, 0.52, 1.56, WALL_H - 0.035, "+Z");
  addBox(furnitureGroup, 1.06, 1.96, 1.545, 1.56, 0.20, 0.50, mats.warmLed);
  addRefriNegra3D(furnitureGroup, 3.84, 0.54, 0, 0.72, 1.80, 0.64);

  addLavarropaAmazonas3D(furnitureGroup, 0.54, 2.12, Math.PI);
  addLowerCabinetRow(furnitureGroup, 1.04, 3.38, 1.86, 2.46, 0.016, 0.86, "-Z", 4, 0, 0.20);
  addBox(furnitureGroup, 1.02, 1.86, 0.86, 0.90, 1.84, 2.48, mats.quartz);
  addBox(furnitureGroup, 2.38, 3.40, 0.86, 0.90, 1.84, 2.48, mats.quartz);
  addBox(furnitureGroup, 1.86, 2.38, 0.86, 0.90, 1.84, 1.96, mats.quartz);
  addBox(furnitureGroup, 1.86, 2.38, 0.86, 0.90, 2.36, 2.48, mats.quartz);
  addWallTilePanel(furnitureGroup, 1.02, 3.40, 0.90, 1.62, 2.458, 2.48, mats.subwayTile, 0.81, 0.856);
  addLavaderoInox3D(furnitureGroup, 2.12, 2.16, 0.90, Math.PI, 0.48, 0.40, 0.17);
  addUpperCabinetRow(furnitureGroup, 1.04, 3.38, 2.14, 2.46, 1.56, WALL_H - 0.035, "-Z", 4);
  addBox(furnitureGroup, 1.06, 3.36, 1.545, 1.56, 2.16, 2.44, mats.warmLed);

  // Baño de Visita (B-V)
  addWallTilePanel(wallsGroup, 4.36, 4.376, 0.02, WALL_H - 0.04, 0.54, 1.98, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 4.36, 5.65, 0.02, 1.65, 0.54, 0.556, mats.bathWallTile, 1.20, 1.20);
  addDetailedToilet(furnitureGroup, 4.68, 0.84, Math.PI / 2);
  addDetailedVanity(furnitureGroup, 4.58, 1.48, 0.66, Math.PI / 2);

  // Sala - Comedor
  const dtX = 4.62, dtZ = 4.35;
  addDetailedDiningTable(furnitureGroup, dtX, dtZ, 0.50, true);
  for (let c = 0; c < 4; c++) {
    const a = (Math.PI / 4) + (c * Math.PI) / 2;
    const cx = dtX + Math.cos(a) * 0.58, cz = dtZ + Math.sin(a) * 0.58;
    addDetailedDiningChair(furnitureGroup, cx, cz, Math.atan2(-(dtX - cx), -(dtZ - cz)));
  }
  addBox(furnitureGroup, 1.18, 3.65, 0.015, 0.024, 3.12, 5.38, mats.rug);
  addDetailedTVConsole(furnitureGroup, 2.38, 2.86, 1.38, 0);
  addDetailedSofa(furnitureGroup, 2.38, 5.32, 1.78, 0.82, 0);
  addDetailedCoffeeTable(furnitureGroup, 2.38, 4.18, 0.44, 0.26, 0.36);
  addDetailedArmchair(furnitureGroup, 3.38, 4.12, Math.PI * 0.48);
  addDetailedPlant(furnitureGroup, 1.25, 2.95, 0.58, 0.02);

  // Dormitorio 3 (doble clóset W y E)
  addClosetMIAMI(furnitureGroup, 0.16, 0.88, 5.94, 6.88, "+X", 2, 2.30);
  addClosetMIAMI(furnitureGroup, 3.94, 4.52, 5.96, 7.60, "-X", 3, 2.30);
  addBox(furnitureGroup, 1.48, 3.45, 0.015, 0.024, 6.20, 8.20, mats.rug);
  addDetailedBed(furnitureGroup, 2.42, 6.94, 1.25, 1.92, Math.PI, "right");

  // Dormitorio 2 (doble clóset W y E)
  addClosetMIAMI(furnitureGroup, 0.16, 0.88, 10.44, 11.53, "+X", 2, 2.30);
  addClosetMIAMI(furnitureGroup, 3.94, 4.52, 9.67, 11.52, "-X", 3, 2.30);
  addBox(furnitureGroup, 1.48, 3.45, 0.015, 0.024, 9.20, 11.20, mats.rug);
  addDetailedBed(furnitureGroup, 2.42, 10.50, 1.25, 1.92, 0, "right");

  // Dormitorio Principal (doble clóset W y E + Queen cabecera Sur)
  addClosetMIAMI(furnitureGroup, 0.16, 0.88, 13.52, 14.36, "+X", 2, 2.30);
  addClosetMIAMI(furnitureGroup, 4.78, 5.38, 12.70, 14.36, "-X", 3, 2.30);
  addBox(furnitureGroup, 1.55, 4.25, 0.015, 0.024, 12.05, 14.15, mats.rug);
  addDetailedBed(furnitureGroup, 2.90, 13.34, 1.56, 1.96, 0, "both");

  // Baño 2 (Ducha Norte con regadera muro sólido Este x=6.88, Toilet medio, Vanity SE)
  addWallTilePanel(wallsGroup, 5.64, 5.656, 0.02, WALL_H - 0.04, 6.88, 8.56, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 6.884, 6.90, 0.02, WALL_H - 0.04, 6.88, 9.38, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 5.64, 6.90, 0.02, WALL_H - 0.04, 6.88, 6.896, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 5.64, 6.90, 0.02, 1.65, 9.364, 9.38, mats.bathWallTile, 1.20, 1.20);
  addBox(furnitureGroup, 5.64, 6.90, 0.016, 0.095, 7.64, 7.72, mats.greyTile);
  addDetailedShowerZ(furnitureGroup, 7.68, 5.64, 6.90, 6.88, 7.28, "E");
  addDetailedToilet(furnitureGroup, 6.59, 8.15, -Math.PI / 2);
  addDetailedVanity(furnitureGroup, 6.66, 8.95, 0.66, -Math.PI / 2);

  // Baño Principal B-P (Vanity NE, Toilet medio, Ducha Sur con regadera muro sólido Este x=6.88)
  addWallTilePanel(wallsGroup, 5.64, 5.656, 0.02, WALL_H - 0.04, 10.98, 12.55, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 6.884, 6.90, 0.02, WALL_H - 0.04, 10.18, 12.55, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 5.64, 6.90, 0.02, 1.65, 10.18, 10.196, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 5.64, 6.90, 0.02, WALL_H - 0.04, 12.534, 12.55, mats.bathWallTile, 1.20, 1.20);
  addDetailedVanity(furnitureGroup, 6.66, 10.60, 0.66, -Math.PI / 2);
  addDetailedToilet(furnitureGroup, 6.59, 11.34, -Math.PI / 2);
  addBox(furnitureGroup, 5.64, 6.90, 0.016, 0.095, 11.71, 11.79, mats.greyTile);
  addDetailedShowerZ(furnitureGroup, 11.75, 5.64, 6.90, 6.88, 12.15, "E");

  // =========================================================================
  // 5. ZÓCALOS OFICIALES (CERO Z-FIGHTING, SIN CRUCES EN PUERTAS NI BAÑOS)
  // =========================================================================
  addZocalo(wallsGroup, 4.36, 4.92, 2.101, 2.115, 0.07, mats.zocaloSPC);   // Norte Foyer tramo sólido
  addZocalo(wallsGroup, 0.98, 3.48, 2.621, 2.635, 0.07, mats.zocaloSPC);   // Norte Sala tramo sólido
  addZocalo(wallsGroup, 5.635, 5.649, 3.12, 6.88, 0.07, mats.zocaloSPC);   // Este Sala-Pasillo
  addZocalo(wallsGroup, 0.98, 4.66, 5.785, 5.799, 0.07, mats.zocaloSPC);   // Sur Sala
  addZocalo(wallsGroup, 0.98, 3.94, 5.921, 5.935, 0.07, mats.zocaloSPC);   // Norte Dorm 3
  addZocalo(wallsGroup, 3.94, 4.54, 7.721, 7.735, 0.07, mats.zocaloSPC);   // Retorno Sur clóset D3
  addZocalo(wallsGroup, 0.98, 1.55, 8.645, 8.659, 0.07, mats.zocaloSPC);   // Sur Dorm 3 (borde columna Oeste)
  addZocalo(wallsGroup, 1.55, 4.54, 8.685, 8.699, 0.07, mats.zocaloSPC);   // Sur Dorm 3
  addZocalo(wallsGroup, 4.661, 4.675, 5.92, 7.72, 0.07, mats.zocaloSPC);   // Exterior Pasillo clóset D3
  addZocalo(wallsGroup, 0.98, 1.55, 8.861, 8.875, 0.07, mats.zocaloSPC);   // Norte Dorm 2 (borde columna Oeste)
  addZocalo(wallsGroup, 1.55, 4.54, 8.821, 8.835, 0.07, mats.zocaloSPC);   // Norte Dorm 2
  addZocalo(wallsGroup, 3.94, 4.54, 9.535, 9.549, 0.07, mats.zocaloSPC);   // Retorno Norte clóset D2
  addZocalo(wallsGroup, 0.98, 3.94, 11.535, 11.549, 0.07, mats.zocaloSPC); // Sur Dorm 2
  addZocalo(wallsGroup, 4.661, 4.675, 9.55, 11.55, 0.07, mats.zocaloSPC);  // Exterior Pasillo clóset D2
  addZocalo(wallsGroup, 5.505, 5.519, 9.38, 10.18, 0.07, mats.zocaloSPC);  // Exterior Oeste ducto B-2/B-P
  addZocalo(wallsGroup, 5.505, 5.519, 10.98, 12.55, 0.07, mats.zocaloSPC); // Exterior Oeste B-P
  addZocalo(wallsGroup, 0.98, 4.66, 11.681, 11.695, 0.07, mats.zocaloSPC); // Norte Dorm 1
  addZocalo(wallsGroup, 4.78, 5.40, 12.535, 12.549, 0.07, mats.zocaloSPC); // Retorno Norte clóset E D1
  addZocalo(wallsGroup, 0.98, 4.78, 14.365, 14.379, 0.07, mats.zocaloSPC); // Sur Dorm 1
  addZocalo(wallsGroup, 4.225, 4.239, 0.18, 2.48, 0.10, mats.zocaloMarfil);// Cocina Este

  // =========================================================================
  // 6. TECHO TRASLÚCIDO OPCIONAL & RÓTULOS CAD
  // =========================================================================
  addBox(roofGroup, 0.00, 5.82, WALL_H + 0.01, WALL_H + 0.09, 0.00, 12.68, mats.roofGlass);
  addBox(roofGroup, 0.00, 5.55, WALL_H + 0.01, WALL_H + 0.09, 12.68, 14.55, mats.roofGlass);
  addBox(roofGroup, 5.62, 7.05, WALL_H + 0.01, WALL_H + 0.09, 6.75, 12.68, mats.roofGlass);

  for (const [t, d, lx, ly, lz] of [
    ["COCINA - LAV", "4.07 × 2.30 m", 2.25, 1.75, 1.35],
    ["BAÑO VISITA", "1.97 × 1.25 m", 5.00, 1.75, 1.20],
    ["SALA - COMEDOR", "4.73 × 3.18 m", 3.25, 1.85, 4.25],
    ["DORM. 3", "2.98 × 2.83 m", 2.55, 1.75, 7.35],
    ["BAÑO 2", "2.54 × 1.07 m", 6.28, 1.75, 8.15],
    ["DORM. 2", "2.88 × 2.73 m", 2.55, 1.75, 10.20],
    ["BAÑO PRINCIPAL", "2.33 × 1.20 m", 6.28, 1.75, 11.40],
    ["DORM. PRINCIPAL", "3.69 × 3.15 m", 2.95, 1.75, 13.05],
  ]) {
    const sp = makeRoomLabelSprite(THREE, t, d); sp.position.set(px(lx), ly, pz(lz)); labelsGroup.add(sp);
  }

  root.add(level1Group);
  let mode = "full", labelsEnabled = true, riseActive = false, riseElapsed = 0;
  const RISE_DURATION = 1.15;
  const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
  const syncLabelsVisibility = () => { labelsGroup.visible = labelsEnabled && !riseActive; };
  function playRiseAnimation() { riseActive = true; riseElapsed = 0; level1Group.scale.y = 0.015; syncLabelsVisibility(); }
  function setMode(nextMode) {
    mode = nextMode || "full"; riseActive = false; level1Group.scale.y = 1.0;
    if (mode === "full") { wallsGroup.scale.y = 1.0; furnitureGroup.visible = true; }
    else if (mode === "low") { wallsGroup.scale.y = 0.52; furnitureGroup.visible = true; }
    else if (mode === "walls") { wallsGroup.scale.y = 1.0; furnitureGroup.visible = false; }
    syncLabelsVisibility();
  }
  function updateAnimation(dt) {
    if (!riseActive) return; riseElapsed += dt; const p = easeOutCubic(riseElapsed / RISE_DURATION);
    level1Group.scale.y = 0.015 + 0.985 * p;
    if (riseElapsed >= RISE_DURATION) { riseActive = false; level1Group.scale.y = 1.0; syncLabelsVisibility(); }
  }
  syncLabelsVisibility();
  return {
    root, level1Group, wallsGroup, furnitureGroup, roofGroup, labelsGroup,
    setMode, getMode: () => mode, playRiseAnimation, updateAnimation,
    setLabelsVisible: (v) => { labelsEnabled = Boolean(v); syncLabelsVisibility(); },
    setRoofVisible: (v) => { roofGroup.visible = Boolean(v); },
    dims: { width: 7.05, mainWidth: 7.05, length: 14.55, wallHeight: WALL_H, centerX: CX, centerZ: CZ },
  };
}
