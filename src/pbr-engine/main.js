import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createMaquetaGeneral } from './maquetaGeneral.js';
import { loadUnitPbrScene } from './unitPbrScene.js';
import { createSolarEngine } from './solarEngine.js';
import { createWalkController } from './walkController.js';

const canvasWrap = document.getElementById('viewport');
const modeBadge = document.getElementById('modeBadge');
const btnEnterC501 = document.getElementById('btnEnterC501');
const btnBackMaqueta = document.getElementById('btnBackMaqueta');
const btnDuplexExplode = document.getElementById('btnDuplexExplode');
const btnTourComercial = document.getElementById('btnTourComercial');
const hudPresets = document.getElementById('hudPresets');
const presetButtons = Array.from(document.querySelectorAll('.btn-preset'));
const solarSlider = document.getElementById('solarSlider');
const solarIcon = document.getElementById('solarIcon');
const solarTime = document.getElementById('solarTime');
const specToast = document.getElementById('specToast');
const specTitle = document.getElementById('specTitle');
const specBody = document.getElementById('specBody');
const specClose = document.getElementById('specClose');
const fpsPill = document.getElementById('fpsPill');

if (btnTourComercial && (location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
  btnTourComercial.href = 'https://beastpp.github.io/miami-dpto-c501/';
  btnTourComercial.target = '_blank';
  btnTourComercial.rel = 'noopener noreferrer';
}

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
canvasWrap.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdbe8f4);
scene.fog = new THREE.FogExp2(0xdbe8f4, 0.0045);

const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.08, 320);
camera.position.set(34, 24, 34);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.485;

const hemi = new THREE.HemisphereLight(0xf6f9ff, 0xd8cfc2, 0.9);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff6e8, 2.2);
sun.position.set(22, 34, 18);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 120;
const d = 34;
sun.shadow.camera.left = -d; sun.shadow.camera.right = d; sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
sun.shadow.bias = -0.0004;
scene.add(sun);

const specs = await (await fetch('data/specs/specs_miami_verificado.json')).json();
const solarEngine = createSolarEngine({ scene, renderer, sun, hemi, geo: specs.project.geo });

let activeMode = 'maqueta';
let maqueta = null;
let unitScene = null;
let walkCtrl = null;
let exploded = false;
let currentNightFactor = 0;

function applyHour(h) {
  if (solarSlider) solarSlider.value = String(h);
  const st = solarEngine.setHour(h);
  currentNightFactor = st.nightFactor;
  if (solarIcon) solarIcon.textContent = st.icon;
  if (solarTime) solarTime.textContent = `${st.formatted} · ${st.label}`;
  if (maqueta && maqueta.setNightFactor) maqueta.setNightFactor(currentNightFactor);
  if (unitScene && unitScene.setNightFactor) unitScene.setNightFactor(currentNightFactor);
  return st;
}
applyHour(10.5);

if (solarSlider) {
  solarSlider.addEventListener('input', (e) => applyHour(e.target.value));
}
if (specClose) {
  specClose.addEventListener('click', () => { specToast.hidden = true; });
}

function showSpec(key, def) {
  specTitle.textContent = key.replace(/_/g, ' ').toUpperCase();
  specBody.textContent = def.memoriaOficial || '';
  specToast.hidden = false;
}

function setActivePresetButton(presetId) {
  for (const b of presetButtons) {
    b.classList.toggle('is-active', b.dataset.preset === presetId);
  }
}

async function enterUnit(unitId, withDive = true) {
  if (activeMode === 'unit' && unitScene) return;
  const doLoad = async () => {
    if (maqueta) { maqueta.dispose(); maqueta = null; }
    if (walkCtrl) { walkCtrl.dispose(); walkCtrl = null; }
    unitScene = await loadUnitPbrScene({
      renderer, scene, camera, specs, unitId,
      onSpecClick: (k, d) => showSpec(k, d),
    });
    unitScene.setNightFactor(currentNightFactor);
    walkCtrl = createWalkController({ camera, controls, unitSpec: specs.units[unitId] });
    activeMode = 'unit';
    scene.fog = null;
    camera.position.set(8.5, 11.5, 10.5);
    controls.target.set(0, 2.2, 0);
    controls.minDistance = 2.0;
    controls.maxDistance = 42.0;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.autoRotate = false;
    controls.update();
    modeBadge.textContent = `${unitId} · PBR 4K + Blender Biselado`;
    btnEnterC501.hidden = true;
    btnBackMaqueta.hidden = false;
    btnDuplexExplode.hidden = false;
    hudPresets.hidden = false;
    setActivePresetButton('planta_3d');
  };
  if (withDive && maqueta) {
    controls.autoRotate = false;
    maqueta.startFloorPeelDive(camera, controls, doLoad);
  } else {
    await doLoad();
  }
}

