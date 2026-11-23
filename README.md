# ⚔️ Idle Isekai Trials

Di **Adrian Ciprian Iancu** · [GitHub](https://github.com/ArtyomITA) · [Hugging Face](https://huggingface.co/adriandj3) · [LinkedIn](https://www.linkedin.com/in/adrian-ciprian-iancu-a2a477391) · [sito](https://artyomita.github.io/)

> **Reincarnate. Grind. Ascend. Repeat.**
> Un idle RPG browser-first dove ogni settimana muori, rinasci e devi riconquistare tutto,
> ma ogni corsa lascia un'impronta permanente su chi sei.

---

## 🗺️ Panoramica

**Idle Isekai Trials** è un gioco idle/RPG giocabile da browser, costruito senza framework pesanti:
solo Vanilla JS ES modules + Phaser 3 + Three.js per il villaggio 3D.
Il giocatore sceglie una razza, parte dal villaggio, manda il personaggio in foresta in combattimento automatico,
allena le stat, eque+aggipaggia, sblocca classi avanzate, colleziona pet, completa eventi e, quando è pronto, si reincarna
per riniziare con bonus permanenti sempre più forti.

---

## 🏗️ Architettura

```
index.html
    └── src/main.js  (Phaser.Game bootstrap, scene registration)
            │
            ├── BootScene        → preload assets, textures fallback
            ├── StartScene       → scelta razza, new run / load save
            ├── VillageScene     → hub centrale: 7 destinazioni radiali
            │       ├── Training modal
            │       ├── Forge / Market / Black Market
            │       ├── Pet Shelter (gacha + equip)
            │       ├── Skill Tree (albero classi connesso)
            │       ├── Guild Hall (missioni offline)
            │       └── Ascension / Rebirth
            └── ForestScene      → combattimento auto a onde
```

### State Layer: `GameStore` (singleton globale)

```
GameStore
    ├── player          full run state (stats, level, xp, equipment, pets, classi)
    ├── meta            bonus cross-run permanenti post-ascensione
    ├── selectedStage   stage attivo in foresta
    ├── autoplay        flag autoplay waves
    └── pendingOffline  offline progress (cap 480 min, 50% reward)
```

`GameStore` è l'unica fonte di verità. Ogni scena ci legge/scrive direttamente,
niente prop drilling, niente bus eventi complessi.

### Data Layer: `src/data/`

| File | Contenuto |
|------|-----------|
| `classes.js` | Albero classi 3 tier: BASE → SUBCLASSES → ADVANCED, con gate su eventi+livello |
| `items.js` | 10 tier equipment (swords, staves, bows, helmets, bracers, boots) + consumables |
| `pets.js` | 30+ pet con unlock conditions (level/gold/subclass/eventi) |
| `gacha.js` | Sistema gacha pet con peso per tier |
| `guilds.js` | 3 gilde, missioni offline, scelta eventi controllata |
| `gameEvents.js` | Macro eventi narrativi E01-E16 con unlock semaforo |
| `randomEvents.js` | Trigger random con requirements check |
| `miniEvents.js` | Flavor events in foresta (weighted random) |
| `trainingEvents.js` | Interruzioni allenamento con effetti |

### Core Logic: `src/core/`

| File | Responsabilità |
|------|----------------|
| `store.js` | GameStore singleton, save/load localStorage |
| `player.js` | createPlayer, recalcStats, levelUp, performRebirth |
| `formulas.js` | xpToNext, stageBE, stageEnemyHP, goldDrop |
| `enemies.js` | Generazione nemici per stage/wave |
| `inventory.js` | Equip, unequip, use consumable |
| `progression.js` | Stage unlock, wave completion, ascension gate |
| `events.js` | Trigger eventi narrativi e random |
| `saveManager.js` | Export/import save in formato TOML |

### Render Layer: `src/render/`

| File | Responsabilità |
|------|----------------|
| `village3d.js` | Villaggio 3D con Three.js: strade, zone, landmark, hero mesh |
| `fantasyUI.js` | Componenti UI medievali (panels, buttons, color scheme) |
| `skillTreeUI.js` | Skill tree a nodi connessi: locked/unlockable/active |
| `forgeUI.js` | UI forge con tier, filtri, prezzi |
| `guildUI.js` | UI gilda: affiliazione, missioni, rewards |
| `ui.js` | Modal container, layout helpers |
| `toastScroller.js` | Toast notification stack |
| `textures.js` | Textures procedurali fallback |
| `assetLoader.js` | Mapping key texture → file AI-generated |

### Content Pipeline: `tools/`

```
assets/config/village_layout.toml  ←──── edit manuale layout/tema
assets/config/village_theme.toml   ←──── palette colori zone

                  ↓ npm run build:content

src/assets/assetTree3d.generated.toon     (scan 3D asset packs)
src/assets/assetCatalog3d.generated.js    (runtime catalog Three.js)
src/render/villageLayout.generated.js     (layout compilato)
src/render/villageAssetMatrix.generated.js (binding asset→zona)
```

### AI Asset Pipeline: `generate_assets.py` + `cloud_texture_mcp.py`

Genera immagini AI via **Pollinations.ai** (primary, free) con fallback **HuggingFace FLUX.1-schnell**.
Rimozione sfondo automatica con **rembg**.
Configurazione prompt in `assets/textures/asset_prompts.toml` e `pet_prompts.toml`.

> Token HuggingFace: impostare variabile d'ambiente `HF_TOKEN` prima di usare il fallback HF.

---

## 🔧 Stack Tecnologico

| Layer | Tecnologia | Versione |
|-------|-----------|---------|
| Renderer 2D | [Phaser 3](https://phaser.io) | 3.60 (CDN) |
| Renderer 3D villaggio | [Three.js](https://threejs.org) | ^0.182 |
| Linguaggio | Vanilla JS ES Modules |, |
| Dev server | Node.js HTTP | built-in |
| E2E / Screenshot | [Playwright](https://playwright.dev) | ^1.47 |
| Asset AI generation | Pollinations.ai + HuggingFace FLUX.1-schnell |, |
| Background removal | rembg (Python) |, |
| Config format | TOML (asset prompts, village layout) |, |
| Save format | JSON base64 (localStorage) + export TOML |, |
| MCP server | FastMCP (cloud_texture_mcp.py) |, |

---

## 📁 Struttura Progetto

```
idlecodex/
├── index.html                   # Entry HTML + Phaser CDN
├── style.css                    # Stili overlay UI
├── server.js                    # Dev HTTP server (npm run dev)
├── generate_assets.py           # Pipeline AI immagini locale
├── cloud_texture_mcp.py         # MCP server generazione texture
├── package.json
│
├── src/
│   ├── main.js                  # Bootstrap Phaser
│   ├── config.js                # Costanti globali
│   ├── core/                    # Logica di gioco pura
│   ├── data/                    # Dati statici (classi, item, pet, eventi)
│   ├── render/                  # UI / rendering helpers
│   ├── scenes/                  # Scene Phaser
│   ├── assets/                  # Manifest generati (non editare)
│   └── ui/                      # Modal manager
│
├── assets/
│   ├── config/                  # TOML layout villaggio (fonte verità)
│   └── textures/                # Immagini generate (escluse da git)
│
├── tools/                       # Script build content pipeline
├── docs/                        # Documentazione interna
└── scripts/                     # Screenshot / verify utility
```

---

## 🚀 Quick Start

```bash
# installa dipendenze Node
npm install

# avvia dev server su http://localhost:3000
npm run dev

# rebuild asset pipeline (dopo modifiche a TOML)
npm run build:content

# genera immagini AI (richiede Python + pip install -r requirements.txt)
python generate_assets.py

# E2E UI check (Playwright, richiede server attivo)
npm run e2e:ui
```

> Per il fallback HuggingFace in `cloud_texture_mcp.py`:
> ```bash
> $env:HF_TOKEN = "hf_xxxxx"   # PowerShell
> ```

---

## ⚔️ Game Loop & Quest Finale

### Loop base (ogni run)
```
Scegli Razza → Villaggio Hub
    ├── Foresta: combatti onde, accumula XP/gold/BE
    ├── Allenamento: aumenta stat base
    ├── Forge: equipaggia tier 1→10
    ├── Classi: sblocca subclass → advanced (gate eventi+livello)
    ├── Pet: gacha, equip, upgrade
    ├── Guild: missioni offline per eventi controllati
    └── Eventi: narrativi E01–E16, random, mini-events in foresta
            ↓
    Ascensione (reqLevel + reqBE + reqStage)
            ↓
    Rebirth → meta bonus permanenti → nuova run più forte
```

### Quest finale: *The Apex Run*
Completare **tutte le classi avanzate** (cross-run), sbloccare tutti gli **eventi E01-E16**,
raccogliere tutti i **pet leggendari**, raggiungere lo **stage massimo** con ogni build type,
e portare a termine un'**Ascensione Suprema** con tutti i meta-bonus al massimo.
Il gioco non ha un vero "fine", ma la quest è quella di ottimizzare il ciclo di reincarnazione
fino a rendere ogni run identica a un boss rush da completare in minuti.

---

## 📊 Stato Avanzamento

> Data ultimo aggiornamento: **Febbraio 2026**

### ✅ Completato
- [x] Architettura scene Phaser (Boot → Start → Village → Forest)
- [x] GameStore singleton + localStorage save/load + export TOML
- [x] Sistema razze + creazione personaggio
- [x] Combattimento auto a onde con drain BE
- [x] Stage progression, autoplay, victory/defeat loop
- [x] Training system con timer, interrupt, auto-repeat
- [x] Forge / Market / Black Market con inventario e equip
- [x] Skill Tree a nodi connessi (base → sub → advanced)
- [x] Guild system con missioni offline
- [x] Pet shelter con gacha + equip + upgrade
- [x] Sistema eventi random + guild-controlled (E01-E16 definiti)
- [x] Ascension / Rebirth con meta-bonus cross-run
- [x] Villaggio 3D Three.js con zone, strade, landmark, hero mesh
- [x] Content pipeline TOML → JS (village layout, asset catalog 3D)
- [x] AI asset pipeline (Pollinations + HuggingFace fallback + rembg)
- [x] Character resolver razza/classe → mesh/tint hero coerente
- [x] Modal manager + input layering su world 3D
- [x] E2E UI check con Playwright
- [x] Tutti i 7 bug strutturali (B01-B07) risolti

### 🔄 In Lavorazione / Spec aperte
- [ ] Mini-eventi in allenamento (interruzioni narrative con effetti stat)
- [ ] UI classi/eventi - raffinamento flusso unlock subclass
- [ ] Bilanciamento curve xp/gold/drop per stage 1-50
- [ ] Contenuto mid-game (eventi E08-E16 implementazione narrativa)
- [ ] Pet avanzati (unlock conditions high-tier, bonus passive dettagliati)

### 🔮 Roadmap futura
- [ ] Sound design (SFX + ambient)
- [ ] Mobile touch controls
- [ ] Multiple save slots
- [ ] Leaderboard run-time (opzionale)
- [ ] Localizzazione EN (attualmente tutto IT)

---

## 📐 Formule Core

| Formula | File | Descrizione |
|---------|------|-------------|
| `xpToNext(lvl)` | `formulas.js` | `100 × 1.12^(lvl−1)` |
| `stageBE(stage)` | `formulas.js` | `90 + stage × 40`, soglia drain |
| `stageEnemyHP(stage, idx)` | `formulas.js` | Scaling HP nemici per wave |
| `BE = atk×5 + maxHp×0.3 + crit×200` | `player.js` | Battle Efficiency score |

---

## 📝 Note Sviluppo

- **Nessun bundler**: il gioco si serve direttamente con `server.js` come static server ES modules.
- **Phaser da CDN**: `index.html` carica Phaser 3 via CDN, Three.js via npm.
- **Asset non in git**: immagini AI e pack Kenney non sono tracciati (vedi `.gitignore`). Rigenerare con `npm run build:content` + `python generate_assets.py`.
- **Token segreti**: non committare mai `HF_TOKEN` o altri token, usare variabili d'ambiente.
