// @file gameEvents.js - Eventi E01-E16 con rarità, requisiti e logica di sblocco

export const RARITY={COMMON:"common",UNCOMMON:"uncommon",RARE:"rare",EPIC:"epic",LEGENDARY:"legendary"};

export const GAME_EVENTS={
E01:{
id:"E01",name:"Sentieri del Bosco",rarity:RARITY.COMMON,
desc:"Esplora i primi sentieri della foresta.",
requirement:{type:"stage",stage:3},
checkUnlock:(p,run)=>run.maxStage>=3
},
E02:{
id:"E02",name:"Giuramento del Villaggio",rarity:RARITY.COMMON,
desc:"Salva NPC del villaggio.",
requirement:{type:"stage",stage:5,wave:5},
checkUnlock:(p,run)=>run.maxStage>=5
},
E03:{
id:"E03",name:"Furia del Campo",rarity:RARITY.UNCOMMON,
desc:"Vinci 3 stage consecutivi con HP <30%.",
requirement:{type:"lowHpWins",count:3},
checkUnlock:(p,run)=>run.lowHpWinStreak>=3
},
E04:{
id:"E04",name:"Rito della Luna",rarity:RARITY.UNCOMMON,
desc:"Completa un boss notturno (valido da Stage 5-5).",
requirement:{type:"nightBoss",stage:5},
checkUnlock:(p,run)=>run.nightBossKilled&&run.maxStage>=5
},
E05:{
id:"E05",name:"Spada nella Nebbia",rarity:RARITY.UNCOMMON,
desc:"Completa Stage 8-5 senza cambiare equip.",
requirement:{type:"noEquipChange",stage:8},
checkUnlock:(p,run)=>run.noEquipChangeStage>=8
},
E06:{
id:"E06",name:"Salvataggio del Carovana",rarity:RARITY.RARE,
desc:"Drop casuale in foresta; garantito dopo Stage 10-5.",
requirement:{type:"randomOrStage",stage:10,chance:0.05},
checkUnlock:(p,run)=>run.maxStage>=10||run.carovanaRescued
},
E07:{
id:"E07",name:"Colpo Unico",rarity:RARITY.RARE,
desc:"Uccidi un boss con un singolo critico finale.",
requirement:{type:"oneHitBoss"},
checkUnlock:(p,run)=>run.oneHitBossKill
},
E08:{
id:"E08",name:"Arena dei Tre Colpi",rarity:RARITY.RARE,
desc:"Mini-quest di duello disponibile da Stage 12-5.",
requirement:{type:"arena",stage:12},
checkUnlock:(p,run)=>run.arenaCompleted&&run.maxStage>=12
},
E09:{
id:"E09",name:"Patto del Mercante Nero",rarity:RARITY.RARE,
desc:"Incontra mercante raro; serve ≥5 Ascensioni.",
requirement:{type:"merchant",ascensions:5},
checkUnlock:(p,run)=>run.ascensions>=5&&run.blackMerchantMet
},
E10:{
id:"E10",name:"Bestia del Calare",rarity:RARITY.RARE,
desc:"Boss-evento disponibile in finestra giornaliera.",
requirement:{type:"dailyBoss"},
checkUnlock:(p,run)=>run.dailyBeastKilled
},
E11:{
id:"E11",name:"Veglia del Bastione",rarity:RARITY.EPIC,
desc:"Resisti 90 secondi contro ondata élite; Stage ≥20.",
requirement:{type:"survivalWave",seconds:90,stage:20},
checkUnlock:(p,run)=>run.maxStage>=20&&run.survivalWaveCompleted
},
E12:{
id:"E12",name:"Silenzio del Campanile",rarity:RARITY.EPIC,
desc:"Completa uno stage senza subire danni.",
requirement:{type:"noDamageTaken"},
checkUnlock:(p,run)=>run.noDamageStageCompleted
},
E13:{
id:"E13",name:"Benedizione delle Erbe",rarity:RARITY.EPIC,
desc:"Evento supporto; HP totale ≥ soglia.",
requirement:{type:"hpThreshold",hp:500},
checkUnlock:(p,run)=>p.maxHp>=500
},
E14:{
id:"E14",name:"Laboratorio Infranto",rarity:RARITY.EPIC,
desc:"Trova 3 reagenti rari in una run.",
requirement:{type:"reagents",count:3},
checkUnlock:(p,run)=>run.reagentsFound>=3
},
E15:{
id:"E15",name:"Oracolo di Cenere",rarity:RARITY.LEGENDARY,
desc:"Completa un boss di razza 'corrotta nobile' a Stage ≥28-5.",
requirement:{type:"nobleBoss",stage:28},
checkUnlock:(p,run)=>run.maxStage>=28&&run.nobleBossKilled
},
E16:{
id:"E16",name:"Rinascita Opposta",rarity:RARITY.LEGENDARY,
desc:"Appare solo se sei estremo (Full ATK o Full HP) e hai superato Stage ≥30-5.",
requirement:{type:"extremeBuild",stage:30},
checkUnlock:(p,run)=>{
if(run.maxStage<30)return false;
const bt=run.buildType;
return bt==="fullAtk"||bt==="fullHp";
}
}
};

export function checkEventUnlock(eventId,player,runData){
const ev=GAME_EVENTS[eventId];
if(!ev)return false;
return ev.checkUnlock(player,runData);
}

export function getUnlockedEvents(player,runData,completedEvents){
const newlyUnlocked=[];
for(const[id,ev]of Object.entries(GAME_EVENTS)){
if(completedEvents.includes(id))continue;
if(ev.checkUnlock(player,runData))newlyUnlocked.push(id);
}
return newlyUnlocked;
}

export function getRarityColor(rarity){
switch(rarity){
case RARITY.COMMON:return"#9ca3af";
case RARITY.UNCOMMON:return"#22c55e";
case RARITY.RARE:return"#3b82f6";
case RARITY.EPIC:return"#a855f7";
case RARITY.LEGENDARY:return"#f59e0b";
default:return"#ffffff";
}
}
