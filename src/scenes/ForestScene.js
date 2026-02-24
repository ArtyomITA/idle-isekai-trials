// @file ForestScene.js - Combattimento idle: fluido, leggibile, auto-centric
import{GAME_WIDTH,GAME_HEIGHT,CLASSES}from"../config.js";
import{ALL_GEAR}from"../data/items.js";
import{createToastScroller}from"../render/toastScroller.js";
import{stageBE}from"../core/formulas.js";
import{createEnemies}from"../core/enemies.js";
import{recalcStats,handleLevelUp}from"../core/player.js";
import{addItem}from"../core/inventory.js";
import{rollRareEvent,generateRareReward}from"../core/events.js";
import{triggerRandomEvent,applyMajorEvent,applyMiniEvent,initRunData}from"../data/randomEvents.js";
import{getClassTextureKey,getEnemyTextureKey,getRaceTextureKey,hasTexture}from"../render/assetLoader.js";
import{resolveClassVisualStyle}from"../assets/characterResolver.js";
import{COLORS,FONT_STYLES,drawFantasyPanel,drawDecorativeCorners,addFantasyText,drawFantasyButton}from"../render/fantasyUI.js";
import GameStore from"../core/store.js";

const CX=GAME_WIDTH/2;
const CY=GAME_HEIGHT/2;
const HERO_X=140;
const ENEMY_X=GAME_WIDTH-140;
const PORTRAIT_Y=CY-44;

export default class ForestScene extends Phaser.Scene{
constructor(){
super("ForestScene");
this.pAtkEv=null;
this.eAtkEv=null;
this.drainEv=null;
this.enemy=null;
this.waves=[];
this.waveIdx=0;
this.log=[];
this.splash=0;
this.heroImage=null;
this.enemyImage=null;
this.heroContainer=null;
this.enemyContainer=null;
this.hitStopLock=false;
}

init(data){
this.stageNum=data.stage||GameStore.player.currentStage||1;
this.waves=createEnemies(this.stageNum);
this.waveIdx=0;
this.enemy=null;
}

create(){
this.cameras.main.setBackgroundColor("#08140f");
this.cameras.main.roundPixels=true;
this.cameras.main.fadeIn(320,0,0,0);
const p=GameStore.player;
p.runData=p.runData||initRunData();
p.runData.maxStage=Math.max(p.runData.maxStage||1,p.maxStage||1);

this.drawBackground();
this.drawUI();
this.toastScroller=createToastScroller(this,22);
this.spawnNext();
this.startCombat();
this.startDrain();

this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>this.cleanupCombat());
}

drawBackground(){
if(hasTexture(this,"bg-forest")){
this.add.image(CX,CY,"bg-forest").setDisplaySize(GAME_WIDTH,GAME_HEIGHT).setAlpha(0.84);
}else{
const g=this.add.graphics();
g.fillGradientStyle(0x06130f,0x0a1914,0x183629,0x10251c,1);
g.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
for(let i=0;i<40;i++){
const x=Math.random()*GAME_WIDTH;
const y=Phaser.Math.Between(70,GAME_HEIGHT-80);
const h=Phaser.Math.Between(40,95);
g.fillStyle(0x1f4a36,0.4);
g.fillTriangle(x,y-h,x-14,y,x+14,y);
}
g.fillStyle(0x16271f,0.6);
g.fillRect(0,GAME_HEIGHT-72,GAME_WIDTH,72);
}

const lane=this.add.graphics();
lane.fillStyle(0x0f172a,0.52);
lane.fillRoundedRect(70,CY-4,GAME_WIDTH-140,88,26);
lane.lineStyle(2,0x334155,0.45);
lane.strokeRoundedRect(70,CY-4,GAME_WIDTH-140,88,26);
lane.lineStyle(1,0x94a3b8,0.18);
lane.strokeRoundedRect(86,CY+10,GAME_WIDTH-172,56,20);

if(hasTexture(this,"adv-villageTree")){
this.add.image(56,CY-124,"adv-villageTree").setDisplaySize(124,152).setAlpha(0.78);
this.add.image(GAME_WIDTH-56,CY-116,"adv-villageTree").setDisplaySize(124,152).setFlipX(true).setAlpha(0.78);
}
if(hasTexture(this,"adv-villageRock")){
this.add.image(102,CY+74,"adv-villageRock").setDisplaySize(104,78).setAlpha(0.86);
this.add.image(GAME_WIDTH-102,CY+72,"adv-villageRock").setDisplaySize(104,78).setFlipX(true).setAlpha(0.86);
}

for(let i=0;i<16;i++){
const dust=this.add.circle(
Phaser.Math.Between(30,GAME_WIDTH-30),
Phaser.Math.Between(80,GAME_HEIGHT-90),
Phaser.Math.FloatBetween(1,2.6),
0xa7f3d0,
Phaser.Math.FloatBetween(0.06,0.18)
);
this.tweens.add({
targets:dust,
y:dust.y-Phaser.Math.Between(10,22),
alpha:Phaser.Math.FloatBetween(0.02,0.12),
duration:Phaser.Math.Between(1100,2200),
yoyo:true,
repeat:-1,
ease:"Sine.easeInOut",
delay:Phaser.Math.Between(0,450)
});
}
}

