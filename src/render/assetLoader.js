// @file assetLoader.js - Caricamento dinamico texture da asset_prompts.toml structure
// Mappa gli ID del gioco ai file generati

import{getTexture,getEntryByKey,getRaceTexture}from"../assets/assetResolver.js";

// Base path per le texture
const BASE_PATH = "assets/textures";
const ADVANCED_BASE_PATH = "assets/texture avanzate";

// Kenney UI (atlas XML, non usare preview)
export const KENNEY_UI_ATLAS = {
    key: "ui-kenney",
    image: `${ADVANCED_BASE_PATH}/kenney_ui-pack-adventure/Spritesheet/spritesheet-default.png`,
    xml: `${ADVANCED_BASE_PATH}/kenney_ui-pack-adventure/Spritesheet/spritesheet-default.xml`
};

// Frame comuni dall'atlas Kenney (nomi come da xml)
export const KENNEY_UI_FRAMES = {
    banner: "banner_modernimg.png",
    buttonPrimary: "button_redimg.png",
    buttonSecondary: "button_greyimg.png",
    panel: "panel_brownimg.png",
    panelBorder: "panel_border_brownimg.png",
    progressGreen: "progress_greenimg.png",
    progressGreenBorder: "progress_green_borderimg.png"
};

// ============================================================================
// ICONE ITEMS
// ============================================================================

