// @file classes.js - Sistema classi: base, sottoclassi, sottosottoclassi con gating eventi/build

export const BASE_CLASSES={
warrior:{id:"warrior",name:"Guerriero",desc:"+10% HP/ATK, 2% lifesteal",hpPct:0.1,atkPct:0.1,lifesteal:0.02,critDelta:0,openShot:false,splash:0},
archer:{id:"archer",name:"Arciere",desc:"+8% ATK, +6% crit, colpo iniziale",hpPct:0,atkPct:0.08,lifesteal:0,critDelta:0.06,openShot:true,splash:0},
support:{id:"support",name:"Supporto",desc:"+15% HP, 3% lifesteal",hpPct:0.15,atkPct:0,lifesteal:0.03,critDelta:0,openShot:false,splash:0}
};

export const SUBCLASSES={
// WARRIOR SUBCLASSES
berserker:{
id:"berserker",name:"Berserker delle Rovine",parent:"warrior",
desc:"ATK puro, rischioso. Più danni quando HP basso.",
bonuses:{atkPct:0.15,hpPct:-0.05,critDamage:0.10},
reqEvents:["E03","E08"],reqLvl:10
},
guardian:{
id:"guardian",name:"Guardiano di Corte",parent:"warrior",
desc:"HP + stabilità, sinergia BE.",
bonuses:{hpPct:0.20,atkPct:0.05,lifesteal:0.02},
reqEvents:["E02","E11"],reqLvl:10
},
duelist:{
id:"duelist",name:"Duelista del Confine",parent:"warrior",
desc:"Crit bilanciato + ATK.",
bonuses:{atkPct:0.10,critChance:0.05,critDamage:0.08},
reqEvents:["E05","E09"],reqLvl:10
},
// ARCHER SUBCLASSES
hunter:{
id:"hunter",name:"Cacciatore Astrale",parent:"archer",
desc:"Crit% alto, precisione mortale.",
bonuses:{critChance:0.10,atkPct:0.05,critDamage:0.05},
reqEvents:["E04","E10"],reqLvl:10
},
ranger:{
id:"ranger",name:"Ranger delle Radure",parent:"archer",
desc:"HP decente + Crit costante.",
bonuses:{hpPct:0.10,critChance:0.06,atkPct:0.05},
reqEvents:["E01","E06"],reqLvl:10
},
assassin:{
id:"assassin",name:"Assassino di Lunga Distanza",parent:"archer",
desc:"Crit Dmg + burst devastante.",
bonuses:{critDamage:0.20,critChance:0.04,atkPct:0.08},
reqEvents:["E07","E12"],reqLvl:10
},
// SUPPORT SUBCLASSES
sage:{
id:"sage",name:"Saggio del Risanamento",parent:"support",
desc:"HP alto + buff soft.",
bonuses:{hpPct:0.25,lifesteal:0.04},
reqEvents:["E02","E13"],reqLvl:10
},
alchemist:{
id:"alchemist",name:"Alchimista di Guerra",parent:"support",
desc:"ATK medio + Crit Dmg formula.",
bonuses:{atkPct:0.12,critDamage:0.15},
reqEvents:["E09","E14"],reqLvl:10
},
bard:{
id:"bard",name:"Cantore del Destino",parent:"support",
desc:"Crit% + meta-sinergie ascensione.",
bonuses:{critChance:0.08,hpPct:0.10,atkPct:0.05},
reqEvents:["E04","E15"],reqLvl:10
}
};