drawUI(){
const p=GameStore.player;

drawFantasyPanel(this,CX,24,GAME_WIDTH-20,42,{fill:COLORS.panelDark,borderColor:COLORS.borderGold,cornerSize:9,isGolden:true});
addFantasyText(this,20,14,`⚔ Foresta | Stage ${this.stageNum}`,{...FONT_STYLES.heading,fontSize:"14px"});
this.waveText=addFantasyText(this,CX,14,`Wave ${this.waveIdx+1}/${this.waves.length}`,{...FONT_STYLES.body,fontSize:"13px"}).setOrigin(0.5,0);
this.autoText=addFantasyText(this,GAME_WIDTH-20,14,GameStore.autoplay?"AUTO: ON":"AUTO: OFF",{...FONT_STYLES.small,color:GameStore.autoplay?COLORS.successHex:COLORS.textMutedHex,fontSize:"12px"}).setOrigin(1,0);

drawFantasyPanel(this,HERO_X,CY,250,290,{fill:COLORS.panel,borderColor:COLORS.green});
addFantasyText(this,HERO_X,CY-128,"EROE",{...FONT_STYLES.subtitle,fontSize:"16px"}).setOrigin(0.5);
this.heroContainer=this.add.container(0,0);
this.drawHeroSprite(HERO_X,PORTRAIT_Y);
this.pHpBar=this.add.graphics();
this.pHpText=addFantasyText(this,HERO_X,CY+56,"",{...FONT_STYLES.stat,fontSize:"14px"}).setOrigin(0.5);
this.pAtkText=addFantasyText(this,HERO_X,CY+80,`⚔ ${p.stats.atk}`,{...FONT_STYLES.body,fontSize:"13px"}).setOrigin(0.5);
this.pLvText=addFantasyText(this,HERO_X,CY+100,`Lv.${p.level}`,{...FONT_STYLES.small,color:COLORS.goldHex,fontSize:"12px"}).setOrigin(0.5);

drawFantasyPanel(this,ENEMY_X,CY,250,290,{fill:COLORS.panel,borderColor:COLORS.red});
addFantasyText(this,ENEMY_X,CY-128,"NEMICO",{...FONT_STYLES.subtitle,fontSize:"16px"}).setOrigin(0.5);
this.enemyContainer=this.add.container(0,0);
this.eHpBar=this.add.graphics();
this.eHpText=addFantasyText(this,ENEMY_X,CY+56,"",{...FONT_STYLES.stat,fontSize:"14px"}).setOrigin(0.5);
this.eNameText=addFantasyText(this,ENEMY_X,CY+80,"",{...FONT_STYLES.body,fontSize:"13px"}).setOrigin(0.5);
this.eAtkText=addFantasyText(this,ENEMY_X,CY+100,"",{...FONT_STYLES.small,fontSize:"12px"}).setOrigin(0.5);

drawFantasyPanel(this,CX,CY+52,320,186,{fill:COLORS.panelDark,borderColor:COLORS.border,cornerSize:7});
addFantasyText(this,CX,CY-34,"📜 Cronaca Battaglia",{...FONT_STYLES.label,fontSize:"12px"}).setOrigin(0.5);
this.logText=this.add.text(CX,CY-10,"",{
fontFamily:"Crimson Text, Georgia, serif",
fontSize:"11px",
color:"#9ca3af",
align:"center",
wordWrap:{width:290}
}).setOrigin(0.5,0);

drawFantasyPanel(this,CX,GAME_HEIGHT-64,360,22,{fill:COLORS.panelDark,borderColor:COLORS.border,cornerSize:5,hasInnerGlow:false});
this.progressText=addFantasyText(this,CX,GAME_HEIGHT-70,"",{...FONT_STYLES.small,color:"#cbd5e1",fontSize:"11px"}).setOrigin(0.5);

drawFantasyButton(this,90,GAME_HEIGHT-28,138,36,"← Villaggio",()=>{
this.cleanupCombat();
this.scene.start("VillageScene");
},{color:COLORS.panelLight,borderColor:COLORS.borderGold,fontSize:"13px"});

drawFantasyButton(this,GAME_WIDTH-95,GAME_HEIGHT-28,150,36,GameStore.autoplay?"AUTO ON":"AUTO OFF",()=>{
GameStore.autoplay=!GameStore.autoplay;
GameStore.save();
this.scene.restart({stage:this.stageNum});
},{color:GameStore.autoplay?COLORS.success:COLORS.panelMedium,borderColor:COLORS.heroGreen,fontSize:"12px",textColor:"#ffffff"});
}

