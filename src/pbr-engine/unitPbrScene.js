import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const EXTRA_MATS = {
  fabric_cream: { colorHex: '#ebe5db', roughness: 0.88, metalness: 0.0 },
  fabric_taupe: { colorHex: '#b5a999', roughness: 0.86, metalness: 0.0 },
  fabric_sage: { colorHex: '#6f7f6b', roughness: 0.84, metalness: 0.0 },
  ceramic_sanitary: { colorHex: '#fbfbfa', roughness: 0.14, metalness: 0.0 },
  tv_screen: { colorHex: '#12151a', roughness: 0.08, metalness: 0.15 },
  led_3000k: { colorHex: '#ffcf86', roughness: 0.25, metalness: 0.0, emissive: true },
};

const REPEAT_METERS = {
  ceramico_gris_60x60: 1.667,
  ceramico_marfil_60x60: 1.667,
  spc_cedro: 0.85,
  enchape_ladrillo_107x27: 1.85,
  enchape_bano_30x60: 1.667,
  cesped_natural_c501: 0.65,
  cuarzo_blanco: 1.0,
  melamina_madera_18mm: 0.85,
  puerta_cedro_principal: 0.65,
};

/**
 * Motor PBR 4K Multi-Unidad (Piloto C-501 Dúplex)
 * - Blender 5.3 sculpted & beveled GLB + Draco
 * - Lima HDRI (RGBELoader) + Cycles OPTIX baked Lightmaps (UV2)
 * - ACESFilmicToneMapping + PCFSoftShadowMap + GTAO adaptativo + UnrealBloom sutil
 */
