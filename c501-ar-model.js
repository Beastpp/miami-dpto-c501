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

  // Césped Natural Área Verde (tono oliva-esmeralda aterciopelado estilo C-501)
  const grassSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#3f5d24";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) {
      const gx = (i * 73) % w;
      const gy = (i * 137) % h;
      const v = (i % 6);
      ctx.fillStyle = v === 0 ? "#4c6d2c" : v === 1 ? "#314c1b" : v === 2 ? "#597c36" : v === 3 ? "#395520" : v === 4 ? "#2b4217" : "#62863d";
      ctx.fillRect(gx, gy, 2, 4);
    }
  }, 4, 4);

  // Alfombra tejida greige estilo C-501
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

  // Muro con tapa oscura gris arriba estilo maqueta arquitectónica 3D
  // Zócalo oficial Memoria MIAMI (h=7cm SPC en Sala/Comedor/Pasillos/Dormitorios; h=10cm Cerámico Gris/Marfil en Baños/Cocina/Terrazas)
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
  // Cristal templado vidrio-a-vidrio SIN parantes verticales negros intermedios + travesaño horizontal continuo bronce oscuro (y ≈ 0.94..1.03 m) en ventanales piso-techo.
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
      // Rieles superior/inferior y jambas extremas (Sistema Nova)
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

  // Puerta batiente con pivote en bisagra y ángulo de apertura CAD exacto
  // dirAng: ángulo de puerta CERRADA en plano XZ (0 = +X, PI/2 = +Z, PI = -X, -PI/2 = -Z)
  // swingRad: rotación alrededor de Y desde posición cerrada (+ antihorario, - horario)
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

  // =========================================================================
  // NIVEL 1 — ESTRUCTURA Y AMBIENTES SEGÚN C-501 PLANO 2D ACOTADO CAD
  // =========================================================================

  // Losa base N1 (cuerpo principal 5.17 x 13.43 + saliente Alacena NE)
  addBox(level1Group, 0.00, 5.17, -0.14, 0.00, 0.00, 13.43, mats.slabEdge);
  addBox(level1Group, 5.17, 6.01, -0.14, 0.00, 0.70, 2.35, mats.slabEdge);

  // Acabados de piso Nivel 1 (y = 0.00..0.015)
  addFloorBox(level1Group, 0.15, 3.37, 0.00, 0.015, 0.17, 2.35, mats.ivoryTile, 2.40, 2.40);   // Cocina
  addFloorBox(level1Group, 3.52, 5.86, 0.00, 0.015, 0.85, 2.23, mats.ivoryTile, 2.40, 2.40);   // Alacena
  addFloorBox(level1Group, 0.15, 5.05, 0.00, 0.012, 2.35, 7.46, mats.woodFloor, 2.40, 2.16);   // Sala-Comedor + Pasillo + Estudio
  addFloorBox(level1Group, 2.17, 4.46, 0.00, 0.016, 7.46, 8.79, mats.greyTile, 2.40, 2.40);    // Baño 2
  addFloorBox(level1Group, 2.17, 5.05, 0.00, 0.016, 8.91, 10.21, mats.greyTile, 2.40, 2.40);   // Baño 1
  addFloorBox(level1Group, 0.15, 2.17, 0.00, 0.012, 7.46, 13.28, mats.woodFloor, 2.40, 2.16);  // Hall + Dorm 1 W
  addFloorBox(level1Group, 2.17, 5.05, 0.00, 0.012, 10.21, 13.28, mats.woodFloor, 2.40, 2.16); // Dorm 1 E

  // Muros perimetrales Nivel 1
  // Oeste (x: 0.00..0.15) con vano de INGRESO z: 3.10..4.05
  addWall(level1Group, 0.00, 0.15, 0.00, 3.10);
  addWall(level1Group, 0.00, 0.15, 4.05, 13.43);
  // Puerta de ingreso principal: bisagra oeste-norte (0.15, 3.10), cerrada hacia +Z (-PI/2), abre hacia SE (+55 deg = +0.96 rad)
  addDoor(level1Group, 0.15, 3.10, 0.94, -Math.PI / 2, 0.98, 2.08, true); // Puerta Principal Cedro + palanca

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
  addWall(level1Group, 4.58, 5.05, 7.46, 8.79, WALL_H); // Ducto sanitario (cap limpio sin solape)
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

  // =========================================================================
  // CONSTRUCTORES DE MOBILIARIO 3D DETALLADO (ESTILO PLANO COMERCIAL C-501)
  // =========================================================================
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

  // Cojín mullido redondeado (esfera achatada o cilindro biselado)
  function addPlushCushion(parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.set(rx, ry, rz);
    const core = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, h * 0.92, d * 0.88), mat);
    g.add(core);
    const sph = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), mat);
    sph.scale.set(w, h, d);
    g.add(sph);
    parent.add(g);
    return g;
  }

  // Sofá moderno 3 cuerpos con patas, brazos, cojines de asiento, respaldos y cojines decorativos
  // Orientación local: mira hacia -Z (respaldo en +Z)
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
    // Base tapizada
    addPart(g, new THREE.BoxGeometry(width, 0.13, depth), seatMat, 0, legH + 0.065, 0);
    // Brazos laterales redondeados
    for (const side of [-1, 1]) {
      const ax = side * (width * 0.5 - armW * 0.5);
      addPart(g, new THREE.BoxGeometry(armW, 0.36, depth), seatMat, ax, legH + 0.28, 0);
      addPart(g, new THREE.CylinderGeometry(armW * 0.5, armW * 0.5, depth, 10), seatMat, ax, legH + 0.46, 0, Math.PI / 2, 0, 0);
    }
    // Respaldo estructural
    addPart(g, new THREE.BoxGeometry(innerW + 0.04, 0.46, 0.16), seatMat, 0, legH + 0.36, depth * 0.5 - 0.09);
    // 2 cojines de asiento mullidos
    const nSeats = width > 1.55 ? 2 : 1;
    const sw = (innerW - 0.04) / nSeats;
    for (let i = 0; i < nSeats; i++) {
      const sx = -innerW * 0.5 + sw * (i + 0.5) + 0.02;
      addPlushCushion(g, sw - 0.02, 0.16, depth - 0.20, mats.fabricCream, sx, legH + 0.21, -0.06);
      addPlushCushion(g, sw - 0.05, 0.36, 0.17, seatMat, sx, legH + 0.44, depth * 0.5 - 0.22, -0.18, 0, 0);
    }
    // Cojines decorativos en los extremos
    if (width >= 1.45) {
      addPlushCushion(g, 0.32, 0.28, 0.11, accentMat, -innerW * 0.36, legH + 0.40, depth * 0.5 - 0.33, -0.22, 0.38, 0.08);
      addPlushCushion(g, 0.32, 0.28, 0.11, accentMat,  innerW * 0.36, legH + 0.40, depth * 0.5 - 0.33, -0.22, -0.38, -0.08);
    }
    return g;
  }

  // Poltrona curva giratoria / lounge interior
  function addDetailedArmchair(parent, cx, cz, rotY, fabricMat = mats.fabricCream) {
    const g = placeGroup(parent, cx, 0.025, cz, rotY);
    addPart(g, new THREE.CylinderGeometry(0.24, 0.28, 0.05, 16), mats.darkWood, 0, 0.025, 0);
    addPart(g, new THREE.CylinderGeometry(0.05, 0.06, 0.14, 10), mats.darkWood, 0, 0.11, 0);
    addPlushCushion(g, 0.62, 0.18, 0.60, fabricMat, 0, 0.27, -0.02);
    // Respaldo envolvente curvo (3 segmentos)
    addPlushCushion(g, 0.56, 0.38, 0.14, fabricMat, 0, 0.50, 0.23, -0.14, 0, 0);
    addPlushCushion(g, 0.14, 0.28, 0.44, fabricMat, -0.28, 0.44, 0.02);
    addPlushCushion(g, 0.14, 0.28, 0.44, fabricMat,  0.28, 0.44, 0.02);
    return g;
  }

  // Silla de comedor moderna (4 patas cónicas madera + asiento tapizado + respaldo curvo)
  function addDetailedDiningChair(parent, cx, cz, rotY) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const legGeo = new THREE.CylinderGeometry(0.016, 0.012, 0.44, 8);
    addPart(g, legGeo, mats.oakWood, -0.16, 0.22, -0.16,  0.07, 0,  0.07);
    addPart(g, legGeo, mats.oakWood,  0.16, 0.22, -0.16,  0.07, 0, -0.07);
    addPart(g, legGeo, mats.oakWood, -0.16, 0.22,  0.16, -0.07, 0,  0.07);
    addPart(g, legGeo, mats.oakWood,  0.16, 0.22,  0.16, -0.07, 0, -0.07);
    addPlushCushion(g, 0.42, 0.07, 0.40, mats.fabricLight, 0, 0.45, 0);
    // Parantes traseros y respaldo curvo
    const postGeo = new THREE.CylinderGeometry(0.014, 0.015, 0.34, 8);
    addPart(g, postGeo, mats.oakWood, -0.16, 0.62, 0.18, -0.12, 0, 0);
    addPart(g, postGeo, mats.oakWood,  0.16, 0.62, 0.18, -0.12, 0, 0);
    addPlushCushion(g, 0.42, 0.22, 0.07, mats.fabricWarm, 0, 0.72, 0.19, -0.12, 0, 0);
    return g;
  }

  // Banqueta de barra cocina (4 patas altas + apoyapiés + asiento + respaldo bajo)
  function addDetailedBarstool(parent, cx, cz, rotY) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const legGeo = new THREE.CylinderGeometry(0.015, 0.012, 0.62, 8);
    for (const lx of [-0.14, 0.14]) {
      for (const lz of [-0.14, 0.14]) {
        addPart(g, legGeo, mats.oakWood, lx, 0.31, lz);
      }
    }
    // Travesaños apoyapiés
    addPart(g, new THREE.BoxGeometry(0.28, 0.02, 0.02), mats.darkFrame, 0, 0.22, -0.14);
    addPart(g, new THREE.BoxGeometry(0.28, 0.02, 0.02), mats.darkFrame, 0, 0.22,  0.14);
    addPart(g, new THREE.BoxGeometry(0.02, 0.02, 0.28), mats.darkFrame, -0.14, 0.22, 0);
    addPart(g, new THREE.BoxGeometry(0.02, 0.02, 0.28), mats.darkFrame,  0.14, 0.22, 0);
    addPlushCushion(g, 0.35, 0.065, 0.34, mats.fabricLight, 0, 0.64, 0);
    addPlushCushion(g, 0.35, 0.16, 0.06, mats.fabricWarm, 0, 0.76, 0.15, -0.14, 0, 0);
    return g;
  }

  // Mesa de centro ovalada/orgánica madera nogal + bandeja/libro decorativo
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
    // Libro + tacita decorativa sobre la mesa
    addPart(g, new THREE.BoxGeometry(0.22, 0.024, 0.16), mats.closetWhite, -0.07, h + 0.032, 0.02, 0, 0.22, 0);
    addPart(g, new THREE.CylinderGeometry(0.045, 0.035, 0.07, 10), mats.terracotta, 0.14, h + 0.055, -0.04);
    return g;
  }

  // Mesita auxiliar redonda con lámpara de mesa
  function addSideTableWithLamp(parent, cx, cz, h = 0.52) {
    const g = placeGroup(parent, cx, 0.025, cz, 0);
    addPart(g, new THREE.CylinderGeometry(0.20, 0.20, 0.03, 18), mats.walnutWood, 0, h, 0);
    addPart(g, new THREE.CylinderGeometry(0.025, 0.05, h, 10), mats.darkWood, 0, h * 0.5, 0);
    addPart(g, new THREE.CylinderGeometry(0.14, 0.16, 0.02, 14), mats.darkWood, 0, 0.01, 0);
    // Lámpara
    addPart(g, new THREE.CylinderGeometry(0.045, 0.06, 0.16, 12), mats.terracotta, 0, h + 0.09, 0);
    addPart(g, new THREE.CylinderGeometry(0.08, 0.13, 0.16, 14), mats.bedSheet, 0, h + 0.23, 0);
    return g;
  }

  // Mueble TV flotante + LED cálido + pantalla plana negra
  function addDetailedTVConsole(parent, cx, cz, width, rotY = 0) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    addPart(g, new THREE.BoxGeometry(width, 0.30, 0.34), mats.walnutWood, 0, 0.28, 0);
    // Divisiones de cajones frontales
    for (let i = -1; i <= 1; i++) {
      addPart(g, new THREE.BoxGeometry(width * 0.31, 0.24, 0.015), mats.oakWood, i * width * 0.325, 0.28, 0.175);
    }
    // Tira LED cálida inferior
    addPart(g, new THREE.BoxGeometry(width * 0.94, 0.018, 0.04), mats.warmLed, 0, 0.125, 0.10);
    // TV pantalla plana con base
    addPart(g, new THREE.BoxGeometry(0.26, 0.02, 0.14), mats.darkFrame, 0, 0.44, -0.02);
    addPart(g, new THREE.BoxGeometry(0.04, 0.14, 0.04), mats.darkFrame, 0, 0.51, -0.04);
    addPart(g, new THREE.BoxGeometry(Math.min(1.18, width * 0.82), 0.64, 0.035), mats.blackGlass, 0, 0.86, -0.05);
    return g;
  }

  // Cama Queen 3D acolchada realista (cabecera acanalada + edredón + manta carbón + 4 almohadas + 2 veladores con lámpara)
  // Orientación: cabecera en +Z (hacia muro Sur), pies en -Z
  function addDetailedBed(parent, cx, cz, width = 1.68, length = 2.04) {
    const g = placeGroup(parent, cx, 0.025, cz, 0);
    // Base tapizada con patas cortas
    addPart(g, new THREE.BoxGeometry(width + 0.06, 0.24, length + 0.06), mats.fabricCharcoal, 0, 0.16, 0);
    // Cabecera acanalada (7 paneles verticales mullidos contra +Z)
    const headZ = length * 0.5 + 0.05;
    addPart(g, new THREE.BoxGeometry(width + 0.12, 1.06, 0.08), mats.fabricCharcoal, 0, 0.55, headZ);
    const panels = 7;
    const pw = (width + 0.06) / panels;
    for (let i = 0; i < panels; i++) {
      const px0 = -(width + 0.06) * 0.5 + pw * (i + 0.5);
      addPart(g, new THREE.CylinderGeometry(pw * 0.46, pw * 0.46, 1.02, 10), mats.fabricWarm, px0, 0.56, headZ - 0.035);
    }
    // Colchón blanco con bordes suaves
    addPlushCushion(g, width, 0.22, length - 0.04, mats.bedSheet, 0, 0.36, -0.02);
    // Edredón mullido gris-taupe cubriendo 75% de la cama
    addPlushCushion(g, width + 0.06, 0.14, length * 0.72, mats.duvetGrey, 0, 0.45, -length * 0.15);
    // Manta/pie de cama drapeada en tono carbón oscuro (estilo C-501)
    addPlushCushion(g, width + 0.09, 0.11, length * 0.28, mats.fabricCharcoal, 0, 0.49, -length * 0.32);
    // 2 almohadas grandes blancas atrás + 2 almohadas taupe delante
    addPlushCushion(g, 0.66, 0.16, 0.38, mats.bedSheet, -0.40, 0.53, length * 0.34, 0.24, 0, 0);
    addPlushCushion(g, 0.66, 0.16, 0.38, mats.bedSheet,  0.40, 0.53, length * 0.34, 0.24, 0, 0);
    addPlushCushion(g, 0.52, 0.15, 0.28, mats.fabricWarm, -0.36, 0.52, length * 0.19, 0.34, 0.08, 0);
    addPlushCushion(g, 0.52, 0.15, 0.28, mats.fabricWarm,  0.36, 0.52, length * 0.19, 0.34, -0.08, 0);
    // 2 Mesas de noche (veladores) con cajón + lámpara
    for (const side of [-1, 1]) {
      const nx = side * (width * 0.5 + 0.34);
      const nz = length * 0.5 - 0.22;
      addPart(g, new THREE.BoxGeometry(0.46, 0.44, 0.40), mats.darkWood, nx, 0.24, nz);
      addPart(g, new THREE.BoxGeometry(0.40, 0.16, 0.02), mats.walnutWood, nx, 0.34, nz - 0.205);
      addPart(g, new THREE.BoxGeometry(0.10, 0.018, 0.025), mats.chrome, nx, 0.34, nz - 0.22);
      // Lámpara de velador
      addPart(g, new THREE.CylinderGeometry(0.05, 0.07, 0.16, 12), mats.darkFrame, nx, 0.54, nz);
      addPart(g, new THREE.CylinderGeometry(0.09, 0.13, 0.16, 14), mats.bedSheet, nx, 0.67, nz);
    }
    return g;
  }

  // Inodoro 3D realista (tanque pegado a muro en -Z local, taza ovalada hacia +Z local)
  function addDetailedToilet(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    // Tanque trasero
    addPart(g, new THREE.BoxGeometry(0.38, 0.40, 0.17), mats.porcelain, 0, 0.58, -0.22);
    addPart(g, new THREE.BoxGeometry(0.40, 0.035, 0.19), mats.porcelain, 0, 0.79, -0.22);
    addPart(g, new THREE.CylinderGeometry(0.026, 0.026, 0.016, 10), mats.chrome, 0, 0.815, -0.22);
    // Pedestal y taza ovalada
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
    addPart(g, new THREE.BoxGeometry(width * 0.86, 0.78, 0.025), mats.warmLed, 0, 1.48, -0.215);
    addPart(g, new THREE.BoxGeometry(width * 0.82, 0.74, 0.03), mats.mirrorGlass, 0, 1.48, -0.205);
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

  // Ducha completa: doble mampara cristal templado con perfil cromado + regadera cromada en muro sólido + desagüe
  function addDetailedShower(parent, xGlass, z0, z1, showerWallX, showerWallZ, wallSide = "east") {
    // Hoja fija + hoja batiente (doble mampara)
    const midZ = (z0 + z1) * 0.5;
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, z0 + 0.01, midZ - 0.01, mats.glass);
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, midZ + 0.01, z1 - 0.01, mats.glass);
    // Perfiles cromados superior, vertical y tirador
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 2.00, 2.04, z0, z1, mats.chrome);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 0.02, 2.02, midZ - 0.015, midZ + 0.015, mats.chrome);
    addBox(parent, xGlass - 0.04, xGlass + 0.04, 0.96, 1.18, midZ + 0.12, midZ + 0.15, mats.chrome);
    // Regadera cromada montada 100% en muro sólido (nunca desde vidrio/ventana) + rejilla piso
    const sg = placeGroup(parent, showerWallX, 0.02, showerWallZ, 0);
    if (wallSide === "south") {
      // Muro sólido sur (z = z1): brazo sale hacia el Norte (-Z)
      addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0, 2.02, -0.15, Math.PI / 2, 0, 0);
      addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0, 1.98, -0.29);
      addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0, 0.01, -0.35);
    } else {
      // Muro sólido este (x = showerWallX): brazo sale hacia el Oeste (-X)
      addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, -0.15, 2.02, 0, 0, 0, Math.PI / 2);
      addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, -0.29, 1.98, 0);
      addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, -0.26, 0.01, 0);
    }
  }

  // Planta tropical / palmera en maceta cerámica (múltiples hojas arqueadas 3D, cero bloques/bolas)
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
      // Tallo + hoja arqueada en 2 tramos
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

  // Sillón lounge exterior moderno (estructura madera/metal + cojín beige + respaldo inclinado)
  function addDetailedOutdoorLounge(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.02, cz, rotY);
    const legGeo = new THREE.CylinderGeometry(0.018, 0.015, 0.34, 8);
    for (const lx of [-0.30, 0.30]) {
      for (const lz of [-0.30, 0.30]) {
        addPart(g, legGeo, mats.walnutWood, lx, 0.17, lz);
      }
      // Apoyabrazos de madera laterales
      addPart(g, new THREE.BoxGeometry(0.045, 0.04, 0.66), mats.walnutWood, lx, 0.52, 0);
      addPart(g, new THREE.BoxGeometry(0.035, 0.20, 0.035), mats.walnutWood, lx, 0.42, -0.29);
      addPart(g, new THREE.BoxGeometry(0.035, 0.20, 0.035), mats.walnutWood, lx, 0.42,  0.29);
    }
    addPart(g, new THREE.BoxGeometry(0.64, 0.05, 0.64), mats.walnutWood, 0, 0.30, 0);
    addPlushCushion(g, 0.58, 0.12, 0.58, mats.fabricCream, 0, 0.38, -0.02);
    addPlushCushion(g, 0.56, 0.34, 0.12, mats.fabricLight, 0, 0.58, 0.22, -0.24, 0, 0);
    return g;
  }

  // Parrilla Kamado Cerámica 3D con carro metálico, tapa abovedada, termómetro y mesas laterales
  function addDetailedKamadoBBQ(parent, cx, cz) {
    const g = placeGroup(parent, cx, 0.015, cz, 0);
    // Carro metálico con patas
    const legGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.54, 8);
    for (const lx of [-0.22, 0.22]) {
      for (const lz of [-0.22, 0.22]) {
        addPart(g, legGeo, mats.darkFrame, lx, 0.27, lz);
      }
    }
    addPart(g, new THREE.BoxGeometry(0.46, 0.02, 0.46), mats.darkFrame, 0, 0.18, 0);
    // Cuerpo huevo Kamado + domo superior
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), mats.blackGlass);
    body.scale.set(1, 1.15, 1);
    body.position.set(0, 0.72, 0);
    g.add(body);
    // Banda metálica central + chimenea + manija madera
    addPart(g, new THREE.CylinderGeometry(0.285, 0.285, 0.04, 16), mats.chrome, 0, 0.72, 0);
    addPart(g, new THREE.CylinderGeometry(0.055, 0.065, 0.08, 12), mats.darkFrame, 0, 1.05, 0);
    addPart(g, new THREE.BoxGeometry(0.20, 0.035, 0.04), mats.oakWood, 0, 0.74, 0.31);
    // 2 Mesas laterales abatibles de madera
    addPart(g, new THREE.BoxGeometry(0.24, 0.03, 0.32), mats.oakWood, -0.39, 0.72, 0);
    addPart(g, new THREE.BoxGeometry(0.24, 0.03, 0.32), mats.oakWood,  0.39, 0.72, 0);
    return g;
  }

  // Muebles Altos Cocina Memoria MIAMI: melamina blanca 18mm HASTA EL TECHO con puertas moduladas y bruñas finas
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
    } else if (faceDir === "+X") {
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
        addBox(parent, x1 - doorT, x1, doorY0 + 0.004, doorY1 - 0.004, za, zb, mats.woodMelamine);
      }
    } else if (faceDir === "+Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0, z1 - 0.06, mats.darkWood);
      addBox(parent, x0, x1, doorY0, yTop, z0, z1 - doorT - 0.006, mats.woodMelamine);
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

  // Mobiliario Nivel 1 (100% detallado igual a plano comercial C-501 y Memoria MIAMI)
  // COCINA: muebles bajos madera modulados + cuarzo blanco con encastre real + enchape ladrillo blanco + LED 3000K + muebles altos blancos HASTA EL TECHO (NO sobre refrigerador)
  addLowerCabinetRow(level1Group, 0.16, 0.78, 0.78, 2.18, 0.015, 0.88, "+X", 3, -1, 0.20);
  // Tablero cuarzo Oeste dividido alrededor de cubeta inox (hueco real x:0.32..0.68, z:0.97..1.41)
  addBox(level1Group, 0.16, 0.80, 0.88, 0.92, 0.18, 0.97, mats.quartz);
  addBox(level1Group, 0.16, 0.80, 0.88, 0.92, 1.41, 2.18, mats.quartz);
  addBox(level1Group, 0.16, 0.32, 0.88, 0.92, 0.97, 1.41, mats.quartz);
  addBox(level1Group, 0.68, 0.80, 0.88, 0.92, 0.97, 1.41, mats.quartz);
  addLowerCabinetRow(level1Group, 0.78, 2.38, 0.18, 0.78, 0.015, 0.88, "+Z", 4, 3);
  addBox(level1Group, 0.16, 0.78, 0.015, 0.88, 0.18, 0.78, mats.woodMelamine); // Esquina interior
  addBox(level1Group, 0.78, 2.40, 0.88, 0.92, 0.18, 0.80, mats.quartz);
  addWallTilePanel(level1Group, 0.16, 2.38, 0.92, 1.62, 0.17, 0.195, mats.subwayTile, 0.81, 0.856); // Salpicadero ladrillo blanco 10.7x27cm Norte
  addWallTilePanel(level1Group, 0.155, 0.18, 0.92, 1.62, 0.18, 2.18, mats.subwayTile, 0.81, 0.856); // Salpicadero ladrillo blanco 10.7x27cm Oeste
  // Nicho para Microondas empotrado en Muebles Altos + Microondas Línea Negra 3D + mueble alto blanco hasta el techo encima
  function addNichoMicroondas3D(parent, x0, x1, z0, z1, y0, yTop, faceDir) {
    const nichoH = 0.40;
    const yMid = y0 + nichoH;
    const t = 0.020;
    addBox(parent, x0, x1, y0, y0 + t, z0, z1, mats.closetWhite);
    addBox(parent, x0, x1, yMid - t, yMid, z0, z1, mats.closetWhite);
    addBox(parent, x0, x1, y0 + t, yMid - t, z0, z0 + t, mats.closetWhite);
    addBox(parent, x0, x1, y0 + t, yMid - t, z1 - t, z1, mats.closetWhite);
    addBox(parent, x0, x0 + t, y0 + t, yMid - t, z0 + t, z1 - t, mats.closetWhite);
    const mwW = (z1 - z0) - 0.085;
    const mwD = (x1 - x0) - 0.035;
    const mwH = 0.295;
    const cz = (z0 + z1) * 0.5;
    const cx = x1 - mwD * 0.5 - 0.008;
    const mg = placeGroup(parent, cx, y0 + t, cz, Math.PI / 2);
    addPart(mg, new THREE.BoxGeometry(mwW, mwH, mwD), mats.blackFridge, 0, mwH * 0.5, 0);
    addPart(mg, new THREE.BoxGeometry(mwW * 0.68, mwH * 0.78, 0.014), mats.blackGlass, -mwW * 0.12, mwH * 0.5, mwD * 0.5 + 0.004);
    addPart(mg, new THREE.BoxGeometry(0.012, mwH * 0.66, 0.022), mats.chrome, mwW * 0.23, mwH * 0.5, mwD * 0.5 + 0.012);
    addPart(mg, new THREE.BoxGeometry(mwW * 0.20, 0.042, 0.012), mats.blackGlass, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.004);
    addPart(mg, new THREE.BoxGeometry(0.055, 0.016, 0.014), mats.warmLed, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.006);
    addPart(mg, new THREE.CylinderGeometry(0.016, 0.016, 0.018, 12), mats.chrome, mwW * 0.36, mwH * 0.34, mwD * 0.5 + 0.008, Math.PI / 2, 0, 0);
    addUpperCabinetRow(parent, x0, x1, z0, z1, yMid, yTop, faceDir, 2);
  }
  // Muebles altos blancos HASTA EL TECHO en L (Norte 0.16..2.38 + Oeste sobre lavadero 0.52..1.56 + Nicho Microondas 1.56..2.18)
  addUpperCabinetRow(level1Group, 0.16, 1.30, 0.18, 0.52, 1.56, WALL_H - 0.035, "+Z", 3);
  addUpperCabinetRow(level1Group, 1.30, 1.90, 0.18, 0.52, 1.70, WALL_H - 0.035, "+Z", 2); // Mueble alto continuo sobre Campana FDV Class 60
  addUpperCabinetRow(level1Group, 1.90, 2.38, 0.18, 0.52, 1.56, WALL_H - 0.035, "+Z", 1);
  addUpperCabinetRow(level1Group, 0.16, 0.50, 0.52, 1.56, 1.56, WALL_H - 0.035, "+X", 3); // Ala Oeste en L sobre lavadero
  addNichoMicroondas3D(level1Group, 0.16, 0.52, 1.56, 2.18, 1.56, WALL_H - 0.035, "+X");   // Nicho + Microondas Línea Negra al extremo sur del ala Oeste
  addBox(level1Group, 0.22, 1.28, 1.54, 1.56, 0.24, 0.34, mats.warmLed);
  addBox(level1Group, 1.92, 2.34, 1.54, 1.56, 0.24, 0.34, mats.warmLed);
  addBox(level1Group, 0.22, 0.32, 1.54, 1.56, 0.54, 2.16, mats.warmLed);
  // Campana extractora oficial FDV Class 60 (bajo mueble, inox) + Encimera a Gas FDV Black 60 (4 hornillas + parrillas hierro fundido + perillas)
  addCampanaFDVClass60(level1Group, 1.60, 0.18, 1.56, 0);
  addEncimeraGasFDV60(level1Group, 1.60, 0.48, 0.92, 0);
  // Lavadero inox 3D (FDV Small Square / Tramontina Lavinia) + grifería monocomando cuello de cisne cromada
  addLavaderoInox3D(level1Group, 0.50, 1.19, 0.92, Math.PI / 2, 0.48, 0.40, 0.17);
  // Refrigeradora Oficial Línea Negra MIAMI (French Door + Freezer inferior negro satinado con dispensador y tiradores)
  function addRefriNegra3D(parent, cx, cz, rotY = 0, W = 0.76, H = 1.80, D = 0.64) {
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
  addRefriNegra3D(level1Group, 2.86, 0.51, 0, 0.76, 1.80, 0.64);
  // Barra desayuno sur de cocina + tira LED + 2 banquetas detalladas + plantita
  addBox(level1Group, 0.78, 2.42, 0.015, 0.88, 1.78, 2.25, mats.oakWood);
  addBox(level1Group, 0.78, 2.44, 0.88, 0.93, 1.76, 2.34, mats.quartz);
  addBox(level1Group, 0.82, 2.40, 0.85, 0.875, 2.26, 2.30, mats.warmLed);
  addDetailedBarstool(level1Group, 1.32, 2.44, 0);
  addDetailedBarstool(level1Group, 1.92, 2.44, 0);
  addDetailedPlant(level1Group, 0.96, 2.02, 0.42, 0.93);

  // Alacena: estantería en U con repisas horizontales
  addBox(level1Group, 3.55, 5.82, 0.015, 2.00, 0.88, 0.93, mats.oakWood);
  addBox(level1Group, 5.77, 5.82, 0.015, 2.00, 0.93, 2.20, mats.oakWood);
  for (const sy of [0.42, 0.86, 1.30, 1.74, 2.00]) {
    addBox(level1Group, 3.55, 5.82, sy - 0.03, sy, 0.88, 1.28, mats.oakWood);
    addBox(level1Group, 5.42, 5.82, sy - 0.03, sy, 1.28, 2.20, mats.oakWood);
  }

  // Sala-Comedor: mesa redonda centrada y holgada + 4 sillas pegadas a la mesa + mueble TV + alfombra + sofá 3 cuerpos + mesa centro ovalada + mesita auxiliar
  const diningX = 1.86;
  const diningZ = 4.02;
  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.045, 28), mats.oakWood);
  tbl.position.set(px(diningX), 0.76, pz(diningZ));
  level1Group.add(tbl);
  const tblLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 0.74, 16), mats.walnutWood);
  tblLeg.position.set(px(diningX), 0.37, pz(diningZ));
  level1Group.add(tblLeg);
  addDetailedPlant(level1Group, diningX, diningZ, 0.34, 0.785);
  for (let c = 0; c < 4; c++) {
    const a = (Math.PI / 4) + (c * Math.PI) / 2;
    addDetailedDiningChair(level1Group, diningX + Math.cos(a) * 0.58, diningZ + Math.sin(a) * 0.58, Math.atan2(Math.cos(a), Math.sin(a)));
  }
  addDetailedTVConsole(level1Group, 4.10, 2.58, 1.44, 0);
  addBox(level1Group, 2.95, 4.92, 0.015, 0.03, 3.15, 5.20, mats.rug); // Alfombra Sala
  addDetailedSofa(level1Group, 3.94, 4.78, 1.82, 0.82, 0);            // Sofá 3 cuerpos mirando al Norte (TV)
  addDetailedCoffeeTable(level1Group, 3.94, 3.68, 0.44, 0.26, 0.36);  // Mesa de centro ovalada
  addSideTableWithLamp(level1Group, 2.82, 4.86, 0.52);                // Mesita auxiliar + lámpara

  // Estudio: escritorio corrido + laptop 3D + libros + silla giratoria + sofá auxiliar con cojines
  addBox(level1Group, 2.22, 4.98, 0.72, 0.76, 5.52, 6.08, mats.oakWood);
  addBox(level1Group, 2.24, 2.32, 0.015, 0.72, 5.56, 6.04, mats.darkWood);
  addBox(level1Group, 4.88, 4.96, 0.015, 0.72, 5.56, 6.04, mats.darkWood);
  // Estante con libros a la izquierda + laptop abierta
  for (let b = 0; b < 6; b++) {
    addBox(level1Group, 2.34 + b * 0.055, 2.38 + b * 0.055, 0.76, 0.98 + (b % 2) * 0.04, 5.56, 5.76, b % 2 === 0 ? mats.darkWood : mats.fabricWarm);
  }
  const lapG = placeGroup(level1Group, 3.82, 0.76, 5.82, 0);
  addPart(lapG, new THREE.BoxGeometry(0.34, 0.016, 0.23), mats.steel, 0, 0.008, 0);
  addPart(lapG, new THREE.BoxGeometry(0.34, 0.22, 0.014), mats.blackGlass, 0, 0.11, -0.11, -0.18, 0, 0);
  addDetailedDiningChair(level1Group, 3.82, 6.32, 0);
  addDetailedSofa(level1Group, 3.55, 7.04, 1.56, 0.56, 0, mats.fabricCream, mats.fabricWarm);

  // Baño 2: Enchape cerámico blanco 30x60 + Sardinel + vanitorio + inodoro + doble mampara cristal templado
  addWallTilePanel(level1Group, 2.17, 4.46, 0.02, WALL_H - 0.04, 7.46, 7.476, mats.bathWallTile, 1.20, 1.20); // Norte
  addWallTilePanel(level1Group, 2.17, 4.46, 0.02, WALL_H - 0.04, 8.774, 8.79, mats.bathWallTile, 1.20, 1.20); // Sur
  addWallTilePanel(level1Group, 4.444, 4.46, 0.02, WALL_H - 0.04, 7.46, 8.79, mats.bathWallTile, 1.20, 1.20); // Este ducha
  addBox(level1Group, 3.62, 3.70, 0.016, 0.095, 7.46, 8.79, mats.greyTile); // Sardinel B-2
  addDetailedVanity(level1Group, 2.58, 8.54, 0.76, Math.PI);
  addDetailedToilet(level1Group, 3.28, 8.44, Math.PI);
  addDetailedShower(level1Group, 3.66, 7.48, 8.76, 4.44, 8.12);

  // Baño 1: Enchape cerámico blanco 30x60 + Sardinel + vanitorio + inodoro + ducha 1.00 m con doble mampara
  addWallTilePanel(level1Group, 2.17, 5.05, 0.02, WALL_H - 0.04, 8.91, 8.926, mats.bathWallTile, 1.20, 1.20);  // Norte
  addWallTilePanel(level1Group, 2.17, 5.05, 0.02, WALL_H - 0.04, 10.194, 10.21, mats.bathWallTile, 1.20, 1.20); // Sur
  addWallTilePanel(level1Group, 5.034, 5.05, 0.02, WALL_H - 0.04, 8.91, 10.21, mats.bathWallTile, 1.20, 1.20);  // Este
  addBox(level1Group, 3.98, 4.06, 0.016, 0.095, 8.91, 10.21, mats.greyTile); // Sardinel B-1
  addDetailedVanity(level1Group, 2.62, 9.16, 0.84, 0);
  addDetailedToilet(level1Group, 3.38, 9.22, 0);
  addDetailedShower(level1Group, 4.02, 8.93, 10.19, 4.54, 10.20, "south");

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

  // Dormitorio Principal: clósets en Melamina Blanca 18mm + tiradores de aluminio 3D (Memoria MIAMI)
  addClosetMIAMI(level1Group, 0.16, 0.75, 8.99, 13.26, "+X", 6, 2.24);
  addClosetMIAMI(level1Group, 4.45, 5.04, 12.12, 13.26, "-X", 2, 2.24);
  addBox(level1Group, 1.45, 3.75, 0.015, 0.03, 10.78, 13.12, mats.rug);
  addDetailedBed(level1Group, 2.60, 12.16, 1.66, 2.02);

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

  // Acabados de piso Nivel 2 (Áreas Verdes ENCAJONADAS EN MURO JARDINERA H = 0.30 m, césped fotorrealista y=0.24 m!)
  addFloorBox(level2Group, 0.15, 3.80, 0.00, 0.24, 0.15, 2.88, mats.grass, 2.60, 2.60);         // Área Verde Norte principal
  addFloorBox(level2Group, 3.80, 5.86, 0.00, 0.24, 1.18, 2.23, mats.grass, 2.60, 2.60);         // Área Verde NE
  addFloorBox(level2Group, 3.80, 4.44, 0.00, 0.24, 2.23, 2.88, mats.grass, 2.60, 2.60);         // Empalme continuo Área Verde NE con Jardinera Este (sin solape con muro 4.44..4.56)
  addWall(level2Group, 0.15, 4.44, 2.88, 3.00, 0.30, 0);                                        // Muro encajonado 30 cm Norte Terraza
  addFloorBox(level2Group, 0.15, 4.44, 0.00, 0.015, 3.00, 5.35, mats.greyTile, 2.40, 2.40);     // Terraza (4.29 x 2.35)
  addFloorBox(level2Group, 4.56, 5.05, 0.00, 0.24, 2.35, 5.35, mats.grass, 2.60, 2.60);         // Jardinera Este Terraza (0.50 x 3.00)
  addWall(level2Group, 4.44, 4.56, 2.88, 5.35, 0.30, 0);                                        // Muro encajonado 30 cm Jardinera Este
  addFloorBox(level2Group, 1.05, 5.05, 0.00, 0.015, 5.35, 8.88, mats.greyTile, 2.40, 2.40);     // Sala de Estar (4.00 x 3.43)
  addFloorBox(level2Group, 0.15, 2.05, 0.00, 0.015, 8.85, 10.21, mats.greyTile, 2.40, 2.40);    // Llegada escalera N2 (1.90 x 1.36)
  addFloorBox(level2Group, 2.17, 5.05, 0.00, 0.016, 8.91, 10.21, mats.greyTile, 2.40, 2.40);    // Baño Vis N2
  addFloorBox(level2Group, 0.15, 2.76, 0.00, 0.015, 10.33, 13.28, mats.ivoryTile, 2.40, 2.40);  // Lavandería sin techar
  addFloorBox(level2Group, 2.88, 5.05, 0.00, 0.24, 10.33, 13.28, mats.grass, 2.60, 2.60);       // Área Verde Sur sin techar
  addWall(level2Group, 2.76, 2.88, 10.33, 13.28, 0.30, 0);                                      // Muro encajonado 30 cm Lavandería / Área Verde Sur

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

  // Ducto Este en Sala de Estar alineado verticalmente sobre Ducto Baño 2 N1 (cap limpio sin z-fighting!)
  addWall(level2Group, 4.46, 5.05, 7.46, 8.79, WALL_H);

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

  // Área Verde Norte y Jardinera Este: 100% césped natural encajonado 30 cm + arbustos ornamentales (CERO muebles invadiendo el pasto!)
  // Terraza (porcelanato gris): 2 sillones lounge + mesa baja de madera con plantita + parrilla Kamado BBQ 3D
  addDetailedOutdoorLounge(level2Group, 0.72, 3.68, -Math.PI / 2);
  addDetailedOutdoorLounge(level2Group, 0.72, 4.52, -Math.PI / 2);
  addDetailedCoffeeTable(level2Group, 1.56, 4.10, 0.32, 0.46, 0.40);
  addDetailedPlant(level2Group, 1.56, 4.10, 0.34, 0.44);
  addDetailedKamadoBBQ(level2Group, 3.72, 3.55);

  // Sala de Estar N2: alfombra tejida, sofá 3 cuerpos, poltrona curva, mesa de centro ovalada, mesita auxiliar + consola TV
  addBox(level2Group, 2.15, 4.45, 0.015, 0.03, 5.95, 8.15, mats.rug);
  addDetailedSofa(level2Group, 3.28, 6.26, 1.76, 0.80, Math.PI);      // Sofá mirando al Sur
  addDetailedArmchair(level2Group, 2.18, 7.64, -Math.PI / 4);         // Poltrona curva diagonal mirando NE hacia mesa centro y sofá
  addDetailedCoffeeTable(level2Group, 3.26, 7.28, 0.46, 0.28, 0.36);  // Mesa centro ovalada
  addSideTableWithLamp(level2Group, 4.58, 6.32, 0.52);                // Mesita auxiliar + lámpara
  addDetailedTVConsole(level2Group, 3.24, 8.54, 1.48, Math.PI);       // Consola TV muro sur

  // Baño Vis N2 (Completo): Enchape 30x60 + Sardinel + vanitorio + inodoro + ducha doble mampara
  addWallTilePanel(level2Group, 2.17, 5.05, 0.02, WALL_H - 0.04, 8.91, 8.926, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level2Group, 2.17, 5.05, 0.02, WALL_H - 0.04, 10.194, 10.21, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level2Group, 5.034, 5.05, 0.02, WALL_H - 0.04, 8.91, 10.21, mats.bathWallTile, 1.20, 1.20);
  addBox(level2Group, 3.98, 4.06, 0.016, 0.095, 8.91, 10.21, mats.greyTile);

  // =========================================================================
  // ZÓCALOS OFICIALES MEMORIA MIAMI (100% PEGADOS A MURO, CERO CRUCES DE PUERTAS)
  // =========================================================================
  // N1 SPC (h = 0.07 m, espesor 1.2 cm): Sala-Comedor, Pasillo, Estudio y Dormitorio Principal
  addZocalo(level1Group, 0.15, 0.162, 2.35, 3.10, 0.07, mats.zocaloSPC);   // Oeste ingreso norte (antes puerta)
  addZocalo(level1Group, 0.15, 0.162, 4.05, 5.35, 0.07, mats.zocaloSPC);   // Oeste pasillo (hasta inicio escalera)
  addZocalo(level1Group, 3.37, 5.05, 2.35, 2.362, 0.07, mats.zocaloSPC);   // Norte Sala-Comedor
  addZocalo(level1Group, 5.038, 5.05, 2.35, 2.95, 0.07, mats.zocaloSPC);   // Este pilastra Sala
  addZocalo(level1Group, 5.038, 5.05, 5.35, 7.34, 0.07, mats.zocaloSPC);   // Este Estudio
  addZocalo(level1Group, 2.17, 5.05, 5.338, 5.35, 0.07, mats.zocaloSPC);   // Sur Sala (hacia norte)
  addZocalo(level1Group, 2.17, 5.05, 5.47, 5.482, 0.07, mats.zocaloSPC);   // Norte Estudio (hacia sur)
  addZocalo(level1Group, 2.17, 5.05, 7.328, 7.34, 0.07, mats.zocaloSPC);   // Sur Estudio
  addZocalo(level1Group, 2.038, 2.05, 5.35, 6.45, 0.07, mats.zocaloSPC);   // Oeste tabique Estudio (antes puerta)
  addZocalo(level1Group, 2.038, 2.05, 8.22, 9.45, 0.07, mats.zocaloSPC);   // Tramo sólido entre puertas B-2 y B-1 (CERO cruce de vanos)
  addZocalo(level1Group, 2.17, 5.05, 10.33, 10.342, 0.07, mats.zocaloSPC); // Norte Dorm 1
  addZocalo(level1Group, 5.038, 5.05, 10.33, 12.12, 0.07, mats.zocaloSPC); // Este Dorm 1 (hasta clóset Este)
  addZocalo(level1Group, 0.75, 4.45, 13.268, 13.28, 0.07, mats.zocaloSPC); // Sur Dorm 1 (entre clóset W y clóset E)
  // N1 Cerámico Marfil (h = 0.10 m) Alacena (Baños 1 y 2 ya llevan enchape 30×60 piso-techo sin zócalo sobrepuesto)
  addZocalo(level1Group, 3.52, 5.86, 0.85, 0.862, 0.10, mats.zocaloMarfil);
  addZocalo(level1Group, 5.848, 5.86, 0.85, 2.23, 0.10, mats.zocaloMarfil);
  addZocalo(level1Group, 3.52, 5.86, 2.218, 2.23, 0.10, mats.zocaloMarfil);
  // Arbustos ornamentales 3D sobre césped encajonado 30 cm (estilo B-504)
  function addGardenShrubC501(parent, cx, cz, scale = 1.0, yBase = 0.24) {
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
  addGardenShrubC501(level2Group, 1.15, 1.35, 1.08, 0.24);
  addGardenShrubC501(level2Group, 2.95, 1.45, 1.02, 0.24);
  addGardenShrubC501(level2Group, 4.95, 1.72, 0.90, 0.24);
  addGardenShrubC501(level2Group, 4.80, 3.85, 0.65, 0.24);
  addGardenShrubC501(level2Group, 3.95, 11.75, 1.05, 0.24);

  // N2 Cerámico Gris (h = 0.10 m): Terraza, Sala de Estar (respetando ducto), Hall escalera y Baño Vis N2 + Marfil Lavandería
  addZocalo(level2Group, 0.15, 0.162, 3.00, 5.35, 0.10, mats.zocaloGris);  // Oeste Terraza
  addZocalo(level2Group, 5.038, 5.05, 5.47, 7.46, 0.10, mats.zocaloGris);  // Este Sala Estar N2 (hasta ducto)
  addZocalo(level2Group, 4.448, 4.46, 7.46, 8.79, 0.10, mats.zocaloGris);  // Cara Oeste Ducto Sala Estar N2
  addZocalo(level2Group, 4.46, 5.05, 7.448, 7.46, 0.10, mats.zocaloGris);  // Cara Norte Ducto Sala Estar N2
  addZocalo(level2Group, 2.05, 4.46, 8.778, 8.79, 0.10, mats.zocaloGris);  // Sur Sala Estar N2 (hasta ducto)
  addZocalo(level2Group, 0.15, 0.162, 8.85, 10.21, 0.10, mats.zocaloGris); // Oeste llegada escalera N2
  addZocalo(level2Group, 0.15, 2.76, 13.268, 13.28, 0.10, mats.zocaloMarfil); // Sur Lavandería N2
  addDetailedVanity(level2Group, 2.62, 9.16, 0.84, 0);
  addDetailedToilet(level2Group, 3.38, 9.22, 0);
  addDetailedShower(level2Group, 4.02, 8.93, 10.19, 4.54, 10.20, "south");

  // Lavandería N2: Lavarropa Trébol Amazonas 2.0 Blanco 3D (poza honda + restregador acanalado + grifería cromada curva) + Lavadora + Secadora
  addLavarropaAmazonas3D(level2Group, 0.43, 11.15, Math.PI / 2);
  // 2) Lavadora carga frontal (con ojo de buey vidrio oscuro y panel de control)
  const washG = placeGroup(level2Group, 0.50, 0.015, 11.90, 0);
  addPart(washG, new THREE.BoxGeometry(0.60, 0.85, 0.60), mats.closetWhite, 0, 0.425, 0);
  addPart(washG, new THREE.CylinderGeometry(0.20, 0.20, 0.04, 18), mats.steel, 0.30, 0.44, 0, 0, 0, Math.PI / 2);
  addPart(washG, new THREE.CylinderGeometry(0.15, 0.15, 0.05, 16), mats.blackGlass, 0.305, 0.44, 0, 0, 0, Math.PI / 2);
  addPart(washG, new THREE.BoxGeometry(0.02, 0.11, 0.56), mats.darkFrame, 0.30, 0.77, 0);
  addPart(washG, new THREE.CylinderGeometry(0.028, 0.028, 0.03, 10), mats.chrome, 0.315, 0.77, 0, 0, 0, Math.PI / 2);
  // 3) Secadora carga frontal
  const dryG = placeGroup(level2Group, 0.50, 0.015, 12.66, 0);
  addPart(dryG, new THREE.BoxGeometry(0.60, 0.85, 0.60), mats.closetWhite, 0, 0.425, 0);
  addPart(dryG, new THREE.CylinderGeometry(0.20, 0.20, 0.04, 18), mats.chrome, 0.30, 0.44, 0, 0, 0, Math.PI / 2);
  addPart(dryG, new THREE.CylinderGeometry(0.15, 0.15, 0.05, 16), mats.blackGlass, 0.305, 0.44, 0, 0, 0, Math.PI / 2);
  addPart(dryG, new THREE.BoxGeometry(0.02, 0.11, 0.56), mats.steel, 0.30, 0.77, 0);
  // Plantas en Jardín Sur
  addDetailedPlant(level2Group, 4.66, 12.88, 0.92, 0.02);
  addDetailedPlant(level2Group, 3.24, 12.88, 0.78, 0.02);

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
  let labelsEnabled = true;

  // Animación única 2D -> 3D al detectar la hoja por primera vez (levanta muros desde el piso)
  let riseActive = false;
  let riseElapsed = 0;
  const RISE_DURATION = 1.45;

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

  syncLabelsVisibility();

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
    playRiseAnimation,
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
