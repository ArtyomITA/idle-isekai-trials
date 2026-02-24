// @file player.js - Gestione player: creazione, recalcStats, level up, reincarnazione
import{RACES}from"../config.js";
import{BASE_CLASSES,SUBCLASSES,ADVANCED_CLASSES}from"../data/classes.js";
import{calcPetBonuses,ALL_PETS}from"../data/pets.js";
import{xpToNext}from"./formulas.js";
import{LEVEL_CAP,calcRebirthRewards}from"./progression.js";

const BASE_STATS={maxHp:120,atk:12,critChance:0.05,critDamage:0.5};

function defaultStatPoints(){
return{hp:0,atk:0,crit:0,critDmg:0,unspent:0};
}

function normalizeStatPoints(raw){
if(typeof raw==="number"){
return{...defaultStatPoints(),unspent:Math.max(0,Math.floor(raw))};
}
if(!raw||typeof raw!=="object")return defaultStatPoints();
return{
 hp:Math.max(0,Math.floor(raw.hp||0)),
 atk:Math.max(0,Math.floor(raw.atk||0)),
 crit:Math.max(0,Math.floor(raw.crit||0)),
 critDmg:Math.max(0,Math.floor(raw.critDmg||0)),
 unspent:Math.max(0,Math.floor(raw.unspent||0))
};
}

function getRaceBaseStats(raceId){
const race=RACES[raceId]||RACES.human;
const bs={...BASE_STATS};
bs.maxHp=Math.round(bs.maxHp*race.hpMult);
bs.atk=Math.round(bs.atk*race.atkMult);
bs.critChance=Math.max(0,bs.critChance+race.critDelta);
return bs;
}

function aggregateClassBonuses(player){
const cls=BASE_CLASSES[player.classId]||null;
const sub=SUBCLASSES[player.subclassId]||null;
const adv=ADVANCED_CLASSES[player.advancedClassId]||null;

const out={
hpPct:0,
atkPct:0,
lifesteal:0,
critDelta:0,
openShot:false,
splash:0,
critChance:0,
critDamage:0
};

if(cls){
out.hpPct+=(cls.hpPct||0);
out.atkPct+=(cls.atkPct||0);
out.lifesteal+=(cls.lifesteal||0);
out.critDelta+=(cls.critDelta||0);
out.openShot=!!cls.openShot;
out.splash=Math.max(out.splash,cls.splash||0);
}

[sub,adv].forEach((entry)=>{
if(!entry)return;
const b=entry.bonuses||{};
out.hpPct+=(b.hpPct||0);
out.atkPct+=(b.atkPct||0);
out.lifesteal+=(b.lifesteal||0);
out.critChance+=(b.critChance||0);
out.critDamage+=(b.critDamage||0);
});

return out;
}

function ensurePetState(player){
if(!player.pets){
player.pets={owned:[],equipped:[],ranks:{},shards:0};
}
if(!Array.isArray(player.pets.owned))player.pets.owned=[];
if(!Array.isArray(player.pets.equipped))player.pets.equipped=[];
if(!player.pets.ranks||typeof player.pets.ranks!=="object")player.pets.ranks={};
player.pets.shards=Math.max(0,Math.floor(player.pets.shards||0));
player.ownedPets=player.pets.owned;
player.equippedPets=player.pets.equipped;
}

export function createPlayer(raceId,meta={}){
const race=RACES[raceId]||RACES.human;
const bs=getRaceBaseStats(race.id);
const pets={owned:[],equipped:[],ranks:{},shards:0};
return{
raceId:race.id,raceName:race.name,classId:null,className:"Novizio",subclassId:null,advancedClassId:null,
level:1,xp:0,xpToNext:xpToNext(1),statPoints:defaultStatPoints(),gold:0,
baseStats:bs,
training:{hp:0,atk:0,critChance:0,critDamage:0},
stats:{...bs,hp:bs.maxHp},
xpMult:race.xpMult,
currentStage:1,maxStage:1,
inventory:[],
equipment:{weapon:null,helmet:null,armor:null,gloves:null,boots:null,accessory1:null,accessory2:null},
ascension:{points:meta.ascensionPoints||0,upgrades:{atkPct:0,hpPct:0,xpPct:0,goldPct:0,...(meta.upgrades||{})},times:meta.times||0},
progression:{levelCap:LEVEL_CAP,rebirthCount:0,rebirthPoints:0},
gacha:{soulSigils:300,pityEpic:0,pityLegendary:0,bannerState:{id:"standard",week:0,pulls:0,featured:[]}},
metaPurchases:{premiumStarter:false,marketVip:0},
pets,
ownedPets:pets.owned,
equippedPets:pets.equipped,
subclassHistory:{},
daily:{lastReset:null,completed:{}},
lastTimestamp:Date.now(),
be:0,autoplay:false,
completedEvents:[],
adventureRollCount:0,
runData:{maxStage:1,buildType:null,subclassId:null,lowHpWinStreak:0,nightBossKilled:false,noEquipChangeStage:0,carovanaRescued:false,oneHitBossKill:false,arenaCompleted:false,blackMerchantMet:false,dailyBeastKilled:false}
};
}

