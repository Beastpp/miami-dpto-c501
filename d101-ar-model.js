/**
 * Dpto. D-101 Flat + Gran Terraza Privada (2 Dorm · 118.98 m²) — Modelo 3D Arquitectónico CAD-Exacto (Proyecto MIAMI · Torre D)
 * Escala: 1 unidad Three.js = 1 metro real.
 * Ejes locales antes de centrar:
 *   X: Oeste (0.00) -> Este (13.72) [interior 13.42 m]
 *   Z: Norte (0.00) -> Sur (8.45)   [Terraza Norte 1.99 m con Muro Verde B-104 + Cuerpo Principal 6.11 m]
 *   Y: Altura (0.00 piso acabado; 2.49 altura corte muros)
 */

const CX = 6.86;   // Centro en X (0.00..13.72)
const CZ = 4.30;   // Centro en Z (0.00..8.60 -> 0.15+1.99+6.26+0.20 = 8.60 m exactos CAD)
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
    ctx.fillStyle = "#faf9f6";
    ctx.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows, cols = 3, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const v = 247 + ((r * 3 + c * 5 + 10) % 6);
        ctx.fillStyle = `rgb(${v},${v - 1},${v - 3})`;
        ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      }
    }
    ctx.strokeStyle = "#919aa6";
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
    ctx.fillStyle = "#f7f7f5";
    ctx.fillRect(0, 0, w, h);
    const rows = 4, rh = h / rows, cols = 2, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = 245 + ((r + c) % 2) * 3;
        ctx.fillStyle = `rgb(${v},${v},${v - 2})`;
        ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
    ctx.strokeStyle = "#9aa3ae";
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

  // Muro verde perimetral Piso 1 estilo B-104 (follaje oliva-esmeralda orgánico sin rayas)
  const hedgeSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#24401b";
    ctx.fillRect(0, 0, w, h);
    const rnd = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < 1200; i++) {
      const x = rnd(i * 3 + 1) * w;
      const y = rnd(i * 3 + 2) * h;
      const r = 3.5 + rnd(i * 3 + 3) * 6.5;
      const shade = i % 4;
      ctx.fillStyle = shade === 0 ? "#2d5322" : shade === 1 ? "#3c6c2c" : shade === 2 ? "#1e3616" : "#4a7d34";
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.68, rnd(i * 5) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 6, 1);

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
    hedgeMap: toTex(hedgeSpec),
  };
}

function makeMaterials(THREE, texs) {
  return {
    wallBody: new THREE.MeshStandardMaterial({ color: 0xf1eee9, roughness: 0.85, metalness: 0.02 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0x5c5a56, roughness: 0.75, metalness: 0.05 }),
    slabEdge: new THREE.MeshStandardMaterial({ color: 0xd9d4cc, roughness: 0.88, metalness: 0.02 }),
    woodFloor: new THREE.MeshStandardMaterial({ map: texs.woodMap, bumpMap: texs.woodMap, bumpScale: 0.012, roughness: 0.56, metalness: 0.04 }),
    greyTile: new THREE.MeshStandardMaterial({ map: texs.greyTileMap, roughness: 0.48, metalness: 0.05 }),
    ivoryTile: new THREE.MeshStandardMaterial({ map: texs.ivoryTileMap, roughness: 0.44, metalness: 0.04 }),
    oakWood: new THREE.MeshStandardMaterial({ color: 0xb78452, roughness: 0.52, metalness: 0.04 }),
    walnutWood: new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.48, metalness: 0.05 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x453528, roughness: 0.56, metalness: 0.05 }),
    closetWhite: new THREE.MeshStandardMaterial({ color: 0xf5f3ef, roughness: 0.42, metalness: 0.03 }),
    cabinetWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xf9f8f5, roughness: 0.36, metalness: 0.04 }),
    cabinetGap: new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.72, metalness: 0.10 }),
    woodMelamine: new THREE.MeshStandardMaterial({ map: texs.woodMelMap, roughness: 0.48, metalness: 0.04 }),
    subwayTile: new THREE.MeshStandardMaterial({ map: texs.subwayMap, roughness: 0.22, metalness: 0.06 }),
    bathWallTile: new THREE.MeshStandardMaterial({ map: texs.bathWallMap, roughness: 0.20, metalness: 0.06 }),
    hedgeWall: new THREE.MeshStandardMaterial({ map: texs.hedgeMap, roughness: 0.86, metalness: 0.0 }),
    cedarWood: new THREE.MeshStandardMaterial({ color: 0x7b4226, roughness: 0.44, metalness: 0.05 }),
    glossWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xfefefd, roughness: 0.14, metalness: 0.08 }),
    zocaloSPC: new THREE.MeshStandardMaterial({ color: 0xa67648, roughness: 0.48, metalness: 0.04 }),
    zocaloGris: new THREE.MeshStandardMaterial({ color: 0x8e969e, roughness: 0.44, metalness: 0.06 }),
    zocaloMarfil: new THREE.MeshStandardMaterial({ color: 0xd6cfc0, roughness: 0.44, metalness: 0.05 }),
    castIron: new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.78, metalness: 0.35 }),
    burnerAlum: new THREE.MeshStandardMaterial({ color: 0xc2c8d0, roughness: 0.30, metalness: 0.45 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xfcfcfa, roughness: 0.16, metalness: 0.06 }),
    porcelainInner: new THREE.MeshStandardMaterial({ color: 0xe6eaee, roughness: 0.22, metalness: 0.06 }),
    quartz: new THREE.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.22, metalness: 0.08 }),
    darkFrame: new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.38, metalness: 0.42 }),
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
    novaRail: new THREE.MeshStandardMaterial({ color: 0x2f2722, roughness: 0.34, metalness: 0.45 }),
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

