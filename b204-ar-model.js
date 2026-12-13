/**
 * Dpto. B-204 Flat (3 Dorm · 88.49 m²) — Modelo 3D Arquitectónico CAD-Exacto (Proyecto MIAMI · Torre B)
 * Escala: 1 unidad Three.js = 1 metro real.
 * Ejes locales antes de centrar:
 *   X: Oeste (0.00) -> Este (15.38) [interior 15.08 m]
 *   Z: Norte (0.00) -> Sur (5.84)   [interior 5.57 m · Fachada Sur = Vista Parque Central 100%]
 *   Y: Altura (0.00 piso acabado; 2.49 altura corte muros)
 */

const CX = 7.69;   // Centro en X (0.00..15.38)
const CZ = 2.92;   // Centro en Z (0.00..5.84)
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

  // SPC Madera Roble Cálido (Memoria MIAMI)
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
  }, 8, 3);

  // Porcelanato Gris 60x60 (Baños)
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
  }, 3, 2);

  // Cerámico Marfil 60x60 (Cocina & Lavandería)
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
  }, 2, 4);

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
    cedarWood: new THREE.MeshStandardMaterial({ color: 0x7b4226, roughness: 0.44, metalness: 0.05 }),
    glossWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xfefefd, roughness: 0.14, metalness: 0.08 }),
    zocaloSPC: new THREE.MeshStandardMaterial({ color: 0xa67648, roughness: 0.48, metalness: 0.04 }),
    zocaloGris: new THREE.MeshStandardMaterial({ color: 0x8e969e, roughness: 0.44, metalness: 0.06 }),
    zocaloMarfil: new THREE.MeshStandardMaterial({ color: 0xd6cfc0, roughness: 0.44, metalness: 0.05 }),
    castIron: new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.78, metalness: 0.35 }),
    burnerAlum: new THREE.MeshStandardMaterial({ color: 0xc2c8d0, roughness: 0.30, metalness: 0.65 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xfcfcfa, roughness: 0.16, metalness: 0.06 }),
    porcelainInner: new THREE.MeshStandardMaterial({ color: 0xe6eaee, roughness: 0.22, metalness: 0.06 }),
    quartz: new THREE.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.22, metalness: 0.08 }),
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

