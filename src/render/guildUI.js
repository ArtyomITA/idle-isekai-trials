// @file guildUI.js - UI Sala delle Gilde nel villaggio
import{GAME_WIDTH,GAME_HEIGHT}from"../config.js";
import{GUILDS,GUILD_MISSIONS,getAvailableMissions,joinGuild,acceptMission,completeMission,getGuildBonuses}from"../data/guilds.js";
import{COLORS,addFantasyText,drawFantasyButton}from"./fantasyUI.js";
import GameStore from"../core/store.js";

const CX=GAME_WIDTH/2,CY=GAME_HEIGHT/2;

export function openGuildModal(scene){
const c=scene.add.container(0,0);
c.setDepth(100);
const p=GameStore.player;
const gd=p.guildData||{affiliatedGuild:null};

// Background overlay
const overlay=scene.add.rectangle(CX,CY,GAME_WIDTH,GAME_HEIGHT,0x000000,0.7).setInteractive();
c.add(overlay);

// Pannello principale - tutto dentro il container
const panelW=GAME_WIDTH-80,panelH=GAME_HEIGHT-100;
const panelG=scene.add.graphics();
panelG.fillStyle(COLORS.panel,0.98);
panelG.fillRoundedRect(CX-panelW/2,CY-panelH/2,panelW,panelH,8);
panelG.lineStyle(3,COLORS.borderGold,1);
panelG.strokeRoundedRect(CX-panelW/2,CY-panelH/2,panelW,panelH,8);
c.add(panelG);

// Titolo
const title=addFantasyText(scene,CX,CY-panelH/2+30,"🏛️ Sala delle Gilde",'title',[0.5,0.5]);
c.add(title);

// Chiudi - importante: distrugge tutto il container
const closeBtnG=scene.add.graphics();
closeBtnG.fillStyle(0x8b4513,0.9);
closeBtnG.fillRoundedRect(CX+panelW/2-85,CY-panelH/2+15,70,28,4);
closeBtnG.lineStyle(2,COLORS.borderGold,1);
closeBtnG.strokeRoundedRect(CX+panelW/2-85,CY-panelH/2+15,70,28,4);
c.add(closeBtnG);
const closeTxt=scene.add.text(CX+panelW/2-50,CY-panelH/2+29,"Chiudi",{fontSize:"11px",color:"#fff"}).setOrigin(0.5);
c.add(closeTxt);
const closeHit=scene.add.rectangle(CX+panelW/2-50,CY-panelH/2+29,70,28,0x000000,0).setInteractive({useHandCursor:true});
closeHit.on("pointerdown",()=>c.destroy());
c.add(closeHit);

if(!gd.affiliatedGuild){
showGuildSelection(scene,c);
}else{
showGuildMissions(scene,c,gd.affiliatedGuild);
}

return c;
}

function showGuildSelection(scene,container){
const guildsArr=Object.values(GUILDS);
const startY=CY-80;
const spacing=90;

const instr=scene.add.text(CX,startY-50,"Scegli una Gilda a cui affiliarti:",{fontSize:"14px",color:"#ccc"}).setOrigin(0.5);
container.add(instr);

guildsArr.forEach((guild,i)=>{
const y=startY+i*spacing;
const cardG=scene.add.graphics();
cardG.fillStyle(COLORS.panelLight,0.9);
cardG.fillRoundedRect(CX-200,y-37,400,75,6);
cardG.lineStyle(2,guild.color,1);
cardG.strokeRoundedRect(CX-200,y-37,400,75,6);
container.add(cardG);

const icon=scene.add.text(CX-170,y,guild.icon,{fontSize:"32px"}).setOrigin(0.5);
container.add(icon);

const name=addFantasyText(scene,CX-100,y-15,guild.name,'subtitle',[0,0.5]);
container.add(name);

const desc=scene.add.text(CX-100,y+10,guild.desc,{fontSize:"11px",color:"#aaa",wordWrap:{width:220}}).setOrigin(0,0.5);
container.add(desc);

const bonusStr=Object.entries(guild.bonuses).map(([k,v])=>`${k}:+${Math.round(v*100)}%`).join(" ");
const bonus=scene.add.text(CX+120,y-10,bonusStr,{fontSize:"10px",color:"#4ade80"}).setOrigin(0.5);
container.add(bonus);

// Join button inline
const jbG=scene.add.graphics();
jbG.fillStyle(0x22c55e,0.9);
jbG.fillRoundedRect(CX+115,y+2,70,26,4);
container.add(jbG);
const jbTxt=scene.add.text(CX+150,y+15,"Unisciti",{fontSize:"11px",color:"#000"}).setOrigin(0.5);
container.add(jbTxt);
const jbHit=scene.add.rectangle(CX+150,y+15,70,26,0,0).setInteractive({useHandCursor:true});
jbHit.on("pointerdown",()=>{
joinGuild(guild.id);
container.destroy();
openGuildModal(scene);
});
container.add(jbHit);
});
}

