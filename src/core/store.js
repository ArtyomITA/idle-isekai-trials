// @file store.js - GameStore singleton: stato globale, save/load, migration V2->V3, offline rewards
import{STORAGE_KEY}from"../config.js";
import{createPlayer,recalcStats,handleLevelUp,normalizePlayerState,performRebirth}from"./player.js";
import{computeIdleRewards}from"./progression.js";
import{ensureGachaState}from"../data/gacha.js";
import{initRunData}from"../data/randomEvents.js";
import SaveManager from"./saveManager.js";

const LEGACY_KEYS=["idleIsekaiSaveV2"];
const CLASS_ID_MAP={astral_hunter:"hunter",assassin_ld:"assassin",singer:"bard"};

function mapClassId(id){
if(!id)return id;
return CLASS_ID_MAP[id]||id;
}

function migratePlayerV3(playerRaw){
const p=normalizePlayerState(playerRaw||{});

p.runData={...initRunData(),...(p.runData||{})};
p.runData.subclassId=mapClassId(p.runData.subclassId);
p.prevRunData=p.prevRunData||{maxStage:0,buildType:null,subclassId:null};
p.prevRunData.subclassId=mapClassId(p.prevRunData.subclassId);

p.classId=mapClassId(p.classId);
p.subclassId=mapClassId(p.subclassId);
p.advancedClassId=mapClassId(p.advancedClassId);

if(!p.subclassHistory||typeof p.subclassHistory!=="object")p.subclassHistory={};
const normalizedHistory={};
Object.entries(p.subclassHistory).forEach(([k,v])=>{
normalizedHistory[mapClassId(k)]=(normalizedHistory[mapClassId(k)]||0)+Math.max(0,Math.floor(v||0));
});
p.subclassHistory=normalizedHistory;

if(!p.progression||typeof p.progression!=="object")p.progression={levelCap:200,rebirthCount:0,rebirthPoints:0};
p.progression.levelCap=Math.max(1,Math.floor(p.progression.levelCap||200));
p.progression.rebirthCount=Math.max(0,Math.floor(p.progression.rebirthCount||0));
p.progression.rebirthPoints=Math.max(0,Math.floor(p.progression.rebirthPoints||0));

if(!p.metaPurchases||typeof p.metaPurchases!=="object")p.metaPurchases={premiumStarter:false,marketVip:0};

if(!p.pets||typeof p.pets!=="object"){
p.pets={
owned:[...(p.ownedPets||[])],
equipped:[...(p.equippedPets||[])],
ranks:{},
shards:0
};
}
if(!Array.isArray(p.pets.owned))p.pets.owned=[];
if(!Array.isArray(p.pets.equipped))p.pets.equipped=[];
if(!p.pets.ranks||typeof p.pets.ranks!=="object")p.pets.ranks={};
p.pets.shards=Math.max(0,Math.floor(p.pets.shards||0));
p.ownedPets=p.pets.owned;
p.equippedPets=p.pets.equipped;

p.completedEvents=Array.isArray(p.completedEvents)?p.completedEvents:[];
p.adventureRollCount=Math.max(0,Math.floor(p.adventureRollCount||0));

if(!p.daily||typeof p.daily!=="object")p.daily={lastReset:null,completed:{}};
if(!p.training||typeof p.training!=="object")p.training={hp:0,atk:0,critChance:0,critDamage:0};
if(!p.inventory||!Array.isArray(p.inventory))p.inventory=[];
if(!p.equipment||typeof p.equipment!=="object"){
p.equipment={weapon:null,helmet:null,armor:null,gloves:null,boots:null,accessory1:null,accessory2:null};
}
if(!p.ascension||typeof p.ascension!=="object")p.ascension={points:0,upgrades:{atkPct:0,hpPct:0,xpPct:0,goldPct:0},times:0};
if(!p.ascension.upgrades||typeof p.ascension.upgrades!=="object")p.ascension.upgrades={atkPct:0,hpPct:0,xpPct:0,goldPct:0};

ensureGachaState(p);

p.currentStage=Math.max(1,Math.floor(p.currentStage||1));
p.maxStage=Math.max(p.currentStage,Math.floor(p.maxStage||1));
p.level=Math.max(1,Math.floor(p.level||1));
p.lastTimestamp=p.lastTimestamp||Date.now();

recalcStats(p,false);
return p;
}

function readRawSave(){
const keys=[STORAGE_KEY,...LEGACY_KEYS];
for(const key of keys){
const raw=localStorage.getItem(key);
if(raw){
try{
return JSON.parse(raw);
}catch(_){
// ignore malformed save and continue
}
}
}
return null;
}

const GameStore={
player:null,
meta:{ascensionPoints:0,upgrades:{},times:0},
selectedStage:1,
autoplay:false,
hasSave:false,
pendingOffline:null,

init(raceId){
this.player=createPlayer(raceId,this.meta);
this.selectedStage=1;
recalcStats(this.player,true);
this.save();
},

load(){
try{
const data=readRawSave();
if(!data)return;
if(data.meta)this.meta=data.meta;
if(data.player){
this.player=migratePlayerV3(data.player);
this.selectedStage=this.player.currentStage||1;
this.hasSave=true;
this.applyOffline();
this.save();
}
}catch(e){console.error("Load error:",e)}
},

save(){
try{
if(!this.player)return;
this.player.lastTimestamp=Date.now();
this.player=migratePlayerV3(this.player);
localStorage.setItem(STORAGE_KEY,JSON.stringify({version:3,player:this.player,meta:this.meta}));
LEGACY_KEYS.forEach((k)=>localStorage.removeItem(k));
this.hasSave=true;
}catch(e){console.error("Save error:",e)}
},

clear(){
localStorage.removeItem(STORAGE_KEY);
LEGACY_KEYS.forEach((k)=>localStorage.removeItem(k));
this.player=null;
this.hasSave=false;
},

requestRebirth(){
if(!this.player)return{ok:false,error:"Player assente"};
const out=performRebirth(this.player);
if(!out.ok)return out;
this.player=out.player;
this.selectedStage=1;
this.save();
return out;
},

// Export save come file TOML
exportToml(){
if(!this.player)return;
SaveManager.downloadToml(this.player,this.meta);
},

// Import save da file TOML
async importToml(file){
try{
const data=await SaveManager.importFromFile(file);
const{player,meta}=SaveManager.parseTomlSave(data);
this.player=migratePlayerV3(player);
this.meta=meta;
this.save();
this.hasSave=true;
return true;
}catch(e){
console.error("Import TOML error:",e);
return false;
}
},

applyOffline(){
if(!this.player)return;
const now=Date.now();
const delta=now-(this.player.lastTimestamp||now);
const mins=Math.floor(delta/60000);
if(mins<=0)return;

const rewards=computeIdleRewards(this.player,mins);
if(rewards.mins<=0)return;

this.pendingOffline=rewards;
this.player.xp+=rewards.xpGain;
this.player.gold+=rewards.goldGain;
this.player.gacha.soulSigils=(this.player.gacha.soulSigils||0)+rewards.soulSigilsGain;
this.player.pets.shards=(this.player.pets.shards||0)+rewards.petShardsGain;
handleLevelUp(this.player);
recalcStats(this.player,false);
this.player.lastTimestamp=now;
this.save();
}
};

export default GameStore;
