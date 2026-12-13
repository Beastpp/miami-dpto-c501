/**
 * Dpto. B-504 Dúplex — Modelo 3D Arquitectónico CAD-Exacto (Proyecto MIAMI · Torre B)
 * Escala: 1 unidad Three.js = 1 metro real.
 * Ejes locales antes de centrar:
 *   X: Oeste (0.00) -> Este (15.38) [interior 15.08 m]
 *   Z: Norte (0.00) -> Sur (7.17)
 *      - Nivel 1 ocupa Z: 1.30..7.17 (profundidad real 5.87 m)
 *      - Nivel 2 Azotea ocupa Z: 0.00..7.17 (profundidad real 7.17 m, alineado 1:1 en escalera, ductos y fachada sur)
 *   Y: Altura (0.00 piso N1; 2.65 piso N2 Azotea apilado)
 */

const CX = 7.69;   // Centro en X (0.00..15.38)
const CZ = 4.235;  // Centro exacto de Nivel 1 (1.30..7.17) para anclaje 1:1 sobre el plano N1 impreso
const FLOOR_H = 2.65;
const WALL_H = 2.49; // Altura de corte exacto (FLOOR_H 2.65 - losa N2 0.16)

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
  }, 8, 4);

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
  }, 8, 4);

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
  }, 3, 4);

  // Césped Natural Área Verde (tono oliva-esmeralda aterciopelado estilo C-501)
  const grassSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#3f5d24";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) {
      const gx = (i * 73) % w;
      const gy = (i * 137) % h;
      const v = i % 6;
      ctx.fillStyle = v === 0 ? "#4c6d2c" : v === 1 ? "#314c1b" : v === 2 ? "#597c36" : v === 3 ? "#395520" : v === 4 ? "#2b4217" : "#62863d";
      ctx.fillRect(gx, gy, 2, 4);
    }
  }, 6, 4);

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
    grassMap: loadPhotoTex('./tex-pasto-natural-miami.jpg?v=1'),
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
    grass: new THREE.MeshStandardMaterial({ map: texs.grassMap, roughness: 0.94, metalness: 0.0 }),
    oakWood: new THREE.MeshStandardMaterial({ color: 0xb78452, roughness: 0.52, metalness: 0.04 }),
    walnutWood: new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.48, metalness: 0.05 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x453528, roughness: 0.56, metalness: 0.05 }),
    closetWood: new THREE.MeshStandardMaterial({ color: 0xcdbca7, roughness: 0.54, metalness: 0.03 }),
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

