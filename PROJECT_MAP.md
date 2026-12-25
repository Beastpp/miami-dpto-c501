# PROJECT_MAP.md — Mapa Rápido del Proyecto MIAMI (DECAL)

> Leer únicamente este archivo (< 80 líneas) al iniciar turnos nuevos para evitar re-escanear `bundle.min.js` o los 16 `ar-*.html`.

## 1. Rutas Principales
- **Repo Web Live (`main`):** `C:\Users\VENTAS\.gemini\antigravity\brain\8811b01f-cc81-4399-83cf-5e5853034a02\scratch\miami-dpto-c501` (`https://beastpp.github.io/miami-dpto-c501/`)
- **Fuente Oficial Planos / Memorias:** `C:\Users\VENTAS\Documents\PROYECTOS_INMOBILIARIOS\02_MIAMI`
- **Plugin Comercial DECAL:** `C:\Users\VENTAS\.gemini\config\plugins\decal-commercial`

## 2. Arquitectura Web Actual (Compatibilidad 0-404)
- **Entrada principal:** `index.html` + `bundle.min.js?v=114` + `luxury-showroom.js?v=14` + `minimap-float.js` + `miami-locator.js`.
- **Problema detectado en arranque actual:** `index.html` inicia con `#planView.is-active` mostrando `c501-plano-3d.webp` y `bundle.min.js` fija `_0x5eacc0="c-501"` en vez de arrancar en **Maqueta General 3D** (`mode-towers`).
- **Visores AR por unidad (16 activos):** `ar-a-p1.html`, `ar-a201..a504.html`, `ar-b202/204/504.html`, `ar-c501.html`, `ar-d101/502.html` + `*-ar-model.js` + `ar-furniture-pro.js` + `ar-optimizer.js`.
- **Panoramas 360°:** 84 archivos `*-360.webp` en raíz del repo (`4096×2048` 4K exactos, auditados con `seam_tools.mjs`).

## 3. Nueva Arquitectura Modular Aditiva (Fases 1.5 – 4)
- `data/specs/specs_miami_verificado.json` — Fuente única de verdad paramétrica (metros, PBR, solar `-12.1252, -76.9795`, Norte `44° NE`).
- `assets/models/` — `.glb` optimizados (Draco) exportados con **Blender 5.3 headless** (`C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`).
- `assets/textures-4k/` — Mapas PBR 4K (`albedo`, `normal`, `roughness`, `ao`) comprimidos a **KTX2 / BasisU** en **Google Colab GPU L4** (`colab-gpu-autopilot`).
- `src/pbr-engine/` — Motor Three.js ES multi-unidad (`ACESFilmicToneMapping`, `PCFSoftShadowMap`, `PMREMGenerator`, `GTAO/SSAO`, Arco Solar `06:00–22:00` + LED/spots `3000K > 18:15`, 1.ª persona c/ colisión, *Floor-Peel*, despiece dúplex y *Click-to-Spec*).

## 4. Herramientas de Cómputo Pesado y QA
- **Colab GPU (`colab-gpu-autopilot`):** Plan Pro+ activo (`L4`, `T4`, `CPU High-RAM`); **apagar siempre (`delete_runtime`)** tras descargar.
- **Blender 5.3 Headless Local:** `--background --python` (Blender MCP no activo; usar script directo).
- **Auditor 360°:** Agente `auditor_360_costuras` + `skills/decal-fotorrealismo-3d/scripts/seam_tools.mjs`.