export function recalcStats(p,preserveRatio=true){
if(!p)return;
ensurePetState(p);
p.statPoints=normalizeStatPoints(p.statPoints);

const prev=p.stats?.hp||p.baseStats.maxHp;
const prevMax=p.stats?.maxHp||p.baseStats.maxHp;
const asc=p.ascension?.upgrades||{};
const classBonus=aggregateClassBonuses(p);

let tot={...p.baseStats};
tot.maxHp+=((p.training?.hp)||0)*10;
tot.atk+=((p.training?.atk)||0);
tot.critChance+=((p.training?.critChance)||0)*0.01;
tot.critDamage+=((p.training?.critDamage)||0)*0.02;

const hpPct=(asc.hpPct||0)+(classBonus.hpPct||0);
const atkPct=(asc.atkPct||0)+(classBonus.atkPct||0);
tot.maxHp=Math.round(tot.maxHp*(1+hpPct));
tot.atk=Math.round(tot.atk*(1+atkPct));
tot.critChance+=(classBonus.critDelta||0)+(classBonus.critChance||0);
tot.critDamage+=(classBonus.critDamage||0);

Object.values(p.equipment||{}).forEach(item=>{
if(!item?.bonuses)return;
if(item.bonuses.hp)tot.maxHp+=item.bonuses.hp;
if(item.bonuses.atk)tot.atk+=item.bonuses.atk;
if(item.bonuses.critChance)tot.critChance+=item.bonuses.critChance;
if(item.bonuses.critDamage)tot.critDamage+=item.bonuses.critDamage;
});

const equippedPetObjects=(p.pets.equipped||[])
.map((id)=>ALL_PETS.find((pet)=>pet.id===id))
.filter(Boolean);
const petBonuses=calcPetBonuses(equippedPetObjects,p.pets.ranks);
tot.maxHp+=Math.round(petBonuses.hp||0);
tot.atk+=Math.round(petBonuses.atk||0);
tot.critChance+=(petBonuses.critChance||0);
tot.critDamage+=(petBonuses.critDamage||0);

const ratio=preserveRatio?Math.max(0,prev/(prevMax||1)):1;
p.stats={
maxHp:Math.max(1,Math.round(tot.maxHp)),
hp:Math.round(Math.max(1,tot.maxHp)*ratio),
atk:Math.max(1,Math.round(tot.atk)),
critChance:Math.max(0,tot.critChance),
critDamage:Math.max(0,tot.critDamage)
};

p.be=Math.round(p.stats.atk*5+p.stats.maxHp*0.3+p.stats.critChance*220+p.stats.critDamage*60);
}

export function handleLevelUp(p){
if(!p)return false;
const cap=Math.max(1,p.progression?.levelCap||LEVEL_CAP);
let leveled=false;
while(p.level<cap&&p.xp>=p.xpToNext){
p.xp-=p.xpToNext;
p.level++;
p.statPoints=normalizeStatPoints(p.statPoints);
p.statPoints.unspent++;
p.baseStats.maxHp+=10;
p.baseStats.atk++;
p.xpToNext=xpToNext(p.level);
leveled=true;
}
if(p.level>=cap){
p.level=cap;
p.xp=Math.min(p.xp,p.xpToNext-1);
}
if(leveled){recalcStats(p,false);}
return leveled;
}

export function canRebirth(player){
const p=player||{};
const cap=Math.max(1,p.progression?.levelCap||LEVEL_CAP);
return(p.level||1)>=cap;
}

export function performRebirth(player){
if(!canRebirth(player))return{ok:false,error:"Livello cap non raggiunto"};
const rewards=calcRebirthRewards(player);

const next=createPlayer(player.raceId||"human",{
ascensionPoints:player.ascension?.points||0,
upgrades:player.ascension?.upgrades||{},
times:(player.ascension?.times||0)+1
});

next.completedEvents=[...(player.completedEvents||[])];
next.subclassHistory={...(player.subclassHistory||{})};
next.pets={
owned:[...(player.pets?.owned||player.ownedPets||[])],
equipped:[...(player.pets?.equipped||player.equippedPets||[])],
ranks:{...(player.pets?.ranks||{})},
shards:Math.max(0,Math.floor(player.pets?.shards||0))
};
next.ownedPets=next.pets.owned;
next.equippedPets=next.pets.equipped;

next.progression={
levelCap:LEVEL_CAP,
rebirthCount:(player.progression?.rebirthCount||0)+1,
rebirthPoints:(player.progression?.rebirthPoints||0)+rewards.rebirthPoints
};

next.gacha={
...(player.gacha||next.gacha),
soulSigils:Math.max(0,Math.floor((player.gacha?.soulSigils||0)+rewards.soulSigils)),
pityEpic:player.gacha?.pityEpic||0,
pityLegendary:player.gacha?.pityLegendary||0,
bannerState:player.gacha?.bannerState||next.gacha.bannerState
};

next.metaPurchases={...(player.metaPurchases||next.metaPurchases)};
next.ascension.upgrades={...(player.ascension?.upgrades||next.ascension.upgrades)};
next.prevRunData={
maxStage:Math.max(player.maxStage||1,player.runData?.maxStage||1),
buildType:player.runData?.buildType||null,
subclassId:player.runData?.subclassId||player.subclassId||null
};
next.adventureRollCount=0;
next.lastTimestamp=Date.now();

recalcStats(next,false);
return{ok:true,player:next,rewards};
}

export function normalizePlayerState(player){
if(!player)return player;
player.statPoints=normalizeStatPoints(player.statPoints);
ensurePetState(player);
return player;
}
