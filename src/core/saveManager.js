// @file saveManager.js - Sistema salvataggio locale in formato TOML
// Parsing/stringify TOML minimale per salvataggi gioco

// ============================================================================
// TOML ENCODER/DECODER MINIMALE
// ============================================================================

function tomlStringify(obj,prefix=""){
let lines=[];
const simple={};
const nested={};

for(const[k,v]of Object.entries(obj)){
if(v===null||v===undefined)continue;
if(typeof v==="object"&&!Array.isArray(v)){
nested[k]=v;
}else{
simple[k]=v;
}
}

// Valori semplici
for(const[k,v]of Object.entries(simple)){
lines.push(`${k} = ${formatValue(v)}`);
}

// Oggetti nested come sezioni
for(const[k,v]of Object.entries(nested)){
const section=prefix?`${prefix}.${k}`:k;
lines.push("");
lines.push(`[${section}]`);
lines.push(tomlStringify(v,section));
}

return lines.join("\n");
}

function formatValue(v){
if(typeof v==="string")return`"${v.replace(/"/g,'\\"')}"`;
if(typeof v==="boolean")return v?"true":"false";
if(typeof v==="number")return String(v);
if(Array.isArray(v))return`[${v.map(formatValue).join(", ")}]`;
return`"${String(v)}"`;
}

function tomlParse(str){
const result={};
let currentSection=result;
const lines=str.split("\n");

for(let line of lines){
line=line.trim();
if(!line||line.startsWith("#"))continue;

// Sezione [nome] o [nome.sub]
const sectionMatch=line.match(/^\[([^\]]+)\]$/);
if(sectionMatch){
const path=sectionMatch[1].split(".");
currentSection=result;
for(const p of path){
currentSection[p]=currentSection[p]||{};
currentSection=currentSection[p];
}
continue;
}

// Key = value
const kvMatch=line.match(/^([^=]+)=(.*)$/);
if(kvMatch){
const key=kvMatch[1].trim();
const val=parseValue(kvMatch[2].trim());
currentSection[key]=val;
}
}
return result;
}

