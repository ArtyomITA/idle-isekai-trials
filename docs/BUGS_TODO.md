# BUGS TODO

## Tracking legend
- `[ ] OPEN`
- `[-] IN PROGRESS`
- `[x] DONE`

## B01 - Villaggio 3D poco leggibile
- Status: `[x] DONE`
- Cause
  - Layout non pianificato per quartieri/assi, asset cluster casuale.
- Patch
  - `assets/config/village_layout.toml`
  - `assets/config/village_theme.toml`
  - `tools/compile-village-layout.mjs`
  - `src/render/villageLayout.generated.js`
  - `src/render/village3d.js` (strade principali + ring + zone landmark + cluster strutture)
- Verify
  - `docs/screenshots/village-1280x720.png`
  - `docs/screenshots/village-1920x1080.png`

## B02 - Catalogo 3D non orientato a scelta asset
- Status: `[x] DONE`
- Cause
  - Manifest PNG-only rumoroso per uso 3D.
- Patch
  - `tools/scan-assets-3d.mjs` (scan full format)
  - `src/assets/assetTree3d.generated.toon`
  - `src/assets/assetTree3d.generated.json`
  - `docs/ASSET_TREE_3D.md`
- Verify
  - `npm run scan:assets3d` -> entries generate senza collisioni key.

## B03 - Mancanza bridge TOON/TOML -> runtime
- Status: `[x] DONE`
- Patch
  - `tools/compile-toon-catalog.mjs` -> `src/assets/assetCatalog3d.generated.js`
  - `tools/compile-village-layout.mjs` -> `src/render/villageLayout.generated.json/js`
  - npm scripts: `build:toon`, `build:village-layout`, `build:content`
- Verify
  - `npm run build:content` idempotente.

## B04 - Mapping PG razza/classe fragile
- Status: `[x] DONE`
- Cause
  - Resolver eroe non formalizzato, fallback impliciti.
- Patch
  - `src/assets/characterResolver.js`
  - `src/assets/assetResolver.js` (`getModel`, `getMaterialTexture`)
  - `src/render/village3d.js` (`setHeroAppearance`)
  - `src/scenes/VillageScene.js` sync periodico visual profile
  - `src/scenes/ForestScene.js` tint classe coerente
- Verify
  - playthrough Start -> Village -> Forest con razze diverse.

## B05 - Layering UI/modal su world 3D
- Status: `[x] DONE`
- Patch
  - confermata integrazione `ModalManager` + `input.topOnly` + lock world
  - labels 2D agganciate a `getZoneAnchor/getWorldAnchor`
- Verify
  - `docs/screenshots/training-overlay-1280x720.png`
  - `docs/screenshots/training-overlay-1920x1080.png`

## B06 - Scaling/centratura
- Status: `[x] DONE`
- Patch già attiva
  - `src/main.js` con FIT + CENTER_BOTH + pixelArt + roundPixels
- Verify
  - `docs/screenshots/start-1280x720.png`
  - `docs/screenshots/start-1920x1080.png`

## B07 - QA visuale automatizzata
- Status: `[x] DONE`
- Patch
  - `tools/e2e-ui-check.mjs`
  - screenshot start/village/training/forest per due risoluzioni.
- Verify
  - `npm run e2e:ui`

## NEXT IMPROVEMENTS (post-jam)
1. Aggiungere rotazione/zoom camera controllabile per inspection mode.
2. Costruire prefab case complete (wall+roof kit) per quartieri più riconoscibili.
3. Introdurre LOD semplificato per scene 3D dense.
4. Estendere resolver classi avanzate con weapon mesh dedicata per ogni sottoclasse.