drawHeroSprite(x,y){
this.heroContainer.removeAll(true);
const glow=this.add.circle(x,y,46,0x4ade80,0.09);
this.heroContainer.add(glow);
this.tweens.add({targets:glow,alpha:0.24,scale:1.15,duration:1100,yoyo:true,repeat:-1,ease:"Sine.easeInOut"});

const raceTextureKey=getRaceTextureKey(GameStore.player.raceId||"human");
const textureKey=hasTexture(this,raceTextureKey)
?raceTextureKey
:getClassTextureKey(GameStore.player.classId||GameStore.player.subclassId||"warrior");
if(hasTexture(this,textureKey)){
this.heroImage=this.add.image(x,y,textureKey).setDisplaySize(76,76);
const classStyle=resolveClassVisualStyle(GameStore.player.classId||GameStore.player.subclassId||"warrior");
if(classStyle?.accent)this.heroImage.setTint(classStyle.accent);
this.heroContainer.add(this.heroImage);
this.tweens.add({targets:this.heroImage,y:y-3,duration:1500,yoyo:true,repeat:-1,ease:"Sine.easeInOut"});
}else{
const g=this.add.graphics();
g.fillStyle(0x4ade80,1);
g.fillCircle(x,y,36);
g.fillStyle(0x22c55e,1);
g.fillCircle(x,y-12,14);
g.fillStyle(0x166534,1);
g.fillRect(x-15,y+4,30,24);
g.lineStyle(3,0xffffff,0.45);
g.strokeCircle(x,y,38);
this.heroContainer.add(g);
this.tweens.add({targets:g,y:-2,duration:1500,yoyo:true,repeat:-1,ease:"Sine.easeInOut"});
}
}

