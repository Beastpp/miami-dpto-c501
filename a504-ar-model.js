import { createProFurniture } from './ar-furniture-pro.js';

// =============================================================================
// ARQUITECTURA EXACTA 1:1 - DPTO. A-504 DÚPLEX TORRE A (100.17 m²) - PROYECTO MIAMI
// Geometría fiel al Plano Acotado Oficial (6.75 × 9.55 m N1 · 5.32 × 9.55 m N2 Azotea)
//   - N1: Foyer, Sala-Comedor, Kitchenette U (FDV + microondas, sin alto sobre refri),
//     Escalera CAD pasos 1..7 + piso SPC libre, Dorm 1 + clóset c/tabique + B-P doble mampara.
//   - N2 Azotea: Terraza 3.31×2.63 + Jardín E (+30 cm) + Estar Porcelanato Gris +
//     B-V baño completo (2 baños oficiales) + Lavandería abierta (Amazonas + Lavadora) + Jardín Sur.
// =============================================================================

const WALL_H = 2.48;
const FLOOR2_Y = 2.66;
const EXPLODED_Y = 4.65;
const CX = 3.38;
const CZ = 4.78;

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

export function createA504DuplexModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "A504_Duplex_Root";

  const level1Group = new THREE.Group();
  level1Group.name = "Nivel1_A504";

  const level2Group = new THREE.Group();
  level2Group.name = "Nivel2_A504";
  level2Group.position.y = FLOOR2_Y;

  const roofGroup = new THREE.Group();
  roofGroup.name = "Techo_A504";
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

  function addDetailedShowerX(parent, xGlass, z0, z1, showerWallX, showerWallZ, headDir = "W") {
    const midZ = (z0 + z1) * 0.5;
    addBox(parent, xGlass - 0.01, xGlass + 0.01, 0.08, 1.98, z0 + 0.02, midZ + 0.01, mats.glass);
    addBox(parent, xGlass + 0.012, xGlass + 0.032, 0.08, 1.98, midZ - 0.03, z1 - 0.02, mats.glass);
    addBox(parent, xGlass - 0.015, xGlass + 0.035, 1.95, 1.99, z0 + 0.01, z1 - 0.01, mats.chrome);
    addBox(parent, xGlass + 0.004, xGlass + 0.055, 0.95, 1.12, midZ + 0.05, midZ + 0.08, mats.chrome);
    const isX = headDir === "W" || headDir === "E";
    const s = headDir === "W" ? 1 : (headDir === "E" ? -1 : 0);
    const sz = headDir === "N" ? 1 : (headDir === "S" ? -1 : 0);
    const hx = isX ? showerWallX + s * 0.24 : showerWallX;
    const hz = !isX ? showerWallZ + sz * 0.24 : showerWallZ;
    if (isX) {
      addBox(parent, showerWallX, hx, 2.02, 2.05, showerWallZ - 0.012, showerWallZ + 0.012, mats.chrome);
    } else {
      addBox(parent, showerWallX - 0.012, showerWallX + 0.012, 2.02, 2.05, showerWallZ, hz, mats.chrome);
    }
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.018, 18), mats.chrome);
    head.position.set(px(hx), 2.00, pz(hz));
    parent.add(head);
    const mx = isX ? showerWallX + s * 0.02 : showerWallX;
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
        addBox(parent, x0, x0 + doorT, doorY0 + 0.004, doorY1 - 0.004, za, zb, mats.woodMelamine);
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
    const doorT = 0.018, span = z1 - z0, step = span / doors;
    const drawHandle = (uPos) => {
      addBox(parent, x1 + 0.001, x1 + 0.027, 0.99, 1.006, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
      addBox(parent, x1 + 0.001, x1 + 0.027, 1.294, 1.310, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
      addBox(parent, x1 + 0.028, x1 + 0.044, 0.94, 1.36, uPos - 0.008, uPos + 0.008, mats.aluminumHandle);
    };
    const handlePosForDoor = (i, u0, u1) => {
      if (doors === 1) return singleEdge === "max" ? (u1 - 0.055) : (u0 + 0.055);
      if (i % 2 === 0) return (i + 1 < doors) ? (u1 - 0.048) : (u0 + 0.048);
      return u0 + 0.048;
    };
    addBox(parent, x0, x1 - doorT - 0.006, 0.015, yTop, z0, z1, mats.closetWhite);
    addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, 0.065, yTop - 0.004, z0 + 0.004, z1 - 0.004, mats.cabinetGap);
    addBox(parent, x1 - doorT - 0.005, x1 - 0.012, 0.015, 0.064, z0, z1, mats.closetWhite);
    for (let i = 0; i < doors; i++) {
      const u0 = z0 + i * step + (i === 0 ? 0.002 : 0.003), u1 = z0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
      addBox(parent, x1 - doorT, x1, 0.066, yTop - 0.003, u0, u1, mats.cabinetWhiteDoor);
      drawHandle(handlePosForDoor(i, u0, u1));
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

  function addBarStool3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    for (const sx of [-0.15, 0.15]) for (const sz of [-0.15, 0.15]) {
      addPart(g, new THREE.CylinderGeometry(0.014, 0.011, 0.68, 10), mats.darkFrame, sx, 0.34, sz);
    }
    addPart(g, new THREE.BoxGeometry(0.30, 0.016, 0.016), mats.darkFrame, 0, 0.24, -0.15);
    addPart(g, new THREE.BoxGeometry(0.30, 0.016, 0.016), mats.darkFrame, 0, 0.24, 0.15);
    addPart(g, new THREE.BoxGeometry(0.34, 0.055, 0.34), mats.fabricCream, 0, 0.70, 0);
    addPart(g, new THREE.BoxGeometry(0.32, 0.16, 0.05), mats.fabricWarm, 0, 0.84, 0.15);
    return g;
  }

  function addBBQStation3D(parent, cx, cz) {
    addBox(parent, cx - 0.24, cx + 0.24, 0.016, 0.86, cz - 0.65, cz + 0.65, mats.oakWood);
    addBox(parent, cx - 0.26, cx + 0.26, 0.86, 0.90, cz - 0.67, cz + 0.67, mats.quartz);
    addBox(parent, cx - 0.18, cx + 0.18, 0.90, 0.96, cz - 0.45, cz + 0.10, mats.castIron);
    for (let gz = cz - 0.40; gz <= cz + 0.05; gz += 0.09) {
      addBox(parent, cx - 0.16, cx + 0.16, 0.96, 0.975, gz - 0.008, gz + 0.008, mats.chrome);
    }
    addLavaderoInox3D(parent, cx, cz + 0.40, 0.90, Math.PI / 2, 0.32, 0.30, 0.14);
  }

  // =========================================================================
  // NIVEL 1 (6.75 × 9.55 m · FOYER + SALA + KITCHENETTE + ESCALERA + DORM 1 + B-P)
  // =========================================================================
  addBox(level1Group, 0.08, 1.56, -0.14, 0.00, 0.00, 2.35, mats.slabEdge);
  addBox(level1Group, 0.95, 6.75, -0.14, 0.00, 0.85, 9.55, mats.slabEdge);
  addBox(level1Group, 0.00, 1.07, -0.14, 0.00, 7.55, 9.25, mats.slabEdge);

  addFloorBox(level1Group, 0.20, 1.56, 0.00, 0.014, 0.15, 2.20, mats.woodFloor, 2.40, 2.16);
  addFloorBox(level1Group, 1.56, 6.63, 0.00, 0.014, 0.98, 9.35, mats.woodFloor, 2.40, 2.16);
  addFloorBox(level1Group, 2.50, 6.63, 0.002, 0.018, 3.60, 5.45, mats.ivoryTile, 2.40, 2.40);
  addFloorBox(level1Group, 0.15, 2.38, 0.002, 0.020, 7.68, 9.20, mats.greyTile, 2.40, 2.40);

  // Perímetro + Muros N1
  addWall(level1Group, 0.08, 0.26, 0.00, 0.15);
  addWall(level1Group, 1.16, 1.56, 0.00, 0.15);
  addDoor(level1Group, 0.26, 0.15, 0.86, -Math.PI / 2, 2.08, true); // Cedro + palanca entrada N
  addWall(level1Group, 0.08, 0.22, 0.15, 2.35);
  addWall(level1Group, 0.08, 1.56, 2.20, 2.35);
  addWall(level1Group, 1.44, 1.56, 0.00, 0.98);
  addWall(level1Group, 1.44, 6.75, 0.85, 0.98);
  addWall(level1Group, 1.43, 1.56, 2.20, 7.65);

  addWall(level1Group, 6.63, 6.75, 0.85, 1.25);
  addWindowSegment(level1Group, 6.63, 6.75, 1.25, 3.55, 0.04, WALL_H, 3); // Mampara Piso-Techo Sala
  addWall(level1Group, 6.63, 6.75, 3.55, 4.35);
  addWindowSegment(level1Group, 6.63, 6.75, 4.35, 5.40, 1.05, WALL_H, 2); // Ventana Cocina
  addWall(level1Group, 6.63, 6.75, 5.40, 6.85);
  addWindowSegment(level1Group, 6.63, 6.75, 6.85, 8.95, 0.85, WALL_H, 2); // Ventana Dorm 1
  addWall(level1Group, 6.63, 6.75, 8.95, 9.55);
  addWall(level1Group, 0.95, 6.75, 9.35, 9.55);

  addWall(level1Group, 2.50, 6.63, 5.45, 5.58);                 // Norte escalera
  addWall(level1Group, 2.50, 6.63, 6.45, 6.58);                 // Sur escalera
  addWall(level1Group, 2.38, 3.12, 7.25, 7.37);                 // Tabique Norte clóset Dorm 1!
  addWall(level1Group, 2.38, 2.50, 7.25, 9.35);                 // Muro Oeste Dorm 1 / Este B-P
  addDoor(level1Group, 2.44, 6.58, 0.78, 0);                    // Puerta Suite Dorm 1 abre 90° Este flush escalera

  // Baño Principal SW N1 (ducto Sur + doble mampara + regadera en pared sólida Oeste)
  addWall(level1Group, 0.00, 1.62, 7.55, 7.68);
  addWall(level1Group, 0.00, 0.15, 7.55, 9.25);
  addWall(level1Group, 0.00, 1.07, 9.12, 9.25);
  addWall(level1Group, 0.95, 1.07, 9.12, 9.55);
  addDoor(level1Group, 2.34, 7.68, 0.68, -Math.PI / 2);         // Puerta B-P abre 90° Sur pegada muro E (cero choque vanidad)

  // Escalera N1 CAD EXACTA: únicamente pasos 1..7 (x=2.55..4.30), piso SPC 100% libre bajo 8..15
  for (let i = 0; i < 7; i++) {
    const xW = 2.55 + i * 0.25;
    const hStep = (i + 1) * 0.185;
    addBox(level1Group, xW, xW + 0.25, 0.014, hStep - 0.03, 5.58, 6.45, mats.wallBody);
    addBox(level1Group, xW - 0.01, xW + 0.25, hStep - 0.03, hStep, 5.58, 6.45, mats.oakWood);
  }

  // Mobiliario Sala, Comedor & Kitchenette U N1
  addBox(level1Group, 3.90, 6.35, 0.015, 0.024, 1.15, 2.95, mats.rug);
  addDetailedSofa(level1Group, 5.95, 2.05, 1.84, 0.82, Math.PI / 2);
  addDetailedCoffeeTable(level1Group, 4.90, 2.05, 0.44, 0.26, 0.36);
  addDetailedArmchair(level1Group, 3.55, 2.05, -Math.PI / 2);
  addDetailedTVConsole(level1Group, 4.90, 1.18, 1.48, 0);
  addDetailedPlant(level1Group, 6.35, 1.25, 0.60, 0.02);

  const dtX = 2.75, dtZ = 3.35;
  addDetailedDiningTable(level1Group, dtX, dtZ, 0.48, true);
  for (let c = 0; c < 4; c++) {
    const a = (Math.PI / 4) + (c * Math.PI) / 2;
    const cx = dtX + Math.cos(a) * 0.56, cz = dtZ + Math.sin(a) * 0.56;
    addDetailedDiningChair(level1Group, cx, cz, Math.atan2(-(dtX - cx), -(dtZ - cz)));
  }

  addLowerCabinetRow(level1Group, 4.38, 6.00, 3.65, 4.25, 0.018, 0.88, "-Z", 4);
  addBox(level1Group, 4.36, 6.02, 0.88, 0.92, 3.63, 4.27, mats.quartz);
  addBarStool3D(level1Group, 4.85, 3.38, Math.PI);
  addBarStool3D(level1Group, 5.55, 3.38, Math.PI);
  addLowerCabinetRow(level1Group, 6.00, 6.60, 3.65, 4.84, 0.018, 0.86, "-X", 2, -1, 0.20);
  addBox(level1Group, 5.98, 6.62, 0.86, 0.90, 3.65, 4.08, mats.quartz);
  addBox(level1Group, 5.98, 6.62, 0.86, 0.90, 4.58, 4.84, mats.quartz);
  addBox(level1Group, 6.46, 6.62, 0.86, 0.90, 4.08, 4.58, mats.quartz);
  addBox(level1Group, 5.98, 6.12, 0.86, 0.90, 4.08, 4.58, mats.quartz);
  addWallTilePanel(level1Group, 6.60, 6.62, 0.90, 1.05, 4.35, 5.40, mats.subwayTile, 0.81, 0.856);
  addLavaderoInox3D(level1Group, 6.30, 4.33, 0.90, -Math.PI / 2, 0.46, 0.36, 0.17);
  addRefriNegra3D(level1Group, 2.88, 5.12, Math.PI, 0.72, 1.80, 0.64); // Sin mueble alto encima
  addLowerCabinetRow(level1Group, 3.26, 6.56, 4.84, 5.42, 0.018, 0.86, "-Z", 5, 0);
  addBox(level1Group, 3.26, 6.62, 0.86, 0.90, 4.82, 5.45, mats.quartz);
  addWallTilePanel(level1Group, 3.26, 6.62, 0.90, 1.56, 5.42, 5.445, mats.subwayTile, 0.81, 0.856);
  addEncimeraGasFDV60(level1Group, 4.70, 5.12, 0.90, Math.PI);
  addNichoMicroondas3D(level1Group, 3.28, 4.20, 5.14, 5.42, 1.56, WALL_H - 0.035, "-Z");
  addUpperCabinetRow(level1Group, 4.20, 4.40, 5.14, 5.42, 1.56, WALL_H - 0.035, "-Z", 1);
  addUpperCabinetRow(level1Group, 4.40, 5.00, 5.14, 5.42, 1.70, WALL_H - 0.035, "-Z", 2);
  addCampanaFDVClass60(level1Group, 4.70, 5.42, 1.56, Math.PI);
  addUpperCabinetRow(level1Group, 5.00, 6.56, 5.14, 5.42, 1.56, WALL_H - 0.035, "-Z", 3);
  addBox(level1Group, 5.02, 6.52, 1.545, 1.56, 5.16, 5.40, mats.warmLed);

  // Dorm Principal & Baño 1 Principal N1
  addClosetMIAMI(level1Group, 2.50, 3.10, 7.38, 9.32, "+X", 3, 2.30);
  addBox(level1Group, 3.60, 6.10, 0.015, 0.024, 7.15, 9.05, mats.rug);
  addDetailedBed(level1Group, 4.85, 8.32, 1.58, 1.98, 0, "both");

  addWallTilePanel(level1Group, 0.15, 0.166, 0.02, WALL_H - 0.04, 7.68, 9.12, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 0.15, 1.62, 0.02, WALL_H - 0.04, 7.68, 7.696, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 1.07, 2.38, 0.02, WALL_H - 0.04, 9.334, 9.35, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 2.364, 2.38, 0.02, WALL_H - 0.04, 8.40, 9.35, mats.bathWallTile, 1.20, 1.20);
  addBox(level1Group, 0.96, 1.04, 0.016, 0.095, 7.68, 9.12, mats.greyTile);
  addDetailedShowerX(level1Group, 1.00, 7.69, 9.10, 0.17, 8.40, "W"); // Regadera en muro Oeste sólido
  addDetailedToilet(level1Group, 1.38, 9.045, Math.PI);
  addDetailedVanity(level1Group, 1.98, 9.09, 0.60, Math.PI, true);

  // Zócalos N1 (7 cm SPC)
  addZocalo(level1Group, 1.56, 6.63, 0.981, 0.995, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 0.22, 1.44, 2.185, 2.199, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 1.561, 1.575, 2.20, 7.55, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 2.50, 6.63, 5.581, 5.595, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 2.50, 6.63, 6.435, 6.449, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 3.24, 6.63, 6.581, 6.595, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 3.10, 6.63, 9.335, 9.349, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 6.615, 6.629, 8.95, 9.35, 0.07, mats.zocaloSPC);

  // =========================================================================
  // NIVEL 2 AZOTEA (TERRAZA 3.31×2.63 + ESTAR + LAVANDERÍA + B-V BAÑO COMPLETO + JARDÍN)
  // =========================================================================
  addBox(level2Group, 2.45, 6.75, -0.14, 0.00, 0.00, 2.90, mats.slabEdge);  // Terraza Norte
  addBox(level2Group, 1.43, 6.75, -0.14, 0.00, 2.85, 5.56, mats.slabEdge);  // Sala Estar N2
  addBox(level2Group, 1.43, 2.60, -0.14, 0.00, 5.56, 6.58, mats.slabEdge);  // Hall West escalera (pozo 2.60..5.75 abierto!)
  addBox(level2Group, 5.75, 6.75, -0.14, 0.00, 5.56, 6.58, mats.slabEdge);  // Losa desembarco escalera N2
  addBox(level2Group, 1.43, 6.75, -0.14, 0.00, 6.58, 7.75, mats.slabEdge);  // Hall + Lavandería N
  addBox(level2Group, 1.43, 6.75, -0.14, 0.00, 7.65, 9.55, mats.slabEdge);  // B-V completo + Jardín Sur

  // Pisos 100% Porcelanato Gris 60x60 en TODA N2
  addFloorBox(level2Group, 2.57, 5.93, 0.00, 0.015, 0.16, 2.85, mats.greyTile, 2.40, 2.40);  // Terraza (3.31 × 2.63)
  addFloorBox(level2Group, 1.56, 6.63, 0.00, 0.015, 2.95, 5.45, mats.greyTile, 2.40, 2.40);  // Sala Estar N2
  addFloorBox(level2Group, 1.56, 2.60, 0.00, 0.015, 5.45, 6.58, mats.greyTile, 2.40, 2.40);  // Hall escalera
  addFloorBox(level2Group, 5.75, 6.63, 0.00, 0.015, 5.56, 6.58, mats.greyTile, 2.40, 2.40);  // Desembarco escalera N2
  addFloorBox(level2Group, 1.56, 6.63, 0.00, 0.015, 6.58, 7.95, mats.greyTile, 2.40, 2.40);  // Acceso B-V + Lavandería
  addFloorBox(level2Group, 1.56, 3.70, 0.00, 0.015, 7.68, 9.40, mats.greyTile, 2.40, 2.40);  // B-V Baño Completo N2

  // Jardines Elevados +30 cm + Baranda Única N-S H=1.20 CAD
  addFloorBox(level2Group, 6.03, 6.63, 0.00, 0.24, 0.15, 2.85, mats.grass, 2.60, 2.60);     // Jardinera Este Terraza (0.60 m)
  addFloorBox(level2Group, 3.82, 6.63, 0.00, 0.24, 8.05, 9.40, mats.grass, 2.60, 2.60);     // Área Verde Sur (2.66×1.46)
  addBalconyRail(level2Group, 5.91, 6.03, 0.15, 2.85, 1.20, 0.30); // Única baranda N-S cristal templado + inox H=1.20m CAD
  addWall(level2Group, 3.82, 6.63, 7.95, 8.05, 0.30, 0);

  // Envolvente N2 (1:1 acotado CAD)
  addWall(level2Group, 2.45, 6.75, 0.00, 0.15);                 // Muro Norte sólido Terraza (H=2.50, SIN vidrio)
  addWall(level2Group, 2.45, 2.57, 0.15, 2.85);                 // Muro Oeste sólido Terraza
  addWall(level2Group, 6.63, 6.75, 0.15, 2.80, 0.60, 0);        // Alféizar Este H=0.60 CAD (SIN vidrio encima)
  addWall(level2Group, 1.43, 2.57, 2.85, 2.98);
  addWindowSegment(level2Group, 2.57, 6.50, 2.85, 2.97, 0.04, WALL_H, 4, true); // Mampara continua Estar -> Terraza + Área Verde
  addWall(level2Group, 6.50, 6.75, 2.78, 3.03);                 // Columna estructural SE Terraza (0.25 m CAD)
  addWall(level2Group, 1.43, 1.56, 2.85, 9.55);
  addWall(level2Group, 6.63, 6.75, 3.03, 3.15);
  addWindowSegment(level2Group, 6.63, 6.75, 3.15, 6.30, 0.85, WALL_H, 2); // Ventana Este Sala Estar N2 (3.18 m CAD)
  addWall(level2Group, 6.63, 6.75, 6.30, 9.55);
  addWall(level2Group, 1.43, 6.75, 9.40, 9.55);

  // B-V Baño Completo Azotea (2 baños oficiales: CON ducha en extremo Oeste, alineado con Baño 1 N1)
  addWall(level2Group, 1.43, 2.38, 7.65, 7.78);                 // Muro Norte ducha B-V
  addWall(level2Group, 3.70, 3.82, 7.65, 9.40);                 // Muro Este B-V
  addWall(level2Group, 3.12, 3.82, 7.65, 7.78);                 // Muro Norte Este B-V (vano puerta 2.38..3.12)
  addDoor(level2Group, 2.40, 7.74, 0.68, -Math.PI / 2);         // Puerta B-V abre 90° Sur junto al paño fijo de ducha
  addWallTilePanel(level2Group, 1.56, 1.576, 0.02, WALL_H - 0.04, 7.78, 9.40, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level2Group, 1.56, 2.38, 0.02, WALL_H - 0.04, 7.78, 7.796, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level2Group, 1.56, 3.70, 0.02, WALL_H - 0.04, 9.384, 9.40, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level2Group, 3.684, 3.70, 0.02, WALL_H - 0.04, 7.78, 9.40, mats.bathWallTile, 1.20, 1.20);
  addBox(level2Group, 2.26, 2.34, 0.016, 0.095, 7.78, 9.40, mats.greyTile);
  addDetailedShowerX(level2Group, 2.30, 7.79, 9.38, 1.58, 8.58, "W"); // Ducha doble mampara + regadera en muro Oeste
  addDetailedVanity(level2Group, 3.44, 8.20, 0.58, -Math.PI / 2, true);
  addDetailedToilet(level2Group, 3.395, 8.95, -Math.PI / 2);

  // Escalera & Lavandería N2
  addWall(level2Group, 2.48, 5.75, 5.45, 5.58);                 // Desembarco Este 5.75..6.63 abierto a Sala Estar
  addWall(level2Group, 2.48, 6.63, 6.45, 6.58);                 // Muro Sur escalera
  addWall(level2Group, 2.48, 2.60, 5.58, 6.45);
  addWall(level2Group, 3.12, 3.24, 7.25, 7.78);
  addDoor(level2Group, 3.22, 6.58, 0.76, -Math.PI / 2);         // Puerta Lavandería
  for (let i = 0; i < 13; i++) {
    const xA = 2.60 + i * (3.15 / 13);
    const yTop = -FLOOR2_Y + (i + 1) * (FLOOR2_Y / 14) + 0.04;
    addBox(level2Group, xA, xA + 0.23, Math.max(-FLOOR2_Y + 0.2, yTop - 0.14), yTop - 0.02, 5.58, 6.45, mats.wallBody);
    addBox(level2Group, xA - 0.01, xA + 0.24, yTop - 0.02, yTop + 0.01, 5.58, 6.45, mats.oakWood);
  }
  addLavarropaAmazonas3D(level2Group, 4.65, 6.90, 0);
  addWasher3D(level2Group, 5.45, 6.92, 0);

  // Mobiliario Sala de Estar N2 + Terraza + Jardines
  addBox(level2Group, 2.35, 5.65, 0.016, 0.025, 3.35, 5.15, mats.rug);
  addDetailedSofa(level2Group, 4.10, 4.75, 1.88, 0.82, 0);
  addDetailedCoffeeTable(level2Group, 4.10, 3.85, 0.44, 0.26, 0.36);
  addDetailedArmchair(level2Group, 2.35, 4.20, -Math.PI / 2, mats.fabricCream);
  addDetailedArmchair(level2Group, 5.85, 4.20, Math.PI / 2, mats.fabricCream);

  addBBQStation3D(parentOr(level2Group), 2.86, 1.50);
  addDetailedDiningTable(level2Group, 4.60, 1.55, 0.48, true);
  for (let c = 0; c < 4; c++) {
    const a = (Math.PI / 4) + (c * Math.PI) / 2;
    const cx = 4.60 + Math.cos(a) * 0.56, cz = 1.55 + Math.sin(a) * 0.56;
    addDetailedDiningChair(level2Group, cx, cz, Math.atan2(-(4.60 - cx), -(1.55 - cz)));
  }
  addGardenShrub(level2Group, 6.32, 1.50, 0.55, 0.24);
  addGardenShrub(level2Group, 4.65, 8.75, 0.90, 0.24);
  addGardenShrub(level2Group, 5.95, 8.75, 0.90, 0.24);

  // Zócalos N2 (10 cm gris)
  addZocalo(level2Group, 1.561, 1.575, 2.98, 7.55, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 6.615, 6.629, 2.98, 6.45, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 2.60, 5.75, 5.435, 5.449, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 2.60, 6.63, 6.581, 6.595, 0.10, mats.zocaloGris);

  // Techo N2 SOLO sobre Sala Estar + Hall + B-V Baño Completo
  addBox(roofGroup, 1.43, 6.75, WALL_H + 0.01, WALL_H + 0.09, 2.85, 5.58, mats.roofGlass);
  addBox(roofGroup, 1.43, 3.82, WALL_H + 0.01, WALL_H + 0.09, 7.65, 9.55, mats.roofGlass);

  // Rótulos CAD
  const l1 = [
    ["SALA - COMEDOR", "5.05 × 2.08 m", 4.45, 1.85, 2.20],
    ["KITCHENETTE FDV", "3.14 × 2.38 m", 4.80, 1.85, 4.55],
    ["DORM. PRINCIPAL", "3.64 × 2.71 m", 4.85, 1.75, 8.05],
    ["BAÑO PRINCIPAL", "2.30 × 1.20 m", 1.50, 1.75, 8.45],
  ];
  for (const [t, d, lx, ly, lz] of l1) {
    const sp = makeRoomLabelSprite(THREE, t, d); sp.position.set(px(lx), ly, pz(lz)); labels1.add(sp);
  }
  const l2 = [
    ["TERRAZA", "3.31 × 2.63 m", 4.30, 1.85, 1.50],
    ["SALA DE ESTAR N2", "5.02 × 2.29 m", 4.10, 1.85, 4.20],
    ["LAVANDERÍA N2", "2.80 × 1.40 m", 5.05, 1.75, 7.15],
    ["BAÑO COMPLETO N2", "2.25 × 1.45 m", 2.75, 1.75, 8.55],
  ];
  for (const [t, d, lx, ly, lz] of l2) {
    const sp = makeRoomLabelSprite(THREE, t, d); sp.position.set(px(lx), ly, pz(lz)); labels2.add(sp);
  }

  function parentOr(g) { return g; }

  root.add(level1Group);
  root.add(level2Group);

  let mode = "stacked", targetY2 = FLOOR2_Y, labelsEnabled = true, riseActive = false, riseElapsed = 0;
  const RISE_N1_END = 0.85, RISE_N2_START = 0.60, RISE_TOTAL = 1.55;
  function easeOutCubic(t) { const c = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1 - c, 3); }
  function syncLabelsVisibility() {
    labels1.visible = labelsEnabled && !riseActive && (mode === "n1" || mode === "exploded");
    labels2.visible = labelsEnabled && !riseActive && (mode === "stacked" || mode === "exploded" || mode === "n2");
  }
  function playRiseAnimation() {
    riseActive = true; riseElapsed = 0;
    level1Group.visible = (mode !== "n2"); level1Group.scale.y = 0.015;
    if (mode === "n1") { level2Group.visible = false; }
    else { level2Group.visible = true; level2Group.scale.y = 0.015; level2Group.position.y = (mode === "n2") ? 0 : FLOOR2_Y * 0.08; }
    syncLabelsVisibility();
  }
  function setMode(nextMode) {
    mode = nextMode || "stacked"; riseActive = false;
    level1Group.scale.y = 1.0; level2Group.scale.y = 1.0;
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
        riseActive = false; level1Group.scale.y = 1.0; level2Group.scale.y = 1.0; level2Group.position.y = targetY2; syncLabelsVisibility();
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
    dims: { width: 6.75, length: 9.55, wallHeight: WALL_H, floor2Y: FLOOR2_Y, centerX: CX, centerZ: CZ },
  };
}
