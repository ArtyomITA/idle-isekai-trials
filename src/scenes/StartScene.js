// @file StartScene.js - Schermata iniziale: selezione razza, nuova partita, load
import{GAME_WIDTH,GAME_HEIGHT,RACES}from"../config.js";
import{hasTexture}from"../render/assetLoader.js";
import{COLORS,FONT_STYLES,drawFantasyPanel,drawDecorativeCorners,addFantasyText,drawFantasyButton}from"../render/fantasyUI.js";
import GameStore from"../core/store.js";

const CX=GAME_WIDTH/2,CY=GAME_HEIGHT/2;
const RACE_ICONS={human:"🛡️",orc:"🪓",elf:"🏹",demon:"🔥"};

export default class StartScene extends Phaser.Scene{
constructor(){
super("StartScene");
this.selectedRace=null;
this.raceCards=[];
this.ambientTwinkles=[];
}

create(){
this.cameras.main.setBackgroundColor("#0a0f14");
this.cameras.main.roundPixels=true;
this.cameras.main.fadeIn(450,0,0,0);

this.drawBackground();
drawFantasyPanel(this,CX,CY,GAME_WIDTH-60,GAME_HEIGHT-60,{fill:COLORS.panelDark,fillAlpha:0.9,cornerSize:14,isGolden:true});
drawDecorativeCorners(this,CX,CY,GAME_WIDTH-60,GAME_HEIGHT-60);

this.add.rectangle(CX,92,GAME_WIDTH-220,84,0x05070f,0.56).setStrokeStyle(2,COLORS.borderGold,0.72);
const title=addFantasyText(this,CX,72,"Idle Isekai Trials",{...FONT_STYLES.title,fontSize:"44px",color:"#f8e7b2"}).setOrigin(0.5);
const subtitle=addFantasyText(this,CX,116,"Scegli la tua razza e inizia la nuova run",{...FONT_STYLES.body,fontSize:"20px",color:"#e5e7eb"}).setOrigin(0.5);
title.setShadow(0,2,"#000000",8,true,true);
subtitle.setShadow(0,1,"#000000",6,true,true);
this.tweens.add({targets:[title,subtitle],y:"+=6",alpha:{from:0,to:1},duration:420,ease:"Cubic.Out"});

GameStore.load();
this.createRaceCards();

this.infoText=addFantasyText(this,CX,GAME_HEIGHT-88,"",{...FONT_STYLES.body,color:COLORS.dangerHex}).setOrigin(0.5);
this.createActionButtons();

this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{
this.ambientTwinkles.forEach(t=>{
if(t?.isPlaying&&t.isPlaying())t.stop();
});
this.ambientTwinkles.length=0;
});
}

drawBackground(){
const bgKey=hasTexture(this,"bg-start")?"bg-start":null;
if(bgKey){
this.add.image(CX,CY,bgKey).setDisplaySize(GAME_WIDTH,GAME_HEIGHT).setAlpha(0.66);
}else{
const g=this.add.graphics();
g.fillGradientStyle(0x080d18,0x12192a,0x1c1d34,0x111827,1);
g.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
}

const vignette=this.add.graphics();
vignette.fillStyle(0x000000,0.22);
vignette.fillCircle(CX,CY,420);
vignette.fillStyle(0x000000,0.4);
vignette.fillRect(0,0,GAME_WIDTH,36);
vignette.fillRect(0,GAME_HEIGHT-36,GAME_WIDTH,36);

for(let i=0;i<34;i++){
const x=Math.random()*GAME_WIDTH;
const y=Math.random()*(GAME_HEIGHT*0.72);
const star=this.add.circle(x,y,Phaser.Math.FloatBetween(0.8,2.2),0xffffff,Phaser.Math.FloatBetween(0.15,0.42));
const twinkle=this.tweens.add({
targets:star,
alpha:Phaser.Math.FloatBetween(0.08,0.55),
duration:Phaser.Math.Between(1300,3200),
yoyo:true,
repeat:-1,
delay:Phaser.Math.Between(0,900)
});
this.ambientTwinkles.push(twinkle);
}
}