export const ITEM_ICONS = {
    // Consumabili
    potion_small: `${BASE_PATH}/icons/consumables/icon_potion_small.png`,
    potion_medium: `${BASE_PATH}/icons/consumables/icon_potion_medium.png`,
    potion_large: `${BASE_PATH}/icons/consumables/icon_potion_large.png`,
    potion_full: `${BASE_PATH}/icons/consumables/icon_potion_full.png`,
    
    // Spade
    sword_1: `${BASE_PATH}/icons/swords/icon_sword_1.png`,
    sword_2: `${BASE_PATH}/icons/swords/icon_sword_2.png`,
    sword_3: `${BASE_PATH}/icons/swords/icon_sword_3.png`,
    sword_4: `${BASE_PATH}/icons/swords/icon_sword_4.png`,
    sword_5: `${BASE_PATH}/icons/swords/icon_sword_5.png`,
    sword_6: `${BASE_PATH}/icons/swords/icon_sword_6.png`,
    sword_7: `${BASE_PATH}/icons/swords/icon_sword_7.png`,
    sword_8: `${BASE_PATH}/icons/swords/icon_sword_8.png`,
    sword_9: `${BASE_PATH}/icons/swords/icon_sword_9.png`,
    sword_10: `${BASE_PATH}/icons/swords/icon_sword_10.png`,
    
    // Bastoni
    staff_1: `${BASE_PATH}/icons/staves/icon_staff_1.png`,
    staff_2: `${BASE_PATH}/icons/staves/icon_staff_2.png`,
    staff_3: `${BASE_PATH}/icons/staves/icon_staff_3.png`,
    staff_4: `${BASE_PATH}/icons/staves/icon_staff_4.png`,
    staff_5: `${BASE_PATH}/icons/staves/icon_staff_5.png`,
    staff_6: `${BASE_PATH}/icons/staves/icon_staff_6.png`,
    staff_7: `${BASE_PATH}/icons/staves/icon_staff_7.png`,
    staff_8: `${BASE_PATH}/icons/staves/icon_staff_8.png`,
    staff_9: `${BASE_PATH}/icons/staves/icon_staff_9.png`,
    staff_10: `${BASE_PATH}/icons/staves/icon_staff_10.png`,
    
    // Archi
    bow_1: `${BASE_PATH}/icons/bows/icon_bow_1.png`,
    bow_2: `${BASE_PATH}/icons/bows/icon_bow_2.png`,
    bow_3: `${BASE_PATH}/icons/bows/icon_bow_3.png`,
    bow_4: `${BASE_PATH}/icons/bows/icon_bow_4.png`,
    bow_5: `${BASE_PATH}/icons/bows/icon_bow_5.png`,
    bow_6: `${BASE_PATH}/icons/bows/icon_bow_6.png`,
    bow_7: `${BASE_PATH}/icons/bows/icon_bow_7.png`,
    bow_8: `${BASE_PATH}/icons/bows/icon_bow_8.png`,
    bow_9: `${BASE_PATH}/icons/bows/icon_bow_9.png`,
    bow_10: `${BASE_PATH}/icons/bows/icon_bow_10.png`,
    
    // Elmi
    helm_1: `${BASE_PATH}/icons/helmets/icon_helm_1.png`,
    helm_2: `${BASE_PATH}/icons/helmets/icon_helm_2.png`,
    helm_3: `${BASE_PATH}/icons/helmets/icon_helm_3.png`,
    helm_4: `${BASE_PATH}/icons/helmets/icon_helm_4.png`,
    helm_5: `${BASE_PATH}/icons/helmets/icon_helm_5.png`,
    helm_6: `${BASE_PATH}/icons/helmets/icon_helm_6.png`,
    helm_7: `${BASE_PATH}/icons/helmets/icon_helm_7.png`,
    helm_8: `${BASE_PATH}/icons/helmets/icon_helm_8.png`,
    helm_9: `${BASE_PATH}/icons/helmets/icon_helm_9.png`,
    helm_10: `${BASE_PATH}/icons/helmets/icon_helm_10.png`,
    
    // Bracciali
    bracer_1: `${BASE_PATH}/icons/bracers/icon_bracer_1.png`,
    bracer_2: `${BASE_PATH}/icons/bracers/icon_bracer_2.png`,
    bracer_3: `${BASE_PATH}/icons/bracers/icon_bracer_3.png`,
    bracer_4: `${BASE_PATH}/icons/bracers/icon_bracer_4.png`,
    bracer_5: `${BASE_PATH}/icons/bracers/icon_bracer_5.png`,
    bracer_6: `${BASE_PATH}/icons/bracers/icon_bracer_6.png`,
    bracer_7: `${BASE_PATH}/icons/bracers/icon_bracer_7.png`,
    bracer_8: `${BASE_PATH}/icons/bracers/icon_bracer_8.png`,
    bracer_9: `${BASE_PATH}/icons/bracers/icon_bracer_9.png`,
    bracer_10: `${BASE_PATH}/icons/bracers/icon_bracer_10.png`,
    
    // Stivali
    boot_1: `${BASE_PATH}/icons/boots/icon_boot_1.png`,
    boot_2: `${BASE_PATH}/icons/boots/icon_boot_2.png`,
    boot_3: `${BASE_PATH}/icons/boots/icon_boot_3.png`,
    boot_4: `${BASE_PATH}/icons/boots/icon_boot_4.png`,
    boot_5: `${BASE_PATH}/icons/boots/icon_boot_5.png`,
    boot_6: `${BASE_PATH}/icons/boots/icon_boot_6.png`,
    boot_7: `${BASE_PATH}/icons/boots/icon_boot_7.png`,
    boot_8: `${BASE_PATH}/icons/boots/icon_boot_8.png`,
    boot_9: `${BASE_PATH}/icons/boots/icon_boot_9.png`,
    boot_10: `${BASE_PATH}/icons/boots/icon_boot_10.png`,
};

// ============================================================================
// ICONE UI
// ============================================================================

export const UI_ICONS = {
    gold: `${BASE_PATH}/icons/ui/icon_gold.png`,
    exp: `${BASE_PATH}/icons/ui/icon_exp.png`,
    hp: `${BASE_PATH}/icons/ui/icon_hp.png`,
    atk: `${BASE_PATH}/icons/ui/icon_atk.png`,
    crit: `${BASE_PATH}/icons/ui/icon_crit.png`,
    critdmg: `${BASE_PATH}/icons/ui/icon_critdmg.png`,
    lifesteal: `${BASE_PATH}/icons/ui/icon_lifesteal.png`,
    ascension: `${BASE_PATH}/icons/ui/icon_ascension.png`,
    level: `${BASE_PATH}/icons/ui/icon_level.png`,
};

