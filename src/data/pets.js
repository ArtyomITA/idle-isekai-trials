// @file pets.js - 30 pet totali: 5 base + 18 sottoclasse + 7 avanzati
// Max 2 pet equipaggiati, bonus ATK/HP/Crit%/CritDmg

export const RARITY={COMMON:"Comune",RARE:"Raro",EPIC:"Epico",LEGENDARY:"Leggendario"};

// 5 Pet Base - sblocco livello + oro + BE
export const BASE_PETS=[
{id:"pip",name:"Pip, Slime Portafortuna",rarity:RARITY.COMMON,visual:"slime_blue",lore:"Slime azzurro con moneta incastrata",bonuses:{atk:12,hp:80},unlock:{level:15,gold:2000}},
{id:"bront",name:"Bront, Corvo Spazzino",rarity:RARITY.COMMON,visual:"crow_black",lore:"Corvo nero con occhi dorati",bonuses:{critChance:0.015,atk:10},unlock:{level:20,gold:3500}},
{id:"tala",name:"Tala, Volpina delle Radure",rarity:RARITY.RARE,visual:"fox_white",lore:"Piccola volpe bianca con coda luminosa",bonuses:{critChance:0.025,critDamage:0.06},unlock:{level:40,gold:12000}},
{id:"gronk",name:"Gronk, Cinghiale da Soma",rarity:RARITY.RARE,visual:"boar_gentle",lore:"Cinghiale massiccio gentile",bonuses:{hp:180,atk:22},unlock:{level:55,gold:18000}},
{id:"mira",name:"Mira, Lucciola di BE",rarity:RARITY.EPIC,visual:"firefly_purple",lore:"Lucciola viola con scie geometriche",bonuses:{atk:50,critChance:0.04,hp:260},unlock:{level:80,be:35}}
];

// 18 Pet Sottoclasse - 2 per ognuna delle 9 sottoclassi
export const SUBCLASS_PETS=[
// Berserker delle Rovine
{id:"karn",name:"Karn, Lupo delle Rovine",rarity:RARITY.RARE,visual:"wolf_ruin",lore:"Lupo feroce delle rovine",bonuses:{atk:32,critDamage:0.08},unlock:{subclass:"berserker",subclassUses:1,stage:"12-5"}},
{id:"zig",name:"Zig, Demone Tascabile",rarity:RARITY.EPIC,visual:"demon_pocket",lore:"Demone in miniatura",bonuses:{atk:60,critChance:0.04,hp:220},unlock:{subclass:"berserker",subclassUses:3,stage:"20-5"}},
// Guardiano di Corte
{id:"balu",name:"Balu, Tartarughino di Ferro",rarity:RARITY.RARE,visual:"turtle_iron",lore:"Tartaruga corazzata",bonuses:{hp:200,atk:20},unlock:{subclass:"guardian",subclassUses:1,be:15}},
{id:"dorso_reale",name:"Dorso Reale",rarity:RARITY.EPIC,visual:"turtle_royal",lore:"Tartaruga reale",bonuses:{hp:360,critDamage:0.12},unlock:{subclass:"guardian",subclassUses:3,event:"E11"}},
// Duelista del Confine
{id:"fischio",name:"Fischio, Rondine Tagliente",rarity:RARITY.RARE,visual:"swallow_sharp",lore:"Rondine velocissima",bonuses:{critChance:0.03,atk:28},unlock:{subclass:"duelist",subclassUses:1,stage:"14-5"}},
{id:"rasoio",name:"Rasoio, Gatto da Duello",rarity:RARITY.EPIC,visual:"cat_duel",lore:"Gatto letale",bonuses:{atk:55,critChance:0.05,critDamage:0.14},unlock:{subclass:"duelist",subclassUses:3,event:"E05"}},
// Cacciatore Astrale
{id:"nyx",name:"Nyx, Falchetto Stellare",rarity:RARITY.RARE,visual:"hawk_star",lore:"Falco delle stelle",bonuses:{critChance:0.035,atk:24},unlock:{subclass:"hunter",subclassUses:1,event:"E04"}},
{id:"cometa",name:"Cometa Addomesticata",rarity:RARITY.EPIC,visual:"comet_pet",lore:"Frammento di cometa senziente",bonuses:{critChance:0.06,critDamage:0.18,atk:45},unlock:{subclass:"hunter",subclassUses:3,stage:"22-5"}},
// Ranger delle Radure
{id:"moss",name:"Moss, Riccio Guardiano",rarity:RARITY.RARE,visual:"hedgehog_moss",lore:"Riccio verde della foresta",bonuses:{hp:170,critChance:0.02},unlock:{subclass:"ranger",subclassUses:1,event:"E01"}},
{id:"liana",name:"Liana, Serpe Verde",rarity:RARITY.EPIC,visual:"snake_green",lore:"Serpente benevolo",bonuses:{hp:300,atk:40,critChance:0.03},unlock:{subclass:"ranger",subclassUses:3,stage:"18-5"}},
// Assassino di Lunga Distanza
{id:"sibilo",name:"Sibilo, Serpente d'Ombra",rarity:RARITY.RARE,visual:"snake_shadow",lore:"Serpente delle ombre",bonuses:{critChance:0.04,critDamage:0.08},unlock:{subclass:"assassin",subclassUses:1,event:"E12"}},
{id:"vetro_nero",name:"Vetro Nero, Pipistrello",rarity:RARITY.EPIC,visual:"bat_perfect",lore:"Pipistrello perfetto",bonuses:{critChance:0.07,critDamage:0.22,atk:35},unlock:{subclass:"assassin",subclassUses:3,stage:"25-5"}},
// Saggio del Risanamento
{id:"pelia",name:"Pelia, Cerbiatta della Cura",rarity:RARITY.RARE,visual:"deer_healer",lore:"Cerbiatta curativa",bonuses:{hp:200,critDamage:0.06},unlock:{subclass:"sage",subclassUses:1,event:"E13"}},
{id:"aureo",name:"Aureo, Gufo Clinico",rarity:RARITY.EPIC,visual:"owl_clinical",lore:"Gufo saggio",bonuses:{hp:380,critChance:0.04,atk:30},unlock:{subclass:"sage",subclassUses:3,stage:"21-5"}},
// Alchimista di Guerra
{id:"boll",name:"Boll, Slime Reattivo",rarity:RARITY.RARE,visual:"slime_reactive",lore:"Slime chimico",bonuses:{atk:30,critDamage:0.10},unlock:{subclass:"alchemist",subclassUses:1,event:"E14"}},
{id:"ampolla",name:"Ampolla Vivente",rarity:RARITY.EPIC,visual:"flask_alive",lore:"Pozione senziente",bonuses:{atk:58,critChance:0.04,critDamage:0.16},unlock:{subclass:"alchemist",subclassUses:3,event:"E09"}},
// Cantore del Destino
{id:"eko",name:"Eko, Passerotto Oracolare",rarity:RARITY.RARE,visual:"sparrow_oracle",lore:"Uccellino profetico",bonuses:{critChance:0.03,hp:140},unlock:{subclass:"bard",subclassUses:1,event:"E15"}},
{id:"coro",name:"Coro Minuscolo",rarity:RARITY.EPIC,visual:"choir_tiny",lore:"Coro di spiriti",bonuses:{atk:40,critChance:0.06,hp:240},unlock:{subclass:"bard",subclassUses:3,stage:"24-5"}}
];

