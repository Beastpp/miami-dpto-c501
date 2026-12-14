"""
Colab L4 Batch Baker — Pure Blender Cycles OPTIX Ambient Occlusion Floor Maps
para los 6 departamentos MIAMI (B-202, B-204, D-101 + N1/N2 de B-504, C-501, D-502).
Hornea únicamente sombras suaves de contacto (AO puro, CERO sombras direccionales solares)
y genera /content/miami_ao_maps.zip con los 9 mapas .webp optimizados (<30 KB c/u).
"""
import asyncio, base64, http.server, json, pathlib, socketserver, subprocess, threading, time, urllib.request, zipfile
from PIL import Image

WORK = pathlib.Path("/content/bake_ao")
WORK.mkdir(parents=True, exist_ok=True)
REPO_RAW = "https://raw.githubusercontent.com/Beastpp/miami-dpto-c501/main"

# 1. Instalar Playwright Chromium y descargar Blender 4.2.3 si hace falta
subprocess.run(["pip", "install", "-q", "playwright", "pillow"], check=True)
subprocess.run(["playwright", "install", "chromium"], check=True)
subprocess.run(["playwright", "install-deps", "chromium"], check=False)

BLENDER_BIN = "/content/blender-4.2.3-linux-x64/blender"
if not pathlib.Path(BLENDER_BIN).exists():
    tar_path = "/content/blender.tar.xz"
    url_bl = "https://download.blender.org/release/Blender4.2/blender-4.2.3-linux-x64.tar.xz"
    print("Descargando Blender 4.2.3...")
    subprocess.run(["wget", "-q", "-O", tar_path, url_bl], check=True)
    subprocess.run(["tar", "-xf", tar_path, "-C", "/content"], check=True)
print("Blender listo:", BLENDER_BIN, flush=True)

# 2. Descargar ar-furniture-pro.js + los 6 *-ar-model.js desde GitHub main con cache-busting
bust = int(time.time())
MODELS = [
    {"unit": "b202", "file": "b202-ar-model.js", "fn": "createB202FlatModel",   "levels": [{"lv": "n1", "cx": 0.0,   "cz": 0.0,   "w": 13.42, "d": 6.01}]},
    {"unit": "b204", "file": "b204-ar-model.js", "fn": "createB204FlatModel",   "levels": [{"lv": "n1", "cx": 0.0,   "cz": 0.0,   "w": 15.38, "d": 5.84}]},
    {"unit": "d101", "file": "d101-ar-model.js", "fn": "createD101FlatModel",   "levels": [{"lv": "n1", "cx": 0.0,   "cz": 0.0,   "w": 13.72, "d": 8.60}]},
    {"unit": "b504", "file": "b504-ar-model.js", "fn": "createB504DuplexModel", "levels": [{"lv": "n1", "cx": 0.0,   "cz": 0.0,   "w": 15.38, "d": 5.87}, {"lv": "n2", "cx": 0.0, "cz": -0.65, "w": 15.38, "d": 7.17}]},
    {"unit": "c501", "file": "c501-ar-model.js", "fn": "createC501DuplexModel", "levels": [{"lv": "n1", "cx": 0.42,  "cz": 0.0,   "w": 6.01,  "d": 13.43}, {"lv": "n2", "cx": 0.42, "cz": 0.0, "w": 6.01, "d": 13.43}]},
    {"unit": "d502", "file": "d502-ar-model.js", "fn": "createD502DuplexModel", "levels": [{"lv": "n1", "cx": 0.0,   "cz": 0.0,   "w": 16.61, "d": 6.25}, {"lv": "n2", "cx": 1.025, "cz": 0.0, "w": 14.56, "d": 6.25}]},
]

(WORK / "ar-furniture-pro.js").write_bytes(urllib.request.urlopen(f"{REPO_RAW}/ar-furniture-pro.js?v={bust}").read())
for m in MODELS:
    raw = urllib.request.urlopen(f"{REPO_RAW}/{m['file']}?v={bust}").read().decode("utf-8")
    raw = raw.replace("./ar-furniture-pro.js?v=2", "./ar-furniture-pro.js").replace("./ar-furniture-pro.js?v=1", "./ar-furniture-pro.js")
    (WORK / m["file"]).write_text(raw, encoding="utf-8")

