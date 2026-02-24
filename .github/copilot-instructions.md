# Idle Isekai Trials - Copilot Instructions

## Project Overview
Browser-based **Idle RPG** built with **Phaser 3**. The player reincarnates weekly, progresses through forest stages, trains stats, and ascends for permanent bonuses. Italian UI and lore.

**Stack**: Vanilla JS (ES modules), Phaser 3.60 (CDN), Node.js dev server, Python for asset generation.

## Architecture

### Core Flow
```
index.html → src/main.js → Phaser scenes → GameStore (singleton state)
```

**Scenes** (`src/scenes/`):
- `BootScene` - Asset preloading
- `StartScene` - Race selection, save load
- `VillageScene` - Hub: 6 radial destinations (forest, training, pets, forge, events, skills)
- `ForestScene` - Auto-combat: waves → boss → stage progression

**State** is centralized in `src/core/store.js` (GameStore singleton). Player data persists via `localStorage`. Access anywhere via `window.GameStore` or import.

### Key Modules

| Path | Responsibility |
|------|----------------|
| `src/config.js` | Constants: RACES, CLASSES, BASE_STATS, game dimensions |
| `src/core/player.js` | Player creation, `recalcStats()`, level-up logic |
| `src/core/formulas.js` | XP curve, BE requirements, enemy HP/ATK/gold scaling |
| `src/data/items.js` | 10-tier equipment (swords, staves, bows, helmets, bracers, boots), consumables |
| `src/data/classes.js` | 3-tier class tree: BASE_CLASSES → SUBCLASSES → ADVANCED_CLASSES |
| `src/data/pets.js` | 30 pets with unlock conditions (level/gold/subclass/events) |
| `src/data/miniEvents.js` | Forest flavor events (weighted random, some give BE/gold) |
| `src/data/randomEvents.js` | Random event system with requirements and triggers |
| `src/data/guilds.js` | Offline guild system with missions (event-choice via guilds) |
| `src/data/gameEvents.js` | Major events E01-E16 with unlock conditions |
| `src/render/fantasyUI.js` | Fantasy UI components (COLORS, TEXT_STYLES, drawFantasyPanel, drawFantasyButton) |
| `src/render/skillTreeUI.js` | Skill tree UI with node connections for classes |
| `src/render/guildUI.js` | Guild hall UI for missions and affiliation |
| `src/render/assetLoader.js` | Texture key mappings for AI-generated assets |

## Conventions

### Code Style
- **File headers**: Each file starts with `// @file filename.js - Brief description`
- **Minified imports**: Single-line, no spaces after commas in module imports
- **Italian strings**: All user-facing text (UI labels, item names, lore) in Italian
- **Naming**: camelCase for variables, SCREAMING_SNAKE for exported constants/configs

### Game Data Patterns

**Items** follow tier 1-10 structure with `reqAsc` gating:
```js
{id:"sword_6", tier:6, name:"Lama delle Dieci Rinascite", slot:"weapon", type:"sword", 
 bonuses:{atk:90, hp:130, critDamage:0.05}, reqAsc:10, price:18000}
```

**Classes** use parent chaining with unlock conditions:
```js
{id:"berserker", name:"Berserker delle Rovine", parent:"warrior",
 bonuses:{atkPct:0.15, hpPct:-0.05, critDamage:0.10},
 reqEvents:["E03","E08"], reqLvl:10}
```

**Stats** are always recalculated via `recalcStats(player, preserveRatio)` after any change.

### UI Patterns
- Use `fantasyUI.js` components for consistent medieval RPG styling
- **Skill Tree UI**: Classes displayed as connected node graph (`skillTreeUI.js`), not tabs
  - Nodes: locked (opacity 0.3), unlockable (highlighted), active (glow border)
  - "Attiva Build" button to confirm class selection
- **Guild System**: Offline guild missions for controlled event choices (`guildUI.js`)
  - Player affiliates to ONE guild, gets missions daily/weekly
  - Missions unlock specific events (alternative to random triggers)
- **Events are RANDOM**: Player does NOT choose events freely
  - Events trigger via `randomEvents.js` with requirements check
  - Only guild missions allow controlled event selection
- Modals use `modalContainer(scene, title, builder, onClose)` from `ui.js`
- Toast notifications via `createToastScroller(scene, count)` from `toastScroller.js`
- Check `hasTexture(scene, key)` before rendering AI assets, fallback to procedural graphics

## Development

### Run locally
```bash
npm run dev         # Starts http://localhost:3000
```

### Generate AI assets
```bash
python generate_assets.py
```
Reads `assets/textures/asset_prompts.toml`, generates images via Pollinations.ai, removes backgrounds with rembg. Assets go to `assets/textures/{icons,portraits,backgrounds}/`.

### Asset structure
```
assets/textures/
├── icons/{consumables,swords,staves,bows,helmets,bracers,boots,ui}/
├── portraits/{classes,enemies,bosses}/
└── backgrounds/
```

## Important Formulas

| Formula | Location | Purpose |
|---------|----------|---------|
| `xpToNext(lvl)` | formulas.js | `100 * 1.12^(lvl-1)` |
| `stageBE(stage)` | formulas.js | `90 + stage*40` - required BE to avoid drain |
| `stageEnemyHP(stage, idx)` | formulas.js | Base HP scaling per wave |
| BE calculation | player.js | `atk*5 + maxHp*0.3 + critChance*200` |

## Common Tasks

### Adding new equipment
1. Add to appropriate array in `src/data/items.js` (SWORDS, BOWS, etc.)
2. Add icon mapping in `src/render/assetLoader.js` → ITEM_ICONS
3. Add prompt in `assets/textures/asset_prompts.toml`
4. Run `python generate_assets.py`

### Adding new class
1. Add to SUBCLASSES or ADVANCED_CLASSES in `src/data/classes.js`
2. Include `parent`, `bonuses`, unlock conditions (`reqEvents`, `reqLvl`, `reqBuildType`, `reqStage`)
3. Add portrait mapping in `assetLoader.js` → CLASS_PORTRAITS

### Adding new pet
1. Add to BASE_PETS, SUBCLASS_PETS, or ADVANCED_PETS in `src/data/pets.js`
2. Define `unlock` conditions (level/gold/be/subclass/event/stage)
3. Include in unlock verification via `isPetUnlocked(pet, player)`

## Gotchas

- **BE drain**: If player.be < stageBE(stage), combat applies continuous HP drain
- **Offline progress**: Capped at 480 minutes, gives 50% of active rewards
- **Equipment slots**: `weapon, helmet, armor, gloves, boots, accessory1, accessory2`
- **Save format versioned**: Key is `idleIsekaiSaveV2` - migration needed for schema changes