export async function loadUnitPbrScene({ renderer, scene, camera, specs, unitId = 'C-501', onSpecClick }) {
  const unitSpec = specs.units[unitId];
  if (!unitSpec) throw new Error(`Unit ${unitId} not found in specs_miami_verificado.json`);

  // Entorno HDRI fisico de Lima (fallback RoomEnvironment)
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  let envTex;
  try {
    const hdr = await new RGBELoader().loadAsync('assets/textures-4k/lima_sky_studio.hdr');
    envTex = pmrem.fromEquirectangular(hdr).texture;
    hdr.dispose();
  } catch {
    envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  }
  scene.environment = envTex;

  const w = renderer.domElement.clientWidth || window.innerWidth;
  const h = renderer.domElement.clientHeight || window.innerHeight;
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const gtaoPass = new GTAOPass(scene, camera, w, h);
  gtaoPass.output = GTAOPass.OUTPUT.Default;
  gtaoPass.updateGtaoMaterial({ radius: 0.40, distanceExponent: 1.4, thickness: 0.85, scale: 1.0, samples: 12 });
  composer.addPass(gtaoPass);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.20, 0.45, 1.05);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  const texLoader = new THREE.TextureLoader();
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const texCache = new Map();
  function loadTex(url, srgb = false, rep = 1.0, flipY = true) {
    const cacheKey = `${url}|${rep}|${flipY}`;
    if (texCache.has(cacheKey)) return texCache.get(cacheKey);
    const t = texLoader.load(url);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rep, rep);
    t.flipY = flipY;
    t.anisotropy = maxAniso;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    texCache.set(cacheKey, t);
    return t;
  }

  // Lightmaps horneados en Blender Cycles OPTIX (UV2, flipY=false para glTF)
  const lmL1 = loadTex('assets/textures-4k/c501_l1_lightmap.webp', true, 1.0, false);
  lmL1.channel = 1;
  lmL1.wrapS = THREE.ClampToEdgeWrapping;
  lmL1.wrapT = THREE.ClampToEdgeWrapping;
  const lmL2 = loadTex('assets/textures-4k/c501_l2_lightmap.webp', true, 1.0, false);
  lmL2.channel = 1;
  lmL2.wrapS = THREE.ClampToEdgeWrapping;
  lmL2.wrapT = THREE.ClampToEdgeWrapping;

  const baseMats = new Map();
  const allMats = { ...specs.materialsPBR, ...EXTRA_MATS };
  for (const [mKey, mDef] of Object.entries(allMats)) {
    let mat;
    if (mKey === 'cristal_templado_nova') {
      mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(mDef.colorHex),
        roughness: mDef.roughness,
        metalness: 0.0,
        ior: mDef.ior || 1.52,
        transmission: 0.78,
        transparent: true,
        opacity: 0.30,
        envMapIntensity: 1.45,
      });
    } else if (mDef.emissive) {
      mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(mDef.colorHex),
        emissive: new THREE.Color(mDef.colorHex),
        emissiveIntensity: 1.4,
        roughness: 0.25,
      });
    } else {
      const rep = REPEAT_METERS[mKey] || 1.0;
      const cfg = {
        color: new THREE.Color(mDef.colorHex),
        roughness: mDef.roughness,
        metalness: mDef.metalness,
        ior: mDef.ior || 1.5,
        envMapIntensity: 0.85,
      };
      if (mDef.texture4k) {
        const base = mDef.texture4k.replace('_albedo.webp', '');
        cfg.map = loadTex(`${base}_albedo.webp`, true, rep, true);
        cfg.normalMap = loadTex(`${base}_normal.webp`, false, rep, true);
        cfg.normalScale = new THREE.Vector2(mDef.normalScale || 0.3, mDef.normalScale || 0.3);
        cfg.roughnessMap = loadTex(`${base}_roughness.webp`, false, rep, true);
        cfg.aoMap = loadTex(`${base}_ao.webp`, false, rep, true);
        cfg.aoMapIntensity = 0.55;
        cfg.color = new THREE.Color(0xffffff);
      }
      mat = new THREE.MeshStandardMaterial(cfg);
    }
    mat.userData.materialKey = mKey;
    baseMats.set(mKey, mat);
  }

  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/');
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  const gltf = await gltfLoader.loadAsync('assets/models/c501_draco.glb');
  const root = gltf.scene;
  root.name = `Unit_${unitId}_PBR`;

  let level1Node = null;
  let level2Node = null;
  const lightmappedMats = [];
  const ledMats = [];

  root.traverse((obj) => {
    if (obj.name === 'Level1') level1Node = obj;
    if (obj.name === 'Level2') level2Node = obj;
  });

  function applyLevelMaterials(node, lmTex) {
    if (!node) return;
    const perLevelCache = new Map();
    node.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
      const mKey = (obj.userData && obj.userData.materialKey) || (obj.material && obj.material.name) || 'muro_blanco_empastado';
      const base = baseMats.get(mKey) || baseMats.get('muro_blanco_empastado');
      if (mKey === 'cristal_templado_nova' || mKey === 'led_3000k') {
        obj.material = base;
        if (mKey === 'led_3000k' && !ledMats.includes(base)) ledMats.push(base);
      } else {
        let mat = perLevelCache.get(mKey);
        if (!mat) {
          mat = base.clone();
          if (obj.geometry?.attributes?.uv1 || obj.geometry?.attributes?.uv2) {
            mat.lightMap = lmTex;
            mat.lightMapIntensity = 0.78;
            lightmappedMats.push(mat);
          }
          perLevelCache.set(mKey, mat);
        }
        obj.material = mat;
      }
      obj.userData.materialKey = mKey;
    });
  }

  applyLevelMaterials(level1Node, lmL1);
  applyLevelMaterials(level2Node, lmL2);

  scene.add(root);

  const cx = unitSpec.boundsM.centerX;
  const cz = unitSpec.boundsM.centerZ;
  const interiorLights = [];
  for (const lz of (unitSpec.lightingZones3000K || [])) {
    const pl = new THREE.PointLight(0xffd699, 0, 8.5, 2);
    pl.position.set(lz.x - cx, lz.y, lz.z - cz);
    const spotMat = new THREE.MeshBasicMaterial({ color: 0xffdfaa, transparent: true, opacity: 0.22 });
    const spotDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.012, 16), spotMat);
    spotDisc.position.set(lz.x - cx, lz.y + 0.02, lz.z - cz);
    const parentNode = (lz.level === 2 && level2Node) ? level2Node : (level1Node || root);
    parentNode.add(pl);
    parentNode.add(spotDisc);
    interiorLights.push({ light: pl, base: lz.intensity || 1.8, spotMat });
  }

  function setNightFactor(f) {
    const nf = THREE.MathUtils.clamp(f, 0, 1);
    for (const item of interiorLights) {
      item.light.intensity = item.base * nf * 1.25;
      item.spotMat.opacity = 0.22 + nf * 0.78;
    }
    for (const lm of lightmappedMats) {
      lm.lightMapIntensity = THREE.MathUtils.lerp(0.78, 0.28, nf);
    }
    for (const em of ledMats) {
      em.emissiveIntensity = THREE.MathUtils.lerp(1.2, 2.4, nf);
    }
  }

  let exploded = false;
  let explodeAnim = 0;
  const baseL2Y = level2Node ? level2Node.position.y : unitSpec.level2.yOffsetM;

  function setDuplexExploded(on) { exploded = Boolean(on); }

  function update(dt) {
    const target = exploded ? 1 : 0;
    if (Math.abs(explodeAnim - target) > 0.001) {
      explodeAnim += (target - explodeAnim) * Math.min(1, dt * 6.5);
      if (level2Node) level2Node.position.y = baseL2Y + explodeAnim * 2.4;
    }
  }

  const raycaster = new THREE.Raycaster();
  function pickMaterialAt(ndcX, ndcY) {
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
    const hits = raycaster.intersectObjects(root.children, true);
    for (const h of hits) {
      const mk = h.object?.userData?.materialKey;
      if (mk && specs.materialsPBR[mk]) {
        if (onSpecClick) onSpecClick(mk, specs.materialsPBR[mk], h.object.name);
        return mk;
      }
    }
    return null;
  }

  let gtaoEnabled = true;
  function setAdaptiveGtao(fps) {
    if (fps < 36 && gtaoEnabled) { gtaoEnabled = false; gtaoPass.enabled = false; }
    else if (fps > 50 && !gtaoEnabled) { gtaoEnabled = true; gtaoPass.enabled = true; }
  }

  function render() {
    if (gtaoEnabled) composer.render();
    else renderer.render(scene, camera);
  }

  function resize(nw, nh) {
    composer.setSize(nw, nh);
    gtaoPass.setSize(nw, nh);
    bloomPass.setSize(nw, nh);
  }

  return {
    root,
    level1Node,
    level2Node,
    setDuplexExploded,
    setNightFactor,
    update,
    pickMaterialAt,
    setAdaptiveGtao,
    render,
    resize,
    dispose() {
      scene.remove(root);
      pmrem.dispose();
      dracoLoader.dispose();
    },
  };
}