drawEnemySprite(x,y,isBoss){
this.enemyContainer.removeAll(true);
const glowColor=isBoss?0xfbbf24:0xef4444;
const glow=this.add.circle(x,y,isBoss?52:44,glowColor,0.08);
this.enemyContainer.add(glow);
this.tweens.add({targets:glow,alpha:0.2,scale:1.12,duration:900,yoyo:true,repeat:-1,ease:"Sine.easeInOut"});

const textureKey=getEnemyTextureKey(this.enemy?.name,isBoss,this.stageNum);
if(textureKey&&hasTexture(this,textureKey)){
const imgSize=isBoss?94:76;
this.enemyImage=this.add.image(x,y,textureKey).setDisplaySize(imgSize,imgSize);
this.enemyContainer.add(this.enemyImage);
this.enemyImage.setTint(isBoss?0xfff2a8:0xffffff);
this.tweens.add({targets:this.enemyImage,y:y-2,duration:isBoss?950:1250,yoyo:true,repeat:-1,ease:"Sine.easeInOut"});
this.tweens.add({targets:this.enemyImage,angle:{from:-2,to:2},duration:isBoss?760:980,yoyo:true,repeat:-1,ease:"Sine.easeInOut"});
if(isBoss){
const crown=this.add.text(x,y-58,"👑",{fontSize:"20px"}).setOrigin(0.5);
this.enemyContainer.add(crown);
}
}else{
const g=this.add.graphics();
const r=isBoss?45:35;
g.fillStyle(isBoss?0xdc2626:0xef4444,1);
g.fillCircle(x,y,r);
g.fillStyle(0x7f1d1d,1);
g.fillCircle(x-12,y-10,6);
g.fillCircle(x+12,y-10,6);
g.fillStyle(0xffffff,1);
g.fillCircle(x-12,y-10,3);
g.fillCircle(x+12,y-10,3);
g.fillStyle(0x450a0a,1);
g.fillRect(x-14,y+9,28,8);
if(isBoss){
g.fillStyle(0xfbbf24,1);
g.fillTriangle(x,y-r-20,x-15,y-r+6,x+15,y-r+6);
}
g.lineStyle(3,isBoss?0xfbbf24:0xffffff,0.45);
g.strokeCircle(x,y,r+2);
this.enemyContainer.add(g);
}
}

drawHpBar(g,x,y,w,h,val,max,color){
g.clear();
g.fillStyle(COLORS.panelDark,1);
g.fillRoundedRect(x-w/2,y,w,h,3);
g.lineStyle(2,COLORS.borderBrown,1);
g.strokeRoundedRect(x-w/2,y,w,h,3);
const fill=Math.max(0,Math.min(w-6,(val/max)*(w-6)));
g.fillStyle(color,1);
g.fillRoundedRect(x-w/2+3,y+3,fill,h-6,2);
g.lineStyle(1,COLORS.borderGold,0.35);
g.strokeRoundedRect(x-w/2+1,y+1,w-2,h-2,2);
}

spawnNext(){
if(this.waveIdx>=this.waves.length){
this.handleStageComplete();
return;
}

this.enemy={...this.waves[this.waveIdx]};
this.waveText.setText(`Wave ${this.waveIdx+1}/${this.waves.length}`);
this.progressText.setText(`Progress: ${this.waveIdx}/${this.waves.length} wave completate`);
this.addLog(`👹 ${this.enemy.name} appare!`);

const cls=GameStore.player.classId?CLASSES[GameStore.player.classId]:null;
if(cls?.openShot){
const dmg=GameStore.player.stats.atk;
this.enemy.hp=Math.max(0,this.enemy.hp-dmg);
this.addLog(`🏹 Colpo iniziale: ${dmg}`);
this.showFloatingNumber(ENEMY_X-20,PORTRAIT_Y-10,`-${dmg}`,0x93c5fd);
}

if(this.splash>0){
this.enemy.hp=Math.max(0,this.enemy.hp-this.splash);
this.addLog(`💥 Splash: ${this.splash}`);
this.showFloatingNumber(ENEMY_X+20,PORTRAIT_Y,`-${this.splash}`,0xfca5a5);
this.splash=0;
}

this.drawEnemySprite(ENEMY_X,PORTRAIT_Y,this.enemy.isBoss);
this.updateBars();
}

startCombat(){
this.stopCombat();
this.pAtkEv=this.time.addEvent({delay:850,callback:this.playerAtk,callbackScope:this,loop:true});
this.eAtkEv=this.time.addEvent({delay:1200,callback:this.enemyAtk,callbackScope:this,loop:true,startAt:600});
}

startDrain(){
const p=GameStore.player;
const req=stageBE(this.stageNum);
if(p.be>=req)return;
const diff=req-p.be;
const pctSec=Math.min(0.08,0.03+diff/1000);
this.drainEv=this.time.addEvent({
delay:1000,
loop:true,
callback:()=>{
p.stats.hp=Math.max(0,p.stats.hp-Math.round(p.stats.maxHp*pctSec));
this.addLog("⚠️ BE insufficiente: perdita HP");
this.showFloatingNumber(HERO_X,PORTRAIT_Y,`-${Math.round(p.stats.maxHp*pctSec)}`,0xfca5a5);
this.updateBars();
if(p.stats.hp<=0)this.handleDefeat();
}
});
}