function enterMaqueta() {
  if (walkCtrl) { walkCtrl.dispose(); walkCtrl = null; }
  if (unitScene) { unitScene.dispose(); unitScene = null; }
  exploded = false;
  btnDuplexExplode.classList.remove('is-active');
  scene.fog = new THREE.FogExp2(0xdbe8f4, 0.0045);
  maqueta = createMaquetaGeneral(scene, specs, (uid) => enterUnit(uid, true));
  maqueta.setNightFactor(currentNightFactor);
  activeMode = 'maqueta';
  camera.position.set(34, 24, 34);
  controls.target.set(0, 2.5, 0);
  controls.minDistance = 6.0;
  controls.maxDistance = 90.0;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.55;
  controls.update();
  modeBadge.textContent = 'Maqueta General 3D · Proyecto MIAMI';
  btnEnterC501.hidden = false;
  btnBackMaqueta.hidden = true;
  btnDuplexExplode.hidden = true;
  hudPresets.hidden = true;
  specToast.hidden = true;
}

btnEnterC501.addEventListener('click', () => enterUnit('C-501', true));
btnBackMaqueta.addEventListener('click', () => enterMaqueta());
btnDuplexExplode.addEventListener('click', () => {
  if (!unitScene) return;
  exploded = !exploded;
  unitScene.setDuplexExploded(exploded);
  btnDuplexExplode.classList.toggle('is-active', exploded);
});

for (const btn of presetButtons) {
  btn.addEventListener('click', () => {
    if (!walkCtrl) return;
    const pid = btn.dataset.preset;
    const p = walkCtrl.goToPreset(pid);
    if (p) setActivePresetButton(pid);
  });
}

const ray = new THREE.Raycaster();
renderer.domElement.addEventListener('pointermove', (ev) => {
  if (activeMode !== 'maqueta' || !maqueta) return;
  const ndc = new THREE.Vector2((ev.clientX / window.innerWidth) * 2 - 1, -(ev.clientY / window.innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObject(maqueta.c501Hitbox, false);
  maqueta.setHovered(hit.length > 0);
  renderer.domElement.style.cursor = hit.length > 0 ? 'pointer' : 'grab';
});

renderer.domElement.addEventListener('click', (ev) => {
  const ndcX = (ev.clientX / window.innerWidth) * 2 - 1;
  const ndcY = -(ev.clientY / window.innerHeight) * 2 + 1;
  if (activeMode === 'maqueta' && maqueta) {
    ray.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
    if (ray.intersectObject(maqueta.c501Hitbox, false).length > 0) enterUnit('C-501', true);
  } else if (activeMode === 'unit' && unitScene) {
    unitScene.pickMaterialAt(ndcX, ndcY);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (unitScene) unitScene.resize(window.innerWidth, window.innerHeight);
});

const urlUnit = new URLSearchParams(window.location.search).get('unit');
if (urlUnit && specs.units[urlUnit.toUpperCase()]) {
  enterMaqueta();
  setTimeout(() => enterUnit(urlUnit.toUpperCase(), true), 450);
} else {
  enterMaqueta();
}

let lastT = performance.now(), frames = 0, fpsAcc = 0;
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  frames++; fpsAcc += dt;
  if (fpsAcc >= 0.8) {
    const fps = Math.round(frames / fpsAcc);
    fpsPill.textContent = `${fps} FPS`;
    if (unitScene) unitScene.setAdaptiveGtao(fps);
    frames = 0; fpsAcc = 0;
  }
  if (walkCtrl) walkCtrl.update(dt);
  controls.update();
  if (unitScene) {
    unitScene.update(dt);
    unitScene.render();
  } else {
    renderer.render(scene, camera);
  }
}
requestAnimationFrame(animate);

window.__PBR_DEBUG__ = {
  getMode: () => activeMode,
  enterUnit,
  enterMaqueta,
  setHour: applyHour,
  goToPreset: (id) => {
    if (!walkCtrl) return null;
    const p = walkCtrl.goToPreset(id);
    if (p) setActivePresetButton(id);
    return p;
  },
};
