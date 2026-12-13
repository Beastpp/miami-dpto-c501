/**
 * Dpto. D-502 Dúplex con Ascensor Directo TK (3 Dorm + Estar · 179.97 m²) — Modelo 3D CAD-Exacto (Proyecto MIAMI · Torre D)
 * Escala: 1 unidad Three.js = 1 metro real.
 * Ejes locales antes de centrar:
 *   X: Oeste (0.00) -> Este (16.61) [0.00..2.05 = Ascensor Directo TK solo N1; 2.05..16.61 = cuerpo principal N1 & N2 apilados 1:1]
 *   Z: Norte (0.00) -> Sur (6.25)   [Fachada Norte = Vista Parque Central 100%]
 *   Y: Nivel 1 (y = 0.00..2.49) | Nivel 2 Azotea (y = 2.66 apilado / 6.20 elevado)
 */

const CX = 8.305;    // Centro X (0.00..16.61)
const CZ = 3.125;    // Centro Z (0.00..6.25)
const WALL_H = 2.49;
const FLOOR2_Y = 2.66;
const EXPLODED_Y = 6.20;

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

  // Césped oliva-esmeralda natural estilo C-501 / B-504
  const grassSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#3a6222";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      const x = (i * 47) % w;
      const y = (i * 89) % h;
      const shade = i % 4;
      ctx.fillStyle = shade === 0 ? "#47752a" : shade === 1 ? "#2f521a" : shade === 2 ? "#538432" : "#385e20";
      ctx.fillRect(x, y, 3, 5);
    }
  }, 4, 4);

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
    ctx.fillStyle = "#faf9f6";
    ctx.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows, cols = 3, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const y = r * rh, off = (r % 2) * (cw * 0.5);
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
    burnerAlum: new THREE.MeshStandardMaterial({ color: 0xc2c8d0, roughness: 0.30, metalness: 0.45 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xfcfcfa, roughness: 0.16, metalness: 0.06 }),
    porcelainInner: new THREE.MeshStandardMaterial({ color: 0xe6eaee, roughness: 0.22, metalness: 0.06 }),
    quartz: new THREE.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.22, metalness: 0.08 }),
    darkFrame: new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.38, metalness: 0.42 }),
    elevFloor: new THREE.MeshStandardMaterial({ color: 0x2f3742, roughness: 0.50, metalness: 0.18 }),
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
    kamadoRed: new THREE.MeshStandardMaterial({ color: 0x8f2820, roughness: 0.30, metalness: 0.12 }),
    roofGlass: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.36, roughness: 0.5, metalness: 0.05 }),
  };
}

function makeRoomLabelSprite(THREE, title, dim) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 148;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(15, 23, 36, 0.88)";
  ctx.beginPath(); ctx.roundRect(14, 14, 484, 120, 26); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = "#e6b85c"; ctx.stroke();
  ctx.fillStyle = "#f8fafc"; ctx.font = "700 38px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(title, 256, 56);
  if (dim) { ctx.fillStyle = "#ffd87a"; ctx.font = "600 30px system-ui, -apple-system, sans-serif"; ctx.fillText(dim, 256, 102); }
  const tex = new THREE.CanvasTexture(c);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(1.65, 0.48, 1); sp.renderOrder = 20;
  return sp;
}