playerAtk(){
const p=GameStore.player;
if(!this.enemy||this.enemy.hp<=0)return;
const crit=Math.random()<p.stats.critChance;
let dmg=p.stats.atk;
if(crit)dmg=Math.round(dmg*(1+p.stats.critDamage));

this.animateDash(this.heroContainer,HERO_X+18,PORTRAIT_Y);
this.createSlashTrail(HERO_X+34,PORTRAIT_Y-8,ENEMY_X-30,PORTRAIT_Y+8,crit?0xfbbf24:0xe2e8f0,crit?8:5);
this.enemy.hp=Math.max(0,this.enemy.hp-dmg);
this.addLog(`⚔️ -${dmg}${crit?" CRIT":""}`);
this.animateHit(this.enemyImage||this.enemyContainer,0xef4444);
this.showFloatingNumber(ENEMY_X,PORTRAIT_Y-14,`-${dmg}`,crit?0xfbbf24:0xffffff,crit);
if(crit)this.cameras.main.shake(95,0.0024,false);
this.applyHitStop(crit?70:55);
this.updateBars();

if(this.enemy.hp<=0)this.handleEnemyDefeat(dmg);
}

enemyAtk(){
const p=GameStore.player;
if(!this.enemy||this.enemy.hp<=0||p.stats.hp<=0)return;
p.stats.hp=Math.max(0,p.stats.hp-this.enemy.atk);
this.addLog(`👹 -${this.enemy.atk}`);
this.animateDash(this.enemyContainer,ENEMY_X-16,PORTRAIT_Y);
this.createSlashTrail(ENEMY_X-28,PORTRAIT_Y-10,HERO_X+26,PORTRAIT_Y+10,0xfb7185,5);
this.animateHit(this.heroImage||this.heroContainer,0x22c55e);
this.showFloatingNumber(HERO_X,PORTRAIT_Y-14,`-${this.enemy.atk}`,0xfca5a5);
this.applyHitStop(48);
this.updateBars();
if(p.stats.hp<=0)this.handleDefeat();
}

animateHit(target,color){
if(target){
this.tweens.add({targets:target,scaleX:1.06,scaleY:1.06,duration:90,yoyo:true,ease:"Quad.Out"});
}
const flash=this.add.circle(
target===this.heroImage||target===this.heroContainer?HERO_X:ENEMY_X,
PORTRAIT_Y,
48,color,0.35
);
this.tweens.add({targets:flash,alpha:0,scale:1.35,duration:210,onComplete:()=>flash.destroy()});
const decal=this.add.graphics();
decal.lineStyle(3,color,0.85);
decal.lineBetween((target===this.heroImage||target===this.heroContainer?HERO_X:ENEMY_X)-14,PORTRAIT_Y-16,(target===this.heroImage||target===this.heroContainer?HERO_X:ENEMY_X)+16,PORTRAIT_Y+14);
decal.lineBetween((target===this.heroImage||target===this.heroContainer?HERO_X:ENEMY_X)-8,PORTRAIT_Y+16,(target===this.heroImage||target===this.heroContainer?HERO_X:ENEMY_X)+14,PORTRAIT_Y-18);
this.tweens.add({targets:decal,alpha:0,duration:180,onComplete:()=>decal.destroy()});
}

animateDash(container,targetX,targetY){
if(!container)return;
this.tweens.killTweensOf(container);
this.tweens.add({
targets:container,
x:targetX-(container===this.heroContainer?HERO_X:ENEMY_X),
duration:72,
ease:"Quad.Out",
yoyo:true,
hold:20
});
}

