// @file formulas.js - Formule di gioco: curva XP, scaling stage e reward
import{calcLevelCurve,calcStageRewardBase}from"./progression.js";

export function xpToNext(lvl){return calcLevelCurve(lvl)}

export function stageBE(stage){
const s=Math.max(1,Math.floor(stage||1));
return Math.round(90+s*38+Math.pow(s,1.18)*4);
}

export function stageEnemyHP(stage,idx){
const s=Math.max(1,Math.floor(stage||1));
const wave=Math.max(0,idx||0);
const base=calcStageRewardBase(s).hpScale;
const waveMult=1+wave*0.16;
return Math.max(30,Math.round(base*waveMult));
}

export function stageEnemyATK(stage,idx){
const s=Math.max(1,Math.floor(stage||1));
const wave=Math.max(0,idx||0);
const base=calcStageRewardBase(s).atkScale;
const waveMult=1+wave*0.13;
return Math.max(4,Math.round(base*waveMult));
}

export function stageEnemyXP(stage){
const s=Math.max(1,Math.floor(stage||1));
return calcStageRewardBase(s).xp;
}

export function stageEnemyGold(stage){
const s=Math.max(1,Math.floor(stage||1));
return calcStageRewardBase(s).gold;
}

export function bossMult(stage=1){
const s=Math.max(1,Math.floor(stage||1));
if(s>=200)return{hp:40,atk:11,xp:12,gold:14};
if(s>=150)return{hp:30,atk:8.5,xp:9,gold:11};
if(s>=100)return{hp:22,atk:6.5,xp:7,gold:8.5};
if(s>=75)return{hp:16,atk:4.8,xp:5.8,gold:7};
if(s>=50)return{hp:11,atk:3.8,xp:4.5,gold:5.5};
if(s>=25)return{hp:7.5,atk:2.7,xp:3.4,gold:4.1};
return{hp:4.5,atk:1.9,xp:2.6,gold:3.2};
}