EXPORT_HTML = """<!DOCTYPE html><html><body>
<script type="importmap">
{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js", "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/" } }
</script>
<script type="module">
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
window.exportUnitGLB = async (file, fnName, levelMode) => {
  const mod = await import('./' + file);
  const m = mod[fnName](THREE);
  if (levelMode === 'n1' && m.setMode) m.setMode('n1');
  if (levelMode === 'n2' && m.setMode) {
    m.setMode('n2');
    for (let i = 0; i < 60; i++) m.updateAnimation(0.05);
    if (m.level2Group) m.level2Group.position.y = 0;
  }
  if (m.setLabelsVisible) m.setLabelsVisible(false);
  if (m.setRoofVisible) m.setRoofVisible(false);
  m.root.updateMatrixWorld(true);
  // Ocultar alfombras/cristales y reemplazar materiales con blanco sin texturas para export GLB limpio y veloz
  const target = (levelMode === 'n2' && m.level2Group) ? m.level2Group : (m.level1Group || m.root);
  const plainMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  const toHide = [];
  target.traverse((o) => {
    if (o.isSprite || o.isLine) { toHide.push(o); return; }
    if (o.isMesh) {
      const mat = o.material;
      if (mat && !Array.isArray(mat)) {
        if (mat.transparent) toHide.push(o);
        if (mat.roughness >= 0.955) toHide.push(o);
      }
      o.material = plainMat;
    }
  });
  toHide.forEach(o => { o.visible = false; });
  const exporter = new GLTFExporter();
  const ab = await exporter.parseAsync(target, { binary: true, onlyVisible: true });
  const bytes = new Uint8Array(ab);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
};
window.__EXP_READY__ = true;
</script></body></html>"""
(WORK / "export.html").write_text(EXPORT_HTML, encoding="utf-8")

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw): super().__init__(*a, directory=str(WORK), **kw)
    def log_message(self, *a): pass
httpd = socketserver.TCPServer(("127.0.0.1", 0), Handler)
port = httpd.server_address[1]
threading.Thread(target=httpd.serve_forever, daemon=True).start()

async def export_glbs():
    from playwright.async_api import async_playwright
    async with async_playwright() as pw:
        br = await pw.chromium.launch(headless=True, args=["--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"])
        page = await br.new_page()
        await page.goto(f"http://127.0.0.1:{port}/export.html")
        await page.wait_for_function("window.__EXP_READY__ === true", timeout=30000)
        jobs = []
        for m in MODELS:
            for lcfg in m["levels"]:
                lv = lcfg["lv"]
                out_name = f"{m['unit']}-{lv}"
                b64 = await page.evaluate(f"window.exportUnitGLB('{m['file']}', '{m['fn']}', '{lv}')")
                glb_p = WORK / f"{out_name}.glb"
                glb_p.write_bytes(base64.b64decode(b64))
                jobs.append({"key": out_name, "glb": str(glb_p), "cx": lcfg["cx"], "cz": lcfg["cz"], "w": lcfg["w"], "d": lcfg["d"]})
                print(f"GLB exportado: {out_name} ({glb_p.stat().st_size // 1024} KB)", flush=True)
        await br.close()
        return jobs

jobs = asyncio.run(export_glbs())
httpd.shutdown()
(WORK / "jobs.json").write_text(json.dumps(jobs), encoding="utf-8")