function showGuildMissions(scene,container,guildId){
const p=GameStore.player;
const guild=GUILDS[guildId];
const missions=getAvailableMissions(p);
const gd=p.guildData;

// Header gilda
const headerG=scene.add.graphics();
headerG.fillStyle(guild.color,0.3);
headerG.fillRoundedRect(CX-250,CY-185,500,50,6);
headerG.lineStyle(2,guild.color,1);
headerG.strokeRoundedRect(CX-250,CY-185,500,50,6);
container.add(headerG);

const guildIcon=scene.add.text(CX-200,CY-160,guild.icon,{fontSize:"28px"}).setOrigin(0.5);
container.add(guildIcon);

const guildName=addFantasyText(scene,CX,CY-160,guild.name,'heading',[0.5,0.5]);
container.add(guildName);

const rep=gd.reputation?.[guildId]||0;
const repTxt=scene.add.text(CX+180,CY-160,`Rep: ${rep}`,{fontSize:"12px",color:"#f59e0b"}).setOrigin(0.5);
container.add(repTxt);

// Missione attiva
if(gd.activeMission){
const activeMission=GUILD_MISSIONS[gd.activeMission];
if(activeMission){
showActiveMission(scene,container,activeMission);
return;
}
}

// Lista missioni disponibili
const missionY=CY-80;
const missionSpacing=80;

if(!missions.length){
const noMissions=scene.add.text(CX,CY,"Nessuna missione disponibile al momento.",{fontSize:"14px",color:"#888"}).setOrigin(0.5);
container.add(noMissions);
return;
}

const missionLabel=scene.add.text(CX,missionY-30,"📜 Missioni Disponibili",{fontSize:"14px",color:"#d4af37"}).setOrigin(0.5);
container.add(missionLabel);

missions.slice(0,3).forEach((mission,i)=>{
const y=missionY+i*missionSpacing;

const cardG=scene.add.graphics();
cardG.fillStyle(COLORS.panelDark,0.9);
cardG.fillRoundedRect(CX-240,y-32,480,65,6);
cardG.lineStyle(1,COLORS.border,1);
cardG.strokeRoundedRect(CX-240,y-32,480,65,6);
container.add(cardG);

const mName=addFantasyText(scene,CX-200,y-15,mission.name,'body',[0,0.5]);
container.add(mName);

const mDesc=scene.add.text(CX-200,y+8,mission.desc,{fontSize:"10px",color:"#999",wordWrap:{width:280}}).setOrigin(0,0.5);
container.add(mDesc);

const typeLabel=mission.type==="daily"?"Giornaliera":"Settimanale";
const typeTxt=scene.add.text(CX+100,y-15,`[${typeLabel}]`,{fontSize:"10px",color:mission.type==="daily"?"#22c55e":"#a855f7"}).setOrigin(0.5);
container.add(typeTxt);

const rewardStr=`💰${mission.rewards.gold} ⭐${mission.rewards.xp}XP`;
const rewardTxt=scene.add.text(CX+100,y+8,rewardStr,{fontSize:"10px",color:"#fbbf24"}).setOrigin(0.5);
container.add(rewardTxt);

// Accept button inline
const abG=scene.add.graphics();
abG.fillStyle(0x6366f1,0.9);
abG.fillRoundedRect(CX+170,y-12,60,24,4);
container.add(abG);
const abTxt=scene.add.text(CX+200,y,"Accetta",{fontSize:"10px",color:"#fff"}).setOrigin(0.5);
container.add(abTxt);
const abHit=scene.add.rectangle(CX+200,y,60,24,0,0).setInteractive({useHandCursor:true});
abHit.on("pointerdown",()=>{
acceptMission(mission.id);
container.destroy();
openGuildModal(scene);
});
container.add(abHit);
});
}

function showActiveMission(scene,container,mission){
const activeG=scene.add.graphics();
activeG.fillStyle(COLORS.panelLight,0.95);
activeG.fillRoundedRect(CX-225,CY-90,450,180,8);
activeG.lineStyle(3,0xf59e0b,1);
activeG.strokeRoundedRect(CX-225,CY-90,450,180,8);
container.add(activeG);

const activeLabel=addFantasyText(scene,CX,CY-70,"⚔️ Missione in Corso",'subtitle',[0.5,0.5]);
container.add(activeLabel);

const mName=addFantasyText(scene,CX,CY-35,mission.name,'heading',[0.5,0.5]);
container.add(mName);

const mDesc=scene.add.text(CX,CY,mission.desc,{fontSize:"12px",color:"#ccc",wordWrap:{width:380},align:"center"}).setOrigin(0.5);
container.add(mDesc);

const rewardStr=`Ricompense: 💰${mission.rewards.gold} ⭐${mission.rewards.xp}XP`;
const rewardTxt=scene.add.text(CX,CY+35,rewardStr,{fontSize:"11px",color:"#fbbf24"}).setOrigin(0.5);
container.add(rewardTxt);

// Complete button inline
const cbG=scene.add.graphics();
cbG.fillStyle(0x22c55e,0.9);
cbG.fillRoundedRect(CX-60,CY+54,120,32,4);
container.add(cbG);
const cbTxt=scene.add.text(CX,CY+70,"Completa Missione",{fontSize:"11px",color:"#000"}).setOrigin(0.5);
container.add(cbTxt);
const cbHit=scene.add.rectangle(CX,CY+70,120,32,0,0).setInteractive({useHandCursor:true});
cbHit.on("pointerdown",()=>{
const result=completeMission(mission.id);
if(result){
scene.toastScroller?.add(`✅ Missione completata! +${result.rewards.gold}💰`);
if(result.eventUnlock){
scene.toastScroller?.add(`🎉 Evento sbloccato: ${result.eventUnlock}`);
}
}
container.destroy();
openGuildModal(scene);
});
container.add(cbHit);
}