export function createD101FlatModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "D101_Flat_Root";

  const level1Group = new THREE.Group();
  level1Group.name = "Planta_D101";

  const wallsGroup = new THREE.Group();
  wallsGroup.name = "Muros_D101";
  level1Group.add(wallsGroup);

  const furnitureGroup = new THREE.Group();
  furnitureGroup.name = "Mobiliario_D101";
  level1Group.add(furnitureGroup);

  const roofGroup = new THREE.Group();
  roofGroup.name = "Techo_D101";
  roofGroup.visible = false;
  level1Group.add(roofGroup);

  const labelsGroup = new THREE.Group();
  labelsGroup.name = "Cotas_D101";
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

  function addWindowSegment(parent, x0, x1, z0, z1, sillH, topH = WALL_H, panes = 3) {
    if (sillH > 0.02) addWall(parent, x0, x1, z0, z1, sillH, 0);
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

  function addDetailedSofa(parent, cx, cz, width, depth, rotY, seatMat = mats.fabricLight, accentMat = mats.fabricWarm) {
    const g = placeGroup(parent, cx, 0.025, cz, rotY);
    const legH = 0.11, armW = 0.14, innerW = width - armW * 2;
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
    const nSeats = 3, sw = (innerW - 0.04) / nSeats;
    for (let i = 0; i < nSeats; i++) {
      const sx = -innerW * 0.5 + sw * (i + 0.5) + 0.02;
      addPlushCushion(g, sw - 0.02, 0.16, depth - 0.20, mats.fabricCream, sx, legH + 0.21, -0.06);
      addPlushCushion(g, sw - 0.04, 0.36, 0.17, seatMat, sx, legH + 0.44, depth * 0.5 - 0.22, -0.18, 0, 0);
    }
    addPlushCushion(g, 0.32, 0.28, 0.11, accentMat, -innerW * 0.38, legH + 0.40, depth * 0.5 - 0.33, -0.22, 0.38, 0.08);
    addPlushCushion(g, 0.32, 0.28, 0.11, accentMat,  innerW * 0.38, legH + 0.40, depth * 0.5 - 0.33, -0.22, -0.38, -0.08);
    return g;
  }

  function addDetailedArmchair(parent, cx, cz, rotY, fabricMat = mats.fabricCream) {
    const g = placeGroup(parent, cx, 0.025, cz, rotY);
    addPart(g, new THREE.CylinderGeometry(0.24, 0.28, 0.05, 16), mats.darkWood, 0, 0.025, 0);
    addPart(g, new THREE.CylinderGeometry(0.05, 0.06, 0.14, 10), mats.darkWood, 0, 0.11, 0);
    addPlushCushion(g, 0.60, 0.18, 0.58, fabricMat, 0, 0.27, -0.02);
    addPlushCushion(g, 0.54, 0.38, 0.14, fabricMat, 0, 0.50, 0.22, -0.14, 0, 0);
    addPlushCushion(g, 0.14, 0.28, 0.42, fabricMat, -0.27, 0.44, 0.02);
    addPlushCushion(g, 0.14, 0.28, 0.42, fabricMat,  0.27, 0.44, 0.02);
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

  function addDetailedCoffeeTable(parent, cx, cz, rx = 0.28, rz = 0.48, h = 0.36) {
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
    addPart(g, new THREE.BoxGeometry(0.20, 0.024, 0.15), mats.closetWhite, -0.04, h + 0.032, 0.05, 0, 0.22, 0);
    addPart(g, new THREE.CylinderGeometry(0.045, 0.035, 0.07, 10), mats.terracotta, 0.06, h + 0.055, -0.10);
    return g;
  }

  function addDetailedBed(parent, cx, cz, width = 1.62, length = 2.00, rotY = 0, nightstands = "both") {
    const g = placeGroup(parent, cx, 0.025, cz, rotY);
    addPart(g, new THREE.BoxGeometry(width + 0.06, 0.24, length + 0.06), mats.fabricCharcoal, 0, 0.16, 0);
    const headZ = length * 0.5 + 0.05;
    addPart(g, new THREE.BoxGeometry(width + 0.12, 1.04, 0.08), mats.fabricCharcoal, 0, 0.54, headZ);
    const panels = width >= 1.55 ? 7 : 5;
    const pw = (width + 0.06) / panels;
    for (let i = 0; i < panels; i++) {
      const px0 = -(width + 0.06) * 0.5 + pw * (i + 0.5);
      addPart(g, new THREE.CylinderGeometry(pw * 0.46, pw * 0.46, 1.00, 10), mats.fabricWarm, px0, 0.55, headZ - 0.035);
    }
    addPlushCushion(g, width, 0.22, length - 0.04, mats.bedSheet, 0, 0.36, -0.02);
    addPlushCushion(g, width + 0.06, 0.14, length * 0.72, mats.duvetGrey, 0, 0.45, -length * 0.15);
    addPlushCushion(g, width + 0.09, 0.11, length * 0.28, mats.fabricCharcoal, 0, 0.49, -length * 0.32);
    const pOff = width * 0.24;
    const pW = width >= 1.55 ? 0.62 : 0.48;
    addPlushCushion(g, pW, 0.16, 0.36, mats.bedSheet, -pOff, 0.53, length * 0.34, 0.24, 0, 0);
    addPlushCushion(g, pW, 0.16, 0.36, mats.bedSheet,  pOff, 0.53, length * 0.34, 0.24, 0, 0);
    addPlushCushion(g, pW * 0.78, 0.14, 0.26, mats.fabricWarm, -pOff * 0.9, 0.52, length * 0.19, 0.34, 0.08, 0);
    addPlushCushion(g, pW * 0.78, 0.14, 0.26, mats.fabricWarm,  pOff * 0.9, 0.52, length * 0.19, 0.34, -0.08, 0);

    const sides = nightstands === "both" ? [-1, 1] : nightstands === "left" ? [-1] : nightstands === "right" ? [1] : [];
    for (const side of sides) {
      const nx = side * (width * 0.5 + 0.28);
      const nz = length * 0.5 - 0.22;
      addPart(g, new THREE.BoxGeometry(0.40, 0.44, 0.36), mats.darkWood, nx, 0.24, nz);
      addPart(g, new THREE.BoxGeometry(0.34, 0.15, 0.02), mats.walnutWood, nx, 0.34, nz - 0.185);
      addPart(g, new THREE.BoxGeometry(0.08, 0.018, 0.025), mats.chrome, nx, 0.34, nz - 0.20);
      addPart(g, new THREE.CylinderGeometry(0.045, 0.06, 0.14, 12), mats.darkFrame, nx, 0.52, nz);
      addPart(g, new THREE.CylinderGeometry(0.08, 0.12, 0.14, 14), mats.bedSheet, nx, 0.64, nz);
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

  function addDetailedVanity(parent, cx, cz, width, rotY = 0, isGuestBowl = false) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    addPart(g, new THREE.BoxGeometry(width, 0.54, 0.44), mats.oakWood, 0, 0.47, 0);
    addPart(g, new THREE.BoxGeometry(width + 0.02, 0.04, 0.46), mats.quartz, 0, 0.76, 0);
    if (isGuestBowl) {
      const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.145, 0.12, 22, 1, true), mats.porcelain);
      outer.scale.set(1.08, 1, 0.96); outer.position.set(0, 0.84, 0.02); g.add(outer);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.014, 10, 24), mats.porcelain);
      rim.rotation.x = Math.PI / 2; rim.scale.set(1.08, 0.96, 1); rim.position.set(0, 0.896, 0.02); g.add(rim);
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.09, 20), mats.porcelainInner);
      inner.scale.set(1.06, 1, 0.94); inner.position.set(0, 0.832, 0.02); g.add(inner);
      addPart(g, new THREE.CylinderGeometry(0.024, 0.024, 0.006, 14), mats.chrome, 0, 0.878, 0.02);
      addPart(g, new THREE.CylinderGeometry(0.022, 0.024, 0.01, 14), mats.chrome, 0, 0.785, -0.155);
      addPart(g, new THREE.CylinderGeometry(0.015, 0.017, 0.21, 14), mats.chrome, 0, 0.89, -0.155);
      const spoutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.98, -0.155), new THREE.Vector3(0, 1.02, -0.11),
        new THREE.Vector3(0, 1.00, -0.05), new THREE.Vector3(0, 0.97, -0.03),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 14, 0.010, 10, false), mats.chrome));
      addPart(g, new THREE.BoxGeometry(0.012, 0.012, 0.065), mats.chrome, 0, 1.005, -0.13, -0.22, 0, 0);
    } else {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.016, 10, 24), mats.porcelain);
      rim.rotation.x = Math.PI / 2; rim.scale.set(1.22, 0.88, 1); rim.position.set(0, 0.786, 0.025); g.add(rim);
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.022, 22), mats.porcelainInner);
      inner.scale.set(1.20, 1, 0.86); inner.position.set(0, 0.775, 0.025); g.add(inner);
      addPart(g, new THREE.CylinderGeometry(0.024, 0.024, 0.008, 14), mats.chrome, 0, 0.787, 0.025);
      addPart(g, new THREE.CylinderGeometry(0.022, 0.024, 0.01, 14), mats.chrome, 0, 0.785, -0.155);
      addPart(g, new THREE.CylinderGeometry(0.015, 0.017, 0.13, 14), mats.chrome, 0, 0.85, -0.155);
      const spoutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.90, -0.155), new THREE.Vector3(0, 0.93, -0.105), new THREE.Vector3(0, 0.905, -0.045),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 14, 0.010, 10, false), mats.chrome));
      addPart(g, new THREE.BoxGeometry(0.012, 0.012, 0.065), mats.chrome, 0, 0.925, -0.13, -0.22, 0, 0);
    }
    addPart(g, new THREE.BoxGeometry(width * 0.86, 0.76, 0.025), mats.warmLed, 0, 1.48, -0.215);
    addPart(g, new THREE.BoxGeometry(width * 0.82, 0.72, 0.03), mats.mirrorGlass, 0, 1.48, -0.205);
    return g;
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
    const diagLen = Math.hypot(inW * 0.82, inD * 0.82), diagAng = Math.atan2(inD, inW);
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
      new THREE.Vector3(0, 0.100, fz), new THREE.Vector3(0, 0.265, fz),
      new THREE.Vector3(0, 0.345, fz + 0.065), new THREE.Vector3(0, 0.340, fz + 0.150),
      new THREE.Vector3(0, 0.275, fz + 0.195), new THREE.Vector3(0, 0.235, fz + 0.198),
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
    slope.position.set(0, 0.725, 0.12); slope.rotation.x = -0.68; g.add(slope);
    for (let r = 0; r < 6; r++) {
      const t = (r + 0.5) / 6;
      addPart(g, new THREE.BoxGeometry(inW - 0.035, 0.011, 0.015), mats.porcelain, 0, 0.655 + t * 0.145, 0.035 + t * 0.175, -0.68, 0, 0);
    }
    const fz = -D * 0.5 + 0.068;
    addPart(g, new THREE.CylinderGeometry(0.024, 0.026, 0.010, 14), mats.chrome, 0, yRim + 0.005, fz);
    addPart(g, new THREE.CylinderGeometry(0.017, 0.019, 0.085, 14), mats.chrome, 0, yRim + 0.048, fz);
    addPart(g, new THREE.CylinderGeometry(0.011, 0.011, 0.026, 10), mats.chrome, 0.020, yRim + 0.062, fz, 0, 0, Math.PI / 2);
    addPart(g, new THREE.BoxGeometry(0.010, 0.010, 0.062), mats.chrome, 0.032, yRim + 0.062, fz + 0.024);
    const lCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, yRim + 0.080, fz), new THREE.Vector3(0, yRim + 0.190, fz),
      new THREE.Vector3(0, yRim + 0.245, fz + 0.055), new THREE.Vector3(0, yRim + 0.235, fz + 0.130),
      new THREE.Vector3(0, yRim + 0.185, fz + 0.155),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lCurve, 20, 0.0095, 10, false), mats.chrome));
    addPart(g, new THREE.CylinderGeometry(0.012, 0.011, 0.018, 12), mats.chrome, 0, yRim + 0.178, fz + 0.155);
    return g;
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
    const gap = 0.008, doorT = 0.020;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    const span = isXFace ? (z1 - z0) : (x1 - x0);
    const doors = numDoors || Math.max(1, Math.round(span / 0.40));
    const step = span / doors;
    if (faceDir === "+X") {
      addBox(parent, x0, x1 - doorT - 0.006, y0, y1, z0, z1, mats.closetWhite);
      addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, y0 + 0.005, y1 - 0.005, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        addBox(parent, x1 - doorT, x1, y0 + 0.004, y1 - 0.004, z0 + i * step + gap * 0.5, z0 + (i + 1) * step - gap * 0.5, mats.cabinetWhiteDoor);
      }
    } else if (faceDir === "-X") {
      addBox(parent, x0 + doorT + 0.006, x1, y0, y1, z0, z1, mats.closetWhite);
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, y0 + 0.005, y1 - 0.005, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        addBox(parent, x0, x0 + doorT, y0 + 0.004, y1 - 0.004, z0 + i * step + gap * 0.5, z0 + (i + 1) * step - gap * 0.5, mats.cabinetWhiteDoor);
      }
    } else if (faceDir === "+Z") {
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
        const za = z0 + i * step + gap * 0.5, zb = z0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) {
          const h3 = (doorY1 - doorY0) / 3;
          for (let d = 0; d < 3; d++) addBox(parent, x1 - doorT, x1, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, za, zb, mats.woodMelamine);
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
        const za = z0 + i * step + gap * 0.5, zb = z0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) {
          const h3 = (doorY1 - doorY0) / 3;
          for (let d = 0; d < 3; d++) addBox(parent, x0, x0 + doorT, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, za, zb, mats.woodMelamine);
        } else {
          addBox(parent, x0, x0 + doorT, doorY0 + 0.004, doorY1 - 0.004, za, zb, mats.woodMelamine);
        }
      }
    }
  }

  function addNichoMicroondas3D(parent, x0, x1, z0, z1, y0, yTop, faceDir) {
    const nichoH = 0.40, yMid = y0 + nichoH, t = 0.020;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    addBox(parent, x0, x1, y0, y0 + t, z0, z1, mats.closetWhite);
    addBox(parent, x0, x1, yMid - t, yMid, z0, z1, mats.closetWhite);
    if (isXFace) {
      addBox(parent, x0, x1, y0 + t, yMid - t, z0, z0 + t, mats.closetWhite);
      addBox(parent, x0, x1, y0 + t, yMid - t, z1 - t, z1, mats.closetWhite);
      const bx0 = faceDir === "+X" ? x0 : x1 - t;
      addBox(parent, bx0, bx0 + t, y0 + t, yMid - t, z0 + t, z1 - t, mats.closetWhite);
      const mwW = (z1 - z0) - 0.085, mwD = (x1 - x0) - 0.035, mwH = 0.295;
      const cz = (z0 + z1) * 0.5;
      const cx = faceDir === "+X" ? (x1 - mwD * 0.5 - 0.008) : (x0 + mwD * 0.5 + 0.008);
      const mg = placeGroup(parent, cx, y0 + t, cz, faceDir === "+X" ? Math.PI / 2 : -Math.PI / 2);
      addPart(mg, new THREE.BoxGeometry(mwW, mwH, mwD), mats.blackFridge, 0, mwH * 0.5, 0);
      addPart(mg, new THREE.BoxGeometry(mwW * 0.68, mwH * 0.78, 0.014), mats.blackGlass, -mwW * 0.12, mwH * 0.5, mwD * 0.5 + 0.004);
      addPart(mg, new THREE.BoxGeometry(0.012, mwH * 0.66, 0.022), mats.chrome, mwW * 0.23, mwH * 0.5, mwD * 0.5 + 0.012);
      addPart(mg, new THREE.BoxGeometry(mwW * 0.20, 0.042, 0.012), mats.blackGlass, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.004);
      addPart(mg, new THREE.BoxGeometry(0.055, 0.016, 0.014), mats.warmLed, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.006);
      addPart(mg, new THREE.CylinderGeometry(0.016, 0.016, 0.018, 12), mats.chrome, mwW * 0.36, mwH * 0.34, mwD * 0.5 + 0.008, Math.PI / 2, 0, 0);
    }
    addUpperCabinetRow(parent, x0, x1, z0, z1, yMid, yTop, faceDir, 2);
  }

  function addDetailedShowerX(parent, xGlass, z0, z1, showerWallX, showerWallZ) {
    const midZ = (z0 + z1) * 0.5;
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, z0 + 0.01, midZ - 0.01, mats.glass);
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, midZ + 0.01, z1 - 0.01, mats.glass);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 2.00, 2.04, z0, z1, mats.chrome);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 0.02, 2.02, midZ - 0.015, midZ + 0.015, mats.chrome);
    addBox(parent, xGlass - 0.04, xGlass + 0.04, 0.96, 1.18, midZ + 0.12, midZ + 0.15, mats.chrome);
    const sg = placeGroup(parent, showerWallX, 0.02, showerWallZ, 0);
    addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0.15, 2.02, 0, 0, 0, Math.PI / 2);
    addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0.29, 1.98, 0);
    addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0.32, 0.01, 0);
  }

  function addDetailedShowerZ(parent, zGlass, x0, x1, showerWallX, showerWallZ) {
    const midX = (x0 + x1) * 0.5;
    addBox(parent, x0 + 0.01, midX - 0.01, 0.02, 2.02, zGlass - 0.012, zGlass + 0.012, mats.glass);
    addBox(parent, midX + 0.01, x1 - 0.01, 0.02, 2.02, zGlass - 0.012, zGlass + 0.012, mats.glass);
    addBox(parent, x0, x1, 2.00, 2.04, zGlass - 0.02, zGlass + 0.02, mats.chrome);
    addBox(parent, midX - 0.015, midX + 0.015, 0.02, 2.02, zGlass - 0.02, zGlass + 0.02, mats.chrome);
    addBox(parent, midX + 0.12, midX + 0.15, 0.96, 1.18, zGlass - 0.04, zGlass + 0.04, mats.chrome);
    const sg = placeGroup(parent, showerWallX, 0.02, showerWallZ, 0);
    addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0, 2.02, 0.15, Math.PI / 2, 0, 0);
    addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0, 1.98, 0.29);
    addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0, 0.01, 0.35);
  }

  function addDetailedPlant(parent, cx, cz, scale = 0.85, yBase = 0.02) {
    const g = placeGroup(parent, cx, yBase, cz, 0);
    g.scale.setScalar(scale);
    addPart(g, new THREE.CylinderGeometry(0.18, 0.14, 0.34, 14), mats.terracotta, 0, 0.17, 0);
    addPart(g, new THREE.CylinderGeometry(0.16, 0.16, 0.02, 12), mats.soil, 0, 0.33, 0);
    const leafGeo = new THREE.BoxGeometry(0.09, 0.012, 0.44);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + (i % 2) * 0.2;
      const tier = i % 2;
      const pivot = new THREE.Group();
      pivot.position.set(0, 0.34 + tier * 0.08, 0);
      pivot.rotation.y = a;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.26, 6), mats.plantLeaf);
      stem.position.set(0, 0.12, 0.06); stem.rotation.x = 0.4; pivot.add(stem);
      const blade = new THREE.Mesh(leafGeo, tier === 0 ? mats.plantLeaf : mats.plantLeafLight);
      blade.position.set(0, 0.28, 0.22); blade.rotation.x = tier === 0 ? 0.55 : 0.92; pivot.add(blade);
      g.add(pivot);
    }
    return g;
  }

  // =========================================================================
  // 1. LOSA BASE Y PISOS ACABADOS (1:1 CAD D-101 · 13.72 × 8.60 m)
  // =========================================================================
  addBox(level1Group, 0.00, 13.72, -0.14, 0.00, 0.00, 8.60, mats.slabEdge);

  // Terraza Norte Privada (Porcelanato Gris 60x60)
  addFloorBox(level1Group, 0.15, 13.57, 0.00, 0.015, 0.15, 2.26, mats.greyTile, 2.40, 2.40);
  addFloorBox(level1Group, 12.15, 13.57, 0.00, 0.015, 2.14, 2.45, mats.greyTile, 2.40, 2.40);
  for (const dx of [2.4, 6.86, 11.4]) {
    addBox(level1Group, dx - 0.06, dx + 0.06, 0.014, 0.020, 1.12, 1.24, mats.chrome);
  }

  // Piso SPC Roble Natural fotorrealista 1:1 en todo el cuerpo interior (z = 2.26..8.40 -> 6.26 m exactos CAD)
  addFloorBox(level1Group, 0.15, 13.57, 0.00, 0.014, 2.26, 8.40, mats.woodFloor, 2.40, 2.16);

  // Porcelanato Gris 60x60 en Baño Principal (B-P: 3.37×1.30 m exactos) y Baño Secundario (B-2)
  addFloorBox(level1Group, 0.15, 3.52, 0.002, 0.016, 7.10, 8.40, mats.greyTile, 2.40, 2.40);
  addFloorBox(level1Group, 5.48, 6.68, 0.002, 0.016, 5.15, 7.15, mats.greyTile, 2.40, 2.40);

  // Cerámico Marfil 60x60 en Cocina - Lavandería
  addFloorBox(level1Group, 7.38, 9.68, 0.002, 0.016, 2.26, 6.87, mats.ivoryTile, 2.40, 2.40);

  // =========================================================================
  // 2. MUROS PERIMETRALES, MURO VERDE TERRAZA PISO 1 (B-104) Y FACHADA SISTEMA NOVA
  // =========================================================================
  addWall(wallsGroup, 0.00, 0.15, 0.00, 8.60);     // Oeste total
  addWall(wallsGroup, 0.00, 13.72, 8.40, 8.60);    // Sur total (0.20 m)
  addWall(wallsGroup, 13.57, 13.72, 0.00, 2.50);   // Este Terraza
  addWall(wallsGroup, 13.57, 13.72, 3.46, 8.60);   // Este Sala-Comedor
  // Puerta Principal D-101 (MDF Cedro + chapa palanca cromada, offset limpio libre de zócalo)
  addDoor(wallsGroup, 13.55, 2.54, 0.94, Math.PI, 2.08, true);

  // Muro Verde Perimetral Norte Piso 1 estilo B-104 (remetido 1.5 cm de muros laterales -> CERO z-fighting!)
  addWall(wallsGroup, 0.15, 13.57, 0.00, 0.15, 0.28, 0);
  addBox(wallsGroup, 0.17, 13.55, 0.28, 2.38, 0.02, 0.11, mats.hedgeWall);
  addBox(wallsGroup, 0.17, 13.55, 2.38, WALL_H - 0.04, 0.015, 0.145, mats.darkFrame);
  for (let i = 1; i <= 7; i++) {
    const pxPost = 0.15 + (13.42 * i) / 8;
    addBox(wallsGroup, pxPost - 0.028, pxPost + 0.028, 0.28, 2.38, 0.015, 0.145, mats.darkFrame);
  }
  for (let h = 0.55; h < 2.35; h += 0.30) {
    addBox(wallsGroup, 0.17, 13.55, h, h + 0.018, 0.112, 0.138, mats.darkFrame);
  }

  // Fachada Interior Norte (z = 2.14..2.26) — 100% Sistema Nova
  addWall(wallsGroup, 0.15, 0.30, 2.14, 2.26);
  addWindowSegment(wallsGroup, 0.30, 3.34, 2.14, 2.26, 0.04, WALL_H, 3); // Mampara Piso-Techo Dorm 1 (3.19 m libre CAD)
  addWall(wallsGroup, 3.34, 4.65, 2.14, 2.26);                           // Muro detrás clósets espalda-espalda (0.55+0.12+0.55)
  addWindowSegment(wallsGroup, 4.65, 7.26, 2.14, 2.26, 0.85, WALL_H, 2); // Ventana Sistema Nova Dorm 2
  addWall(wallsGroup, 7.26, 7.38, 2.14, 2.26);
  addWindowSegment(wallsGroup, 7.38, 9.68, 2.14, 2.26, 0.92, WALL_H, 2); // Ventana ventilación Cocina-Lav
  addWall(wallsGroup, 9.68, 9.80, 2.14, 2.26);
  addWindowSegment(wallsGroup, 9.80, 12.15, 2.14, 2.26, 0.04, WALL_H, 3); // Mampara Piso-Techo Sala
  addWall(wallsGroup, 12.15, 12.27, 2.14, 2.50);                          // Quiebre hall ingreso
  addWall(wallsGroup, 12.15, 13.57, 2.38, 2.50);                          // Cabecera Norte ingreso D-101

  // =========================================================================
  // 3. TABIQUES INTERIORES Y PUERTAS (1:1 ACOTADO D-101 — PASO AMPLIO 0.93 m A DORM 1 + HALL 1.72×1.71 m)
  // =========================================================================
  // Separación Dorm 1 | Dorm 2 + caja clósets espalda con espalda (0.55 + 0.12 + 0.55, terminan en z = 5.57 m -> 0.93 m paso libre!)
  addWall(wallsGroup, 3.89, 4.01, 2.26, 5.57); // Tabique central entre clósets (3.19 + 0.15 + 0.55 = 3.89)
  addWall(wallsGroup, 3.34, 4.58, 5.45, 5.57); // Tapa Sur clósets (termina en z=5.57 -> 0.93 m libres hasta ducto B-P z=6.50!)
  addWall(wallsGroup, 4.46, 4.58, 5.45, 6.69); // Espina entre puertas Dorm 1 y Dorm 2 (z=6.69 = 1.71 m Hall exacto!)
  addDoor(wallsGroup, 4.44, 6.69, 0.80, Math.PI / 2);  // Puerta Dorm 1 abierta 90° hacia Norte (paso libre 0.93 m!)
  addDoor(wallsGroup, 4.60, 6.69, 0.76, Math.PI / 2);  // Puerta Dorm 2 abierta 90° hacia Norte

  // Baño Principal (B-P: x = 0.15..3.52 [3.37 m], z = 7.10..8.40 [1.30 m]) + Ducto NE exacto (x=2.75..3.64, z=6.50..7.10)
  addWall(wallsGroup, 0.15, 1.95, 6.98, 7.10); // Muro Norte B-P (0.12 m exactos detrás clóset Sur 0.55 m)
  addWall(wallsGroup, 2.75, 3.64, 6.50, 7.10); // Ducto NE B-P (compacto 0.60 m -> deja 0.93 m de paso libre al Dorm 1!)
  addWall(wallsGroup, 3.52, 3.64, 7.10, 8.40); // Muro Este B-P (0.12 m -> Hall 3.64..5.36 = 1.72 m exactos!)
  addDoor(wallsGroup, 2.73, 6.96, 0.76, Math.PI / 2);  // Puerta B-P abierta 90° hacia Norte pegada al ducto

  // Baño Secundario (B-2: x = 5.48..6.68 [1.20/1.26 m], z = 5.15..7.15) + Ducto Este
  // Muro Oeste 100% sólido continuo (recibe puerta Dorm 2 en z=6.69 y hoja puerta B-2 abierta hacia adentro!)
  addWall(wallsGroup, 5.36, 5.48, 5.03, 7.27); // Muro Oeste B-2 continuo 100% sólido (sin vano!)
  addWall(wallsGroup, 5.36, 6.80, 5.03, 5.15); // Muro Norte SOLO de B-2 (deja abierto frente clóset SE Dorm 2!)
  addWall(wallsGroup, 6.18, 6.80, 7.15, 7.27); // Muro Sur B-2 tramo Este (vano puerta hacia Pasillo x = 5.48..6.18!)
  addWall(wallsGroup, 6.68, 6.80, 5.03, 7.27); // Muro Este B-2
  addWall(wallsGroup, 6.68, 7.26, 6.05, 6.99); // Ducto Este B-2 (detrás del clóset SE)
  addDoor(wallsGroup, 5.525, 7.13, 0.68, Math.PI / 2); // Puerta B-2 desde Pasillo Sur (offset libre de enchape Oeste!)

  // Cocina - Lavandería (x = 7.38..9.68, z = 2.26..6.87 -> Pasillo Sur 6.99..8.40 = 1.41 m exactos CAD!)
  addWall(wallsGroup, 7.26, 7.38, 2.26, 6.99); // Muro Oeste Cocina
  addWall(wallsGroup, 7.26, 8.80, 6.87, 6.99); // Muro Sur Cocina (vano puerta 8.80..9.68)
  addWall(wallsGroup, 9.68, 9.80, 2.26, 6.99); // Muro divisor Cocina | Sala
  addDoor(wallsGroup, 9.65, 6.87, 0.82, Math.PI / 2); // Puerta Cocina abierta 90° HACIA ADENTRO pegada al muro Este (z=6.05..6.87)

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
  addClosetMIAMI(furnitureGroup, 3.34, 3.89, 2.26, 5.45, "-X", 4, 2.30);       // Dorm 1 Clóset Este (4 puertas)
  addClosetMIAMI(furnitureGroup, 0.15, 1.95, 6.43, 6.98, "-Z", 3, 2.30);       // Dorm 1 Clóset Sur (3 puertas)
  addClosetMIAMI(furnitureGroup, 4.01, 4.56, 2.26, 5.45, "+X", 4, 2.30);       // Dorm 2 Clóset Oeste (4 puertas)
  addClosetMIAMI(furnitureGroup, 6.80, 7.26, 5.05, 6.05, "-Z", 1, 2.30, "min");// Dorm 2 Clóset Sur-Este empotrado (1 PUERTA exacta CAD)

  // =========================================================================
  // 5. BAÑOS COMPLETOS (30×60 BLANCO + SARDINEL + DOBLE MAMPARA + OVALÍN + LED)
  // =========================================================================
  // Baño Principal (B-P: x = 0.15..3.52, z = 7.10..8.40)
  addWallTilePanel(wallsGroup, 0.15, 0.166, 0.02, WALL_H - 0.04, 7.10, 8.40, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 0.15, 1.95, 0.02, WALL_H - 0.04, 7.10, 7.116, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 2.75, 3.52, 0.02, WALL_H - 0.04, 7.10, 7.116, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 0.15, 3.52, 0.02, WALL_H - 0.04, 8.384, 8.40, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 3.504, 3.52, 0.02, WALL_H - 0.04, 7.10, 8.40, mats.bathWallTile, 1.20, 1.20);
  addBox(furnitureGroup, 1.01, 1.09, 0.016, 0.095, 7.10, 8.40, mats.greyTile); // Sardinel B-P
  addDetailedShowerX(furnitureGroup, 1.05, 7.11, 8.39, 0.16, 7.75);
  addDetailedToilet(furnitureGroup, 1.88, 8.09, Math.PI);                      // Tanque muro Sur z=8.40, frente Norte
  addDetailedVanity(furnitureGroup, 3.28, 7.75, 0.90, -Math.PI / 2, false);    // Respaldado muro Este, frente Oeste

  // Baño Secundario (B-2: x = 5.48..6.68, z = 5.15..7.15 — enchape 30×60 respetando vano puerta Sur x=5.48..6.18)
  addWallTilePanel(wallsGroup, 5.48, 6.68, 0.02, WALL_H - 0.04, 5.15, 5.166, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 5.48, 5.496, 0.02, WALL_H - 0.04, 5.15, 7.15, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 6.664, 6.68, 0.02, WALL_H - 0.04, 5.15, 7.15, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 6.18, 6.68, 0.02, WALL_H - 0.04, 7.134, 7.15, mats.bathWallTile, 1.20, 1.20);
  addBox(furnitureGroup, 5.48, 6.68, 0.016, 0.095, 5.96, 6.04, mats.greyTile); // Sardinel B-2
  addDetailedShowerZ(furnitureGroup, 6.00, 5.49, 6.67, 6.08, 5.16);
  addDetailedToilet(furnitureGroup, 6.38, 6.34, -Math.PI / 2);                 // Tanque muro Este, frente Oeste
  addDetailedVanity(furnitureGroup, 6.44, 6.86, 0.56, -Math.PI / 2, false);    // Respaldado muro Este, frente Oeste

  // =========================================================================
  // 6. COCINA & LAVANDERÍA (MEMORIA MIAMI: LÍNEA NEGRA FDV + NICHO MICROONDAS + CERO ALTO SOBRE REFRI)
  // =========================================================================
  // Lavandería Norte: 1 Lavadora (Oeste) + Lavarropa Trébol Amazonas 2.0 Blanco (Este)
  addBox(furnitureGroup, 7.40, 8.02, 0.02, 0.86, 2.34, 2.98, mats.darkFrame);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.04, 18), mats.blackGlass);
  drum.rotation.z = Math.PI / 2; drum.position.set(px(8.03), 0.48, pz(2.66)); furnitureGroup.add(drum);
  const drumRing = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.02, 8, 20), mats.chrome);
  drumRing.rotation.y = Math.PI / 2; drumRing.position.set(px(8.04), 0.48, pz(2.66)); furnitureGroup.add(drumRing);
  addLavarropaAmazonas3D(furnitureGroup, 9.39, 2.66, -Math.PI / 2);

  // Lado Oeste Cocina: Mostrador madera + Cuarzo + Salpicadero 10.7x27 + Encimera Gas FDV Black 60 + Campana FDV Class 60 + Altos al techo + Refrigeradora Negra (SIN mueble alto encima)
  addLowerCabinetRow(furnitureGroup, 7.39, 7.99, 3.22, 6.04, 0.015, 0.86, "+X", 5, 4);
  addBox(furnitureGroup, 7.39, 8.01, 0.86, 0.90, 3.20, 6.06, mats.quartz);
  addWallTilePanel(furnitureGroup, 7.38, 7.402, 0.90, 1.62, 3.22, 6.04, mats.subwayTile, 0.81, 0.856);
  addEncimeraGasFDV60(furnitureGroup, 7.70, 4.65, 0.90, Math.PI / 2);
  addUpperCabinetRow(furnitureGroup, 7.39, 7.73, 3.22, 4.35, 1.56, WALL_H - 0.035, "+X", 3);
  addUpperCabinetRow(furnitureGroup, 7.39, 7.73, 4.35, 4.95, 1.70, WALL_H - 0.035, "+X", 2); // Sobre Campana FDV Class 60
  addUpperCabinetRow(furnitureGroup, 7.39, 7.73, 4.95, 6.04, 1.56, WALL_H - 0.035, "+X", 3);
  addCampanaFDVClass60(furnitureGroup, 7.39, 4.65, 1.56, Math.PI / 2);
  addBox(furnitureGroup, 7.39, 7.67, 1.545, 1.56, 3.24, 4.33, mats.warmLed);
  addBox(furnitureGroup, 7.39, 7.67, 1.545, 1.56, 4.97, 6.02, mats.warmLed);
  // Refrigeradora Línea Negra en extremo Sur-Oeste (z = 6.10..6.84, mirando +X Este, SIN mueble alto encima)
  addRefriNegra3D(furnitureGroup, 7.72, 6.46, Math.PI / 2, 0.72, 1.80, 0.64);

  // Lado Este Cocina: Mostrador madera + Cuarzo con encastre real Poza Inox + Cuello Cisne + Salpicadero 10.7x27 + Nicho Microondas + Altos al techo + LED
  addLowerCabinetRow(furnitureGroup, 9.08, 9.67, 3.22, 6.00, 0.015, 0.86, "-X", 5, -1, 0.20);
  addBox(furnitureGroup, 9.06, 9.67, 0.86, 0.90, 3.20, 3.46, mats.quartz);
  addBox(furnitureGroup, 9.06, 9.67, 0.86, 0.90, 3.90, 6.02, mats.quartz);
  addBox(furnitureGroup, 9.06, 9.16, 0.86, 0.90, 3.46, 3.90, mats.quartz);
  addBox(furnitureGroup, 9.52, 9.67, 0.86, 0.90, 3.46, 3.90, mats.quartz);
  addWallTilePanel(furnitureGroup, 9.658, 9.68, 0.90, 1.62, 3.22, 6.00, mats.subwayTile, 0.81, 0.856);
  addLavaderoInox3D(furnitureGroup, 9.34, 3.68, 0.90, -Math.PI / 2, 0.48, 0.40, 0.17);
  addUpperCabinetRow(furnitureGroup, 9.33, 9.67, 3.22, 5.26, 1.56, WALL_H - 0.035, "-X", 5);
  addNichoMicroondas3D(furnitureGroup, 9.31, 9.67, 5.26, 5.98, 1.56, WALL_H - 0.035, "-X");
  addBox(furnitureGroup, 9.41, 9.67, 1.545, 1.56, 3.24, 5.96, mats.warmLed);

  // =========================================================================
  // 7. DORMITORIOS (CAMAS ACOLCHADAS REALISTAS 3D — 100% DENTRO DE MUROS)
  // =========================================================================
  addBox(furnitureGroup, 0.30, 2.85, 0.015, 0.024, 3.05, 5.45, mats.rug);
  addDetailedBed(furnitureGroup, 1.29, 4.25, 1.66, 2.04, -Math.PI / 2, "both"); // Cabecera al ras muro Oeste x=0.15

  addBox(furnitureGroup, 5.05, 7.12, 0.015, 0.024, 2.40, 4.30, mats.rug);
  addDetailedBed(furnitureGroup, 6.14, 3.04, 1.22, 1.96, Math.PI / 2, "left"); // Cabecera al ras muro Este x=7.26, velador lado Sur (interior!)

  // =========================================================================
  // 8. SALA - COMEDOR & TERRAZA PRIVADA (VISTA PARQUE 100%)
  // =========================================================================
  addBox(furnitureGroup, 10.30, 12.88, 0.015, 0.024, 3.45, 6.18, mats.rug);
  // Sofá 3 cuerpos respaldado en tabique Cocina Oeste (x=9.80), mirando +X Este hacia TV!
  addDetailedSofa(furnitureGroup, 10.28, 4.82, 2.15, 0.86, -Math.PI / 2);
  addDetailedCoffeeTable(furnitureGroup, 11.46, 4.82, 0.28, 0.52, 0.36);
  addDetailedArmchair(furnitureGroup, 11.92, 3.62,  Math.PI * 0.85, mats.fabricCream); // Mirando SW hacia mesa centro y sofá
  addDetailedArmchair(furnitureGroup, 11.92, 5.98,  Math.PI * 0.15, mats.fabricCream); // Mirando NW hacia mesa centro y sofá
  const sideTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 18), mats.walnutWood);
  sideTbl.position.set(px(10.22), 0.52, pz(6.24)); furnitureGroup.add(sideTbl);
  const sideLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.50, 12), mats.darkWood);
  sideLeg.position.set(px(10.22), 0.25, pz(6.24)); furnitureGroup.add(sideLeg);
  addBox(furnitureGroup, 13.20, 13.55, 0.02, 0.44, 4.02, 5.62, mats.walnutWood);
  addBox(furnitureGroup, 13.50, 13.55, 0.84, 1.58, 4.18, 5.46, mats.blackGlass);
  addDetailedPlant(furnitureGroup, 10.24, 2.84, 0.78, 0.02);

  // Comedor redondo 4 sillas (Sur-Este — cada silla mirando 100% al centro de la mesa!)
  const dtX = 11.82, dtZ = 7.42;
  const dTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.045, 28), mats.oakWood);
  dTop.position.set(px(dtX), 0.76, pz(dtZ)); furnitureGroup.add(dTop);
  const dPed = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.24, 0.74, 18), mats.walnutWood);
  dPed.position.set(px(dtX), 0.37, pz(dtZ)); furnitureGroup.add(dPed);
  addDetailedDiningChair(furnitureGroup, dtX - 0.52, dtZ - 0.52, -Math.PI * 0.75); // NW -> mira SE hacia mesa
  addDetailedDiningChair(furnitureGroup, dtX + 0.52, dtZ - 0.52,  Math.PI * 0.75); // NE -> mira SW hacia mesa
  addDetailedDiningChair(furnitureGroup, dtX - 0.52, dtZ + 0.52, -Math.PI * 0.25); // SW -> mira NE hacia mesa
  addDetailedDiningChair(furnitureGroup, dtX + 0.52, dtZ + 0.52,  Math.PI * 0.25); // SE -> mira NW hacia mesa

  // Mobiliario Terraza Norte (13.40 × 1.95 m): Bistro Oeste + Lounge Este + Macetas
  const bTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24), mats.oakWood);
  bTop.position.set(px(2.05), 0.74, pz(1.10)); furnitureGroup.add(bTop);
  const bPed = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.18, 0.72, 16), mats.darkFrame);
  bPed.position.set(px(2.05), 0.36, pz(1.10)); furnitureGroup.add(bPed);
  addDetailedArmchair(furnitureGroup, 1.25, 1.10, -Math.PI / 2, mats.fabricCream);
  addDetailedArmchair(furnitureGroup, 2.85, 1.10,  Math.PI / 2, mats.fabricCream);
  // Lounge Exterior Este (Sofá 3 cuerpos respaldado al cerco Norte mirando Sur hacia Sala)
  addDetailedSofa(furnitureGroup, 10.65, 0.68, 2.10, 0.78, Math.PI, mats.oakWood, mats.fabricWarm);
  addBox(furnitureGroup, 10.10, 11.20, 0.02, 0.36, 1.25, 1.75, mats.oakWood);
  addDetailedArmchair(furnitureGroup, 12.25, 1.10, Math.PI * 0.58, mats.fabricCream); // Mira SW hacia mesa centro exterior
  addDetailedPlant(furnitureGroup, 0.62, 0.58, 0.75, 0.02);
  addDetailedPlant(furnitureGroup, 5.95, 0.58, 0.72, 0.02);
  addDetailedPlant(furnitureGroup, 9.15, 0.58, 0.72, 0.02);
  addDetailedPlant(furnitureGroup, 13.05, 0.58, 0.75, 0.02);

  // =========================================================================
  // 8B. ZÓCALOS OFICIALES MEMORIA MIAMI (1.2 cm, 100% PEGADOS A MURO, CERO CRUCES DE PUERTAS)
  // =========================================================================
  // Sala-Comedor y Pasillo Sur (SPC h = 7 cm)
  addZocalo(wallsGroup, 3.64, 13.57, 8.388, 8.40, 0.07, mats.zocaloSPC);   // Muro Sur completo Hall + Pasillo + Comedor
  addZocalo(wallsGroup, 13.558, 13.57, 3.46, 8.40, 0.07, mats.zocaloSPC);  // Muro Este Sala-Comedor (después puerta D-101)
  addZocalo(wallsGroup, 9.80, 9.812, 2.26, 6.99, 0.07, mats.zocaloSPC);    // Muro Oeste Sala (tabique Cocina)
  addZocalo(wallsGroup, 12.15, 13.57, 2.50, 2.512, 0.07, mats.zocaloSPC);  // Cabecera Norte ingreso
  addZocalo(wallsGroup, 6.80, 8.80, 6.99, 7.002, 0.07, mats.zocaloSPC);    // Exterior Sur Cocina hacia Pasillo (respeta puerta)
  addZocalo(wallsGroup, 6.18, 6.80, 7.27, 7.282, 0.07, mats.zocaloSPC);    // Exterior Sur B-2 hacia Pasillo (respeta vano puerta 5.48..6.18!)
  addZocalo(wallsGroup, 3.64, 3.652, 6.50, 8.40, 0.07, mats.zocaloSPC);    // Exterior Este B-P + Ducto hacia Hall
  // Dormitorio 1 (SPC h = 7 cm — respeta clóset Sur y Este)
  addZocalo(wallsGroup, 0.15, 0.162, 2.26, 6.43, 0.07, mats.zocaloSPC);    // Oeste Dorm 1
  addZocalo(wallsGroup, 3.34, 4.46, 5.57, 5.582, 0.07, mats.zocaloSPC);    // Retorno Sur continuo clóset Este Dorm 1 hasta espina puerta
  // Dormitorio 2 (SPC h = 7 cm — respeta clóset Oeste y SE)
  addZocalo(wallsGroup, 7.248, 7.26, 2.26, 5.03, 0.07, mats.zocaloSPC);    // Este Dorm 2 (hasta clóset SE)
  addZocalo(wallsGroup, 5.36, 6.68, 5.018, 5.03, 0.07, mats.zocaloSPC);    // Exterior Norte B-2 hacia Dorm 2
  addZocalo(wallsGroup, 5.348, 5.36, 5.03, 7.27, 0.07, mats.zocaloSPC);    // Exterior Oeste B-2 continuo hacia paso Dorm 2 y Hall
  // Cocina-Lavandería (Cerámico Marfil h = 10 cm en zonas libres) + Terraza (Cerámico Gris h = 10 cm)
  addZocalo(wallsGroup, 7.38, 7.392, 2.26, 3.22, 0.10, mats.zocaloMarfil); // Oeste Lavandería
  addZocalo(wallsGroup, 9.668, 9.68, 2.26, 3.22, 0.10, mats.zocaloMarfil); // Este Lavandería
  addZocalo(wallsGroup, 0.15, 0.162, 0.15, 2.14, 0.10, mats.zocaloGris);   // Oeste Terraza
  addZocalo(wallsGroup, 13.558, 13.57, 0.15, 2.38, 0.10, mats.zocaloGris); // Este Terraza

  // =========================================================================
  // 9. TECHO TRASLÚCIDO OPCIONAL (Solo área techada interior)
  // =========================================================================
  addBox(roofGroup, 0.00, 13.72, WALL_H + 0.01, WALL_H + 0.09, 2.14, 8.60, mats.roofGlass);

  // =========================================================================
  // 10. RÓTULOS DE AMBIENTES (COTAS CAD)
  // =========================================================================
  const roomLabels = [
    ["TERRAZA PRIVADA", "13.40 × 1.95 m", 6.86, 1.75, 1.15],
    ["DORM. PRINCIPAL", "4.20 × 3.15 m", 1.75, 1.75, 4.30],
    ["BAÑO PRINCIPAL", "3.35 × 1.25 m", 1.85, 1.75, 7.60],
    ["DORM. 2", "2.75 × 2.65 m", 5.85, 1.75, 3.65],
    ["BAÑO 2", "2.10 × 1.25 m", 6.08, 1.75, 6.20],
    ["COCINA · LAV", "4.60 × 2.25 m", 8.53, 1.75, 4.55],
    ["SALA - COMEDOR", "5.75 × 3.65 m", 11.75, 1.85, 5.20],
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
    if (mode === "full") { wallsGroup.scale.y = 1.0; furnitureGroup.visible = true; }
    else if (mode === "low") { wallsGroup.scale.y = 0.52; furnitureGroup.visible = true; }
    else if (mode === "walls") { wallsGroup.scale.y = 1.0; furnitureGroup.visible = false; }
    syncLabelsVisibility();
  }
  function updateAnimation(dt = 0.016) {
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
  function setLabelsVisible(visible) { labelsEnabled = Boolean(visible); syncLabelsVisibility(); }
  function setRoofVisible(visible) { roofGroup.visible = Boolean(visible); }

  syncLabelsVisibility();

  return {
    root, level1Group, wallsGroup, furnitureGroup, roofGroup, labelsGroup,
    setMode, getMode: () => mode, playRiseAnimation, updateAnimation, setLabelsVisible, setRoofVisible,
    dims: { width: 13.72, mainWidth: 13.42, length: 8.60, wallHeight: WALL_H, centerX: CX, centerZ: CZ },
  };
}
