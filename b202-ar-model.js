/**
 * Dpto. B-202 Flat (2 Dorm · 69.50 m²) — Modelo 3D Arquitectónico CAD-Exacto (Proyecto MIAMI · Torre B)
 * Escala: 1 unidad Three.js = 1 metro real.
 * Ejes locales antes de centrar:
 *   X: Oeste (0.00) -> Este (13.42) [Cocina 2.20 + Sala 3.00 + Dorm2 1.87 + B2 1.33 + B1 1.30 + Dorm1 2.94 + muros]
 *   Z: Norte (0.00) -> Sur (6.01)   [Lavandería saliente 0.15..2.49 + Cuerpo Principal 0.96..5.86 (4.90m)]
 *   Y: Altura (0.00 piso acabado; 2.49 altura corte muros)
 */

const CX = 6.71;   // Centro en X (0.00..13.42)
const CZ = 3.005;  // Centro en Z (0.00..6.01)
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

  // Alfombra tejida greige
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
  sp.scale.set(1.65, 0.48, 1);
  sp.renderOrder = 20;
  return sp;
}

export function createB202FlatModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "B202_Flat_Root";

  const level1Group = new THREE.Group();
  level1Group.name = "Planta_B202";

  const wallsGroup = new THREE.Group();
  wallsGroup.name = "Muros_B202";
  level1Group.add(wallsGroup);

  const furnitureGroup = new THREE.Group();
  furnitureGroup.name = "Mobiliario_B202";
  level1Group.add(furnitureGroup);

  const roofGroup = new THREE.Group();
  roofGroup.name = "Techo_B202";
  roofGroup.visible = false;
  level1Group.add(roofGroup);

  const labelsGroup = new THREE.Group();
  labelsGroup.name = "Cotas_B202";
  level1Group.add(labelsGroup);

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

  // Sistema Nova: vidrio a vidrio sin parantes verticales negros intermedios
  function addWindowSegment(parent, x0, x1, z0, z1, sillH, topH = WALL_H, panes = 3) {
    if (sillH > 0.02) {
      addWall(parent, x0, x1, z0, z1, sillH, 0);
    }
    const cz = (z0 + z1) * 0.5;
    const isFullHeight = sillH <= 0.15 && (topH - sillH) > 1.80;
    const railY0 = 0.93, railY1 = 1.02;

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

  function addCelosia(parent, x0, x1, z0, z1, y0 = 0.04, y1 = WALL_H) {
    const cz = (z0 + z1) * 0.5;
    addBox(parent, x0, x0 + 0.04, y0, y1, z0, z1, mats.darkFrame);
    addBox(parent, x1 - 0.04, x1, y0, y1, z0, z1, mats.darkFrame);
    addBox(parent, x0, x1, y0, y0 + 0.04, z0, z1, mats.darkFrame);
    addBox(parent, x0, x1, y1 - 0.04, y1, z0, z1, mats.darkFrame);
    const slats = 18;
    for (let i = 1; i < slats; i++) {
      const sy = y0 + ((y1 - y0) * i) / slats;
      addBox(parent, x0 + 0.04, x1 - 0.04, sy - 0.018, sy + 0.018, cz - 0.035, cz + 0.035, mats.darkFrame);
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

  function addPlushCushion(parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.set(rx, ry, rz);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, h * 0.92, d * 0.88), mat));
    const sph = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), mat);
    sph.scale.set(w, h, d);
    g.add(sph);
    parent.add(g);
    return g;
  }

  function addDetailedSofa(parent, cx, cz, width, depth, rotY, seatMat = mats.fabricLight, accentMat = mats.fabricWarm) {
    const g = placeGroup(parent, cx, 0.025, cz, rotY);
    const legH = 0.11;
    const armW = 0.14;
    const innerW = width - armW * 2;
    const legGeo = new THREE.CylinderGeometry(0.02, 0.015, legH, 8);
    for (const lx of [-width * 0.44, width * 0.44]) {
      for (const lz of [-depth * 0.38, depth * 0.38]) {
        addPart(g, legGeo, mats.darkWood, lx, legH * 0.5, lz);
      }
    }
    addPart(g, new THREE.BoxGeometry(width, 0.13, depth), seatMat, 0, legH + 0.065, 0);
    for (const side of [-1, 1]) {
      const ax = side * (width * 0.5 - armW * 0.5);
      addPart(g, new THREE.BoxGeometry(armW, 0.36, depth), seatMat, ax, legH + 0.28, 0);
      addPart(g, new THREE.CylinderGeometry(armW * 0.5, armW * 0.5, depth, 10), seatMat, ax, legH + 0.46, 0, Math.PI / 2, 0, 0);
    }
    addPart(g, new THREE.BoxGeometry(innerW + 0.04, 0.46, 0.16), seatMat, 0, legH + 0.36, depth * 0.5 - 0.09);
    const nSeats = 3;
    const sw = (innerW - 0.04) / nSeats;
    for (let i = 0; i < nSeats; i++) {
      const sx = -innerW * 0.5 + sw * (i + 0.5) + 0.02;
      addPlushCushion(g, sw - 0.02, 0.16, depth - 0.20, mats.fabricCream, sx, legH + 0.21, -0.06);
      addPlushCushion(g, sw - 0.04, 0.36, 0.17, seatMat, sx, legH + 0.44, depth * 0.5 - 0.22, -0.18, 0, 0);
    }
    addPlushCushion(g, 0.32, 0.28, 0.11, accentMat, -innerW * 0.38, legH + 0.40, depth * 0.5 - 0.33, -0.22, 0.38, 0.08);
    addPlushCushion(g, 0.32, 0.28, 0.11, accentMat,  innerW * 0.38, legH + 0.40, depth * 0.5 - 0.33, -0.22, -0.38, -0.08);
    return g;
  }

  function addDetailedDiningChair(parent, cx, cz, rotY) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const legGeo = new THREE.CylinderGeometry(0.016, 0.012, 0.44, 8);
    addPart(g, legGeo, mats.oakWood, -0.16, 0.22, -0.16,  0.07, 0,  0.07);
    addPart(g, legGeo, mats.oakWood,  0.16, 0.22, -0.16,  0.07, 0, -0.07);
    addPart(g, legGeo, mats.oakWood, -0.16, 0.22,  0.16, -0.07, 0,  0.07);
    addPart(g, legGeo, mats.oakWood,  0.16, 0.22,  0.16, -0.07, 0, -0.07);
    addPlushCushion(g, 0.42, 0.07, 0.40, mats.fabricLight, 0, 0.45, 0);
    const postGeo = new THREE.CylinderGeometry(0.014, 0.015, 0.34, 8);
    addPart(g, postGeo, mats.oakWood, -0.16, 0.62, 0.18, -0.12, 0, 0);
    addPart(g, postGeo, mats.oakWood,  0.16, 0.62, 0.18, -0.12, 0, 0);
    addPlushCushion(g, 0.42, 0.22, 0.07, mats.fabricWarm, 0, 0.72, 0.19, -0.12, 0, 0);
    return g;
  }

  function addDetailedBarstool(parent, cx, cz, rotY) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    addPart(g, new THREE.CylinderGeometry(0.18, 0.21, 0.025, 16), mats.darkFrame, 0, 0.012, 0);
    addPart(g, new THREE.CylinderGeometry(0.024, 0.028, 0.62, 12), mats.darkFrame, 0, 0.33, 0);
    addPart(g, new THREE.CylinderGeometry(0.14, 0.14, 0.014, 14), mats.chrome, 0, 0.24, 0.04);
    addPlushCushion(g, 0.36, 0.08, 0.36, mats.fabricCream, 0, 0.66, 0);
    addPlushCushion(g, 0.36, 0.14, 0.08, mats.fabricWarm, 0, 0.74, 0.15, -0.1, 0, 0);
    return g;
  }

  function addDetailedCoffeeTable(parent, cx, cz, rx = 0.28, rz = 0.44, h = 0.36) {
    const g = placeGroup(parent, cx, 0.025, cz, 0);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.04, 24), mats.walnutWood);
    top.scale.set(rx, 1, rz);
    top.position.set(0, h, 0);
    g.add(top);
    const legGeo = new THREE.CylinderGeometry(0.018, 0.014, h, 8);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addPart(g, legGeo, mats.darkWood, sx * rx * 0.56, h * 0.5, sz * rz * 0.54);
      }
    }
    addPart(g, new THREE.BoxGeometry(0.18, 0.024, 0.14), mats.closetWhite, -0.04, h + 0.032, 0.05, 0, 0.22, 0);
    addPart(g, new THREE.CylinderGeometry(0.042, 0.032, 0.07, 10), mats.terracotta, 0.05, h + 0.055, -0.09);
    return g;
  }

  function addDetailedBed(parent, cx, cz, width = 1.60, length = 1.98, rotY = 0, nightstands = "both") {
    const g = placeGroup(parent, cx, 0.025, cz, rotY);
    addPart(g, new THREE.BoxGeometry(width + 0.06, 0.24, length + 0.06), mats.fabricCharcoal, 0, 0.16, 0);
    const headZ = length * 0.5 + 0.05;
    addPart(g, new THREE.BoxGeometry(width + 0.12, 1.04, 0.08), mats.fabricCharcoal, 0, 0.54, headZ);
    const panels = width >= 1.50 ? 7 : 5;
    const pw = (width + 0.06) / panels;
    for (let i = 0; i < panels; i++) {
      const px0 = -(width + 0.06) * 0.5 + pw * (i + 0.5);
      addPart(g, new THREE.CylinderGeometry(pw * 0.46, pw * 0.46, 1.00, 10), mats.fabricWarm, px0, 0.55, headZ - 0.035);
    }
    addPlushCushion(g, width, 0.22, length - 0.04, mats.bedSheet, 0, 0.36, -0.02);
    addPlushCushion(g, width + 0.06, 0.14, length * 0.72, mats.duvetGrey, 0, 0.45, -length * 0.15);
    addPlushCushion(g, width + 0.09, 0.11, length * 0.28, mats.fabricCharcoal, 0, 0.49, -length * 0.32);
    const pOff = width * 0.24;
    const pW = width >= 1.50 ? 0.60 : 0.46;
    addPlushCushion(g, pW, 0.16, 0.36, mats.bedSheet, -pOff, 0.53, length * 0.34, 0.24, 0, 0);
    addPlushCushion(g, pW, 0.16, 0.36, mats.bedSheet,  pOff, 0.53, length * 0.34, 0.24, 0, 0);
    addPlushCushion(g, pW * 0.78, 0.14, 0.26, mats.fabricWarm, -pOff * 0.9, 0.52, length * 0.19, 0.34, 0.08, 0);
    addPlushCushion(g, pW * 0.78, 0.14, 0.26, mats.fabricWarm,  pOff * 0.9, 0.52, length * 0.19, 0.34, -0.08, 0);

    const sides = nightstands === "both" ? [-1, 1] : nightstands === "left" ? [-1] : nightstands === "right" ? [1] : [];
    for (const side of sides) {
      const nx = side * (width * 0.5 + 0.27);
      const nz = length * 0.5 - 0.22;
      addPart(g, new THREE.BoxGeometry(0.38, 0.44, 0.34), mats.darkWood, nx, 0.24, nz);
      addPart(g, new THREE.BoxGeometry(0.32, 0.15, 0.02), mats.walnutWood, nx, 0.34, nz - 0.175);
      addPart(g, new THREE.BoxGeometry(0.08, 0.018, 0.025), mats.chrome, nx, 0.34, nz - 0.19);
      addPart(g, new THREE.CylinderGeometry(0.042, 0.058, 0.14, 12), mats.darkFrame, nx, 0.52, nz);
      addPart(g, new THREE.CylinderGeometry(0.075, 0.115, 0.14, 14), mats.bedSheet, nx, 0.64, nz);
    }
    return g;
  }

  function addDetailedToilet(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.38, 0.40, 0.17), mats.porcelain, 0, 0.58, -0.22);
    addPart(g, new THREE.BoxGeometry(0.40, 0.035, 0.19), mats.porcelain, 0, 0.79, -0.22);
    addPart(g, new THREE.CylinderGeometry(0.026, 0.026, 0.016, 10), mats.chrome, 0, 0.815, -0.22);
    addPart(g, new THREE.CylinderGeometry(0.14, 0.11, 0.36, 14), mats.porcelain, 0, 0.18, 0.02);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.16, 16), mats.porcelain);
    bowl.scale.set(0.95, 1, 1.24);
    bowl.position.set(0, 0.34, 0.06);
    g.add(bowl);
    const seat = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.032, 8, 18), mats.porcelain);
    seat.scale.set(0.95, 1.22, 1);
    seat.rotation.x = Math.PI / 2;
    seat.position.set(0, 0.43, 0.06);
    g.add(seat);
    return g;
  }

  function addDetailedVanity(parent, cx, cz, width, rotY = 0) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    addPart(g, new THREE.BoxGeometry(width, 0.54, 0.42), mats.oakWood, 0, 0.47, 0);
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

  // Ducha horizontal o lateral (mampara cruzando en Z = zGlass; regadera en muro "N" o muro "W")
  function addDetailedShowerZ(parent, x0, x1, zGlass, showerWallX, showerWallZ, wallSide = "N") {
    const midX = (x0 + x1) * 0.5;
    addBox(parent, x0 + 0.01, midX - 0.01, 0.02, 2.02, zGlass - 0.012, zGlass + 0.012, mats.glass);
    addBox(parent, midX + 0.01, x1 - 0.01, 0.02, 2.02, zGlass - 0.012, zGlass + 0.012, mats.glass);
    addBox(parent, x0, x1, 2.00, 2.04, zGlass - 0.02, zGlass + 0.02, mats.chrome);
    addBox(parent, midX - 0.015, midX + 0.015, 0.02, 2.02, zGlass - 0.02, zGlass + 0.02, mats.chrome);
    addBox(parent, midX + 0.10, midX + 0.13, 0.96, 1.18, zGlass - 0.04, zGlass + 0.04, mats.chrome);
    const rotY = wallSide === "W" ? Math.PI / 2 : 0;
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

    if (faceDir === "+X") {
      addBox(parent, x0, x1 - doorT - 0.006, y0, y1, z0, z1, mats.closetWhite);
      addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, y0 + 0.005, y1 - 0.005, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        const za = z0 + i * step + gap * 0.5;
        const zb = z0 + (i + 1) * step - gap * 0.5;
        addBox(parent, x1 - doorT, x1, y0 + 0.004, y1 - 0.004, za, zb, mats.cabinetWhiteDoor);
      }
    } else if (faceDir === "-X") {
      addBox(parent, x0 + doorT + 0.006, x1, y0, y1, z0, z1, mats.closetWhite);
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, y0 + 0.005, y1 - 0.005, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        const za = z0 + i * step + gap * 0.5;
        const zb = z0 + (i + 1) * step - gap * 0.5;
        addBox(parent, x0, x0 + doorT, y0 + 0.004, y1 - 0.004, za, zb, mats.cabinetWhiteDoor);
      }
    } else if (faceDir === "+Z") {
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
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    const span = isXFace ? (z1 - z0) : (x1 - x0);
    const doors = numDoors || Math.max(1, Math.round(span / 0.48));
    const step = span / doors;

    if (faceDir === "+X") {
      addBox(parent, x0, x1 - 0.06, yBottom, doorY0, z0 + 0.005, z1 - 0.005, mats.darkWood);
      addBox(parent, x0, x1 - doorT - 0.006, doorY0, bodyY1, z0, z1, mats.woodMelamine);
      if (topDrop > 0) {
        addBox(parent, x0, x1 - doorT - 0.006, bodyY1, yTop, z0, z0 + 0.02, mats.woodMelamine);
        addBox(parent, x0, x1 - doorT - 0.006, bodyY1, yTop, z1 - 0.02, z1, mats.woodMelamine);
      }
      addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, doorY0 + 0.005, doorY1, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      addBox(parent, x1 - doorT - 0.015, x1 - 0.004, doorY1, yTop, z0, z1, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const za = z0 + i * step + gap * 0.5;
        const zb = z0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) {
          const h3 = (doorY1 - doorY0) / 3;
          for (let d = 0; d < 3; d++) {
            addBox(parent, x1 - doorT, x1, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, za, zb, mats.woodMelamine);
          }
        } else {
          addBox(parent, x1 - doorT, x1, doorY0 + 0.004, doorY1 - 0.004, za, zb, mats.woodMelamine);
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
        const za = z0 + i * step + gap * 0.5;
        const zb = z0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) {
          const h3 = (doorY1 - doorY0) / 3;
          for (let d = 0; d < 3; d++) {
            addBox(parent, x0, x0 + doorT, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, za, zb, mats.woodMelamine);
          }
        } else {
          addBox(parent, x0, x0 + doorT, doorY0 + 0.004, doorY1 - 0.004, za, zb, mats.woodMelamine);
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

  function addDetailedPlant(parent, cx, cz, scale = 0.85, yBase = 0.02) {
    const g = placeGroup(parent, cx, yBase, cz, 0);
    g.scale.setScalar(scale);
    addPart(g, new THREE.CylinderGeometry(0.18, 0.14, 0.34, 14), mats.terracotta, 0, 0.17, 0);
    addPart(g, new THREE.CylinderGeometry(0.16, 0.16, 0.02, 12), mats.soil, 0, 0.33, 0);
    const leafGeo = new THREE.BoxGeometry(0.09, 0.012, 0.44);
    const frondCount = 10;
    for (let i = 0; i < frondCount; i++) {
      const a = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.2;
      const tier = i % 2;
      const pivot = new THREE.Group();
      pivot.position.set(0, 0.34 + tier * 0.08, 0);
      pivot.rotation.y = a;
      const tilt = tier === 0 ? 0.55 : 0.92;
      const mat = tier === 0 ? mats.plantLeaf : mats.plantLeafLight;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.26, 6), mats.plantLeaf);
      stem.position.set(0, 0.12, 0.06);
      stem.rotation.x = 0.4;
      pivot.add(stem);
      const blade = new THREE.Mesh(leafGeo, mat);
      blade.position.set(0, 0.28, 0.22);
      blade.rotation.x = tilt;
      pivot.add(blade);
      g.add(pivot);
    }
    return g;
  }

  // =========================================================================
  // 1. LOSA BASE Y PISOS ACABADOS (1:1 CAD B-202 · 13.42 × 6.01 m)
  // =========================================================================
  addBox(level1Group, 0.70, 2.35, -0.14, 0.00, 0.00, 2.49, mats.slabEdge);  // Saliente Lavandería NW
  addBox(level1Group, 2.35, 13.42, -0.14, 0.00, 0.84, 2.49, mats.slabEdge); // Cuerpo Principal Norte
  addBox(level1Group, 0.00, 13.42, -0.14, 0.00, 2.49, 6.01, mats.slabEdge); // Cocina + Cuerpo Principal Sur

  // Piso SPC Roble Natural fotorrealista 1:1 en Sala, Pasillo y Dormitorios
  addFloorBox(level1Group, 2.35, 13.27, 0.00, 0.014, 0.96, 5.86, mats.woodFloor, 2.40, 2.16);

  // Porcelanato gris 60x60 en Baño 2 y Baño 1 (sin cruzar tabiques ni coplanar con SPC)
  addFloorBox(level1Group, 7.46, 8.79, 0.002, 0.020, 1.67, 4.17, mats.greyTile, 2.40, 2.40);  // B-2
  addFloorBox(level1Group, 8.91, 10.21, 0.002, 0.020, 0.96, 4.62, mats.greyTile, 2.40, 2.40); // B-1

  // Cerámico marfil 60x60 en Cocina y Lavandería
  addFloorBox(level1Group, 0.85, 2.23, 0.002, 0.020, 0.15, 2.49, mats.ivoryTile, 2.40, 2.40); // Lavandería
  addFloorBox(level1Group, 1.48, 2.23, 0.002, 0.020, 2.49, 2.64, mats.ivoryTile, 2.40, 2.40); // Umbral Lav-Cocina
  addFloorBox(level1Group, 0.15, 2.35, 0.002, 0.020, 2.64, 5.86, mats.ivoryTile, 2.40, 2.40); // Kitchenette

  // =========================================================================
  // 2. MUROS PERIMETRALES, VENTANAS SISTEMA NOVA Y CELOSÍA
  // =========================================================================
  // Saliente Lavandería NW
  addWall(wallsGroup, 0.70, 1.00, 0.00, 0.15);
  addCelosia(wallsGroup, 1.00, 2.10, 0.00, 0.15, 0.04, WALL_H); // Celosía ventilación Lavandería
  addWall(wallsGroup, 2.10, 2.35, 0.00, 0.15);
  addWall(wallsGroup, 0.70, 0.85, 0.15, 2.49);                  // Muro Oeste Lavandería
  addWall(wallsGroup, 2.23, 2.35, 0.15, 2.64);                  // Muro Este Lavandería / TV Sala

  // Divisor Lavandería | Cocina (z = 2.49..2.64) + puerta Lavandería abre 90° Norte
  addWall(wallsGroup, 0.00, 1.48, 2.49, 2.64);
  addDoor(wallsGroup, 2.19, 2.49, 0.71, Math.PI / 2);

  // Muro Oeste Cocina + Muro Este Dorm 1
  addWall(wallsGroup, 0.00, 0.15, 2.64, 6.01);
  addWall(wallsGroup, 13.27, 13.42, 0.84, 6.01);

  // Muro Sur continuo (z = 5.86..6.01) con Puerta Principal Cedro + palanca (x = 3.15..4.05)
  addWall(wallsGroup, 0.15, 3.15, 5.86, 6.01);
  addDoor(wallsGroup, 3.19, 5.86, 0.86, Math.PI / 2, 2.08, true);
  addWall(wallsGroup, 4.05, 13.27, 5.86, 6.01);

  // Fachada Norte Cuerpo Principal (z = 0.84..0.96) — Sistema Nova sin parantes negros intermedios
  addWall(wallsGroup, 2.35, 2.55, 0.84, 0.96);
  addWindowSegment(wallsGroup, 2.55, 5.15, 0.84, 0.96, 0.92, WALL_H, 3); // Ventana Sala - Comedor
  addWall(wallsGroup, 5.15, 5.65, 0.84, 0.96);
  addWindowSegment(wallsGroup, 5.65, 7.15, 0.84, 0.96, 0.92, WALL_H, 2); // Ventana Dorm 2
  addWall(wallsGroup, 7.15, 9.05, 0.84, 0.96);
  addWindowSegment(wallsGroup, 9.05, 10.05, 0.84, 0.96, 1.55, WALL_H, 2); // Ventana alta Baño 1
  addWall(wallsGroup, 10.05, 10.50, 0.84, 0.96);
  addWindowSegment(wallsGroup, 10.50, 11.68, 0.84, 0.96, 0.92, WALL_H, 2); // Ventana Dorm 1
  addWall(wallsGroup, 11.68, 13.27, 0.84, 0.96);

  // =========================================================================
  // 3. TABIQUES INTERIORES Y PUERTAS (100% ABIERTAS A 90°)
  // =========================================================================
  // Sin muro ni barra alta entre Kitchenette y Sala: la U baja de muebles queda abierta hacia la Sala

  // Tabique Sala | Dorm 2 (termina en z = 4.86 para dejar abierto el pasadizo de 1.00 m!) + Tabique 0.12 clóset Dorm 2
  addWall(wallsGroup, 5.35, 5.47, 0.96, 4.86);
  addWall(wallsGroup, 5.47, 6.52, 4.74, 4.86);
  addWall(wallsGroup, 6.52, 6.64, 4.14, 4.86);          // Tabique 0.12 m costado Este clóset Dorm 2
  addDoor(wallsGroup, 7.30, 4.74, 0.68, Math.PI / 2);   // Puerta Dorm 2 abre 90° Norte pegada a muro Este

  // Tabique Dorm 2 | B-2 & Ducto + Ducto Norte B-2
  addWall(wallsGroup, 7.34, 7.46, 0.96, 4.86);
  addWall(wallsGroup, 7.46, 8.79, 0.96, 1.55, WALL_H);  // Ducto sanitario B-2
  addWall(wallsGroup, 7.46, 8.79, 1.55, 1.67);          // Muro Norte ducha B-2
  addWall(wallsGroup, 8.20, 8.79, 4.17, 4.29);          // Muro Sur B-2 (Este)
  addDoor(wallsGroup, 7.50, 4.17, 0.70, Math.PI / 2);   // Puerta B-2 abre 90° Norte pegada muro Oeste

  // Divisor B-2 | B-P (baja hasta z=5.02 creando jamba 0.28 m bajo B-P) + Puerta B-P + Puerta ingreso Suite x=8.91 (0.84 m)
  addWall(wallsGroup, 8.79, 8.91, 0.96, 5.02);
  addWall(wallsGroup, 8.91, 9.48, 4.62, 4.74);
  addDoor(wallsGroup, 10.17, 4.62, 0.70, Math.PI / 2);  // Puerta B-P abre 90° Norte pegada muro Este
  addDoor(wallsGroup, 8.91, 5.81, 0.84, 0);             // Puerta ingreso Suite Dorm 1 alineada a x=8.91, abre 90° Este pegada muro Sur

  // Divisor B-P | Dorm 1 (termina en z = 4.74) + Tabiques 0.12 m costados clósets Dorm 1
  addWall(wallsGroup, 10.21, 10.33, 0.96, 4.74);
  addWall(wallsGroup, 11.63, 11.75, 0.96, 1.56);        // Tabique 0.12 m costado Oeste clóset Norte Dorm 1
  addWall(wallsGroup, 11.14, 11.26, 5.26, 5.86);        // Tabique 0.12 m costado Oeste clóset Sur Dorm 1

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
      } else if (faceDir === "-Z") {
        addBox(parent, uPos - 0.007, uPos + 0.007, p1a, p1b, z0 - 0.027, z0 - 0.001, mats.aluminumPost);
        addBox(parent, uPos - 0.007, uPos + 0.007, p2a, p2b, z0 - 0.027, z0 - 0.001, mats.aluminumPost);
        addBox(parent, uPos - 0.008, uPos + 0.008, y0, y1, z0 - 0.044, z0 - 0.028, mats.aluminumHandle);
      } else if (faceDir === "+X") {
        addBox(parent, x1 + 0.001, x1 + 0.027, p1a, p1b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x1 + 0.001, x1 + 0.027, p2a, p2b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x1 + 0.028, x1 + 0.044, y0, y1, uPos - 0.008, uPos + 0.008, mats.aluminumHandle);
      } else if (faceDir === "-X") {
        addBox(parent, x0 - 0.027, x0 - 0.001, p1a, p1b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x0 - 0.027, x0 - 0.001, p2a, p2b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x0 - 0.044, x0 - 0.028, y0, y1, uPos - 0.008, uPos + 0.008, mats.aluminumHandle);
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
    } else if (faceDir === "-Z") {
      addBox(parent, x0, x1, 0.015, yTop, z0 + doorT + 0.006, z1, mats.closetWhite);
      addBox(parent, x0 + 0.004, x1 - 0.004, 0.065, yTop - 0.004, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      addBox(parent, x0, x1, 0.015, 0.064, z0 + 0.012, z0 + doorT + 0.005, mats.closetWhite);
      for (let i = 0; i < doors; i++) {
        const u0 = x0 + i * step + (i === 0 ? 0.002 : 0.003);
        const u1 = x0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
        addBox(parent, u0, u1, 0.066, yTop - 0.003, z0, z0 + doorT, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    }
  }

  addClosetMIAMI(furnitureGroup, 5.47, 6.52, 4.14, 4.74, "-Z", 2, 2.30);  // Clóset Dorm 2 (2 puertas)
  addClosetMIAMI(furnitureGroup, 11.75, 13.27, 0.96, 1.56, "+Z", 3, 2.30); // Clóset Norte Dorm 1 (3 puertas)
  addClosetMIAMI(furnitureGroup, 11.26, 13.27, 5.26, 5.86, "-Z", 4, 2.30); // Clóset Sur Dorm 1 (4 puertas, 2.01 m exactos CAD)

  // =========================================================================
  // 5. BAÑOS COMPLETOS (30×60 BLANCO + SARDINEL + DOBLE MAMPARA + LED)
  // =========================================================================
  // Baño 2 (x = 7.46..8.79, z = 1.67..4.17)
  addWallTilePanel(wallsGroup, 7.46, 7.476, 0.02, WALL_H - 0.04, 1.67, 4.17, mats.bathWallTile, 1.20, 1.20); // Oeste
  addWallTilePanel(wallsGroup, 7.46, 8.79, 0.02, WALL_H - 0.04, 1.67, 1.686, mats.bathWallTile, 1.20, 1.20); // Norte
  addWallTilePanel(wallsGroup, 8.774, 8.79, 0.02, WALL_H - 0.04, 1.67, 4.17, mats.bathWallTile, 1.20, 1.20); // Este
  addWallTilePanel(wallsGroup, 8.20, 8.79, 0.02, WALL_H - 0.04, 4.154, 4.17, mats.bathWallTile, 1.20, 1.20); // Sur
  addBox(furnitureGroup, 7.48, 8.77, 0.016, 0.095, 2.48, 2.56, mats.greyTile); // Sardinel B-2
  addDetailedShowerZ(furnitureGroup, 7.48, 8.77, 2.52, 8.12, 1.69);
  addDetailedToilet(furnitureGroup, 8.43, 2.98, -Math.PI / 2);                // Tanque pegado muro Este
  addDetailedVanity(furnitureGroup, 8.51, 3.68, 0.68, -Math.PI / 2);          // Ovalín + LED muro Este

  // Baño 1 Principal (x = 8.91..10.21, z = 0.96..4.62)
  addWallTilePanel(wallsGroup, 8.91, 8.926, 0.02, WALL_H - 0.04, 0.96, 4.62, mats.bathWallTile, 1.20, 1.20);  // Oeste
  addWallTilePanel(wallsGroup, 10.194, 10.21, 0.02, WALL_H - 0.04, 0.96, 4.62, mats.bathWallTile, 1.20, 1.20);// Este
  addWallTilePanel(wallsGroup, 8.91, 9.45, 0.02, WALL_H - 0.04, 4.604, 4.62, mats.bathWallTile, 1.20, 1.20);  // Sur
  addBox(furnitureGroup, 8.93, 10.19, 0.016, 0.095, 1.84, 1.92, mats.greyTile); // Sardinel B-1
  addDetailedShowerZ(furnitureGroup, 8.93, 10.19, 1.88, 8.93, 1.42, "W"); // Regadera en muro sólido Oeste (no en ventana Norte)
  addDetailedToilet(furnitureGroup, 9.27, 2.42, Math.PI / 2);                 // Tanque pegado muro Oeste
  addDetailedVanity(furnitureGroup, 9.19, 3.45, 0.86, Math.PI / 2);           // Ovalín + LED muro Oeste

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
    addBox(parent, x0, x1, y0 + t, yMid - t, z0, z0 + t, mats.closetWhite);
    addBox(parent, x0, x1, y0 + t, yMid - t, z1 - t, z1, mats.closetWhite);
    const bx0 = faceDir === "+X" ? x0 : x1 - t;
    addBox(parent, bx0, bx0 + t, y0 + t, yMid - t, z0 + t, z1 - t, mats.closetWhite);
    const mwW = (z1 - z0) - 0.085;
    const mwD = (x1 - x0) - 0.035;
    const mwH = 0.295;
    const cz = (z0 + z1) * 0.5;
    const cx = faceDir === "+X" ? (x1 - mwD * 0.5 - 0.008) : (x0 + mwD * 0.5 + 0.008);
    const mg = placeGroup(parent, cx, y0 + t, cz, faceDir === "+X" ? Math.PI / 2 : -Math.PI / 2);
    addPart(mg, new THREE.BoxGeometry(mwW, mwH, mwD), mats.blackFridge, 0, mwH * 0.5, 0);
    addPart(mg, new THREE.BoxGeometry(mwW * 0.68, mwH * 0.78, 0.014), mats.blackGlass, -mwW * 0.12, mwH * 0.5, mwD * 0.5 + 0.004);
    addPart(mg, new THREE.BoxGeometry(0.012, mwH * 0.66, 0.022), mats.chrome, mwW * 0.23, mwH * 0.5, mwD * 0.5 + 0.012);
    addPart(mg, new THREE.BoxGeometry(mwW * 0.20, 0.042, 0.012), mats.blackGlass, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.004);
    addPart(mg, new THREE.BoxGeometry(0.055, 0.016, 0.014), mats.warmLed, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.006);
    addPart(mg, new THREE.CylinderGeometry(0.016, 0.016, 0.018, 12), mats.chrome, mwW * 0.36, mwH * 0.34, mwD * 0.5 + 0.008, Math.PI / 2, 0, 0);
    addUpperCabinetRow(parent, x0, x1, z0, z1, yMid, yTop, faceDir, 2);
  }

  // Refrigeradora Negra esquina NW Cocina (SIN mueble alto encima)
  addRefriNegra3D(furnitureGroup, 0.49, 3.04, Math.PI / 2, 0.72, 1.80, 0.64);

  // Mostrador Oeste Cocina (z = 3.50..5.26): Encimera Gas FDV Black 60 + Campana FDV Class 60 + Nicho Microondas + Muebles altos blancos hasta el techo
  addLowerCabinetRow(furnitureGroup, 0.16, 0.76, 3.50, 5.26, 0.016, 0.86, "+X", 4, 3);
  addBox(furnitureGroup, 0.15, 0.78, 0.86, 0.90, 3.48, 5.26, mats.quartz);
  addWallTilePanel(furnitureGroup, 0.15, 0.172, 0.90, 1.62, 3.50, 5.84, mats.subwayTile, 0.81, 0.856);
  addEncimeraGasFDV60(furnitureGroup, 0.46, 4.35, 0.90, Math.PI / 2);
  addUpperCabinetRow(furnitureGroup, 0.16, 0.50, 3.50, 4.05, 1.56, WALL_H - 0.035, "+X", 1);
  addUpperCabinetRow(furnitureGroup, 0.16, 0.50, 4.05, 4.65, 1.70, WALL_H - 0.035, "+X", 2);
  addCampanaFDVClass60(furnitureGroup, 0.16, 4.35, 1.56, Math.PI / 2);
  addNichoMicroondas3D(furnitureGroup, 0.16, 0.52, 4.65, 5.26, 1.56, WALL_H - 0.035, "+X");
  addBox(furnitureGroup, 0.16, 0.44, 1.545, 1.56, 3.52, 4.03, mats.warmLed);
  addBox(furnitureGroup, 0.16, 0.44, 1.545, 1.56, 4.67, 5.24, mats.warmLed);

  // Mostrador Sur Cocina (x = 0.76..1.75, z = 5.26..5.85): Poza Inox 3D centrada + Cuarzo con encastre + Muebles altos blancos hasta el techo
  addLowerCabinetRow(furnitureGroup, 0.76, 1.75, 5.26, 5.85, 0.016, 0.86, "-Z", 2, -1, 0.20);
  addBox(furnitureGroup, 0.15, 1.01, 0.86, 0.90, 5.26, 5.86, mats.quartz);
  addBox(furnitureGroup, 1.49, 2.35, 0.86, 0.90, 5.26, 5.86, mats.quartz);
  addBox(furnitureGroup, 1.01, 1.49, 0.86, 0.90, 5.26, 5.37, mats.quartz);
  addBox(furnitureGroup, 1.01, 1.49, 0.86, 0.90, 5.73, 5.86, mats.quartz);
  addWallTilePanel(furnitureGroup, 0.172, 2.35, 0.90, 1.62, 5.838, 5.86, mats.subwayTile, 0.81, 0.856);
  addLavaderoInox3D(furnitureGroup, 1.25, 5.55, 0.90, Math.PI, 0.48, 0.40, 0.17);
  addUpperCabinetRow(furnitureGroup, 0.52, 2.35, 5.50, 5.85, 1.56, WALL_H - 0.035, "-Z", 4);
  addBox(furnitureGroup, 0.54, 2.33, 1.545, 1.56, 5.54, 5.84, mats.warmLed);

  // Brazo Este U-Kitchenette (x = 1.75..2.35, z = 3.55..5.85): 100% mueble bajo en U melamina madera + cuarzo y 2 sillas altas
  addLowerCabinetRow(furnitureGroup, 1.75, 2.33, 3.55, 5.85, 0.016, 0.86, "-X", 4, -1);
  addBox(furnitureGroup, 2.27, 2.35, 0.016, 0.11, 3.55, 5.85, mats.darkWood);     // Zócalo oscuro embutido bajo barra Sala
  addBox(furnitureGroup, 2.33, 2.35, 0.11, 0.86, 3.55, 5.85, mats.woodMelamine);  // Respaldo melamina madera hacia Sala-Comedor
  addBox(furnitureGroup, 1.75, 2.56, 0.86, 0.90, 3.55, 5.26, mats.quartz);        // Cuarzo continuo brazo Este U con voladizo barra
  addBox(furnitureGroup, 2.38, 2.48, 0.84, 0.858, 3.62, 5.18, mats.warmLed);
  addDetailedBarstool(furnitureGroup, 2.66, 3.98, Math.PI / 2);
  addDetailedBarstool(furnitureGroup, 2.66, 4.66, Math.PI / 2);
  addDetailedPlant(furnitureGroup, 2.15, 5.05, 0.34, 0.90);

  // Lavandería NW: Lavarropa Trébol Amazonas 2.0 Blanco 3D + 1 Lavadora carga frontal
  addLavarropaAmazonas3D(furnitureGroup, 1.13, 0.52, Math.PI / 2);
  addBox(furnitureGroup, 0.87, 1.48, 0.02, 0.86, 1.05, 1.68, mats.darkFrame);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.04, 18), mats.blackGlass);
  drum.rotation.z = Math.PI / 2;
  drum.position.set(px(1.49), 0.48, pz(1.365));
  furnitureGroup.add(drum);
  const drumRing = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.02, 8, 20), mats.chrome);
  drumRing.rotation.y = Math.PI / 2;
  drumRing.position.set(px(1.50), 0.48, pz(1.365));
  furnitureGroup.add(drumRing);

  // =========================================================================
  // 7. SALA - COMEDOR (x = 2.35..5.35, z = 0.96..5.86)
  // =========================================================================
  // Mueble TV en muro Oeste (x = 2.35, mirando +X Este) + Sofá en muro Este (x = 5.35, mirando -X Oeste)
  addBox(furnitureGroup, 2.36, 2.74, 0.02, 0.44, 1.15, 2.48, mats.walnutWood);
  addBox(furnitureGroup, 2.38, 2.43, 0.84, 1.56, 1.25, 2.38, mats.blackGlass);
  addBox(furnitureGroup, 2.95, 5.15, 0.015, 0.024, 1.08, 3.02, mats.rug);
  addDetailedSofa(furnitureGroup, 4.92, 1.92, 1.76, 0.82, Math.PI / 2); // Respaldo al Este (+X) pegado muro 5.35, frente mira al TV (-X Oeste)
  addDetailedCoffeeTable(furnitureGroup, 3.85, 1.92, 0.26, 0.44, 0.36);

  // Comedor redondo 4 sillas (zona Sur Sala)
  const dtX = 4.35, dtZ = 4.42;
  const dTop = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.045, 28), mats.oakWood);
  dTop.position.set(px(dtX), 0.76, pz(dtZ));
  furnitureGroup.add(dTop);
  const dPed = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.21, 0.74, 18), mats.walnutWood);
  dPed.position.set(px(dtX), 0.37, pz(dtZ));
  furnitureGroup.add(dPed);
  for (let c = 0; c < 4; c++) {
    const a = (Math.PI / 4) + (c * Math.PI) / 2;
    const cx = dtX + Math.cos(a) * 0.56;
    const cz = dtZ + Math.sin(a) * 0.56;
    addDetailedDiningChair(furnitureGroup, cx, cz, Math.atan2(-(dtX - cx), -(dtZ - cz)));
  }
  addDetailedPlant(furnitureGroup, 2.55, 2.52, 0.56, 0.02); // Planta junto al mueble TV (pasillo 100% libre)

  // =========================================================================
  // 8. DORMITORIOS (CAMAS ACOLCHADAS REALISTAS 3D)
  // =========================================================================
  // Dormitorio 2 (cama 1.08 x 1.92 m, cabecera al Norte z=0.96, velador lado Este interior)
  addDetailedBed(furnitureGroup, 6.08, 2.04, 1.06, 1.92, Math.PI, "left");

  // Dormitorio Principal (Queen 1.56 x 1.96 m, cabecera al Este x=13.25, 2 veladores)
  addBox(furnitureGroup, 10.75, 13.05, 0.015, 0.024, 2.15, 4.65, mats.rug);
  addDetailedBed(furnitureGroup, 12.16, 3.41, 1.56, 1.96, Math.PI / 2, "both");

  // =========================================================================
  // 8B. ZÓCALOS OFICIALES MEMORIA MIAMI (100% PEGADOS A MURO, CERO CRUCES DE PUERTA)
  // =========================================================================
  // Sala - Comedor + Pasadizo hacia Dormitorios
  addZocalo(wallsGroup, 2.35, 5.35, 0.96, 0.972, 0.07, mats.zocaloSPC);   // Norte Sala
  addZocalo(wallsGroup, 2.35, 2.362, 0.96, 2.64, 0.07, mats.zocaloSPC);  // Oeste TV Sala
  addZocalo(wallsGroup, 5.338, 5.35, 0.96, 4.86, 0.07, mats.zocaloSPC);  // Este Sala (para en z=4.86, pasillo libre!)
  addZocalo(wallsGroup, 2.35, 3.15, 5.848, 5.86, 0.07, mats.zocaloSPC);  // Sur Sala Oeste puerta principal
  addZocalo(wallsGroup, 4.05, 8.91, 5.848, 5.86, 0.07, mats.zocaloSPC);  // Sur Sala + Pasadizo hasta puerta Suite
  addZocalo(wallsGroup, 5.35, 6.64, 4.86, 4.872, 0.07, mats.zocaloSPC);  // Pasillo Norte bajo clóset Dorm 2 (para antes puerta)
  addZocalo(wallsGroup, 7.46, 7.472, 4.29, 4.86, 0.07, mats.zocaloSPC);  // Pasillo entrada B-2 Oeste
  addZocalo(wallsGroup, 8.20, 8.79, 4.29, 4.302, 0.07, mats.zocaloSPC);  // Pasillo Norte bajo B-2 (para antes puerta B-2)
  addZocalo(wallsGroup, 8.778, 8.79, 4.29, 5.02, 0.07, mats.zocaloSPC);  // Pasillo entrada B-2 Este hasta jamba z=5.02

  // Dormitorio 2
  addZocalo(wallsGroup, 5.47, 7.34, 0.96, 0.972, 0.07, mats.zocaloSPC);  // Norte Dorm 2
  addZocalo(wallsGroup, 5.47, 5.482, 0.96, 4.14, 0.07, mats.zocaloSPC);  // Oeste Dorm 2
  addZocalo(wallsGroup, 7.328, 7.34, 0.96, 4.74, 0.07, mats.zocaloSPC);  // Este Dorm 2
  addZocalo(wallsGroup, 6.64, 6.652, 4.14, 4.74, 0.07, mats.zocaloSPC);  // Cara Este tabique clóset Dorm 2

  // Suite Dormitorio Principal
  addZocalo(wallsGroup, 8.79, 8.91, 5.02, 5.032, 0.07, mats.zocaloSPC);  // Punta Sur tabique B-2|B-P frente puerta Suite
  addZocalo(wallsGroup, 8.91, 8.922, 4.74, 5.02, 0.07, mats.zocaloSPC);  // Retorno divisor B-2|B-P frente hall
  addZocalo(wallsGroup, 8.91, 9.48, 4.74, 4.752, 0.07, mats.zocaloSPC);  // Hall Suite bajo B-P (para antes puerta B-P)
  addZocalo(wallsGroup, 8.91, 11.14, 5.848, 5.86, 0.07, mats.zocaloSPC); // Sur Hall Suite + Dorm 1 hasta tabique clóset
  addZocalo(wallsGroup, 10.33, 11.63, 0.96, 0.972, 0.07, mats.zocaloSPC);// Norte Dorm 1
  addZocalo(wallsGroup, 11.618, 11.63, 0.96, 1.56, 0.07, mats.zocaloSPC);// Cara Oeste tabique clóset Norte Dorm 1
  addZocalo(wallsGroup, 10.33, 10.342, 0.96, 4.74, 0.07, mats.zocaloSPC);// Oeste Dorm 1 (hasta z=4.74)
  addZocalo(wallsGroup, 13.258, 13.27, 1.56, 5.26, 0.07, mats.zocaloSPC);// Este Dorm 1
  addZocalo(wallsGroup, 11.128, 11.14, 5.26, 5.86, 0.07, mats.zocaloSPC);// Cara Oeste tabique clóset Sur Dorm 1

  // Lavandería Marfil h = 10 cm (cero cruce puerta Lavandería)
  addZocalo(wallsGroup, 2.218, 2.23, 0.15, 2.49, 0.10, mats.zocaloMarfil);
  addZocalo(wallsGroup, 0.85, 1.48, 2.478, 2.49, 0.10, mats.zocaloMarfil);
  addZocalo(wallsGroup, 0.85, 0.862, 1.70, 2.49, 0.10, mats.zocaloMarfil);

  // =========================================================================
  // 9. TECHO TRASLÚCIDO OPCIONAL & RÓTULOS CAD
  // =========================================================================
  addBox(roofGroup, 0.70, 2.35, WALL_H + 0.01, WALL_H + 0.09, 0.00, 2.49, mats.roofGlass);
  addBox(roofGroup, 2.35, 13.42, WALL_H + 0.01, WALL_H + 0.09, 0.84, 2.49, mats.roofGlass);
  addBox(roofGroup, 0.00, 13.42, WALL_H + 0.01, WALL_H + 0.09, 2.49, 6.01, mats.roofGlass);

  const roomLabels = [
    ["LAVANDERÍA", "2.30 × 1.35 m", 1.54, 1.75, 1.32],
    ["KITCHENETTE", "3.20 × 2.15 m", 1.25, 1.75, 4.25],
    ["SALA - COMEDOR", "4.85 × 2.70 m", 3.85, 1.85, 3.25],
    ["DORM. 2", "1.85 × 3.15 m", 6.40, 1.75, 2.75],
    ["BAÑO 2", "2.60 × 1.15 m", 8.12, 1.75, 2.95],
    ["BAÑO PPAL.", "3.65 × 1.40 m", 9.56, 1.75, 2.85],
    ["DORM. PRINCIPAL", "4.90 × 2.90 m", 11.80, 1.75, 3.40],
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
      width: 13.42,
      mainWidth: 13.12,
      length: 6.01,
      wallHeight: WALL_H,
      centerX: CX,
      centerZ: CZ,
    },
  };
}
