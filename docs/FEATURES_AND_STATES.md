# FEATURES AND STATES

## Player-facing features
- New run creation with race choice (`StartScene`)
  - Code: `src/scenes/StartScene.js`, `src/core/store.js:init`, `src/core/player.js:createPlayer`
- Continue existing run
  - Code: `src/scenes/StartScene.js`, `src/core/store.js:load`
- Village navigation (7 destinations) with deterministic 3D board
  - Code: `src/scenes/VillageScene.js`, `src/render/village3d.js`, `src/render/villageLayout.generated.js`
- Idle combat by stage and waves
  - Code: `src/scenes/ForestScene.js`
- Stage progression, autoplay, victory/defeat flow
  - Code: `src/scenes/ForestScene.js`, `src/core/store.js`
- Training system with interruptions and auto repeats
  - Code: `src/scenes/VillageScene.js` (`openTraining`, `renderTraining`, `startTrainingTimer`)
- Forge/market/black market and inventory equip/use
  - Code: `src/scenes/VillageScene.js`, `src/render/forgeUI.js`, `src/core/inventory.js`
- Skill tree progression and build unlocks
  - Code: `src/render/skillTreeUI.js`, `src/data/classes.js`
- Guild affiliation and missions
  - Code: `src/render/guildUI.js`, `src/data/guilds.js`
- Pet shelter: collection/summon/upgrade/equip
  - Code: `src/scenes/VillageScene.js`, `src/data/pets.js`, `src/data/gacha.js`
- Adventure/event progression
  - Code: `src/scenes/VillageScene.js`, `src/data/gameEvents.js`, `src/data/randomEvents.js`
- Ascension/rebirth and meta upgrades
  - Code: `src/scenes/VillageScene.js:openAscension`, `src/core/player.js:performRebirth`
- Save import/export TOML
  - Code: `src/core/store.js`, `src/core/saveManager.js`

## Runtime state model
- Global state store
  - `GameStore.player`: full run state
  - `GameStore.meta`: cross-run meta
  - `GameStore.selectedStage`, `GameStore.autoplay`, `GameStore.pendingOffline`
- Player state slices
  - Identity: `raceId`, `raceName`, class/subclass/advanced class fields
  - Stats: `baseStats`, `training`, `stats`, `equipment`, `pets`
  - Progress: `level`, `xp`, `currentStage`, `maxStage`, `ascension`, `progression`
  - Content unlocks: `completedEvents`, `subclassHistory`, `runData`

## Scene/UI states
- `StartScene`
  - `selectedRace`
  - `raceCards` hover/selected visuals
- `VillageScene`
  - Movement: `isHeroMoving`, hero tween references
  - Modal state: `modal`, `trainingState`, `forgeState`, `petState`
  - 3D bridge state: `village3d`, `prefer3DVillage`, `heroVisualSignature`
- `ForestScene`
  - Combat timers/events (`pAtkEv`, `eAtkEv`, `drainEv`)
  - Wave state (`waves`, `waveIdx`, `enemy`)

## Content pipeline states
- Asset tree source: `src/assets/assetTree3d.generated.toon`
- Runtime catalog: `src/assets/assetCatalog3d.generated.js`
- Layout/theme source: `assets/config/village_layout.toml`, `assets/config/village_theme.toml`
- Compiled layout: `src/render/villageLayout.generated.json`, `src/render/villageLayout.generated.js`

## Core state machines
- Game flow
  - `Boot` -> `Start` -> `Village` -> `Forest` -> `Village`
- Combat flow
  - `spawn wave` -> `tick attacks` -> `enemy defeat` -> `next wave` -> `stage complete` or `player defeat`
- Training flow
  - `idle` -> `select stat` -> `progress` -> `interrupt or complete` -> `repeat or stop`
- Build unlock flow
  - base class unlock -> subclass unlock (event+level gates) -> advanced unlock (prev run gates)
- 3D hero visual flow
  - `race/class snapshot` -> `characterResolver` -> `village3d.setHeroAppearance` -> `ForestScene tint sync`
