import { createProFurniture } from './ar-furniture-pro.js';

// =============================================================================
// ARQUITECTURA EXACTA 1:1 - DPTO. A-501 DÚPLEX TORRE A (190.21 m²) - PROYECTO MIAMI
// Geometría fiel al Plano Acotado Oficial (7.00 × 14.35 m N1 · 8.80 × 14.35 m N2 Azotea)
//   - N1: Sala-Comedor, Cocina + B-V, Escalera CAD pasos 1..7 + piso SPC libre bajo proyección,
//     3 Dorms (Dorm 1 + clósets W/E + 3 balcones calle) + B-P y B-2 doble mampara.
//   - N2 Azotea: 100% Porcelanato Gris 60x60 en Estar/Hall/Terraza/Lavandería + Baño Completo
//     c/ducha + jardines +30 cm sardineles continuos + pozo escalera abierto.
// =============================================================================

const WALL_H = 2.48;
const FLOOR2_Y = 2.66;
const EXPLODED_Y = 4.65;
const CX = 3.50;
const CZ = 7.18;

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

  function makeSeededRand(seed) {
    let s = seed;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  const woodMelSpec = {
    w: 256, h: 256, rx: 1, ry: 1,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#8a5a32";
      ctx.fillRect(0, 0, w, h);
      const r = makeSeededRand(103);
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = r() > 0.5 ? "rgba(52,28,12,0.16)" : "rgba(182,130,78,0.14)";
        ctx.fillRect(r() * w, 0, 2 + r() * 8, h);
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

  const bathTile30x60Spec = {
    w: 256, h: 256, rx: 2, ry: 2,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#f1efea";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(170,174,180,0.48)";
      ctx.lineWidth = 2;
      const cols = 2, rows = 4, cw = w / cols, ch = h / rows;
      for (let i = 0; i <= rows; i++) {
        ctx.beginPath(); ctx.moveTo(0, i * ch); ctx.lineTo(w, i * ch); ctx.stroke();
      }
      for (let j = 0; j <= cols; j++) {
        ctx.beginPath(); ctx.moveTo(j * cw, 0); ctx.lineTo(j * cw, h); ctx.stroke();
      }
    },
  };

  const rugSpec = {
    w: 256, h: 256, rx: 4, ry: 4,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#dfd9cf";
      ctx.fillRect(0, 0, w, h);
      const r = makeSeededRand(707);
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.22)" : "rgba(145,135,120,0.16)";
        ctx.fillRect(r() * w, r() * h, 4, 2);
      }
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
    rugMap: toTex(rugSpec),
    subwayMap: toTex(subwaySpec),
    bathWallMap: toTex(bathTile30x60Spec),
    woodMelMap: toTex(woodMelSpec),
  };
}

function makeMaterials(THREE, texs) {
  return {
    wallBody: new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.88, metalness: 0.01 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0x4f4d49, roughness: 0.76, metalness: 0.04 }),
    slabEdge: new THREE.MeshStandardMaterial({ color: 0xd3cec4, roughness: 0.88, metalness: 0.02 }),
    woodFloor: new THREE.MeshStandardMaterial({ map: texs.woodMap, bumpMap: texs.woodMap, bumpScale: 0.012, roughness: 0.58, metalness: 0.03 }),
    greyTile: new THREE.MeshStandardMaterial({ color: 0xd2d7de, map: texs.greyTileMap, roughness: 0.50, metalness: 0.04 }),
    ivoryTile: new THREE.MeshStandardMaterial({ color: 0xeae3d6, map: texs.ivoryTileMap, roughness: 0.46, metalness: 0.03 }),
    grass: new THREE.MeshStandardMaterial({ map: texs.grassMap, roughness: 0.94, metalness: 0.0 }),
    oakWood: new THREE.MeshStandardMaterial({ color: 0xb78452, roughness: 0.54, metalness: 0.04 }),
    walnutWood: new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.50, metalness: 0.05 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x453528, roughness: 0.58, metalness: 0.05 }),
    closetWhite: new THREE.MeshStandardMaterial({ color: 0xedeae3, roughness: 0.46, metalness: 0.02 }),
    cabinetWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.38, metalness: 0.03 }),
    cabinetGap: new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.72, metalness: 0.10 }),
    woodMelamine: new THREE.MeshStandardMaterial({ map: texs.woodMelMap, roughness: 0.50, metalness: 0.04 }),
    subwayTile: new THREE.MeshStandardMaterial({ map: texs.subwayMap, roughness: 0.24, metalness: 0.05 }),
    bathWallTile: new THREE.MeshStandardMaterial({ map: texs.bathWallMap, roughness: 0.22, metalness: 0.05 }),
    cedarWood: new THREE.MeshStandardMaterial({ color: 0x7b4226, roughness: 0.46, metalness: 0.05 }),
    glossWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.20, metalness: 0.06 }),
    zocaloSPC: new THREE.MeshStandardMaterial({ color: 0xa67648, roughness: 0.50, metalness: 0.04 }),
    zocaloGris: new THREE.MeshStandardMaterial({ color: 0x8e969e, roughness: 0.46, metalness: 0.06 }),
    zocaloMarfil: new THREE.MeshStandardMaterial({ color: 0xcfc7b8, roughness: 0.48, metalness: 0.04 }),
    castIron: new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.78, metalness: 0.35 }),
    burnerAlum: new THREE.MeshStandardMaterial({ color: 0xb8bec6, roughness: 0.34, metalness: 0.62 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.22, metalness: 0.04 }),
    porcelainInner: new THREE.MeshStandardMaterial({ color: 0xdbe0e5, roughness: 0.26, metalness: 0.05 }),
    quartz: new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.26, metalness: 0.06 }),
    darkFrame: new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.38, metalness: 0.55 }),
    blackFridge: new THREE.MeshStandardMaterial({ color: 0x1a1d21, roughness: 0.28, metalness: 0.36 }),
    blackFridgeHandle: new THREE.MeshStandardMaterial({ color: 0x353b42, roughness: 0.22, metalness: 0.44 }),
    blackGlass: new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.12, metalness: 0.35 }),
    kamadoRed: new THREE.MeshStandardMaterial({ color: 0x8f2424, roughness: 0.26, metalness: 0.14 }),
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