createSlashTrail(x1,y1,x2,y2,color,width=5){
const slash=this.add.graphics();
slash.lineStyle(width,color,0.95);
slash.lineBetween(x1,y1,x2,y2);
slash.lineStyle(Math.max(2,width-2),0xffffff,0.35);
slash.lineBetween(x1+3,y1-2,x2+3,y2-2);
slash.fillStyle(color,0.5);
slash.fillTriangle(x2,y2,x2-16,y2-6,x2-8,y2+10);
for(let i=0;i<6;i++){
const spark=this.add.circle(
x2+Phaser.Math.Between(-6,6),
y2+Phaser.Math.Between(-6,6),
Phaser.Math.FloatBetween(1.2,2.4),
color,
0.55
);
this.tweens.add({
targets:spark,
alpha:0,
y:spark.y+Phaser.Math.Between(-8,8),
x:spark.x+Phaser.Math.Between(-10,10),
duration:150,
onComplete:()=>spark.destroy()
});
}
this.tweens.add({targets:slash,alpha:0,duration:140,onComplete:()=>slash.destroy()});
}

applyHitStop(ms=55){
if(this.hitStopLock)return;
this.hitStopLock=true;
const old=this.time.timeScale;
this.time.timeScale=0.16;
setTimeout(()=>{
if(this.sys?.isActive())this.time.timeScale=old;
this.hitStopLock=false;
},ms);
}

showFloatingNumber(x,y,text,color,isBig=false){
const txt=this.add.text(x,y,text,{
fontFamily:"Cinzel, serif",
fontSize:isBig?"22px":"16px",
fontStyle:"bold",
color:typeof color==="number"?`#${color.toString(16).padStart(6,"0")}`:color
}).setOrigin(0.5).setDepth(200);
this.tweens.add({
targets:txt,
y:y-40,
alpha:0,
duration:isBig?700:520,
ease:"Cubic.Out",
onComplete:()=>txt.destroy()
});
}

handleEnemyDefeat(lastDmg){
const p=GameStore.player;
const goldMult=1+(p.ascension?.upgrades?.goldPct||0);
const xpMult=(p.xpMult||1)*(1+(p.ascension?.upgrades?.xpPct||0));
const goldGain=Math.round(this.enemy.gold*goldMult);
const xpGain=Math.round(this.enemy.xp*xpMult);
p.gold+=goldGain;
p.xp+=xpGain;
this.addLog(`✨ +${xpGain} XP | +${goldGain} Oro`);
this.toastScroller?.add(`+${goldGain} Oro | +${xpGain} XP`);

const cls=p.classId?CLASSES[p.classId]:null;
if(cls?.lifesteal){
const heal=Math.round(lastDmg*cls.lifesteal);
p.stats.hp=Math.min(p.stats.maxHp,p.stats.hp+heal);
this.addLog(`❤️ Lifesteal +${heal}`);
this.showFloatingNumber(HERO_X,PORTRAIT_Y+8,`+${heal}`,0x4ade80);
}

handleLevelUp(p);
recalcStats(p,true);

if(cls?.splash)this.splash=Math.round(lastDmg*cls.splash);

if(this.enemy.isBoss&&Math.random()<0.35){
const items=ALL_GEAR.filter(i=>i.tier<=Math.min(5,Math.ceil(this.stageNum/5)));
if(items.length>0){
const drop=items[Phaser.Math.Between(0,items.length-1)];
addItem(p,drop);
this.addLog(`🎁 Drop: ${drop.name}`);
this.toastScroller?.add(`Drop: ${drop.name}`);
}
}

this.waveIdx++;
this.updateBars();
this.time.delayedCall(420,()=>this.spawnNext());
}

handleDefeat(){
this.stopCombat();
GameStore.autoplay=false;
GameStore.player.stats.hp=GameStore.player.stats.maxHp;
this.addLog("💀 Sconfitto.");

this.add.rectangle(CX,CY,GAME_WIDTH,GAME_HEIGHT,0x000000,0.74);
drawFantasyPanel(this,CX,CY,340,160,{fill:COLORS.panelDark,borderColor:COLORS.danger,cornerSize:10});
addFantasyText(this,CX,CY-34,"💀 SEI STATO SCONFITTO",{...FONT_STYLES.title,color:COLORS.dangerHex,fontSize:"24px"}).setOrigin(0.5);
addFantasyText(this,CX,CY+10,"Ritorno al villaggio tra pochi istanti",{...FONT_STYLES.body,color:COLORS.textMutedHex,fontSize:"13px"}).setOrigin(0.5);
this.time.delayedCall(1800,()=>{
GameStore.save();
this.scene.start("VillageScene");
});
}