// ============================================================================
// RITRATTI CLASSI
// ============================================================================

export const CLASS_PORTRAITS = {
    // Base
    warrior: `${BASE_PATH}/portraits/classes/portrait_warrior.png`,
    archer: `${BASE_PATH}/portraits/classes/portrait_archer.png`,
    support: `${BASE_PATH}/portraits/classes/portrait_support.png`,
    
    // Sottoclassi Warrior
    berserker: `${BASE_PATH}/portraits/classes/portrait_berserker.png`,
    guardian: `${BASE_PATH}/portraits/classes/portrait_guardian.png`,
    duelist: `${BASE_PATH}/portraits/classes/portrait_duelist.png`,
    
    // Sottoclassi Archer
    hunter: `${BASE_PATH}/portraits/classes/portrait_hunter.png`,
    ranger: `${BASE_PATH}/portraits/classes/portrait_ranger.png`,
    assassin: `${BASE_PATH}/portraits/classes/portrait_assassin.png`,
    
    // Sottoclassi Support
    sage: `${BASE_PATH}/portraits/classes/portrait_sage.png`,
    alchemist: `${BASE_PATH}/portraits/classes/portrait_alchemist.png`,
    bard: `${BASE_PATH}/portraits/classes/portrait_bard.png`,
    
    // Advanced - Berserker
    rabbia: `${BASE_PATH}/portraits/classes/portrait_rabbia.png`,
    macellaio: `${BASE_PATH}/portraits/classes/portrait_macellaio.png`,
    
    // Advanced - Guardian
    tartaruga: `${BASE_PATH}/portraits/classes/portrait_tartaruga.png`,
    sentinella: `${BASE_PATH}/portraits/classes/portrait_sentinella.png`,
    
    // Advanced - Duelist
    lama: `${BASE_PATH}/portraits/classes/portrait_lama.png`,
    signore: `${BASE_PATH}/portraits/classes/portrait_signore.png`,
    
    // Advanced - Hunter
    occhio: `${BASE_PATH}/portraits/classes/portrait_occhio.png`,
    predatore: `${BASE_PATH}/portraits/classes/portrait_predatore.png`,
    
    // Advanced - Ranger
    custode: `${BASE_PATH}/portraits/classes/portrait_custode.png`,
    corriere: `${BASE_PATH}/portraits/classes/portrait_corriere.png`,
    
    // Advanced - Assassin
    shadow: `${BASE_PATH}/portraits/classes/portrait_shadow.png`,
    giudice: `${BASE_PATH}/portraits/classes/portrait_giudice.png`,
    
    // Advanced - Sage
    apostolo: `${BASE_PATH}/portraits/classes/portrait_apostolo.png`,
    medico: `${BASE_PATH}/portraits/classes/portrait_medico.png`,
    
    // Advanced - Alchemist
    sintetista: `${BASE_PATH}/portraits/classes/portrait_sintetista.png`,
    trasmutatore: `${BASE_PATH}/portraits/classes/portrait_trasmutatore.png`,
    
    // Advanced - Bard
    archivista: `${BASE_PATH}/portraits/classes/portrait_archivista.png`,
    bardoRe: `${BASE_PATH}/portraits/classes/portrait_bardoRe.png`,
};

// ============================================================================
// RITRATTI NEMICI
// ============================================================================