export function createA501DuplexModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "A501_Duplex_Root";

  const level1Group = new THREE.Group();
  level1Group.name = "Nivel1_A501";

  const level2Group = new THREE.Group();
  level2Group.name = "Nivel2_A501";
  level2Group.position.y = FLOOR2_Y;

  const roofGroup = new THREE.Group();
  roofGroup.name = "Techo_A501";
  roofGroup.visible = false;
  level2Group.add(roofGroup);

  const labels1 = new THREE.Group();
  labels1.name = "Labels_N1";
  level1Group.add(labels1);

  const labels2 = new THREE.Group();
  labels2.name = "Labels_N2";
  level2Group.add(labels2);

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
    uv.setXY(8, x0 / tileW, z0 / tileD);
    uv.setXY(9, x1 / tileW, z0 / tileD);
    uv.setXY(10, x0 / tileW, z1 / tileD);
    uv.setXY(11, x1 / tileW, z1 / tileD);
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh);
    return mesh;
  }

  function addZocalo(parent, x0, x1, z0, z1, h = 0.07, mat = mats.zocaloSPC) {
    addBox(parent, x0, x1, 0.015, 0.015 + h, z0, z1, mat);
    addBox(parent, x0, x1, 0.015 + h, 0.015 + h + 0.007, z0, z1, mat === mats.zocaloSPC ? mats.darkWood : mats.cabinetGap);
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

  function addWindowSegment(parent, x0, x1, z0, z1, sillH, topH = WALL_H, panes = 3, isMampara = false) {
    if (sillH > 0.02) addWall(parent, x0, x1, z0, z1, sillH, 0);
    const isNS = (x1 - x0) < (z1 - z0);
    const cx = (x0 + x1) * 0.5;
    const cz = (z0 + z1) * 0.5;
    const isFullHeight = sillH <= 0.15;
    const railY0 = Math.max(sillH + 0.45, 0.88);
    const railY1 = railY0 + 0.04;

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

  function addBalconyRail(parent, x0, x1, z0, z1, totalH = 1.04, baseH = 0.14) {
    const isNS = (x1 - x0) < (z1 - z0);
    const glassTop = Math.max(baseH + 0.05, totalH - 0.04);
    if (isNS) {
      const cx = (x0 + x1) * 0.5;
      const hw = Math.max(0.045, (x1 - x0) * 0.5);
      if (baseH > 0.16) addWall(parent, cx - hw, cx + hw, z0, z1, baseH, 0);
      else addBox(parent, cx - 0.045, cx + 0.045, 0.0, baseH, z0, z1, mats.wallCap);
      addBox(parent, cx - 0.010, cx + 0.010, baseH, glassTop, z0, z1, mats.glass);
      addBox(parent, cx - 0.020, cx + 0.020, glassTop, totalH, z0, z1, mats.chrome);
    } else {
      const cz = (z0 + z1) * 0.5;
      const hd = Math.max(0.045, (z1 - z0) * 0.5);
      if (baseH > 0.16) addWall(parent, x0, x1, cz - hd, cz + hd, baseH, 0);
      else addBox(parent, x0, x1, 0.0, baseH, cz - 0.045, cz + 0.045, mats.wallCap);
      addBox(parent, x0, x1, baseH, glassTop, cz - 0.010, cz + 0.010, mats.glass);
      addBox(parent, x0, x1, glassTop, totalH, cz - 0.020, cz + 0.020, mats.chrome);
    }
  }

  // Celosía de aluminio negro piso-a-techo (Oeste Cocina N1 — continúa columna de fachada A-201/301/401)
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
      uv.setXY(base + 2, 0, 0); uv.setXY(base + 3, uZ, 0);
    }
    const uX = w / tileW;
    for (const base of [16, 20]) {
      uv.setXY(base + 0, 0, vY); uv.setXY(base + 1, uX, vY);
      uv.setXY(base + 2, 0, 0); uv.setXY(base + 3, uX, 0);
    }
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh);
    return mesh;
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

  function addDetailedVanity(parent, cx, cz, width, rotY = 0, hasCabinet = true) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    if (hasCabinet) addPart(g, new THREE.BoxGeometry(width, 0.54, 0.44), mats.oakWood, 0, 0.47, 0);
    addPart(g, new THREE.BoxGeometry(width + 0.02, 0.04, 0.46), mats.quartz, 0, 0.76, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.016, 10, 24), mats.porcelain);
    rim.rotation.x = Math.PI / 2; rim.scale.set(1.22, 0.88, 1); rim.position.set(0, 0.786, 0.025); g.add(rim);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.022, 22), mats.porcelainInner);
    inner.scale.set(1.20, 1, 0.86); inner.position.set(0, 0.775, 0.025); g.add(inner);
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
    addPart(g, new THREE.BoxGeometry(width * 0.86, 0.76, 0.025), mats.warmLed, 0, 1.48, -0.215);
    addPart(g, new THREE.BoxGeometry(width * 0.82, 0.72, 0.03), mats.mirrorGlass, 0, 1.48, -0.205);
  }

  function addDetailedShowerZ(parent, zGlass, x0, x1, showerWallX, showerWallZ, headDir = "N") {
    const midX = (x0 + x1) * 0.5;
    addBox(parent, x0 + 0.02, midX + 0.01, 0.08, 1.98, zGlass - 0.01, zGlass + 0.01, mats.glass);
    addBox(parent, midX - 0.03, x1 - 0.02, 0.08, 1.98, zGlass + 0.012, zGlass + 0.032, mats.glass);
    addBox(parent, x0 + 0.01, x1 - 0.01, 1.95, 1.99, zGlass - 0.015, zGlass + 0.035, mats.chrome);
    addBox(parent, midX + 0.05, midX + 0.08, 0.95, 1.12, zGlass + 0.004, zGlass + 0.055, mats.chrome);
    const isX = headDir === "W" || headDir === "E";
    const sx = headDir === "W" ? 1 : (headDir === "E" ? -1 : 0);
    const sz = headDir === "N" ? 1 : (headDir === "S" ? -1 : 0);
    const hx = isX ? showerWallX + sx * 0.24 : showerWallX;
    const hz = !isX ? showerWallZ + sz * 0.24 : showerWallZ;
    if (isX) {
      addBox(parent, showerWallX, hx, 2.02, 2.05, showerWallZ - 0.012, showerWallZ + 0.012, mats.chrome);
    } else {
      addBox(parent, showerWallX - 0.012, showerWallX + 0.012, 2.02, 2.05, showerWallZ, hz, mats.chrome);
    }
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.018, 18), mats.chrome);
    head.position.set(px(hx), 2.00, pz(hz));
    parent.add(head);
    const mx = isX ? showerWallX + sx * 0.02 : showerWallX;
    const mz = !isX ? showerWallZ + sz * 0.02 : showerWallZ;
    addBox(parent, mx - 0.03, mx + 0.03, 1.02, 1.12, mz - 0.03, mz + 0.03, mats.chrome);
  }

  function addEncimeraGasFDV60(parent, cx, cz, yTop, rotY = 0) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.60, 0.018, 0.51), mats.blackGlass, 0, 0.009, 0);
    const burners = [
      [-0.145, 0.065, 0.062, true],
      [-0.145, -0.125, 0.042, false],
      [0.145, -0.125, 0.042, false],
      [0.145, 0.065, 0.030, false],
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
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        addPart(g, new THREE.BoxGeometry(0.012, 0.028, 0.012), mats.castIron, bx + sx * gw * 0.48, 0.028, bz + sz * gd * 0.48);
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
    const r = 0.026;
    addPart(g, new THREE.BoxGeometry(wL + 2 * r, 0.012, r), mats.inoxSatin, 0, 0.006, -wD * 0.5 - r * 0.5);
    addPart(g, new THREE.BoxGeometry(wL + 2 * r, 0.012, r), mats.inoxSatin, 0, 0.006, wD * 0.5 + r * 0.5);
    addPart(g, new THREE.BoxGeometry(r, 0.012, wD), mats.inoxSatin, -wL * 0.5 - r * 0.5, 0.006, 0);
    addPart(g, new THREE.BoxGeometry(r, 0.012, wD), mats.inoxSatin, wL * 0.5 + r * 0.5, 0.006, 0);
    addPart(g, new THREE.BoxGeometry(wL, 0.012, wD), mats.inoxSinkInner, 0, -depth, 0);
    addPart(g, new THREE.BoxGeometry(wL, depth, 0.01), mats.inoxSinkInner, 0, -depth * 0.5, -wD * 0.5);
    addPart(g, new THREE.BoxGeometry(wL, depth, 0.01), mats.inoxSinkInner, 0, -depth * 0.5, wD * 0.5);
    addPart(g, new THREE.BoxGeometry(0.01, depth, wD), mats.inoxSinkInner, -wL * 0.5, -depth * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(0.01, depth, wD), mats.inoxSinkInner, wL * 0.5, -depth * 0.5, 0);
    addPart(g, new THREE.CylinderGeometry(0.032, 0.032, 0.006, 16), mats.chrome, 0, -depth + 0.009, 0);
    addPart(g, new THREE.CylinderGeometry(0.020, 0.024, 0.026, 14), mats.chrome, 0, 0.024, -wD * 0.5 - 0.018);
    addPart(g, new THREE.CylinderGeometry(0.011, 0.013, 0.14, 12), mats.chrome, 0, 0.10, -wD * 0.5 - 0.018);
    const spout = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.16, -wD * 0.5 - 0.018),
      new THREE.Vector3(0, 0.27, -wD * 0.5 + 0.03),
      new THREE.Vector3(0, 0.25, -wD * 0.5 + 0.13),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(spout, 12, 0.009, 10, false), mats.chrome));
    return g;
  }

  function addLavarropaAmazonas3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.042, 0.53, 0.042), mats.porcelain, -0.18, 0.265, -0.17);
    addPart(g, new THREE.BoxGeometry(0.042, 0.53, 0.042), mats.porcelain, 0.18, 0.265, -0.17);
    addPart(g, new THREE.BoxGeometry(0.042, 0.53, 0.042), mats.porcelain, -0.18, 0.265, 0.17);
    addPart(g, new THREE.BoxGeometry(0.042, 0.53, 0.042), mats.porcelain, 0.18, 0.265, 0.17);
    addPart(g, new THREE.BoxGeometry(0.49, 0.04, 0.45), mats.porcelain, 0, 0.55, 0);
    addPart(g, new THREE.BoxGeometry(0.51, 0.035, 0.47), mats.porcelain, 0, 0.84, 0);
    addPart(g, new THREE.BoxGeometry(0.49, 0.28, 0.025), mats.porcelain, 0, 0.70, -0.21);
    addPart(g, new THREE.BoxGeometry(0.49, 0.28, 0.025), mats.porcelain, 0, 0.70, 0.21);
    addPart(g, new THREE.BoxGeometry(0.025, 0.28, 0.45), mats.porcelain, -0.23, 0.70, 0);
    addPart(g, new THREE.BoxGeometry(0.025, 0.28, 0.45), mats.porcelain, 0.23, 0.70, 0);
    addPart(g, new THREE.BoxGeometry(0.44, 0.014, 0.40), mats.porcelainInner, 0, 0.578, 0);
    for (let s = 0; s < 5; s++) {
      addPart(g, new THREE.BoxGeometry(0.16, 0.014, 0.016), mats.porcelain, -0.11, 0.71 - s * 0.028, 0.02 + s * 0.038, 0.42, 0, 0);
    }
    addPart(g, new THREE.CylinderGeometry(0.012, 0.014, 0.14, 10), mats.chrome, 0, 0.92, -0.19);
    const spout = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.98, -0.19),
      new THREE.Vector3(0, 1.05, -0.14),
      new THREE.Vector3(0, 1.02, -0.04),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(spout, 10, 0.008, 8, false), mats.chrome));
    return g;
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

  function addRefriNegra3D(parent, cx, cz, rotY = 0, W = 0.72, H = 1.80, D = 0.64) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const bodyD = D - 0.055, doorT = 0.048, fz = D * 0.5 - doorT * 0.5;
    addPart(g, new THREE.BoxGeometry(W, H, bodyD), mats.blackFridge, 0, H * 0.5, -0.027);
    addPart(g, new THREE.BoxGeometry(W - 0.01, H - 0.02, 0.012), mats.blackGlass, 0, H * 0.5, fz - doorT * 0.5 - 0.002);
    const upH = H - 0.63, doorW = (W - 0.016) * 0.5;
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge, -(doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge, (doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(W, 0.57, doorT), mats.blackFridge, 0, 0.325, fz);
    const hZ = D * 0.5 + 0.022;
    for (const sx of [-0.045, 0.045]) {
      addPart(g, new THREE.CylinderGeometry(0.009, 0.009, 0.54, 10), mats.blackFridgeHandle, sx, 1.14, hZ);
    }
    addPart(g, new THREE.CylinderGeometry(0.009, 0.009, W * 0.68, 10), mats.blackFridgeHandle, 0, 0.535, hZ, 0, 0, Math.PI / 2);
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
    addPart(g, new THREE.BoxGeometry(0.52, 0.006, 0.32), mats.darkFrame, 0, -0.002, 0.27);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed, -0.17, -0.002, 0.07);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed, 0.17, -0.002, 0.07);
    return g;
  }

  function addUpperCabinetRow(parent, x0, x1, z0, z1, y0, y1, faceDir, numDoors) {
    const gap = 0.008, doorT = 0.018;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    const span = isXFace ? (z1 - z0) : (x1 - x0);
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
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    const span = isXFace ? (z1 - z0) : (x1 - x0);
    const doors = numDoors || Math.max(1, Math.round(span / 0.48));
    const step = span / doors;
    if (faceDir === "+Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0, z1 - 0.06, mats.darkWood);
      addBox(parent, x0, x1, doorY0, bodyY1, z0, z1 - doorT - 0.006, mats.woodMelamine);
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      addBox(parent, x0, x1, doorY1, yTop, z1 - doorT - 0.015, z1 - 0.004, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5, xb = x0 + (i + 1) * step - gap * 0.5;
        addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z1 - doorT, z1, mats.woodMelamine);
      }
    } else if (faceDir === "-Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0 + 0.06, z1, mats.darkWood);
      addBox(parent, x0, x1, doorY0, bodyY1, z0 + doorT + 0.006, z1, mats.woodMelamine);
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      addBox(parent, x0, x1, doorY1, yTop, z0 + 0.004, z0 + doorT + 0.015, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5, xb = x0 + (i + 1) * step - gap * 0.5;
        addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z0, z0 + doorT, mats.woodMelamine);
      }
    }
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

  function addClosetMIAMI(parent, x0, x1, z0, z1, faceDir, doors, yTop = 2.30, singleEdge = "min") {
    const doorT = 0.018;
    const isX = faceDir === "+X" || faceDir === "-X";
    const span = isX ? (z1 - z0) : (x1 - x0);
    const step = span / doors;
    const drawHandle = (uPos) => {
      const y0 = 0.94, y1 = 1.36, p1a = 0.99, p1b = 1.006, p2a = 1.294, p2b = 1.310;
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
      } else {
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
        const u0 = x0 + i * step + (i === 0 ? 0.002 : 0.003), u1 = x0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
        addBox(parent, u0, u1, 0.066, yTop - 0.003, z1 - doorT, z1, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    } else if (faceDir === "-Z") {
      addBox(parent, x0, x1, 0.015, yTop, z0 + doorT + 0.006, z1, mats.closetWhite);
      addBox(parent, x0 + 0.004, x1 - 0.004, 0.065, yTop - 0.004, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      addBox(parent, x0, x1, 0.015, 0.064, z0 + 0.012, z0 + doorT + 0.005, mats.closetWhite);
      for (let i = 0; i < doors; i++) {
        const u0 = x0 + i * step + (i === 0 ? 0.002 : 0.003), u1 = x0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
        addBox(parent, u0, u1, 0.066, yTop - 0.003, z0, z0 + doorT, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    } else if (faceDir === "+X") {
      addBox(parent, x0, x1 - doorT - 0.006, 0.015, yTop, z0, z1, mats.closetWhite);
      addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, 0.065, yTop - 0.004, z0 + 0.004, z1 - 0.004, mats.cabinetGap);
      addBox(parent, x1 - doorT - 0.005, x1 - 0.012, 0.015, 0.064, z0, z1, mats.closetWhite);
      for (let i = 0; i < doors; i++) {
        const u0 = z0 + i * step + (i === 0 ? 0.002 : 0.003), u1 = z0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
        addBox(parent, x1 - doorT, x1, 0.066, yTop - 0.003, u0, u1, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    } else {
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

  function addGardenShrub(parent, cx, cz, scale = 1.0, yBase = 0.24) {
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

  function addPortableGrill3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    for (const sx of [-0.36, 0.36]) for (const sz of [-0.22, 0.22]) {
      addPart(g, new THREE.CylinderGeometry(0.018, 0.018, 0.78, 10), mats.chrome, sx, 0.39, sz);
    }
    addPart(g, new THREE.BoxGeometry(0.76, 0.04, 0.48), mats.darkFrame, 0, 0.18, 0);
    addPart(g, new THREE.BoxGeometry(0.84, 0.22, 0.52), mats.castIron, 0, 0.86, 0);
    addPart(g, new THREE.BoxGeometry(0.78, 0.20, 0.46), mats.inoxSatin, 0, 1.06, 0);
    addPart(g, new THREE.BoxGeometry(0.28, 0.03, 0.44), mats.oakWood, -0.56, 0.88, 0);
    addPart(g, new THREE.BoxGeometry(0.28, 0.03, 0.44), mats.oakWood, 0.56, 0.88, 0);
    addPart(g, new THREE.CylinderGeometry(0.014, 0.014, 0.42, 10), mats.chrome, 0, 1.06, 0.27, 0, 0, Math.PI / 2);
    return g;
  }

  // =========================================================================
  // NIVEL 1 (PISO 5 · 3 DORM + SALA-COMEDOR + COCINA + B-V + ESCALERA · 7.00 × 14.35 m)
  // =========================================================================
  // 1.1 Losa Base N1 (deja abierto pozo hueco ducto B-1/B-2 y retranqueo exterior Este)
  addBox(level1Group, 0.00, 5.45, -0.14, 0.00, 0.00, 1.90, mats.slabEdge);  // Dorm 1
  addBox(level1Group, 0.00, 7.00, -0.14, 0.00, 1.90, 4.63, mats.slabEdge);  // Baño 1 + Dorm 2 + Muro N Ducto
  addBox(level1Group, 0.00, 5.52, -0.14, 0.00, 4.63, 5.13, mats.slabEdge);  // Zona Oeste Ducto (pozo 5.52..6.10 libre)
  addBox(level1Group, 6.10, 6.45, -0.14, 0.00, 4.63, 5.13, mats.slabEdge);  // Bajo placa estructural Ducto
  addBox(level1Group, 0.00, 7.00, -0.14, 0.00, 5.13, 7.85, mats.slabEdge);  // Baño 2 + Dorm 3 + Muro S Ducto
  addBox(level1Group, 0.00, 5.52, -0.14, 0.00, 7.85, 14.35, mats.slabEdge); // Sala-Comedor, Escalera, Cocina, B-V

  // 1.2 Pisos N1
  addFloorBox(level1Group, 0.14, 0.88, 0.00, 0.014, 0.20, 1.56, mats.woodFloor, 2.40, 2.16);   // Alcoba Clóset W Dorm 1
  addFloorBox(level1Group, 0.88, 5.38, 0.00, 0.014, 0.20, 2.90, mats.woodFloor, 2.40, 2.16);   // Dorm 1
  addFloorBox(level1Group, 0.88, 5.38, 0.00, 0.014, 2.90, 11.35, mats.woodFloor, 2.40, 2.16);  // Dorm 2, Dorm 3, Pasillo, Sala, Escalera
  addFloorBox(level1Group, 4.01, 5.38, 0.00, 0.014, 11.35, 12.27, mats.woodFloor, 2.40, 2.16); // Foyer entrada (100% SPC frente a B-V)
  addFloorBox(level1Group, 0.08, 0.88, 0.002, 0.014, 1.68, 2.90, mats.greyTile, 2.40, 2.40);   // Balcón 1
  addFloorBox(level1Group, 0.08, 0.88, 0.002, 0.014, 3.02, 6.92, mats.greyTile, 2.40, 2.40);   // Balcón 2
  addFloorBox(level1Group, 0.08, 0.88, 0.002, 0.014, 7.04, 11.30, mats.greyTile, 2.40, 2.40);  // Balcón 3
  addFloorBox(level1Group, 5.52, 6.86, 0.002, 0.020, 2.02, 4.48, mats.greyTile, 2.40, 2.40);   // B-P (1.34 × 2.46)
  addFloorBox(level1Group, 5.52, 6.86, 0.002, 0.020, 5.28, 7.72, mats.greyTile, 2.40, 2.40);   // B-2 (1.34 × 2.44)
  addFloorBox(level1Group, 4.13, 5.38, 0.002, 0.020, 12.27, 14.15, mats.greyTile, 2.40, 2.40); // B-V N1 (1.25 m CAD)
  addFloorBox(level1Group, 0.14, 4.01, 0.002, 0.018, 11.46, 14.15, mats.ivoryTile, 2.40, 2.40);// Cocina Marfil

  // 1.3 Envolvente Perimetral + Fachada Oeste 3 Balcones (x=0.00..0.88)
  addWall(level1Group, 0.00, 5.45, 0.00, 0.20);                 // Norte Dorm 1
  addWall(level1Group, 0.00, 0.14, 0.20, 1.68);                 // Oeste Clóset W
  addWall(level1Group, 0.00, 0.88, 1.56, 1.68);                 // Sur Clóset W / Norte Balcón 1
  addBalconyRail(level1Group, 0.02, 0.10, 1.68, 2.94);
  addWindowSegment(level1Group, 0.86, 0.98, 1.68, 2.90, 0.04, WALL_H, 2, true); // Mampara Dorm 1
  addWall(level1Group, 0.00, 0.88, 2.90, 3.02);                 // Divisor Balcón 1 / 2
  addWall(level1Group, 0.88, 4.48, 2.90, 3.02);                 // Muro Sur Dorm 1 / Norte Dorm 2 continuo hasta pasadizo
  addBalconyRail(level1Group, 0.02, 0.10, 3.02, 6.92);
  addWindowSegment(level1Group, 0.86, 0.98, 3.02, 4.55, 0.04, WALL_H, 2, true); // Mampara Dorm 2
  addWall(level1Group, 0.86, 1.00, 4.55, 5.68);                 // Muro Oeste sólido Dorm 2
  addWall(level1Group, 0.86, 3.53, 5.56, 5.68);                 // Divisor sólido Dorm 2 | Dorm 3 (CERO brecha!)
  addWindowSegment(level1Group, 0.86, 0.98, 5.68, 6.90, 0.04, WALL_H, 2, true); // Mampara Dorm 3
  addWall(level1Group, 0.00, 1.00, 6.92, 7.04);                 // Divisor Balcón 2 / 3
  addWall(level1Group, 0.86, 1.00, 7.04, 8.26);                 // Muro Oeste sólido Dorm 3
  addWall(level1Group, 0.86, 3.53, 8.14, 8.26);                 // Muro Sur Dorm 3 / Norte Sala
  addBalconyRail(level1Group, 0.02, 0.10, 7.04, 11.35);
  addWindowSegment(level1Group, 0.86, 0.98, 8.26, 11.20, 0.04, WALL_H, 3, true); // Mampara Sala-Comedor
  addWall(level1Group, 0.00, 0.88, 11.20, 11.46);               // Remate Sur Balcón 3
  addCelosia(level1Group, 0.00, 0.14, 11.46, 14.15, 0.04, WALL_H); // Celosía aluminio negro piso-a-techo Oeste Cocina N1 (continúa columna fachada A-201/301/401)
  addWall(level1Group, 0.00, 5.52, 14.15, 14.35);               // Sur Exterior Cocina + B-V

  // Dorm 1 Clóset E + Dorm 2 Clóset E + Dorm 3 Clóset E (muro continuo al pasadizo sin muescas)
  addWall(level1Group, 5.30, 5.45, 0.20, 1.90);
  addWall(level1Group, 4.68, 5.45, 1.85, 1.97);                 // Tapa Sur Clóset E Dorm 1
  addWall(level1Group, 4.36, 4.48, 3.02, 4.74);                 // Muro Este Dorm 2 continuo en pasadizo
  addWall(level1Group, 3.73, 4.48, 4.62, 4.74);                 // Tabique Sur Clóset Dorm 2
  addWall(level1Group, 3.41, 3.53, 6.48, 8.26);                 // Muro Este Dorm 3 (vano puerta z = 5.68..6.48)
  addWall(level1Group, 2.81, 3.53, 6.48, 6.60);                 // Tabique Norte Clóset Dorm 3

  // Baño 1 Principal, Ducto y Baño 2 (Este — muro Oeste continuo x=5.38..5.52 sin hendidura en ducto)
  addWall(level1Group, 5.38, 7.00, 1.90, 2.02);
  addWall(level1Group, 6.86, 7.00, 2.02, 4.48);
  addWall(level1Group, 5.38, 5.52, 2.82, 4.48);                 // Muro Oeste B-P (vano puerta 2.02..2.82)
  addWall(level1Group, 5.38, 7.00, 4.48, 4.63);                 // Muro Norte Ducto (0.15 m)
  addWall(level1Group, 5.38, 5.52, 4.63, 5.13);                 // Muro Oeste continuo frente al ducto (cero muesca!)
  addWall(level1Group, 6.10, 6.45, 4.63, 5.13);                 // Placa estructural Este del ducto (pozo 5.52..6.10 hueco!)
  addWall(level1Group, 5.38, 7.00, 5.13, 5.28);                 // Muro Sur Ducto (0.15 m)
  addWall(level1Group, 6.86, 7.00, 5.28, 7.85);
  addWall(level1Group, 5.38, 5.52, 6.08, 7.85);                 // Muro Oeste B-2 (vano puerta 5.28..6.08)
  addWall(level1Group, 5.38, 7.00, 7.72, 7.85);

  // Pasadizo Este + Puerta Principal + Cocina + B-V N1 (1.25 m CAD) + Ducto B-V hueco
  addWall(level1Group, 5.38, 5.52, 7.72, 10.42);                // Muro Este continuo (x=5.38..5.52) hasta puerta Cedro
  addDoor(level1Group, 5.38, 11.30, 0.88, Math.PI, 2.08, true); // Puerta Cedro abre 90° Oeste sobre acceso Foyer
  addWall(level1Group, 5.38, 5.52, 11.32, 14.35);               // Muro Este Foyer + B-V
  addWall(level1Group, 0.88, 3.22, 11.32, 11.46);               // Divisor Sala | Cocina (vano puerta 3.22..4.01)
  addWall(level1Group, 4.01, 4.13, 11.32, 14.15);               // Muro Este Cocina / Oeste B-V (B-V ancho 1.25 m!)
  addWall(level1Group, 4.01, 4.63, 12.15, 12.27);               // Muro Norte B-V (vano puerta 4.63..5.38)
  addWall(level1Group, 4.13, 4.63, 13.45, 13.57);               // Muro Norte Ducto SW de B-V (hueco interior!)
  addWall(level1Group, 4.51, 4.63, 13.57, 14.15);               // Muro Este Ducto SW de B-V

  // Escalera N1 CAD EXACTA: ÚNICAMENTE pasos 1..7 (z=8.45..10.20) pegados al muro Este x=5.38; piso SPC libre bajo 8..15!
  for (let i = 0; i < 7; i++) {
    const zS = 10.20 - i * 0.25;
    const hStep = (i + 1) * 0.185;
    addBox(level1Group, 4.48, 5.38, 0.014, hStep - 0.03, zS - 0.25, zS, mats.wallBody);
    addBox(level1Group, 4.48, 5.38, hStep - 0.03, hStep, zS - 0.25, zS + 0.01, mats.oakWood);
  }
  addBox(level1Group, 4.45, 4.48, 0.015, 1.32, 8.45, 10.20, mats.glass);
  addBox(level1Group, 4.445, 4.485, 1.32, 1.36, 8.45, 10.20, mats.chrome);

  // Puertas N1 abiertas 100% a 90° (según CAD acotado)
  addDoor(level1Group, 5.36, 4.46, 0.84, Math.PI / 2);          // Suite Dorm 1: en corredor frente a esquina Sur B-1, abre 90° Norte pegada muro Este
  addDoor(level1Group, 5.56, 2.06, 0.72, 0);                    // B-P abre 90° Este pegada muro Norte (cero choque inodoro)
  addDoor(level1Group, 4.35, 4.74, 0.76, Math.PI);              // Dorm 2 abre 90° Oeste pegada tapa Sur clóset (sin meterse en clóset!)
  addDoor(level1Group, 3.43, 5.70, 0.76, Math.PI);              // Dorm 3 abre 90° Oeste pegada muro Norte
  addDoor(level1Group, 5.56, 5.32, 0.72, 0);                    // B-2 abre 90° Este pegada muro Norte (cero choque inodoro)
  addDoor(level1Group, 4.00, 11.46, 0.76, -Math.PI / 2);        // Cocina abre 90° Sur pegada muro B-V
  addDoor(level1Group, 5.34, 12.27, 0.66, -Math.PI / 2);        // B-V N1: bisagra ESTE, abre 90° Sur pegada muro Este (opuesta al lavadero!)

  // 1.4 Clósets, Dormitorios, Sala-Comedor y Cocina N1
  addClosetMIAMI(level1Group, 0.14, 0.84, 0.20, 1.54, "+X", 3, 2.30);
  addClosetMIAMI(level1Group, 4.68, 5.28, 0.20, 1.85, "-X", 3, 2.30);
  addBox(level1Group, 1.55, 4.05, 0.015, 0.024, 0.55, 2.55, mats.rug);
  addDetailedBed(level1Group, 2.82, 1.24, 1.58, 1.98, Math.PI, "both");

  addClosetMIAMI(level1Group, 3.73, 4.33, 3.04, 4.60, "-X", 3, 2.30);
  addBox(level1Group, 1.45, 3.35, 0.015, 0.024, 3.25, 5.25, mats.rug);
  addDetailedBed(level1Group, 2.32, 4.08, 1.28, 1.94, Math.PI, "left");

  addClosetMIAMI(level1Group, 2.81, 3.39, 6.62, 8.12, "-X", 3, 2.30);
  addDetailedBed(level1Group, 1.85, 7.12, 1.15, 1.92, 0, "right");

  addBox(level1Group, 1.10, 3.02, 0.015, 0.024, 8.55, 10.75, mats.rug);
  addDetailedSofa(level1Group, 2.04, 8.75, 1.78, 0.82, Math.PI);
  addDetailedCoffeeTable(level1Group, 2.04, 9.75, 0.44, 0.26, 0.36);
  addDetailedTVConsole(level1Group, 2.04, 11.02, 1.44, Math.PI);
  addDetailedPlant(level1Group, 1.18, 10.90, 0.62, 0.02);
  const dtX = 3.55, dtZ = 9.95;
  addDetailedDiningTable(level1Group, dtX, dtZ, 0.50, true);
  for (let c = 0; c < 4; c++) {
    const a = (Math.PI / 4) + (c * Math.PI) / 2;
    const cx = dtX + Math.cos(a) * 0.58, cz = dtZ + Math.sin(a) * 0.58;
    addDetailedDiningChair(level1Group, cx, cz, Math.atan2(-(dtX - cx), -(dtZ - cz)));
  }

  // Cocina N1 (doble frente paralelo + refri sin mueble alto)
  addLowerCabinetRow(level1Group, 0.16, 3.22, 11.48, 12.08, 0.018, 0.86, "+Z", 5, 1, 0.18);
  addBox(level1Group, 0.15, 1.25, 0.86, 0.90, 11.46, 12.10, mats.quartz);
  addBox(level1Group, 1.85, 3.23, 0.86, 0.90, 11.46, 12.10, mats.quartz);
  addBox(level1Group, 1.25, 1.85, 0.86, 0.90, 11.46, 11.62, mats.quartz);
  addBox(level1Group, 1.25, 1.85, 0.86, 0.90, 12.00, 12.10, mats.quartz);
  addWallTilePanel(level1Group, 0.16, 3.22, 0.90, 1.56, 11.46, 11.485, mats.subwayTile, 0.81, 0.856);
  addLavaderoInox3D(level1Group, 1.55, 11.81, 0.90, 0, 0.48, 0.36, 0.17);
  addUpperCabinetRow(level1Group, 0.16, 3.22, 11.48, 11.74, 1.56, WALL_H - 0.035, "+Z", 6);
  addBox(level1Group, 0.20, 3.19, 1.545, 1.56, 11.50, 11.72, mats.warmLed);

  addLowerCabinetRow(level1Group, 0.16, 3.22, 13.52, 14.12, 0.018, 0.86, "-Z", 5, 0);
  addBox(level1Group, 0.15, 3.23, 0.86, 0.90, 13.50, 14.15, mats.quartz);
  addWallTilePanel(level1Group, 0.16, 3.22, 0.90, 1.56, 14.125, 14.15, mats.subwayTile, 0.81, 0.856);
  addEncimeraGasFDV60(level1Group, 1.92, 13.82, 0.90, Math.PI);
  addNichoMicroondas3D(level1Group, 0.20, 1.15, 13.84, 14.12, 1.56, WALL_H - 0.035, "-Z");
  addUpperCabinetRow(level1Group, 1.15, 1.62, 13.84, 14.12, 1.56, WALL_H - 0.035, "-Z", 1);
  addUpperCabinetRow(level1Group, 1.62, 2.22, 13.84, 14.12, 1.70, WALL_H - 0.035, "-Z", 2);
  addCampanaFDVClass60(level1Group, 1.92, 14.12, 1.56, Math.PI);
  addUpperCabinetRow(level1Group, 2.22, 3.20, 13.84, 14.12, 1.56, WALL_H - 0.035, "-Z", 2);
  addBox(level1Group, 2.23, 3.18, 1.545, 1.56, 13.86, 14.10, mats.warmLed);
  addRefriNegra3D(level1Group, 3.63, 13.78, Math.PI, 0.70, 1.80, 0.64); // Sin mueble alto encima

  // 1.5 Baños N1 (B-P, B-2 doble mampara + B-V N1)
  addWallTilePanel(level1Group, 5.52, 6.86, 0.02, WALL_H - 0.04, 2.02, 2.036, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 6.844, 6.86, 0.02, WALL_H - 0.04, 2.02, 4.48, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 5.52, 6.86, 0.02, WALL_H - 0.04, 4.464, 4.48, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 5.52, 5.536, 0.02, WALL_H - 0.04, 2.82, 4.48, mats.bathWallTile, 1.20, 1.20);
  addBox(level1Group, 5.52, 6.86, 0.016, 0.095, 3.58, 3.66, mats.greyTile);
  addDetailedShowerZ(level1Group, 3.62, 5.53, 6.85, 6.84, 4.05, "E");
  addDetailedToilet(level1Group, 6.555, 3.22, -Math.PI / 2);
  addDetailedVanity(level1Group, 6.62, 2.45, 0.70, -Math.PI / 2, true);

  addWallTilePanel(level1Group, 5.52, 6.86, 0.02, WALL_H - 0.04, 5.28, 5.296, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 6.844, 6.86, 0.02, WALL_H - 0.04, 5.28, 7.72, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 5.52, 6.86, 0.02, WALL_H - 0.04, 7.704, 7.72, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 5.52, 5.536, 0.02, WALL_H - 0.04, 6.08, 7.72, mats.bathWallTile, 1.20, 1.20);
  addBox(level1Group, 5.52, 6.86, 0.016, 0.095, 6.82, 6.90, mats.greyTile);
  addDetailedShowerZ(level1Group, 6.86, 5.53, 6.85, 6.84, 7.28, "E");
  addDetailedToilet(level1Group, 6.555, 6.46, -Math.PI / 2);
  addDetailedVanity(level1Group, 6.62, 5.70, 0.68, -Math.PI / 2, true);

  addWallTilePanel(level1Group, 4.13, 4.146, 0.02, WALL_H - 0.04, 12.27, 13.45, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 4.63, 4.646, 0.02, WALL_H - 0.04, 13.45, 14.15, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 5.364, 5.38, 0.02, WALL_H - 0.04, 12.27, 14.15, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 4.63, 5.38, 0.02, WALL_H - 0.04, 14.134, 14.15, mats.bathWallTile, 1.20, 1.20);
  addDetailedVanity(level1Group, 4.37, 12.78, 0.66, Math.PI / 2, true);
  addDetailedToilet(level1Group, 4.98, 13.845, Math.PI);

  // 1.6 Zócalos N1 (7 cm SPC, libres de Z-fighting y CERO cruces en puertas)
  addZocalo(level1Group, 0.88, 4.68, 0.201, 0.215, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 0.88, 4.48, 2.885, 2.899, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 5.285, 5.299, 0.20, 1.85, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 4.68, 5.38, 1.971, 1.985, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 1.00, 4.36, 3.021, 3.035, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 0.985, 0.999, 4.55, 5.56, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 1.00, 3.59, 5.545, 5.559, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 1.00, 3.53, 5.681, 5.695, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 0.985, 0.999, 6.90, 8.14, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 1.00, 2.81, 8.125, 8.139, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 1.00, 3.53, 8.261, 8.275, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 4.481, 4.495, 3.02, 4.74, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 5.365, 5.379, 2.82, 5.28, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 5.365, 5.379, 6.08, 7.72, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 5.365, 5.379, 7.72, 10.42, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 5.365, 5.379, 11.32, 12.15, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 0.88, 3.22, 11.305, 11.319, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 4.01, 4.63, 12.135, 12.149, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 3.995, 4.009, 11.46, 13.50, 0.07, mats.zocaloSPC);

  // =========================================================================
  // NIVEL 2 AZOTEA (100% PORCELANATO GRIS 60×60 + ESTAR + BAÑO N2 + TERRAZA + LAVANDERÍA + JARDINES)
  // =========================================================================
  // 2.1 Losa estructural N2 (libre sobre pozo escalera x=4.48..5.38 z=6.20..10.35, ducto central x=5.50..6.10 z=4.61..5.11, retranqueo x=6.45..7.00 z=4.61..5.11 y ducto N x=5.54..5.96 z=0.12..0.53)
  addBox(level2Group, 0.00, 5.54, -0.14, 0.00, 0.00, 0.53, mats.slabEdge);
  addBox(level2Group, 5.96, 7.00, -0.14, 0.00, 0.00, 0.53, mats.slabEdge);
  addBox(level2Group, 0.00, 7.00, -0.14, 0.00, 0.53, 4.61, mats.slabEdge);
  addBox(level2Group, 0.00, 5.50, -0.14, 0.00, 4.61, 5.11, mats.slabEdge);
  addBox(level2Group, 6.10, 6.45, -0.14, 0.00, 4.61, 5.11, mats.slabEdge);
  addBox(level2Group, 0.00, 6.86, -0.14, 0.00, 5.11, 6.20, mats.slabEdge);
  addBox(level2Group, 0.00, 4.48, -0.14, 0.00, 6.20, 10.35, mats.slabEdge);
  addBox(level2Group, 5.38, 6.86, -0.14, 0.00, 6.20, 6.54, mats.slabEdge);
  addBox(level2Group, 5.38, 7.75, -0.14, 0.00, 6.54, 8.45, mats.slabEdge);
  addBox(level2Group, 5.38, 8.80, -0.14, 0.00, 8.45, 12.90, mats.slabEdge);
  addBox(level2Group, 0.00, 5.52, -0.14, 0.00, 10.35, 14.35, mats.slabEdge);

  // Pisos 100% Porcelanato Gris 60x60 en Estar, Hall, Baño N2, Terraza, Lavandería (CERO SPC!)
  addFloorBox(level2Group, 0.75, 3.38, 0.00, 0.015, 0.90, 4.03, mats.greyTile, 2.40, 2.40);   // Terraza Norte frente Sala Estar
  addFloorBox(level2Group, 0.75, 2.92, 0.00, 0.015, 4.03, 10.30, mats.greyTile, 2.40, 2.40);  // Terraza Principal
  addFloorBox(level2Group, 3.38, 5.54, 0.00, 0.015, 0.20, 0.53, mats.greyTile, 2.40, 2.40);   // Sala Estar N2 franja NW ducto
  addFloorBox(level2Group, 5.96, 6.86, 0.00, 0.015, 0.20, 0.53, mats.greyTile, 2.40, 2.40);   // Sala Estar N2 franja NE ducto
  addFloorBox(level2Group, 3.38, 6.86, 0.00, 0.015, 0.53, 4.46, mats.greyTile, 2.40, 2.40);   // Sala Estar N2 principal (100% Porcelanato)
  addFloorBox(level2Group, 4.48, 5.38, 0.00, 0.015, 4.46, 6.20, mats.greyTile, 2.40, 2.40);   // Hall desembarco escalera N2 (0.90 m libre)
  addFloorBox(level2Group, 3.04, 4.36, 0.00, 0.015, 4.03, 6.57, mats.greyTile, 2.40, 2.40);   // Baño Completo Azotea (1.32 × 2.54 m CAD)
  addFloorBox(level2Group, 5.38, 6.72, 0.00, 0.015, 5.26, 6.54, mats.greyTile, 2.40, 2.40);   // Vestíbulo ingreso Lavandería N2
  addFloorBox(level2Group, 5.52, 7.63, 0.00, 0.015, 6.54, 11.15, mats.greyTile, 2.40, 2.40);  // Lavandería N2 abierta al cielo

  // Jardines Elevados +30 cm con sardinel continuo y pasto natural
  addFloorBox(level2Group, 0.12, 0.63, 0.00, 0.24, 0.20, 14.18, mats.grass, 2.60, 2.60);     // Franja Oeste AREA VERDE 0.51 m
  addFloorBox(level2Group, 0.75, 3.38, 0.00, 0.24, 0.20, 0.90, mats.grass, 2.60, 2.60);      // Franja Norte Terraza
  addFloorBox(level2Group, 2.92, 4.36, 0.00, 0.24, 6.72, 10.30, mats.grass, 2.60, 2.60);     // Centro 1.44 m entre Terraza y Escalera (Sur Baño Vis)
  addFloorBox(level2Group, 0.75, 5.38, 0.00, 0.24, 10.30, 14.18, mats.grass, 2.60, 2.60);    // Gran Jardín Sur
  addFloorBox(level2Group, 7.63, 8.68, 0.00, 0.24, 8.50, 12.78, mats.grass, 2.60, 2.60);     // Brazo Este Jardín SE
  addFloorBox(level2Group, 5.52, 7.63, 0.00, 0.24, 11.15, 12.78, mats.grass, 2.60, 2.60);    // Brazo Sur Jardín SE

  addWall(level2Group, 0.75, 3.38, 0.86, 0.96, 0.30, 0);        // Sardinel +30 cm Norte Terraza
  addWall(level2Group, 2.88, 2.98, 6.72, 10.32, 0.30, 0);       // Sardinel +30 cm Este Terraza
  addWall(level2Group, 0.75, 4.36, 10.26, 10.36, 0.30, 0);      // Sardinel +30 cm Sur Terraza
  addWall(level2Group, 7.60, 7.70, 8.50, 11.20, 0.30, 0);       // Sardinel +30 cm Este Lavandería
  addWall(level2Group, 5.52, 7.70, 11.10, 11.20, 0.30, 0);      // Sardinel +30 cm Sur Lavandería

  // 2.2 Envolvente Azotea: Alféizar H=0.60 + Baranda ÚNICA H=1.20 + Muros, Ductos, Escalera, Baño N2 y Lavandería
  addWall(level2Group, 0.00, 5.42, 0.00, 0.20);
  addWall(level2Group, 6.08, 7.00, 0.00, 0.20);
  // Ducto hueco Norte Sala Estar (X = 5.42..6.08, Z = 0.00..0.65)
  addWall(level2Group, 5.42, 6.08, 0.00, 0.12);
  addWall(level2Group, 5.42, 5.54, 0.12, 0.65);
  addWall(level2Group, 5.96, 6.08, 0.12, 0.65);
  addWall(level2Group, 5.54, 5.96, 0.53, 0.65);
  // Borde Oeste CAD: Alféizar H=0.60 (0.12 m) + AREA VERDE (0.51 m) + ÚNICA Baranda Cristal + Acero Inox H=1.20 m
  addWall(level2Group, 0.00, 0.12, 0.20, 14.35, 0.60, 0);       // Alféizar Oeste H=0.60 m (SIN vidrio arriba)
  addBalconyRail(level2Group, 0.63, 0.75, 0.20, 14.18, 1.20, 0.30); // Única baranda H=1.20 m sobre sardinel interno
  // Mocheta NW Sala Estar + Mampara Sistema Nova 3.71 m hacia Terraza
  addWall(level2Group, 3.36, 3.50, 0.20, 0.90);
  addWindowSegment(level2Group, 3.36, 3.48, 0.90, 3.91, 0.04, WALL_H, 3, true);

  // Muro Este Sala Estar (4.26 m continuo hasta muro Norte del Ducto Central)
  addWall(level2Group, 6.86, 7.00, 0.20, 4.61);

  // Ducto Central (0.15 + 0.50 + 0.15 = 0.80 m N-S): Ducto hueco al OESTE (X), columna sólida al ESTE, retranqueo 0.50 m libre
  addWall(level2Group, 5.38, 7.00, 4.46, 4.61);                 // Muro Norte 0.15 m alineado a x=5.38 (pasillo 0.90 m)
  addWall(level2Group, 5.38, 5.50, 4.61, 5.26);                 // Muro Oeste 0.12 m
  addWall(level2Group, 6.10, 6.45, 4.61, 5.26);                 // Columna/Placa estructural Este del ducto
  addWall(level2Group, 5.38, 6.86, 5.11, 5.26);                 // Muro Sur 0.15 m

  // Lavandería N2 (Vestíbulo 1.13 m + quiebre 0.15 m hacia Este + bay principal)
  addWall(level2Group, 6.72, 6.86, 5.26, 6.54);                 // Muro Este vestíbulo (retranqueado vs Sala Estar)
  addWall(level2Group, 6.72, 7.75, 6.39, 6.54);                 // Quiebre horizontal 0.15 m
  addWall(level2Group, 7.63, 7.75, 6.54, 8.52);
  addWall(level2Group, 7.63, 8.80, 8.40, 8.52);
  addWall(level2Group, 8.68, 8.80, 8.52, 12.90);
  addWall(level2Group, 5.38, 8.80, 12.78, 12.90);
  addWall(level2Group, 5.38, 5.52, 10.48, 14.35);               // Muro continuo Este escalera -> Jardín Sur (H=2.50 CAD)
  addWall(level2Group, 0.00, 5.52, 14.18, 14.35, 2.10, 0);      // MURO H=2.10 CAD Sur Jardín
  addWall(level2Group, 4.85, 5.38, 13.28, 14.18);               // Ducto SE en jardín

  // Baño Completo Azotea (2.54 × 1.32 m interior CAD, z = 3.91..6.72, holgura real puerta vs lavadero!)
  addWall(level2Group, 2.92, 4.48, 3.91, 4.03);
  addWall(level2Group, 2.92, 3.04, 4.03, 6.72);
  addWall(level2Group, 4.36, 4.48, 4.75, 6.72);                 // Vano puerta z = 4.03..4.75
  addWall(level2Group, 2.92, 3.72, 6.57, 6.72);                 // Muro Sur macizo Oeste
  addWindowSegment(level2Group, 3.72, 4.36, 6.57, 6.72, 1.85, WALL_H - 0.15, 1, false); // Ventana alta ventilación hacia jardín
  addDoor(level2Group, 4.36, 4.03, 0.68, Math.PI);              // Puerta B-Az abre 90° Oeste pegada muro Norte (16 cm libre del lavadero!)
  addWallTilePanel(level2Group, 3.04, 3.056, 0.02, WALL_H - 0.04, 4.03, 6.57, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level2Group, 3.04, 4.36, 0.02, WALL_H - 0.04, 4.03, 4.046, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level2Group, 3.04, 4.36, 0.02, WALL_H - 0.04, 6.554, 6.57, mats.bathWallTile, 1.20, 1.20);
  addBox(level2Group, 3.04, 4.36, 0.016, 0.095, 5.68, 5.76, mats.greyTile);
  addDetailedShowerZ(level2Group, 5.72, 3.05, 4.35, 3.70, 6.55, "S");
  addDetailedToilet(level2Group, 3.345, 5.18, Math.PI / 2);
  addDetailedVanity(level2Group, 3.28, 4.42, 0.60, Math.PI / 2, true);

  // Caja Escalera N2 (desembarco Norte z=6.20 abierto al Hall y Puerta Lavandería en x=5.50 pegada al ducto)
  addWall(level2Group, 4.36, 4.48, 6.72, 10.48);
  addWall(level2Group, 4.48, 5.38, 10.35, 10.48);
  addWall(level2Group, 5.38, 5.52, 6.20, 10.48);                // Deja vano z=5.26..6.20 libre para puerta Lavandería
  addDoor(level2Group, 5.50, 5.26, 0.84, 0);                    // Puerta Lavandería abre 90° Este pegada cara Sur ducto
  for (let i = 0; i < 14; i++) {
    const zA = 6.20 + i * (4.15 / 14);
    const yTop = -(i + 1) * (FLOOR2_Y / 15) + 0.04;
    addBox(level2Group, 4.48, 5.38, Math.max(-FLOOR2_Y + 0.2, yTop - 0.14), yTop - 0.02, zA, zA + 0.285, mats.wallBody);
    addBox(level2Group, 4.48, 5.38, yTop - 0.02, yTop + 0.01, zA - 0.01, zA + 0.295, mats.oakWood);
  }

  // Mobiliario N2: Sala de Estar + Terraza + Jardines + Lavandería (Amazonas + 1 Lavadora mirando Oeste)
  addBox(level2Group, 4.00, 6.40, 0.016, 0.025, 1.05, 3.45, mats.rug);
  addDetailedSofa(level2Group, 4.08, 2.25, 1.86, 0.82, -Math.PI / 2);
  addDetailedCoffeeTable(level2Group, 5.15, 2.25, 0.45, 0.27, 0.36);
  addDetailedArmchair(level2Group, 5.20, 1.05, Math.PI, mats.fabricCream);
  addDetailedTVConsole(level2Group, 6.62, 2.25, 1.42, Math.PI / 2);

  addDetailedSofa(level2Group, 2.04, 2.65, 1.86, 0.78, Math.PI, mats.oakWood, mats.fabricWarm);
  addBox(level2Group, 1.60, 2.48, 0.02, 0.34, 3.35, 3.85, mats.oakWood);
  addDetailedDiningTable(level2Group, 1.84, 7.65, 0.50, true);
  for (let c = 0; c < 4; c++) {
    const a = (Math.PI / 4) + (c * Math.PI) / 2;
    const cx = 1.84 + Math.cos(a) * 0.58, cz = 7.65 + Math.sin(a) * 0.58;
    addDetailedDiningChair(level2Group, cx, cz, Math.atan2(-(1.84 - cx), -(7.65 - cz)));
  }
  addPortableGrill3D(level2Group, 1.84, 9.40, 0);

  addGardenShrub(level2Group, 0.37, 4.60, 0.65, 0.24);
  addGardenShrub(level2Group, 2.05, 0.55, 0.75, 0.24);
  addGardenShrub(level2Group, 3.65, 8.55, 0.90, 0.24);
  addGardenShrub(level2Group, 1.85, 12.10, 1.10, 0.24);
  addGardenShrub(level2Group, 4.15, 12.80, 1.05, 0.24);
  addGardenShrub(level2Group, 8.15, 10.40, 0.95, 0.24);

  addLavarropaAmazonas3D(level2Group, 7.34, 7.15, -Math.PI / 2);
  addWasher3D(level2Group, 7.32, 7.98, -Math.PI / 2);

  // Zócalos N2 (10 cm porcelanato gris, cero cruces en puertas/mamparas)
  addZocalo(level2Group, 3.50, 5.42, 0.201, 0.215, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 6.08, 6.86, 0.201, 0.215, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 5.54, 5.96, 0.651, 0.665, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 6.845, 6.859, 0.20, 4.46, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 5.38, 6.86, 4.445, 4.459, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 5.50, 6.72, 5.261, 5.275, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 6.705, 6.719, 5.26, 6.39, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 6.72, 7.63, 6.541, 6.555, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 7.615, 7.629, 6.54, 8.40, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 3.38, 4.48, 3.895, 3.909, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 4.481, 4.495, 4.75, 6.20, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 5.521, 5.535, 6.54, 10.48, 0.10, mats.zocaloGris);

  // Techo N2 SOLO sobre áreas techadas (Sala Estar + Hall + Baño N2; Terraza, Lavandería y Jardines abiertos al cielo)
  addBox(roofGroup, 3.38, 7.00, WALL_H + 0.01, WALL_H + 0.09, 0.00, 4.46, mats.roofGlass);
  addBox(roofGroup, 4.48, 5.38, WALL_H + 0.01, WALL_H + 0.09, 4.46, 6.20, mats.roofGlass);
  addBox(roofGroup, 2.92, 4.48, WALL_H + 0.01, WALL_H + 0.09, 3.91, 6.72, mats.roofGlass);

  // =========================================================================
  // RÓTULOS CAD (N1 & N2)
  // =========================================================================
  const l1 = [
    ["DORM. PRINCIPAL", "3.80 × 2.70 m", 2.80, 1.75, 1.45],
    ["BAÑO 1 (B-P)", "2.46 × 1.37 m", 6.20, 1.75, 3.25],
    ["DORM. 2", "3.01 × 2.54 m", 2.45, 1.75, 4.15],
    ["DORM. 3", "2.96 × 2.46 m", 2.10, 1.75, 6.95],
    ["BAÑO 2 (B-2)", "2.44 × 1.37 m", 6.20, 1.75, 6.50],
    ["SALA - COMEDOR", "4.73 × 3.00 m", 2.85, 1.85, 9.80],
    ["COCINA FDV", "2.64 × 4.07 m", 2.20, 1.85, 12.80],
    ["B-V N1", "1.84 × 1.25 m", 5.05, 1.75, 13.10],
  ];
  for (const [t, d, lx, ly, lz] of l1) {
    const sp = makeRoomLabelSprite(THREE, t, d); sp.position.set(px(lx), ly, pz(lz)); labels1.add(sp);
  }

  const l2 = [
    ["SALA DE ESTAR N2", "4.26 × 3.24 m", 5.20, 1.85, 2.25],
    ["BAÑO AZOTEA", "2.54 × 1.32 m", 3.70, 1.75, 5.30],
    ["TERRAZA CALLE", "8.50 × 2.62 m", 1.84, 1.85, 6.00],
    ["LAVANDERÍA N2", "2.44 × 1.85 m", 6.72, 1.75, 8.60],
    ["ÁREA VERDE", "Jardín Privado +30cm", 2.80, 1.45, 12.10],
  ];
  for (const [t, d, lx, ly, lz] of l2) {
    const sp = makeRoomLabelSprite(THREE, t, d); sp.position.set(px(lx), ly, pz(lz)); labels2.add(sp);
  }

  root.add(level1Group);
  root.add(level2Group);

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
    dims: { width: 7.00, length: 14.35, wallHeight: WALL_H, floor2Y: FLOOR2_Y, centerX: CX, centerZ: CZ },
  };
}
