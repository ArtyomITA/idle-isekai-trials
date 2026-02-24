# PROJECT MAP

## Runtime entry
- Entry HTML: `index.html`
- Phaser bootstrap: `src/main.js`
- Game constants: `src/config.js`
- Dev server: `server.js`
- NPM scripts: `package.json` (`dev`, `scan:assets`, `scan:assets3d`, `build:toon`, `build:village-layout`, `build:content`, `e2e:ui`)

## Synthetic folder tree
```text
src/
  main.js
  config.js
  core/
    store.js
    player.js
    progression.js
    enemies.js
    inventory.js
    events.js
    formulas.js
    saveManager.js
    utils.js
  data/
    classes.js
    items.js
    pets.js
    gacha.js
    guilds.js
    randomEvents.js
    gameEvents.js
    miniEvents.js
    trainingEvents.js
  render/
    assetLoader.js
    textures.js
    fantasyUI.js
    forgeUI.js
    guildUI.js
    skillTreeUI.js
    toastScroller.js
    ui.js
    village3d.js
    villageLayout.generated.json
    villageLayout.generated.js
  scenes/
    BootScene.js
    StartScene.js
    VillageScene.js
    ForestScene.js
  assets/
    assetManifest.generated.json
    assetManifest.generated.js
    assetTree3d.generated.toon
    assetTree3d.generated.json
    assetCatalog3d.generated.js
    assetResolver.js
    characterResolver.js
assets/
  config/
    village_layout.toml
    village_theme.toml
  texture avanzate/
    kenney_fantasy-town-kit_2.0/
    kenney_mini-dungeon/
    kenney_platformer-kit/
    kenney_survival-kit/
    kenney_ui-pack-adventure/
    Ultimate Animated Character Pack - Nov 2019/
  textures/
    backgrounds/
    icons/
    portraits/
    sprites/
    test/
scripts/
  screenshot.js
  verify-assets.mjs
tools/
  scan-assets.mjs
  scan-assets-3d.mjs
  compile-toon-catalog.mjs
  compile-village-layout.mjs
  e2e-ui-check.mjs
docs/
  PROJECT_MAP.md
  FEATURES_AND_STATES.md
  BUGS_TODO.md
  ASSET_INVENTORY.md
  ASSET_TREE_3D.md
```

## Scene graph
- `BootScene`
  - Preload fallback/generated textures and all core assets.
  - Starts `StartScene`.
- `StartScene`
  - Race selection and new run/load.
  - Starts `VillageScene`.
- `VillageScene`
  - Main hub with world nodes (`forest`, `training`, `pets`, `forge`, `guilds`, `events`, `skills`).
  - Modal overlays via `ModalManager`.
  - 3D layer via `createVillage3DController`.
  - Starts `ForestScene` for combat.
- `ForestScene`
  - Idle combat loop by stage/waves.
  - Returns to `VillageScene`.

## Scene flow
1. Browser load -> `index.html` -> `src/main.js`.
2. Phaser config init (`1280x720`, FIT scaling).
3. `BootScene` preload complete -> `StartScene`.
4. User creates/loads run -> `VillageScene`.
5. `VillageScene` -> `ForestScene` on forest node.
6. `ForestScene` victory/defeat -> `VillageScene`.

## Main runtime modules
- Save/state
  - `src/core/store.js`: global singleton, save/load migration, offline rewards.
  - `src/core/saveManager.js`: TOML export/import.
- Character progression
  - `src/core/player.js`: player creation/stats/rebirth.
  - `src/data/classes.js`: class/subclass/advanced class requirements.
- Combat and enemy generation
  - `src/scenes/ForestScene.js`
  - `src/core/enemies.js`
  - `src/core/formulas.js`
- Hub and UI
  - `src/scenes/VillageScene.js`
  - `src/render/fantasyUI.js`, `src/render/forgeUI.js`, `src/render/guildUI.js`, `src/render/skillTreeUI.js`
- Assets and 3D content
  - `src/render/assetLoader.js`: preload and texture key mapping.
  - `src/assets/assetResolver.js`: 2D texture lookup + 3D model lookup (`getModel`, `getMaterialTexture`).
  - `src/assets/characterResolver.js`: race/class mapping for hero visual identity.
  - `src/render/village3d.js`: deterministic 3D village renderer.
  - `src/render/villageLayout.generated.js`: compiled TOML layout/theme.
  - `src/assets/assetTree3d.generated.toon`: token-oriented 3D asset tree.
  - `src/assets/assetCatalog3d.generated.js`: compiled runtime 3D catalog.

## Known architectural risk points
- `VillageScene.js` remains a large multi-domain scene.
- World/UI integration uses one Phaser scene plus external Three canvas, so lifecycle order matters.
- Generated catalog files are large and must be regenerated after asset changes.
