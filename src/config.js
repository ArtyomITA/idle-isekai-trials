// @file config.js - Costanti globali: dimensioni, razze, classi, stats base
export const GAME_WIDTH=1280;
export const GAME_HEIGHT=720;
export const STORAGE_KEY="idleIsekaiSaveV3";
export const RACES={
human:{id:"human",name:"Umano",desc:"+5% XP guadagnata",xpMult:1.05,hpMult:1,atkMult:1,critDelta:0},
orc:{id:"orc",name:"Orco",desc:"+10% HP, -1% crit",xpMult:1,hpMult:1.1,atkMult:1,critDelta:-0.01},
elf:{id:"elf",name:"Elfo",desc:"+5% Crit Chance",xpMult:1,hpMult:1,atkMult:1,critDelta:0.05},
demon:{id:"demon",name:"Demone",desc:"+8% Attacco",xpMult:1,hpMult:1,atkMult:1.08,critDelta:0}
};
export const CLASSES={
warrior:{id:"warrior",name:"Guerriero",desc:"+10% HP/ATK, 2% lifesteal",hpPct:0.1,atkPct:0.1,lifesteal:0.02,critDelta:0,openShot:false,splash:0},
archer:{id:"archer",name:"Arciere",desc:"+8% ATK, +6% crit, colpo iniziale",hpPct:0,atkPct:0.08,lifesteal:0,critDelta:0.06,openShot:true,splash:0},
support:{id:"support",name:"Supporto",desc:"+15% HP, 3% lifesteal",hpPct:0.15,atkPct:0,lifesteal:0.03,critDelta:0,openShot:false,splash:0}
};
export const BASE_STATS={maxHp:120,atk:12,critChance:0.05,critDamage:0.5};
export const ASCENSION_UPGRADES=[
{key:"atkPct",label:"+5% ATK",delta:0.05},
{key:"hpPct",label:"+5% HP",delta:0.05},
{key:"xpPct",label:"+5% XP",delta:0.05},
{key:"goldPct",label:"+5% Gold",delta:0.05}
];