function parseValue(str){
str=str.trim();
// String
if(str.startsWith('"')&&str.endsWith('"'))return str.slice(1,-1).replace(/\\"/g,'"');
// Boolean
if(str==="true")return true;
if(str==="false")return false;
// Array
if(str.startsWith("[")&&str.endsWith("]")){
const inner=str.slice(1,-1).trim();
if(!inner)return[];
return inner.split(",").map(s=>parseValue(s.trim()));
}
// Number
const num=Number(str);
if(!isNaN(num))return num;
return str;
}

// ============================================================================
// SAVE MANAGER
// ============================================================================

const SAVE_FILENAME="idleisekai_save.toml";

export const SaveManager={
// Esporta save in formato TOML
exportToml(player,meta){
const saveData={
version:3,
savedAt:new Date().toISOString(),
player:{
raceId:player.raceId,
raceName:player.raceName,
classId:player.classId||"",
className:player.className,
subclassId:player.subclassId||"",
advancedClassId:player.advancedClassId||"",
level:player.level,
xp:player.xp,
xpToNext:player.xpToNext||0,
gold:player.gold,
currentStage:player.currentStage,
maxStage:player.maxStage,
be:player.be||0,
statPointsHp:player.statPoints?.hp||0,
statPointsAtk:player.statPoints?.atk||0,
statPointsCrit:player.statPoints?.crit||0,
statPointsCritDmg:player.statPoints?.critDmg||0,
statPointsUnspent:player.statPoints?.unspent||0
},
stats:{
maxHp:player.stats.maxHp,
hp:player.stats.hp,
atk:player.stats.atk,
critChance:player.stats.critChance,
critDamage:player.stats.critDamage
},
baseStats:{
maxHp:player.baseStats.maxHp,
atk:player.baseStats.atk,
critChance:player.baseStats.critChance,
critDamage:player.baseStats.critDamage
},
training:{
hp:player.training?.hp||0,
atk:player.training?.atk||0,
critChance:player.training?.critChance||0,
critDamage:player.training?.critDamage||0
},
ascension:{
points:player.ascension?.points||0,
times:player.ascension?.times||0,
atkPct:player.ascension?.upgrades?.atkPct||0,
hpPct:player.ascension?.upgrades?.hpPct||0,
xpPct:player.ascension?.upgrades?.xpPct||0,
goldPct:player.ascension?.upgrades?.goldPct||0
},
equipment:{
weapon:player.equipment?.weapon?.id||"",
helmet:player.equipment?.helmet?.id||"",
armor:player.equipment?.armor?.id||"",
gloves:player.equipment?.gloves?.id||"",
boots:player.equipment?.boots?.id||"",
accessory1:player.equipment?.accessory1?.id||"",
accessory2:player.equipment?.accessory2?.id||""
},
inventory:{
items:player.inventory?.map(i=>i.id)||[]
},
pets:{
owned:player.pets?.owned||player.ownedPets||[],
equipped:player.pets?.equipped||player.equippedPets||[],
shards:player.pets?.shards||0
},
petRanks:{
entries:Object.entries(player.pets?.ranks||{}).map(([id,rank])=>`${id}:${rank}`)
},
gacha:{
soulSigils:player.gacha?.soulSigils||0,
pityEpic:player.gacha?.pityEpic||0,
pityLegendary:player.gacha?.pityLegendary||0
},
progression:{
levelCap:player.progression?.levelCap||200,
rebirthCount:player.progression?.rebirthCount||0,
rebirthPoints:player.progression?.rebirthPoints||0
},
prevRun:{
maxStage:player.prevRunData?.maxStage||0,
buildType:player.prevRunData?.buildType||"",
subclassId:player.prevRunData?.subclassId||""
},
events:{
completed:player.completedEvents||[]
},
guild:{
affiliatedGuild:player.guildData?.affiliatedGuild||"",
activeMission:player.guildData?.activeMission||""
},
meta:{
ascensionPoints:meta.ascensionPoints||0,
times:meta.times||0
}
};
return tomlStringify(saveData);
},

// Scarica file TOML
downloadToml(player,meta){
const toml=this.exportToml(player,meta);
const blob=new Blob([toml],{type:"text/plain"});
const url=URL.createObjectURL(blob);
const a=document.createElement("a");
a.href=url;
a.download=SAVE_FILENAME;
a.click();
URL.revokeObjectURL(url);
},

// Importa da file TOML
async importFromFile(file){
return new Promise((resolve,reject)=>{
const reader=new FileReader();
reader.onload=e=>{
try{
const text=e.target.result;
const data=tomlParse(text);
resolve(data);
}catch(err){
reject(err);
}
};
reader.onerror=()=>reject(new Error("Errore lettura file"));
reader.readAsText(file);
});
},

// Parsing TOML in struttura player/meta
parseTomlSave(data){
const player={
raceId:data.player?.raceId||"human",
raceName:data.player?.raceName||"Umano",
classId:data.player?.classId||null,
className:data.player?.className||"Novizio",
subclassId:data.player?.subclassId||null,
advancedClassId:data.player?.advancedClassId||null,
level:data.player?.level||1,
xp:data.player?.xp||0,
xpToNext:data.player?.xpToNext||0,
gold:data.player?.gold||0,
currentStage:data.player?.currentStage||1,
maxStage:data.player?.maxStage||1,
be:data.player?.be||0,
statPoints:{
hp:data.player?.statPointsHp||0,
atk:data.player?.statPointsAtk||0,
crit:data.player?.statPointsCrit||0,
critDmg:data.player?.statPointsCritDmg||0,
unspent:data.player?.statPointsUnspent||0
},
stats:{...data.stats},
baseStats:{...data.baseStats},
training:{...data.training},
ascension:{
points:data.ascension?.points||0,
times:data.ascension?.times||0,
upgrades:{
atkPct:data.ascension?.atkPct||0,
hpPct:data.ascension?.hpPct||0,
xpPct:data.ascension?.xpPct||0,
goldPct:data.ascension?.goldPct||0
}
},
equipment:{
weapon:data.equipment?.weapon||null,
helmet:data.equipment?.helmet||null,
armor:data.equipment?.armor||null,
gloves:data.equipment?.gloves||null,
boots:data.equipment?.boots||null,
accessory1:data.equipment?.accessory1||null,
accessory2:data.equipment?.accessory2||null
},
inventory:[],// Ricostruito separatamente
pets:{
owned:data.pets?.owned||[],
equipped:data.pets?.equipped||[],
ranks:{},
shards:data.pets?.shards||0
},
ownedPets:data.pets?.owned||[],
equippedPets:data.pets?.equipped||[],
gacha:{
soulSigils:data.gacha?.soulSigils||0,
pityEpic:data.gacha?.pityEpic||0,
pityLegendary:data.gacha?.pityLegendary||0,
bannerState:{id:"standard",week:0,pulls:0,featured:[]}
},
progression:{
levelCap:data.progression?.levelCap||200,
rebirthCount:data.progression?.rebirthCount||0,
rebirthPoints:data.progression?.rebirthPoints||0
},
prevRunData:{
maxStage:data.prevRun?.maxStage||0,
buildType:data.prevRun?.buildType||null,
subclassId:data.prevRun?.subclassId||null
},
completedEvents:data.events?.completed||[],
guildData:{
affiliatedGuild:data.guild?.affiliatedGuild||null,
activeMission:data.guild?.activeMission||null,
reputation:{},
missionCooldowns:{},
completedMissions:[]
},
daily:{lastReset:null,completed:{}},
lastTimestamp:Date.now()
};
const rankEntries=data.petRanks?.entries||[];
rankEntries.forEach((entry)=>{
const[id,rank]=String(entry).split(":");
if(!id)return;
player.pets.ranks[id]=Math.max(1,Number(rank)||1);
});
const meta={
ascensionPoints:data.meta?.ascensionPoints||0,
upgrades:{},
times:data.meta?.times||0
};
return{player,meta,inventoryIds:data.inventory?.items||[]};
}
};

export default SaveManager;