export function createD502DuplexModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "D502_Duplex_Root";

  const level1Group = new THREE.Group();
  level1Group.name = "Nivel_1_D502";

  const level2Group = new THREE.Group();
  level2Group.name = "Nivel_2_Azotea_D502";
  level2Group.position.y = FLOOR2_Y;

  const roofGroup = new THREE.Group();
  roofGroup.name = "Techo_N2_D502";
  roofGroup.visible = false;
  level2Group.add(roofGroup);

  const labels1 = new THREE.Group(); labels1.name = "Cotas_N1_D502"; level1Group.add(labels1);
  const labels2 = new THREE.Group(); labels2.name = "Cotas_N2_D502"; level2Group.add(labels2);

  const px = (x) => x - CX;
  const pz = (z) => z - CZ;

  function addBox(parent, x0, x1, y0, y1, z0, z1, mat) {
    const w = Math.max(0.005, x1 - x0), h = Math.max(0.005, y1 - y0), d = Math.max(0.005, z1 - z0);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh);
    return mesh;
  }

  function addFloorBox(parent, x0, x1, y0, y1, z0, z1, mat, tileW = 2.40, tileD = 2.40) {
    const w = Math.max(0.005, x1 - x0), h = Math.max(0.005, y1 - y0), d = Math.max(0.005, z1 - z0);
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    uv.setXY(8, x0 / tileW, z0 / tileD); uv.setXY(9, x1 / tileW, z0 / tileD);
    uv.setXY(10, x0 / tileW, z1 / tileD); uv.setXY(11, x1 / tileW, z1 / tileD);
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
    const w = Math.max(0.005, x1 - x0), h = Math.max(0.005, y1 - y0), d = Math.max(0.005, z1 - z0);
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    const uZ = d / tileW, vY = h / tileH;
    for (const base of [0, 4]) { uv.setXY(base, 0, vY); uv.setXY(base + 1, uZ, vY); uv.setXY(base + 2, 0, 0); uv.setXY(base + 3, uZ, 0); }
    const uX = w / tileW;
    for (const base of [16, 20]) { uv.setXY(base, 0, vY); uv.setXY(base + 1, uX, vY); uv.setXY(base + 2, 0, 0); uv.setXY(base + 3, uX, 0); }
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh);
    return mesh;
  }

  function placeGroup(parent, x, y, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(px(x), y, pz(z)); g.rotation.y = rotY; parent.add(g); return g;
  }
  function addPart(parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (rx || ry || rz) m.rotation.set(rx, ry, rz); parent.add(m); return m;
  }
  function addPlushCushion(parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(rx, ry, rz);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, h * 0.92, d * 0.88), mat));
    const sph = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), mat); sph.scale.set(w, h, d); g.add(sph);
    parent.add(g); return g;
  }

  function addDoor(parent, hx, hz, width, angleRad, height = 2.08, isMain = false) {
    const pivot = new THREE.Group(); pivot.position.set(px(hx), 0, pz(hz)); pivot.rotation.y = angleRad;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.042), isMain ? mats.cedarWood : mats.glossWhiteDoor);
    leaf.position.set(width * 0.5, height * 0.5, 0); pivot.add(leaf);
    if (isMain) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.026, 0.085), mats.chrome);
      handle.position.set(width - 0.09, 0.98, 0); pivot.add(handle);
    } else {
      for (const sz of [-0.042, 0.042]) {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), mats.chrome);
        knob.position.set(width - 0.09, 0.96, sz); pivot.add(knob);
      }
    }
    parent.add(pivot);
  }

  function addDetailedSofa(parent, cx, cz, width, depth, rotY, seatMat = mats.fabricLight, accentMat = mats.fabricWarm) {
    const g = placeGroup(parent, cx, 0.025, cz, rotY);
    const legH = 0.11, armW = 0.14, innerW = width - armW * 2;
    const legGeo = new THREE.CylinderGeometry(0.02, 0.015, legH, 8);
    for (const lx of [-width * 0.44, width * 0.44]) for (const lz of [-depth * 0.38, depth * 0.38]) addPart(g, legGeo, mats.darkWood, lx, legH * 0.5, lz);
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

  function addDetailedCoffeeTable(parent, cx, cz, rx = 0.48, rz = 0.28, h = 0.36) {
    const g = placeGroup(parent, cx, 0.025, cz, 0);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.04, 24), mats.walnutWood);
    top.scale.set(rx, 1, rz); top.position.set(0, h, 0); g.add(top);
    const legGeo = new THREE.CylinderGeometry(0.018, 0.014, h, 8);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) addPart(g, legGeo, mats.darkWood, sx * rx * 0.56, h * 0.5, sz * rz * 0.54);
    addPart(g, new THREE.BoxGeometry(0.20, 0.024, 0.15), mats.closetWhite, -0.04, h + 0.032, 0.04, 0, 0.22, 0);
    addPart(g, new THREE.CylinderGeometry(0.045, 0.035, 0.07, 10), mats.terracotta, 0.08, h + 0.055, -0.04);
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
    const pOff = width * 0.24, pW = width >= 1.50 ? 0.60 : 0.44;
    addPlushCushion(g, pW, 0.16, 0.34, mats.bedSheet, -pOff, 0.53, length * 0.34, 0.24, 0, 0);
    addPlushCushion(g, pW, 0.16, 0.34, mats.bedSheet,  pOff, 0.53, length * 0.34, 0.24, 0, 0);
    addPlushCushion(g, pW * 0.78, 0.14, 0.24, mats.fabricWarm, -pOff * 0.9, 0.52, length * 0.19, 0.34, 0.08, 0);
    addPlushCushion(g, pW * 0.78, 0.14, 0.24, mats.fabricWarm,  pOff * 0.9, 0.52, length * 0.19, 0.34, -0.08, 0);
    const sides = nightstands === "both" ? [-1, 1] : nightstands === "left" ? [-1] : nightstands === "right" ? [1] : [];
    for (const side of sides) {
      const nx = side * (width * 0.5 + 0.27), nz = length * 0.5 - 0.22;
      addPart(g, new THREE.BoxGeometry(0.38, 0.44, 0.35), mats.darkWood, nx, 0.24, nz);
      addPart(g, new THREE.BoxGeometry(0.32, 0.15, 0.02), mats.walnutWood, nx, 0.34, nz - 0.18);
      addPart(g, new THREE.BoxGeometry(0.08, 0.018, 0.025), mats.chrome, nx, 0.34, nz - 0.195);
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
    bowl.scale.set(0.95, 1, 1.24); bowl.position.set(0, 0.34, 0.06); g.add(bowl);
    const seat = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.032, 8, 18), mats.porcelain);
    seat.scale.set(0.95, 1.22, 1); seat.rotation.x = Math.PI / 2; seat.position.set(0, 0.43, 0.06); g.add(seat);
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
    const burners = [[-0.145, 0.065, 0.062, true], [-0.145, -0.125, 0.042, false], [0.145, -0.125, 0.042, false], [0.145, 0.065, 0.030, false]];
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
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) addPart(g, new THREE.BoxGeometry(0.012, 0.028, 0.012), mats.castIron, bx + sx * gw * 0.48, 0.028, bz + sz * gd * 0.48);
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
    extrudeGeo.rotateY(-Math.PI / 2); extrudeGeo.translate(0.30, 0, 0);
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
      for (let i = 0; i < doors; i++) addBox(parent, x1 - doorT, x1, y0 + 0.004, y1 - 0.004, z0 + i * step + gap * 0.5, z0 + (i + 1) * step - gap * 0.5, mats.cabinetWhiteDoor);
    } else if (faceDir === "-X") {
      addBox(parent, x0 + doorT + 0.006, x1, y0, y1, z0, z1, mats.closetWhite);
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, y0 + 0.005, y1 - 0.005, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) addBox(parent, x0, x0 + doorT, y0 + 0.004, y1 - 0.004, z0 + i * step + gap * 0.5, z0 + (i + 1) * step - gap * 0.5, mats.cabinetWhiteDoor);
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
      addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, doorY0 + 0.005, doorY1, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      addBox(parent, x1 - doorT - 0.015, x1 - 0.004, doorY1, yTop, z0, z1, mats.darkFrame);
      for (let i = 0; i < doors; i++) addBox(parent, x1 - doorT, x1, doorY0 + 0.004, doorY1 - 0.004, z0 + i * step + gap * 0.5, z0 + (i + 1) * step - gap * 0.5, mats.woodMelamine);
    } else if (faceDir === "-X") {
      addBox(parent, x0 + 0.06, x1, yBottom, doorY0, z0 + 0.005, z1 - 0.005, mats.darkWood);
      addBox(parent, x0 + doorT + 0.006, x1, doorY0, bodyY1, z0, z1, mats.woodMelamine);
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, doorY0 + 0.005, doorY1, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      addBox(parent, x0 + 0.004, x0 + doorT + 0.015, doorY1, yTop, z0, z1, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const za = z0 + i * step + gap * 0.5, zb = z0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) {
          const h3 = (doorY1 - doorY0) / 3;
          for (let d = 0; d < 3; d++) addBox(parent, x0, x0 + doorT, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, za, zb, mats.woodMelamine);
        } else addBox(parent, x0, x0 + doorT, doorY0 + 0.004, doorY1 - 0.004, za, zb, mats.woodMelamine);
      }
    } else if (faceDir === "+Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0, z1 - 0.06, mats.darkWood);
      addBox(parent, x0, x1, doorY0, bodyY1, z0, z1 - doorT - 0.006, mats.woodMelamine);
      if (topDrop > 0) {
        addBox(parent, x0, x0 + 0.02, bodyY1, yTop, z0, z1 - doorT - 0.006, mats.woodMelamine);
        addBox(parent, x1 - 0.02, x1, bodyY1, yTop, z0, z1 - doorT - 0.006, mats.woodMelamine);
      }
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      addBox(parent, x0, x1, doorY1, yTop, z1 - doorT - 0.015, z1 - 0.004, mats.darkFrame);
      for (let i = 0; i < doors; i++) addBox(parent, x0 + i * step + gap * 0.5, x0 + (i + 1) * step - gap * 0.5, doorY0 + 0.004, doorY1 - 0.004, z1 - doorT, z1, mats.woodMelamine);
    }
  }

  function addNichoMicroondas3D(parent, x0, x1, z0, z1, y0, yTop, faceDir) {
    const nichoH = 0.40, yMid = y0 + nichoH, t = 0.020;
    addBox(parent, x0, x1, y0, y0 + t, z0, z1, mats.closetWhite);
    addBox(parent, x0, x1, yMid - t, yMid, z0, z1, mats.closetWhite);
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
    addUpperCabinetRow(parent, x0, x1, z0, z1, yMid, yTop, faceDir, 2);
  }

  function addDetailedShowerZ(parent, zGlass, x0, x1, showerWallX, showerWallZ, wallSide = "east") {
    const midX = (x0 + x1) * 0.5;
    addBox(parent, x0 + 0.01, midX - 0.01, 0.02, 2.02, zGlass - 0.012, zGlass + 0.012, mats.glass);
    addBox(parent, midX + 0.01, x1 - 0.01, 0.02, 2.02, zGlass - 0.012, zGlass + 0.012, mats.glass);
    addBox(parent, x0, x1, 2.00, 2.04, zGlass - 0.02, zGlass + 0.02, mats.chrome);
    addBox(parent, midX - 0.015, midX + 0.015, 0.02, 2.02, zGlass - 0.02, zGlass + 0.02, mats.chrome);
    addBox(parent, midX + 0.12, midX + 0.15, 0.96, 1.18, zGlass - 0.04, zGlass + 0.04, mats.chrome);
    const sg = placeGroup(parent, showerWallX, 0.02, showerWallZ, 0);
    if (wallSide === "east") {
      addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, -0.15, 2.02, 0, 0, 0, Math.PI / 2);
      addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, -0.29, 1.98, 0);
      addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, -0.32, 0.01, 0);
    }
  }

  function addDetailedShowerCorner(parent, xGlass, z0, z1, showerWallX, showerWallZ, wallSide = "east") {
    const midZ = (z0 + z1) * 0.5;
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, z0 + 0.01, midZ - 0.01, mats.glass);
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, midZ + 0.01, z1 - 0.01, mats.glass);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 2.00, 2.04, z0, z1, mats.chrome);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 0.02, 2.02, midZ - 0.015, midZ + 0.015, mats.chrome);
    addBox(parent, xGlass - 0.04, xGlass + 0.04, 0.96, 1.18, midZ + 0.12, midZ + 0.15, mats.chrome);
    const sg = placeGroup(parent, showerWallX, 0.02, showerWallZ, 0);
    if (wallSide === "east") {
      addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, -0.15, 2.02, 0, 0, 0, Math.PI / 2);
      addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, -0.29, 1.98, 0);
      addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, -0.32, 0.01, 0);
    } else if (wallSide === "south") {
      addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0, 2.02, -0.15, Math.PI / 2, 0, 0);
      addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0, 1.98, -0.29);
      addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0, 0.01, -0.32);
    }
  }

  function addDetailedSquareShowerL(parent, xWest, zNorth, xEast, zSouth, wallSide = "east") {
    // Mampara cuadrada en L (cristal templado lado Oeste + puerta cristal lado Sur + poste esquina 90° + riel cromado superior + regadera)
    // 1) Paño fijo Oeste (x = xWest, z = zNorth..zSouth)
    addBox(parent, xWest - 0.012, xWest + 0.012, 0.095, 2.02, zNorth + 0.01, zSouth - 0.015, mats.glass);
    addBox(parent, xWest - 0.02, xWest + 0.02, 2.00, 2.04, zNorth, zSouth + 0.02, mats.chrome);
    // 2) Puerta + paño Sur (z = zSouth, x = xWest..xEast)
    const midX = (xWest + xEast) * 0.5;
    addBox(parent, xWest + 0.015, midX - 0.008, 0.095, 2.02, zSouth - 0.012, zSouth + 0.012, mats.glass);
    addBox(parent, midX + 0.008, xEast - 0.01, 0.095, 2.02, zSouth - 0.012, zSouth + 0.012, mats.glass);
    addBox(parent, xWest - 0.02, xEast, 2.00, 2.04, zSouth - 0.02, zSouth + 0.02, mats.chrome);
    // 3) Poste vertical esquina 90° (xWest, zSouth) + perfil medio + tirador vertical cromado
    addBox(parent, xWest - 0.02, xWest + 0.02, 0.095, 2.04, zSouth - 0.02, zSouth + 0.02, mats.chrome);
    addBox(parent, midX - 0.012, midX + 0.012, 0.095, 2.02, zSouth - 0.018, zSouth + 0.018, mats.chrome);
    addBox(parent, xWest + 0.14, xWest + 0.17, 0.96, 1.18, zSouth - 0.04, zSouth + 0.04, mats.chrome);
    // 4) Regadera lluvia cromada + desagüe piso
    const midZ = (zNorth + zSouth) * 0.5;
    const sg = placeGroup(parent, xEast - 0.02, 0.02, midZ, 0);
    if (wallSide === "east") {
      addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, -0.15, 2.02, 0, 0, 0, Math.PI / 2);
      addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, -0.29, 1.98, 0);
      addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, -0.32, 0.01, 0);
    }
  }

  function addDetailedPlant(parent, cx, cz, scale = 0.85, yBase = 0.02) {
    const g = placeGroup(parent, cx, yBase, cz, 0);
    g.scale.setScalar(scale);
    addPart(g, new THREE.CylinderGeometry(0.18, 0.14, 0.34, 14), mats.terracotta, 0, 0.17, 0);
    addPart(g, new THREE.CylinderGeometry(0.16, 0.16, 0.02, 12), mats.soil, 0, 0.33, 0);
    const leafGeo = new THREE.BoxGeometry(0.09, 0.012, 0.44);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + (i % 2) * 0.2, tier = i % 2;
      const pivot = new THREE.Group(); pivot.position.set(0, 0.34 + tier * 0.08, 0); pivot.rotation.y = a;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.26, 6), mats.plantLeaf);
      stem.position.set(0, 0.12, 0.06); stem.rotation.x = 0.4; pivot.add(stem);
      const blade = new THREE.Mesh(leafGeo, tier === 0 ? mats.plantLeaf : mats.plantLeafLight);
      blade.position.set(0, 0.28, 0.22); blade.rotation.x = tier === 0 ? 0.55 : 0.92; pivot.add(blade);
      g.add(pivot);
    }
    return g;
  }

  // Planta ornamental directamente en césped (sin maceta — idéntica a B-504)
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

  function addKamado3D(parent, cx, cz) {
    const g = placeGroup(parent, cx, 0.016, cz, 0);
    // Carro metálico + ruedas
    addPart(g, new THREE.BoxGeometry(0.92, 0.04, 0.58), mats.darkFrame, 0, 0.12, 0);
    for (const sx of [-0.40, 0.40]) for (const sz of [-0.24, 0.24]) addPart(g, new THREE.CylinderGeometry(0.035, 0.035, 0.08, 10), mats.darkFrame, sx, 0.04, sz);
    addPart(g, new THREE.BoxGeometry(0.05, 0.56, 0.05), mats.darkFrame, -0.34, 0.40, -0.22);
    addPart(g, new THREE.BoxGeometry(0.05, 0.56, 0.05), mats.darkFrame,  0.34, 0.40, -0.22);
    addPart(g, new THREE.BoxGeometry(0.05, 0.56, 0.05), mats.darkFrame, -0.34, 0.40,  0.22);
    addPart(g, new THREE.BoxGeometry(0.05, 0.56, 0.05), mats.darkFrame,  0.34, 0.40,  0.22);
    // Mesas laterales de madera
    addPart(g, new THREE.BoxGeometry(0.32, 0.03, 0.42), mats.oakWood, -0.52, 0.72, 0);
    addPart(g, new THREE.BoxGeometry(0.32, 0.03, 0.42), mats.oakWood,  0.52, 0.72, 0);
    // Cuerpo cerámico ovoide Kamado
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.31, 20, 16), mats.kamadoRed);
    body.scale.set(1.0, 1.28, 1.0); body.position.set(0, 0.70, 0); g.add(body);
    addPart(g, new THREE.TorusGeometry(0.305, 0.018, 10, 24), mats.chrome, 0, 0.72, 0, Math.PI / 2, 0, 0);
    addPart(g, new THREE.CylinderGeometry(0.06, 0.08, 0.11, 14), mats.castIron, 0, 1.12, 0);
    addPart(g, new THREE.BoxGeometry(0.24, 0.03, 0.05), mats.oakWood, 0, 0.78, 0.34);
    return g;
  }

  // =========================================================================
  // NIVEL 1 (PISO 5 · ASCENSOR DIRECTO TK + 3 DORM + COCINA + SALA + 2.5 BAÑOS)
  // =========================================================================
  // Losa base N1 (Ascensor NW 0.00..2.05 + Cuerpo principal 2.05..16.61)
  addBox(level1Group, 0.00, 2.05, -0.14, 0.00, 0.00, 2.25, mats.slabEdge);
  addBox(level1Group, 2.05, 16.61, -0.14, 0.00, 0.00, 6.25, mats.slabEdge);

  // Pisos N1
  addBox(level1Group, 0.25, 2.05, 0.00, 0.016, 0.15, 2.10, mats.elevFloor); // Cabina Ascensor Directo TK
  addFloorBox(level1Group, 2.30, 16.36, 0.00, 0.014, 0.15, 6.05, mats.woodFloor, 2.40, 2.16); // SPC Roble
  addFloorBox(level1Group, 5.83, 8.13, 0.002, 0.016, 0.15, 3.00, mats.ivoryTile, 2.40, 2.40); // Cocina Marfil
  addFloorBox(level1Group, 8.25, 9.68, 0.002, 0.016, 3.42, 4.93, mats.greyTile, 2.40, 2.40);  // B-V N1 (1.43 × 1.51 m CAD exacto)
  addFloorBox(level1Group, 11.64, 13.04, 0.002, 0.016, 2.91, 4.93, mats.greyTile, 2.40, 2.40); // B-2 (1.40 × 2.02 m CAD exacto)
  addFloorBox(level1Group, 14.80, 16.36, 0.002, 0.016, 4.25, 6.05, mats.greyTile, 2.40, 2.40); // B-P (acotado CAD: ingreso Dorm 1 = 1.52 m, pasaje libre 0.97 m!)

  // Caja Ascensor Directo TK (NW x = 0.00..2.05, z = 0.00..2.25)
  addWall(level1Group, 0.00, 2.05, 0.00, 0.15);
  addWall(level1Group, 0.00, 0.25, 0.15, 2.25);
  addWall(level1Group, 0.00, 2.30, 2.10, 2.25);
  // Revestimiento acero inoxidable interior cabina + marco limpio DENTRO del vano (CERO solape con muros z=0.45 y z=1.78!) + puertas corredizas inox
  addBox(level1Group, 0.26, 0.30, 0.02, 2.30, 0.18, 2.08, mats.inoxSatin);
  addBox(level1Group, 0.26, 2.02, 0.02, 2.30, 0.16, 0.20, mats.inoxSatin);
  addBox(level1Group, 0.26, 2.02, 0.02, 2.30, 2.05, 2.09, mats.inoxSatin);
  addBox(level1Group, 2.06, 2.26, 0.02, 2.22, 0.458, 0.525, mats.darkFrame); // Jamba Norte ascensor (8 mm libre del muro z=0.45!)
  addBox(level1Group, 2.06, 2.26, 0.02, 2.22, 1.705, 1.772, mats.darkFrame); // Jamba Sur ascensor (8 mm libre del muro z=1.78!)
  addBox(level1Group, 2.06, 2.26, 2.18, 2.24, 0.458, 1.772, mats.darkFrame); // Dintel superior marco ascensor
  addBox(level1Group, 2.08, 2.14, 0.02, 2.17, 0.530, 1.112, mats.inoxSatin); // Hoja corrediza Norte inox
  addBox(level1Group, 2.08, 2.14, 0.02, 2.17, 1.118, 1.700, mats.inoxSatin); // Hoja corrediza Sur inox

  // Muros perimetrales N1 + Fachada Norte Sistema Nova (z = 0.00..0.15)
  addWall(level1Group, 2.05, 2.30, 0.00, 0.45);
  addWall(level1Group, 2.05, 2.30, 1.78, 2.25);
  addWall(level1Group, 2.05, 2.30, 3.18, 6.25); // Muro Oeste Sala (puerta Cedro 2.25..3.18)
  addDoor(level1Group, 2.345, 3.16, 0.88, -Math.PI / 2, 2.08, true); // Puerta Cedro secundaria abierta 90° libre de zócalo!
  addWall(level1Group, 2.05, 16.61, 6.05, 6.25); // Muro Sur total
  addWall(level1Group, 16.36, 16.61, 0.00, 6.25); // Muro Este total

  // Fachada Norte N1 (Sistema Nova)
  addWall(level1Group, 2.05, 2.55, 0.00, 0.15);
  addWindowSegment(level1Group, 2.55, 5.71, 0.00, 0.15, 0.04, WALL_H, 3); // Mampara Piso-Techo Sala
  addWall(level1Group, 5.71, 5.95, 0.00, 0.15);
  addWindowSegment(level1Group, 5.95, 8.00, 0.00, 0.15, 1.05, WALL_H, 2); // Ventana Cocina sobre Poza
  addWall(level1Group, 8.00, 8.40, 0.00, 0.15);
  addWindowSegment(level1Group, 8.40, 10.42, 0.00, 0.15, 0.92, WALL_H, 2); // Ventana Dorm 2
  addWall(level1Group, 10.42, 10.90, 0.00, 0.15);
  addWindowSegment(level1Group, 10.90, 12.88, 0.00, 0.15, 0.92, WALL_H, 2); // Ventana Dorm 3
  addWall(level1Group, 12.88, 13.95, 0.00, 0.15); // Muro detrás clóset Oeste Dorm 1
  addWindowSegment(level1Group, 13.95, 16.10, 0.00, 0.15, 0.92, WALL_H, 2); // Ventana Dorm Principal
  addWall(level1Group, 16.10, 16.61, 0.00, 0.15);

  // Tabiques interiores N1 + Puertas 90° (MEDIDAS CAD 1:1 EXACTAS: 2.09 + 0.55 + 0.12 + 2.02 + 0.12 + 1.00 = 5.90 m!)
  addWall(level1Group, 5.71, 5.83, 0.15, 2.14); // Cocina | Sala (vano puerta 2.14..3.00 = 0.86 m)
  addDoor(level1Group, 5.83, 2.98, 0.84, 0);    // Puerta Cocina abierta 90° hacia adentro pegada al muro Sur Cocina
  addWall(level1Group, 5.71, 8.25, 3.00, 3.12); // Muro Sur Cocina / Norte Escalera
  addWall(level1Group, 8.13, 8.25, 0.15, 5.05); // Muro Este Cocina + Escalera | Dorm 2 + B-V
  // Baño Visita N1 (1.43 × 1.51 m: x = 8.25..9.68, z = 3.42..4.93) — SIN DUCHA
  addWall(level1Group, 8.25, 9.80, 3.30, 3.42); // Norte B-V (respaldo clóset Dorm 2)
  addWall(level1Group, 8.25, 8.75, 3.42, 4.12); // Ducto NW B-V
  addWall(level1Group, 8.25, 8.95, 4.93, 5.05); // Sur B-V tramo Oeste (vano puerta 8.95..9.68 = 0.73 m)
  addWall(level1Group, 9.68, 9.80, 2.75, 5.05); // Este B-V continuo cerrando lateral Clóset Dorm 2 (z=2.75..5.05 exacto acotado!)
  addDoor(level1Group, 9.64, 4.98, 0.71, Math.PI / 2); // Puerta B-V abierta 90° Norte libre de zócalo!
  // Separación Dorm 2 | Dorm 3 (termina en z=3.55 ALINEADO 1:1 con jamba Oeste de Baño 2!) + Puertas 0.80 m simétricas
  addWall(level1Group, 10.60, 10.72, 0.15, 3.55);
  addDoor(level1Group, 10.562, 3.55, 0.78, Math.PI / 2); // Puerta Dorm 2 (vano 9.80..10.60, libre de zócalo!)
  addDoor(level1Group, 10.758, 3.55, 0.78, Math.PI / 2); // Puerta Dorm 3 (vano 10.72..11.52, libre de zócalo!)
  // Baño Secundario B-2 (1.40 × 2.02 m EXACTO CAD: x = 11.64..13.04, z = 2.91..4.93) — COMPLETO CON DUCHA
  addWall(level1Group, 11.52, 13.16, 2.79, 2.91); // Norte B-2 (respaldo clóset Dorm 3)
  addWall(level1Group, 11.52, 11.64, 2.24, 3.55); // Oeste B-2 continuo cerrando lateral Clóset Dorm 3 + jamba puerta z=3.55!
  addWall(level1Group, 11.52, 12.10, 4.21, 5.05); // Ducto SW B-2 (vano puerta B-2 z=3.55..4.21 = 0.66 m exacto!)
  addWall(level1Group, 11.52, 13.71, 4.93, 5.05); // Sur B-2 + remate Sur Clóset Dorm Principal (exacto acotado!)
  addWall(level1Group, 13.04, 13.16, 0.15, 5.21); // Muro Este Dorm 3 + B-2 | Dorm Principal + mocheta Sur z=5.05..5.21 para puerta!
  addDoor(level1Group, 11.64, 4.18, 0.64, 0);     // Puerta B-2 delante del ducto (z=4.18), 100% libre y ADELANTE de la mampara (z=4.29)!
  // Puerta ingreso Dorm Principal en Pasillo Sur (vano z=5.21..6.05, bisagra libre de zócalo Sur!)
  addDoor(level1Group, 13.16, 6.005, 0.82, 0);
  // Baño Principal B-P (x = 14.80..16.36, z = 4.25..6.05 -> deja ingreso amplio de 0.97 m entre clóset x=13.71 y muro Oeste B-P x=14.68!)
  addWall(level1Group, 14.68, 16.36, 4.13, 4.25); // Norte B-P
  addWall(level1Group, 14.68, 14.80, 4.13, 5.28); // Oeste B-P (vano puerta 5.28..6.05 = 0.77 m)
  addDoor(level1Group, 14.68, 5.995, 0.72, 0);    // Puerta B-P bisagra muro Sur libre de enchape Sur (z=6.034)!

  // Clósets N1 (Melamina Blanca 18mm + tiradores de aluminio 3D reales — Memoria MIAMI)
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
  addClosetMIAMI(level1Group, 8.25, 9.68, 2.75, 3.30, "-Z", 3, 2.30);  // Clóset Dorm 2 (3 puertas)
  addClosetMIAMI(level1Group, 11.64, 13.04, 2.24, 2.79, "-Z", 3, 2.30);// Clóset Dorm 3 (3 puertas)
  addClosetMIAMI(level1Group, 13.16, 13.71, 0.15, 4.93, "+X", 6, 2.30);// Clóset Dorm Principal (6 puertas)

  // Baños N1
  // B-V N1 (SIN DUCHA · paredes pintadas blanco + bowl sobreponer + grifería alta + inodoro pegado a muro Norte z=3.42)
  addDetailedVanity(level1Group, 8.48, 4.52, 0.62, Math.PI / 2, true); // Respaldado muro Oeste, mirando +X
  addDetailedToilet(level1Group, 9.22, 3.725, 0);                      // Tanque 100% pegado muro Norte z=3.42, frente Sur

  // B-2 (COMPLETO 1.40 × 2.02 m · enchape 30×60 + ducha SE + ovalín NW + inodoro NE)
  addWallTilePanel(level1Group, 11.64, 13.04, 0.02, WALL_H - 0.04, 2.91, 2.926, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 13.024, 13.04, 0.02, WALL_H - 0.04, 2.91, 4.93, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 12.10, 13.04, 0.02, WALL_H - 0.04, 4.914, 4.93, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 12.10, 12.116, 0.02, WALL_H - 0.04, 4.21, 4.93, mats.bathWallTile, 1.20, 1.20);
  addDetailedVanity(level1Group, 12.00, 3.15, 0.66, 0, false);          // Respaldado muro Norte z=2.91, frente Sur
  addDetailedToilet(level1Group, 12.70, 3.24, 0);                       // Tanque 100% libre frente a enchape Norte z=2.926
  addBox(level1Group, 12.10, 13.04, 0.016, 0.095, 4.25, 4.33, mats.greyTile); // Sardinel ducha DETRÁS de la puerta (z=4.25..4.33!)
  addDetailedShowerZ(level1Group, 4.29, 12.11, 13.03, 13.02, 4.61, "east");   // Mampara z=4.29 -> 11 cm DETRÁS de puerta z=4.18 (CERO choque!)

  // B-P (COMPLETO · enchape 30×60 + DUCHA CUADRADA EN L 0.86 × 0.90 m + ovalín NW + inodoro SE)
  addWallTilePanel(level1Group, 14.80, 16.36, 0.02, WALL_H - 0.04, 4.25, 4.266, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 16.344, 16.36, 0.02, WALL_H - 0.04, 4.25, 6.05, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 14.80, 16.36, 0.02, WALL_H - 0.04, 6.034, 6.05, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 14.80, 14.816, 0.02, WALL_H - 0.04, 4.25, 5.28, mats.bathWallTile, 1.20, 1.20);
  addDetailedVanity(level1Group, 15.16, 4.50, 0.64, 0, false);          // Ovalín NW libre de enchapes Oeste/Norte
  // Sardinel cuadrado en L (Oeste x=15.46..15.54 + Sur z=5.11..5.19) + Mampara Cuadrada 0.86 × 0.90 m (1:1 acotado!)
  addBox(level1Group, 15.46, 15.54, 0.016, 0.095, 4.25, 5.19, mats.greyTile); // Sardinel Oeste ducha B-P
  addBox(level1Group, 15.46, 16.36, 0.016, 0.095, 5.11, 5.19, mats.greyTile); // Sardinel Sur ducha B-P
  addDetailedSquareShowerL(level1Group, 15.50, 4.25, 16.36, 5.15, "east");    // Mampara cuadrada 90° (Oeste + Sur)
  addDetailedToilet(level1Group, 16.05, 5.68, -Math.PI / 2);                  // Tanque muro Este, libre 34 cm de la ducha!

  // Cocina N1 en U (x = 5.83..8.13, z = 0.15..3.00): Poza Inox Norte + Encimera Gas/Campana Este + Nicho MW Oeste + Refri Negra SE
  // Tramo Norte (Poza Inox 3D + Cuello Cisne Cromada bajo ventana Norte)
  addLowerCabinetRow(level1Group, 5.84, 8.12, 0.16, 0.76, 0.015, 0.86, "+Z", 4, -1, 0.20);
  addBox(level1Group, 5.84, 6.76, 0.86, 0.90, 0.16, 0.78, mats.quartz);
  addBox(level1Group, 7.20, 8.12, 0.86, 0.90, 0.16, 0.78, mats.quartz);
  addBox(level1Group, 6.76, 7.20, 0.86, 0.90, 0.16, 0.28, mats.quartz);
  addBox(level1Group, 6.76, 7.20, 0.86, 0.90, 0.64, 0.78, mats.quartz);
  addLavaderoInox3D(level1Group, 6.98, 0.46, 0.90, 0, 0.48, 0.40, 0.17);
  // Tramo Oeste (Mostrador + Salpicadero + Nicho Microondas Línea Negra + Altos al techo)
  addLowerCabinetRow(level1Group, 5.84, 6.44, 0.76, 2.02, 0.015, 0.86, "+X", 3, -1);
  addBox(level1Group, 5.84, 6.46, 0.86, 0.90, 0.76, 2.04, mats.quartz);
  addWallTilePanel(level1Group, 5.83, 5.852, 0.90, 1.62, 0.76, 2.02, mats.subwayTile, 0.81, 0.856);
  addUpperCabinetRow(level1Group, 5.84, 6.18, 0.76, 1.32, 1.56, WALL_H - 0.035, "+X", 2);
  addNichoMicroondas3D(level1Group, 5.84, 6.20, 1.32, 2.02, 1.56, WALL_H - 0.035, "+X");
  addBox(level1Group, 5.84, 6.12, 1.545, 1.56, 0.78, 2.00, mats.warmLed);
  // Tramo Este (Encimera a Gas FDV Black 60 + Campana FDV Class 60 + Altos al techo + Refri Negra SE SIN mueble alto encima)
  addLowerCabinetRow(level1Group, 7.52, 8.12, 0.76, 2.16, 0.015, 0.86, "-X", 3, 2);
  addBox(level1Group, 7.50, 8.12, 0.86, 0.90, 0.76, 2.18, mats.quartz);
  addWallTilePanel(level1Group, 8.108, 8.13, 0.90, 1.62, 0.76, 2.16, mats.subwayTile, 0.81, 0.856);
  addEncimeraGasFDV60(level1Group, 7.81, 1.48, 0.90, -Math.PI / 2);
  addUpperCabinetRow(level1Group, 7.78, 8.12, 0.76, 1.18, 1.56, WALL_H - 0.035, "-X", 1);
  addUpperCabinetRow(level1Group, 7.78, 8.12, 1.18, 1.78, 1.70, WALL_H - 0.035, "-X", 2); // Sobre Campana FDV Class 60
  addUpperCabinetRow(level1Group, 7.78, 8.12, 1.78, 2.16, 1.56, WALL_H - 0.035, "-X", 1);
  addCampanaFDVClass60(level1Group, 8.12, 1.48, 1.56, -Math.PI / 2);
  addBox(level1Group, 7.86, 8.12, 1.545, 1.56, 0.78, 1.16, mats.warmLed);
  addBox(level1Group, 7.86, 8.12, 1.545, 1.56, 1.80, 2.14, mats.warmLed);
  // Refrigeradora Línea Negra SE (z = 2.22..2.94, mirando -X Oeste, CERO mueble alto encima)
  addRefriNegra3D(level1Group, 7.79, 2.58, -Math.PI / 2, 0.70, 1.80, 0.64);

  // ESCALERA EN U N1 -> N2 (x = 6.20..8.13, z = 3.12..5.02) — 14 peldaños macizos con pasos de roble; paso 15 desembarca en N2 Pasillo Sur z=5.02!
  const stepH = FLOOR2_Y / 15;
  // Tramo 1 (Oeste x = 6.22..7.12, sube hacia Norte -Z desde z = 5.02 hasta 3.77)
  for (let s = 0; s < 5; s++) {
    const z1 = 5.02 - s * 0.25, z0 = z1 - 0.25;
    const yTop = (s + 1) * stepH;
    addBox(level1Group, 6.22, 7.12, 0.00, yTop - 0.035, z0, z1, mats.wallBody);
    addBox(level1Group, 6.22, 7.12, yTop - 0.035, yTop, z0 - 0.015, z1, mats.oakWood);
  }
  // Giro / Descanso Norte (4 pasos en U: s = 5, 6, 7, 8)
  const turnSteps = [
    [6.22, 7.12, 3.45, 3.77, 6],
    [6.22, 7.12, 3.14, 3.45, 7],
    [7.14, 8.11, 3.14, 3.45, 8],
    [7.14, 8.11, 3.45, 3.77, 9],
  ];
  for (const [xa, xb, za, zb, idx] of turnSteps) {
    const yTop = idx * stepH;
    addBox(level1Group, xa, xb, Math.max(0, yTop - 0.36), yTop - 0.035, za, zb, mats.wallBody);
    addBox(level1Group, xa, xb, yTop - 0.035, yTop, za, zb, mats.oakWood);
  }
  // Tramo 2 (Este x = 7.14..8.11, vuelve hacia Sur +Z desde z = 3.77 hasta 5.02 -> desembarco N2!)
  for (let k = 0; k < 5; k++) {
    const idx = 10 + k;
    const z0 = 3.77 + k * 0.25, z1 = z0 + 0.25;
    const yTop = idx * stepH;
    addBox(level1Group, 7.14, 8.11, yTop - 0.34, yTop - 0.035, z0, z1, mats.wallBody);
    addBox(level1Group, 7.14, 8.11, yTop - 0.035, yTop, z0, z1 + 0.015, mats.oakWood);
  }

  // Dormitorios N1 (100% dentro de muros y veladores hacia lado interior Sur)
  // Dorm 2 (x = 8.25..10.60, z = 0.15..2.88): cama respaldada muro Oeste x=8.25, velador lado Sur ("right" con rotY=-PI/2)
  addDetailedBed(level1Group, 9.34, 1.00, 1.18, 1.92, -Math.PI / 2, "right");
  // Dorm 3 (x = 10.72..13.04, z = 0.15..2.33): cama respaldada muro Este x=13.04, velador lado Sur ("left" con rotY=+PI/2)
  addDetailedBed(level1Group, 11.96, 0.98, 1.16, 1.92, Math.PI / 2, "left");
  // Dorm Principal (x = 13.71..16.36, z = 0.15..4.13): cama Queen respaldada frente a zócalo Este + 2 veladores
  addBox(level1Group, 14.12, 16.24, 0.015, 0.024, 0.85, 3.45, mats.rug);
  addDetailedBed(level1Group, 15.30, 2.15, 1.62, 2.02, Math.PI / 2, "both");

  // Sala - Comedor N1 (x = 2.30..5.71, z = 0.15..6.05)
  addBox(level1Group, 3.15, 5.45, 0.015, 0.024, 0.35, 2.85, mats.rug);
  // Sofá 3 cuerpos respaldado al Norte (z=0.58) mirando +Z Sur (rotY = Math.PI -> respaldo en -Z Norte, asiento +Z Sur!)
  addDetailedSofa(level1Group, 4.30, 0.72, 2.12, 0.84, Math.PI);
  addDetailedCoffeeTable(level1Group, 4.30, 1.88, 0.52, 0.28, 0.36);
  addDetailedArmchair(level1Group, 3.25, 2.48, -Math.PI * 0.33, mats.fabricCream); // Mira NE hacia mesa centro y sofá
  // Comedor redondo 4 sillas Sur (cada silla mirando 100% al centro de la mesa!)
  const dtX = 4.22, dtZ = 4.52;
  const dTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.045, 28), mats.oakWood);
  dTop.position.set(px(dtX), 0.76, pz(dtZ)); level1Group.add(dTop);
  const dPed = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.24, 0.74, 18), mats.walnutWood);
  dPed.position.set(px(dtX), 0.37, pz(dtZ)); level1Group.add(dPed);
  addDetailedDiningChair(level1Group, dtX - 0.50, dtZ - 0.50, -Math.PI * 0.75); // NW -> mira SE
  addDetailedDiningChair(level1Group, dtX + 0.50, dtZ - 0.50,  Math.PI * 0.75); // NE -> mira SW
  addDetailedDiningChair(level1Group, dtX - 0.50, dtZ + 0.50, -Math.PI * 0.25); // SW -> mira NE
  addDetailedDiningChair(level1Group, dtX + 0.50, dtZ + 0.50,  Math.PI * 0.25); // SE -> mira NW
  addDetailedPlant(level1Group, 2.75, 5.56, 0.78, 0.02);

  // Zócalos N1 (1.2 cm, 100% pegados a muro, CERO cruces de puertas, pasadizos o escalera)
  addZocalo(level1Group, 2.30, 14.68, 6.038, 6.05, 0.07, mats.zocaloSPC);   // Sur Pasillo completo (hasta vano B-P x=14.68)
  addZocalo(level1Group, 2.30, 2.312, 3.18, 6.05, 0.07, mats.zocaloSPC);    // Oeste Sala (después puerta Cedro)
  addZocalo(level1Group, 5.698, 5.71, 0.15, 2.14, 0.07, mats.zocaloSPC);    // Este Sala (muro Cocina)
  addZocalo(level1Group, 5.71, 6.20, 3.12, 3.132, 0.07, mats.zocaloSPC);    // Sur Cocina (tramo libre Oeste escalera)
  addZocalo(level1Group, 8.25, 8.95, 5.05, 5.062, 0.07, mats.zocaloSPC);    // Exterior Sur B-V (respeta puerta)
  addZocalo(level1Group, 9.80, 9.812, 3.55, 5.05, 0.07, mats.zocaloSPC);    // Exterior Este B-V en Hall
  addZocalo(level1Group, 11.508, 11.52, 4.21, 5.05, 0.07, mats.zocaloSPC);  // Exterior Oeste ducto B-2 en Hall (respeta puerta B-2)
  addZocalo(level1Group, 11.52, 13.04, 5.05, 5.062, 0.07, mats.zocaloSPC);  // Exterior Sur B-2 en Pasillo
  addZocalo(level1Group, 16.348, 16.36, 0.15, 4.13, 0.07, mats.zocaloSPC);  // Este Dorm Principal
  addZocalo(level1Group, 14.68, 16.36, 4.118, 4.13, 0.07, mats.zocaloSPC);  // Sur Dorm Principal SOLO contra muro Norte B-P (14.68..16.36 — CERO cruce pasadizo!)
  addZocalo(level1Group, 14.668, 14.68, 4.13, 5.28, 0.07, mats.zocaloSPC);  // Exterior Oeste B-P (hasta jamba puerta B-P)
  addZocalo(level1Group, 8.25, 8.262, 0.15, 2.75, 0.07, mats.zocaloSPC);    // Oeste Dorm 2 (hasta clóset)
  addZocalo(level1Group, 10.588, 10.60, 0.15, 3.55, 0.07, mats.zocaloSPC);  // Este Dorm 2 (hasta fin tabique z=3.55)
  addZocalo(level1Group, 10.72, 10.732, 0.15, 3.55, 0.07, mats.zocaloSPC);  // Oeste Dorm 3 (hasta fin tabique z=3.55)
  addZocalo(level1Group, 13.028, 13.04, 0.15, 2.24, 0.07, mats.zocaloSPC);  // Este Dorm 3 (hasta clóset)
  // Zócalos cerámicos 10 cm en B-V N1
  addZocalo(level1Group, 8.75, 9.68, 3.42, 3.432, 0.10, mats.zocaloGris);
  addZocalo(level1Group, 9.668, 9.68, 3.42, 4.93, 0.10, mats.zocaloGris);
  addZocalo(level1Group, 8.25, 8.95, 4.918, 4.93, 0.10, mats.zocaloGris);

  // =========================================================================
  // NIVEL 2 — AZOTEA (x = 2.05..16.61, z = 0.00..6.25, APILADA 1:1 SOBRE N1)
  // =========================================================================
  // Losa estructural N2 DIVIDIDA alrededor del hueco de escalera (x=6.20..8.13, z=3.12..5.02 — CERO LOSA EN HUECO!)
  addBox(level2Group, 2.05, 16.61, -0.14, 0.00, 0.00, 3.12, mats.slabEdge); // Franja Norte
  addBox(level2Group, 2.05, 6.20,  -0.14, 0.00, 3.12, 6.25, mats.slabEdge); // Oeste (Estar)
  addBox(level2Group, 6.20, 8.13,  -0.14, 0.00, 5.02, 6.25, mats.slabEdge); // Sur (Pasillo desembarco escalera)
  addBox(level2Group, 8.13, 16.61, -0.14, 0.00, 3.12, 6.25, mats.slabEdge); // Este (B-V N2 + Lavandería + Jardín)

  // Piso 100% Porcelanato Gris 60x60 en TODA la Azotea techada y abierta (Terraza + Estar + B-V N2 + Lavandería + Pasillo) — CERO PORCELANATO EN HUECO ESCALERA!
  addFloorBox(level2Group, 2.30, 10.52, 0.00, 0.015, 0.75, 3.00, mats.greyTile, 2.40, 2.40);  // Terraza Norte (para en z=3.00 antes del muro!)
  addFloorBox(level2Group, 2.30, 6.18,  0.00, 0.015, 3.12, 6.05, mats.greyTile, 2.40, 2.40);  // Sala de Estar (100% Porcelanato Gris!)
  addFloorBox(level2Group, 6.18, 8.25,  0.00, 0.015, 5.02, 6.05, mats.greyTile, 2.40, 2.40);  // Pasillo desembarco escalera
  addFloorBox(level2Group, 8.25, 10.60, 0.00, 0.015, 3.12, 6.05, mats.greyTile, 2.40, 2.40);  // B-V N2 + Pasillo (libre de muros!)
  addFloorBox(level2Group, 10.72, 12.02, 0.00, 0.015, 4.42, 6.05, mats.greyTile, 2.40, 2.40); // Ingreso Lavandería (receso 1.30 m cerrado al Norte!)
  addFloorBox(level2Group, 12.02, 14.54, 0.00, 0.015, 3.54, 6.05, mats.greyTile, 2.40, 2.40); // Lavandería principal (2.12+ m)
  addBox(level2Group, 13.08, 13.20, 0.015, 0.020, 5.10, 5.22, mats.chrome);                   // Sumidero agua de lluvias Lavandería

  // Muros perimetrales N2 (Oeste, Sur, Este H = WALL_H) + Fachada Norte continua H=0.60 alféizar + H=1.20 baranda cristal templado
  addWall(level2Group, 2.05, 2.30, 0.00, 6.25);  // Oeste Azotea
  addWall(level2Group, 2.05, 16.61, 6.05, 6.25); // Sur Azotea
  addWall(level2Group, 16.36, 16.61, 0.00, 6.25); // Este Azotea

  // Fachada Norte N2 continua (x = 2.30..16.36): Alféizar H=0.60 + Baranda cristal templado + pasamanos inox H=1.20 m (CERO TRAMOS FALTANTES!)
  addWall(level2Group, 2.30, 16.36, 0.00, 0.15, 0.60, 0);
  addBox(level2Group, 2.30, 16.36, 0.60, 1.18, 0.06, 0.09, mats.glass);
  addBox(level2Group, 2.30, 16.36, 1.17, 1.22, 0.045, 0.105, mats.chrome);
  for (let pxPost = 2.30; pxPost <= 16.36; pxPost += 1.406) {
    addBox(level2Group, pxPost - 0.022, pxPost + 0.022, 0.60, 1.20, 0.045, 0.105, mats.chrome);
  }

  // Áreas Verdes N2 ENCAJONADAS EN MURO JARDINERA H = 0.30 m (Césped fotorrealista y=0.24 m + arbustos B-504)
  // 1) Jardinera Norte continua (x = 2.30..16.36, z = 0.15..0.63) + muro encajonado 30 cm frente Terraza
  addFloorBox(level2Group, 2.30, 16.36, 0.00, 0.24, 0.15, 0.63, mats.grass, 2.60, 2.60);
  addWall(level2Group, 2.30, 10.64, 0.63, 0.75, 0.30, 0); // Muro jardinera 30 cm frente Terraza
  // 2) Gran Jardín NE (respeta cierre completo de Lavandería z=4.30 en tramo 1.30m y z=3.42 en tramo 2.12m!)
  addFloorBox(level2Group, 10.64, 16.36, 0.00, 0.24, 0.63, 2.36, mats.grass, 2.60, 2.60); // Franja Norte NE
  addFloorBox(level2Group, 10.64, 14.54, 0.00, 0.24, 2.36, 3.42, mats.grass, 2.60, 2.60); // Zona central NE sobre Lavandería
  addFloorBox(level2Group, 10.72, 11.90, 0.00, 0.24, 3.42, 4.30, mats.grass, 2.60, 2.60); // Receso 1.30x0.92 m sobre ingreso Lavandería
  addWall(level2Group, 10.52, 10.64, 0.63, 3.12, 0.30, 0); // Muro jardinera 30 cm Oeste Jardín NE (separa Terraza)
  // 3) Área Verde Este 1.70 × 3.69 m (encajonada con sardinel 30 cm hacia Lavandería + MUROS COMPLETOS H = 2.50 m cerrando el norte 1.09 m + 1.82 m!)
  addFloorBox(level2Group, 14.66, 16.36, 0.00, 0.24, 2.48, 6.05, mats.grass, 2.60, 2.60);
  addWall(level2Group, 14.54, 14.66, 3.54, 6.05, 0.30, 0);   // Sardinel jardinera 30 cm entre Lavandería y Área Verde Este
  addWall(level2Group, 14.54, 14.66, 2.36, 3.54, WALL_H, 0); // MURO COMPLETO H=2.50 m quiebre 1.09 m Norte
  addWall(level2Group, 14.54, 16.36, 2.36, 2.48, WALL_H, 0); // MURO COMPLETO H=2.50 m cierre Norte 1.82 m hasta muro Este!
  // Arbustos y palmeras ornamentales sobre el césped (yBase = 0.24 m)
  addGardenShrub(level2Group, 3.85, 0.39, 0.66, 0.24);
  addGardenShrub(level2Group, 8.65, 0.39, 0.66, 0.24);
  addGardenShrub(level2Group, 11.85, 1.45, 1.05, 0.24);
  addGardenShrub(level2Group, 14.85, 1.35, 1.12, 0.24);
  addGardenShrub(level2Group, 13.10, 2.55, 0.96, 0.24);
  addGardenShrub(level2Group, 15.52, 3.45, 0.96, 0.24);
  addGardenShrub(level2Group, 15.52, 5.20, 1.04, 0.24);

  // Mampara Sistema Nova Sala de Estar N2 (x = 2.30..6.20, z = 2.94..3.06) abriendo hacia Terraza
  addWindowSegment(level2Group, 2.30, 6.20, 2.94, 3.06, 0.04, WALL_H, 3);

  // HUECO DE ESCALERA N2 (x = 6.20..8.13, z = 3.12..5.02) — BARANDA DE VIDRIO EN L EN N2 + DESEMBARCO SUR-ESTE 100% ABIERTO!
  addWall(level2Group, 6.14, 8.25, 3.00, 3.12); // Muro Norte sólido sobre escalera (separa Terraza)
  addWall(level2Group, 8.13, 8.25, 3.00, 5.02); // Muro Este sólido (tabique B-V N2)
  // Baranda cristal templado H = 1.02 m en Lado Oeste (x = 6.20, z = 3.12..5.02) + Tramo Sur-Oeste (z = 5.02, x = 6.20..7.14)
  addBox(level2Group, 6.185, 6.215, 0.015, 1.00, 3.12, 5.02, mats.glass);   // Vidrio Oeste
  addBox(level2Group, 6.175, 6.225, 0.99, 1.03, 3.12, 5.04, mats.chrome);   // Pasamanos Oeste
  addBox(level2Group, 6.175, 6.225, 0.015, 1.02, 3.12, 3.16, mats.chrome);  // Poste NW
  addBox(level2Group, 6.175, 6.225, 0.015, 1.02, 4.05, 4.09, mats.chrome);  // Poste medio Oeste
  addBox(level2Group, 6.175, 6.225, 0.015, 1.02, 4.99, 5.04, mats.chrome);  // Poste esquina SW (intersección 90°)
  // Tramo Sur-Oeste protegiendo caída sobre Tramo 1 (x = 6.20..7.14); x = 7.14..8.13 QUEDA 100% ABIERTO para desembarco!
  addBox(level2Group, 6.20, 7.14, 0.015, 1.00, 5.005, 5.035, mats.glass);   // Vidrio Sur-Oeste
  addBox(level2Group, 6.20, 7.15, 0.99, 1.03, 4.995, 5.045, mats.chrome);   // Pasamanos Sur-Oeste
  addBox(level2Group, 7.11, 7.16, 0.015, 1.02, 4.995, 5.045, mats.chrome);  // Poste término baranda en centro (x=7.14)

  // Baño Vis N2 COMPLETO 1:1 ACOTADO (2.35 × 1.51 m: ducha Este con doble mampara + enchape 30×60 + mocheta Sur para puerta Lavandería!)
  addWall(level2Group, 8.25, 10.72, 3.00, 3.12); // Muro Norte B-V N2
  addWall(level2Group, 8.25, 8.75, 3.12, 3.92);  // Ducto NW B-V N2
  addWall(level2Group, 8.25, 9.02, 4.90, 5.02);  // Sur B-V N2 tramo Oeste (vano puerta x=9.02..9.74)
  addWall(level2Group, 9.74, 10.72, 4.90, 5.02); // Sur B-V N2 tramo Este (cierra ducha)
  addWall(level2Group, 10.60, 10.72, 3.00, 5.02); // Este B-V N2
  addWall(level2Group, 9.92, 10.04, 5.02, 5.26); // Mocheta sobresaliente hacia Sur para recibir puerta de Lavandería (exacto acotado!)
  addDoor(level2Group, 9.72, 4.90, 0.70, Math.PI / 2); // Puerta B-V N2 abre 90° hacia el lado de la ducha!
  // Enchape 30×60 paredes Baño N2 + Sardinel + Ducha doble mampara Este + Ovalín + Inodoro
  addWallTilePanel(level2Group, 8.75, 10.60, 0.02, WALL_H - 0.04, 3.12, 3.136, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level2Group, 10.584, 10.60, 0.02, WALL_H - 0.04, 3.12, 4.90, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level2Group, 9.74, 10.60, 0.02, WALL_H - 0.04, 4.884, 4.90, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level2Group, 8.25, 8.266, 0.02, WALL_H - 0.04, 3.92, 4.90, mats.bathWallTile, 1.20, 1.20);
  addBox(level2Group, 9.74, 9.82, 0.016, 0.095, 3.12, 4.90, mats.greyTile); // Sardinel ducha Este B-V N2
  addDetailedShowerCorner(level2Group, 9.78, 3.13, 4.89, 10.58, 4.00, "east"); // Doble mampara + regadera muro Este
  addDetailedVanity(level2Group, 8.51, 4.42, 0.68, Math.PI / 2, false); // Ovalín empotrado libre de enchape Oeste
  addDetailedToilet(level2Group, 9.26, 3.45, 0);                        // Tanque libre frente a enchape Norte z=3.136

  // LAVANDERÍA N2 100% CERRADA AL NORTE SEGÚN ACOTADO CAD (muros H = 2.50 m completos + puerta ingreso desde Pasillo!)
  // Tramo 1: Muro Norte de cierre sobre nicho terma (x = 10.72..12.02 [1.30 m], z = 4.30..4.42, H = 2.49 m — CERO HUECO!)
  addWall(level2Group, 10.72, 12.02, 4.30, 4.42, WALL_H, 0);
  // Tramo 2: Quiebre vertical 0.92 m hacia Norte (x = 11.90..12.02, z = 3.42..4.42, H = 2.49 m)
  addWall(level2Group, 11.90, 12.02, 3.42, 4.42, WALL_H, 0);
  // Tramo 3: Muro Norte de fondo detrás lavadora y lavarropa (x = 11.90..14.66 [2.12+ m], z = 3.42..3.54, H = 2.49 m)
  addWall(level2Group, 11.90, 14.66, 3.42, 3.54, WALL_H, 0);
  // Ducto Oeste Lavandería (junto a nicho terma, x = 11.42..12.02, z = 4.42..5.02)
  addWall(level2Group, 11.42, 12.02, 4.42, 5.02, WALL_H, 0);
  // Puerta de ingreso a Lavandería desde Pasillo (bisagra libre de zócalo Sur!)
  addDoor(level2Group, 9.98, 6.005, 0.78, Math.PI);
  // 1 Lavadora (Oeste, contra muro Norte z=3.54, tambor mirando Sur +Z)
  addBox(level2Group, 12.15, 12.79, 0.02, 0.86, 3.56, 4.18, mats.darkFrame);
  const wDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.04, 18), mats.blackGlass);
  wDrum.rotation.x = Math.PI / 2; wDrum.position.set(px(12.47), 0.48, pz(4.19)); level2Group.add(wDrum);
  const wRing = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.02, 8, 20), mats.chrome);
  wRing.position.set(px(12.47), 0.48, pz(4.20)); level2Group.add(wRing);
  // Lavarropa Trébol Amazonas 2.0 Blanco (Este, respaldado en muro Norte z=3.54, mirando Sur +Z)
  addLavarropaAmazonas3D(level2Group, 13.45, 3.84, 0);

  // Mobiliario Sala de Estar N2 (x = 2.30..6.20, z = 3.06..6.05 — 100% Porcelanato Gris 60x60)
  addBox(level2Group, 2.85, 5.55, 0.016, 0.025, 3.45, 5.80, mats.rug);
  // Sofá 3 cuerpos respaldado al muro Sur (z=5.62) mirando Norte -Z (rotY = 0 -> respaldo +Z Sur, asiento -Z Norte!)
  addDetailedSofa(level2Group, 4.32, 5.52, 2.15, 0.84, 0);
  addDetailedCoffeeTable(level2Group, 4.32, 4.46, 0.52, 0.28, 0.36);
  addDetailedArmchair(level2Group, 3.06, 4.22, -Math.PI * 0.65, mats.fabricCream);
  addDetailedPlant(level2Group, 2.68, 5.58, 0.72, 0.02);

  // Mobiliario Terraza N2 (x = 2.30..10.60, z = 0.72..2.94) — Lounge + Kamado + Comedor Exterior
  addDetailedSofa(level2Group, 4.55, 1.38, 2.10, 0.80, Math.PI, mats.oakWood, mats.fabricWarm);
  addBox(level2Group, 4.00, 5.10, 0.02, 0.36, 1.98, 2.48, mats.oakWood);
  addKamado3D(level2Group, 6.88, 1.32);
  // Comedor Exterior 4 sillas
  addBox(level2Group, 8.42, 9.62, 0.73, 0.77, 1.25, 2.25, mats.oakWood);
  for (const sx of [8.50, 9.54]) for (const sz of [1.33, 2.17]) addBox(level2Group, sx - 0.03, sx + 0.03, 0.02, 0.73, sz - 0.03, sz + 0.03, mats.darkWood);
  addDetailedDiningChair(level2Group, 9.02, 1.00, Math.PI);
  addDetailedDiningChair(level2Group, 9.02, 2.50, 0);
  addDetailedDiningChair(level2Group, 8.12, 1.75, -Math.PI / 2);
  addDetailedDiningChair(level2Group, 9.92, 1.75,  Math.PI / 2);
  addDetailedPlant(level2Group, 2.75, 1.15, 0.78, 0.02);

  // Zócalos N2 (Cerámico Gris h = 10 cm, 1.2 cm espesor, pegados a muros sólidos sin cruzar puertas)
  addZocalo(level2Group, 2.30, 14.58, 6.038, 6.05, 0.10, mats.zocaloGris);  // Sur Estar + Pasillo + Lavandería
  addZocalo(level2Group, 2.30, 2.312, 0.72, 6.05, 0.10, mats.zocaloGris);   // Oeste Terraza + Estar
  addZocalo(level2Group, 8.25, 9.02, 5.02, 5.032, 0.10, mats.zocaloGris);   // Exterior Sur B-V N2 tramo Oeste
  addZocalo(level2Group, 10.04, 10.72, 5.02, 5.032, 0.10, mats.zocaloGris); // Exterior Sur B-V N2 tramo Este (desde mocheta)
  addZocalo(level2Group, 10.72, 11.42, 4.42, 4.432, 0.10, mats.zocaloGris); // Interior Norte nicho terma Lavandería
  addZocalo(level2Group, 12.02, 14.54, 3.54, 3.552, 0.10, mats.zocaloGris); // Interior Norte Lavandería (Baño N2 lleva enchape 30x60 sin zócalo sobrepuesto)

  // Techo traslúcido opcional sobre área techada N2 (Estar + B-V N2)
  addBox(roofGroup, 2.05, 10.72, WALL_H + 0.01, WALL_H + 0.09, 2.94, 6.25, mats.roofGlass);

  // =========================================================================
  // RÓTULOS DE AMBIENTES (COTAS CAD N1 & N2)
  // =========================================================================
  const l1 = [
    ["ASCENSOR TK", "Directo N1", 1.15, 1.85, 1.12],
    ["SALA - COMEDOR", "5.90 × 3.55 m", 4.10, 1.85, 3.10],
    ["COCINA FDV", "2.80 × 2.25 m", 6.98, 1.85, 1.55],
    ["DORM. 2", "2.55 × 2.30 m", 9.42, 1.75, 1.55],
    ["BAÑO VISITA N1", "1.50 × 1.40 m", 9.02, 1.75, 4.25],
    ["DORM. 3", "2.05 × 2.30 m", 11.88, 1.75, 1.35],
    ["BAÑO 2", "2.00 × 1.35 m", 12.22, 1.75, 3.95],
    ["DORM. PRINCIPAL", "3.95 × 2.70 m", 15.05, 1.75, 2.15],
    ["BAÑO PRINCIPAL", "1.75 × 1.70 m", 15.42, 1.75, 5.15],
  ];
  for (const [t, d, lx, ly, lz] of l1) {
    const sp = makeRoomLabelSprite(THREE, t, d); sp.position.set(px(lx), ly, pz(lz)); labels1.add(sp);
  }

  const l2 = [
    ["TERRAZA PARQUE", "8.40 × 2.20 m", 6.45, 1.85, 1.75],
    ["SALA DE ESTAR N2", "4.10 × 2.85 m", 4.25, 1.85, 4.60],
    ["BAÑO VISITA N2", "2.30 × 1.50 m", 9.42, 1.75, 4.00],
    ["LAVANDERÍA N2", "4.10 × 2.55 m", 12.85, 1.75, 4.75],
    ["JARDÍN PRIVADO", "Área Verde N2", 13.50, 1.45, 2.00],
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
    dims: { width: 16.61, mainWidth: 14.56, length: 6.25, wallHeight: WALL_H, floor2Y: FLOOR2_Y, centerX: CX, centerZ: CZ },
  };
}