createRaceCards(){
const keys=Object.keys(RACES);
const spacing=195;
const startX=CX-((keys.length-1)*spacing)/2;
this.raceCards=[];

keys.forEach((key,index)=>{
const race=RACES[key];
const card=this.add.container(startX+index*spacing,254);
card.setScale(0.96);
card.alpha=0;

const panel=this.add.graphics();
const icon=addFantasyText(this,0,-45,RACE_ICONS[key]||"⚔️",{fontSize:"28px"}).setOrigin(0.5);
const title=addFantasyText(this,0,-15,race.name,{...FONT_STYLES.title,fontSize:"16px"}).setOrigin(0.5);
const desc=addFantasyText(this,0,32,race.desc,{...FONT_STYLES.small,fontSize:"12px",wordWrap:{width:142},align:"center"}).setOrigin(0.5);
const hitArea=this.add.rectangle(0,0,160,170,0x000000,0).setInteractive({useHandCursor:true});

card.add([panel,icon,title,desc,hitArea]);
this.raceCards.push({key,panel,card,title,desc,icon,isHovered:false});
this.redrawRaceCard(key);

hitArea.on("pointerdown",()=>this.selectRace(key));
hitArea.on("pointerover",()=>{
if(this.selectedRace===key)return;
this.setRaceHover(key,true);
});
hitArea.on("pointerout",()=>{
if(this.selectedRace===key)return;
this.setRaceHover(key,false);
});

this.tweens.add({
targets:card,
alpha:1,
scale:1,
y:card.y-8,
duration:350,
delay:index*70,
ease:"Back.Out"
});
});
}

createActionButtons(){
drawFantasyButton(this,CX,GAME_HEIGHT-126,220,46,"⚔️ Nuova Run",()=>{
if(!this.selectedRace){
this.pulseInfo("Scegli una razza prima di iniziare");
return;
}
GameStore.init(this.selectedRace);
this.scene.start("VillageScene");
},{color:COLORS.success,borderColor:COLORS.heroGreen,textColor:"#ffffff",fontSize:"14px"});

if(GameStore.hasSave){
drawFantasyButton(this,CX,GAME_HEIGHT-70,220,38,"📜 Continua",()=>{
GameStore.load();
if(!GameStore.player){
this.pulseInfo("Nessun salvataggio valido trovato");
return;
}
this.scene.start("VillageScene");
},{color:COLORS.panelLight,borderColor:COLORS.borderGold,fontSize:"13px"});
}
}

setRaceHover(key,isHovered){
const cardData=this.raceCards.find(c=>c.key===key);
if(!cardData)return;
cardData.isHovered=isHovered;
this.redrawRaceCard(key);
this.tweens.killTweensOf(cardData.card);
this.tweens.add({
targets:cardData.card,
scale:isHovered?1.03:1,
duration:120,
ease:"Quad.Out"
});
}

selectRace(key){
this.selectedRace=key;
this.raceCards.forEach(cardData=>{
cardData.isHovered=false;
this.redrawRaceCard(cardData.key);
this.tweens.killTweensOf(cardData.card);
this.tweens.add({
targets:cardData.card,
scale:cardData.key===key?1.05:1,
duration:140,
ease:"Quad.Out"
});
});
}

redrawRaceCard(key){
const cardData=this.raceCards.find(c=>c.key===key);
if(!cardData)return;
const selected=this.selectedRace===key;
const hovered=cardData.isHovered;
const g=cardData.panel;
g.clear();

const baseFill=selected?COLORS.panelLight:(hovered?0x242018:COLORS.panelMedium);
const border=selected?COLORS.heroGreen:(hovered?COLORS.gold:COLORS.borderBrown);
const borderWidth=selected?3:2;

g.fillStyle(baseFill,selected?0.98:0.9);
g.fillRoundedRect(-80,-83,160,170,9);
g.lineStyle(borderWidth,border,1);
g.strokeRoundedRect(-80,-83,160,170,9);
g.lineStyle(1,COLORS.borderGold,selected?0.65:0.32);
g.strokeRoundedRect(-76,-79,152,162,7);

cardData.icon.setScale(selected?1.1:1);
cardData.title.setColor(selected?COLORS.textLightHex:"#e5e7eb");
cardData.desc.setColor(selected?"#dbeafe":"#a3a3a3");
}

pulseInfo(message){
this.infoText.setText(message);
this.infoText.setAlpha(1);
this.tweens.killTweensOf(this.infoText);
this.tweens.add({targets:this.infoText,alpha:0.45,duration:900,yoyo:true,repeat:1});
}
}
