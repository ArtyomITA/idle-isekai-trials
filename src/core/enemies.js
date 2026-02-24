// @file enemies.js - Nemici corrotti del nostro mondo, boss pattern 5/10/25, scaling famiglie
import{stageEnemyHP,stageEnemyATK,stageEnemyXP,stageEnemyGold}from"./formulas.js";

const ENEMY_FAMILIES={
common:[
{name:"Impiegato Corrotto",race:"human"},
{name:"Pendolare Corrotto",race:"human"},
{name:"Turista Corrotto",race:"human"},
{name:"Cane Randagio Corrotto",race:"beast"},
{name:"Drone Arrugginito Corrotto",race:"construct"}
],
elite_light:[
{name:"Vigile Urbano Corrotto",race:"human"},
{name:"Chef di Strada Corrotto",race:"human"},
{name:"Operaio Orco Corrotto",race:"orc"},
{name:"Studentessa Elfica Corrotta",race:"elf"},
{name:"Influencer Maledetto",race:"human"}
],
elite_strong:[
{name:"Mercante di Contrabbando",race:"human"},
{name:"Capitano della Sicurezza",race:"human"},
{name:"Artigiano Elfico Corrotto",race:"elf"},
{name:"Guerriero Orco d'Acciaio",race:"orc"},
{name:"Evangelista del Caos",race:"demon"}
],
noble:[
{name:"Nobile Umano Corrotto",race:"human"},
{name:"Nobile Elfo Corrotto",race:"elf"},
{name:"Barone Orco Corrotto",race:"orc"},
{name:"Arconte Demone Corrotto",race:"demon"}
],
apocalyptic:[
{name:"Consigliere del Re Corrotto",race:"human"},
{name:"Eroe di un Altro Isekai",race:"human"},
{name:"Architetto del Reset",race:"demon"},
{name:"Collezionista di Build Fallite",race:"entity"}
]
};

const BOSSES={
5:{name:"Capobranco Lupo Corrotto",race:"beast",type:"minor"},
10:{name:"Cavaliere Romano Corrotto",race:"human",type:"major"},
15:{name:"Bibliotecario Elfico Corrotto",race:"elf",type:"minor"},
20:{name:"Ingegnere Orco Corrotto",race:"orc",type:"major"},
25:{name:"Marchese del Sottobosco Corrotto",race:"elf_noble",type:"arciboss"},
30:{name:"Prete del Ritorno Corrotto",race:"human",type:"major"},
40:{name:"Generale delle Catene",race:"demon",type:"major"},
50:{name:"Duca dei Dieci Cicli",race:"demon_noble",type:"arciboss"},
60:{name:"Comandante degli Scudi Inversi",race:"orc",type:"major"},
75:{name:"Regina delle Rovine Gentili",race:"elf_noble",type:"arciboss"},
90:{name:"Araldo del Re dei Demoni",race:"demon",type:"major"},
100:{name:"Kairon, Collezionista di Settimane",race:"demon_king",type:"final"},
150:{name:"Sovrano delle Lame Immobili",race:"demon_king",type:"final"},
200:{name:"Archivista del Reset Eterno",race:"entity",type:"final"}
};

function getFamily(stage){
if(stage<=10)return"common";
if(stage<=25)return"elite_light";
if(stage<=50)return"elite_strong";
if(stage<=75)return"noble";
return"apocalyptic";
}

function getFamilyMult(stage){
let mult={hp:1,atk:1,drop:1};
if(stage>10){mult.hp*=1.6;mult.atk*=1.4;mult.drop*=1.5;}
if(stage>25){mult.hp*=1.6;mult.atk*=1.4;mult.drop*=1.5;}
if(stage>50){mult.hp*=1.6;mult.atk*=1.4;mult.drop*=1.5;}
if(stage>75){mult.hp*=1.6;mult.atk*=1.4;mult.drop*=1.5;}
return mult;
}

function getBossMult(type){
switch(type){
case"minor":return{hp:8,atk:3,xp:2.5,gold:3};
case"major":return{hp:14,atk:5,xp:4,gold:5};
case"arciboss":return{hp:25,atk:8,xp:8,gold:10};
case"final":return{hp:50,atk:12,xp:20,gold:25};
default:return{hp:8,atk:3,xp:2.5,gold:3};
}
}

function pickEnemy(stage,idx){
const fam=getFamily(stage);
const pool=ENEMY_FAMILIES[fam];
return pool[(stage+idx)%pool.length];
}

function getBossForStage(stage){
if(BOSSES[stage])return BOSSES[stage];
const keys=Object.keys(BOSSES).map(Number).sort((a,b)=>a-b);
let nearest=keys[0];
for(const k of keys){if(k<=stage)nearest=k;}
const template=BOSSES[nearest];
return{...template,name:`${template.name} Lv${stage}`};
}

export function createEnemies(stage){
const enemies=[];
const fMult=getFamilyMult(stage);
for(let i=0;i<4;i++){
const template=pickEnemy(stage,i);
const hp=Math.round(stageEnemyHP(stage,i)*fMult.hp);
enemies.push({
name:template.name,
race:template.race,
maxHp:hp,hp:hp,
atk:Math.round(stageEnemyATK(stage,i)*fMult.atk),
xp:Math.round(stageEnemyXP(stage)*fMult.drop),
gold:Math.round(stageEnemyGold(stage)*fMult.drop),
isBoss:false,isNoble:false
});
}
const bossTemplate=getBossForStage(stage);
const bMult=getBossMult(bossTemplate.type);
const bossBaseHp=stageEnemyHP(stage,4);
const bossHp=Math.round(bossBaseHp*bMult.hp*fMult.hp);
enemies.push({
name:bossTemplate.name,
race:bossTemplate.race,
maxHp:bossHp,hp:bossHp,
atk:Math.round(stageEnemyATK(stage,4)*bMult.atk*fMult.atk),
xp:Math.round(stageEnemyXP(stage)*bMult.xp*fMult.drop),
gold:Math.round(stageEnemyGold(stage)*bMult.gold*fMult.drop),
isBoss:true,
bossType:bossTemplate.type,
isNoble:bossTemplate.race.includes("noble")||bossTemplate.race==="demon_king"
});
return enemies;
}

export function isMajorBossStage(stage){
return stage%10===0;
}

export function isArcibossStage(stage){
return stage===25||stage===50||stage===75;
}

export function isFinalBoss(stage){
return stage===100||stage===200;
}