export function createB204FlatModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "B204_Flat_Root";

  const level1Group = new THREE.Group();
  level1Group.name = "Planta_B204";

  const wallsGroup = new THREE.Group();
  wallsGroup.name = "Muros_B204";
  level1Group.add(wallsGroup);

  const furnitureGroup = new THREE.Group();
  furnitureGroup.name = "Mobiliario_B204";
  level1Group.add(furnitureGroup);

  const roofGroup = new THREE.Group();
  roofGroup.name = "Techo_B204";
  roofGroup.visible = false;
  level1Group.add(roofGroup);

  const labelsGroup = new THREE.Group();
  labelsGroup.name = "Cotas_B204";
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

  // Piso con UVs exactos en metros reales (1:1 Memoria MIAMI: SPC 2.40x2.16m, Cerámicos 60x60 = 2.40x2.40m)
  function addFloorBox(parent, x0, x1, y0, y1, z0, z1, mat, tileW = 2.40, tileD = 2.40) {
    const w = Math.max(0.005, x1 - x0);
    const h = Math.max(0.005, y1 - y0);
    const d = Math.max(0.005, z1 - z0);
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    // Cara superior (+Y) en BoxGeometry ocupa los vértices 8, 9, 10, 11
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

  // Zócalo oficial Memoria MIAMI (h=7cm SPC en zonas secas; h=10cm Cerámico en Baños/Cocina/Terrazas)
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

  // Ventanal / Ventana Sistema Nova (Memoria Oficial MIAMI):
  // Sin parantes verticales negros intermedios; vidrio a vidrio con junta fina translúcida + riel superior/inferior + travesaño horizontal intermedio (y ≈ 0.96 m) en ventanales piso-techo.
  function addWindowSegment(parent, x0, x1, z0, z1, sillH, topH = WALL_H, panes = 3) {
    if (sillH > 0.02) {
      addWall(parent, x0, x1, z0, z1, sillH, 0);
    }
    const cz = (z0 + z1) * 0.5;
    const isFullHeight = sillH <= 0.15 && (topH - sillH) > 1.80;
    const railY0 = 0.93, railY1 = 1.02;

    // Riel inferior y superior (aluminio bronce oscuro delgado) + jambas solo en los extremos del muro
    addBox(parent, x0, x1, sillH, sillH + 0.032, cz - 0.026, cz + 0.026, mats.novaRail);
    addBox(parent, x0, x1, topH - 0.04, topH, cz - 0.026, cz + 0.026, mats.novaRail);
    addBox(parent, x0, x0 + 0.022, sillH, topH, cz - 0.026, cz + 0.026, mats.novaRail);
    addBox(parent, x1 - 0.022, x1, sillH, topH, cz - 0.026, cz + 0.026, mats.novaRail);

    if (isFullHeight) {
      // Travesaño horizontal continuo Sistema Nova (baranda intermedia bronce oscuro)
      addBox(parent, x0, x1, railY0, railY1, cz - 0.038, cz + 0.038, mats.novaRail);
      // Vidrio fijo inferior (bajo travesaño) y hojas corredizas superiores (vidrio a vidrio, sin parantes negros)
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

  // Enchape mural cerámico con UVs exactos en metros reales (10.7x27 cm cocina / 30x60 cm baños)
  function addWallTilePanel(parent, x0, x1, y0, y1, z0, z1, mat, tileW = 0.81, tileH = 0.856) {
    const w = Math.max(0.005, x1 - x0);
    const h = Math.max(0.005, y1 - y0);
    const d = Math.max(0.005, z1 - z0);
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    // Caras ±X (vértices 0..7): largo en Z, alto en Y
    const uZ = d / tileW, vY = h / tileH;
    for (const base of [0, 4]) {
      uv.setXY(base + 0, 0, vY); uv.setXY(base + 1, uZ, vY);
      uv.setXY(base + 2, 0, 0);  uv.setXY(base + 3, uZ, 0);
    }
    // Caras ±Z (vértices 16..23): largo en X, alto en Y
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

  // Encimera a Gas Oficial MIAMI: FDV Black 60 GLP-GN (SAP 51211-51182 — 600×510 mm)
  // Cubierta cristal templado negro + 4 quemadores a gas (1 triple llama, 2 medianos, 1 pequeño) + parrillas de hierro fundido + 4 perillas frontales
  function addEncimeraGasFDV60(parent, cx, cz, yTop, rotY = 0) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    // Base cristal templado negro 600 x 510 mm
    addPart(g, new THREE.BoxGeometry(0.60, 0.018, 0.51), mats.blackGlass, 0, 0.009, 0);
    // 4 quemadores a gas (x, z, radio exterior)
    const burners = [
      [-0.145,  0.065, 0.062, true],  // Delantero izq: Triple llama 3,200 W
      [-0.145, -0.125, 0.042, false], // Trasero izq: Mediano 1,750 W
      [ 0.145, -0.125, 0.042, false], // Trasero der: Mediano 1,750 W
      [ 0.145,  0.065, 0.030, false], // Delantero der: Pequeño 900 W
    ];
    for (const [bx, bz, r, isTriple] of burners) {
      addPart(g, new THREE.CylinderGeometry(r * 0.92, r, 0.016, 18), mats.burnerAlum, bx, 0.024, bz);
      addPart(g, new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.008, 18), mats.castIron, bx, 0.034, bz);
      if (isTriple) {
        addPart(g, new THREE.CylinderGeometry(r * 0.42, r * 0.46, 0.014, 14), mats.burnerAlum, bx, 0.036, bz);
        addPart(g, new THREE.CylinderGeometry(r * 0.36, r * 0.36, 0.006, 14), mats.castIron, bx, 0.044, bz);
      }
      // Parrilla independiente de hierro fundido negro mate (marco + 4 dedos elevados)
      const gw = 0.22, gd = 0.19, gh = 0.042;
      addPart(g, new THREE.BoxGeometry(gw, 0.012, 0.014), mats.castIron, bx, gh, bz - gd * 0.5);
      addPart(g, new THREE.BoxGeometry(gw, 0.012, 0.014), mats.castIron, bx, gh, bz + gd * 0.5);
      addPart(g, new THREE.BoxGeometry(0.014, 0.012, gd), mats.castIron, bx - gw * 0.5, gh, bz);
      addPart(g, new THREE.BoxGeometry(0.014, 0.012, gd), mats.castIron, bx + gw * 0.5, gh, bz);
      // 4 patas y 4 brazos hacia el centro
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
    // 4 Perillas manuales frontales (borde delantero derecho)
    for (let k = 0; k < 4; k++) {
      const kx = 0.02 + k * 0.072;
      addPart(g, new THREE.CylinderGeometry(0.018, 0.020, 0.026, 14), mats.castIron, kx, 0.029, 0.215);
      addPart(g, new THREE.CylinderGeometry(0.015, 0.015, 0.005, 14), mats.chrome, kx, 0.043, 0.215);
    }
    return g;
  }

  // Puerta según Memoria de Acabados Oficial MIAMI:
  // Principal -> MDF enchapado en Cedro + chapa de palanca | Interiores -> MDF pintado en Gloss Blanco + chapa de perilla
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

  // Cama acolchada realista (cabecera en +Z local)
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

  // Inodoro 3D realista (tanque pegado al muro en -Z local, taza hacia +Z local)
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

  // Vanitorio Memoria MIAMI: tablero cuarzo blanco + ovalín empotrar (baños) o bowl sobreponer (visita) + grifería monocomando cromada curva + espejo LED
  // Orientación: respaldado en muro -Z local, frente hacia +Z local
  function addDetailedVanity(parent, cx, cz, width, rotY = 0, isGuestBowl = false) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    addPart(g, new THREE.BoxGeometry(width, 0.54, 0.44), mats.oakWood, 0, 0.47, 0);
    addPart(g, new THREE.BoxGeometry(width + 0.02, 0.04, 0.46), mats.quartz, 0, 0.76, 0);
    if (isGuestBowl) {
      // Bowl de sobreponer (Baño de Visita - Vainsa / Trébol)
      const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.145, 0.12, 22, 1, true), mats.porcelain);
      outer.scale.set(1.08, 1, 0.96);
      outer.position.set(0, 0.84, 0.02);
      g.add(outer);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.014, 10, 24), mats.porcelain);
      rim.rotation.x = Math.PI / 2;
      rim.scale.set(1.08, 0.96, 1);
      rim.position.set(0, 0.896, 0.02);
      g.add(rim);
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.09, 20), mats.porcelainInner);
      inner.scale.set(1.06, 1, 0.94);
      inner.position.set(0, 0.832, 0.02);
      g.add(inner);
      addPart(g, new THREE.CylinderGeometry(0.024, 0.024, 0.006, 14), mats.chrome, 0, 0.878, 0.02);
      // Grifería monocomando alta cromada curva
      addPart(g, new THREE.CylinderGeometry(0.022, 0.024, 0.01, 14), mats.chrome, 0, 0.785, -0.155);
      addPart(g, new THREE.CylinderGeometry(0.015, 0.017, 0.21, 14), mats.chrome, 0, 0.89, -0.155);
      const spoutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.98, -0.155),
        new THREE.Vector3(0, 1.02, -0.11),
        new THREE.Vector3(0, 1.00, -0.05),
        new THREE.Vector3(0, 0.97, -0.03),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 14, 0.010, 10, false), mats.chrome));
      addPart(g, new THREE.BoxGeometry(0.012, 0.012, 0.065), mats.chrome, 0, 1.005, -0.13, -0.22, 0, 0);
    } else {
      // Ovalín de empotrar (Baño Principal / Secundario - Vainsa / Trébol)
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.016, 10, 24), mats.porcelain);
      rim.rotation.x = Math.PI / 2;
      rim.scale.set(1.22, 0.88, 1);
      rim.position.set(0, 0.786, 0.025);
      g.add(rim);
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.022, 22), mats.porcelainInner);
      inner.scale.set(1.20, 1, 0.86);
      inner.position.set(0, 0.775, 0.025);
      g.add(inner);
      addPart(g, new THREE.CylinderGeometry(0.024, 0.024, 0.008, 14), mats.chrome, 0, 0.787, 0.025);
      // Grifería monocomando baja cromada curva
      addPart(g, new THREE.CylinderGeometry(0.022, 0.024, 0.01, 14), mats.chrome, 0, 0.785, -0.155);
      addPart(g, new THREE.CylinderGeometry(0.015, 0.017, 0.13, 14), mats.chrome, 0, 0.85, -0.155);
      const spoutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.90, -0.155),
        new THREE.Vector3(0, 0.93, -0.105),
        new THREE.Vector3(0, 0.905, -0.045),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 14, 0.010, 10, false), mats.chrome));
      addPart(g, new THREE.BoxGeometry(0.012, 0.012, 0.065), mats.chrome, 0, 0.925, -0.13, -0.22, 0, 0);
    }
    addPart(g, new THREE.BoxGeometry(width * 0.86, 0.76, 0.025), mats.warmLed, 0, 1.48, -0.215);
    addPart(g, new THREE.BoxGeometry(width * 0.82, 0.72, 0.03), mats.mirrorGlass, 0, 1.48, -0.205);
    return g;
  }

  // Poza de Cocina Acero Inoxidable 304 (FDV Small Square 1C / Tramontina Lavinia 17-20cm prof.) + Grifería Monocomando Cuello de Cisne Cromada (Vainsa / Trébol)
  // Orientación local: -Z = respaldo pared/grifería, +Z = frente usuario, X = largo del lavadero sobre el tablero
  function addLavaderoInox3D(parent, cx, cz, yTop, rotY = 0, wL = 0.48, wD = 0.40, depth = 0.17) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    const rimW = 0.022;
    const inW = wL - rimW * 2;
    const inD = wD - rimW * 2;
    const t = 0.008;

    // Borde perimetral satinado brillante acero inox 304 (sobre cubierta / ras cuarzo)
    addPart(g, new THREE.BoxGeometry(wL, 0.008, rimW), mats.inoxSatin, 0, 0.004, -(inD + rimW) * 0.5);
    addPart(g, new THREE.BoxGeometry(wL, 0.008, rimW), mats.inoxSatin, 0, 0.004,  (inD + rimW) * 0.5);
    addPart(g, new THREE.BoxGeometry(rimW, 0.008, inD), mats.inoxSatin, -(inW + rimW) * 0.5, 0.004, 0);
    addPart(g, new THREE.BoxGeometry(rimW, 0.008, inD), mats.inoxSatin,  (inW + rimW) * 0.5, 0.004, 0);

    // Cuba profunda real empotrada 17 cm en acero inoxidable satinado (4 paredes internas + fondo)
    addPart(g, new THREE.BoxGeometry(inW + t * 2, depth, t), mats.inoxSinkInner, 0, -depth * 0.5 + 0.002, -inD * 0.5);
    addPart(g, new THREE.BoxGeometry(inW + t * 2, depth, t), mats.inoxSinkInner, 0, -depth * 0.5 + 0.002,  inD * 0.5);
    addPart(g, new THREE.BoxGeometry(t, depth, inD), mats.inoxSinkInner, -inW * 0.5, -depth * 0.5 + 0.002, 0);
    addPart(g, new THREE.BoxGeometry(t, depth, inD), mats.inoxSinkInner,  inW * 0.5, -depth * 0.5 + 0.002, 0);
    addPart(g, new THREE.BoxGeometry(inW, 0.008, inD), mats.inoxSinkInner, 0, -depth + 0.004, 0);

    // Pliegues X de escurrimiento en el fondo (detalle característico FDV Small Square)
    const diagLen = Math.hypot(inW * 0.82, inD * 0.82);
    const diagAng = Math.atan2(inD, inW);
    addPart(g, new THREE.BoxGeometry(diagLen, 0.002, 0.004), mats.inoxSatin, 0, -depth + 0.009, 0, 0,  diagAng, 0);
    addPart(g, new THREE.BoxGeometry(diagLen, 0.002, 0.004), mats.inoxSatin, 0, -depth + 0.009, 0, 0, -diagAng, 0);

    // Válvula canastilla cuadrada/circular inox + rejilla de desagüe + rebalse lateral
    addPart(g, new THREE.BoxGeometry(0.082, 0.006, 0.082), mats.chrome, 0, -depth + 0.010, -0.025);
    addPart(g, new THREE.CylinderGeometry(0.028, 0.028, 0.007, 16), mats.darkFrame, 0, -depth + 0.011, -0.025);
    addPart(g, new THREE.BoxGeometry(0.044, 0.003, 0.006), mats.chrome, 0, -depth + 0.014, -0.025);
    addPart(g, new THREE.BoxGeometry(0.006, 0.003, 0.044), mats.chrome, 0, -depth + 0.014, -0.025);
    // Rebalse rectangular en pared posterior
    addPart(g, new THREE.BoxGeometry(0.056, 0.016, 0.006), mats.chrome, 0, -0.042, -inD * 0.5 + 0.005);
    addPart(g, new THREE.BoxGeometry(0.042, 0.008, 0.007), mats.darkFrame, 0, -0.042, -inD * 0.5 + 0.006);

    // Grifería Monocomando Cuello de Cisne Cromada (Vainsa / Trébol) en el borde posterior
    const fz = -(wD * 0.5 + 0.042);
    addPart(g, new THREE.CylinderGeometry(0.026, 0.028, 0.010, 16), mats.chrome, 0, 0.005, fz);
    addPart(g, new THREE.CylinderGeometry(0.020, 0.022, 0.105, 16), mats.chrome, 0, 0.058, fz);
    // Palanca monocomando lateral derecha
    addPart(g, new THREE.CylinderGeometry(0.014, 0.014, 0.028, 12), mats.chrome, 0.024, 0.072, fz, 0, 0, Math.PI / 2);
    addPart(g, new THREE.CylinderGeometry(0.006, 0.008, 0.085, 10), mats.chrome, 0.036, 0.105, fz + 0.015, 0.25, 0, -0.18);
    // Caño cuello de cisne curvo cromado de alto arco (TubeGeometry)
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.100, fz),
      new THREE.Vector3(0, 0.265, fz),
      new THREE.Vector3(0, 0.345, fz + 0.065),
      new THREE.Vector3(0, 0.340, fz + 0.150),
      new THREE.Vector3(0, 0.275, fz + 0.195),
      new THREE.Vector3(0, 0.235, fz + 0.198),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 24, 0.0105, 12, false), mats.chrome));
    // Aireador cromado en punta del caño
    addPart(g, new THREE.CylinderGeometry(0.0135, 0.0125, 0.020, 14), mats.chrome, 0, 0.228, fz + 0.198);
    return g;
  }

  // Lavarropa Trébol Amazonas 2.0 Blanco 3D (Poza honda + restregador acanalado + espaldar + pedestal cerámico + grifería curva cromada)
  // Orientación local: -Z = muro posterior, +Z = frente usuario
  function addLavarropaAmazonas3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const W = 0.56, D = 0.54;
    const yBase = 0.56, yRim = 0.85;
    const wallT = 0.042;

    // Pedestal cerámico estilizado blanco + sifón cromado visible (no un bloque sólido gigante)
    addPart(g, new THREE.BoxGeometry(0.24, 0.03, 0.24), mats.porcelain, 0, 0.015, -0.04);
    addPart(g, new THREE.CylinderGeometry(0.095, 0.115, 0.55, 16), mats.porcelain, 0, 0.295, -0.04);
    addPart(g, new THREE.BoxGeometry(0.46, 0.055, 0.055), mats.porcelain, 0, 0.55, -D * 0.5 + 0.035); // Ménsula pared
    addPart(g, new THREE.CylinderGeometry(0.018, 0.018, 0.14, 10), mats.chrome, 0, 0.52, 0.05);       // Descarga cromada

    // Cuerpo cerámico superior con poza honda real (y = 0.56..0.85)
    addPart(g, new THREE.BoxGeometry(W, 0.065, D), mats.porcelain, 0, yBase + 0.032, 0);               // Fondo sólido exterior
    addPart(g, new THREE.BoxGeometry(wallT, yRim - yBase, D), mats.porcelain, -W * 0.5 + wallT * 0.5, (yBase + yRim) * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(wallT, yRim - yBase, D), mats.porcelain,  W * 0.5 - wallT * 0.5, (yBase + yRim) * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(W - wallT * 2, yRim - yBase, wallT), mats.porcelain, 0, (yBase + yRim) * 0.5,  D * 0.5 - wallT * 0.5);
    addPart(g, new THREE.BoxGeometry(W - wallT * 2, yRim - yBase, 0.095), mats.porcelain, 0, (yBase + yRim) * 0.5, -D * 0.5 + 0.0475);
    // Espaldar elevado antisalpicadura característico Trébol Amazonas (+7 cm)
    addPart(g, new THREE.BoxGeometry(W, 0.075, 0.036), mats.porcelain, 0, yRim + 0.0375, -D * 0.5 + 0.018);

    // Interior de la poza cerámico sombreado + desagüe cromado
    const inW = W - wallT * 2;
    addPart(g, new THREE.BoxGeometry(inW, 0.012, 0.24), mats.porcelainInner, 0, yBase + 0.068, -0.055);
    addPart(g, new THREE.CylinderGeometry(0.032, 0.032, 0.008, 16), mats.chrome, 0, yBase + 0.075, -0.065);
    addPart(g, new THREE.CylinderGeometry(0.020, 0.020, 0.010, 14), mats.darkFrame, 0, yBase + 0.076, -0.065);

    // Restregador inclinado acanalado (6 estrías cerámicas moldeadas en la pared frontal interna)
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

    // Grifería de lavandería cromada curva (Vainsa / Trébol) con manija lateral sobre repisa posterior
    const fz = -D * 0.5 + 0.068;
    addPart(g, new THREE.CylinderGeometry(0.024, 0.026, 0.010, 14), mats.chrome, 0, yRim + 0.005, fz);
    addPart(g, new THREE.CylinderGeometry(0.017, 0.019, 0.085, 14), mats.chrome, 0, yRim + 0.048, fz);
    // Manija lateral de apertura cromada
    addPart(g, new THREE.CylinderGeometry(0.011, 0.011, 0.026, 10), mats.chrome, 0.020, yRim + 0.062, fz, 0, 0, Math.PI / 2);
    addPart(g, new THREE.BoxGeometry(0.010, 0.010, 0.062), mats.chrome, 0.032, yRim + 0.062, fz + 0.024);
    // Caño curvo cromado alto orientado hacia el centro de la poza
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

  // Ducha recta con doble mampara cristal templado + regadera montada 100% en muro sólido
  function addDetailedShower(parent, xGlass, z0, z1, showerWallX, showerWallZ, wallSide = "west") {
    const midZ = (z0 + z1) * 0.5;
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, z0 + 0.01, midZ - 0.01, mats.glass);
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, midZ + 0.01, z1 - 0.01, mats.glass);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 2.00, 2.04, z0, z1, mats.chrome);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 0.02, 2.02, midZ - 0.015, midZ + 0.015, mats.chrome);
    addBox(parent, xGlass - 0.04, xGlass + 0.04, 0.96, 1.18, midZ + 0.12, midZ + 0.15, mats.chrome);
    const sg = placeGroup(parent, showerWallX, 0.02, showerWallZ, 0);
    if (wallSide === "north") {
      addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0, 2.02, 0.15, Math.PI / 2, 0, 0);
      addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0, 1.98, 0.29);
      addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0, 0.01, 0.35);
    } else if (wallSide === "west") {
      addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0.15, 2.02, 0, 0, 0, Math.PI / 2);
      addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0.29, 1.98, 0);
      addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0.32, 0.01, 0);
    }
  }

  // Muebles Altos Cocina Memoria MIAMI: melamina blanca 18mm HASTA EL TECHO con puertas moduladas y bruñas finas
  function addUpperCabinetRow(parent, x0, x1, z0, z1, y0, y1, faceDir, numDoors) {
    const gap = 0.008;
    const doorT = 0.020;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    const span = isXFace ? (z1 - z0) : (x1 - x0);
    const doors = numDoors || Math.max(1, Math.round(span / 0.40));
    const step = span / doors;

    // Carcasa 100% melamina blanca (lados y tapa superior blancos) + fondo oscuro SOLO detrás de las juntas frontales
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

  // Muebles Bajos Cocina Memoria MIAMI: melamina madera 18mm con zócalo remetido, perfil gola y puertas/cajones modulados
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
    }
  }

  // Campana Extractora Oficial MIAMI: FDV Class 60 (SAP 13446) — Acero inoxidable, instalación BAJO MUEBLE
  // Dimensiones reales Ficha Técnica: 140 mm alto × 600 mm ancho × 490 mm fondo (top 340 mm, labio frontal 40 mm)
  // Local: pared en z = 0, proyecta hacia +Z (rotY = 0 -> proyecta Sur +Z; rotY = +PI/2 -> proyecta Este +X)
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
    extrudeGeo.rotateY(-Math.PI / 2); // X_shape -> +Z, Z_extrude -> -X
    extrudeGeo.translate(0.30, 0, 0); // Centrado en X (-0.30..+0.30)
    g.add(new THREE.Mesh(extrudeGeo, mats.inoxSatin));

    // Rejilla superior de ventilación en cara inclinada
    addPart(g, new THREE.BoxGeometry(0.18, 0.008, 0.035), mats.darkFrame, 0, 0.108, 0.39, 0.59, 0, 0);
    // 5 botones mecánicos frontales + logo discreto FDV
    for (let i = 0; i < 5; i++) {
      addPart(g, new THREE.BoxGeometry(0.014, 0.012, 0.008), mats.darkFrame, -0.06 + i * 0.024, 0.022, 0.494);
    }
    addPart(g, new THREE.BoxGeometry(0.05, 0.010, 0.006), mats.darkFrame, 0.18, 0.022, 0.493);
    // Filtro aluminio negro inferior + 2 luces LED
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
  // 1. LOSA BASE Y PISOS ACABADOS (1:1 CAD B-204 · 15.38 × 5.84 m)
  // =========================================================================
  addBox(level1Group, 0.00, 15.38, -0.14, 0.00, 0.00, 5.84, mats.slabEdge);

  // Piso SPC Roble Natural fotorrealista 1:1 en todo el departamento (base)
  addFloorBox(level1Group, 0.15, 15.23, 0.00, 0.014, 0.15, 5.72, mats.woodFloor, 2.40, 2.16);

  // Porcelanato gris 60x60 en los 3 baños
  addFloorBox(level1Group, 0.15, 2.48, 0.002, 0.016, 0.15, 1.48, mats.greyTile, 2.40, 2.40); // B-P
  addFloorBox(level1Group, 3.57, 6.03, 0.002, 0.016, 1.37, 2.85, mats.greyTile, 2.40, 2.40); // B-2
  addFloorBox(level1Group, 7.67, 9.55, 0.002, 0.016, 1.37, 2.50, mats.greyTile, 2.40, 2.40); // B-V

  // Cerámico marfil 60x60 en Cocina - Lavandería
  addFloorBox(level1Group, 9.67, 11.97, 0.002, 0.016, 1.65, 5.72, mats.ivoryTile, 2.40, 2.40);

  // =========================================================================
  // 2. MUROS PERIMETRALES, VENTANAS, CELOSÍA Y MAMPARA PARQUE
  // =========================================================================
  // Muro Norte (z = 0.00..0.15) con puerta ingreso principal (Cedro + palanca) x = 10.45..11.40
  addWall(wallsGroup, 0.00, 10.45, 0.00, 0.15);
  addWall(wallsGroup, 11.40, 15.38, 0.00, 0.15);
  addDoor(wallsGroup, 10.45, 0.15, 0.92, -Math.PI / 2, 2.08, true);

  // Muro Oeste y Muro Este
  addWall(wallsGroup, 0.00, 0.15, 0.15, 5.84);
  addWall(wallsGroup, 15.23, 15.38, 0.15, 5.84);

  // Muro Sur — Fachada Vista Parque 100% (z = 5.72..5.84)
  addWall(wallsGroup, 0.15, 1.35, 5.72, 5.84);
  addWindowSegment(wallsGroup, 1.35, 3.25, 5.72, 5.84, 0.92, WALL_H, 2); // Ventana Dorm 1 (respeta clóset Este 0.60m)
  addWall(wallsGroup, 3.25, 4.95, 5.72, 5.84);
  addWindowSegment(wallsGroup, 4.95, 6.65, 5.72, 5.84, 0.92, WALL_H, 2); // Ventana Dorm 2
  addWall(wallsGroup, 6.65, 6.95, 5.72, 5.84);
  addWindowSegment(wallsGroup, 6.95, 8.65, 5.72, 5.84, 0.92, WALL_H, 2); // Ventana Dorm 3
  addWall(wallsGroup, 8.65, 9.67, 5.72, 5.84);
  addCelosia(wallsGroup, 9.67, 11.97, 5.72, 5.84, 0.04, WALL_H);         // Celosía Aluminio Lavandería
  addWall(wallsGroup, 11.97, 12.15, 5.72, 5.84);
  addWindowSegment(wallsGroup, 12.15, 15.15, 5.72, 5.84, 0.04, WALL_H, 3); // Mampara Piso-Techo Sala
  addWall(wallsGroup, 15.15, 15.23, 5.72, 5.84);

  // =========================================================================
  // 3. TABIQUES INTERIORES Y PUERTAS (100% ABIERTAS A 90°)
  // =========================================================================
  // Baño Principal (B-P)
  addWall(wallsGroup, 0.15, 2.58, 1.48, 1.60);
  addWall(wallsGroup, 2.48, 2.58, 0.98, 1.60);
  addDoor(wallsGroup, 2.48, 0.19, 0.78, Math.PI);

  // Puerta de acceso a Dormitorio Principal (en pasillo Norte, offset libre de zócalo)
  addDoor(wallsGroup, 4.92, 0.19, 0.85, Math.PI);

  // Baño Secundario (B-2) + Ducto
  addWall(wallsGroup, 3.45, 3.57, 1.25, 2.97);
  addWall(wallsGroup, 3.45, 4.35, 1.25, 1.37);
  addWall(wallsGroup, 4.23, 4.35, 1.37, 1.55);
  addWall(wallsGroup, 4.23, 5.02, 1.45, 1.57);
  addWall(wallsGroup, 4.90, 5.02, 1.05, 1.57);
  addWall(wallsGroup, 4.90, 6.15, 1.25, 1.37);
  addWall(wallsGroup, 3.45, 6.15, 2.85, 2.97);
  addWall(wallsGroup, 3.57, 4.28, 2.28, 2.85);
  addWall(wallsGroup, 6.03, 6.15, 2.08, 2.97);
  addDoor(wallsGroup, 6.03, 1.39, 0.70, Math.PI);

  // Dormitorios 2 y 3 (tabiques + puertas 90°)
  addWall(wallsGroup, 3.95, 4.07, 2.85, 5.72);
  addWall(wallsGroup, 6.73, 6.85, 2.25, 5.72);
  addDoor(wallsGroup, 6.69, 2.28, 0.80, -Math.PI / 2);
  addDoor(wallsGroup, 6.89, 2.28, 0.80, -Math.PI / 2);

  // Baño de Visita (B-V) + Ducto Cocina
  addWall(wallsGroup, 7.55, 7.67, 1.25, 2.62);
  addWall(wallsGroup, 7.55, 8.02, 1.25, 1.37);
  addWall(wallsGroup, 8.74, 9.67, 1.25, 1.37);
  addDoor(wallsGroup, 8.72, 1.39, 0.70, -Math.PI / 2);
  addWall(wallsGroup, 7.55, 9.67, 2.50, 2.62);
  addWall(wallsGroup, 9.55, 9.67, 1.25, 5.72);

  // Ducto Norte Cocina + cabecera ingreso cocina
  addWall(wallsGroup, 9.35, 10.35, 1.25, 1.65);
  addWall(wallsGroup, 10.35, 11.02, 1.53, 1.65);

  // Muro divisor Cocina-Lav | Sala-Comedor
  addWall(wallsGroup, 11.97, 12.09, 1.55, 5.72);
  addDoor(wallsGroup, 11.95, 1.62, 0.84, Math.PI * 0.78);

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
  addClosetMIAMI(furnitureGroup, 0.15, 2.48, 1.60, 2.16, "+Z", 4, 2.30); // Clóset Norte Dorm 1
  addClosetMIAMI(furnitureGroup, 3.35, 3.95, 2.97, 5.72, "-X", 4, 2.30); // Clóset Este Dorm 1
  addClosetMIAMI(furnitureGroup, 4.07, 6.08, 2.97, 3.52, "+Z", 4, 2.30); // Clóset Dorm 2
  addClosetMIAMI(furnitureGroup, 7.56, 9.55, 2.62, 3.18, "+Z", 4, 2.30); // Clóset Dorm 3

  // =========================================================================
  // 5. BAÑOS (ENCHAPE CERÁMICO BLANCO 30x60 + SARDINEL + DOBLE MAMPARA + ESPEJOS LED)
  // =========================================================================
  // Enchape 30x60 paredes Baño Principal (B-P: x=0.15..2.48, z=0.15..1.48)
  addWallTilePanel(wallsGroup, 0.15, 0.166, 0.02, WALL_H - 0.04, 0.15, 1.48, mats.bathWallTile, 1.20, 1.20); // Oeste
  addWallTilePanel(wallsGroup, 0.15, 1.68, 0.02, WALL_H - 0.04, 0.15, 0.166, mats.bathWallTile, 1.20, 1.20); // Norte
  addWallTilePanel(wallsGroup, 0.15, 2.48, 0.02, WALL_H - 0.04, 1.464, 1.48, mats.bathWallTile, 1.20, 1.20); // Sur
  addWallTilePanel(wallsGroup, 2.464, 2.48, 0.02, WALL_H - 0.04, 0.98, 1.48, mats.bathWallTile, 1.20, 1.20); // Este
  addBox(furnitureGroup, 0.92, 1.00, 0.016, 0.095, 0.16, 1.48, mats.greyTile); // Sardinel ducha B-P
  addDetailedShower(furnitureGroup, 0.96, 0.16, 1.46, 0.16, 0.80, "west");
  addDetailedToilet(furnitureGroup, 1.38, 1.18, Math.PI);
  addDetailedVanity(furnitureGroup, 2.04, 1.24, 0.78, Math.PI);

  // Enchape 30x60 paredes Baño Secundario (B-2: ducha + inodoro + vanitorio)
  addWallTilePanel(wallsGroup, 3.57, 3.586, 0.02, WALL_H - 0.04, 1.37, 2.28, mats.bathWallTile, 1.20, 1.20); // Oeste ducha
  addWallTilePanel(wallsGroup, 3.57, 4.23, 0.02, WALL_H - 0.04, 1.37, 1.386, mats.bathWallTile, 1.20, 1.20); // Norte ducha
  addWallTilePanel(wallsGroup, 4.28, 6.03, 0.02, WALL_H - 0.04, 2.834, 2.85, mats.bathWallTile, 1.20, 1.20); // Sur B-2
  addWallTilePanel(wallsGroup, 6.014, 6.03, 0.02, WALL_H - 0.04, 2.08, 2.85, mats.bathWallTile, 1.20, 1.20); // Este B-2
  addBox(furnitureGroup, 4.20, 4.28, 0.016, 0.095, 1.37, 2.28, mats.greyTile); // Sardinel ducha B-2
  addDetailedShower(furnitureGroup, 4.24, 1.38, 2.26, 3.58, 1.82, "west");
  addDetailedToilet(furnitureGroup, 4.78, 2.55, Math.PI);
  addDetailedVanity(furnitureGroup, 5.56, 2.61, 0.82, Math.PI);

  // Baño de Visita (B-V: paredes pintadas blanco + bowl sobreponer + grifería alta cromada)
  addDetailedVanity(furnitureGroup, 7.90, 1.94, 0.82, Math.PI / 2, true);
  addDetailedToilet(furnitureGroup, 9.25, 2.12, -Math.PI / 2);

  // Refrigeradora Oficial Línea Negra MIAMI (French Door + Freezer inferior negro satinado con dispensador y tiradores)
  // Orientación local: +Z = frente puertas, -Z = espalda contra muro
  function addRefriNegra3D(parent, cx, cz, rotY = 0, W = 0.72, H = 1.80, D = 0.64) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const bodyD = D - 0.055;
    const doorT = 0.048;
    const fz = D * 0.5 - doorT * 0.5;
    // Cuerpo principal negro mate/satinado + juntas oscuras
    addPart(g, new THREE.BoxGeometry(W, H, bodyD), mats.blackFridge, 0, H * 0.5, -0.027);
    addPart(g, new THREE.BoxGeometry(W - 0.01, H - 0.02, 0.012), mats.blackGlass, 0, H * 0.5, fz - doorT * 0.5 - 0.002);
    // 2 Puertas superiores French-Door (y = 0.63..H)
    const upH = H - 0.63;
    const doorW = (W - 0.016) * 0.5;
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge, -(doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge,  (doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    // Cajón Freezer inferior (y = 0.04..0.61)
    addPart(g, new THREE.BoxGeometry(W, 0.57, doorT), mats.blackFridge, 0, 0.325, fz);
    // Tiradores verticales estilizados puertas superiores + tirador horizontal freezer
    const hZ = D * 0.5 + 0.022;
    for (const sx of [-0.045, 0.045]) {
      addPart(g, new THREE.CylinderGeometry(0.009, 0.009, 0.54, 10), mats.blackFridgeHandle, sx, 1.14, hZ);
      addPart(g, new THREE.BoxGeometry(0.014, 0.016, 0.026), mats.blackFridgeHandle, sx, 1.38, D * 0.5 + 0.010);
      addPart(g, new THREE.BoxGeometry(0.014, 0.016, 0.026), mats.blackFridgeHandle, sx, 0.90, D * 0.5 + 0.010);
    }
    addPart(g, new THREE.CylinderGeometry(0.009, 0.009, W * 0.68, 10), mats.blackFridgeHandle, 0, 0.535, hZ, 0, 0, Math.PI / 2);
    // Dispensador empotrado negro brillo en puerta izquierda
    addPart(g, new THREE.BoxGeometry(0.15, 0.25, 0.012), mats.blackGlass, -W * 0.25, 1.18, D * 0.5 + 0.002);
    addPart(g, new THREE.BoxGeometry(0.08, 0.014, 0.014), mats.chrome, -W * 0.25, 1.28, D * 0.5 + 0.004);
    return g;
  }

  // =========================================================================
  // 6. COCINA & LAVANDERÍA (MEMORIA MIAMI: CERO MUEBLE ALTO SOBRE REFRI)
  // =========================================================================
  addRefriNegra3D(furnitureGroup, 10.02, 2.07, Math.PI / 2, 0.70, 1.80, 0.64);

  // Mostrador Oeste: muebles bajos melamina madera modulados + cuarzo blanco + salpicadero enchape ladrillo 10.7x27cm + Encimera a Gas FDV Black 60 + muebles altos blancos HASTA EL TECHO + Campana FDV Class 60
  addLowerCabinetRow(furnitureGroup, 9.68, 10.28, 2.48, 4.42, 0.015, 0.86, "+X", 4, 3);
  addBox(furnitureGroup, 9.68, 10.30, 0.86, 0.90, 2.46, 4.44, mats.quartz);
  addWallTilePanel(furnitureGroup, 9.67, 9.692, 0.90, 1.62, 2.48, 4.42, mats.subwayTile, 0.81, 0.856); // Salpicadero ladrillo blanco 10.7x27cm
  addEncimeraGasFDV60(furnitureGroup, 9.99, 3.43, 0.90, Math.PI / 2);                                 // Encimera a Gas FDV Black 60 (4 hornillas + parrillas hierro fundido + perillas)
  // Muebles altos blancos HASTA EL TECHO (y = 1.56..2.455) con puertas moduladas (NUNCA sobre refrigerador)
  addUpperCabinetRow(furnitureGroup, 9.68, 10.02, 2.48, 3.13, 1.56, WALL_H - 0.035, "+X", 2);
  addUpperCabinetRow(furnitureGroup, 9.68, 10.02, 3.13, 3.73, 1.70, WALL_H - 0.035, "+X", 2); // Sobre Campana FDV Class 60
  addUpperCabinetRow(furnitureGroup, 9.68, 10.02, 3.73, 4.42, 1.56, WALL_H - 0.035, "+X", 2);
  addCampanaFDVClass60(furnitureGroup, 9.68, 3.43, 1.56, Math.PI / 2);
  addBox(furnitureGroup, 9.68, 9.96, 1.545, 1.56, 2.50, 3.12, mats.warmLed);
  addBox(furnitureGroup, 9.68, 9.96, 1.545, 1.56, 3.74, 4.40, mats.warmLed);

  // Lavadora única (Oeste, mirando al interior +X)
  addBox(furnitureGroup, 9.70, 10.32, 0.02, 0.86, 4.78, 5.42, mats.darkFrame);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.04, 18), mats.blackGlass);
  drum.rotation.z = Math.PI / 2;
  drum.position.set(px(10.33), 0.48, pz(5.10));
  furnitureGroup.add(drum);
  const drumRing = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.02, 8, 20), mats.chrome);
  drumRing.rotation.y = Math.PI / 2;
  drumRing.position.set(px(10.34), 0.48, pz(5.10));
  furnitureGroup.add(drumRing);

  // Nicho para Microondas empotrado en Muebles Altos + Microondas Línea Negra 3D + mueble alto blanco hasta el techo encima
  function addNichoMicroondas3D(parent, x0, x1, z0, z1, y0, yTop, faceDir) {
    const nichoH = 0.40;
    const yMid = y0 + nichoH;
    const t = 0.020;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    // Caja abierta del nicho en melamina blanca 18mm (repisa inferior + superior + costados + fondo)
    addBox(parent, x0, x1, y0, y0 + t, z0, z1, mats.closetWhite);
    addBox(parent, x0, x1, yMid - t, yMid, z0, z1, mats.closetWhite);
    if (isXFace) {
      addBox(parent, x0, x1, y0 + t, yMid - t, z0, z0 + t, mats.closetWhite);
      addBox(parent, x0, x1, y0 + t, yMid - t, z1 - t, z1, mats.closetWhite);
      const bx0 = faceDir === "+X" ? x0 : x1 - t;
      addBox(parent, bx0, bx0 + t, y0 + t, yMid - t, z0 + t, z1 - t, mats.closetWhite);
      // Microondas negro Línea Negra centrado dentro del nicho
      const mwW = (z1 - z0) - 0.085;
      const mwD = (x1 - x0) - 0.035;
      const mwH = 0.295;
      const cz = (z0 + z1) * 0.5;
      const cx = faceDir === "+X" ? (x1 - mwD * 0.5 - 0.008) : (x0 + mwD * 0.5 + 0.008);
      const rotY = faceDir === "+X" ? Math.PI / 2 : -Math.PI / 2;
      const mg = placeGroup(parent, cx, y0 + t, cz, rotY);
      addPart(mg, new THREE.BoxGeometry(mwW, mwH, mwD), mats.blackFridge, 0, mwH * 0.5, 0);
      addPart(mg, new THREE.BoxGeometry(mwW * 0.68, mwH * 0.78, 0.014), mats.blackGlass, -mwW * 0.12, mwH * 0.5, mwD * 0.5 + 0.004);
      addPart(mg, new THREE.BoxGeometry(0.012, mwH * 0.66, 0.022), mats.chrome, mwW * 0.23, mwH * 0.5, mwD * 0.5 + 0.012);
      addPart(mg, new THREE.BoxGeometry(mwW * 0.20, 0.042, 0.012), mats.blackGlass, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.004);
      addPart(mg, new THREE.BoxGeometry(0.055, 0.016, 0.014), mats.warmLed, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.006);
      addPart(mg, new THREE.CylinderGeometry(0.016, 0.016, 0.018, 12), mats.chrome, mwW * 0.36, mwH * 0.34, mwD * 0.5 + 0.008, Math.PI / 2, 0, 0);
    } else {
      addBox(parent, x0, x0 + t, y0 + t, yMid - t, z0, z1, mats.closetWhite);
      addBox(parent, x1 - t, x1, y0 + t, yMid - t, z0, z1, mats.closetWhite);
      const bz0 = faceDir === "+Z" ? z0 : z1 - t;
      addBox(parent, x0 + t, x1 - t, y0 + t, yMid - t, bz0, bz0 + t, mats.closetWhite);
      const mwW = (x1 - x0) - 0.085;
      const mwD = (z1 - z0) - 0.035;
      const mwH = 0.295;
      const cx = (x0 + x1) * 0.5;
      const cz = faceDir === "+Z" ? (z1 - mwD * 0.5 - 0.008) : (z0 + mwD * 0.5 + 0.008);
      const rotY = faceDir === "+Z" ? 0 : Math.PI;
      const mg = placeGroup(parent, cx, y0 + t, cz, rotY);
      addPart(mg, new THREE.BoxGeometry(mwW, mwH, mwD), mats.blackFridge, 0, mwH * 0.5, 0);
      addPart(mg, new THREE.BoxGeometry(mwW * 0.68, mwH * 0.78, 0.014), mats.blackGlass, -mwW * 0.12, mwH * 0.5, mwD * 0.5 + 0.004);
      addPart(mg, new THREE.BoxGeometry(0.012, mwH * 0.66, 0.022), mats.chrome, mwW * 0.23, mwH * 0.5, mwD * 0.5 + 0.012);
      addPart(mg, new THREE.BoxGeometry(mwW * 0.20, 0.042, 0.012), mats.blackGlass, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.004);
      addPart(mg, new THREE.BoxGeometry(0.055, 0.016, 0.014), mats.warmLed, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.006);
      addPart(mg, new THREE.CylinderGeometry(0.016, 0.016, 0.018, 12), mats.chrome, mwW * 0.36, mwH * 0.34, mwD * 0.5 + 0.008, Math.PI / 2, 0, 0);
    }
    // Mueble alto blanco modulable sobre el nicho hasta el techo
    addUpperCabinetRow(parent, x0, x1, z0, z1, yMid, yTop, faceDir, 2);
  }

  // Lado Este Cocina: Mostrador madera modulado + Cuarzo blanco con encastre real + Salpicadero ladrillo blanco 10.7x27cm + Lavadero Inox 3D + Grifería Cuello de Cisne Cromada + Nicho Microondas + Muebles altos blancos HASTA EL TECHO con LED
  addLowerCabinetRow(furnitureGroup, 11.37, 11.96, 2.42, 4.48, 0.015, 0.86, "-X", 4, -1, 0.20);
  // Tablero de cuarzo blanco dividido alrededor de la cubeta inox (hueco real x:11.45..11.81, z:3.84..4.28)
  addBox(furnitureGroup, 11.35, 11.96, 0.86, 0.90, 2.40, 3.84, mats.quartz);
  addBox(furnitureGroup, 11.35, 11.96, 0.86, 0.90, 4.28, 4.50, mats.quartz);
  addBox(furnitureGroup, 11.35, 11.45, 0.86, 0.90, 3.84, 4.28, mats.quartz);
  addBox(furnitureGroup, 11.81, 11.96, 0.86, 0.90, 3.84, 4.28, mats.quartz);
  addWallTilePanel(furnitureGroup, 11.948, 11.97, 0.90, 1.62, 2.42, 4.48, mats.subwayTile, 0.81, 0.856);
  addLavaderoInox3D(furnitureGroup, 11.63, 4.06, 0.90, -Math.PI / 2, 0.48, 0.40, 0.17);
  addNichoMicroondas3D(furnitureGroup, 11.60, 11.96, 2.42, 3.04, 1.56, WALL_H - 0.035, "-X");
  addUpperCabinetRow(furnitureGroup, 11.62, 11.96, 3.04, 4.48, 1.56, WALL_H - 0.035, "-X", 3);
  addBox(furnitureGroup, 11.70, 11.96, 1.545, 1.56, 2.44, 4.46, mats.warmLed);

  // Lavarropa Trébol Amazonas 2.0 Blanco 3D (poza honda + restregador acanalado + grifería cromada curva)
  addLavarropaAmazonas3D(furnitureGroup, 11.69, 5.12, -Math.PI / 2);

  // =========================================================================
  // 7. DORMITORIOS (CAMAS ACOLCHADAS REALISTAS 3D)
  // =========================================================================
  addBox(furnitureGroup, 0.30, 3.05, 0.015, 0.024, 2.55, 5.15, mats.rug);
  addDetailedBed(furnitureGroup, 1.24, 3.85, 1.66, 2.04, -Math.PI / 2, "both");

  addDetailedBed(furnitureGroup, 5.12, 4.80, 1.18, 1.94, -Math.PI / 2, "left");
  addDetailedBed(furnitureGroup, 8.50, 4.80, 1.18, 1.94, Math.PI / 2, "right");

  // =========================================================================
  // 8. SALA - COMEDOR (VISTA PARQUE CENTRAL 100%)
  // =========================================================================
  const dtX = 13.78, dtZ = 1.24;
  const dTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.045, 28), mats.oakWood);
  dTop.position.set(px(dtX), 0.76, pz(dtZ));
  furnitureGroup.add(dTop);
  const dPed = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.24, 0.74, 18), mats.walnutWood);
  dPed.position.set(px(dtX), 0.37, pz(dtZ));
  furnitureGroup.add(dPed);
  addDetailedDiningChair(furnitureGroup, dtX - 0.52, dtZ - 0.52, -Math.PI * 0.75); // NW -> mira SE hacia mesa
  addDetailedDiningChair(furnitureGroup, dtX + 0.52, dtZ - 0.52,  Math.PI * 0.75); // NE -> mira SW hacia mesa
  addDetailedDiningChair(furnitureGroup, dtX - 0.52, dtZ + 0.52, -Math.PI * 0.25); // SW -> mira NE hacia mesa
  addDetailedDiningChair(furnitureGroup, dtX + 0.52, dtZ + 0.52,  Math.PI * 0.25); // SE -> mira NW hacia mesa

  addBox(furnitureGroup, 12.68, 15.05, 0.015, 0.024, 2.75, 5.38, mats.rug);
  addDetailedSofa(furnitureGroup, 14.72, 4.25, 2.15, 0.86, Math.PI / 2);       // Respaldo contra muro Este, mirando al Oeste (TV)
  addDetailedCoffeeTable(furnitureGroup, 13.72, 4.22, 0.28, 0.52, 0.36);
  addDetailedArmchair(furnitureGroup, 13.38, 3.08, -Math.PI * 0.80, mats.fabricCream); // Mirando SE hacia mesa centro y sofá

  const sideTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 18), mats.walnutWood);
  sideTbl.position.set(px(14.75), 0.52, pz(2.85));
  furnitureGroup.add(sideTbl);
  const sideLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.50, 12), mats.darkWood);
  sideLeg.position.set(px(14.75), 0.25, pz(2.85));
  furnitureGroup.add(sideLeg);

  addBox(furnitureGroup, 12.11, 12.46, 0.02, 0.44, 3.38, 4.92, mats.walnutWood);
  addBox(furnitureGroup, 12.14, 12.19, 0.84, 1.58, 3.55, 4.75, mats.blackGlass);
  addDetailedPlant(furnitureGroup, 12.42, 5.28, 0.78, 0.02);

  // =========================================================================
  // 8B. ZÓCALOS OFICIALES MEMORIA MIAMI (100% PEGADOS A MURO, CERO CRUCES DE PUERTAS)
  // =========================================================================
  // Sala - Comedor y Pasillo Norte (SPC h = 7 cm, espesor real 1.2 cm)
  addZocalo(wallsGroup, 11.40, 15.23, 0.15, 0.162, 0.07, mats.zocaloSPC);  // Norte Sala-Comedor
  addZocalo(wallsGroup, 15.218, 15.23, 0.15, 5.72, 0.07, mats.zocaloSPC);  // Este Sala-Comedor
  addZocalo(wallsGroup, 12.09, 12.102, 1.55, 5.72, 0.07, mats.zocaloSPC);  // Oeste Sala-Comedor (muro TV)
  addZocalo(wallsGroup, 2.58, 10.45, 0.15, 0.162, 0.07, mats.zocaloSPC);   // Norte Pasillo
  // Caras exteriores B-2 hacia pasillo (respetando quiebre 4.35..5.02 y vano puerta 1.37..2.08)
  addZocalo(wallsGroup, 3.45, 4.35, 1.238, 1.25, 0.07, mats.zocaloSPC);    // Norte B-2 tramo Oeste
  addZocalo(wallsGroup, 5.02, 6.15, 1.238, 1.25, 0.07, mats.zocaloSPC);    // Norte B-2 tramo Este
  addZocalo(wallsGroup, 3.438, 3.45, 1.25, 2.97, 0.07, mats.zocaloSPC);    // Oeste B-2 (pasillo Dorm 1)
  addZocalo(wallsGroup, 6.15, 6.162, 2.08, 2.97, 0.07, mats.zocaloSPC);    // Este B-2 (solo tramo sólido sur de puerta)
  // Caras exteriores B-V y Ducto Cocina hacia pasillo (respetando 100% vano puerta B-V 8.02..8.74)
  addZocalo(wallsGroup, 7.55, 8.02, 1.238, 1.25, 0.07, mats.zocaloSPC);    // Norte B-V jamba Oeste
  addZocalo(wallsGroup, 8.74, 10.35, 1.238, 1.25, 0.07, mats.zocaloSPC);   // Norte B-V + Ducto Cocina
  addZocalo(wallsGroup, 7.538, 7.55, 1.25, 2.62, 0.07, mats.zocaloSPC);    // Oeste B-V (hall dormitorios)
  // Dormitorio 1 (SPC h = 7 cm — respeta clóset Norte y clóset Este x=3.35..3.95)
  addZocalo(wallsGroup, 0.15, 0.162, 2.16, 5.72, 0.07, mats.zocaloSPC);    // Oeste Dorm 1
  addZocalo(wallsGroup, 0.15, 3.35, 5.708, 5.72, 0.07, mats.zocaloSPC);    // Sur Dorm 1 (hasta clóset Este)
  // Dormitorio 2 (SPC h = 7 cm — inicia después de jamba puerta z=2.30)
  addZocalo(wallsGroup, 4.07, 4.082, 3.52, 5.72, 0.07, mats.zocaloSPC);    // Oeste Dorm 2
  addZocalo(wallsGroup, 4.07, 6.73, 5.708, 5.72, 0.07, mats.zocaloSPC);    // Sur Dorm 2
  addZocalo(wallsGroup, 6.718, 6.73, 2.30, 5.72, 0.07, mats.zocaloSPC);    // Este Dorm 2
  // Dormitorio 3 (SPC h = 7 cm — inicia después de jamba puerta z=2.30)
  addZocalo(wallsGroup, 6.85, 6.862, 2.30, 5.72, 0.07, mats.zocaloSPC);    // Oeste Dorm 3
  addZocalo(wallsGroup, 6.85, 9.55, 5.708, 5.72, 0.07, mats.zocaloSPC);    // Sur Dorm 3
  addZocalo(wallsGroup, 9.538, 9.55, 3.18, 5.72, 0.07, mats.zocaloSPC);    // Este Dorm 3 (desde fin clóset)
  // Baño Visita (pintado sin ducha: Cerámico Gris h = 10 cm; B-P y B-2 llevan enchape 30x60) + Lavandería Marfil
  addZocalo(wallsGroup, 7.67, 9.55, 2.488, 2.50, 0.10, mats.zocaloGris);   // Sur B-V
  addZocalo(wallsGroup, 9.538, 9.55, 1.37, 2.50, 0.10, mats.zocaloGris);   // Este B-V
  addZocalo(wallsGroup, 9.67, 9.682, 4.42, 5.72, 0.10, mats.zocaloMarfil); // Oeste Lavandería
  addZocalo(wallsGroup, 11.958, 11.97, 4.48, 5.72, 0.10, mats.zocaloMarfil); // Este Lavandería

  // =========================================================================
  // 9. TECHO TRASLÚCIDO OPCIONAL
  // =========================================================================
  addBox(roofGroup, 0.00, 15.38, WALL_H + 0.01, WALL_H + 0.09, 0.00, 5.84, mats.roofGlass);

  // =========================================================================
  // 10. RÓTULOS DE AMBIENTES (COTAS CAD)
  // =========================================================================
  const roomLabels = [
    ["BAÑO PRINCIPAL", "1.35 × 2.30 m", 1.32, 1.75, 0.82],
    ["DORM. PRINCIPAL", "3.35 × 3.75 m", 1.95, 1.75, 3.85],
    ["BAÑO 2", "1.55 × 2.30 m", 5.05, 1.75, 2.05],
    ["DORM. 2", "2.00 × 2.65 m", 5.38, 1.75, 4.55],
    ["BAÑO VISITA", "1.30 × 1.75 m", 8.60, 1.75, 1.92],
    ["DORM. 3", "2.30 × 2.65 m", 8.20, 1.75, 4.55],
    ["COCINA · LAV", "3.75 × 2.25 m", 10.82, 1.75, 3.65],
    ["SALA - COMEDOR", "5.55 × 3.10 m", 13.70, 1.85, 3.25],
  ];
  for (const [t, d, lx, ly, lz] of roomLabels) {
    const sp = makeRoomLabelSprite(THREE, t, d);
    sp.position.set(px(lx), ly, pz(lz));
    labelsGroup.add(sp);
  }

  root.add(level1Group);

  let mode = "full";
  let labelsEnabled = true;

  // Animación única 2D -> 3D al detectar la hoja por primera vez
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
      width: 15.38,
      mainWidth: 15.08,
      length: 5.84,
      wallHeight: WALL_H,
      centerX: CX,
      centerZ: CZ,
    },
  };
}
