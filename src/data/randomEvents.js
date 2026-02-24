// @file randomEvents.js - Sistema eventi randomici con requisiti e trigger
import{GAME_EVENTS,RARITY,getRarityColor}from"./gameEvents.js";
import{MINI_EVENTS,pickRandomEvent,applyEventEffect}from"./miniEvents.js";
import GameStore from"../core/store.js";

// Pesi base per rarità
const RARITY_WEIGHTS={
[RARITY.COMMON]:100,
[RARITY.UNCOMMON]:40,
[RARITY.RARE]:15,
[RARITY.EPIC]:5,
[RARITY.LEGENDARY]:1
};

// Bonus peso per ascensioni
function getAscensionBonus(asc){return Math.min(asc*0.05,0.5);}

// Costruisce pool eventi disponibili con pesi
export function buildEventPool(player,runData){
const pool=[];
const completedEvents=player.completedEvents||[];
const asc=player.ascension?.times||0;
const ascBonus=getAscensionBonus(asc);

for(const[id,ev]of Object.entries(GAME_EVENTS)){
// Skip già completati
if(completedEvents.includes(id))continue;
// Check requisiti base
if(!ev.checkUnlock(player,runData))continue;
// Aggiungi al pool con peso
const baseWeight=RARITY_WEIGHTS[ev.rarity]||10;
const weight=baseWeight*(1+ascBonus);
pool.push({id,event:ev,weight});
}
return pool;
}

// Roll evento dal pool
export function rollEventFromPool(pool){
if(!pool.length)return null;
const totalWeight=pool.reduce((s,e)=>s+e.weight,0);
let r=Math.random()*totalWeight;
for(const entry of pool){
r-=entry.weight;
if(r<=0)return entry;
}
return pool[0];
}

// Trigger evento: restituisce evento rollato o null
export function triggerRandomEvent(player,runData,triggerType="forest"){
// Probabilità base per trigger
const triggerChances={forest:0.08,hub:0.03,training:0.05,bossKill:0.25};
const chance=triggerChances[triggerType]||0.05;
if(Math.random()>chance)return null;

const pool=buildEventPool(player,runData);
if(!pool.length){
// Fallback: mini-evento flavour
return{type:"mini",event:pickRandomEvent()};
}

const rolled=rollEventFromPool(pool);
if(rolled)return{type:"major",id:rolled.id,event:rolled.event};

return{type:"mini",event:pickRandomEvent()};
}

// Applica evento maggiore
export function applyMajorEvent(eventId,player){
const ev=GAME_EVENTS[eventId];
if(!ev)return false;

player.completedEvents=player.completedEvents||[];
if(!player.completedEvents.includes(eventId)){
player.completedEvents.push(eventId);
}
GameStore.save();
return true;
}

// Applica mini-evento
export function applyMiniEvent(miniEvent,player){
return applyEventEffect(miniEvent,player);
}

// RunData helper - inizializza dati run corrente
export function initRunData(){
return{
maxStage:1,
buildType:null,
subclassId:null,
lowHpWinStreak:0,
nightBossKilled:false,
noEquipChangeStage:0,
carovanaRescued:false,
oneHitBossKill:false,
arenaCompleted:false,
blackMerchantMet:false,
dailyBeastKilled:false,
survivalWaveCompleted:false,
noDamageStageCompleted:false,
reagentsFound:0,
nobleBossKilled:false,
ascensions:0
};
}

// Aggiorna runData dopo combattimento
export function updateRunData(runData,combatResult){
if(combatResult.stageCleared){
runData.maxStage=Math.max(runData.maxStage,combatResult.stage);
}
if(combatResult.lowHpWin){
runData.lowHpWinStreak++;
}else{
runData.lowHpWinStreak=0;
}
if(combatResult.oneHitBoss)runData.oneHitBossKill=true;
if(combatResult.noDamageTaken)runData.noDamageStageCompleted=true;
if(combatResult.bossType==="noble")runData.nobleBossKilled=true;
return runData;
}
