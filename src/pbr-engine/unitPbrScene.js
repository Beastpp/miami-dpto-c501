import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/**
 * Motor PBR 4K Multi-Unidad (Piloto C-501 Dúplex)
 * - Blender 5.3 beveled GLB + Draco
 * - 32 mapas 4K PBR seamless (albedo, normal, roughness, ao)
 * - ACESFilmicToneMapping + PCFSoftShadowMap + PMREMGenerator + GTAO adaptativo
 * - Modo Despiece Dúplex (Nivel 1 / Nivel 2)
 */
export async function loadUnitPbrScene({ renderer, scene, camera, specs, unitId = 'C-501', onSpecClick }) {
  const unitSpec = specs.units[unitId];
  if (!unitSpec) throw new Error(`Unit ${unitId} not found in specs_miami_verificado.json`);

  // Entorno PBR fisicamente realista
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  // Post-proceso GTAO adaptativo (desactivado si FPS < 40)
  const w = renderer.domElement.clientWidth || window.innerWidth;
  const h = renderer.domElement.clientHeight || window.innerHeight;
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const gtaoPass = new GTAOPass(scene, camera, w, h);
  gtaoPass.output = GTAOPass.OUTPUT.Default;
  gtaoPass.updateGtaoMaterial({ radius: 0.42, distanceExponent: 1.4, thickness: 0.85, scale: 1.0, samples: 12 });
  composer.addPass(gtaoPass);
  composer.addPass(new OutputPass());

  // Cargar mapas 4K PBR
  const texLoader = new THREE.TextureLoader();
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const texCache = new Map();
  function loadTex(url, srgb = false) {
    if (texCache.has(url)) return texCache.get(url);
    const t = texLoader.load(url);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = maxAniso;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    texCache.set(url, t);
    return t;
  }

  const pbrMats = new Map();
  for (const [mKey, mDef] of Object.entries(specs.materialsPBR)) {
    let mat;
    if (mKey === 'cristal_templado_nova') {
      mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(mDef.colorHex),
        roughness: mDef.roughness,
        metalness: 0.0,
        ior: mDef.ior,
        transmission: 0.78,
        transparent: true,
        opacity: 0.32,
        envMapIntensity: 1.3,
      });
    } else {
      const cfg = {
        color: new THREE.Color(mDef.colorHex),
        roughness: mDef.roughness,
        metalness: mDef.metalness,
        ior: mDef.ior || 1.5,
        envMapIntensity: 0.75,
      };
      if (mDef.texture4k) {
        const base = mDef.texture4k.replace('_albedo.webp', '');
        cfg.map = loadTex(`${base}_albedo.webp`, true);
        cfg.normalMap = loadTex(`${base}_normal.webp`, false);
        cfg.normalScale = new THREE.Vector2(mDef.normalScale || 0.3, mDef.normalScale || 0.3);
        cfg.roughnessMap = loadTex(`${base}_roughness.webp`, false);
        cfg.aoMap = loadTex(`${base}_ao.webp`, false);
        cfg.aoMapIntensity = 0.65;
        cfg.color = new THREE.Color(0xffffff);
      }
      mat = new THREE.MeshStandardMaterial(cfg);
    }
    mat.userData.materialKey = mKey;
    pbrMats.set(mKey, mat);
  }

  // Cargar GLB Draco biselado desde Blender 5.3
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/');
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  const gltf = await gltfLoader.loadAsync('assets/models/c501_draco.glb');
  const root = gltf.scene;
  root.name = `Unit_${unitId}_PBR`;

  let level1Node = null;
  let level2Node = null;

  root.traverse((obj) => {
    if (obj.name === 'Level1') level1Node = obj;
    if (obj.name === 'Level2') level2Node = obj;
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      const mKey = (obj.userData && obj.userData.materialKey) || (obj.material && obj.material.name) || 'muro_blanco_empastado';
      if (pbrMats.has(mKey)) {
        obj.material = pbrMats.get(mKey);
      }
      obj.userData.materialKey = mKey;
      // Ensure uv2 for aoMap
      if (obj.geometry && obj.geometry.attributes.uv && !obj.geometry.attributes.uv2) {
        obj.geometry.setAttribute('uv2', obj.geometry.attributes.uv);
      }
    }
  });

  scene.add(root);

  // Luminarias interiores 3000K (activas progresivamente > 18:15)
  const cx = unitSpec.boundsM.centerX;
  const cz = unitSpec.boundsM.centerZ;
  const interiorLights = [];
  for (const lz of (unitSpec.lightingZones3000K || [])) {
    const pl = new THREE.PointLight(0xffd699, 0, 8.5, 2);
    pl.position.set(lz.x - cx, lz.y, lz.z - cz);
    const spotMat = new THREE.MeshBasicMaterial({ color: 0xffdfaa, transparent: true, opacity: 0.18 });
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
      item.light.intensity = item.base * nf * 1.15;
      item.spotMat.opacity = 0.18 + nf * 0.82;
    }
  }

  // Modo Despiece Duplex (Nivel 1 / Nivel 2)
  let exploded = false;
  let explodeAnim = 0;
  const baseL2Y = level2Node ? level2Node.position.y : unitSpec.level2.yOffsetM;

  function setDuplexExploded(on) {
    exploded = Boolean(on);
  }

  function update(dt) {
    const target = exploded ? 1 : 0;
    if (Math.abs(explodeAnim - target) > 0.001) {
      explodeAnim += (target - explodeAnim) * Math.min(1, dt * 6.5);
      if (level2Node) {
        level2Node.position.y = baseL2Y + explodeAnim * 2.4;
      }
    }
  }

  // Click-to-Spec raycaster helper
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

  // Adaptive GTAO toggle based on FPS
  let gtaoEnabled = true;
  function setAdaptiveGtao(fps) {
    if (fps < 36 && gtaoEnabled) {
      gtaoEnabled = false;
      gtaoPass.enabled = false;
    } else if (fps > 50 && !gtaoEnabled) {
      gtaoEnabled = true;
      gtaoPass.enabled = true;
    }
  }

  function render() {
    if (gtaoEnabled) composer.render();
    else renderer.render(scene, camera);
  }

  function resize(nw, nh) {
    composer.setSize(nw, nh);
    gtaoPass.setSize(nw, nh);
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
