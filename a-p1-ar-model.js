import { createProFurniture } from './ar-furniture-pro.js';

// =============================================================================
// ARQUITECTURA EXACTA 1:1 - ÁREAS COMUNES TORRE A PISO 1 (A-P1) - PROYECTO MIAMI
// Geometría fiel al Plano Oficial Piso 1 (x=-6.32..15.25 -> 21.57 m · z=0.00..27.15 m)
//   - Lobby Peatonal & Recepción, Gimnasio, Coworking, Pet Spa, Escalera U + Ascensor,
//     SUM Salón Gourmet + 2 Baños Comunes, Piscina Techada, Terraza Común + Zona de Parrillas.
//   - Dpto. A-101 + su terraza privada ocultos en volumen blanco neutro #ffffff.
//   - CERO zona de juegos de niños.
// =============================================================================

const WALL_H = 2.65;
const LOW_H = 1.15;
const CX = 4.465;
const CZ = 13.575;

function buildTextures(THREE) {
  const mkTex = (w, h, drawFn, repeatX = 1, repeatY = 1) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    drawFn(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const rndFn = (seed) => {
    let s = seed;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  };

  const travSpec = {
    w: 256, h: 256, rx: 3, ry: 3,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#e6ded1";
      ctx.fillRect(0, 0, w, h);
      const r = rndFn(2201);
      for (let i = 0; i < 95; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(198,184,166,0.22)" : "rgba(255,250,242,0.24)";
        ctx.fillRect(0, r() * h, w, 1.5 + r() * 3.5);
      }
      ctx.strokeStyle = "rgba(130,118,104,0.22)";
      ctx.lineWidth = 2;
      for (let p = 0; p <= w; p += 128) {
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(w, p); ctx.stroke();
      }
    },
  };

  const marbleSpec = {
    w: 256, h: 256, rx: 2, ry: 2,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#eceae6";
      ctx.fillRect(0, 0, w, h);
      const r = rndFn(7711);
      for (let v = 0; v < 14; v++) {
        ctx.strokeStyle = v % 3 === 0 ? "rgba(118,116,112,0.28)" : "rgba(165,160,152,0.18)";
        ctx.lineWidth = 1.2 + r() * 2.5;
        ctx.beginPath();
        let x = r() * w, y = 0;
        ctx.moveTo(x, y);
        for (let k = 0; k < 6; k++) { x += (r() - 0.42) * 55; y += h / 6; ctx.lineTo(x, y); }
        ctx.stroke();
      }
    },
  };

  const slatSpec = {
    w: 256, h: 256, rx: 2, ry: 1,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#3a2c1e";
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 16) {
        ctx.fillStyle = "#bc9468";
        ctx.fillRect(x, 0, 12, h);
      }
    },
  };

  const rubberSpec = {
    w: 256, h: 256, rx: 4, ry: 4,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#33363c";
      ctx.fillRect(0, 0, w, h);
      const r = rndFn(1997);
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = i % 3 === 0 ? "rgba(180,188,198,0.12)" : "rgba(18,20,24,0.22)";
        ctx.fillRect(r() * w, r() * h, 2, 2);
      }
    },
  };

  const poolSpec = {
    w: 256, h: 256, rx: 2, ry: 2,
    draw: (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#1fa8b8"); g.addColorStop(0.5, "#27bfd0"); g.addColorStop(1, "#1691a3");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1;
      for (let p = 0; p <= w; p += 16) {
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(w, p); ctx.stroke();
      }
    },
  };

  const concreteSpec = {
    w: 256, h: 256, rx: 2, ry: 2,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#a8a39b";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(55,52,48,0.28)";
      ctx.lineWidth = 2;
      for (let y = 0; y <= h; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    },
  };

  const brickSpec = {
    w: 256, h: 256, rx: 2, ry: 2,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#a89f94";
      ctx.fillRect(0, 0, w, h);
      for (let row = 0; row < 10; row++) {
        const off = (row % 2) * 24;
        for (let col = -1; col < 6; col++) {
          ctx.fillStyle = (row + col) % 3 === 0 ? "#9e4b34" : "#b1573c";
          ctx.fillRect(col * 48 + off + 2, row * 25.6 + 2, 44, 21.6);
        }
      }
    },
  };

  const subwaySpec = {
    w: 256, h: 256, rx: 3, ry: 3,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#f7f6f2";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(175,180,186,0.58)";
      ctx.lineWidth = 2;
      const rows = 8, rh = h / rows, bw = w / 2;
      for (let i = 0; i < rows; i++) {
        const y = i * rh, off = (i % 2) * (bw * 0.5);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        for (let x = -bw; x < w + bw; x += bw) {
          ctx.beginPath(); ctx.moveTo(x + off, y); ctx.lineTo(x + off, y + rh); ctx.stroke();
        }
      }
    },
  };

  const bathTileSpec = {
    w: 256, h: 256, rx: 2, ry: 2,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#f1efea";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(170,174,180,0.48)";
      ctx.lineWidth = 2;
      for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(0, i * 64); ctx.lineTo(w, i * 64); ctx.stroke(); }
      for (let j = 0; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(j * 128, 0); ctx.lineTo(j * 128, h); ctx.stroke(); }
    },
  };

  const rugSpec = {
    w: 256, h: 256, rx: 4, ry: 4,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#dfd9cf";
      ctx.fillRect(0, 0, w, h);
    },
  };

  const toTex = (sp) => mkTex(sp.w, sp.h, sp.draw, sp.rx, sp.ry);

  function loadPhotoTex(url) {
    const tex = new THREE.TextureLoader().load(url);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  return {
    woodMap: loadPhotoTex('./tex-spc-oak-miami.jpg?v=1'),
    greyTileMap: loadPhotoTex('./tex-porcelanato-gris-60x60.jpg?v=1'),
    ivoryTileMap: loadPhotoTex('./tex-ceramico-marfil-60x60.jpg?v=1'),
    grassMap: loadPhotoTex('./tex-pasto-natural-miami.jpg?v=1'),
    travMap: toTex(travSpec),
    marbleMap: toTex(marbleSpec),
    slatMap: toTex(slatSpec),
    rubberMap: toTex(rubberSpec),
    poolMap: toTex(poolSpec),
    concreteMap: toTex(concreteSpec),
    brickMap: toTex(brickSpec),
    subwayMap: toTex(subwaySpec),
    bathWallMap: toTex(bathTileSpec),
    rugMap: toTex(rugSpec),
  };
}

