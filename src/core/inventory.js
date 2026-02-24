// @file inventory.js - Sistema inventario: addItem, equip, unequip, consumabili
import{uid}from"./utils.js";
import{recalcStats}from"./player.js";
export function addItem(player,item){
player.inventory.push({...item,uid:uid()});
}
export function equipItem(player,item){
let slot=item.slot;
if(slot==="accessory"){
if(player.equipment.accessory1?.id===item.id)slot="accessory1";
else if(player.equipment.accessory2?.id===item.id)slot="accessory2";
else if(!player.equipment.accessory1)slot="accessory1";
else if(!player.equipment.accessory2)slot="accessory2";
else slot="accessory1";
}
if(!slot)return;
const current=player.equipment[slot];
player.equipment[slot]=item;
player.inventory=player.inventory.filter(i=>i.uid!==item.uid);
if(current)player.inventory.push(current);
recalcStats(player,true);
}
export function unequipItem(player,slot){
const item=player.equipment[slot];if(!item)return;
player.equipment[slot]=null;
player.inventory.push(item);
recalcStats(player,true);
}
export function useConsumable(player,item){
if(item.type!=="consumable")return false;
if(item.heal)player.stats.hp=Math.min(player.stats.maxHp,player.stats.hp+(item.heal||0));
if(item.gold)player.gold=(player.gold||0)+item.gold;
if(item.xp)player.xp=(player.xp||0)+item.xp;
if(item.soulSigils){
player.gacha=player.gacha||{soulSigils:0,pityEpic:0,pityLegendary:0,bannerState:{id:"standard",week:0,pulls:0,featured:[]}};
player.gacha.soulSigils=(player.gacha.soulSigils||0)+item.soulSigils;
}
if(item.petShards){
player.pets=player.pets||{owned:[],equipped:[],ranks:{},shards:0};
player.pets.shards=(player.pets.shards||0)+item.petShards;
}
player.inventory=player.inventory.filter(i=>i.uid!==item.uid);
return true;
}
