# ASSET INVENTORY

## Priority
- Source primaria: `assets/texture avanzate/**`
- Runtime 3D: priorita a `.gltf` / `.glb`
- UI fallback: `Previews/*.png`
- Formati sorgente non runtime (`.fbx`, `.obj`, `.mtl`) mantenuti per reference

## Pipeline attiva
- Scanner 2D PNG: `tools/scan-assets.mjs`
- Scanner 3D full tree: `tools/scan-assets-3d.mjs`
- Compile TOON -> catalog runtime: `tools/compile-toon-catalog.mjs`
- Compile TOML layout/theme: `tools/compile-village-layout.mjs`
- Pipeline completa: `npm run build:content`

## Output generati
- `src/assets/assetManifest.generated.json`
- `src/assets/assetManifest.generated.js`
- `src/assets/assetTree3d.generated.toon`
- `src/assets/assetTree3d.generated.json`
- `src/assets/assetCatalog3d.generated.js`
- `src/render/villageLayout.generated.json`
- `src/render/villageLayout.generated.js`
- `docs/ASSET_TREE_3D.md`

## Conteggi attuali (scan 3D)
- Entries full tree: `2605`
- Runtime entries compilati: `1170`
- Model entries compilati (`glb/gltf`): `473`

## Tassonomia 3D usata
- `terrain`: `road`, `road_bend`, `paving`, `grass`, `dirt`, `water_edge`
- `structures`: `house`, `stall`, `forge`, `guild`, `cave`, `ruins`
- `props`: `sign`, `barrels`, `crates`, `lamp`, `fence`, `banner`, `wheel`, `anvil`
- `nature`: `tree_tall`, `tree_round`, `bush`, `rock`
- `characters`: `hero_race`, `npc`, `enemy`
- `ui_anchors`: `zone_labels`, `click_targets`

## Anti-rumore attivo
- `assetTree3d` marca `noise` per colormap/variation duplicati in `Models/* format/Textures`
- `assetCatalog3d` esclude noise png runtime
- resolver 3D preferisce `village3d_primary`

## Resolver runtime
- `src/assets/assetResolver.js`
  - `getModel({category,theme,nameHint,zone})`
  - `getModelEntry(...)`
  - `getMaterialTexture(modelKey)`
- `src/assets/characterResolver.js`
  - `resolveHeroAppearance({raceId,classId})`
  - `resolveForestEnemyProfiles()`