handleStageComplete(){
this.stopCombat();
const p=GameStore.player;
p.currentStage=Math.max(p.currentStage,this.stageNum);
if(this.stageNum>=p.maxStage)p.maxStage=this.stageNum+1;
p.stats.hp=p.stats.maxHp;
GameStore.selectedStage=Math.min(p.maxStage,this.stageNum+1);
GameStore.save();
this.addLog("🎉 Stage completato!");

const runData=p.runData||initRunData();
runData.maxStage=Math.max(runData.maxStage,this.stageNum);
p.runData=runData;

const eventResult=triggerRandomEvent(p,runData,"bossKill");
if(eventResult){
this.showRandomEvent(eventResult,()=>this.showVictory());
}else if(rollRareEvent()){
this.showRareEvent(()=>this.showVictory());
}else{
this.showVictory();
}
}

showVictory(){
const next=this.stageNum+1;
this.add.rectangle(CX,CY,GAME_WIDTH,GAME_HEIGHT,0x000000,0.76);
drawFantasyPanel(this,CX,CY,392,210,{fill:COLORS.panelDark,borderColor:COLORS.heroGreen,cornerSize:10,isGolden:true});
drawDecorativeCorners(this,CX,CY,392,210);
addFantasyText(this,CX,CY-72,"🎉 VITTORIA!",{...FONT_STYLES.title,fontSize:"28px",color:COLORS.successHex}).setOrigin(0.5);
addFantasyText(this,CX,CY-30,`Stage ${this.stageNum} completato`,{...FONT_STYLES.body,fontSize:"15px",color:COLORS.textLightHex}).setOrigin(0.5);
addFantasyText(this,CX,CY+4,`Nuovo massimo: ${GameStore.player.maxStage}`,{...FONT_STYLES.small,color:COLORS.goldHex,fontSize:"12px"}).setOrigin(0.5);

if(GameStore.autoplay){
addFantasyText(this,CX,CY+30,"Continuo automaticamente...",{...FONT_STYLES.small,color:COLORS.textMutedHex,fontSize:"12px"}).setOrigin(0.5);
this.time.delayedCall(1100,()=>this.scene.start("ForestScene",{stage:next}));
return;
}

drawFantasyButton(this,CX-94,CY+62,146,38,`→ Stage ${next}`,()=>this.scene.start("ForestScene",{stage:next}),{
color:COLORS.success,borderColor:COLORS.heroGreen,fontSize:"13px",textColor:"#ffffff"
});
drawFantasyButton(this,CX+94,CY+62,146,38,"← Villaggio",()=>this.scene.start("VillageScene"),{
color:COLORS.panelLight,borderColor:COLORS.borderBrown,fontSize:"13px",textColor:"#ffffff"
});
}

showRareEvent(onClose){
const container=this.add.container(0,0);
container.add(this.add.rectangle(CX,CY,GAME_WIDTH,GAME_HEIGHT,0x000000,0.85));
const panel=this.add.graphics();
panel.fillStyle(COLORS.panelDark,0.98);
panel.fillRoundedRect(CX-210,CY-106,420,212,10);
panel.lineStyle(4,COLORS.borderGold,1);
panel.strokeRoundedRect(CX-210,CY-106,420,212,10);
panel.lineStyle(2,COLORS.gold,0.6);
panel.strokeRoundedRect(CX-205,CY-101,410,202,8);
container.add(panel);
drawDecorativeCorners(this,CX,CY,420,212);

container.add(addFantasyText(this,CX,CY-68,"✨ EVENTO RARO! ✨",{...FONT_STYLES.title,fontSize:"24px",color:COLORS.goldHex}).setOrigin(0.5));
const res=generateRareReward(this.stageNum,GameStore.player);
const msg=res.type==="gold"?`💰 Forziere: +${res.amount} Oro`:`🎁 Mercante: ${res.name}`;
container.add(addFantasyText(this,CX,CY-4,msg,{...FONT_STYLES.body,fontSize:"17px",color:COLORS.textLightHex}).setOrigin(0.5));

const okBtn=drawFantasyButton(this,CX,CY+64,130,40,"✓ OK",()=>{
container.destroy();
onClose();
},{color:COLORS.gold,borderColor:COLORS.borderGold,textColor:"#1a1a1a"});
container.add(okBtn);
}

