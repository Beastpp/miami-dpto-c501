# PROJECT_MAP — Proyecto MIAMI (`miami-dpto-c501`)

> Mapa corto para evitar re-escaneos de `bundle.min.js` o los 16 `ar-*.html`.

## 1. Puntos de Entrada Web
- `index.html` — Visor principal (`mode-towers` al inicio; `?unit=C-501` abre directo; SRI SHA-384 en CDN; `luxury-showroom.js?v=15`, `bundle.min.js?v=114`).
- `luxury-showroom.js` (`v=15`) — UI Showroom, perfiles (`MIAMI501` José / `MIAMI502` Pablo / `MIAMI503` Sergio / `DECAL2026` Admin), arranque forzado en Maqueta General sin `?unit=` y enlace a `PBR 4K`.
- `pbr-walkthrough.html` — Motor PBR 4K modular (funciona local vía HTTP y en GitHub Pages; sin domain lock; SRI SHA-384 en `es-module-shims`).

## 2. Arquitectura Modular PBR (`src/pbr-engine/`)
- `main.js` — Orquestador de rutas (`Maqueta General` ↔ `?unit=C-501`), transición Floor-Peel Dive y HUD.
- `maquetaGeneral.js` — 4 Torres + Parque Central Privado (sin juegos infantiles), Hero Intro orbital, selección espacial con cono de vista y luces nocturnas.
- `unitPbrScene.js` — `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `PMREMGenerator`, `GTAOPass` adaptativo, `DRACOLoader`, 32 mapas 4K PBR, Despiece Dúplex (N1/N2), luminarias `3000K` y Click-to-Spec.
- `solarEngine.js` — Arco solar Lima (`06:00–22:00`) + activación progresiva `3000K` > `18:15`.
- `walkController.js` — Navegación 1.ª persona (`WASD` + colisión AABB contra muros) y presets por ambiente.
- `ui.css` — Estilos Showroom limpio Desktop + Móvil.

## 3. Datos y Assets (`data/` y `assets/`)
- `data/specs/specs_miami_verificado.json` — Especificaciones PBR (`15` materiales) y cotas `C-501` (N1: 24 muros, 6 puertas, 4 vanos; N2: 18 muros, 2 puertas, 5 vanos).
- `assets/models/c501_beveled.glb` (`1.24 MB`, Blender 5.3) y `assets/models/c501_draco.glb` (`250 KB`, Draco).
- `assets/textures-4k/*.webp` — 32 mapas seamless `4096×4096` (`albedo`, `normal`, `roughness`, `ao` × 8 materiales).

## 4. Organización de Carpetas `02_MIAMI` (Fase 1.5)
- `Planos_y_Arquitectura/Torre_C/imagenes/` — Solo `torre_c_*` y `c501*`.
- `Renders_y_Fotos/web_renders_fuente/{torre_a,torre_b,torre_d,sotanos}/` — Fuentes por torre/sótanos.
- `Renders_y_Fotos/entorno_y_brochure/` y `plataforma_web_fuente/` — Entorno, acabados y `app.js`, `towers3d.js`, `styles.css`.
- `dist_publico/` y `*-ar-model.js` — Intactos para compatibilidad AR activa.
