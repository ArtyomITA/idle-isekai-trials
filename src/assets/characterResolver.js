import {getModelEntry} from "./assetResolver.js";

const classAliases={
    rabbia:"warrior",
    macellaio:"warrior",
    tartaruga:"warrior",
    sentinella:"warrior",
    lama:"warrior",
    signore:"warrior",
    occhio:"archer",
    predatore:"archer",
    custode:"archer",
    corriere:"archer",
    shadow:"archer",
    giudice:"archer",
    apostolo:"support",
    medico:"support",
    sintetista:"support",
    trasmutatore:"support",
    archivista:"support",
    bardore:"support"
};

const classVisuals={
    warrior:{accent:0x6fa3ff,weaponHints:["blade","sword","axe"]},
    archer:{accent:0x6fffa3,weaponHints:["bow","blade"]},
    support:{accent:0xd6a3ff,weaponHints:["staff","wand","blade"]}
};

const raceModelHints={
    human:["knight_golden_male","knight_male","soldier_male","human"],
    orc:["goblin_male","orc","worker_male"],
    elf:["elf","wizard","witch"],
    demon:["zombie_male","zombie_female","ninja_sand"]
};

function normalize(value){
    return String(value||"").toLowerCase().trim();
}

function baseClass(classId){
    const normalized=normalize(classId);
    if(!normalized)return"warrior";
    if(["warrior","archer","support"].includes(normalized))return normalized;
    return classAliases[normalized]||"warrior";
}

function pickRaceModel(raceId){
    const normalizedRace=normalize(raceId)||"human";
    const hintList=raceModelHints[normalizedRace]||raceModelHints.human;
    for(const hint of hintList){
        const match=getModelEntry({category:"characters",theme:"ultimate animated",nameHint:hint,preferredFormats:["gltf","glb"]});
        if(match)return match;
    }
    for(const hint of raceModelHints.human){
        const match=getModelEntry({category:"characters",theme:"ultimate animated",nameHint:hint,preferredFormats:["gltf","glb"]});
        if(match)return match;
    }
    return getModelEntry({category:"characters",theme:"mini dungeon",nameHint:"character-human",preferredFormats:["glb"]});
}

function pickWeaponModel(classId){
    const visual=classVisuals[baseClass(classId)]||classVisuals.warrior;
    for(const hint of visual.weaponHints){
        const model=getModelEntry({category:"props",theme:"fantasy town",nameHint:hint,preferredFormats:["glb","gltf"]});
        if(model)return model;
    }
    return null;
}

export function resolveClassVisualStyle(classId){
    const normalized=baseClass(classId);
    return classVisuals[normalized]||classVisuals.warrior;
}

export function resolveHeroAppearance({raceId="human",classId="warrior"}={}){
    const heroModel=pickRaceModel(raceId);
    const weaponModel=pickWeaponModel(classId);
    const visual=resolveClassVisualStyle(classId);
    const warnings=[];
    if(!heroModel)warnings.push(`missing hero model for race=${raceId}`);
    if(!weaponModel)warnings.push(`missing weapon model for class=${classId}`);

    return{
        raceId:normalize(raceId)||"human",
        classId:baseClass(classId),
        heroModelKey:heroModel?.key||null,
        heroModelPath:heroModel?.path||null,
        weaponModelKey:weaponModel?.key||null,
        weaponModelPath:weaponModel?.path||null,
        accent:visual.accent,
        warnings
    };
}

export function resolveForestEnemyProfiles(){
    const pool=[
        getModelEntry({category:"characters",theme:"ultimate animated",nameHint:"goblin_male",preferredFormats:["gltf","glb"]}),
        getModelEntry({category:"characters",theme:"ultimate animated",nameHint:"zombie_male",preferredFormats:["gltf","glb"]}),
        getModelEntry({category:"characters",theme:"mini dungeon",nameHint:"character-orc",preferredFormats:["glb"]})
    ].filter(Boolean);

    if(pool.length>=3)return pool;

    const fallback=[
        getModelEntry({category:"characters",theme:"ultimate animated",nameHint:"goblin_female",preferredFormats:["gltf","glb"]}),
        getModelEntry({category:"characters",theme:"ultimate animated",nameHint:"zombie_female",preferredFormats:["gltf","glb"]}),
        getModelEntry({category:"characters",theme:"ultimate animated",nameHint:"worker_male",preferredFormats:["gltf","glb"]})
    ].filter(Boolean);

    return [...pool,...fallback].slice(0,3);
}

export default{
    resolveHeroAppearance,
    resolveForestEnemyProfiles,
    resolveClassVisualStyle
};