// Build types for gating: fullAtk, fullHp, critRoute
// fullAtk = ≥70% punti in ATK, fullHp = ≥70% in HP, critRoute = ≥40% in Crit
export const ADVANCED_CLASSES={
// BERSERKER → 2 advanced
rabbia:{
id:"rabbia",name:"Rabbia Incarnata",parent:"berserker",
desc:"Danno cresce quando HP scende.",
bonuses:{atkPct:0.25,hpPct:-0.10,critDamage:0.15},
lowHpDmgBonus:0.30,
reqPrevSubclass:"berserker",reqBuildType:"fullAtk",reqEvent:"E16",reqStage:30
},
macellaio:{
id:"macellaio",name:"Macellaio del Tempo",parent:"berserker",
desc:"Crit Dmg amplificato.",
bonuses:{critDamage:0.35,atkPct:0.10},
reqPrevSubclass:null,reqBuildType:"critRoute",reqEvent:"E07",reqStage:25
},
// GUARDIAN → 2 advanced
tartaruga:{
id:"tartaruga",name:"Maestro Tartaruga",parent:"guardian",
desc:"Converti % HP in ATK e viceversa.",
bonuses:{hpPct:0.15,atkPct:0.15},
hpToAtkConvert:0.05,atkToHpConvert:0.05,
reqPrevSubclass:"berserker",reqBuildType:"fullAtk",reqEvent:"E16",reqStage:35
},
sentinella:{
id:"sentinella",name:"Sentinella del BE",parent:"guardian",
desc:"Bonus extra quando BE > requisito stage.",
bonuses:{hpPct:0.25,atkPct:0.08},
beBonus:0.15,
reqPrevSubclass:null,reqBuildType:"fullHp",reqEvent:"E11",reqStage:30
},
// DUELIST → 2 advanced
lama:{
id:"lama",name:"Lama Senza Ombra",parent:"duelist",
desc:"Colpi critici devastanti.",
bonuses:{critChance:0.08,critDamage:0.20,atkPct:0.08},
reqPrevSubclass:null,reqBuildType:"critRoute",reqEvent:"E05",reqStage:28
},
signore:{
id:"signore",name:"Signore del Primo Sangue",parent:"duelist",
desc:"Primo colpo sempre potenziato.",
bonuses:{atkPct:0.18,critDamage:0.12},
firstStrikeBonus:0.50,
reqPrevSubclass:null,reqBuildType:"fullAtk",reqEvent:"E08",reqStage:32
},
// HUNTER → 2 advanced
occhio:{
id:"occhio",name:"Occhio delle Dieci Notti",parent:"hunter",
desc:"Crit% estremo di notte.",
bonuses:{critChance:0.15,critDamage:0.10},
reqPrevSubclass:"hunter",reqBuildType:"critRoute",reqEvent:"E04",reqStage:30
},
predatore:{
id:"predatore",name:"Predatore di Comete",parent:"hunter",
desc:"ATK burst su nemici deboli.",
bonuses:{atkPct:0.15,critChance:0.08},
executeDmgBonus:0.25,
reqPrevSubclass:null,reqBuildType:"fullAtk",reqEvent:"E10",reqStage:27
},
// RANGER → 2 advanced
custode:{
id:"custode",name:"Custode dei Sentieri",parent:"ranger",
desc:"Sopravvivenza prolungata.",
bonuses:{hpPct:0.20,critChance:0.05,lifesteal:0.02},
reqPrevSubclass:null,reqBuildType:"fullHp",reqEvent:"E01",reqStage:24
},
corriere:{
id:"corriere",name:"Corriere del Vento Nero",parent:"ranger",
desc:"Velocità e precisione.",
bonuses:{critChance:0.10,atkPct:0.10},
reqPrevSubclass:null,reqBuildType:"critRoute",reqEvent:"E06",reqStage:26
},
// ASSASSIN → 2 advanced
shadow:{
id:"shadow",name:"Shadow Sniper",parent:"assassin",
desc:"Colpi silenziosi mortali.",
bonuses:{critDamage:0.30,critChance:0.10},
reqPrevSubclass:"assassin",reqBuildType:"critRoute",reqEvent:"E12",reqStage:33
},
giudice:{
id:"giudice",name:"Giudice del Primo Respiro",parent:"assassin",
desc:"Burst iniziale devastante.",
bonuses:{atkPct:0.20,critDamage:0.15},
openingStrikeBonus:0.40,
reqPrevSubclass:null,reqBuildType:"fullAtk",reqEvent:"E07",reqStage:29
},
// SAGE → 2 advanced
apostolo:{
id:"apostolo",name:"Apostolo della Vita Lunga",parent:"sage",
desc:"HP massivo, regen passiva.",
bonuses:{hpPct:0.35,lifesteal:0.05},
reqPrevSubclass:null,reqBuildType:"fullHp",reqEvent:"E13",reqStage:25
},
medico:{
id:"medico",name:"Medico del Campo Proibito",parent:"sage",
desc:"Cura basata su crit.",
bonuses:{hpPct:0.15,critChance:0.06,lifesteal:0.04},
critHealBonus:0.20,
reqPrevSubclass:null,reqBuildType:"critRoute",reqEvent:"E14",reqStage:28
},
// ALCHEMIST → 2 advanced
sintetista:{
id:"sintetista",name:"Sintetista della Catastrofe",parent:"alchemist",
desc:"Danni alchemici devastanti.",
bonuses:{atkPct:0.22,critDamage:0.20},
reqPrevSubclass:"alchemist",reqBuildType:"fullAtk",reqEvent:"E09",reqStage:32
},
trasmutatore:{
id:"trasmutatore",name:"Trasmutatore di Cenere",parent:"alchemist",
desc:"Trasforma danni in crit.",
bonuses:{critDamage:0.25,critChance:0.08},
reqPrevSubclass:null,reqBuildType:"critRoute",reqEvent:"E15",reqStage:30
},
// BARD → 2 advanced
archivista:{
id:"archivista",name:"Archivista delle Rinascite",parent:"bard",
desc:"Meta-bonus ascensione.",
bonuses:{critChance:0.10,hpPct:0.12,atkPct:0.08},
ascensionBonus:0.02,
reqPrevSubclass:null,reqBuildType:"critRoute",reqEvent:"E15",reqStage:34
},
bardoRe:{
id:"bardoRe",name:"Bardo del Re Demone",parent:"bard",
desc:"Paradosso: estremo in tutto.",
bonuses:{atkPct:0.15,hpPct:0.15,critDamage:0.10},
reqPrevSubclass:null,reqBuildType:"fullAtkOrHp",reqEvent:"E16",reqStage:36
}
};

export function getBuildType(player){
const stats=player?.statPoints&&typeof player.statPoints==="object"
?player.statPoints
:{hp:0,atk:0,crit:0,critDmg:0};
const total=(stats.hp||0)+(stats.atk||0)+(stats.crit||0)+(stats.critDmg||0);
if(total===0)return null;
const atkPct=(stats.atk||0)/total;
const hpPct=(stats.hp||0)/total;
const critPct=((stats.crit||0)+(stats.critDmg||0))/total;
if(atkPct>=0.7)return"fullAtk";
if(hpPct>=0.7)return"fullHp";
if(critPct>=0.4)return"critRoute";
return null;
}

export function canUnlockSubclass(sub,player,completedEvents){
if(player.level<sub.reqLvl)return false;
for(const e of sub.reqEvents){if(!completedEvents.includes(e))return false;}
return true;
}

export function canUnlockAdvanced(adv,prevRun,completedEvents){
if(prevRun.maxStage<adv.reqStage)return false;
if(!completedEvents.includes(adv.reqEvent))return false;
const bt=adv.reqBuildType;
if(bt==="fullAtkOrHp"){
if(prevRun.buildType!=="fullAtk"&&prevRun.buildType!=="fullHp")return false;
}else if(prevRun.buildType!==bt)return false;
if(adv.reqPrevSubclass&&prevRun.subclassId!==adv.reqPrevSubclass)return false;
return true;
}