// 7 Pet Avanzati - sottoclasse + evento specifico
export const ADVANCED_PETS=[
{id:"rex_rovina",name:"Rex della Rovina",rarity:RARITY.LEGENDARY,visual:"rex_ruin",lore:"Bestia devastatrice",bonuses:{atk:110,critChance:0.08,critDamage:0.26},unlock:{subclass:"berserker",event:"E16",stage:"35-5"}},
{id:"tarta_arci",name:"Tarta-Arcidefensore",rarity:RARITY.LEGENDARY,visual:"turtle_arch",lore:"Difensore assoluto",bonuses:{hp:820,atk:70,critDamage:0.22},unlock:{subclass:"guardian",event:"E11"}},
{id:"gatto_sangue",name:"Gatto del Primo Sangue",rarity:RARITY.EPIC,visual:"cat_blood",lore:"Assassino felino",bonuses:{atk:85,critChance:0.07,critDamage:0.20},unlock:{subclass:"duelist",event:"E08"}},
{id:"astro_falco",name:"Astro-Falco delle Dieci Notti",rarity:RARITY.LEGENDARY,visual:"hawk_astro",lore:"Falco cosmico",bonuses:{critChance:0.12,critDamage:0.28,atk:90},unlock:{subclass:"hunter",event:"E04"}},
{id:"custode_radure",name:"Custode delle Radure Eterne",rarity:RARITY.EPIC,visual:"guardian_glade",lore:"Spirito della foresta",bonuses:{hp:520,critChance:0.06,atk:45},unlock:{subclass:"ranger",event:"E06"}},
{id:"serpente_campanile",name:"Serpente del Campanile Vuoto",rarity:RARITY.LEGENDARY,visual:"snake_bell",lore:"Ombra silenziosa",bonuses:{critChance:0.10,critDamage:0.35,atk:80},unlock:{subclass:"assassin",event:"E12"}},
{id:"ampolla_destino",name:"Ampolla del Destino",rarity:RARITY.LEGENDARY,visual:"flask_destiny",lore:"Elisir del fato",bonuses:{atk:95,hp:600,critChance:0.07,critDamage:0.24},unlock:{subclass:["alchemist","bard"],event:"E15"}}
];

export const ALL_PETS=[...BASE_PETS,...SUBCLASS_PETS,...ADVANCED_PETS];

// Calcola bonus totali da pet equipaggiati
export function calcPetBonuses(equippedPets=[],rankMap={}){
const b={atk:0,hp:0,critChance:0,critDamage:0};
equippedPets.forEach(p=>{
if(p?.bonuses){
const rank=Math.max(1,rankMap?.[p.id]||1);
const mult=1+(rank-1)*0.18;
Object.entries(p.bonuses).forEach(([k,v])=>{b[k]=(b[k]||0)+v;});
Object.entries(p.bonuses).forEach(([k,v])=>{b[k]=(b[k]||0)+(v*(mult-1));});
}
});
return b;
}

// Verifica se pet è sbloccato
export function isPetUnlocked(pet,player){
const u=pet.unlock;if(!u)return true;
if(u.level&&player.level<u.level)return false;
if(u.gold&&player.gold<u.gold)return false;
if(u.be&&(player.be||0)<u.be)return false;
if(u.subclass){
const subs=Array.isArray(u.subclass)?u.subclass:[u.subclass];
const has=subs.some(s=>player.subclassHistory?.[s]>=(u.subclassUses||1));
if(!has)return false;
}
if(u.event&&!player.completedEvents?.includes(u.event))return false;
if(u.stage){
const[s]=u.stage.split("-").map(Number);
const ps=player.maxStage||player.currentStage||1;
if(ps<s)return false;
}
return true;
}