# 3. Blender Cycles OPTIX Bake PURO AO (cero luz solar direccional -> solo oclusión suave de contacto)
BLENDER_SCRIPT = """
import bpy, json, mathutils

with open("/content/bake_ao/jobs.json") as f:
    jobs = json.load(f)

for job in jobs:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=job["glb"])
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'OPTIX'
    prefs.get_devices()
    use_optix = False
    for d in prefs.devices:
        if d.type == 'OPTIX':
            d.use = True
            use_optix = True
        else:
            d.use = False
    if not use_optix:
        prefs.compute_device_type = 'CUDA'
        prefs.get_devices()
        for d in prefs.devices:
            d.use = (d.type == 'CUDA')
    scene.cycles.device = 'GPU'
    scene.cycles.samples = 64
    scene.cycles.use_denoising = True
    if use_optix:
        scene.cycles.denoiser = 'OPTIX'

    # Material blanco mate uniforme para todas las geometrías
    matte = bpy.data.materials.new("WhiteAO")
    matte.use_nodes = True
    bsdf = matte.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.85

    # Ocultar pisos/alfombras bajas del AO para que muebles y muros proyecten contacto limpio sin oscurecer el piso completo
    for obj in list(bpy.data.objects):
        if obj.type != 'MESH':
            continue
        bb = [obj.matrix_world @ mathutils.Vector(c) for c in obj.bound_box]
        max_z = max(v.z for v in bb)  # GLTF -> Blender Z-up
        min_z = min(v.z for v in bb)
        if max_z < 0.045 and min_z > -0.02:
            obj.visible_shadow = False
            obj.visible_diffuse = False
            obj.hide_render = True
        obj.data.materials.clear()
        obj.data.materials.append(matte)

    # Plano receptor ortográfico en coordenadas exactas del nivel (GLTF +X -> X, GLTF +Z -> -Y)
    cx, cz, w, d = job["cx"], job["cz"], job["w"], job["d"]
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=(cx, -cz, 0.021))
    catcher = bpy.context.active_object
    catcher.scale = (w, d, 1.0)

    # Blender 4.2 AO puro vía ShaderNodeAmbientOcclusion + Emission + EMIT bake
    bake_mat = bpy.data.materials.new("BakeTarget")
    bake_mat.use_nodes = True
    nt = bake_mat.node_tree
    nt.nodes.clear()
    ao_node = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao_node.samples = 16
    ao_node.only_local = False
    ao_node.inputs["Distance"].default_value = 0.90
    emit_node = nt.nodes.new("ShaderNodeEmission")
    out_node = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(ao_node.outputs["AO"], emit_node.inputs["Color"])
    nt.links.new(emit_node.outputs["Emission"], out_node.inputs["Surface"])

    img = bpy.data.images.new(f"ao_{job['key']}", width=1024, height=1024)
    img_node = nt.nodes.new("ShaderNodeTexImage")
    img_node.image = img
    nt.nodes.active = img_node
    catcher.data.materials.clear()
    catcher.data.materials.append(bake_mat)

    bpy.ops.object.select_all(action='DESELECT')
    catcher.select_set(True)
    bpy.context.view_layer.objects.active = catcher
    scene.cycles.bake_type = 'EMIT'
    scene.render.bake.use_clear = True
    bpy.ops.object.bake(type='EMIT')

    out_png = f"/content/bake_ao/{job['key']}-ao-raw.png"
    img.filepath_raw = out_png
    img.file_format = 'PNG'
    img.save()
    print("BAKED_OK:", out_png, flush=True)
"""
(WORK / "bake_all.py").write_text(BLENDER_SCRIPT, encoding="utf-8")
subprocess.run([BLENDER_BIN, "-b", "-P", str(WORK / "bake_all.py")], check=True)

# 4. Convertir PNG -> WebP optimizado (sombras suaves aireadas >= 95 y blanco pleno 255) y empaquetar ZIP
zip_path = pathlib.Path("/content/miami_ao_maps.zip")
with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
    for job in json.loads((WORK / "jobs.json").read_text()):
        raw_p = WORK / f"{job['key']}-ao-raw.png"
        webp_p = WORK / f"{job['key']}-ao.webp"
        im = Image.open(raw_p).convert("L")
        hi = max(180, im.getextrema()[1])
        im = im.point(lambda p: max(95, min(255, int(p * 255.0 / hi))))
        w_m, d_m = job["w"], job["d"]
        if w_m >= d_m:
            tw, th = 1024, max(256, int(round(1024 * (d_m / w_m))))
        else:
            th, tw = 1024, max(256, int(round(1024 * (w_m / d_m))))
        im = im.resize((tw, th), Image.Resampling.LANCZOS).convert("RGB")
        im.save(webp_p, format="WEBP", quality=84)
        zf.write(webp_p, arcname=webp_p.name)
        print(f"WEBP {webp_p.name} -> {webp_p.stat().st_size} bytes ({tw}x{th})", flush=True)

print("ZIP_READY:", zip_path, flush=True)
