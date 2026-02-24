// @file guilds.js - Sistema Gilde offline con missioni a scelta limitata
import GameStore from"../core/store.js";

export const GUILD_IDS={HUNTERS:"hunters",GUARDIANS:"guardians",SHADOWS:"shadows",SAGES:"sages"};

export const GUILDS={
[GUILD_IDS.HUNTERS]:{
id:GUILD_IDS.HUNTERS,
name:"Gilda dei Cacciatori",
desc:"Specialisti in caccia e precisione. Bonus Crit.",
icon:"🏹",
bonuses:{critChance:0.02},
color:0x22c55e
},
[GUILD_IDS.GUARDIANS]:{
id:GUILD_IDS.GUARDIANS,
name:"Gilda dei Guardiani",
desc:"Protettori del regno. Bonus HP.",
icon:"🛡️",
bonuses:{hpPct:0.05},
color:0x3b82f6
},
[GUILD_IDS.SHADOWS]:{
id:GUILD_IDS.SHADOWS,
name:"Gilda delle Ombre",
desc:"Assassini e spie. Bonus ATK.",
icon:"🗡️",
bonuses:{atkPct:0.05},
color:0xa855f7
},
[GUILD_IDS.SAGES]:{
id:GUILD_IDS.SAGES,
name:"Gilda dei Saggi",
desc:"Studiosi e alchimisti. Bonus Crit Dmg.",
icon:"📖",
bonuses:{critDamage:0.08},
color:0xf59e0b
}
};

// Missioni gilda - eventi a scelta guidata
export const GUILD_MISSIONS={
// Cacciatori
hunt_beast:{
id:"hunt_beast",guildId:GUILD_IDS.HUNTERS,
name:"Caccia alla Bestia Rara",
desc:"Trova e abbatti una bestia leggendaria nella foresta.",
type:"daily",
reqStage:8,
rewards:{gold:500,xp:200},
eventUnlock:"E06",// Salvataggio Carovana
cooldown:86400000 // 24h
},
hunt_night:{
id:"hunt_night",guildId:GUILD_IDS.HUNTERS,
name:"Caccia Notturna",
desc:"Completa una battuta di caccia al chiaro di luna.",
type:"weekly",
reqStage:12,
rewards:{gold:1500,xp:600},
eventUnlock:"E04",// Rito della Luna
cooldown:604800000 // 7 giorni
},
// Guardiani
guard_village:{
id:"guard_village",guildId:GUILD_IDS.GUARDIANS,
name:"Difesa del Villaggio",
desc:"Respingi un'ondata di nemici dalle mura.",
type:"daily",
reqStage:5,
rewards:{gold:400,xp:180},
eventUnlock:"E02",// Giuramento Villaggio
cooldown:86400000
},
guard_bastion:{
id:"guard_bastion",guildId:GUILD_IDS.GUARDIANS,
name:"Veglia al Bastione",
desc:"Sopravvivi a un'ondata élite per 90 secondi.",
type:"weekly",
reqStage:20,
rewards:{gold:2000,xp:800},
eventUnlock:"E11",// Veglia del Bastione
cooldown:604800000
},
// Ombre
shadow_strike:{
id:"shadow_strike",guildId:GUILD_IDS.SHADOWS,
name:"Colpo Silenzioso",
desc:"Elimina un bersaglio senza subire danni.",
type:"daily",
reqStage:10,
rewards:{gold:600,xp:250},
eventUnlock:"E12",// Silenzio del Campanile
cooldown:86400000
},
shadow_arena:{
id:"shadow_arena",guildId:GUILD_IDS.SHADOWS,
name:"Arena delle Ombre",
desc:"Vinci il torneo clandestino.",
type:"weekly",
reqStage:15,
rewards:{gold:1800,xp:700},
eventUnlock:"E08",// Arena dei Tre Colpi
cooldown:604800000
},
// Saggi
sage_herbs:{
id:"sage_herbs",guildId:GUILD_IDS.SAGES,
name:"Raccolta Erbe Rare",
desc:"Trova 3 reagenti alchemici nella foresta.",
type:"daily",
reqStage:6,
rewards:{gold:350,xp:150},
eventUnlock:"E13",// Benedizione delle Erbe
cooldown:86400000
},
sage_lab:{
id:"sage_lab",guildId:GUILD_IDS.SAGES,
name:"Esperimento nel Laboratorio",
desc:"Completa un rituale alchemico complesso.",
type:"weekly",
reqStage:18,
rewards:{gold:1600,xp:650},
eventUnlock:"E14",// Laboratorio Infranto
cooldown:604800000
}
};

// Stato gilda player
export function initGuildData(){
return{
affiliatedGuild:null,
reputation:{},// guildId -> rep points
completedMissions:[],
activeMission:null,
missionCooldowns:{}// missionId -> timestamp fine cooldown
};
}

// Affilia player a gilda
export function joinGuild(guildId){
const p=GameStore.player;
p.guildData=p.guildData||initGuildData();
p.guildData.affiliatedGuild=guildId;
p.guildData.reputation[guildId]=p.guildData.reputation[guildId]||0;
GameStore.save();
return GUILDS[guildId];
}

// Ottieni missioni disponibili per gilda affiliata
export function getAvailableMissions(player){
const gd=player.guildData;
if(!gd?.affiliatedGuild)return[];
const guildId=gd.affiliatedGuild;
const now=Date.now();
const available=[];

for(const[id,mission]of Object.entries(GUILD_MISSIONS)){
if(mission.guildId!==guildId)continue;
// Check stage req
if(player.currentStage<mission.reqStage)continue;
// Check cooldown
const cd=gd.missionCooldowns[id]||0;
if(now<cd)continue;
available.push(mission);
}
return available;
}

// Accetta missione
export function acceptMission(missionId){
const p=GameStore.player;
const mission=GUILD_MISSIONS[missionId];
if(!mission)return false;
p.guildData=p.guildData||initGuildData();
p.guildData.activeMission=missionId;
GameStore.save();
return true;
}

// Completa missione
export function completeMission(missionId){
const p=GameStore.player;
const mission=GUILD_MISSIONS[missionId];
if(!mission)return null;

const gd=p.guildData||initGuildData();

// Applica rewards
p.gold+=(mission.rewards.gold||0);
p.xp+=(mission.rewards.xp||0);

// Sblocca evento associato
if(mission.eventUnlock){
p.completedEvents=p.completedEvents||[];
if(!p.completedEvents.includes(mission.eventUnlock)){
p.completedEvents.push(mission.eventUnlock);
}
}

// Aggiungi reputazione
gd.reputation[mission.guildId]=(gd.reputation[mission.guildId]||0)+10;

// Set cooldown
gd.missionCooldowns[missionId]=Date.now()+mission.cooldown;
gd.completedMissions.push({id:missionId,at:Date.now()});
gd.activeMission=null;

p.guildData=gd;
GameStore.save();

return{mission,rewards:mission.rewards,eventUnlock:mission.eventUnlock};
}

// Ottieni bonus gilda attiva
export function getGuildBonuses(player){
const gd=player.guildData;
if(!gd?.affiliatedGuild)return{};
const guild=GUILDS[gd.affiliatedGuild];
return guild?.bonuses||{};
}