export const ENEMY_PORTRAITS = {
    // Common
    "Impiegato Corrotto": `${BASE_PATH}/portraits/enemies/enemy_impiegato.png`,
    "Pendolare Corrotto": `${BASE_PATH}/portraits/enemies/enemy_pendolare.png`,
    "Turista Corrotto": `${BASE_PATH}/portraits/enemies/enemy_turista.png`,
    "Cane Randagio Corrotto": `${BASE_PATH}/portraits/enemies/enemy_cane.png`,
    "Drone Arrugginito Corrotto": `${BASE_PATH}/portraits/enemies/enemy_drone.png`,
    
    // Elite Light
    "Vigile Urbano Corrotto": `${BASE_PATH}/portraits/enemies/enemy_vigile.png`,
    "Chef di Strada Corrotto": `${BASE_PATH}/portraits/enemies/enemy_chef.png`,
    "Operaio Orco Corrotto": `${BASE_PATH}/portraits/enemies/enemy_orco_operaio.png`,
    "Studentessa Elfica Corrotta": `${BASE_PATH}/portraits/enemies/enemy_studentessa.png`,
    "Influencer Maledetto": `${BASE_PATH}/portraits/enemies/enemy_influencer.png`,
    
    // Elite Strong
    "Mercante di Contrabbando": `${BASE_PATH}/portraits/enemies/enemy_mercante.png`,
    "Capitano della Sicurezza": `${BASE_PATH}/portraits/enemies/enemy_capitano.png`,
    "Artigiano Elfico Corrotto": `${BASE_PATH}/portraits/enemies/enemy_artigiano_elfo.png`,
    "Guerriero Orco d'Acciaio": `${BASE_PATH}/portraits/enemies/enemy_guerriero_orco.png`,
    "Evangelista del Caos": `${BASE_PATH}/portraits/enemies/enemy_evangelista.png`,
    
    // Noble
    "Nobile Umano Corrotto": `${BASE_PATH}/portraits/enemies/enemy_nobile_umano.png`,
    "Nobile Elfo Corrotto": `${BASE_PATH}/portraits/enemies/enemy_nobile_elfo.png`,
    "Barone Orco Corrotto": `${BASE_PATH}/portraits/enemies/enemy_barone_orco.png`,
    "Arconte Demone Corrotto": `${BASE_PATH}/portraits/enemies/enemy_arconte_demone.png`,
    
    // Apocalyptic
    "Consigliere del Re Corrotto": `${BASE_PATH}/portraits/enemies/enemy_consigliere.png`,
    "Eroe di un Altro Isekai": `${BASE_PATH}/portraits/enemies/enemy_isekai_hero.png`,
    "Architetto del Reset": `${BASE_PATH}/portraits/enemies/enemy_architetto.png`,
    "Collezionista di Build Fallite": `${BASE_PATH}/portraits/enemies/enemy_collezionista.png`,
};

// ============================================================================
// BOSS
// ============================================================================

export const BOSS_PORTRAITS = {
    5: `${BASE_PATH}/portraits/bosses/boss_lupo.png`,
    10: `${BASE_PATH}/portraits/bosses/boss_cavaliere.png`,
    15: `${BASE_PATH}/portraits/bosses/boss_bibliotecario.png`,
    20: `${BASE_PATH}/portraits/bosses/boss_ingegnere.png`,
    25: `${BASE_PATH}/portraits/bosses/boss_marchese.png`,
    30: `${BASE_PATH}/portraits/bosses/boss_prete.png`,
    40: `${BASE_PATH}/portraits/bosses/boss_generale.png`,
    50: `${BASE_PATH}/portraits/bosses/boss_duca.png`,
    60: `${BASE_PATH}/portraits/bosses/boss_comandante.png`,
    75: `${BASE_PATH}/portraits/bosses/boss_regina.png`,
    90: `${BASE_PATH}/portraits/bosses/boss_araldo.png`,
    100: `${BASE_PATH}/portraits/bosses/boss_kairon.png`,
};

// Nomi boss per lookup
export const BOSS_NAMES = {
    "Capobranco Lupo Corrotto": 5,
    "Cavaliere Romano Corrotto": 10,
    "Bibliotecario Elfico Corrotto": 15,
    "Ingegnere Orco Corrotto": 20,
    "Marchese del Sottobosco Corrotto": 25,
    "Prete del Ritorno Corrotto": 30,
    "Generale delle Catene": 40,
    "Duca dei Dieci Cicli": 50,
    "Comandante degli Scudi Inversi": 60,
    "Regina delle Rovine Gentili": 75,
    "Araldo del Re dei Demoni": 90,
    "Kairon, Collezionista di Settimane": 100,
};