function makeMaterials(THREE, texs) {
  return {
    wallBody: new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.88, metalness: 0.01 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0x4f4d49, roughness: 0.76, metalness: 0.04 }),
    slabEdge: new THREE.MeshStandardMaterial({ color: 0xd3cec4, roughness: 0.88, metalness: 0.02 }),
    woodFloor: new THREE.MeshStandardMaterial({ map: texs.woodMap, roughness: 0.58, metalness: 0.03 }),
    greyTile: new THREE.MeshStandardMaterial({ color: 0xc9cfd6, map: texs.greyTileMap, roughness: 0.50, metalness: 0.04 }),
    ivoryTile: new THREE.MeshStandardMaterial({ color: 0xeae3d6, map: texs.ivoryTileMap, roughness: 0.46, metalness: 0.03 }),
    grass: new THREE.MeshStandardMaterial({ map: texs.grassMap, roughness: 0.94, metalness: 0.0 }),
    travertine: new THREE.MeshStandardMaterial({ map: texs.travMap, roughness: 0.38, metalness: 0.04 }),
    marble: new THREE.MeshStandardMaterial({ map: texs.marbleMap, roughness: 0.24, metalness: 0.06 }),
    oakSlat: new THREE.MeshStandardMaterial({ map: texs.slatMap, roughness: 0.56, metalness: 0.04 }),
    rubber: new THREE.MeshStandardMaterial({ map: texs.rubberMap, roughness: 0.88, metalness: 0.02 }),
    poolWater: new THREE.MeshStandardMaterial({ map: texs.poolMap, roughness: 0.14, metalness: 0.16, emissive: 0x0b4c57, emissiveIntensity: 0.20 }),
    concrete: new THREE.MeshStandardMaterial({ map: texs.concreteMap, roughness: 0.78, metalness: 0.02 }),
    redBrick: new THREE.MeshStandardMaterial({ map: texs.brickMap, roughness: 0.86, metalness: 0.0 }),
    subwayTile: new THREE.MeshStandardMaterial({ map: texs.subwayMap, roughness: 0.26, metalness: 0.04 }),
    bathWallTile: new THREE.MeshStandardMaterial({ map: texs.bathWallMap, roughness: 0.22, metalness: 0.05 }),
    oakWood: new THREE.MeshStandardMaterial({ color: 0xb78452, roughness: 0.54, metalness: 0.04 }),
    walnutWood: new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.50, metalness: 0.05 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x453528, roughness: 0.58, metalness: 0.05 }),
    glossWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.20, metalness: 0.06 }),
    zocaloGris: new THREE.MeshStandardMaterial({ color: 0x8e969e, roughness: 0.46, metalness: 0.06 }),
    zocaloMarfil: new THREE.MeshStandardMaterial({ color: 0xcfc7b8, roughness: 0.48, metalness: 0.04 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.22, metalness: 0.04 }),
    porcelainInner: new THREE.MeshStandardMaterial({ color: 0xdbe0e5, roughness: 0.26, metalness: 0.05 }),
    quartz: new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.26, metalness: 0.06 }),
    darkFrame: new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.38, metalness: 0.55 }),
    blackGlass: new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.12, metalness: 0.35 }),
    inoxSatin: new THREE.MeshStandardMaterial({ color: 0xdce2e8, roughness: 0.28, metalness: 0.35 }),
    inoxSinkInner: new THREE.MeshStandardMaterial({ color: 0xb2bbc4, roughness: 0.32, metalness: 0.36 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xf2f6fa, roughness: 0.15, metalness: 0.34 }),
    warmLed: new THREE.MeshBasicMaterial({ color: 0xffd78a }),
    ember: new THREE.MeshBasicMaterial({ color: 0xff5a1a }),
    mirrorGlass: new THREE.MeshStandardMaterial({ color: 0xcfe0ef, roughness: 0.14, metalness: 0.35 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xc2e0f0, transparent: true, opacity: 0.28, roughness: 0.06, metalness: 0.12, side: THREE.DoubleSide,
    }),
    novaRail: new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.34, metalness: 0.56 }),
    fabricLight: new THREE.MeshStandardMaterial({ color: 0xdcd7cf, roughness: 0.88, metalness: 0.0 }),
    fabricCream: new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.86, metalness: 0.0 }),
    fabricWarm: new THREE.MeshStandardMaterial({ color: 0xb89674, roughness: 0.86, metalness: 0.0 }),
    fabricOlive: new THREE.MeshStandardMaterial({ color: 0x5c6e4b, roughness: 0.86, metalness: 0.0 }),
    fabricCharcoal: new THREE.MeshStandardMaterial({ color: 0x56524d, roughness: 0.88, metalness: 0.0 }),
    bedSheet: new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.82, metalness: 0.0 }),
    duvetGrey: new THREE.MeshStandardMaterial({ color: 0xb9b4ac, roughness: 0.86, metalness: 0.0 }),
    rug: new THREE.MeshStandardMaterial({ map: texs.rugMap, roughness: 0.95, metalness: 0.0 }),
    plantLeaf: new THREE.MeshStandardMaterial({ color: 0x3b6e2f, roughness: 0.72, metalness: 0.0, side: THREE.DoubleSide }),
    plantLeafLight: new THREE.MeshStandardMaterial({ color: 0x52883f, roughness: 0.70, metalness: 0.0, side: THREE.DoubleSide }),
    soil: new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.96, metalness: 0.0 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0xc2b8ac, roughness: 0.65, metalness: 0.02 }),
    a101PureWhite: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, metalness: 0.0, emissive: 0xffffff, emissiveIntensity: 0.14 }),
    a101Edge: new THREE.MeshStandardMaterial({ color: 0xd8dce2, roughness: 0.72 }),
    roofGlass: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.36, roughness: 0.45, metalness: 0.05 }),
  };
}

