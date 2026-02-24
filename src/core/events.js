// @file events.js - Eventi giornalieri, rare drops, ricompense casuali
import{DAILY_EVENTS,ALL_GEAR}from"../data/items.js";
import{addItem}from"./inventory.js";
import{handleLevelUp,recalcStats}from"./player.js";
export function resetDailyIfNeeded(player){
const today=new Date().toDateString();
if(player.daily.lastReset!==today){
player.daily.completed={};
player.daily.lastReset=today;
}
}
export function applyDailyReward(player,ev){
player.daily.completed[ev.id]=true;
if(ev.reward.gold)player.gold+=ev.reward.gold;
if(ev.reward.xp)player.xp+=ev.reward.xp;
if(ev.reward.statPoint){
if(!player.statPoints||typeof player.statPoints!=="object")player.statPoints={hp:0,atk:0,crit:0,critDmg:0,unspent:0};
player.statPoints.unspent=(player.statPoints.unspent||0)+ev.reward.statPoint;
}
if(ev.reward.item){
const tpl=ALL_GEAR.find(i=>i.id===ev.reward.item);
if(tpl)addItem(player,tpl);
}
handleLevelUp(player);
recalcStats(player,true);
}
export function rollRareEvent(){
return Math.random()<0.08;
}
export function generateRareReward(stage,player){
if(Math.random()<0.5){
const gold=80+stage*10;
player.gold+=gold;
return{type:"gold",amount:gold};
}else{
const items=ALL_GEAR.filter(i=>i.tier<=5);
const drop=items[Math.floor(Math.random()*items.length)];
addItem(player,drop);
return{type:"item",name:drop.name};
}
}