// ============================================================================
// BACKGROUNDS
// ============================================================================

export const BACKGROUNDS = {
    forest: `${BASE_PATH}/backgrounds/bg_forest.png`,
    village: `${BASE_PATH}/backgrounds/bg_village.png`,
    start: `${BASE_PATH}/backgrounds/bg_start.png`,
};

export const ADVANCED_WORLD_ASSETS = {
    villageHero: `${ADVANCED_BASE_PATH}/kenney_mini-dungeon/Previews/character-human.png`,
    villageEnemy: `${ADVANCED_BASE_PATH}/kenney_mini-dungeon/Previews/character-orc.png`,
    villageGround: `${ADVANCED_BASE_PATH}/kenney_platformer-kit/Previews/block-grass.png`,
    villageGroundLarge: `${ADVANCED_BASE_PATH}/kenney_platformer-kit/Previews/block-grass-large.png`,
    villageTree: `${ADVANCED_BASE_PATH}/kenney_fantasy-town-kit_2.0/Previews/tree-high.png`,
    villageTreeTall: `${ADVANCED_BASE_PATH}/kenney_fantasy-town-kit_2.0/Previews/tree-high-round.png`,
    villageStall: `${ADVANCED_BASE_PATH}/kenney_fantasy-town-kit_2.0/Previews/stall-red.png`,
    villageFountain: `${ADVANCED_BASE_PATH}/kenney_fantasy-town-kit_2.0/Previews/fountain-round.png`,
    villageWindmill: `${ADVANCED_BASE_PATH}/kenney_fantasy-town-kit_2.0/Previews/watermill.png`,
    villageBanner: `${ADVANCED_BASE_PATH}/kenney_fantasy-town-kit_2.0/Previews/banner-red.png`,
    villageWheel: `${ADVANCED_BASE_PATH}/kenney_fantasy-town-kit_2.0/Previews/wheel.png`,
    villageTent: `${ADVANCED_BASE_PATH}/kenney_survival-kit/Previews/tent-canvas.png`,
    villageAnvil: `${ADVANCED_BASE_PATH}/kenney_survival-kit/Previews/workbench-anvil.png`,
    villageRock: `${ADVANCED_BASE_PATH}/kenney_survival-kit/Previews/rock-flat-grass.png`,
    villageSign: `${ADVANCED_BASE_PATH}/kenney_survival-kit/Previews/signpost.png`,
    zoneTraining: `${ADVANCED_BASE_PATH}/kenney_survival-kit/Previews/workbench-anvil.png`,
    zonePets: `${ADVANCED_BASE_PATH}/kenney_survival-kit/Previews/tent-canvas.png`,
    zoneGuilds: `${ADVANCED_BASE_PATH}/kenney_fantasy-town-kit_2.0/Previews/watermill.png`,
    zoneEvents: `${ADVANCED_BASE_PATH}/kenney_fantasy-town-kit_2.0/Previews/banner-red.png`,
    zoneSkills: `${ADVANCED_BASE_PATH}/kenney_fantasy-town-kit_2.0/Previews/blade.png`,
    zoneForest: `${ADVANCED_BASE_PATH}/kenney_fantasy-town-kit_2.0/Previews/tree-high.png`,
    zoneForge: `${ADVANCED_BASE_PATH}/kenney_survival-kit/Previews/workbench-anvil.png`,
    forestEnemyOrc: `${ADVANCED_BASE_PATH}/kenney_mini-dungeon/Previews/character-orc.png`,
    forestEnemyOobi: `${ADVANCED_BASE_PATH}/kenney_platformer-kit/Previews/character-oobi.png`,
    forestEnemyOodi: `${ADVANCED_BASE_PATH}/kenney_platformer-kit/Previews/character-oodi.png`,
    forestEnemyOoli: `${ADVANCED_BASE_PATH}/kenney_platformer-kit/Previews/character-ooli.png`,
    forestEnemyOopi: `${ADVANCED_BASE_PATH}/kenney_platformer-kit/Previews/character-oopi.png`,
    forestEnemyOozi: `${ADVANCED_BASE_PATH}/kenney_platformer-kit/Previews/character-oozi.png`,
    forestBoss: `${ADVANCED_BASE_PATH}/kenney_platformer-kit/Previews/character-oozi.png`,
};