function makeRoomLabelSprite(THREE, title, dim) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 148;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(15, 23, 36, 0.90)";
  ctx.beginPath();
  ctx.roundRect(14, 14, 484, 120, 26);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#e6b85c";
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 36px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, 256, 56);

  if (dim) {
    ctx.fillStyle = "#ffd87a";
    ctx.font = "600 28px system-ui, -apple-system, sans-serif";
    ctx.fillText(dim, 256, 102);
  }

  const tex = new THREE.CanvasTexture(c);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(2.35, 0.68, 1);
  sp.renderOrder = 20;
  return sp;
}

export function createAP1CommonModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "A_P1_Common_Root";

  const wallsGroup = new THREE.Group(); wallsGroup.name = "Muros_AP1";
  const furnitureGroup = new THREE.Group(); furnitureGroup.name = "Mobiliario_AP1";
  const labelsGroup = new THREE.Group(); labelsGroup.name = "Labels_AP1";
  const roofGroup = new THREE.Group(); roofGroup.name = "Techo_AP1";
  roofGroup.visible = false;

  const px = (x) => x - CX;
  const pz = (z) => z - CZ;

  const {
    addDetailedSofa,
    addDetailedDiningTable,
    addDetailedDiningChair,
    addDetailedToilet,
    addDetailedPlant,
  } = createProFurniture(THREE, mats, px, pz);

  const wallEntries = [];

  function addBox(parent, x0, x1, y0, y1, z0, z1, mat) {
    const w = Math.max(0.005, x1 - x0), h = Math.max(0.005, y1 - y0), d = Math.max(0.005, z1 - z0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(m);
    return m;
  }

  function addFloorBox(parent, x0, x1, y0, y1, z0, z1, mat, tileW = 2.40, tileD = 2.40) {
    const w = Math.max(0.005, x1 - x0), h = Math.max(0.005, y1 - y0), d = Math.max(0.005, z1 - z0);
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    uv.setXY(8, x0 / tileW, z0 / tileD);
    uv.setXY(9, x1 / tileW, z0 / tileD);
    uv.setXY(10, x0 / tileW, z1 / tileD);
    uv.setXY(11, x1 / tileW, z1 / tileD);
    uv.needsUpdate = true;
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(m);
    return m;
  }

  function addWall(x0, x1, z0, z1, height = WALL_H, matBody = mats.wallBody) {
    const capH = 0.04;
    const body = addBox(wallsGroup, x0, x1, 0, height - capH, z0, z1, matBody);
    const cap = addBox(wallsGroup, x0, x1, height - capH, height, z0, z1, mats.wallCap);
    wallEntries.push({ body, cap, fullH: height });
  }

  function addGlassZ(xPos, z0, z1, height = WALL_H) {
    addBox(wallsGroup, xPos - 0.03, xPos + 0.03, 0, 0.04, z0, z1, mats.novaRail);
    addBox(wallsGroup, xPos - 0.03, xPos + 0.03, height - 0.05, height, z0, z1, mats.novaRail);
    const n = Math.max(2, Math.round((z1 - z0) / 1.25));
    for (let i = 0; i <= n; i++) {
      const zp = z0 + ((z1 - z0) * i) / n;
      addBox(wallsGroup, xPos - 0.025, xPos + 0.025, 0, height, zp - 0.025, zp + 0.025, mats.novaRail);
    }
    addBox(wallsGroup, xPos - 0.008, xPos + 0.008, 0.04, height - 0.05, z0 + 0.03, z1 - 0.03, mats.glass);
  }

  function addZocalo(x0, x1, z0, z1, h = 0.09, mat = mats.zocaloGris) {
    addBox(wallsGroup, x0, x1, 0.015, 0.015 + h, z0, z1, mat);
  }

  function addDoor(hx, hz, width, angleRad, height = 2.15) {
    const piv = new THREE.Group();
    piv.position.set(px(hx), 0, pz(hz));
    piv.rotation.y = angleRad;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.045), mats.glossWhiteDoor);
    leaf.position.set(width * 0.5, height * 0.5, 0);
    piv.add(leaf);
    wallsGroup.add(piv);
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

  function addDetailedVanity(parent, cx, cz, width, rotY = 0) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    addPart(g, new THREE.BoxGeometry(width, 0.54, 0.44), mats.oakWood, 0, 0.47, 0);
    addPart(g, new THREE.BoxGeometry(width + 0.02, 0.04, 0.46), mats.quartz, 0, 0.76, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.015, 10, 22), mats.porcelain);
    rim.rotation.x = Math.PI / 2; rim.scale.set(1.20, 0.86, 1); rim.position.set(0, 0.786, 0.025); g.add(rim);
    addPart(g, new THREE.CylinderGeometry(0.014, 0.016, 0.13, 12), mats.chrome, 0, 0.85, -0.15);
    addPart(g, new THREE.BoxGeometry(width * 0.84, 0.72, 0.025), mats.warmLed, 0, 1.48, -0.21);
    addPart(g, new THREE.BoxGeometry(width * 0.80, 0.68, 0.03), mats.mirrorGlass, 0, 1.48, -0.20);
  }

  function addLavaderoInox(parent, cx, cz, yTop, rotY = 0) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.50, 0.014, 0.42), mats.inoxSatin, 0, 0.007, 0);
    addPart(g, new THREE.BoxGeometry(0.42, 0.02, 0.34), mats.inoxSinkInner, 0, 0.010, 0);
    addPart(g, new THREE.CylinderGeometry(0.012, 0.014, 0.16, 10), mats.chrome, 0, 0.09, -0.18);
  }

  function addArmchairRound(cx, cz, rotY, fabMat) {
    const g = placeGroup(furnitureGroup, cx, 0.016, cz, rotY);
    addPart(g, new THREE.CylinderGeometry(0.36, 0.32, 0.24, 20), fabMat, 0, 0.28, 0);
    addPart(g, new THREE.CylinderGeometry(0.38, 0.36, 0.40, 20, 1, true, Math.PI * 0.6, Math.PI * 0.8), fabMat, 0, 0.50, 0);
  }

  // =========================================================================
  // 1. LOSA BASE Y PISOS ACABADOS (1:1 A-P1 · 21.57 × 27.15 m)
  // =========================================================================
  addBox(wallsGroup, -6.32, 15.25, -0.16, 0.00, 0.00, 27.15, mats.slabEdge);

  // Jardín Exterior Oeste + Ingreso Peatonal Deck Madera
  addFloorBox(wallsGroup, -6.30, 0.00, 0.00, 0.016, 0.00, 19.30, mats.grass, 2.80, 2.80);
  addFloorBox(wallsGroup, -6.30, 0.00, 0.00, 0.016, 22.85, 27.15, mats.grass, 2.80, 2.80);
  addFloorBox(wallsGroup, -6.30, 0.00, 0.00, 0.018, 19.30, 22.85, mats.woodFloor, 2.40, 2.16);

  // Lobby Peatonal, Hall Ascensores, Coworking (Travertino)
  addFloorBox(wallsGroup, 0.00, 6.20, 0.00, 0.016, 12.65, 27.00, mats.travertine, 2.40, 2.40);
  addFloorBox(wallsGroup, 6.20, 11.30, 0.00, 0.016, 24.65, 27.00, mats.travertine, 2.40, 2.40);
  addFloorBox(wallsGroup, 3.85, 6.20, 0.00, 0.016, 7.45, 12.65, mats.travertine, 2.40, 2.40);
  addFloorBox(wallsGroup, 0.15, 3.85, 0.00, 0.016, 7.45, 9.85, mats.travertine, 2.40, 2.40);

  // Pet Spa (Cerámico Marfil), Gimnasio (Caucho Oscuro), SUM (Travertino) + 2 Baños Comunes
  addFloorBox(wallsGroup, 0.00, 4.75, 0.00, 0.016, 9.90, 12.65, mats.ivoryTile, 2.40, 2.40);
  addFloorBox(wallsGroup, 0.15, 3.85, 0.00, 0.018, 0.15, 7.45, mats.rubber, 2.20, 2.20);
  addFloorBox(wallsGroup, 3.85, 4.70, 0.00, 0.018, 6.20, 7.45, mats.rubber, 2.20, 2.20);
  addFloorBox(wallsGroup, 3.92, 11.30, 0.00, 0.016, 0.15, 7.40, mats.travertine, 2.40, 2.40);
  addFloorBox(wallsGroup, 6.20, 11.20, 0.00, 0.018, 7.45, 9.05, mats.greyTile, 2.40, 2.40);

  // East Piscina Techada, Terraza Común, Zona Parrillas + Pasadizo + Parque SE
  addFloorBox(wallsGroup, 11.30, 15.15, 0.00, 0.016, 0.15, 11.65, mats.greyTile, 2.40, 2.40);
  addFloorBox(wallsGroup, 13.25, 15.15, 0.00, 0.016, 11.65, 23.80, mats.greyTile, 2.40, 2.40);
  addFloorBox(wallsGroup, 11.30, 13.25, 0.00, 0.016, 22.55, 23.80, mats.greyTile, 2.40, 2.40);
  addFloorBox(wallsGroup, 11.30, 15.25, 0.00, 0.016, 23.80, 27.15, mats.grass, 2.60, 2.60);

  // =========================================================================
  // 2. MUROS, MAMPARAS, ESCALERA Y ASCENSOR
  // =========================================================================
  addWall(0.00, 11.40, 0.00, 0.18);
  addWall(0.00, 0.18, 0.18, 0.75);
  addGlassZ(0.08, 0.75, 7.15);
  addWall(0.00, 0.18, 7.15, 7.80);
  addGlassZ(0.08, 7.80, 9.45);
  addWall(0.00, 0.18, 9.45, 10.35);
  addGlassZ(0.08, 10.35, 12.15);
  addWall(0.00, 0.18, 12.15, 19.35);
  addGlassZ(0.08, 19.35, 22.85);
  addWall(0.00, 0.18, 22.85, 27.15);
  addWall(0.00, 11.35, 26.98, 27.15);

  // Gimnasio / Coworking / Pet Spa / SUM / Baños
  addWall(0.18, 4.65, 7.40, 7.54);
  addWall(3.78, 3.92, 0.18, 6.25);
  addWall(3.78, 4.72, 6.18, 6.32);
  addWall(4.60, 4.74, 6.20, 6.45);
  addWall(4.60, 4.74, 7.35, 7.52);
  addBox(wallsGroup, 3.72, 3.78, 0.02, WALL_H - 0.05, 0.25, 6.15, mats.oakSlat);
  addWall(0.18, 4.75, 9.75, 9.90);
  addWall(4.62, 4.76, 9.90, 10.15);
  addWall(4.62, 4.76, 11.05, 12.65);
  addWall(0.18, 4.75, 12.55, 12.70);

  // Núcleo Escalera en U + Ascensor Arquitectónico + Nicho Recepción
  addWall(2.74, 2.86, 12.70, 15.80);

  // Escalera en U (x = 0.18..2.74, z = 12.70..15.72)
  // Tramo 1 (Este, x = 1.50..2.74): 7 peldaños subiendo al Norte (-Z) junto al ingreso desde Hall Ascensores
  // Tramo 2 (Oeste, x = 0.18..1.42): 4 peldaños de corte subiendo al Sur (+Z) con losa inclinada
  const stairTread = 0.28;
  const stairRiser = 0.17;
  const addRailSegment = (x, y0, z0, y1, z1) => {
    const p0 = new THREE.Vector3(px(x), y0, pz(z0));
    const p1 = new THREE.Vector3(px(x), y1, pz(z1));
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, p0.distanceTo(p1)), mats.darkFrame);
    m.position.copy(p0).lerp(p1, 0.5);
    m.lookAt(p1);
    wallsGroup.add(m);
  };

  for (let i = 0; i < 7; i++) {
    const z1 = 15.72 - i * stairTread;
    const z0 = z1 - stairTread;
    const yTop = (i + 1) * stairRiser;
    addBox(wallsGroup, 1.50, 2.74, 0.016, yTop - 0.025, z0, z1, mats.slabEdge);
    addBox(wallsGroup, 1.50, 2.74, yTop - 0.025, yTop, z0, z1, mats.greyTile);
    addBox(wallsGroup, 1.50, 2.74, yTop - 0.012, yTop + 0.002, z1 - 0.022, z1, mats.darkFrame);
    if (i === 0 || i === 3 || i === 6) {
      addBox(wallsGroup, 1.506, 1.524, yTop, yTop + 0.65, (z0 + z1) * 0.5 - 0.009, (z0 + z1) * 0.5 + 0.009, mats.darkFrame);
    }
  }
  addRailSegment(1.515, 0.17 + 0.65, 15.58, 1.19 + 0.65, 13.76);

  // Descanso Intermedio Norte (x = 0.18..2.74, z = 12.70..13.76)
  addBox(wallsGroup, 0.18, 2.74, 1.01, 1.17, 12.70, 13.76, mats.slabEdge);
  addFloorBox(wallsGroup, 0.18, 2.74, 1.17, 1.19, 12.70, 13.76, mats.greyTile, 2.40, 2.40);
  // Baranda giro en descanso (z = 13.76)
  addBox(wallsGroup, 1.396, 1.414, 1.19, 1.84, 13.751, 13.769, mats.darkFrame);
  addBox(wallsGroup, 1.506, 1.524, 1.19, 1.84, 13.751, 13.769, mats.darkFrame);
  addBox(wallsGroup, 1.395, 1.525, 1.825, 1.855, 13.745, 13.775, mats.darkFrame);

  // Tramo 2 (Oeste, x = 0.18..1.42): 4 peldaños de corte subiendo al Sur (+Z) hasta y = 1.87 m
  for (let j = 0; j < 4; j++) {
    const z0 = 13.76 + j * stairTread;
    const z1 = z0 + stairTread;
    const yTop = 1.19 + (j + 1) * stairRiser;
    const yBot = Math.max(1.01, yTop - 0.30);
    addBox(wallsGroup, 0.18, 1.42, yBot, yTop - 0.025, z0, z1, mats.slabEdge);
    addBox(wallsGroup, 0.18, 1.42, yTop - 0.025, yTop, z0, z1, mats.greyTile);
    addBox(wallsGroup, 0.18, 1.42, yTop - 0.012, yTop + 0.002, z0, z0 + 0.022, mats.darkFrame);
    if (j === 0 || j === 3) {
      const hPost = j === 0 ? 1.98 : 2.49;
      addBox(wallsGroup, 1.396, 1.414, yTop, hPost, (z0 + z1) * 0.5 - 0.009, (z0 + z1) * 0.5 + 0.009, mats.darkFrame);
    }
  }
  addRailSegment(1.405, 1.19 + 0.65, 13.76, 1.87 + 0.62, 14.74);

  // Ascensor Arquitectónico (ducto abierto en corte x = 2.86..4.76, z = 12.70..14.90, frente al Sur)
  addWall(4.62, 4.76, 12.65, 14.90);
  addWall(2.86, 3.24, 14.76, 14.90);
  addWall(4.24, 4.62, 14.76, 14.90);
  // Dintel sobre puertas del ascensor (y = 2.15..WALL_H)
  {
    const capH = 0.04;
    const lintelBody = addBox(wallsGroup, 3.24, 4.24, 2.15, WALL_H - capH, 14.76, 14.90, mats.wallBody);
    const lintelCap = addBox(wallsGroup, 3.24, 4.24, WALL_H - capH, WALL_H, 14.76, 14.90, mats.wallCap);
    void lintelBody; void lintelCap;
  }
  // Marco acero inoxidable cepillado, umbral y hojas dobles corredizas
  addBox(wallsGroup, 3.22, 3.28, 0.016, 2.15, 14.74, 14.91, mats.inoxSatin);
  addBox(wallsGroup, 4.20, 4.26, 0.016, 2.15, 14.74, 14.91, mats.inoxSatin);
  addBox(wallsGroup, 3.22, 4.26, 2.10, 2.17, 14.74, 14.91, mats.inoxSatin);
  addBox(wallsGroup, 3.22, 4.26, 0.016, 0.025, 14.74, 14.92, mats.inoxSatin);
  addBox(wallsGroup, 3.28, 3.733, 0.02, 2.10, 14.80, 14.85, mats.inoxSatin);
  addBox(wallsGroup, 3.747, 4.20, 0.02, 2.10, 14.80, 14.85, mats.inoxSatin);
  addBox(wallsGroup, 3.733, 3.747, 0.02, 2.10, 14.795, 14.855, mats.darkFrame);
  // Display digital de piso sobre puerta + Botonera de llamada en jamba derecha
  addBox(wallsGroup, 3.58, 3.90, 2.24, 2.38, 14.90, 14.93, mats.blackGlass);
  addBox(wallsGroup, 3.63, 3.85, 2.29, 2.33, 14.928, 14.936, mats.warmLed);
  addBox(wallsGroup, 4.35, 4.47, 1.00, 1.24, 14.90, 14.93, mats.inoxSatin);
  addBox(wallsGroup, 4.395, 4.425, 1.13, 1.16, 14.928, 14.938, mats.warmLed);
  addBox(wallsGroup, 4.395, 4.425, 1.06, 1.09, 14.928, 14.938, mats.chrome);
  // Interior detallado de la cabina (corte superior abierto)
  addFloorBox(wallsGroup, 2.90, 4.58, 0.016, 0.05, 12.74, 14.74, mats.marble, 2.00, 2.00);
  addBox(wallsGroup, 2.87, 2.92, 0.05, 2.35, 12.74, 14.74, mats.oakWood);
  addBox(wallsGroup, 4.56, 4.61, 0.05, 2.35, 12.74, 14.74, mats.oakWood);
  // Espejo retroiluminado muro Norte de cabina + zócalo acero
  addBox(wallsGroup, 2.94, 4.54, 0.85, 2.25, 12.74, 12.77, mats.warmLed);
  addBox(wallsGroup, 3.00, 4.48, 0.88, 2.22, 12.76, 12.79, mats.mirrorGlass);
  addBox(wallsGroup, 2.92, 4.56, 0.05, 0.85, 12.74, 12.79, mats.inoxSatin);
  // Pasamanos cromados interiores + botonera interior cabina (muro Este)
  addBox(wallsGroup, 3.05, 4.43, 0.88, 0.92, 12.82, 12.86, mats.chrome);
  addBox(wallsGroup, 2.94, 2.98, 0.88, 0.92, 12.84, 14.55, mats.chrome);
  addBox(wallsGroup, 4.50, 4.54, 0.88, 0.92, 12.84, 14.55, mats.chrome);
  addBox(wallsGroup, 4.53, 4.56, 0.96, 1.48, 14.18, 14.42, mats.inoxSatin);
  addBox(wallsGroup, 4.525, 4.535, 1.36, 1.43, 14.24, 14.36, mats.warmLed);

  addWall(0.18, 4.85, 16.95, 17.12);
  addWall(4.70, 4.85, 17.12, 19.35);

  // Separador Lobby / A-101 & SUM / Baños Comunes
  addWall(6.18, 6.35, 9.05, 24.65);
  addWall(3.92, 5.05, 7.30, 7.45);
  addWall(6.15, 11.30, 7.30, 7.45);
  addWall(6.18, 6.32, 7.45, 8.05);
  addWall(8.46, 8.60, 7.45, 9.05);
  addWall(6.18, 11.30, 8.95, 9.10);

  // SUM Fachada Este -> 2 Mamparas hacia Piscina Techada & Terraza + Baño Piscina
  addWall(11.18, 11.34, 0.18, 0.65);
  addGlassZ(11.26, 0.65, 3.85);
  addWall(11.18, 11.34, 3.85, 4.55);
  addGlassZ(11.26, 4.55, 7.30);
  addWall(11.18, 11.34, 7.30, 7.85);
  addWall(11.18, 11.34, 8.65, 11.65);
  addWall(11.18, 11.34, 24.65, 25.00);
  addGlassZ(11.26, 25.00, 26.85);
  addWall(11.18, 11.34, 26.85, 27.15);

  // Muros Concreto Expuesto Piscina Techada & Parrillas
  addWall(11.30, 15.22, 0.00, 0.22, WALL_H, mats.concrete);
  addWall(15.02, 15.22, 0.00, 11.75, WALL_H, mats.concrete);

  // Puertas 90° abiertas
  addDoor(4.68, 6.45, 0.88, Math.PI);
  addDoor(4.68, 10.15, 0.88, Math.PI);
  addDoor(6.25, 8.95, 0.78, 0);
  addDoor(11.20, 8.65, 0.78, Math.PI);

  // Zócalos áreas interiores
  addZocalo(6.165, 6.179, 9.05, 24.65, 0.09, mats.zocaloGris);
  addZocalo(0.18, 6.18, 26.965, 26.979, 0.09, mats.zocaloGris);
  addZocalo(6.18, 11.18, 26.965, 26.979, 0.09, mats.zocaloGris);

  // =========================================================================
  // 3. DEPARTAMENTO A-101 + TERRAZA PRIVADA OCULTOS EN BLANCO PURO #FFFFFF
  // =========================================================================
  addBox(wallsGroup, 6.35, 11.34, 0.00, 1.35, 9.10, 24.65, mats.a101PureWhite);
  {
    const terShape = new THREE.Shape();
    terShape.moveTo(px(11.30), -pz(11.65));
    terShape.lineTo(px(13.25), -pz(11.65));
    terShape.lineTo(px(13.25), -pz(22.55));
    terShape.lineTo(px(11.30), -pz(24.55));
    terShape.closePath();
    const ext = new THREE.ExtrudeGeometry(terShape, { depth: 0.16, bevelEnabled: false });
    ext.rotateX(-Math.PI / 2);
    wallsGroup.add(new THREE.Mesh(ext, mats.a101PureWhite));
    addBox(wallsGroup, 11.30, 13.28, 0.16, 0.24, 11.65, 11.71, mats.a101Edge);
    addBox(wallsGroup, 13.21, 13.28, 0.16, 0.24, 11.65, 22.55, mats.a101Edge);
  }

  // =========================================================================
  // 4. MOBILIARIO POR AMBIENTE (CERO JUEGOS DE NIÑOS)
  // =========================================================================
  // 4.1 Recepción & Lobby
  addBox(furnitureGroup, 0.35, 4.65, 0.05, WALL_H - 0.05, 17.12, 17.20, mats.oakSlat);
  addBox(furnitureGroup, 0.55, 3.70, 0.02, 0.88, 17.20, 17.65, mats.walnutWood);
  addBox(furnitureGroup, 0.55, 3.70, 0.88, 0.92, 17.20, 17.68, mats.marble);
  addBox(furnitureGroup, 0.85, 3.85, 0.02, 1.05, 18.75, 19.35, mats.travertine);
  addBox(furnitureGroup, 0.82, 3.88, 1.05, 1.09, 18.72, 19.38, mats.marble);
  addBox(furnitureGroup, 0.35, 3.45, 0.016, 0.024, 22.95, 26.25, mats.rug);
  addDetailedSofa(furnitureGroup, 0.74, 24.60, 2.20, 0.82, -Math.PI / 2);
  addBox(furnitureGroup, 1.65, 2.25, 0.02, 0.36, 23.95, 25.25, mats.travertine);
  addArmchairRound(3.15, 23.80, -Math.PI * 0.5, mats.fabricWarm);
  addArmchairRound(3.15, 25.45, -Math.PI * 0.5, mats.fabricWarm);
  addDetailedPlant(furnitureGroup, 0.75, 26.35, 0.95, 0.02);
  addDetailedPlant(furnitureGroup, 5.55, 26.35, 0.95, 0.02);
  for (const pzG of [2.5, 7.0, 14.5, 25.2]) addDetailedPlant(furnitureGroup, -2.20, pzG, 1.15, 0.02);

  // 4.2 Gimnasio (3 Trotadoras, 3 Bicis, Mancuernas, Espejo)
  for (const tz of [1.05, 2.35, 3.65]) {
    addBox(furnitureGroup, 0.38, 2.05, 0.04, 0.16, tz - 0.38, tz + 0.38, mats.darkFrame);
    addBox(furnitureGroup, 0.42, 0.62, 0.16, 1.22, tz - 0.32, tz + 0.32, mats.darkFrame);
    addBox(furnitureGroup, 0.36, 0.72, 1.16, 1.34, tz - 0.34, tz + 0.34, mats.blackGlass);
  }
  for (const sz of [4.95, 5.90, 6.80]) {
    addBox(furnitureGroup, 0.55, 1.65, 0.04, 0.54, sz - 0.15, sz + 0.15, mats.darkFrame);
    addBox(furnitureGroup, 0.62, 0.78, 0.54, 1.00, sz - 0.20, sz + 0.20, mats.darkFrame);
    addBox(furnitureGroup, 1.32, 1.56, 0.54, 0.92, sz - 0.14, sz + 0.14, mats.chrome);
  }
  addBox(furnitureGroup, 3.30, 3.70, 0.04, 0.88, 0.95, 3.35, mats.darkFrame);
  addBox(furnitureGroup, 3.68, 3.72, 0.18, 2.25, 3.65, 6.05, mats.mirrorGlass);
  addBox(furnitureGroup, 2.65, 3.15, 0.04, 0.45, 4.10, 5.45, mats.darkFrame);

  // 4.3 Coworking Abierto
  addBox(furnitureGroup, 0.35, 4.45, 0.05, WALL_H - 0.05, 7.54, 7.62, mats.oakSlat);
  addBox(furnitureGroup, 0.35, 4.25, 0.72, 0.76, 9.10, 9.72, mats.oakWood);
  for (const lx of [1.05, 2.30, 3.55]) {
    addBox(furnitureGroup, lx - 0.18, lx + 0.18, 0.76, 0.78, 9.28, 9.52, mats.chrome);
    addBox(furnitureGroup, lx - 0.18, lx + 0.18, 0.78, 0.99, 9.50, 9.52, mats.blackGlass);
    addDetailedDiningChair(furnitureGroup, lx, 8.65, Math.PI);
  }

  // 4.4 Pet Spa / Baño Mascotas
  addBox(furnitureGroup, 0.20, 4.60, 0.02, WALL_H - 0.05, 9.92, 9.98, mats.subwayTile);
  addBox(furnitureGroup, 0.85, 3.65, 0.02, 0.88, 9.95, 10.75, mats.subwayTile);
  addBox(furnitureGroup, 0.95, 3.55, 0.48, 0.89, 10.05, 10.65, mats.porcelainInner);
  addBox(furnitureGroup, 0.25, 3.50, 0.02, 0.85, 11.85, 12.54, mats.walnutWood);
  addBox(furnitureGroup, 0.23, 3.52, 0.85, 0.89, 11.83, 12.56, mats.quartz);
  addLavaderoInox(furnitureGroup, 1.15, 12.18, 0.89, Math.PI);
  addWall(3.65, 4.30, 11.75, 12.55);

  // 4.5 SUM Salón Gourmet + 2 Baños Comunes
  addBox(furnitureGroup, 6.85, 11.10, 0.02, WALL_H - 0.05, 0.20, 0.34, mats.marble);
  addBox(furnitureGroup, 7.05, 11.10, 0.02, 0.88, 0.34, 0.90, mats.walnutWood);
  addBox(furnitureGroup, 7.05, 11.10, 0.88, 0.92, 0.34, 0.92, mats.marble);
  addBox(furnitureGroup, 6.95, 10.45, 0.02, 0.98, 1.85, 2.75, mats.marble);
  addBox(furnitureGroup, 6.92, 10.48, 0.98, 1.03, 1.82, 2.78, mats.marble);
  for (const sx of [7.22, 7.81, 8.40, 8.99, 9.58, 10.17]) {
    addPart(placeGroup(furnitureGroup, sx, 0.016, 3.12, 0), new THREE.CylinderGeometry(0.19, 0.17, 0.68, 16), mats.fabricCream, 0, 0.34, 0);
  }
  for (const cz of [2.05, 5.10]) {
    addDetailedDiningTable(furnitureGroup, 5.05, cz, 0.42, true);
    addArmchairRound(5.05, cz - 0.82, 0, mats.fabricCream);
    addArmchairRound(5.05, cz + 0.82, Math.PI, mats.fabricCream);
  }
  addBox(furnitureGroup, 6.90, 10.75, 0.016, 0.024, 4.50, 7.15, mats.rug);
  addDetailedSofa(furnitureGroup, 8.80, 4.95, 2.50, 0.82, 0);
  addBox(furnitureGroup, 8.10, 9.50, 0.02, 0.38, 6.05, 6.65, mats.travertine);
  addArmchairRound(7.15, 6.35, Math.PI * 0.5, mats.fabricOlive);
  addArmchairRound(10.45, 6.35, -Math.PI * 0.5, mats.fabricOlive);

  addDetailedVanity(furnitureGroup, 6.80, 7.82, 0.58, 0);
  addDetailedToilet(furnitureGroup, 7.85, 7.82, 0);
  addDetailedToilet(furnitureGroup, 9.35, 7.82, 0);
  addDetailedVanity(furnitureGroup, 10.45, 7.82, 0.58, 0);

  // 4.6 Piscina Techada + Terraza Común + Zona Parrillas
  addBox(furnitureGroup, 11.95, 15.00, 0.00, 0.72, 0.24, 3.65, mats.oakWood);
  addBox(furnitureGroup, 12.22, 14.74, 0.69, 0.74, 0.46, 3.40, mats.poolWater);
  for (let st = 0; st < 4; st++) {
    const xa = 13.05 + st * 0.33, xb = st === 3 ? 15.00 : (xa + 0.34);
    addBox(furnitureGroup, xa, xb, 0.0, 0.18 * (st + 1), 3.65, 4.45, mats.oakWood);
  }
  addBox(furnitureGroup, 11.95, 11.99, 0.72, 1.74, 0.24, 3.65, mats.glass);
  addBox(furnitureGroup, 11.93, 12.01, 1.72, 1.77, 0.24, 3.65, mats.novaRail);
  addBox(furnitureGroup, 11.95, 14.04, 0.72, 1.74, 3.63, 3.67, mats.glass);
  addBox(furnitureGroup, 11.93, 14.05, 1.72, 1.77, 3.62, 3.68, mats.novaRail);

  addDetailedDiningTable(furnitureGroup, 13.15, 6.80, 0.62, true);
  [0.4, 1.97, 3.54, 5.11].forEach((a) => {
    const cx = 13.15 + Math.cos(a) * 0.70, cz = 6.80 + Math.sin(a) * 0.70;
    addDetailedDiningChair(furnitureGroup, cx, cz, Math.atan2(-(13.15 - cx), -(6.80 - cz)));
  });

  addBox(furnitureGroup, 11.35, 12.22, 0.02, 0.90, 8.85, 11.55, mats.greyTile);
  addBox(furnitureGroup, 11.34, 12.24, 0.90, 0.95, 8.82, 11.58, mats.marble);
  addBox(furnitureGroup, 11.36, 12.16, 0.95, 1.56, 9.25, 9.41, mats.redBrick);
  addBox(furnitureGroup, 11.36, 12.16, 0.95, 1.56, 10.45, 10.61, mats.redBrick);
  addBox(furnitureGroup, 11.35, 11.52, 0.95, 1.56, 9.25, 10.61, mats.redBrick);
  addBox(furnitureGroup, 11.52, 12.12, 0.95, 1.03, 9.43, 10.43, mats.ember);
  addLavaderoInox(furnitureGroup, 11.78, 11.05, 0.95, Math.PI / 2);
  addDetailedPlant(furnitureGroup, 14.65, 11.15, 0.95, 0.02);
  addDetailedPlant(furnitureGroup, 14.70, 23.15, 0.95, 0.02);

  // Techo / Pérgola Piscina + Losa Común
  addBox(roofGroup, 0.00, 11.35, WALL_H + 0.01, WALL_H + 0.10, 0.00, 9.05, mats.roofGlass);
  addBox(roofGroup, 0.00, 6.25, WALL_H + 0.01, WALL_H + 0.10, 9.05, 27.15, mats.roofGlass);
  addBox(roofGroup, 11.30, 15.15, WALL_H + 0.01, WALL_H + 0.08, 0.15, 4.65, mats.roofGlass);

  // Etiquetas CAD
  const labels = [
    ["LOBBY & RECEPCIÓN", "6.20 × 7.65 m", 3.10, 2.05, 22.80],
    ["GIMNASIO", "3.85 × 7.30 m", 1.95, 2.05, 3.80],
    ["COWORKING", "4.60 × 2.30 m", 2.35, 2.05, 8.65],
    ["PET SPA", "4.60 × 2.65 m", 2.35, 2.05, 11.25],
    ["SUM SALÓN GOURMET", "7.35 × 7.25 m", 7.80, 2.05, 3.85],
    ["PISCINA TECHADA", "3.70 × 4.40 m", 13.50, 2.05, 2.15],
    ["TERRAZA & PARRILLAS", "3.75 × 7.00 m", 13.15, 2.05, 8.80],
  ];
  for (const [t, d, lx, ly, lz] of labels) {
    const sp = makeRoomLabelSprite(THREE, t, d);
    sp.position.set(px(lx), ly, pz(lz));
    labelsGroup.add(sp);
  }

  root.add(wallsGroup);
  root.add(furnitureGroup);
  root.add(labelsGroup);
  root.add(roofGroup);

  function setMode(mode) {
    furnitureGroup.visible = mode !== "walls";
    const hTarget = mode === "low" ? LOW_H : WALL_H;
    for (const w of wallEntries) {
      const ratio = w.fullH > 0 ? hTarget / WALL_H : 1;
      const bodyH = Math.max(0.05, hTarget - 0.04);
      w.body.scale.y = bodyH / Math.max(0.05, w.fullH - 0.04);
      w.body.position.y = bodyH * 0.5;
      w.cap.position.y = hTarget - 0.02;
      void ratio;
    }
  }
  function setLabelsVisible(v) { labelsGroup.visible = Boolean(v); }
  function setRoofVisible(v) { roofGroup.visible = Boolean(v); }
  function updateAnimation() {}

  return {
    root, wallsGroup, furnitureGroup, labelsGroup, roofGroup,
    setMode, setLabelsVisible, setRoofVisible, updateAnimation,
    dims: { width: 21.57, length: 27.15, wallHeight: WALL_H, centerX: CX, centerZ: CZ },
  };
}