export function createB504DuplexModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "B504_Duplex_Root";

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

  // Zócalo oficial Memoria MIAMI (h=7cm SPC en zonas secas; h=10cm Cerámico en Baños/Cocina/Terrazas/Azotea)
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

  // Ventanal / Ventana Sistema Nova (Memoria Oficial MIAMI)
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

  function addDoor(parent, hx, hz, width, dirRad, swingRad, height = 2.08, isMain = false) {
    const pivot = new THREE.Group();
    pivot.position.set(px(hx), 0, pz(hz));
    pivot.rotation.y = dirRad + swingRad;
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

  // Sofá moderno detallado (orientación local: mira hacia -Z, respaldo en +Z)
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
    const nSeats = width > 1.55 ? 2 : 1;
    const sw = (innerW - 0.04) / nSeats;
    for (let i = 0; i < nSeats; i++) {
      const sx = -innerW * 0.5 + sw * (i + 0.5) + 0.02;
      addPlushCushion(g, sw - 0.02, 0.16, depth - 0.20, mats.fabricCream, sx, legH + 0.21, -0.06);
      addPlushCushion(g, sw - 0.05, 0.36, 0.17, seatMat, sx, legH + 0.44, depth * 0.5 - 0.22, -0.18, 0, 0);
    }
    if (width >= 1.45) {
      addPlushCushion(g, 0.32, 0.28, 0.11, accentMat, -innerW * 0.36, legH + 0.40, depth * 0.5 - 0.33, -0.22, 0.38, 0.08);
      addPlushCushion(g, 0.32, 0.28, 0.11, accentMat,  innerW * 0.36, legH + 0.40, depth * 0.5 - 0.33, -0.22, -0.38, -0.08);
    }
    return g;
  }

  function addDetailedArmchair(parent, cx, cz, rotY, fabricMat = mats.fabricCream) {
    const g = placeGroup(parent, cx, 0.025, cz, rotY);
    addPart(g, new THREE.CylinderGeometry(0.24, 0.28, 0.05, 16), mats.darkWood, 0, 0.025, 0);
    addPart(g, new THREE.CylinderGeometry(0.05, 0.06, 0.14, 10), mats.darkWood, 0, 0.11, 0);
    addPlushCushion(g, 0.62, 0.18, 0.60, fabricMat, 0, 0.27, -0.02);
    addPlushCushion(g, 0.56, 0.38, 0.14, fabricMat, 0, 0.50, 0.23, -0.14, 0, 0);
    addPlushCushion(g, 0.14, 0.28, 0.44, fabricMat, -0.28, 0.44, 0.02);
    addPlushCushion(g, 0.14, 0.28, 0.44, fabricMat,  0.28, 0.44, 0.02);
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
    const legGeo = new THREE.CylinderGeometry(0.015, 0.012, 0.62, 8);
    for (const lx of [-0.14, 0.14]) {
      for (const lz of [-0.14, 0.14]) {
        addPart(g, legGeo, mats.oakWood, lx, 0.31, lz);
      }
    }
    addPart(g, new THREE.BoxGeometry(0.28, 0.02, 0.02), mats.darkFrame, 0, 0.22, -0.14);
    addPart(g, new THREE.BoxGeometry(0.28, 0.02, 0.02), mats.darkFrame, 0, 0.22,  0.14);
    addPart(g, new THREE.BoxGeometry(0.02, 0.02, 0.28), mats.darkFrame, -0.14, 0.22, 0);
    addPart(g, new THREE.BoxGeometry(0.02, 0.02, 0.28), mats.darkFrame,  0.14, 0.22, 0);
    addPlushCushion(g, 0.35, 0.065, 0.34, mats.fabricLight, 0, 0.64, 0);
    addPlushCushion(g, 0.35, 0.16, 0.06, mats.fabricWarm, 0, 0.76, 0.15, -0.14, 0, 0);
    return g;
  }

  function addDetailedCoffeeTable(parent, cx, cz, rx = 0.42, rz = 0.26, h = 0.36) {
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
    addPart(g, new THREE.BoxGeometry(0.22, 0.024, 0.16), mats.closetWhite, -0.06, h + 0.032, 0.02, 0, 0.22, 0);
    addPart(g, new THREE.CylinderGeometry(0.045, 0.035, 0.07, 10), mats.terracotta, 0.12, h + 0.055, -0.04);
    return g;
  }

  // Cama acolchada realista (cabecera en +Z local; rotY orienta cabecera hacia muro deseado)
  // rotY = -PI/2 -> cabecera en -X (Oeste), pies hacia +X (Este)
  // rotY = +PI/2 -> cabecera en +X (Este), pies hacia -X (Oeste)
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
      const nx = side * (width * 0.5 + 0.30);
      const nz = length * 0.5 - 0.22;
      addPart(g, new THREE.BoxGeometry(0.42, 0.44, 0.38), mats.darkWood, nx, 0.24, nz);
      addPart(g, new THREE.BoxGeometry(0.36, 0.15, 0.02), mats.walnutWood, nx, 0.34, nz - 0.195);
      addPart(g, new THREE.BoxGeometry(0.09, 0.018, 0.025), mats.chrome, nx, 0.34, nz - 0.21);
      addPart(g, new THREE.CylinderGeometry(0.045, 0.065, 0.15, 12), mats.darkFrame, nx, 0.53, nz);
      addPart(g, new THREE.CylinderGeometry(0.085, 0.125, 0.15, 14), mats.bedSheet, nx, 0.65, nz);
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
  function addDetailedVanity(parent, cx, cz, width, rotY = 0, isGuestBowl = false) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    addPart(g, new THREE.BoxGeometry(width, 0.54, 0.44), mats.oakWood, 0, 0.47, 0);
    addPart(g, new THREE.BoxGeometry(width + 0.02, 0.04, 0.46), mats.quartz, 0, 0.76, 0);
    if (isGuestBowl) {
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

  // Poza de Cocina Acero Inoxidable 304 (FDV Small Square 1C / Tramontina Lavinia) + Grifería Monocomando Cuello de Cisne Cromada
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

  // Lavarropa Trébol Amazonas 2.0 Blanco 3D (Poza honda + restregador acanalado + espaldar + pedestal + grifería curva cromada)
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

  // Ducha recta con doble mampara cristal templado + regadera montada 100% en muro sólido
  function addDetailedShower(parent, xGlass, z0, z1, showerWallX, showerWallZ, wallSide = "north") {
    const midZ = (z0 + z1) * 0.5;
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, z0 + 0.01, midZ - 0.01, mats.glass);
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, midZ + 0.01, z1 - 0.01, mats.glass);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 2.00, 2.04, z0, z1, mats.chrome);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 0.02, 2.02, midZ - 0.015, midZ + 0.015, mats.chrome);
    addBox(parent, xGlass - 0.04, xGlass + 0.04, 0.96, 1.18, midZ + 0.12, midZ + 0.15, mats.chrome);
    const sg = placeGroup(parent, showerWallX, 0.02, showerWallZ, 0);
    if (wallSide === "north") {
      // Muro sólido norte (z = z0): brazo sale hacia el Sur (+Z)
      addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0, 2.02, 0.15, Math.PI / 2, 0, 0);
      addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0, 1.98, 0.29);
      addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0, 0.01, 0.35);
    } else if (wallSide === "west") {
      // Muro sólido oeste (x = showerWallX): brazo sale hacia el Este (+X)
      addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0.15, 2.02, 0, 0, 0, Math.PI / 2);
      addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0.29, 1.98, 0);
      addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0.32, 0.01, 0);
    } else {
      addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, -0.15, 2.02, 0, 0, 0, Math.PI / 2);
      addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, -0.29, 1.98, 0);
      addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, -0.26, 0.01, 0);
    }
  }

  // Ducha cuadrada en esquina 90° (Baño Visita N2): doble mampara en L (panel Norte + panel Este) + regadera en muro sólido Oeste
  function addCornerLShower(parent, x0, x1, z0, z1) {
    // Panel cristal Norte (z = z0, x0..x1)
    addBox(parent, x0 + 0.01, x1 - 0.01, 0.02, 2.02, z0 - 0.012, z0 + 0.012, mats.glass);
    addBox(parent, x0, x1, 2.00, 2.04, z0 - 0.02, z0 + 0.02, mats.chrome);
    // Panel cristal Este (x = x1, z0..z1) — puerta batiente
    addBox(parent, x1 - 0.012, x1 + 0.012, 0.02, 2.02, z0 + 0.01, z1 - 0.01, mats.glass);
    addBox(parent, x1 - 0.02, x1 + 0.02, 2.00, 2.04, z0, z1, mats.chrome);
    // Perfil esquinero vertical cromado + tirador
    addBox(parent, x1 - 0.022, x1 + 0.022, 0.02, 2.04, z0 - 0.022, z0 + 0.022, mats.chrome);
    addBox(parent, x1 - 0.04, x1 + 0.04, 0.96, 1.18, (z0 + z1) * 0.5 - 0.02, (z0 + z1) * 0.5 + 0.02, mats.chrome);
    // Regadera en muro sólido Oeste (x = x0), mirando al Este (+X)
    const sg = placeGroup(parent, x0 + 0.01, 0.02, (z0 + z1) * 0.5, 0);
    addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0.15, 2.02, 0, 0, 0, Math.PI / 2);
    addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0.29, 1.98, 0);
    addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0.35, 0.01, 0);
  }

  // Muebles Altos Cocina Memoria MIAMI: melamina blanca 18mm HASTA EL TECHO con puertas moduladas y bruñas finas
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
        addBox(parent, x1 - 0.02, x1, bodyY1, yTop, z0, z1, mats.woodMelamine);
      }
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, doorY0 + 0.005, doorY1, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      addBox(parent, x0 + 0.004, x0 + doorT + 0.015, doorY1, yTop, z0, z1, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const za = z0 + i * step + gap * 0.5;
        const zb = z0 + (i + 1) * step - gap * 0.5;
        addBox(parent, x0, x0 + doorT, doorY0 + 0.004, doorY1 - 0.004, za, zb, mats.woodMelamine);
      }
    } else if (faceDir === "-Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0 + 0.06, z1, mats.darkWood);
      addBox(parent, x0, x1, doorY0, yTop, z0 + doorT + 0.006, z1, mats.woodMelamine);
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      addBox(parent, x0, x1, doorY1, yTop, z0 + 0.004, z0 + doorT + 0.015, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5;
        const xb = x0 + (i + 1) * step - gap * 0.5;
        addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z0, z0 + doorT, mats.woodMelamine);
      }
    }
  }

  // Campana Extractora Oficial MIAMI: FDV Class 60 (SAP 13446) — Acero inoxidable, instalación BAJO MUEBLE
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

  function addDetailedPlant(parent, cx, cz, scale = 1.0, yBase = 0.02) {
    const g = placeGroup(parent, cx, yBase, cz, 0);
    g.scale.setScalar(scale);
    addPart(g, new THREE.CylinderGeometry(0.18, 0.14, 0.34, 14), mats.terracotta, 0, 0.17, 0);
    addPart(g, new THREE.CylinderGeometry(0.16, 0.16, 0.02, 12), mats.soil, 0, 0.33, 0);
    const leafGeo = new THREE.BoxGeometry(0.09, 0.012, 0.44);
    const frondCount = 11;
    for (let i = 0; i < frondCount; i++) {
      const a = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.2;
      const tier = i % 2;
      const pivot = new THREE.Group();
      pivot.position.set(0, 0.34 + tier * 0.08, 0);
      pivot.rotation.y = a;
      const tilt = tier === 0 ? 0.55 : 0.92;
      const mat = tier === 0 ? mats.plantLeaf : mats.plantLeafLight;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.28, 6), mats.plantLeaf);
      stem.position.set(0, 0.12, 0.06);
      stem.rotation.x = 0.4;
      pivot.add(stem);
      const blade = new THREE.Mesh(leafGeo, mat);
      blade.position.set(0, 0.28, 0.24);
      blade.rotation.x = tilt;
      pivot.add(blade);
      g.add(pivot);
    }
    return g;
  }

  // Planta ornamental directamente en césped (sin maceta)
  function addGardenShrub(parent, cx, cz, scale = 1.0, yBase = 0.18) {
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

  function addDetailedKamadoBBQ(parent, cx, cz) {
    const g = placeGroup(parent, cx, 0.015, cz, 0);
    const legGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.54, 8);
    for (const lx of [-0.22, 0.22]) {
      for (const lz of [-0.22, 0.22]) {
        addPart(g, legGeo, mats.darkFrame, lx, 0.27, lz);
      }
    }
    addPart(g, new THREE.BoxGeometry(0.46, 0.02, 0.46), mats.darkFrame, 0, 0.18, 0);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), mats.blackGlass);
    body.scale.set(1, 1.15, 1);
    body.position.set(0, 0.72, 0);
    g.add(body);
    addPart(g, new THREE.CylinderGeometry(0.285, 0.285, 0.04, 16), mats.chrome, 0, 0.72, 0);
    addPart(g, new THREE.CylinderGeometry(0.055, 0.065, 0.08, 12), mats.darkFrame, 0, 1.05, 0);
    addPart(g, new THREE.BoxGeometry(0.20, 0.035, 0.04), mats.oakWood, 0, 0.74, 0.31);
    addPart(g, new THREE.BoxGeometry(0.24, 0.03, 0.32), mats.oakWood, -0.39, 0.72, 0);
    addPart(g, new THREE.BoxGeometry(0.24, 0.03, 0.32), mats.oakWood,  0.39, 0.72, 0);
    return g;
  }

  // =========================================================================
  // NIVEL 1 — ESTRUCTURA Y AMBIENTES CAD EXACTOS (Z: 1.30 .. 7.17)
  // =========================================================================

  // Losa base N1
  addBox(level1Group, 0.00, 15.38, -0.14, 0.00, 1.30, 7.17, mats.slabEdge);

  // Acabados de piso Nivel 1
  addFloorBox(level1Group, 0.15, 15.23, 0.00, 0.012, 1.45, 7.05, mats.woodFloor, 2.40, 2.16); // SPC Roble Natural 1:1
  addFloorBox(level1Group, 0.15, 2.50, 0.00, 0.016, 1.45, 3.13, mats.greyTile, 2.40, 2.40);   // Baño 1
  addFloorBox(level1Group, 4.07, 5.75, 0.00, 0.016, 2.57, 3.98, mats.greyTile, 2.40, 2.40);   // Baño 2 (interior limpio sin solapar muros)
  addFloorBox(level1Group, 7.83, 9.55, 0.00, 0.016, 2.57, 3.98, mats.greyTile, 2.40, 2.40);   // Baño Visita N1 (1.78 m interior CAD limpio)
  addFloorBox(level1Group, 9.67, 11.97, 0.00, 0.015, 3.60, 7.05, mats.ivoryTile, 2.40, 2.40); // Cocina

  // Muros perimetrales Nivel 1
  addWall(level1Group, 0.00, 0.15, 1.30, 7.17);   // Oeste
  addWall(level1Group, 15.23, 15.38, 1.30, 7.17); // Este
  // Norte (z = 1.30..1.45) con puerta ingreso principal x: 10.50..11.40
  addWall(level1Group, 0.00, 10.50, 1.30, 1.45);
  addWall(level1Group, 11.40, 15.38, 1.30, 1.45);
  addDoor(level1Group, 10.50, 1.45, 0.90, 0, -Math.PI * 0.48, 2.08, true); // Puerta Principal Cedro + palanca

  // Fachada Sur N1 (z = 7.05..7.17) con ventanas y mampara exactas
  addWall(level1Group, 0.00, 0.55, 7.05, 7.17);
  addWindowSegment(level1Group, 0.55, 3.25, 7.05, 7.17, 0.80, WALL_H, 2);   // Ventana Dorm 1
  addWall(level1Group, 3.25, 4.45, 7.05, 7.17);
  addWindowSegment(level1Group, 4.45, 6.45, 7.05, 7.17, 0.80, WALL_H, 2);   // Ventana Dorm 2
  addWall(level1Group, 6.45, 7.15, 7.05, 7.17);
  addWindowSegment(level1Group, 7.15, 9.15, 7.05, 7.17, 0.80, WALL_H, 2);   // Ventana Dorm 3
  addWall(level1Group, 9.15, 10.15, 7.05, 7.17);
  addWindowSegment(level1Group, 10.15, 11.45, 7.05, 7.17, 1.05, WALL_H, 2); // Ventana Cocina
  addWall(level1Group, 11.45, 12.25, 7.05, 7.17);
  addWindowSegment(level1Group, 12.25, 15.05, 7.05, 7.17, 0.05, WALL_H, 3); // Mampara Sala-Comedor
  addWall(level1Group, 15.05, 15.38, 7.05, 7.17);

  // Tabiques interiores Nivel 1
  // 1) Baño 1 + Ducto 1 + acceso suite Dorm 1
  addWall(level1Group, 0.15, 2.62, 3.13, 3.25); // Sur Baño 1
  addWall(level1Group, 2.50, 2.62, 2.25, 3.25); // Este Baño 1 (tramo sur)
  addDoor(level1Group, 2.50, 1.49, 0.78, -Math.PI / 2, -Math.PI * 0.48); // Puerta Baño 1 abre hacia adentro (libre de enchape norte)
  // Ducto sanitario 1 (extremo oeste Baño 1 — cap limpio sin z-fighting)
  addWall(level1Group, 0.15, 0.58, 2.45, 3.13, WALL_H);

  // Puerta acceso privado suite Dorm 1 (vano 0.90 m exacto z=1.55..2.45 con jamba norte 1.45..1.55)
  addWall(level1Group, 3.95, 4.07, 1.45, 1.55); // Jamba norte puerta Dorm 1 (cierra 100% contra marco)
  addWall(level1Group, 3.95, 4.07, 2.45, 7.05); // Muro divisor Dorm 1 / Dorm 2 + Baño 2
  // Bisagra en (3.95, 1.55), cerrada hacia +Z (-PI/2), abierta 90° hacia Oeste (PI) pegada al pasillo/muro norte
  addDoor(level1Group, 3.95, 1.55, 0.90, -Math.PI / 2, -Math.PI / 2);

  // 2) Baño 2 + Ducto 2 (SW de Baño 2; muro Este en x=5.75..5.87 dejando 0.86 m libre exacto para puerta Dorm 2)
  addWall(level1Group, 4.07, 4.98, 2.45, 2.57); // Norte Baño 2 (tramo oeste)
  addWall(level1Group, 5.75, 5.87, 2.45, 4.10); // Este Baño 2 (alineado con fin clóset Dorm 2)
  addWall(level1Group, 4.07, 5.87, 3.98, 4.10); // Sur Baño 2
  addDoor(level1Group, 5.71, 2.57, 0.72, Math.PI, Math.PI * 0.48); // Puerta Baño 2 abre hacia adentro (libre de enchape este)
  // Ducto 2 (SW de Baño 2 — cap limpio sin z-fighting)
  addWall(level1Group, 4.07, 4.65, 3.52, 3.98, WALL_H);

  // 3) Tabique central Dorm 2 / Dorm 3 + puertas gemelas simétricas (0.86 m libres cada lado = 1.72 m CAD)
  addWall(level1Group, 6.73, 6.85, 4.10, 7.05);
  // Puerta Dorm 2: vano x=5.87..6.73 (0.86 m), bisagra en (6.695, 4.10), abierta 90° hacia +Z (-PI/2) libre del zócalo
  addDoor(level1Group, 6.695, 4.10, 0.84, -Math.PI / 2, 0);
  // Puerta Dorm 3: vano x=6.85..7.71 (0.86 m), bisagra en (6.885, 4.10), abierta 90° hacia +Z (-PI/2) libre del zócalo
  addDoor(level1Group, 6.885, 4.10, 0.84, -Math.PI / 2, 0);

  // 4) Baño Visita N1 (1.78 m interior CAD: x=7.83..9.61) + Ducto 3
  addWall(level1Group, 7.71, 7.83, 2.45, 4.10); // Oeste Baño Visita (deja 0.86 m libre exacto para Dorm 3)
  addWall(level1Group, 7.71, 8.05, 2.45, 2.57); // Norte Baño Visita (jamba)
  addWall(level1Group, 8.85, 9.67, 2.45, 2.57); // Norte Baño Visita (tramo este)
  addWall(level1Group, 7.71, 9.67, 3.98, 4.10); // Sur Baño Visita
  addWall(level1Group, 9.55, 9.67, 2.45, 7.05); // Divisor Baño Visita & Dorm 3 / Cocina
  addDoor(level1Group, 8.05, 2.57, 0.74, 0, -Math.PI * 0.48); // Puerta Baño Visita abre hacia adentro
  // Ducto 3 (NE de Baño Visita / Norte de Cocina — cap limpio sin z-fighting)
  addWall(level1Group, 9.35, 10.30, 2.45, 2.95, WALL_H);

  // 5) Escalera en U N1 -> N2 exacta según CAD acotado (hueco abierto x: 13.33..15.23 [1.90m], z: 1.45..3.25 [1.80m])
  // Tramo 1 (pasos 1..5 subiendo hacia +X en z: 1.45..2.33, 5 huellas de 0.25 m = 13.33..14.58)
  const riser = FLOOR_H / 15;
  for (let i = 0; i < 5; i++) {
    const yTop = (i + 1) * riser;
    const x0 = 13.33 + i * 0.25;
    addBox(level1Group, x0, x0 + 0.255, Math.max(0, yTop - 0.16), yTop, 1.45, 2.33, mats.oakWood);
  }
  // Giro / Descanso Este (pasos 6..9 en x: 14.58..15.23, 0.65 m exactos)
  addBox(level1Group, 14.58, 15.23, 5 * riser, 6 * riser, 1.45, 2.08, mats.oakWood);
  addBox(level1Group, 14.58, 15.23, 6 * riser, 7 * riser, 2.08, 2.35, mats.oakWood);
  addBox(level1Group, 14.58, 15.23, 7 * riser, 8 * riser, 2.35, 2.78, mats.oakWood);
  addBox(level1Group, 14.58, 15.23, 8 * riser, 9 * riser, 2.78, 3.25, mats.oakWood);
  // Tramo 2 (pasos 10..14 subiendo hacia -X en z: 2.37..3.25, 5 huellas de 0.25 m = 14.58..13.33; paso 15 desemboca directo en losa N2 x=13.33)
  for (let i = 0; i < 5; i++) {
    const stepNum = 10 + i;
    const yTop = stepNum * riser;
    const x1 = 14.58 - i * 0.25;
    addBox(level1Group, x1 - 0.255, x1, Math.max(0, yTop - 0.16), yTop, 2.37, 3.25, mats.oakWood);
  }

  // =========================================================================
  // MOBILIARIO NIVEL 1 (DETALLADO, HOLGADO Y 100% FIEL AL ACOTADO)
  // =========================================================================

  // Clóset Oficial Memoria MIAMI: melamina blanca 18mm, canto grueso, hojas moduladas y tiradores de aluminio 3D reales (1 por puerta)
  function addClosetMIAMI(parent, x0, x1, z0, z1, faceDir, doors, yTop = 2.24, singleEdge = "min") {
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

  // Dormitorio Principal (Dorm 1)
  // Clóset Norte (debajo de Baño 1, 0 cm pegado) + Clóset Este (0.60 m exacto pegado a x=3.95 y z=7.05) con tiradores aluminio 3D
  addClosetMIAMI(level1Group, 0.15, 2.50, 3.25, 3.81, "+Z", 4, 2.24);
  addClosetMIAMI(level1Group, 3.35, 3.95, 4.10, 7.05, "-X", 4, 2.24);
  addBox(level1Group, 0.25, 2.55, 0.015, 0.03, 4.30, 6.65, mats.rug);
  addDetailedBed(level1Group, 1.24, 5.48, 1.62, 1.98, -Math.PI / 2, "both"); // Cabecera al Oeste

  // Baño 1: Enchape cerámico blanco 30x60 + Sardinel + Ducha izquierda + Inodoro + Vanitorio
  addWallTilePanel(level1Group, 0.15, 0.166, 0.02, WALL_H - 0.04, 1.45, 2.45, mats.bathWallTile, 1.20, 1.20); // Oeste (hasta ducto)
  addWallTilePanel(level1Group, 0.15, 2.50, 0.02, WALL_H - 0.04, 1.45, 1.466, mats.bathWallTile, 1.20, 1.20); // Norte
  addWallTilePanel(level1Group, 0.58, 2.50, 0.02, WALL_H - 0.04, 3.114, 3.13, mats.bathWallTile, 1.20, 1.20); // Sur (desde ducto)
  addBox(level1Group, 0.98, 1.06, 0.016, 0.095, 1.45, 3.11, mats.greyTile); // Sardinel ducha B-1
  addDetailedShower(level1Group, 1.02, 1.47, 3.11, 0.62, 1.47, "north");
  addDetailedToilet(level1Group, 1.48, 2.80, Math.PI); // Tanque limpio frente a enchape sur
  addDetailedVanity(level1Group, 2.08, 2.86, 0.74, Math.PI);

  // Baño 2: Enchape cerámico blanco 30x60 + Sardinel + Ducha izquierda + Inodoro + Vanitorio
  addWallTilePanel(level1Group, 4.07, 4.086, 0.02, WALL_H - 0.04, 2.57, 3.52, mats.bathWallTile, 1.20, 1.20); // Oeste ducha (entre muro Norte y Ducto 2)
  addWallTilePanel(level1Group, 4.086, 4.98, 0.02, WALL_H - 0.04, 2.57, 2.586, mats.bathWallTile, 1.20, 1.20); // Norte cara interna exacta z=2.57!
  addWallTilePanel(level1Group, 4.65, 5.734, 0.02, WALL_H - 0.04, 3.964, 3.98, mats.bathWallTile, 1.20, 1.20); // Sur B-2 (cara interna exacta)
  addWallTilePanel(level1Group, 5.734, 5.75, 0.02, WALL_H - 0.04, 2.57, 3.98, mats.bathWallTile, 1.20, 1.20); // Este B-2 (cara interna exacta)
  addBox(level1Group, 4.68, 4.76, 0.016, 0.095, 2.59, 3.52, mats.greyTile); // Sardinel ducha B-2
  addDetailedShower(level1Group, 4.72, 2.59, 3.50, 4.09, 3.04, "west");
  addDetailedToilet(level1Group, 5.02, 3.66, Math.PI);
  addDetailedVanity(level1Group, 5.44, 3.72, 0.52, Math.PI);

  // Dormitorio 2: Clóset melamina blanca 18mm + tiradores aluminio 3D (x=4.09..5.85 -> 0.88 m paso libre) + Cama Plaza y Media
  addClosetMIAMI(level1Group, 4.09, 5.85, 4.12, 4.66, "+Z", 3, 2.24);
  addBox(level1Group, 4.55, 6.65, 0.015, 0.03, 5.30, 6.88, mats.rug);
  addDetailedBed(level1Group, 5.66, 6.18, 1.05, 1.90, Math.PI / 2, "right"); // Plaza y media, cabecera al Este

  // Dormitorio 3: Clóset melamina blanca 18mm + tiradores aluminio 3D (x=7.73..9.53 -> 0.88 m paso libre) + Cama Plaza y Media
  addClosetMIAMI(level1Group, 7.73, 9.53, 4.12, 4.66, "+Z", 3, 2.24);
  addBox(level1Group, 6.95, 9.05, 0.015, 0.03, 5.30, 6.88, mats.rug);
  addDetailedBed(level1Group, 7.92, 6.18, 1.05, 1.90, -Math.PI / 2, "left"); // Plaza y media, cabecera al Oeste

  // Baño Visita N1 (SOLO Inodoro + Bowl sobreponer + grifería alta cromada, SIN ducha)
  addDetailedVanity(level1Group, 8.48, 3.74, 0.72, Math.PI, true);      // Respaldado en muro Sur (z=3.98), 100% libre del giro de puerta
  addDetailedToilet(level1Group, 9.24, 3.40, -Math.PI / 2);       // Tanque en muro Este (x=9.55), mirando al Oeste

  // Cocina (U con barra desayuno + 3 banquetas hacia Sala-Comedor)
  // Refrigeradora Oficial Línea Negra MIAMI (French Door + Freezer inferior negro satinado, SIN mueble alto encima)
  function addRefriNegra3D(parent, cx, cz, rotY = 0, W = 0.74, H = 1.80, D = 0.64) {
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
  addRefriNegra3D(level1Group, 10.02, 3.45, Math.PI / 2, 0.74, 1.80, 0.64);
  // Mueble bajo oeste madera modulado + salpicadero enchape ladrillo 10.7x27cm + cuarzo + Encimera a Gas FDV Black 60 + muebles altos blancos HASTA EL TECHO con Campana FDV Class 60
  addLowerCabinetRow(level1Group, 9.69, 10.29, 4.02, 7.03, 0.015, 0.88, "+X", 5, 4);
  addBox(level1Group, 9.69, 10.31, 0.88, 0.92, 4.02, 7.03, mats.quartz);
  addWallTilePanel(level1Group, 9.67, 9.695, 0.92, 1.62, 4.02, 6.45, mats.subwayTile, 0.81, 0.856); // Salpicadero ladrillo blanco 10.7x27cm
  // Nicho para Microondas empotrado en Muebles Altos + Microondas Línea Negra 3D + mueble alto blanco hasta el techo encima
  function addNichoMicroondas3D(parent, x0, x1, z0, z1, y0, yTop, faceDir) {
    const nichoH = 0.40;
    const yMid = y0 + nichoH;
    const t = 0.020;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    addBox(parent, x0, x1, y0, y0 + t, z0, z1, mats.closetWhite);
    addBox(parent, x0, x1, yMid - t, yMid, z0, z1, mats.closetWhite);
    if (isXFace) {
      addBox(parent, x0, x1, y0 + t, yMid - t, z0, z0 + t, mats.closetWhite);
      addBox(parent, x0, x1, y0 + t, yMid - t, z1 - t, z1, mats.closetWhite);
      const bx0 = faceDir === "+X" ? x0 : x1 - t;
      addBox(parent, bx0, bx0 + t, y0 + t, yMid - t, z0 + t, z1 - t, mats.closetWhite);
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
    }
    addUpperCabinetRow(parent, x0, x1, z0, z1, yMid, yTop, faceDir, 2);
  }
  addUpperCabinetRow(level1Group, 9.69, 10.03, 4.02, 4.83, 1.56, WALL_H - 0.035, "+X", 2);
  addUpperCabinetRow(level1Group, 9.69, 10.03, 4.83, 5.43, 1.70, WALL_H - 0.035, "+X", 2);
  addUpperCabinetRow(level1Group, 9.69, 10.03, 5.43, 5.80, 1.56, WALL_H - 0.035, "+X", 1);
  addNichoMicroondas3D(level1Group, 9.69, 10.05, 5.80, 6.42, 1.56, WALL_H - 0.035, "+X");
  addBox(level1Group, 9.75, 9.95, 1.54, 1.56, 4.06, 4.81, mats.warmLed);
  addBox(level1Group, 9.75, 9.95, 1.54, 1.56, 5.45, 6.38, mats.warmLed);
  // Encimera a Gas FDV Black 60 (4 hornillas + parrillas hierro fundido + perillas) + Campana FDV Class 60 bajo mueble
  addEncimeraGasFDV60(level1Group, 9.99, 5.13, 0.92, Math.PI / 2);
  addCampanaFDVClass60(level1Group, 9.69, 5.13, 1.56, Math.PI / 2);
  // Tramo sur cocina + península barra Este con muebles madera modulados, lavadero inox 3D + grifería cuello de cisne cromada + 3 banquetas
  addLowerCabinetRow(level1Group, 10.29, 11.95, 6.45, 7.03, 0.015, 0.88, "-Z", 3);
  addBox(level1Group, 10.29, 11.97, 0.88, 0.92, 6.43, 7.03, mats.quartz);
  addLowerCabinetRow(level1Group, 11.35, 11.95, 4.88, 6.45, 0.015, 0.88, "-X", 3, -1, 0.20);
  // Tablero cuarzo península dividido alrededor de cubeta inox (hueco real x:11.46..11.82, z:5.46..5.90)
  addBox(level1Group, 11.33, 12.02, 0.88, 0.92, 4.86, 5.46, mats.quartz);
  addBox(level1Group, 11.33, 12.02, 0.88, 0.92, 5.90, 6.45, mats.quartz);
  addBox(level1Group, 11.33, 11.46, 0.88, 0.92, 5.46, 5.90, mats.quartz);
  addBox(level1Group, 11.82, 12.02, 0.88, 0.92, 5.46, 5.90, mats.quartz);
  addBox(level1Group, 11.92, 11.96, 0.85, 0.875, 4.90, 6.40, mats.warmLed);
  // Lavadero inox 3D + grifería cuello de cisne cromada en península
  addLavaderoInox3D(level1Group, 11.64, 5.68, 0.92, -Math.PI / 2, 0.48, 0.40, 0.17);
  // 3 Banquetas en lado Este de la barra
  addDetailedBarstool(level1Group, 12.22, 5.20, Math.PI / 2);
  addDetailedBarstool(level1Group, 12.22, 5.72, Math.PI / 2);
  addDetailedBarstool(level1Group, 12.22, 6.24, Math.PI / 2);

  // Comedor (holgado, sin apiñamiento) + Sala moderna
  const diningX = 11.78;
  const diningZ = 3.68;
  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.045, 28), mats.oakWood);
  tbl.position.set(px(diningX), 0.76, pz(diningZ));
  level1Group.add(tbl);
  const tblLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 0.74, 16), mats.walnutWood);
  tblLeg.position.set(px(diningX), 0.37, pz(diningZ));
  level1Group.add(tblLeg);
  addDetailedPlant(level1Group, diningX, diningZ, 0.32, 0.785);
  for (let c = 0; c < 4; c++) {
    const a = (Math.PI / 4) + (c * Math.PI) / 2;
    addDetailedDiningChair(level1Group, diningX + Math.cos(a) * 0.56, diningZ + Math.sin(a) * 0.56, Math.atan2(Math.cos(a), Math.sin(a)));
  }

  // Sala (amplia y ventilada)
  addBox(level1Group, 12.80, 15.05, 0.015, 0.03, 4.75, 6.85, mats.rug);
  addDetailedSofa(level1Group, 14.68, 5.82, 1.88, 0.82, Math.PI / 2);     // Sofá contra muro Este, mirando al Oeste
  addDetailedCoffeeTable(level1Group, 13.70, 5.82, 0.28, 0.46, 0.36);     // Mesa centro ovalada
  addDetailedArmchair(level1Group, 13.45, 4.62, -Math.PI * 0.85);         // Poltrona curva mirando SE hacia mesa centro y sofá

  // Zócalos Oficiales N1 Memoria MIAMI (100% pegados a muro, cero cruces de puertas)
  addZocalo(level1Group, 11.40, 15.23, 1.45, 1.462, 0.07, mats.zocaloSPC); // Norte Sala-Comedor
  addZocalo(level1Group, 15.218, 15.23, 1.45, 7.05, 0.07, mats.zocaloSPC); // Este Sala-Comedor
  addZocalo(level1Group, 2.62, 3.95, 1.45, 1.462, 0.07, mats.zocaloSPC);   // Norte Hall Suite Dorm 1
  addZocalo(level1Group, 4.07, 10.50, 1.45, 1.462, 0.07, mats.zocaloSPC);  // Norte Pasillo
  // Caras exteriores B-2 y B-V hacia pasillo (respetando 100% vanos de puertas)
  addZocalo(level1Group, 4.07, 4.98, 2.438, 2.45, 0.07, mats.zocaloSPC);   // Norte Baño 2 (tramo sólido oeste puerta)
  addZocalo(level1Group, 5.87, 5.882, 2.45, 4.10, 0.07, mats.zocaloSPC);   // Este Baño 2 (hall dormitorios)
  addZocalo(level1Group, 7.71, 8.05, 2.438, 2.45, 0.07, mats.zocaloSPC);   // Norte Baño Visita (jamba oeste)
  addZocalo(level1Group, 8.85, 9.67, 2.438, 2.45, 0.07, mats.zocaloSPC);   // Norte Baño Visita (tramo este)
  addZocalo(level1Group, 7.698, 7.71, 2.45, 4.10, 0.07, mats.zocaloSPC);   // Oeste Baño Visita (hall dormitorios)
  addZocalo(level1Group, 0.15, 0.162, 3.81, 7.05, 0.07, mats.zocaloSPC);   // Oeste Dorm 1 (desde fin clóset Norte)
  addZocalo(level1Group, 0.15, 3.35, 7.038, 7.05, 0.07, mats.zocaloSPC);   // Sur Dorm 1 (hasta clóset Este)
  addZocalo(level1Group, 4.07, 4.082, 4.68, 7.05, 0.07, mats.zocaloSPC);   // Oeste Dorm 2
  addZocalo(level1Group, 4.07, 6.73, 7.038, 7.05, 0.07, mats.zocaloSPC);   // Sur Dorm 2
  addZocalo(level1Group, 6.718, 6.73, 4.12, 7.05, 0.07, mats.zocaloSPC);   // Este Dorm 2
  addZocalo(level1Group, 6.85, 6.862, 4.12, 7.05, 0.07, mats.zocaloSPC);   // Oeste Dorm 3
  addZocalo(level1Group, 6.85, 9.55, 7.038, 7.05, 0.07, mats.zocaloSPC);   // Sur Dorm 3
  addZocalo(level1Group, 9.538, 9.55, 4.68, 7.05, 0.07, mats.zocaloSPC);   // Este Dorm 3
  addZocalo(level1Group, 7.83, 9.55, 3.968, 3.98, 0.10, mats.zocaloGris);  // Sur Baño Vis N1 (pintado sin ducha; B-1 y B-2 llevan enchape 30x60)

  const n1Labels = [
    ["BAÑO 1", "2.35 × 1.68 m", 1.45, 1.55, 2.30],
    ["DORM. PRINCIPAL", "3.20 × 3.37 m", 1.75, 1.75, 5.45],
    ["BAÑO 2", "1.68 × 1.65 m", 4.95, 1.55, 3.25],
    ["DORM. 2", "2.66 × 2.95 m", 5.40, 1.75, 5.80],
    ["DORM. 3", "2.70 × 2.95 m", 8.20, 1.75, 5.80],
    ["BAÑO VISITA", "1.78 × 1.53 m", 8.70, 1.55, 3.25],
    ["COCINA", "2.30 × 3.45 m", 10.85, 1.65, 5.40],
    ["SALA - COMEDOR", "3.14 × 5.46 m", 13.55, 1.75, 5.30],
  ];
  for (const [t, d, lx, ly, lz] of n1Labels) {
    const sp = makeRoomLabelSprite(THREE, t, d);
    sp.position.set(px(lx), ly, pz(lz));
    labelsGroupN1.add(sp);
  }

  // =========================================================================
  // NIVEL 2 (AZOTEA) — Z: 0.00..7.17 CON HUECO REAL DE ESCALERA Y BARANDA
  // =========================================================================

  // Losa estructural N2 dejando 100% ABIERTO el hueco de escalera x: 13.33..15.23, z: 1.45..3.25
  addBox(level2Group, 0.00, 13.33, -0.16, 0.00, 0.00, 7.17, mats.slabEdge);   // Cuerpo principal Oeste + Centro
  addBox(level2Group, 13.33, 15.38, -0.16, 0.00, 0.00, 1.45, mats.slabEdge);  // Norte sobre escalera
  addBox(level2Group, 15.23, 15.38, -0.16, 0.00, 1.45, 3.25, mats.slabEdge);  // Borde este junto a hueco
  addBox(level2Group, 13.33, 15.38, -0.16, 0.00, 3.25, 7.17, mats.slabEdge);  // Sala Estar + jardinera sur

  // Acabados de piso Nivel 2 (100% porcelanato gris 60x60 respetando 100% ABIERTO el hueco de escalera x:13.33..15.23, z:1.45..3.25)
  addFloorBox(level2Group, 8.45, 15.23, 0.00, 0.015, 0.15, 1.45, mats.greyTile, 2.40, 2.40);   // Lavandería N + hall norte escalera
  addFloorBox(level2Group, 8.45, 13.33, 0.00, 0.015, 1.45, 2.91, mats.greyTile, 2.40, 2.40);   // Lavandería + Baño Visita + hall desembarco Oeste
  addFloorBox(level2Group, 12.46, 13.33, 0.00, 0.015, 2.91, 3.03, mats.greyTile, 2.40, 2.40);  // Umbral desembarco escalera (sin solapar muro sur Lavandería)
  addFloorBox(level2Group, 4.30, 13.33, 0.00, 0.015, 3.03, 3.25, mats.greyTile, 2.40, 2.40);   // Franja Terraza + llegada escalera (SE DETIENE en x=13.33, CERO mayólica en el hueco)
  addFloorBox(level2Group, 4.30, 15.23, 0.00, 0.015, 3.25, 6.23, mats.greyTile, 2.40, 2.40);   // Terraza + Sala de Estar Sur (inicia exacto en z=3.25)

  // Área Verde ENCAJONADA EN MURO JARDINERA DE 30 CM (césped fotorrealista y=0.24 m + sardineles continuos H=0.30 m)
  addFloorBox(level2Group, 0.15, 8.33, 0.00, 0.24, 0.15, 2.91, mats.grass, 2.60, 2.60);        // Área Verde Norte-Oeste
  addFloorBox(level2Group, 0.15, 4.18, 0.00, 0.24, 2.91, 6.23, mats.grass, 2.60, 2.60);        // Área Verde Oeste
  addFloorBox(level2Group, 0.15, 15.23, 0.00, 0.24, 6.35, 7.05, mats.grass, 2.60, 2.60);       // Franja Jardinera Sur (frente parque)
  // Sardineles continuos H = 0.30 m encajonando jardineras (SIN solapar muros H=2.50 o alféizar H=0.60!)
  addWall(level2Group, 4.18, 4.30, 3.03, 6.23, 0.30);
  addWall(level2Group, 4.18, 8.33, 2.91, 3.03, 0.30);

  // Muros perimetrales N2 (H = 2.50 m 100% SÓLIDO en Norte, Oeste y Este; Alfeizar H=0.60 + Baranda cristal H=1.20 en Sur)
  addWall(level2Group, 0.00, 0.15, 0.00, 7.17, WALL_H);    // Muro Oeste H=2.50
  addWall(level2Group, 15.23, 15.38, 0.00, 7.17, WALL_H);  // Muro Este H=2.50
  addWall(level2Group, 0.00, 15.38, 0.00, 0.15, WALL_H);   // Muro Norte 100% SÓLIDO (NO hay puerta de ingreso exterior en N2)

  // Puerta interior de paso desde Escalera hacia Lavandería (offset 4 cm del muro norte para no rozar zócalo)
  addDoor(level2Group, 12.38, 0.19, 0.88, 0, 0);

  // Fachada Sur Azotea (CAD exacto): muro bajo jardinera + alféizar H=0.60 + baranda cristal templado con pasamanos inox H=1.20 m CONTINUA desde muro Oeste (x=0.15) hasta mampara Sala Estar (x=12.21)
  addWall(level2Group, 0.15, 15.23, 7.05, 7.17, 0.60); // Borde sur jardinera (entre muros laterales Oeste/Este, sin solape)
  addWall(level2Group, 0.15, 12.21, 6.23, 6.35, 0.60); // Alféizar H=0.60 continuo (Área Verde Oeste + Terraza)
  addBox(level2Group, 0.15, 12.21, 0.60, 1.18, 6.27, 6.31, mats.glass);  // Cristal templado continuo H=1.20 m
  addBox(level2Group, 0.15, 12.21, 1.18, 1.22, 6.26, 6.32, mats.chrome); // Pasamanos acero inoxidable continuo
  for (let pxRail = 0.17; pxRail <= 12.19; pxRail += 1.50) {
    addBox(level2Group, pxRail - 0.02, pxRail + 0.02, 0.60, 1.20, 6.255, 6.325, mats.chrome);
  }
  addBox(level2Group, 12.17, 12.21, 0.60, 1.20, 6.255, 6.325, mats.chrome);

  // Tabiques interiores N2: Lavandería + Baño Visita + Sala de Estar
  addWall(level2Group, 8.33, 8.45, 0.15, 2.91, WALL_H);  // Oeste Lavandería
  addWall(level2Group, 8.33, 12.46, 2.91, 3.03, WALL_H); // Sur Lavandería + Baño Visita
  addWall(level2Group, 10.41, 10.53, 1.05, 2.91, WALL_H);// Divisor Lavandería / Baño Visita
  addWall(level2Group, 10.41, 12.46, 1.05, 1.17, WALL_H);// Norte Baño Visita
  addWall(level2Group, 12.34, 12.46, 1.95, 3.03, WALL_H);// Este Baño Visita (tramo sur)
  addDoor(level2Group, 12.34, 1.17, 0.78, -Math.PI / 2, -Math.PI * 0.48); // Puerta Baño Visita N2
  // Ductos alineados 1:1 con N1 (cap limpio sin z-fighting!)
  addWall(level2Group, 4.07, 4.75, 3.50, 4.10, 1.35);   // Ducto 2 en borde Area Verde/Terraza
  addWall(level2Group, 9.35, 10.30, 2.45, 2.91, WALL_H); // Ducto 3 en Lavandería

  // Mampara corrediza piso-techo Sala de Estar <-> Terraza (x = 12.21, z: 3.03..6.23) y Sur Sala Estar (z = 6.23, x: 12.21..15.23)
  addWindowSegment(level2Group, 12.21, 12.33, 3.03, 6.23, 0.04, WALL_H, 3);
  addWindowSegment(level2Group, 12.21, 15.23, 6.23, 6.35, 0.04, WALL_H, 3);

  // Baranda cristal templado + pasamanos inox en Nivel 2 rodeando el hueco de escalera (x:13.33..15.23, z:1.45..3.25):
  // - Lado Norte (z=1.45, x=13.33..15.23) + Intersección en L en lado Oeste mitad Norte (x=13.33, z=1.45..2.35 sobre Tramo 1)
  // - Lado Oeste mitad Sur (x=13.33, z=2.35..3.25) 100% ABIERTO para desembarco directo del último peldaño al N2
  // - Lado Sur (z=3.25, x=13.33..15.23) separando el hueco de la Sala de Estar N2
  addBox(level2Group, 13.33, 15.23, 0.02, 1.00, 1.43, 1.47, mats.glass);  // Cristal Norte hueco
  addBox(level2Group, 13.31, 15.23, 0.99, 1.03, 1.42, 1.48, mats.chrome); // Pasamanos Norte
  addBox(level2Group, 13.31, 13.35, 0.02, 1.00, 1.45, 2.35, mats.glass);  // Cristal Oeste (protege caída sobre Tramo 1, intersecta en L con Norte)
  addBox(level2Group, 13.30, 13.36, 0.99, 1.03, 1.42, 2.36, mats.chrome); // Pasamanos Oeste (mitad Norte)
  addBox(level2Group, 13.30, 13.36, 0.02, 1.02, 1.42, 1.48, mats.chrome); // Parante esquina NW (intersección L)
  addBox(level2Group, 13.30, 13.36, 0.02, 1.02, 2.32, 2.38, mats.chrome); // Parante remate inicio acceso escalera
  addBox(level2Group, 13.33, 15.23, 0.02, 1.00, 3.23, 3.27, mats.glass);  // Cristal Sur hueco
  addBox(level2Group, 13.31, 15.23, 0.99, 1.03, 3.22, 3.28, mats.chrome); // Pasamanos Sur
  addBox(level2Group, 13.30, 13.36, 0.02, 1.02, 3.22, 3.28, mats.chrome); // Parante esquina SW (remate junto a desembarco abierto)

  // Techo semitransparente opcional (techa Lavandería, Baño Visita y Sala de Estar)
  addBox(roofGroup, 8.33, 15.38, WALL_H, WALL_H + 0.08, 0.00, 3.03, mats.roofGlass);
  addBox(roofGroup, 12.21, 15.38, WALL_H, WALL_H + 0.08, 3.03, 6.35, mats.roofGlass);

  // =========================================================================
  // MOBILIARIO NIVEL 2 (AZOTEA — FIEL AL PLANO 3D Y ACOTADO)
  // =========================================================================

  // Lavandería N2: Lavarropa Trébol Amazonas 2.0 Blanco 3D (poza honda + restregador acanalado + grifería cromada curva) + 1 Lavadora carga frontal
  addLavarropaAmazonas3D(level2Group, 8.73, 0.56, Math.PI / 2);

  const washG = placeGroup(level2Group, 8.78, 0.015, 1.48, 0);
  addPart(washG, new THREE.BoxGeometry(0.60, 0.85, 0.60), mats.closetWhite, 0, 0.425, 0);
  addPart(washG, new THREE.CylinderGeometry(0.20, 0.20, 0.04, 18), mats.steel, 0.30, 0.44, 0, 0, 0, Math.PI / 2);
  addPart(washG, new THREE.CylinderGeometry(0.15, 0.15, 0.05, 16), mats.blackGlass, 0.305, 0.44, 0, 0, 0, Math.PI / 2);
  addPart(washG, new THREE.BoxGeometry(0.02, 0.11, 0.56), mats.darkFrame, 0.30, 0.77, 0);
  addPart(washG, new THREE.CylinderGeometry(0.028, 0.028, 0.03, 10), mats.chrome, 0.315, 0.77, 0, 0, 0, Math.PI / 2);

  // Baño Visita N2 (completo): Inodoro NW + Vanitorio SE + Ducha cuadrada en esquina SW con doble mampara en L 90°
  // Enchape 30x60 en paredes de ducha Baño Visita Completo N2 + Sardinel
  addWallTilePanel(level2Group, 10.55, 10.566, 0.02, WALL_H - 0.04, 1.17, 2.91, mats.bathWallTile, 1.20, 1.20); // Oeste
  addWallTilePanel(level2Group, 10.55, 12.34, 0.02, WALL_H - 0.04, 2.894, 2.91, mats.bathWallTile, 1.20, 1.20); // Sur
  addBox(level2Group, 10.55, 11.36, 0.016, 0.095, 2.02, 2.09, mats.greyTile);
  addBox(level2Group, 11.30, 11.37, 0.016, 0.095, 2.02, 2.90, mats.greyTile);
  // Zócalos Oficiales N2 Azotea (Cerámico Gris h = 10 cm, 100% pegados a muro, respetando hueco escalera)
  addZocalo(level2Group, 15.218, 15.23, 0.15, 1.45, 0.10, mats.zocaloGris); // Este Hall N2 (norte escalera)
  addZocalo(level2Group, 15.218, 15.23, 3.25, 6.23, 0.10, mats.zocaloGris); // Este Sala Estar N2 (sur escalera)
  addZocalo(level2Group, 8.45, 15.23, 0.15, 0.162, 0.10, mats.zocaloGris);  // Norte Lavandería + Hall N2
  addZocalo(level2Group, 8.45, 12.21, 3.03, 3.042, 0.10, mats.zocaloGris);  // Norte Terraza (hasta mampara)
  addDetailedToilet(level2Group, 10.90, 1.54, Math.PI / 2);      // Tanque limpio frente a enchape Oeste
  addDetailedVanity(level2Group, 11.82, 2.64, 0.72, Math.PI);    // Respaldado frente a enchape Sur
  addCornerLShower(level2Group, 10.55, 11.34, 2.06, 2.89);       // Ducha cuadrada esquina SW 90° con doble mampara en L

  // Sala de Estar N2 (porcelanato gris + alfombra + sofá + mesa centro + poltrona)
  addBox(level2Group, 12.80, 15.05, 0.015, 0.03, 4.10, 6.00, mats.rug);
  addDetailedSofa(level2Group, 14.68, 5.10, 1.76, 0.80, Math.PI / 2);
  addDetailedCoffeeTable(level2Group, 13.68, 5.10, 0.26, 0.44, 0.36);
  addDetailedArmchair(level2Group, 13.05, 3.92, -Math.PI * 0.72);

  // Terraza N2: Zona Lounge Oeste (frente a frente alrededor de mesa de centro) + Parrilla Kamado + Comedor Exterior 4 personas
  addDetailedSofa(level2Group, 6.08, 5.28, 1.88, 0.82, 0, mats.fabricCream, mats.fabricWarm); // Sofá exterior mirando al Norte (-Z)
  addDetailedCoffeeTable(level2Group, 6.08, 4.44, 0.44, 0.26, 0.35);                         // Mesa de centro exterior entre ambos
  addDetailedArmchair(level2Group, 6.08, 3.62, Math.PI, mats.fabricCream);                   // Poltrona mirando al Sur (+Z), frente al sofá
  addDetailedPlant(level2Group, 4.82, 5.65, 0.92, 0.02);
  addDetailedKamadoBBQ(level2Group, 9.22, 3.45); // Kamado 3D junto a muro norte

  // Comedor Exterior Terraza (mesa cuadrada madera + 4 sillas)
  const extX = 9.95, extZ = 4.95;
  addBox(level2Group, extX - 0.52, extX + 0.52, 0.73, 0.78, extZ - 0.52, extZ + 0.52, mats.oakWood);
  for (const sx of [-0.44, 0.44]) {
    for (const sz of [-0.44, 0.44]) {
      addBox(level2Group, extX + sx - 0.03, extX + sx + 0.03, 0.015, 0.73, extZ + sz - 0.03, extZ + sz + 0.03, mats.walnutWood);
    }
  }
  addDetailedDiningChair(level2Group, extX, extZ - 0.62, Math.PI);
  addDetailedDiningChair(level2Group, extX, extZ + 0.62, 0);
  addDetailedDiningChair(level2Group, extX - 0.62, extZ, -Math.PI / 2);
  addDetailedDiningChair(level2Group, extX + 0.62, extZ, Math.PI / 2);

  // Arbustos y palmeras en Área Verde (yBase = 0.24 m sobre césped encajonado 30 cm)
  addGardenShrub(level2Group, 1.65, 1.25, 1.15, 0.24);
  addGardenShrub(level2Group, 4.75, 1.45, 1.05, 0.24);
  addGardenShrub(level2Group, 7.15, 1.20, 0.98, 0.24);
  addGardenShrub(level2Group, 2.05, 4.65, 1.12, 0.24);
  addGardenShrub(level2Group, 1.35, 6.68, 0.72, 0.24);
  addGardenShrub(level2Group, 7.80, 6.68, 0.72, 0.24);
  addGardenShrub(level2Group, 13.80, 6.68, 0.72, 0.24);

  const n2Labels = [
    ["ÁREA VERDE N2", "8.18 × 2.76 m", 4.10, 1.45, 1.50],
    ["TERRAZA", "7.91 × 3.20 m", 8.15, 1.45, 4.65],
    ["LAVANDERÍA", "1.96 × 2.76 m", 9.40, 1.55, 1.40],
    ["BAÑO VIS N2", "1.81 × 1.74 m", 11.45, 1.55, 2.05],
    ["SALA ESTAR N2", "3.02 × 2.88 m", 13.75, 1.75, 4.85],
  ];
  for (const [t, d, lx, ly, lz] of n2Labels) {
    const sp = makeRoomLabelSprite(THREE, t, d);
    sp.position.set(px(lx), ly, pz(lz));
    labelsGroupN2.add(sp);
  }

  // Guías verticales cian cuando se eleva N2 (exploded)
  const guideMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 });
  for (const [gx, gz] of [[0.08, 1.35], [15.30, 1.35], [0.08, 7.10], [15.30, 7.10]]) {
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
  let labelsEnabled = true;

  // Animación única 2D -> 3D al detectar la hoja por primera vez (levanta muros desde el piso)
  let riseActive = false;
  let riseElapsed = 0;
  const RISE_DURATION = 1.45; // segundos

  function easeOutCubic(t) {
    const c = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - c, 3);
  }

  function playRiseAnimation() {
    riseActive = true;
    riseElapsed = 0;
    level1Group.scale.y = 0.015;
    level2Group.scale.y = 0.015;
    if (n2VisibleTarget) {
      level2Group.visible = false;
      level2Group.position.y = FLOOR_H * 0.72;
    }
  }

  // Rótulos OCULTOS en Apilado (stacked), visibles solo en N1, N2 o Elevar N2
  function syncLabelsVisibility() {
    const show = labelsEnabled && mode !== "stacked" && !riseActive;
    labelsGroupN1.visible = show;
    labelsGroupN2.visible = show;
  }

  function setMode(nextMode) {
    mode = nextMode;
    riseActive = false;
    level1Group.scale.y = 1.0;
    level2Group.scale.y = 1.0;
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
    syncLabelsVisibility();
  }

  function updateAnimation(dt = 0.016) {
    if (riseActive) {
      riseElapsed += dt;
      const p1 = easeOutCubic(riseElapsed / 0.68);
      level1Group.scale.y = 0.015 + 0.985 * p1;

      if (n2VisibleTarget) {
        if (riseElapsed >= 0.48) {
          level2Group.visible = true;
          const p2 = easeOutCubic((riseElapsed - 0.48) / 0.85);
          level2Group.scale.y = 0.015 + 0.985 * p2;
          level2Group.position.y = FLOOR_H * 0.72 + (targetY - FLOOR_H * 0.72) * p2;
        }
      }

      if (riseElapsed >= RISE_DURATION) {
        riseActive = false;
        level1Group.scale.y = 1.0;
        level2Group.scale.y = 1.0;
        if (n2VisibleTarget) {
          level2Group.visible = true;
          level2Group.position.y = targetY;
        }
        syncLabelsVisibility();
      }
      return;
    }
    if (!n2VisibleTarget) return;
    const alpha = Math.min(1, dt * 8.0);
    level2Group.position.y += (targetY - level2Group.position.y) * alpha;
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
    level2Group,
    roofGroup,
    labelsGroupN1,
    labelsGroupN2,
    guideLinesGroup,
    setMode,
    getMode: () => mode,
    playRiseAnimation,
    updateAnimation,
    setLabelsVisible,
    setRoofVisible,
    dims: {
      width: 15.38,
      mainWidth: 15.08,
      lengthN1: 5.87,
      lengthN2: 7.17,
      floorHeight: FLOOR_H,
      centerX: CX,
      centerZ: CZ,
    },
  };
}
