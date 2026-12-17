import { createProFurniture } from './ar-furniture-pro.js?v=2';

/**
 * Dpto. A-201 Flat (3 Dorm · 2.5 Baños · 87.82 m² · Típico A-201 / A-301 / A-401)
 * Modelo 3D Arquitectónico CAD-Exacto 1:1 (Proyecto MIAMI · Torre A · Kendall)
 * Dimensiones verificadas contra Planos acotados A-201, A-301, A-401.pdf:
 *   X: Oeste (0.00, 3 Balcones Vista Calle + Cocina) -> Este (7.23, B-1 1.20m / B-2 1.07m)
 *   Z: Norte (0.00, Dorm 1 + B-1) -> Sur (14.27, Cocina + B-V)
 *   Y: Altura (0.00 piso acabado; 2.49 altura corte muros)
 */

const CX = 3.615;  // Centro en X (0.00..7.23)
const CZ = 7.135;  // Centro en Z (0.00..14.27)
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
      color: 0xc2e0f0, transparent: true, opacity: 0.26, roughness: 0.05, metalness: 0.12, side: THREE.DoubleSide,
    }),
    novaSeam: new THREE.MeshStandardMaterial({
      color: 0xf0f6fa, transparent: true, opacity: 0.52, roughness: 0.1, metalness: 0.22,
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
      color: 0xe2e8f0, transparent: true, opacity: 0.38, roughness: 0.5, metalness: 0.05,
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

export function createA201FlatModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "A201_Flat_Root";

  const level1Group = new THREE.Group();
  level1Group.name = "Planta_A201";

  const wallsGroup = new THREE.Group();
  wallsGroup.name = "Muros_A201";
  level1Group.add(wallsGroup);

  const furnitureGroup = new THREE.Group();
  furnitureGroup.name = "Mobiliario_A201";
  level1Group.add(furnitureGroup);

  const roofGroup = new THREE.Group();
  roofGroup.name = "Techo_A201";
  roofGroup.visible = false;
  level1Group.add(roofGroup);

  const labelsGroup = new THREE.Group();
  labelsGroup.name = "Cotas_A201";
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
  function addWindowSegment(parent, x0, x1, z0, z1, sillH, topH = WALL_H, panes = 3, isMampara = false) {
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

  // Baranda de acero y cristal templado 10 mm en balcones
  function addBalconyRailingZ(parent, x0, x1, z0, z1) {
    const cx = (x0 + x1) * 0.5;
    addBox(parent, x0, x1, 0.00, 0.14, z0, z1, mats.wallBody);
    addBox(parent, cx - 0.010, cx + 0.010, 0.14, 1.01, z0 + 0.01, z1 - 0.01, mats.glass);
    addBox(parent, cx - 0.022, cx + 0.022, 1.01, 1.05, z0, z1, mats.novaRail);
  }

  // Celosía de aluminio negro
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
    const rimW = 0.022, inW = wL - rimW * 2, inD = wD - rimW * 2, t = 0.008;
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
    const fz = -(wD * 0.5 + 0.042);
    addPart(g, new THREE.CylinderGeometry(0.026, 0.028, 0.010, 16), mats.chrome, 0, 0.005, fz);
    addPart(g, new THREE.CylinderGeometry(0.020, 0.022, 0.105, 16), mats.chrome, 0, 0.058, fz);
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
    const W = 0.56, D = 0.54, yBase = 0.56, yRim = 0.85, wallT = 0.042;
    addPart(g, new THREE.BoxGeometry(0.24, 0.03, 0.24), mats.porcelain, 0, 0.015, -0.04);
    addPart(g, new THREE.CylinderGeometry(0.095, 0.115, 0.55, 16), mats.porcelain, 0, 0.295, -0.04);
    addPart(g, new THREE.BoxGeometry(0.46, 0.055, 0.055), mats.porcelain, 0, 0.55, -D * 0.5 + 0.035);
    addPart(g, new THREE.BoxGeometry(W, 0.065, D), mats.porcelain, 0, yBase + 0.032, 0);
    addPart(g, new THREE.BoxGeometry(wallT, yRim - yBase, D), mats.porcelain, -W * 0.5 + wallT * 0.5, (yBase + yRim) * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(wallT, yRim - yBase, D), mats.porcelain,  W * 0.5 - wallT * 0.5, (yBase + yRim) * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(W - wallT * 2, yRim - yBase, wallT), mats.porcelain, 0, (yBase + yRim) * 0.5,  D * 0.5 - wallT * 0.5);
    addPart(g, new THREE.BoxGeometry(W - wallT * 2, yRim - yBase, 0.095), mats.porcelain, 0, (yBase + yRim) * 0.5, -D * 0.5 + 0.0475);
    addPart(g, new THREE.BoxGeometry(W, 0.075, 0.036), mats.porcelain, 0, yRim + 0.0375, -D * 0.5 + 0.018);
    const inW = W - wallT * 2;
    addPart(g, new THREE.BoxGeometry(inW, 0.012, 0.24), mats.porcelainInner, 0, yBase + 0.068, -0.055);
    addPart(g, new THREE.CylinderGeometry(0.032, 0.032, 0.008, 16), mats.chrome, 0, yBase + 0.075, -0.065);
    const slope = new THREE.Mesh(new THREE.BoxGeometry(inW - 0.004, 0.024, 0.25), mats.porcelainInner);
    slope.position.set(0, 0.725, 0.12);
    slope.rotation.x = -0.68;
    g.add(slope);
    for (let r = 0; r < 6; r++) {
      const t = (r + 0.5) / 6;
      addPart(g, new THREE.BoxGeometry(inW - 0.035, 0.011, 0.015), mats.porcelain, 0, 0.655 + t * 0.145, 0.035 + t * 0.175, -0.68, 0, 0);
    }
    const fz = -D * 0.5 + 0.068;
    addPart(g, new THREE.CylinderGeometry(0.024, 0.026, 0.010, 14), mats.chrome, 0, yRim + 0.005, fz);
    addPart(g, new THREE.CylinderGeometry(0.017, 0.019, 0.085, 14), mats.chrome, 0, yRim + 0.048, fz);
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

  // Ducha cruzando en Z = zGlass (desde x0 hasta x1), doble mampara + regadera en muro sólido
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
    const drainX = wallSide === "E" ? showerWallX - 0.36 : wallSide === "W" ? showerWallX + 0.36 : showerWallX;
    addPart(parent, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, px(drainX), 0.03, pz(showerWallZ));
  }

  function addUpperCabinetRow(parent, x0, x1, z0, z1, y0, y1, faceDir, numDoors) {
    const gap = 0.008, doorT = 0.020, span = x1 - x0;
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
    const gap = 0.008, doorT = 0.020, toeH = 0.095, golaH = 0.028;
    const doorY0 = yBottom + toeH, doorY1 = yTop - golaH, bodyY1 = yTop - topDrop;
    const span = x1 - x0, doors = numDoors || Math.max(1, Math.round(span / 0.48)), step = span / doors;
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
      if (topDrop > 0) {
        addBox(parent, x0, x0 + 0.02, bodyY1, yTop, z0 + doorT + 0.006, z1, mats.woodMelamine);
        addBox(parent, x1 - 0.02, x1, bodyY1, yTop, z0 + doorT + 0.006, z1, mats.woodMelamine);
      }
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
    }
  }

  function addCampanaFDVClass60(parent, wallX, wallZ, yBottom, rotY = 0) {
    const g = placeGroup(parent, wallX, yBottom, wallZ, rotY);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0); shape.lineTo(0.49, 0); shape.lineTo(0.49, 0.04); shape.lineTo(0.34, 0.14); shape.lineTo(0, 0.14); shape.closePath();
    const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.60, bevelEnabled: false });
    extrudeGeo.rotateY(-Math.PI / 2);
    extrudeGeo.translate(0.30, 0, 0);
    g.add(new THREE.Mesh(extrudeGeo, mats.inoxSatin));
    addPart(g, new THREE.BoxGeometry(0.52, 0.006, 0.32), mats.darkFrame, 0, -0.002, 0.27);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed, -0.17, -0.002, 0.07);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed,  0.17, -0.002, 0.07);
    return g;
  }

  // Clósets melamina blanca 18mm + tiradores aluminio 3D (soporta +X y -X)
  function addClosetMIAMI(parent, x0, x1, z0, z1, faceDir, doors, yTop = 2.30) {
    const doorT = 0.018;
    const span = z1 - z0;
    const step = span / doors;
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
        const u0 = z0 + i * step + (i === 0 ? 0.002 : 0.003);
        const u1 = z0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
        addBox(parent, x1 - doorT, x1, 0.066, yTop - 0.003, u0, u1, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    } else if (faceDir === "-X") {
      addBox(parent, x0 + doorT + 0.006, x1, 0.015, yTop, z0, z1, mats.closetWhite);
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, 0.065, yTop - 0.004, z0 + 0.004, z1 - 0.004, mats.cabinetGap);
      addBox(parent, x0 + 0.012, x0 + doorT + 0.005, 0.015, 0.064, z0, z1, mats.closetWhite);
      for (let i = 0; i < doors; i++) {
        const u0 = z0 + i * step + (i === 0 ? 0.002 : 0.003);
        const u1 = z0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
        addBox(parent, x0, x0 + doorT, 0.066, yTop - 0.003, u0, u1, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    }
  }

  function addRefriNegra3D(parent, cx, cz, rotY = 0, W = 0.72, H = 1.80, D = 0.64) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const bodyD = D - 0.055, doorT = 0.048, fz = D * 0.5 - doorT * 0.5;
    addPart(g, new THREE.BoxGeometry(W, H, bodyD), mats.blackFridge, 0, H * 0.5, -0.027);
    addPart(g, new THREE.BoxGeometry(W - 0.01, H - 0.02, 0.012), mats.blackGlass, 0, H * 0.5, fz - doorT * 0.5 - 0.002);
    const upH = H - 0.63, doorW = (W - 0.016) * 0.5;
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge, -(doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge,  (doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(W, 0.57, doorT), mats.blackFridge, 0, 0.325, fz);
    const hZ = D * 0.5 + 0.022;
    for (const sx of [-0.045, 0.045]) {
      addPart(g, new THREE.CylinderGeometry(0.009, 0.009, 0.54, 10), mats.blackFridgeHandle, sx, 1.14, hZ);
    }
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
    const cx = (x0 + x1) * 0.5;
    const cz = faceDir === "+Z" ? (z1 - mwD * 0.5 - 0.008) : (z0 + mwD * 0.5 + 0.008);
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
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.02, 8, 20), mats.chrome);
    ring.position.set(0, 0.44, 0.305);
    g.add(ring);
    addPart(g, new THREE.BoxGeometry(0.56, 0.09, 0.02), mats.darkFrame, 0, 0.77, 0.292);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12), mats.chrome, 0, 0.77, 0.305, Math.PI / 2, 0, 0);
    return g;
  }

  // =========================================================================
  // 1. LOSA BASE Y PISOS ACABADOS (1:1 CAD A-201 · 7.23 × 14.27 m)
  // =========================================================================
  addBox(level1Group, 0.00, 5.71, -0.14, 0.00, 0.00, 1.85, mats.slabEdge);  // Dorm 1
  addBox(level1Group, 0.00, 7.23, -0.14, 0.00, 1.85, 7.85, mats.slabEdge);  // Baño 1, Ducto, Baño 2, Dorm 2, Dorm 3
  addBox(level1Group, 0.00, 5.88, -0.14, 0.00, 7.85, 14.27, mats.slabEdge); // Sala, Cocina, B-V

  // SPC Roble Natural
  addFloorBox(level1Group, 0.14, 0.88, 0.00, 0.014, 0.20, 1.54, mats.woodFloor, 2.40, 2.16);  // Alcoba Clóset W Dorm 1
  addFloorBox(level1Group, 0.88, 5.56, 0.00, 0.014, 0.20, 2.90, mats.woodFloor, 2.40, 2.16);  // Dorm 1 + paso a B-P
  addFloorBox(level1Group, 0.98, 5.73, 0.00, 0.014, 2.90, 8.14, mats.woodFloor, 2.40, 2.16);  // Dorm 2 + Dorm 3 + Pasillo
  addFloorBox(level1Group, 0.98, 5.73, 0.00, 0.014, 8.14, 11.26, mats.woodFloor, 2.40, 2.16); // Sala - Comedor
  addFloorBox(level1Group, 4.34, 5.73, 0.00, 0.014, 11.26, 12.18, mats.woodFloor, 2.40, 2.16);// Foyer ingreso

  // Balcones / Terrazas Oeste (Porcelanato gris 60x60)
  addFloorBox(level1Group, 0.08, 0.88, 0.002, 0.014, 1.66, 2.90, mats.greyTile, 2.40, 2.40);
  addFloorBox(level1Group, 0.08, 0.88, 0.002, 0.014, 3.02, 6.88, mats.greyTile, 2.40, 2.40);
  addFloorBox(level1Group, 0.08, 0.88, 0.002, 0.014, 7.00, 11.26, mats.greyTile, 2.40, 2.40);

  // Baños (Porcelanato gris 60x60)
  addFloorBox(level1Group, 5.73, 7.08, 0.002, 0.020, 2.00, 4.46, mats.greyTile, 2.40, 2.40);  // B-1 (1.20m)
  addFloorBox(level1Group, 5.73, 6.95, 0.002, 0.020, 5.26, 7.70, mats.greyTile, 2.40, 2.40);  // B-2 (1.07m)
  addFloorBox(level1Group, 4.34, 5.73, 0.002, 0.020, 12.30, 14.02, mats.greyTile, 2.40, 2.40);// B-V

  // Cocina y Lavandería (Cerámico Marfil 60x60)
  addFloorBox(level1Group, 0.15, 4.22, 0.002, 0.020, 11.38, 14.02, mats.ivoryTile, 2.40, 2.40);

  // =========================================================================
  // 2. MUROS PERIMETRALES, TABIQUES Y VENTANAS SISTEMA NOVA (1:1 ACOTADO)
  // =========================================================================
  // Norte Dorm 1 + Alcoba Clósets Dorm 1 (Oeste y Este)
  addWall(wallsGroup, 0.00, 5.71, 0.00, 0.20);                        // Muro Norte estructural
  addWall(wallsGroup, 0.00, 0.14, 0.20, 1.66);                        // Oeste clóset Dorm 1
  addWall(wallsGroup, 0.00, 0.88, 1.54, 1.66);                        // Tapa Sur clóset W Dorm 1
  addWall(wallsGroup, 5.56, 5.71, 0.20, 2.00);                        // Este clóset E Dorm 1 (deja libre z=2.00..2.90 paso B-1)
  addWall(wallsGroup, 4.96, 5.71, 1.85, 2.00);                        // Tapa Sur clóset E Dorm 1

  // Balcón 1 + Mampara Dorm 1 (z = 1.66..2.90)
  addBalconyRailingZ(wallsGroup, 0.02, 0.10, 1.66, 2.90);
  addWindowSegment(wallsGroup, 0.88, 0.98, 1.66, 2.90, 0.04, WALL_H, 2, true);

  // Divisor Dorm 1 / Dorm 2 (paso Este x = 4.83..5.73 libre)
  addWall(wallsGroup, 0.00, 4.83, 2.90, 3.02);

  // Balcón 2 (Dorm 2 + Dorm 3 arriba, z = 3.02..6.88)
  addBalconyRailingZ(wallsGroup, 0.02, 0.10, 3.02, 6.88);
  addWindowSegment(wallsGroup, 0.88, 0.98, 3.02, 4.48, 0.04, WALL_H, 2, true); // Mampara Dorm 2
  addWall(wallsGroup, 0.88, 1.00, 4.48, 5.56);                        // Muro sólido bajo ventana/cabecera Dorm 2
  addWall(wallsGroup, 0.74, 0.88, 4.98, 5.68);                        // Columna estructural balcón Dorm 2 (acotado .76)
  addWall(wallsGroup, 0.00, 1.00, 6.88, 7.00);                        // Divisor de balcón 2 y 3 (z=6.88..7.00)

  // Dorm 2: clóset Este + tabique Sur completo hasta x=4.83 (puerta Dorm 2 en x=4.71, z=4.78..5.56)
  addWall(wallsGroup, 4.71, 4.83, 3.02, 4.78);                        // Muro Este clóset Dorm 2 (vano puerta z=4.78..5.56)
  addWall(wallsGroup, 4.11, 4.83, 4.66, 4.78);                        // Tapa Sur clóset Dorm 2
  addWall(wallsGroup, 0.88, 4.83, 5.56, 5.68);                        // Muro divisor Dorm 2 / Dorm 3 completo (hasta x=4.83!)

  // Dorm 3: mampara superior + muro sólido Oeste + clóset Este + muro Sur
  addWindowSegment(wallsGroup, 0.88, 0.98, 5.68, 6.88, 0.04, WALL_H, 2, true); // Mampara Dorm 3
  addWall(wallsGroup, 0.88, 1.00, 6.88, 8.26);                        // Muro sólido Oeste Dorm 3 (detrás cama)
  addWall(wallsGroup, 4.71, 4.83, 6.48, 8.26);                        // Muro Este clóset Dorm 3 (vano puerta z=5.68..6.48)
  addWall(wallsGroup, 4.11, 4.83, 6.48, 6.60);                        // Tapa Norte clóset Dorm 3
  addWall(wallsGroup, 0.88, 4.83, 8.14, 8.26);                        // Muro Sur Dorm 3 / Norte Sala-Comedor

  // Baño 1 (z = 2.00..4.46, interior 1.20m -> x=5.88..7.08), Ducto (z=4.61..5.11), Baño 2 (z=5.26..7.70, interior 1.07m -> x=5.88..6.95)
  addWall(wallsGroup, 5.56, 7.23, 1.85, 2.00);                        // Muro Norte B-1
  addWall(wallsGroup, 7.08, 7.23, 2.00, 4.61);                        // Muro Este B-1
  addWall(wallsGroup, 5.73, 5.88, 2.84, 4.61);                        // Muro Oeste B-1 (vano puerta z=2.00..2.84)
  addWall(wallsGroup, 5.73, 5.88, 4.46, 4.61);                        // Muro Sur B-1 tramo Oeste
  addWindowSegment(wallsGroup, 5.88, 6.55, 4.46, 4.61, 1.65, WALL_H, 1); // Ventana alta B-1 hacia ducto
  addWall(wallsGroup, 6.45, 7.23, 4.46, 4.61);                        // Muro Sur B-1 tramo Este
  addWall(wallsGroup, 5.73, 5.88, 4.61, 5.11);                        // Muro Oeste continuo cierre ducto B-1/B-2 (cero hendidura!)
  addWall(wallsGroup, 6.45, 6.60, 4.61, 5.11);                        // Tabique Este cierre ducto B-1/B-2
  addWall(wallsGroup, 5.73, 5.88, 5.11, 5.26);                        // Muro Norte B-2 tramo Oeste
  addWindowSegment(wallsGroup, 5.88, 6.45, 5.11, 5.26, 1.65, WALL_H, 1); // Ventana alta B-2 hacia ducto
  addWall(wallsGroup, 6.45, 7.10, 5.11, 5.26);                        // Muro Norte B-2 tramo Este
  addWall(wallsGroup, 6.95, 7.10, 5.26, 7.85);                        // Muro Este B-2
  addWall(wallsGroup, 5.73, 5.88, 6.08, 7.85);                        // Muro Oeste B-2 (vano puerta z=5.26..6.08)
  addWall(wallsGroup, 5.73, 7.10, 7.70, 7.85);                        // Muro Sur B-2

  // Balcón 3 + Mampara Sala-Comedor + Muro Este Sala + Ingreso Principal
  addBalconyRailingZ(wallsGroup, 0.02, 0.10, 7.00, 11.26);
  addWindowSegment(wallsGroup, 0.88, 0.98, 8.26, 11.20, 0.04, WALL_H, 3, true); // Mampara Piso-Techo Sala
  addWall(wallsGroup, 5.73, 5.88, 7.85, 10.36);                       // Muro Este Sala-Comedor (Norte puerta principal)
  addWall(wallsGroup, 5.73, 5.88, 11.26, 14.27);                      // Muro Este ingreso / B-V (vano puerta z=10.36..11.26)

  // Cocina + Lavandería + Baño Visita + Ducto
  addWall(wallsGroup, 0.00, 3.36, 11.26, 11.42);                      // Muro Norte Cocina / Sur Sala (vano puerta x=3.36..4.22)
  addWall(wallsGroup, 0.00, 0.15, 11.26, 12.12);                      // Muro Oeste Lav tramo Norte
  addWindowSegment(wallsGroup, 0.00, 0.15, 12.12, 13.34, 0.85, WALL_H, 2); // Ventana Sistema Nova Lavandería/Cocina
  addWall(wallsGroup, 0.00, 0.15, 13.34, 14.27);                      // Muro Oeste Lav tramo Sur
  addWall(wallsGroup, 0.00, 5.88, 14.02, 14.27);                      // Muro Sur estructural
  addWall(wallsGroup, 0.92, 1.04, 11.42, 12.12);                      // Murete divisor Lavarropa / Lavadero
  addWall(wallsGroup, 4.22, 4.34, 11.38, 14.02);                      // Muro Cocina / Baño Visita
  addWall(wallsGroup, 4.22, 4.94, 12.18, 12.30);                      // Muro Norte B-V (vano puerta x=4.94..5.68)
  addWall(wallsGroup, 5.66, 5.88, 12.18, 12.30);                      // Jamba Norte B-V
  addWall(wallsGroup, 4.34, 4.94, 13.22, 13.34);                      // Muro Norte cierre ducto B-V (hueco interior!)
  addWall(wallsGroup, 4.82, 4.94, 13.34, 14.02);                      // Tabique cierre Este ducto B-V

  // =========================================================================
  // 3. TODAS LAS PUERTAS ABIERTAS 90° AL RAS DE SU MURO (1:1 ACOTADO)
  // =========================================================================
  addDoor(wallsGroup, 5.73, 11.24, 0.88, Math.PI, 2.08, true);        // Ingreso principal Cedro: bisagra Sur (z=11.24), abre 90° Oeste sobre muro Norte B-V
  addDoor(wallsGroup, 4.20, 11.42, 0.82, -Math.PI / 2);               // Cocina: bisagra Este, abre 90° Sur al ras muro Cocina/B-V
  addDoor(wallsGroup, 5.66, 12.30, 0.68, -Math.PI / 2);               // Baño Visita: bisagra Este, abre 90° Sur al ras muro Este B-V
  addDoor(wallsGroup, 5.71, 2.04, 0.68, 0);                           // Baño 1: bisagra Norte, abre 90° Este al ras muro Norte B-1
  addDoor(wallsGroup, 5.73, 4.46, 0.88, Math.PI / 2);                 // Suite Dorm 1 corredor: bisagra Sur-Este, abre 90° Norte contra muro B-1
  addDoor(wallsGroup, 4.71, 5.54, 0.76, Math.PI);                     // Dorm 2: bisagra Sur-Este (en divisor D2/D3), abre 90° Oeste al ras muro D2/D3
  addDoor(wallsGroup, 4.71, 5.72, 0.76, Math.PI);                     // Dorm 3: bisagra Norte-Este (en divisor D2/D3), abre 90° Oeste al ras muro D2/D3
  addDoor(wallsGroup, 5.73, 5.30, 0.68, 0);                           // Baño 2: bisagra Norte, abre 90° Este al ras muro Norte B-2

  // =========================================================================
  // 4. CLÓSETS MELAMINA BLANCA + TIRADORES ALUMINIO 3D (DORM 1, 2, 3)
  // =========================================================================
  addClosetMIAMI(furnitureGroup, 0.15, 0.86, 0.22, 1.52, "+X", 3, 2.30); // Dorm 1 Clóset Oeste
  addClosetMIAMI(furnitureGroup, 4.96, 5.54, 0.22, 1.83, "-X", 3, 2.30); // Dorm 1 Clóset Este
  addClosetMIAMI(furnitureGroup, 4.11, 4.69, 3.04, 4.64, "-X", 3, 2.30); // Dorm 2 Clóset Este
  addClosetMIAMI(furnitureGroup, 4.11, 4.69, 6.62, 8.12, "-X", 3, 2.30); // Dorm 3 Clóset Este

  // =========================================================================
  // 5. BAÑOS COMPLETOS (B-1, B-2 CON DOBLE MAMPARA + REGADERA EN MURO SÓLIDO, B-V)
  // =========================================================================
  // Baño 1 (x = 5.88..7.08, z = 2.00..4.46): Vanity Norte-Este, Inodoro medio, Ducha Sur con regadera en MURO ESTE sólido
  addWallTilePanel(wallsGroup, 5.88, 5.896, 0.02, WALL_H - 0.04, 2.84, 4.46, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 7.064, 7.08, 0.02, WALL_H - 0.04, 2.00, 4.46, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 5.88, 7.08, 0.02, WALL_H - 0.04, 2.00, 2.016, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 5.88, 7.08, 0.02, 1.65, 4.444, 4.46, mats.bathWallTile, 1.20, 1.20);
  addDetailedVanity(furnitureGroup, 6.84, 2.44, 0.68, -Math.PI / 2, true);        // Muro Este (0.42m prof -> x=6.62 libre puerta!)
  addDetailedToilet(furnitureGroup, 6.76, 3.18, -Math.PI / 2);                    // Muro Este (pegado a pared ±0.305m)
  addBox(furnitureGroup, 5.88, 7.08, 0.016, 0.095, 3.58, 3.66, mats.greyTile);    // Sardinel B-1
  addDetailedShowerZ(furnitureGroup, 3.62, 5.88, 7.08, 7.06, 4.04, "E");          // Regadera en muro Este sólido (NUNCA ventana!)

  // Baño 2 (x = 5.88..6.95, z = 5.26..7.70): Vanity Norte-Este, Inodoro medio, Ducha Sur con regadera en MURO ESTE sólido
  addWallTilePanel(wallsGroup, 5.88, 5.896, 0.02, WALL_H - 0.04, 6.08, 7.70, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 6.934, 6.95, 0.02, WALL_H - 0.04, 5.26, 7.70, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 5.88, 6.95, 0.02, 1.65, 5.26, 5.276, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 5.88, 6.95, 0.02, WALL_H - 0.04, 7.684, 7.70, mats.bathWallTile, 1.20, 1.20);
  addDetailedVanity(furnitureGroup, 6.71, 5.68, 0.66, -Math.PI / 2, true);        // Muro Este
  addDetailedToilet(furnitureGroup, 6.64, 6.42, -Math.PI / 2);                    // Muro Este
  addBox(furnitureGroup, 5.88, 6.95, 0.016, 0.095, 6.82, 6.90, mats.greyTile);    // Sardinel B-2
  addDetailedShowerZ(furnitureGroup, 6.86, 5.88, 6.95, 6.93, 7.28, "E");          // Regadera en muro Este sólido

  // Baño Visita (x = 4.34..5.73, z = 12.30..14.02)
  addWallTilePanel(wallsGroup, 4.34, 4.356, 0.02, WALL_H - 0.04, 12.30, 13.22, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 5.714, 5.73, 0.02, WALL_H - 0.04, 12.30, 14.02, mats.bathWallTile, 1.20, 1.20);
  addDetailedVanity(furnitureGroup, 4.58, 12.74, 0.68, Math.PI / 2, true);        // Muro Oeste B-V
  addDetailedToilet(furnitureGroup, 5.32, 13.70, Math.PI);                        // Muro Sur B-V

  // =========================================================================
  // 6. COCINA & LAVANDERÍA (x = 0.15..4.22, z = 11.42..14.02 — CERO ALTO SOBRE REFRI)
  // =========================================================================
  addLavarropaAmazonas3D(furnitureGroup, 0.52, 11.74, 0);                         // Esquina NW Lavandería
  addLowerCabinetRow(furnitureGroup, 1.06, 3.24, 11.42, 12.02, 0.016, 0.86, "+Z", 4, 0, 0.20);
  addBox(furnitureGroup, 1.04, 1.88, 0.86, 0.90, 11.40, 12.04, mats.quartz);
  addBox(furnitureGroup, 2.38, 3.26, 0.86, 0.90, 11.40, 12.04, mats.quartz);
  addBox(furnitureGroup, 1.88, 2.38, 0.86, 0.90, 11.40, 11.52, mats.quartz);
  addBox(furnitureGroup, 1.88, 2.38, 0.86, 0.90, 11.92, 12.04, mats.quartz);
  addWallTilePanel(furnitureGroup, 1.04, 3.26, 0.90, 1.62, 11.40, 11.422, mats.subwayTile, 0.81, 0.856);
  addLavaderoInox3D(furnitureGroup, 2.13, 11.72, 0.90, 0, 0.48, 0.40, 0.17);
  addUpperCabinetRow(furnitureGroup, 1.06, 3.24, 11.42, 11.76, 1.56, WALL_H - 0.035, "+Z", 4);
  addBox(furnitureGroup, 1.08, 3.22, 1.545, 1.56, 11.44, 11.72, mats.warmLed);

  // Sur Cocina: 1 Lavadora SW + Mostrador Encimera/Campana + Microondas + Refrigerador SE (SIN alto sobre refri)
  addWasher3D(furnitureGroup, 0.52, 13.68, Math.PI);                              // Única lavadora SW mirando Norte
  addLowerCabinetRow(furnitureGroup, 1.06, 3.42, 13.42, 14.01, 0.016, 0.86, "-Z", 5, 1);
  addBox(furnitureGroup, 1.04, 3.44, 0.86, 0.90, 13.40, 14.02, mats.quartz);
  addWallTilePanel(furnitureGroup, 1.04, 3.44, 0.90, 1.62, 13.998, 14.02, mats.subwayTile, 0.81, 0.856);
  addEncimeraGasFDV60(furnitureGroup, 2.10, 13.71, 0.90, Math.PI);
  addUpperCabinetRow(furnitureGroup, 1.06, 1.80, 13.66, 14.01, 1.56, WALL_H - 0.035, "-Z", 2);
  addUpperCabinetRow(furnitureGroup, 1.80, 2.40, 13.66, 14.01, 1.70, WALL_H - 0.035, "-Z", 2);
  addCampanaFDVClass60(furnitureGroup, 2.10, 14.01, 1.56, Math.PI);
  addNichoMicroondas3D(furnitureGroup, 2.40, 3.42, 13.66, 14.01, 1.56, WALL_H - 0.035, "-Z");
  addBox(furnitureGroup, 1.08, 1.78, 1.545, 1.56, 13.68, 13.98, mats.warmLed);
  addRefriNegra3D(furnitureGroup, 3.82, 13.68, Math.PI, 0.72, 1.80, 0.64);        // SE mirando Norte, sin mueble alto

  // =========================================================================
  // 7. SALA - COMEDOR (x = 0.98..5.73, z = 8.26..11.26)
  // =========================================================================
  const dtX = 4.62, dtZ = 9.82;
  addDetailedDiningTable(furnitureGroup, dtX, dtZ, 0.50, true);
  for (let c = 0; c < 4; c++) {
    const a = (Math.PI / 4) + (c * Math.PI) / 2;
    const cx = dtX + Math.cos(a) * 0.72, cz = dtZ + Math.sin(a) * 0.72;
    addDetailedDiningChair(furnitureGroup, cx, cz, Math.atan2(-(dtX - cx), -(dtZ - cz)));
  }
  addBox(furnitureGroup, 1.18, 3.65, 0.015, 0.024, 8.85, 10.95, mats.rug);
  addDetailedSofa(furnitureGroup, 2.38, 8.70, 1.76, 0.82, Math.PI);               // Respaldo al Norte (z=8.26), mira hacia TV Sur
  addDetailedCoffeeTable(furnitureGroup, 2.38, 9.75, 0.44, 0.26, 0.36);
  addDetailedArmchair(furnitureGroup, 3.38, 9.65, Math.PI * 0.55);
  addDetailedTVConsole(furnitureGroup, 2.38, 11.02, 1.38, Math.PI);               // Muro Sur Sala (z=11.26)
  addDetailedPlant(furnitureGroup, 1.25, 10.90, 0.58, 0.02);

  // =========================================================================
  // 8. DORMITORIOS (CAMAS ACOLCHADAS REALISTAS 3D — 1:1 ACOTADO A-201)
  // =========================================================================
  // Dormitorio Principal (Queen 1.56 x 1.96, cabecera Norte z=0.20, 2 veladores)
  addBox(furnitureGroup, 1.55, 4.30, 0.015, 0.024, 0.65, 2.75, mats.rug);
  addDetailedBed(furnitureGroup, 2.92, 1.26, 1.56, 1.96, Math.PI, "both");

  // Dormitorio 2 (cama 1.25 x 1.92, cabecera Norte z=3.02, velador al Este)
  addBox(furnitureGroup, 1.50, 3.45, 0.015, 0.024, 3.25, 5.25, mats.rug);
  addDetailedBed(furnitureGroup, 2.48, 4.02, 1.25, 1.92, Math.PI, "left");

  // Dormitorio 3 (cama 1.25 x 1.92, cabecera Oeste muro x=1.00, velador al Norte)
  addBox(furnitureGroup, 1.20, 3.55, 0.015, 0.024, 6.20, 7.98, mats.rug);
  addDetailedBed(furnitureGroup, 2.02, 7.38, 1.25, 1.92, -Math.PI / 2, "left");

  // =========================================================================
  // 8B. ZÓCALOS OFICIALES MEMORIA MIAMI (FUERA DE MURO, CERO Z-FIGHTING, SIN CRUCES)
  // =========================================================================
  // Dormitorio 1
  addZocalo(wallsGroup, 0.90, 4.94, 0.201, 0.215, 0.07, mats.zocaloSPC);          // Norte Dorm 1 (entre clóset W y clóset E)
  addZocalo(wallsGroup, 4.94, 5.56, 2.001, 2.015, 0.07, mats.zocaloSPC);          // Remate Sur clóset E Dorm 1
  addZocalo(wallsGroup, 0.88, 4.83, 2.885, 2.899, 0.07, mats.zocaloSPC);          // Sur Dorm 1 (bajo mampara x=0.88 libre paso E)
  addZocalo(wallsGroup, 5.56, 5.71, 2.00, 2.015, 0.07, mats.zocaloSPC);

  // Dormitorio 2
  addZocalo(wallsGroup, 1.00, 4.11, 3.021, 3.035, 0.07, mats.zocaloSPC);          // Norte Dorm 2
  addZocalo(wallsGroup, 1.00, 1.014, 4.48, 5.56, 0.07, mats.zocaloSPC);           // Oeste Dorm 2 tramo sólido sur de mampara
  addZocalo(wallsGroup, 1.00, 4.71, 5.545, 5.559, 0.07, mats.zocaloSPC);          // Sur Dorm 2 (vano puerta vertical x=4.71 libre)
  addZocalo(wallsGroup, 4.09, 4.71, 4.781, 4.795, 0.07, mats.zocaloSPC);          // Retorno Sur clóset Dorm 2

  // Dormitorio 3
  addZocalo(wallsGroup, 1.00, 4.71, 5.681, 5.695, 0.07, mats.zocaloSPC);          // Norte Dorm 3
  addZocalo(wallsGroup, 1.00, 1.014, 6.88, 8.14, 0.07, mats.zocaloSPC);           // Oeste Dorm 3 detrás cama
  addZocalo(wallsGroup, 1.00, 4.11, 8.125, 8.139, 0.07, mats.zocaloSPC);          // Sur Dorm 3 (hasta clóset E)
  addZocalo(wallsGroup, 4.09, 4.71, 6.465, 6.479, 0.07, mats.zocaloSPC);          // Retorno Norte clóset Dorm 3

  // Pasillo Este (entre clósets Dorm 2/3 y B-1/B-2)
  addZocalo(wallsGroup, 4.831, 4.845, 3.02, 4.78, 0.07, mats.zocaloSPC);          // Exterior Este clóset Dorm 2
  addZocalo(wallsGroup, 4.831, 4.845, 6.48, 8.14, 0.07, mats.zocaloSPC);          // Exterior Este clóset Dorm 3
  addZocalo(wallsGroup, 5.715, 5.729, 2.84, 5.26, 0.07, mats.zocaloSPC);          // Exterior Oeste B-1 + Ducto (puerta B-1 libre)
  addZocalo(wallsGroup, 5.715, 5.729, 6.08, 7.85, 0.07, mats.zocaloSPC);          // Exterior Oeste B-2 (puerta B-2 libre)

  // Sala - Comedor + Foyer (sin cruzar mampara ni puerta principal/cocina)
  addZocalo(wallsGroup, 0.98, 5.73, 8.261, 8.275, 0.07, mats.zocaloSPC);          // Norte Sala
  addZocalo(wallsGroup, 5.715, 5.729, 7.85, 10.36, 0.07, mats.zocaloSPC);         // Este Sala (Norte puerta principal)
  addZocalo(wallsGroup, 5.715, 5.729, 11.26, 12.18, 0.07, mats.zocaloSPC);        // Este Foyer (Sur puerta principal)
  addZocalo(wallsGroup, 0.98, 3.36, 11.245, 11.259, 0.07, mats.zocaloSPC);        // Sur Sala tramo Oeste (vano Cocina 3.36..4.22 libre)
  addZocalo(wallsGroup, 4.34, 4.94, 12.165, 12.179, 0.07, mats.zocaloSPC);        // Sur Foyer tramo Norte B-V

  // Cocina-Lavandería Cerámico Marfil h = 10 cm (tramos libres de muebles)
  addZocalo(wallsGroup, 0.151, 0.165, 11.42, 12.12, 0.10, mats.zocaloMarfil);
  addZocalo(wallsGroup, 0.151, 0.165, 13.34, 14.02, 0.10, mats.zocaloMarfil);
  addZocalo(wallsGroup, 4.205, 4.219, 11.42, 14.02, 0.10, mats.zocaloMarfil);

  // =========================================================================
  // 9. TECHO TRASLÚCIDO OPCIONAL & RÓTULOS CAD
  // =========================================================================
  addBox(roofGroup, 0.00, 5.71, WALL_H + 0.01, WALL_H + 0.09, 0.00, 1.85, mats.roofGlass);
  addBox(roofGroup, 0.00, 7.23, WALL_H + 0.01, WALL_H + 0.09, 1.85, 7.85, mats.roofGlass);
  addBox(roofGroup, 0.00, 5.88, WALL_H + 0.01, WALL_H + 0.09, 7.85, 14.27, mats.roofGlass);

  const roomLabels = [
    ["DORM. PRINCIPAL", "3.80 × 2.70 m", 2.95, 1.75, 1.55],
    ["BAÑO PRINCIPAL", "2.46 × 1.20 m", 6.48, 1.75, 3.20],
    ["DORM. 2", "3.01 × 2.54 m", 2.55, 1.75, 4.30],
    ["DORM. 3", "2.96 × 2.46 m", 2.55, 1.75, 7.00],
    ["BAÑO 2", "2.44 × 1.07 m", 6.40, 1.75, 6.45],
    ["SALA - COMEDOR", "4.73 × 3.00 m", 3.25, 1.85, 9.75],
    ["COCINA - LAV", "4.07 × 2.64 m", 2.15, 1.75, 12.70],
    ["BAÑO VISITA", "1.84 × 1.25 m", 5.05, 1.75, 13.15],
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
    riseActive = true; riseElapsed = 0; level1Group.scale.y = 0.015; syncLabelsVisibility();
  }
  function syncLabelsVisibility() {
    labelsGroup.visible = labelsEnabled && !riseActive;
  }
  function setMode(nextMode) {
    mode = nextMode || "full";
    riseActive = false;
    level1Group.scale.y = 1.0;
    if (mode === "full") { wallsGroup.scale.y = 1.0; furnitureGroup.visible = true; }
    else if (mode === "low") { wallsGroup.scale.y = 0.52; furnitureGroup.visible = true; }
    else if (mode === "walls") { wallsGroup.scale.y = 1.0; furnitureGroup.visible = false; }
    syncLabelsVisibility();
  }
  function updateAnimation(dt) {
    if (!riseActive) return;
    riseElapsed += dt;
    const p = easeOutCubic(riseElapsed / RISE_DURATION);
    level1Group.scale.y = 0.015 + 0.985 * p;
    if (riseElapsed >= RISE_DURATION) { riseActive = false; level1Group.scale.y = 1.0; syncLabelsVisibility(); }
  }
  function setLabelsVisible(visible) { labelsEnabled = Boolean(visible); syncLabelsVisibility(); }
  function setRoofVisible(visible) { roofGroup.visible = Boolean(visible); }

  syncLabelsVisibility();

  return {
    root, level1Group, wallsGroup, furnitureGroup, roofGroup, labelsGroup,
    setMode, getMode: () => mode, playRiseAnimation, updateAnimation, setLabelsVisible, setRoofVisible,
    dims: { width: 7.23, mainWidth: 7.23, length: 14.27, wallHeight: WALL_H, centerX: CX, centerZ: CZ },
  };
}
