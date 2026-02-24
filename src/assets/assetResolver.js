import manifestEntries from "./assetManifest.generated.js";
import runtimeCatalogEntries,{modelEntries as catalogModelEntries,textureEntries as catalogTextureEntries,materialPairs as catalogMaterialPairs} from "./assetCatalog3d.generated.js";

const isDevHost=()=>{
    if(typeof window==="undefined")return false;
    const host=window.location?.hostname||"";
    return host==="localhost"||host==="127.0.0.1";
};

const byKey=new Map();
manifestEntries.forEach((entry)=>byKey.set(entry.key,entry));
const catalogByKey=new Map();
runtimeCatalogEntries.forEach((entry)=>catalogByKey.set(entry.key,entry));

const blockedSegments=["/models/","/fbx format/","/glb format/","/obj format/"];

const raceHints={
    human:["character-human","human","knight_golden_male","knight_male","soldier_male"],
    orc:["character-orc","orc","goblin_male"],
    elf:["elf","ranger","wizard"],
    demon:["demon","zombie_male","witch"]
};

function normalize(value){
    return String(value||"").toLowerCase().trim();
}

function tokenize(value){
    return normalize(value)
        .replace(/[^a-z0-9]+/g," ")
        .split(/\s+/)
        .filter(Boolean);
}

function scoreEntry(entry,tokens){
    const source=`${entry.key} ${entry.path} ${(entry.tags||[]).join(" ")}`.toLowerCase();
    let score=0;
    for(const token of tokens){
        if(!token)continue;
        if(source.includes(token))score+=6;
        if(entry.key.includes(token))score+=3;
        if(entry.path.toLowerCase().includes(token))score+=2;
        if((entry.tags||[]).includes(token))score+=5;
    }
    if(entry.path.toLowerCase().includes("/previews/"))score+=2;
    if((entry.tags||[]).includes("single"))score+=1;
    return score;
}

function shouldExclude(entry,allowModelTextures){
    if(allowModelTextures)return false;
    const pathLower=entry.path.toLowerCase();
    return blockedSegments.some((segment)=>pathLower.includes(segment));
}

function rankEntries(tokens,allowModelTextures){
    const candidates=[];
    for(const entry of manifestEntries){
        if(shouldExclude(entry,allowModelTextures))continue;
        const score=scoreEntry(entry,tokens);
        if(score<=0)continue;
        candidates.push({entry,score});
    }
    candidates.sort((a,b)=>{
        if(b.score!==a.score)return b.score-a.score;
        return a.entry.path.localeCompare(b.entry.path);
    });
    return candidates.map((candidate)=>candidate.entry);
}

function scoreCatalog(entry,{tokens=[],preferredFormats=[],category="",zone=""}={}){
    const source=`${entry.key} ${entry.path} ${entry.taxonomy} ${(entry.candidate_use||[]).join(" ")} ${entry.pack}`.toLowerCase();
    let score=Number(entry.priority||0);
    tokens.forEach((token)=>{
        if(source.includes(token))score+=10;
        if(entry.key.includes(token))score+=6;
        if(entry.path.toLowerCase().includes(token))score+=4;
    });
    if(category&&entry.taxonomy.startsWith(`${category}.`))score+=28;
    if(category&&entry.taxonomy.includes(category))score+=16;
    if(zone&&source.includes(zone))score+=14;
    if(preferredFormats.includes(entry.format))score+=20;
    if(entry.candidate_use?.includes("village3d_primary"))score+=14;
    if(entry.noise)score-=70;
    return score;
}

function warnFallback(message){
    if(!isDevHost())return;
    console.warn(`[AssetResolver] ${message}`);
}

export function getEntryByKey(key){
    if(!key)return null;
    return byKey.get(key)||null;
}

export function getTexture({category="",theme="",nameHint="",allowModelTextures=false}={}){
    const tokens=[
        ...tokenize(category),
        ...tokenize(theme),
        ...tokenize(nameHint)
    ];
    const ranked=rankEntries(tokens,allowModelTextures);
    return ranked[0]?.key||null;
}

export function getTextureEntry(query={}){
    const key=getTexture(query);
    return key?getEntryByKey(key):null;
}

export function getTexturePath(key){
    return getEntryByKey(key)?.path||null;
}

export function getRaceTexture({raceId="human",theme="village",nameHint="",fallbackRace="human"}={}){
    const normalizedRace=normalize(raceId)||"human";
    const hints=raceHints[normalizedRace]||raceHints[fallbackRace]||raceHints.human;
    const ranked=rankEntries([
        ...tokenize(theme),
        ...hints,
        ...tokenize(nameHint)
    ],false);
    if(ranked.length>0)return ranked[0].key;

    const fallbackHints=raceHints[fallbackRace]||raceHints.human;
    const fallback=rankEntries([...tokenize(theme),...fallbackHints],false)[0];
    if(fallback){
        warnFallback(`fallback race texture ${normalizedRace} -> ${fallbackRace}`);
        return fallback.key;
    }
    warnFallback(`missing race texture for ${normalizedRace}`);
    return null;
}

export function getEntriesByTag(tag){
    const normalized=normalize(tag);
    return manifestEntries.filter((entry)=>(entry.tags||[]).includes(normalized));
}

export function hasManifestKey(key){
    return byKey.has(key);
}

export function getModel({category="",theme="",nameHint="",zone="",preferredFormats=["gltf","glb"]}={}){
    const entry=getModelEntry({category,theme,nameHint,zone,preferredFormats});
    return entry?.key||null;
}

export function getModelEntry({category="",theme="",nameHint="",zone="",preferredFormats=["gltf","glb"]}={}){
    const tokens=[...tokenize(category),...tokenize(theme),...tokenize(nameHint),...tokenize(zone)];
    const normalizedCategory=normalize(category);
    const normalizedZone=normalize(zone);
    const formats=(preferredFormats||[]).map((item)=>normalize(item));

    let candidates=catalogModelEntries;
    if(normalizedCategory){
        candidates=candidates.filter((entry)=>entry.taxonomy.startsWith(`${normalizedCategory}.`)||entry.taxonomy.includes(normalizedCategory));
    }

    const ranked=candidates
        .map((entry)=>({entry,score:scoreCatalog(entry,{tokens,preferredFormats:formats,category:normalizedCategory,zone:normalizedZone})}))
        .filter((row)=>row.score>0)
        .sort((a,b)=>b.score-a.score);

    return ranked[0]?.entry||null;
}

export function getModelPath(key){
    return catalogByKey.get(key)?.path||null;
}

export function getMaterialTexture(modelKey){
    if(!modelKey)return null;
    const explicit=catalogMaterialPairs[modelKey];
    if(explicit)return explicit;
    const modelEntry=catalogByKey.get(modelKey);
    if(!modelEntry)return null;
    const modelName=modelEntry.key.replace(/_(gltf|glb)$/i,"");
    const preview=catalogTextureEntries.find((entry)=>entry.path.toLowerCase().includes("/previews/")&&entry.key.includes(modelName));
    return preview?.path||null;
}

export const manifestCount=manifestEntries.length;
export const catalogCount=runtimeCatalogEntries.length;
export default{
    getTexture,
    getTextureEntry,
    getEntryByKey,
    getTexturePath,
    getRaceTexture,
    getEntriesByTag,
    hasManifestKey,
    getModel,
    getModelEntry,
    getModelPath,
    getMaterialTexture,
    manifestCount,
    catalogCount
};