showRandomEvent(eventResult,onClose){
const p=GameStore.player;
const container=this.add.container(0,0);
container.add(this.add.rectangle(CX,CY,GAME_WIDTH,GAME_HEIGHT,0x000000,0.85));
const panel=this.add.graphics();
panel.fillStyle(COLORS.panelDark,0.98);
panel.fillRoundedRect(CX-224,CY-124,448,248,8);
panel.lineStyle(3,eventResult.type==="major"?0xa855f7:COLORS.borderGold,1);
panel.strokeRoundedRect(CX-224,CY-124,448,248,8);
container.add(panel);

if(eventResult.type==="major"){
const ev=eventResult.event;
container.add(addFantasyText(this,CX,CY-88,"🎭 EVENTO SCOPERTO!",{fontSize:"22px",color:"#a855f7"}).setOrigin(0.5));
container.add(addFantasyText(this,CX,CY-46,ev.name,{...FONT_STYLES.heading,fontSize:"18px"}).setOrigin(0.5));
container.add(this.add.text(CX,CY+4,ev.desc,{fontSize:"13px",color:"#d1d5db",wordWrap:{width:390},align:"center"}).setOrigin(0.5));
applyMajorEvent(eventResult.id,p);
GameStore.save();
container.add(this.add.text(CX,CY+56,`✅ Evento ${eventResult.id} registrato`,{fontSize:"12px",color:"#4ade80"}).setOrigin(0.5));
}else{
const mini=eventResult.event;
container.add(addFantasyText(this,CX,CY-88,"📜 Evento",{fontSize:"20px",color:"#d4af37"}).setOrigin(0.5));
container.add(this.add.text(CX,CY-20,mini.text,{fontSize:"14px",color:"#e8dcc4",wordWrap:{width:390},align:"center"}).setOrigin(0.5));
const effect=applyMiniEvent(mini,p);
if(effect){
let effectStr="";
if(effect.be)effectStr+=`BE +${effect.be} `;
if(effect.gold)effectStr+=`Oro +${effect.gold}`;
if(effectStr)container.add(this.add.text(CX,CY+42,effectStr,{fontSize:"12px",color:"#4ade80"}).setOrigin(0.5));
GameStore.save();
}
}

const okHit=this.add.rectangle(CX,CY+86,116,38,0x4ade80,0.9).setStrokeStyle(2,0x86efac).setInteractive({useHandCursor:true});
okHit.on("pointerdown",()=>{container.destroy();onClose();});
container.add(okHit);
container.add(this.add.text(CX,CY+86,"✓ OK",{fontSize:"14px",color:"#0f172a",fontStyle:"bold"}).setOrigin(0.5));
}

updateBars(){
const p=GameStore.player;
this.drawHpBar(this.pHpBar,HERO_X,CY+25,188,20,p.stats.hp,p.stats.maxHp,0x22c55e);
this.pHpText.setText(`❤️ ${p.stats.hp}/${p.stats.maxHp}`);
this.pAtkText.setText(`⚔ ${p.stats.atk}`);
this.pLvText.setText(`Lv.${p.level}`);
if(this.enemy){
this.drawHpBar(this.eHpBar,ENEMY_X,CY+25,188,20,this.enemy.hp,this.enemy.maxHp,0xef4444);
this.eHpText.setText(`❤️ ${this.enemy.hp}/${this.enemy.maxHp}`);
this.eNameText.setText(this.enemy.isBoss?`👑 ${this.enemy.name}`:this.enemy.name);
this.eAtkText.setText(`⚔ ${this.enemy.atk}`);
}
}

addLog(line){
this.log.push(line);
if(this.log.length>7)this.log.shift();
this.logText.setText(this.log.join("\n"));
}

stopCombat(){
if(this.pAtkEv)this.pAtkEv.remove(false);
if(this.eAtkEv)this.eAtkEv.remove(false);
if(this.drainEv)this.drainEv.remove(false);
this.pAtkEv=null;
this.eAtkEv=null;
this.drainEv=null;
}

cleanupCombat(){
this.stopCombat();
if(this.toastScroller?.destroy)this.toastScroller.destroy();
}
}