const ADVANCED_WORLD_QUERY = {
    villageHero:{category:"character",theme:"mini dungeon",nameHint:"character-human"},
    villageEnemy:{category:"character",theme:"mini dungeon",nameHint:"character-orc"},
    villageGround:{category:"terrain",theme:"platformer",nameHint:"block-grass"},
    villageGroundLarge:{category:"terrain",theme:"platformer",nameHint:"block-grass-large"},
    villageTree:{category:"terrain",theme:"fantasy town",nameHint:"tree-high"},
    villageTreeTall:{category:"terrain",theme:"fantasy town",nameHint:"tree-high-round"},
    villageStall:{category:"prop",theme:"fantasy town",nameHint:"stall-red"},
    villageFountain:{category:"prop",theme:"fantasy town",nameHint:"fountain-round"},
    villageWindmill:{category:"prop",theme:"fantasy town",nameHint:"watermill"},
    villageBanner:{category:"icon",theme:"fantasy town",nameHint:"banner-red"},
    villageWheel:{category:"prop",theme:"fantasy town",nameHint:"wheel"},
    villageTent:{category:"prop",theme:"survival",nameHint:"tent-canvas"},
    villageAnvil:{category:"prop",theme:"survival",nameHint:"workbench-anvil"},
    villageRock:{category:"terrain",theme:"survival",nameHint:"rock-flat-grass"},
    villageSign:{category:"prop",theme:"survival",nameHint:"signpost"},
    zoneTraining:{category:"prop",theme:"survival",nameHint:"workbench-anvil"},
    zonePets:{category:"prop",theme:"survival",nameHint:"tent-canvas"},
    zoneGuilds:{category:"prop",theme:"fantasy town",nameHint:"watermill"},
    zoneEvents:{category:"icon",theme:"fantasy town",nameHint:"banner-red"},
    zoneSkills:{category:"icon",theme:"fantasy town",nameHint:"blade"},
    zoneForest:{category:"terrain",theme:"fantasy town",nameHint:"tree-high"},
    zoneForge:{category:"prop",theme:"survival",nameHint:"workbench-anvil"},
    forestEnemyOrc:{category:"character",theme:"mini dungeon",nameHint:"character-orc"},
    forestEnemyOobi:{category:"character",theme:"platformer",nameHint:"character-oobi"},
    forestEnemyOodi:{category:"character",theme:"platformer",nameHint:"character-oodi"},
    forestEnemyOoli:{category:"character",theme:"platformer",nameHint:"character-ooli"},
    forestEnemyOopi:{category:"character",theme:"platformer",nameHint:"character-oopi"},
    forestEnemyOozi:{category:"character",theme:"platformer",nameHint:"character-oozi"},
    forestBoss:{category:"character",theme:"platformer",nameHint:"character-oozi"},
};

const RACE_TEXTURE_FALLBACKS={
    human:ADVANCED_WORLD_ASSETS.villageHero,
    orc:ADVANCED_WORLD_ASSETS.villageEnemy,
    elf:ADVANCED_WORLD_ASSETS.forestEnemyOobi,
    demon:ADVANCED_WORLD_ASSETS.forestEnemyOozi
};

const RACE_TEXTURE_KEYS={
    human:"adv-raceHuman",
    orc:"adv-raceOrc",
    elf:"adv-raceElf",
    demon:"adv-raceDemon"
};

// ============================================================================
// FUNZIONI HELPER
// ============================================================================

// Flag per abilitare/disabilitare caricamento asset AI (non core)
const LOAD_AI_ASSETS = false;

const TEST_TEXTURES = {
    classWarrior: `${BASE_PATH}/test/sprite_v4_elf_kawaii.png`,
    classArcher: `${BASE_PATH}/test/sprite_v3_elf_single.png`,
    classSupport: `${BASE_PATH}/test/sprite_v2_elf_sheet.png`,
    enemyDefault: `${BASE_PATH}/portraits/enemies/enemy_placeholder.png`,
    bossDefault: `${BASE_PATH}/portraits/bosses/boss_placeholder.png`,
};

const CORE_ENEMY_VARIANTS = [
    "adv-forestEnemyOrc",
    "adv-forestEnemyOobi",
    "adv-forestEnemyOodi",
    "adv-forestEnemyOoli",
    "adv-forestEnemyOopi",
    "adv-forestEnemyOozi",
];

function resolveFromManifest(query,fallbackPath){
    const resolvedKey=getTexture(query||{});
    const entry=resolvedKey?getEntryByKey(resolvedKey):null;
    return entry?.path||fallbackPath||null;
}

function preloadResolvedWorldAssets(scene){
    Object.entries(ADVANCED_WORLD_ASSETS).forEach(([alias,fallbackPath])=>{
        const path=resolveFromManifest(ADVANCED_WORLD_QUERY[alias],fallbackPath);
        if(path)scene.load.image(`adv-${alias}`,path);
    });

    const raceQueries={
        human:{raceId:"human",theme:"mini dungeon",nameHint:"character-human"},
        orc:{raceId:"orc",theme:"mini dungeon",nameHint:"character-orc"},
        elf:{raceId:"elf",theme:"platformer",nameHint:"character-oobi"},
        demon:{raceId:"demon",theme:"platformer",nameHint:"character-oozi"}
    };

    Object.entries(RACE_TEXTURE_KEYS).forEach(([raceId,aliasKey])=>{
        const manifestKey=getRaceTexture(raceQueries[raceId]);
        const entry=manifestKey?getEntryByKey(manifestKey):null;
        const fallbackPath=RACE_TEXTURE_FALLBACKS[raceId]||RACE_TEXTURE_FALLBACKS.human;
        const path=entry?.path||fallbackPath;
        if(path)scene.load.image(aliasKey,path);
    });
}

/**
 * Precarica tutte le texture nel scene.preload()
 * @param {Phaser.Scene} scene 
 */
export function preloadAllAssets(scene) {
    preloadCoreAssets(scene);
    if (!LOAD_AI_ASSETS) return;
    
    // Backgrounds
    Object.entries(BACKGROUNDS).forEach(([key, path]) => {
        scene.load.image(`bg-${key}`, path);
    });
    
    // UI Icons
    Object.entries(UI_ICONS).forEach(([key, path]) => {
        scene.load.image(`ui-${key}`, path);
    });
    
    // Item Icons
    Object.entries(ITEM_ICONS).forEach(([key, path]) => {
        scene.load.image(`item-${key}`, path);
    });
    
    // Class Portraits
    Object.entries(CLASS_PORTRAITS).forEach(([key, path]) => {
        scene.load.image(`class-${key}`, path);
    });
    
    // Enemy Portraits (usa nome sanitizzato come key)
    Object.entries(ENEMY_PORTRAITS).forEach(([name, path]) => {
        const key = `enemy-${sanitizeKey(name)}`;
        scene.load.image(key, path);
    });
    
    // Boss Portraits
    Object.entries(BOSS_PORTRAITS).forEach(([stage, path]) => {
        scene.load.image(`boss-${stage}`, path);
    });
}

function preloadCoreAssets(scene) {
    Object.entries(BACKGROUNDS).forEach(([key, path]) => {
        scene.load.image(`bg-${key}`, path);
    });
    Object.entries(UI_ICONS).forEach(([key, path]) => {
        scene.load.image(`ui-${key}`, path);
    });
    Object.entries(ITEM_ICONS).forEach(([key, path]) => {
        scene.load.image(`item-${key}`, path);
    });
    // Kenney UI atlas (usato per HUD e label, no preview)
    scene.load.atlasXML(KENNEY_UI_ATLAS.key, KENNEY_UI_ATLAS.image, KENNEY_UI_ATLAS.xml);
    scene.load.image("class-warrior", TEST_TEXTURES.classWarrior);
    scene.load.image("class-archer", TEST_TEXTURES.classArcher);
    scene.load.image("class-support", TEST_TEXTURES.classSupport);
    scene.load.image("enemy-default", ADVANCED_WORLD_ASSETS.forestEnemyOrc);
    scene.load.image("boss-default", ADVANCED_WORLD_ASSETS.forestBoss);
    preloadResolvedWorldAssets(scene);
}

/**
 * Ottieni la texture key per un item dato il suo ID
 * @param {string} itemId - es: "sword_1", "potion_small"
 * @returns {string} - texture key per Phaser
 */
export function getItemTextureKey(itemId) {
    if (ITEM_ICONS[itemId]) {
        return `item-${itemId}`;
    }
    return null;
}

/**
 * Ottieni la texture key per una classe
 * @param {string} classId - es: "warrior", "berserker"
 * @returns {string}
 */
export function getClassTextureKey(classId) {
    if (CLASS_PORTRAITS[classId]) {
        return `class-${classId}`;
    }
    if (classId === "archer") return "class-archer";
    if (classId === "support") return "class-support";
    // Fallback robusto sempre disponibile
    return "class-warrior";
}

export function getRaceTextureKey(raceId){
    if(raceId&&RACE_TEXTURE_KEYS[raceId])return RACE_TEXTURE_KEYS[raceId];
    return RACE_TEXTURE_KEYS.human;
}

/**
 * Ottieni la texture key per un nemico dato il nome
 * @param {string} enemyName - es: "Impiegato Corrotto"
 * @param {boolean} isBoss
 * @param {number} stage - per i boss
 * @returns {string}
 */
export function getEnemyTextureKey(enemyName, isBoss = false, stage = 0) {
    if (!LOAD_AI_ASSETS) {
        if (isBoss) return "adv-forestBoss";
        const idx = hashString(`${enemyName || "enemy"}-${stage}`) % CORE_ENEMY_VARIANTS.length;
        return CORE_ENEMY_VARIANTS[idx] || "enemy-default";
    }
    if (isBoss) {
        // Cerca per stage
        if (BOSS_PORTRAITS[stage]) {
            return `boss-${stage}`;
        }
        // Cerca per nome
        const bossStage = BOSS_NAMES[enemyName];
        if (bossStage) {
            return `boss-${bossStage}`;
        }
    }
    
    // Nemico normale
    if (ENEMY_PORTRAITS[enemyName]) {
        return `enemy-${sanitizeKey(enemyName)}`;
    }
    
    if (isBoss) return "adv-forestBoss";
    const idx = hashString(`${enemyName || "enemy"}-${stage}`) % CORE_ENEMY_VARIANTS.length;
    return CORE_ENEMY_VARIANTS[idx] || "enemy-default";
}

function hashString(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return h;
}

/**
 * Sanitizza una stringa per usarla come texture key
 */
function sanitizeKey(str) {
    return str
        .toLowerCase()
        .replace(/[àáâãäå]/g, 'a')
        .replace(/[èéêë]/g, 'e')
        .replace(/[ìíîï]/g, 'i')
        .replace(/[òóôõö]/g, 'o')
        .replace(/[ùúûü]/g, 'u')
        .replace(/[^a-z0-9]/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '');
}

/**
 * Verifica se una texture esiste ed è caricata
 */
export function hasTexture(scene, key) {
    return scene.textures.exists(key);
}
