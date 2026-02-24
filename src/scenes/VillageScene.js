// @file VillageScene.js - Hub centrale: 7 destinazioni radiali + skill tree + gilde
import{GAME_WIDTH,GAME_HEIGHT,CLASSES}from"../config.js";
import{SWORDS,STAVES,BOWS,HELMETS,BRACERS,BOOTS,CONSUMABLES,ACCESSORY_RINGS,ACCESSORY_CHARMS,ALL_GEAR}from"../data/items.js";
import{ALL_PETS,isPetUnlocked,calcPetBonuses}from"../data/pets.js";
import{ensureGachaState,rollPetSummon,getPetRank,upgradePetRank}from"../data/gacha.js";
import{PLAYER_TRAINING_CONFIG,pickPlayerTrainingEvent,INTERRUPT_CHANCE}from"../data/trainingEvents.js";
import{GAME_EVENTS}from"../data/gameEvents.js";
import{createToastScroller}from"../render/toastScroller.js";
import{stageBE}from"../core/formulas.js";
import{recalcStats,canRebirth}from"../core/player.js";
import{calcRebirthRewards}from"../core/progression.js";
import{addItem,equipItem,unequipItem,useConsumable}from"../core/inventory.js";
import{drawBar}from"../render/textures.js";
import{hasTexture,getClassTextureKey,getItemTextureKey,getRaceTextureKey}from"../render/assetLoader.js";
import{COLORS,FONT_STYLES,drawFantasyPanel,addFantasyText,drawFantasyButton}from"../render/fantasyUI.js";
import{FORGE_CATEGORIES,SUBCATEGORY_LABELS,TIER_COLORS,drawCategoryTabs,drawSubcategoryBar,drawItemCell,drawItemGrid,drawItemDetail}from"../render/forgeUI.js";
import{openSkillTreeModal}from"../render/skillTreeUI.js";
import{openGuildModal}from"../render/guildUI.js";
import{createVillage3DController}from"../render/village3d.js";
import ModalManager from"../ui/modalManager.js";
import GameStore from"../core/store.js";
const CX=GAME_WIDTH/2,CY=GAME_HEIGHT/2;
const LOCATIONS=[
{id:"skills",name:"Classi",x:CX-304,y:CY-134,color:0xef4444,icon:"📖",assetKey:"adv-zoneSkills",landmarkKey:"adv-villageBanner"},
{id:"forest",name:"Foresta",x:CX+300,y:CY-150,color:0x22c55e,icon:"🌲",assetKey:"adv-zoneForest",landmarkKey:"adv-villageTreeTall"},
{id:"training",name:"Allenamento",x:CX+294,y:CY+24,color:0xf59e0b,icon:"⚔️",assetKey:"adv-zoneTraining",landmarkKey:"adv-villageAnvil"},
{id:"pets",name:"Famigli",x:CX+178,y:CY+198,color:0xe879f9,icon:"🐾",assetKey:"adv-zonePets",landmarkKey:"adv-villageTent"},
{id:"forge",name:"Forgia",x:CX-34,y:CY+252,color:0x3b82f6,icon:"🔨",assetKey:"adv-zoneForge",landmarkKey:"adv-villageWheel"},
{id:"guilds",name:"Gilde",x:CX-244,y:CY+154,color:0xfbbf24,icon:"🏛️",assetKey:"adv-zoneGuilds",landmarkKey:"adv-villageWindmill"},
{id:"events",name:"Eventi",x:CX-316,y:CY+8,color:0xa855f7,icon:"✨",assetKey:"adv-zoneEvents",landmarkKey:"adv-villageStall"}
];
const HERO_START_X=CX;
const HERO_START_Y=CY+48;
const DRESSING_SEED=1337;

// Mapping sottocategorie -> array items
const SUBCAT_ITEMS = {
    consumable: CONSUMABLES,
    sword: SWORDS,
    staff: STAVES,
    bow: BOWS,
    helmet: HELMETS,
    bracers: BRACERS,
    boots: BOOTS,
    ring: ACCESSORY_RINGS,
    charm: ACCESSORY_CHARMS
};

function createSeededRandom(seed){
let t=seed>>>0;
return()=>{
t+=0x6D2B79F5;
let x=Math.imul(t^t>>>15,1|t);
x^=x+Math.imul(x^x>>>7,61|x);
return((x^x>>>14)>>>0)/4294967296;
};
}
export default class VillageScene extends Phaser.Scene{
constructor(){
super("VillageScene");
this.modal=null;
this.heroSprite=null;
this.heroActor=null;
this.heroAura=null;
this.heroRing=null;
this.heroIdleTween=null;
this.heroRunTween=null;
this.heroTiltTween=null;
this.heroTravelTween=null;
this.heroDustTimer=null;
this.isHeroMoving=false;
this.locationNodes=new Map();
this.worldInteractive=new Set();
this.trainingTickEvent=null;
this.trainingHudTick=0;
this.village3d=null;
this.prefer3DVillage=true;
this.modalManager=null;
this.heroVisualSignature="";
this.nextHeroSyncAt=0;
}
create(){
if(GameStore.player){
ensureGachaState(GameStore.player);
if(!GameStore.player.pets)GameStore.player.pets={owned:GameStore.player.ownedPets||[],equipped:GameStore.player.equippedPets||[],ranks:{},shards:0};
GameStore.player.ownedPets=GameStore.player.pets.owned;
GameStore.player.equippedPets=GameStore.player.pets.equipped;
}
this.cameras.main.setBackgroundColor("rgba(0,0,0,0)");
this.cameras.main.roundPixels=true;
this.input.topOnly=true;
this.modalManager=new ModalManager(this,{modalDepth:1000,onLockChange:(locked)=>this.setWorldLocked(locked)});
this.drawBackground();
this.drawRoads();
this.drawVillageSetDress();
this.drawLocations();
this.drawHero();
this.drawStatsPanel();
this.drawTopBar();
this.toastScroller=createToastScroller(this,50);
this.showOffline();
this.setupVillage3D();
this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>this.cleanupTransientEvents());
}
registerWorldInteractive(target){
if(target)this.worldInteractive.add(target);
return target;
}
setWorldLocked(locked){
this.worldInteractive.forEach((target)=>{
if(!target||!target.input)return;
target.input.enabled=!locked;
});
}
drawBackground(){
const g=this.add.graphics();
if(hasTexture(this,"bg-village")){
this.add.image(CX,CY,"bg-village").setDisplaySize(GAME_WIDTH,GAME_HEIGHT).setAlpha(this.prefer3DVillage?0.2:0.64);
}
if(this.prefer3DVillage){
// nessun overlay centrale; solo leggere strisce top/bottom per HUD
g.fillStyle(0x0b1220,0.35);
g.fillRect(0,0,GAME_WIDTH,52);
g.fillStyle(0x0b1220,0.28);
g.fillRect(0,GAME_HEIGHT-60,GAME_WIDTH,60);
return;
}
g.fillGradientStyle(0x081118,0x10212f,0x17354b,0x0d1825,1);
g.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
g.fillStyle(0x061018,0.36);
g.fillRect(0,0,GAME_WIDTH,58);
g.fillStyle(0x061018,0.28);
g.fillRect(0,GAME_HEIGHT-66,GAME_WIDTH,66);

for(let i=0;i<26;i++){
const x=Math.random()*GAME_WIDTH;
const y=Phaser.Math.Between(26,280);
g.fillStyle(0xbfdbfe,Phaser.Math.FloatBetween(0.05,0.18));
const size=Phaser.Math.FloatBetween(1.1,2.8);
g.fillRect(x-size*0.5,y-size*0.5,size,size);
}

g.fillStyle(0x173d2f,0.52);
g.fillRoundedRect(CX-460,CY-166,920,472,56);
g.lineStyle(2,0x86efac,0.2);
g.strokeRoundedRect(CX-460,CY-166,920,472,56);
g.fillStyle(0x214b39,0.38);
g.fillRoundedRect(CX-312,CY-84,624,318,42);

if(hasTexture(this,"adv-villageGroundLarge")){
for(let i=0;i<7;i++){
for(let j=0;j<3;j++){
const tile=this.add.image(CX-360+i*120,CY-10+j*88,"adv-villageGroundLarge")
.setDisplaySize(120,88)
.setAlpha(0.2)
.setDepth(1);
tile.setTint(0xd9f99d);
}
}
}
}
drawRoads(){
if(this.prefer3DVillage)return;
const g=this.add.graphics();
g.fillStyle(0x0b1720,0.62);
g.fillRoundedRect(HERO_START_X-62,HERO_START_Y-52,124,108,18);
g.lineStyle(2,0xfbbf24,0.35);
g.strokeRoundedRect(HERO_START_X-62,HERO_START_Y-52,124,108,18);
LOCATIONS.forEach(loc=>{
const midX=(HERO_START_X+loc.x)/2;
const midY=(HERO_START_Y+loc.y)/2+Phaser.Math.Between(-24,24);
const path=new Phaser.Curves.Path(HERO_START_X,HERO_START_Y+8);
path.quadraticBezierTo(midX,midY,loc.x,loc.y+26);
g.lineStyle(15,0x101826,0.8);
path.draw(g,48);
g.lineStyle(3,loc.color,0.36);
path.draw(g,48);
for(let i=0;i<4;i++){
const point=path.getPoint((i+1)/5);
g.fillStyle(0xe2e8f0,0.14);
g.fillRect(point.x-1,point.y-1,3,3);
}
});
}
drawVillageSetDress(){
if(this.prefer3DVillage)return;
const decorationLayer=this.add.container(0,0).setDepth(3);
const rand=createSeededRandom(DRESSING_SEED);
const scenery=[
{key:"adv-villageFountain",x:CX+6,y:CY+32,w:152,h:152,a:0.98},
{key:"adv-villageStall",x:CX-214,y:CY-22,w:126,h:126,a:0.94},
{key:"adv-villageStall",x:CX+222,y:CY-24,w:120,h:120,a:0.94},
{key:"adv-villageTent",x:CX+164,y:CY+152,w:114,h:114,a:0.92},
{key:"adv-villageWindmill",x:CX-258,y:CY+122,w:122,h:122,a:0.92},
{key:"adv-villageAnvil",x:CX+276,y:CY+20,w:92,h:92,a:0.95},
{key:"adv-villageWheel",x:CX-28,y:CY+210,w:78,h:78,a:0.95},
{key:"adv-villageBanner",x:CX-292,y:CY-90,w:84,h:84,a:0.92},
{key:"adv-villageTree",x:CX-350,y:CY-146,w:122,h:140,a:0.9},
{key:"adv-villageTreeTall",x:CX+350,y:CY-164,w:126,h:148,a:0.9},
{key:"adv-villageTree",x:CX+76,y:CY-194,w:108,h:132,a:0.88},
{key:"adv-villageRock",x:CX-110,y:CY+194,w:92,h:68,a:0.85},
{key:"adv-villageSign",x:CX+30,y:CY+178,w:74,h:74,a:0.9}
];
scenery.forEach(item=>{
if(!hasTexture(this,item.key))return;
const sprite=this.add.image(item.x,item.y,item.key).setDisplaySize(item.w,item.h).setAlpha(item.a);
decorationLayer.add(sprite);
});

const borderPoints=[
{x:120,y:110},{x:220,y:96},{x:360,y:92},{x:540,y:88},{x:740,y:88},{x:930,y:95},{x:1080,y:105},{x:1160,y:130},
{x:1180,y:560},{x:1060,y:610},{x:900,y:622},{x:720,y:630},{x:530,y:626},{x:350,y:620},{x:190,y:604},{x:100,y:560}
];
const fillerKeys=["adv-villageTree","adv-villageTreeTall","adv-villageRock","adv-villageSign","adv-villageTent","adv-villageStall"];
for(let i=0;i<borderPoints.length;i++){
const point=borderPoints[i];
const key=fillerKeys[Math.floor(rand()*fillerKeys.length)];
if(!hasTexture(this,key))continue;
const scale=0.6+rand()*0.55;
const width=Math.round(48+scale*62);
const height=Math.round(46+scale*74);
const x=Math.round(point.x+(rand()-0.5)*34);
const y=Math.round(point.y+(rand()-0.5)*28);
const sprite=this.add.image(x,y,key)
.setDisplaySize(width,height)
.setAlpha(0.26+rand()*0.38)
.setDepth(2+Math.floor(rand()*2));
if(rand()>0.5)sprite.setFlipX(true);
decorationLayer.add(sprite);
}

LOCATIONS.forEach((loc,index)=>{
const propKey=index%2===0?"adv-villageRock":"adv-villageSign";
if(!hasTexture(this,propKey))return;
const px=Math.round(loc.x+(rand()-0.5)*58);
const py=Math.round(loc.y+60+rand()*28);
const size=Math.round(42+rand()*36);
const prop=this.add.image(px,py,propKey).setDisplaySize(size,size).setAlpha(0.62).setDepth(5);
decorationLayer.add(prop);
});

const ambient=[
{x:CX-186,y:CY+88,r:40,a:0.16,c:0x34d399},
{x:CX+202,y:CY+84,r:38,a:0.14,c:0x818cf8},
{x:CX+4,y:CY+16,r:54,a:0.2,c:0xfbbf24}
];
ambient.forEach(f=>{
const glow=this.add.rectangle(f.x,f.y,f.r*1.4,f.r*1.4,f.c,f.a).setDepth(2).setAngle(45);
this.tweens.add({targets:glow,alpha:f.a*0.35,scaleX:1.12,scaleY:1.12,duration:1800,yoyo:true,repeat:-1,ease:"Sine.easeInOut"});
});
}
drawLocations(){
if(this.prefer3DVillage){
    this.draw3DLocationLabels();
    return;
}
LOCATIONS.forEach(loc=>{
const node=this.add.container(loc.x,loc.y).setDepth(10);
const ring=this.add.rectangle(0,-8,126,90,0x0b1020,0.76).setStrokeStyle(2,loc.color,0.88);
const inner=this.add.rectangle(0,4,110,70,0x131c2f,0.82).setStrokeStyle(1,0x334155,0.7);
const floor=this.add.rectangle(0,34,124,18,0x030712,0.45).setStrokeStyle(1,0x1f2937,0.6);
let icon=null;
if(loc.assetKey&&hasTexture(this,loc.assetKey)){
    icon=this.add.image(0,-8,loc.assetKey).setDisplaySize(66,66).setAlpha(0.95);
}else{
    icon=addFantasyText(this,0,-6,loc.icon,{fontSize:"30px"}).setOrigin(0.5);
}
const badge=loc.landmarkKey&&hasTexture(this,loc.landmarkKey)
?this.add.image(47,-30,loc.landmarkKey).setDisplaySize(26,26).setAlpha(0.95)
:this.add.rectangle(47,-30,24,24,loc.color,0.9).setStrokeStyle(1,0x0f172a,0.8);
const labelPlate=this.add.rectangle(0,52,136,24,0x020617,0.72).setStrokeStyle(1,loc.color,0.74);
const label=addFantasyText(this,0,52,loc.name,{...FONT_STYLES.small,fontStyle:"bold",color:"#f8fafc"}).setOrigin(0.5);
const hit=this.add.rectangle(0,8,140,92,0x000000,0).setInteractive({useHandCursor:true});
this.registerWorldInteractive(hit);
node.add([ring,inner,floor,icon,badge,labelPlate,label,hit]);
this.locationNodes.set(loc.id,{node,ring,inner,icon,label});

this.tweens.add({
targets:[icon,badge],
y:"-=4",
duration:Phaser.Math.Between(1500,2200),
yoyo:true,
repeat:-1,
ease:"Sine.easeInOut",
delay:Phaser.Math.Between(0,260)
});

hit.on("pointerover",()=>{
    if(this.isHeroMoving)return;
    this.tweens.add({targets:[ring,inner,icon,labelPlate,badge],scale:1.06,duration:130,ease:"Quad.Out"});
    ring.setStrokeStyle(4,COLORS.borderGold,1);
});
hit.on("pointerout",()=>{
    this.tweens.add({targets:[ring,inner,icon,labelPlate,badge],scale:1,duration:130,ease:"Quad.Out"});
    ring.setStrokeStyle(2,loc.color,0.88);
});
hit.on("pointerdown",()=>this.goTo(loc.id));
});
}

draw3DLocationLabels(){
    const atlasKey="ui-kenney";
    const bannerFrame="banner_modernimg.png";
    this.locationNodes.clear();
    this.locationLabels=this.add.container(0,0).setDepth(40);
    LOCATIONS.forEach(loc=>{
        const cont=this.add.container(0,0);
        const banner=this.add.image(0,0,atlasKey,bannerFrame).setDisplaySize(146,46).setAlpha(0.95);
        const label=addFantasyText(this,0,-4,loc.name,{...FONT_STYLES.body,fontStyle:"bold",color:"#f8fafc"}).setOrigin(0.5);
const hit=this.add.rectangle(0,0,150,48,0x000000,0).setInteractive({useHandCursor:true});
this.registerWorldInteractive(hit);
cont.add([banner,label,hit]);
        this.locationLabels.add(cont);
        this.locationNodes.set(loc.id,{node:cont,label});
        hit.on("pointerover",()=>{
            this.tweens.add({targets:banner,scale:1.04,duration:120,ease:"Quad.Out"});
        });
        hit.on("pointerout",()=>{
            this.tweens.add({targets:banner,scale:1,duration:120,ease:"Quad.Out"});
        });
        hit.on("pointerdown",()=>this.goTo(loc.id));
    });
    // aggiornamento posizione ogni frame
    this.events.on(Phaser.Scenes.Events.UPDATE,this.update3DLabels,this);
}

update3DLabels(){
    if(!this.village3d||!this.locationLabels)return;
    this.sync3DHeroAppearance();
    const width=this.scale.gameSize.width;
    const height=this.scale.gameSize.height;
    LOCATIONS.forEach((loc,idx)=>{
        const entry=this.locationNodes.get(loc.id);
        const anchor=this.village3d.getWorldAnchor(loc.id);
        if(!entry||!anchor)return;
        const screen=this.village3d.projectToScreen({x:anchor.x,y:anchor.y+1.6,z:anchor.z});
        if(!screen||!screen.visible){
            entry.node.setVisible(false);
            return;
        }
        entry.node.setVisible(true);
        entry.node.x=(screen.x/this.village3d.renderer.domElement.clientWidth)*width;
        entry.node.y=(screen.y/this.village3d.renderer.domElement.clientHeight)*height-20;
    });
}
sync3DHeroAppearance(){
    const now=this.time.now||0;
    if(now<this.nextHeroSyncAt)return;
    this.nextHeroSyncAt=now+900;
    const p=GameStore.player||{};
    const signature=`${p.raceId||"human"}:${p.classId||p.subclassId||"warrior"}`;
    if(signature===this.heroVisualSignature)return;
    this.heroVisualSignature=signature;
    if(this.village3d?.ready&&typeof this.village3d.setHeroAppearance==="function"){
        this.village3d.setHeroAppearance({raceId:p.raceId||"human",classId:p.classId||p.subclassId||"warrior"});
    }
}
drawHero(){
const p=GameStore.player;
this.heroActor=this.add.container(HERO_START_X,HERO_START_Y).setDepth(30);
const shadow=this.add.rectangle(0,14,52,14,0x000000,0.44).setAngle(-6);
this.heroAura=this.add.rectangle(0,-8,56,56,0x4ade80,0.12).setStrokeStyle(1,0x4ade80,0.3);
const raceTextureKey=getRaceTextureKey(p.raceId||"human");
const heroTexture=hasTexture(this,raceTextureKey)?raceTextureKey:getClassTextureKey(p.classId||p.subclassId||"warrior");
this.heroRing=this.add.rectangle(0,-16,74,74,0x1f2937,0.5).setStrokeStyle(2,0x4ade80,0.68);
this.heroSprite=this.add.image(0,-20,heroTexture).setDisplaySize(68,68);
const meta=addFantasyText(this,0,26,`Lv.${p.level} ${p.raceName}`,{...FONT_STYLES.small,fontStyle:"bold",color:"#f8fafc"}).setOrigin(0.5);
const cls=addFantasyText(this,0,42,p.className,{...FONT_STYLES.small,fontSize:"10px",color:"#cbd5e1"}).setOrigin(0.5);
this.heroActor.add([shadow,this.heroAura,this.heroRing,this.heroSprite,meta,cls]);
this.heroSprite.setInteractive({useHandCursor:true}).on("pointerdown",()=>this.toggleStatsPanel());
this.registerWorldInteractive(this.heroSprite);
this.heroIdleTween=this.tweens.add({
targets:[this.heroAura,this.heroSprite,this.heroRing],
y:"-=3",
duration:900,
yoyo:true,
repeat:-1,
ease:"Sine.easeInOut"
});
}
startHeroTravel(id){
const loc=LOCATIONS.find((entry)=>entry.id===id);
if(!loc){this.enterLocation(id);return;}
if(this.isHeroMoving)return;
if(this.village3d?.ready){
this.isHeroMoving=true;
this.stopHeroMovement(false);
const moved=this.village3d.moveHeroTo(id,()=>{
this.isHeroMoving=false;
this.time.delayedCall(120,()=>this.enterLocation(id));
});
if(moved)return;
this.isHeroMoving=false;
}
const targetX=loc.x;
const targetY=loc.y+42;
this.isHeroMoving=true;
this.stopHeroMovement(false);
this.heroSprite.setFlipX(targetX<this.heroActor.x);
this.heroRunTween=this.tweens.add({
targets:this.heroSprite,
y:-14,
duration:120,
yoyo:true,
repeat:-1,
ease:"Sine.easeInOut"
});
this.heroTiltTween=this.tweens.add({
targets:this.heroSprite,
angle:{from:-5,to:5},
duration:140,
yoyo:true,
repeat:-1,
ease:"Sine.easeInOut"
});
this.heroDustTimer=this.time.addEvent({
delay:95,
loop:true,
callback:()=>{
    const size=Phaser.Math.Between(3,6);
    const dust=this.add.rectangle(this.heroActor.x+Phaser.Math.Between(-8,8),this.heroActor.y+8,size,size,0xd1d5db,0.35).setDepth(20).setAngle(Phaser.Math.Between(-18,18));
    this.tweens.add({targets:dust,alpha:0,scaleX:1.9,scaleY:1.9,y:this.heroActor.y+18,duration:260,onComplete:()=>dust.destroy()});
}
});
const dist=Phaser.Math.Distance.Between(this.heroActor.x,this.heroActor.y,targetX,targetY);
const duration=Phaser.Math.Clamp(dist*3.4,320,1200);
this.heroTravelTween=this.tweens.add({
targets:this.heroActor,
x:targetX,
y:targetY,
duration,
ease:"Sine.easeInOut",
onUpdate:()=>{
    this.heroSprite.setFlipX(targetX<this.heroActor.x);
},
onComplete:()=>{
    this.stopHeroMovement(true);
    this.isHeroMoving=false;
    this.time.delayedCall(120,()=>this.enterLocation(id));
}
});
}
stopHeroMovement(resumeIdle=true){
if(this.village3d?.ready)this.village3d.cancelHeroMove();
if(this.heroIdleTween)this.heroIdleTween.stop();
if(this.heroRunTween)this.heroRunTween.stop();
if(this.heroTiltTween)this.heroTiltTween.stop();
if(this.heroTravelTween)this.heroTravelTween.stop();
if(this.heroDustTimer){
this.heroDustTimer.remove(false);
this.heroDustTimer=null;
}
if(this.heroSprite)this.heroSprite.y=-20;
if(this.heroSprite)this.heroSprite.angle=0;
if(this.heroAura)this.heroAura.y=-8;
if(this.heroRing)this.heroRing.y=-16;
if(resumeIdle&&this.heroActor&&this.sys?.isActive()){
this.heroIdleTween=this.tweens.add({
targets:[this.heroAura,this.heroRing,this.heroSprite],
y:"-=3",
duration:860,
yoyo:true,
repeat:-1,
ease:"Sine.easeInOut"
});
}
}
drawStatsPanel(){
const p=GameStore.player;
const px=15,py=70,pw=190,ph=178;
this.statsPanel=this.add.container(0,0);
// Pannello Kenney
const panel=this.add.image(px+pw/2,py+ph/2,"ui-kenney","panel_brownimg.png").setDisplaySize(pw,ph).setAlpha(0.94);
const lines=[
`❤️ HP: ${p.stats.hp}/${p.stats.maxHp}`,
`⚔️ ATK: ${p.stats.atk}`,
`🎯 Crit: ${(p.stats.critChance*100).toFixed(0)}%`,
`💥 CritDmg: ${(p.stats.critDamage*100).toFixed(0)}%`,
`💰 Oro: ${p.gold}`,
`⭐ BE: ${p.be}`,
`📈 Stage: ${p.currentStage}/${p.maxStage}`
];
const txt=addFantasyText(this,px+12,py+12,lines.join("\n"),{
    ...FONT_STYLES.small,
    lineSpacing:4
});
// HP Bar fantasy
const hpW=pw-28,hpH=18;
const hpBg=this.add.image(px+pw/2,py+ph-18,"ui-kenney","progress_green_borderimg.png").setDisplaySize(hpW,hpH);
const hpFillFrac=Math.max(0,Math.min(1,p.stats.hp/p.stats.maxHp));
const hpFill=this.add.image(px+pw/2 - (hpW/2)+(hpW*hpFillFrac/2),py+ph-18,"ui-kenney","progress_greenimg.png").setDisplaySize(hpW*hpFillFrac,hpH-4);
this.statsPanel.add([panel,txt,hpBg,hpFill]);
this.statsPanel.setVisible(false);
this.statsPanel.setDepth(50);
}
toggleStatsPanel(){
if(this.statsPanel)this.statsPanel.setVisible(!this.statsPanel.visible);
}
drawTopBar(){
const p=GameStore.player;
// Top bar Kenney
const top=this.add.image(GAME_WIDTH/2,28,"ui-kenney","panel_brownimg.png").setDisplaySize(GAME_WIDTH-16,44).setAlpha(0.95);
// Nome personaggio
addFantasyText(this,20,16,`🎮 ${p.raceName} ${p.className}`,{
    ...FONT_STYLES.body,
    fontStyle:'bold'
});
addFantasyText(this,300,16,`💠 ${p.gacha?.soulSigils||0}`,{
    ...FONT_STYLES.small,
    color:"#fbbf24"
});
// XP bar fantasy
const xpPct=p.xp/p.xpToNext;
const xpBg=this.add.image(CX,26,"ui-kenney","progress_white_borderimg.png").setDisplaySize(320,14);
const xpFill=this.add.image(CX-160+320*xpPct/2,26,"ui-kenney","progress_greenimg.png").setDisplaySize(320*xpPct,10);
addFantasyText(this,CX,25,`XP ${p.xp}/${p.xpToNext}`,{
    ...FONT_STYLES.small,
    fontSize:'10px'
}).setOrigin(0.5);
// Stage selector fantasy
const stagePanel=this.add.image(GAME_WIDTH-100,26,"ui-kenney","panel_border_brownimg.png").setDisplaySize(180,32).setAlpha(0.98);
this.stageText=addFantasyText(this,GAME_WIDTH-100,28,`Stage ${GameStore.selectedStage}`,{
    ...FONT_STYLES.body,
    color:COLORS.successHex,
    fontStyle:'bold'
}).setOrigin(0.5);
const less=addFantasyText(this,GAME_WIDTH-170,28,"◀",{fontSize:"14px",color:COLORS.textMutedHex}).setOrigin(0.5).setInteractive({useHandCursor:true});
const more=addFantasyText(this,GAME_WIDTH-30,28,"▶",{fontSize:"14px",color:COLORS.textMutedHex}).setOrigin(0.5).setInteractive({useHandCursor:true});
less.on("pointerdown",()=>{GameStore.selectedStage=Math.max(1,GameStore.selectedStage-1);this.stageText.setText(`Stage ${GameStore.selectedStage}`);});
more.on("pointerdown",()=>{GameStore.selectedStage=Math.min(p.maxStage,GameStore.selectedStage+1);this.stageText.setText(`Stage ${GameStore.selectedStage}`);});
// Auto button fantasy
const autoBtn=drawFantasyButton(this,GAME_WIDTH-100,GAME_HEIGHT-25,120,30,
    GameStore.autoplay?"AUTO ON":"AUTO OFF",
    ()=>{
        GameStore.autoplay=!GameStore.autoplay;
        GameStore.save();
        this.scene.restart();
    },
    {color:GameStore.autoplay?COLORS.success:COLORS.panelMedium,borderColor:COLORS.heroGreen}
);
// Ascension button fantasy
const ascBtn=drawFantasyButton(this,GAME_WIDTH-100,GAME_HEIGHT-60,120,26,
    "⭐ Rinascita",
    ()=>this.openAscension(),
    {color:0x7c3aed,borderColor:0xa855f7}
);
// Save/Load TOML buttons
const saveBtn=drawFantasyButton(this,100,GAME_HEIGHT-25,90,26,
    "💾 Esporta",
    ()=>{GameStore.exportToml();this.toastScroller?.add("📄 Salvataggio TOML scaricato!");},
    {color:COLORS.panelMedium,borderColor:COLORS.gold,fontSize:"11px"}
);
const loadBtn=drawFantasyButton(this,100,GAME_HEIGHT-55,90,26,
    "📂 Importa",
    ()=>this.openImportDialog(),
    {color:COLORS.panelMedium,borderColor:COLORS.blue,fontSize:"11px"}
);
}
showOffline(){
if(GameStore.pendingOffline){
const p=GameStore.pendingOffline;
// Box fantasy per notifica offline
const boxG = this.add.graphics();
boxG.fillStyle(COLORS.panelDark,0.95);
boxG.fillRoundedRect(CX-210,60,420,50,6);
boxG.lineStyle(2,COLORS.gold,0.9);
boxG.strokeRoundedRect(CX-210,60,420,50,6);
const txt=addFantasyText(this,CX,85,`⏰ Offline ${p.mins}m: +${p.xpGain} XP, +${p.goldGain} Oro`,{
    ...FONT_STYLES.body,
    color:COLORS.goldHex
}).setOrigin(0.5);
const extra=addFantasyText(this,CX,102,`+${p.soulSigilsGain||0} Sigilli | +${p.petShardsGain||0} Pet Shards`,{
    ...FONT_STYLES.small,
    color:"#a7f3d0"
}).setOrigin(0.5);
GameStore.pendingOffline=null;
this.time.delayedCall(4500,()=>{boxG.destroy();txt.destroy();extra.destroy();});
}
}
async setupVillage3D(){
const controller=await createVillage3DController(this);
if(!controller){
if(this.prefer3DVillage){
this.prefer3DVillage=false;
this.scene.restart();
}
return;
}
this.prefer3DVillage=true;
this.village3d=controller;
if(this.heroActor)this.heroActor.setVisible(false);
this.heroVisualSignature="";
this.sync3DHeroAppearance();
}
goTo(id){
this.startHeroTravel(id);
}
enterLocation(id){
switch(id){
case"forest":this.scene.start("ForestScene",{stage:GameStore.selectedStage});break;
case"training":this.openTraining();break;
case"pets":this.openPetShelter();break;
case"forge":this.openForge();break;
case"guilds":this.openGuilds();break;
case"events":this.openEvents();break;
case"skills":this.openSkills();break;
}
}
cleanupTransientEvents(){
this.closeModal();
this.stopTrainingTimer();
this.stopHeroMovement(false);
if(this.village3d){
this.village3d.destroy();
this.village3d=null;
}
this.events.off(Phaser.Scenes.Events.UPDATE,this.update3DLabels,this);
if(this.toastScroller?.destroy)this.toastScroller.destroy();
this.worldInteractive.clear();
}
stopTrainingTimer(){
if(this.trainingTickEvent){
this.trainingTickEvent.remove(false);
this.trainingTickEvent=null;
}
if(this.trainingState)this.trainingState.timer=null;
}
closeModal(){
this.stopTrainingTimer();
if(this.modalManager?.isOpen()){
this.modalManager.closeModal();
this.modal=null;
this.forgeState=null;
return;
}
if(this.modal){
const current=this.modal;
this.modal=null;
if(!current.destroyed)current.destroy(true);
}
this.setWorldLocked(false);
this.forgeState=null;
}
createModal(title,w,h){
this.closeModal();
if(!this.modalManager){
const c=this.add.container(0,0).setDepth(1000);
const bg=this.add.rectangle(0,0,GAME_WIDTH,GAME_HEIGHT,0x000000,0.75).setOrigin(0).setInteractive();
c.add(bg);
this.modal=c;
this.setWorldLocked(true);
return c;
}
const c=this.modalManager.openModal("village-modal",{title,width:w,height:h});
this.modal=c;
return c;
}
openTraining(){
const p=GameStore.player;
const c=this.createModal("⚔️ Campo di Allenamento",650,450);
this.trainingState={stat:null,progress:0,interrupted:false,interruptMsg:"",timer:null,autoCount:1,remaining:0,interruptPause:0,lastUiSync:0};
this.trainingContent=this.add.container(0,0);
c.add(this.trainingContent);
this.renderTraining();
}
renderTraining(){
this.trainingContent.removeAll(true);
const p=GameStore.player;
const state=this.trainingState;
const cfg=PLAYER_TRAINING_CONFIG;
const modalY=CY-200;
// Sottotitolo centrato
this.trainingContent.add(addFantasyText(this,CX,modalY+60,"Scegli cosa allenare - 10 sec per +1 punto",{...FONT_STYLES.small,color:"#9ca3af"}).setOrigin(0.5));
// Stats addestrabili
const stats=[
{key:"atk",label:"⚔️ ATK",val:p.training?.atk||0,bonus:"+1 ATK"},
{key:"hp",label:"❤️ HP",val:p.training?.hp||0,bonus:"+10 HP"},
{key:"critChance",label:"🎯 Crit%",val:p.training?.critChance||0,bonus:"+1% Crit"},
{key:"critDamage",label:"💥 CritDmg",val:p.training?.critDamage||0,bonus:"+2% CritDmg"}
];
const btnW=130;const btnH=85;const gap=12;
const totalW=btnW*4+gap*3;
const startX=CX-totalW/2;
stats.forEach((s,i)=>{
const x=startX+i*(btnW+gap);const y=modalY+90;
const active=state.stat===s.key;
const g=this.add.graphics();
g.fillStyle(active?0x2d5a27:COLORS.panelMedium,0.9);
g.fillRoundedRect(x,y,btnW,btnH,6);
g.lineStyle(2,active?0x4ade80:COLORS.borderBrown,active?1:0.6);
g.strokeRoundedRect(x,y,btnW,btnH,6);
this.trainingContent.add(g);
this.trainingContent.add(addFantasyText(this,x+btnW/2,y+22,s.label,{...FONT_STYLES.body,fontSize:"14px",color:active?"#4ade80":"#e5e7eb"}).setOrigin(0.5));
this.trainingContent.add(addFantasyText(this,x+btnW/2,y+45,`Lv. ${s.val}`,{...FONT_STYLES.small,color:"#9ca3af"}).setOrigin(0.5));
this.trainingContent.add(addFantasyText(this,x+btnW/2,y+65,s.bonus,{fontSize:"11px",color:"#a3e635"}).setOrigin(0.5));
if(!state.stat){
const hit=this.add.rectangle(x+btnW/2,y+btnH/2,btnW,btnH,0,0).setInteractive({useHandCursor:true});
hit.on("pointerdown",()=>{state.stat=s.key;state.progress=0;state.remaining=state.autoCount;this.startTrainingTimer();this.renderTraining();});
this.trainingContent.add(hit);
}
});
// Sezione Auto-training (solo se non in allenamento)
if(!state.stat){
const autoY=modalY+200;
this.trainingContent.add(addFantasyText(this,CX,autoY,"🔄 Auto-Ripetizioni:",{...FONT_STYLES.small,color:"#fbbf24"}).setOrigin(0.5));
// Bottoni -/+
const minusBtn=this.add.rectangle(CX-80,autoY+30,36,30,0x374151,1).setStrokeStyle(1,0x6b7280).setInteractive({useHandCursor:true});
this.trainingContent.add(minusBtn);
this.trainingContent.add(this.add.text(CX-80,autoY+30,"-",{fontSize:"18px",color:"#fff"}).setOrigin(0.5));
minusBtn.on("pointerdown",()=>{state.autoCount=Math.max(1,state.autoCount-1);this.renderTraining();});
const countTxt=this.add.text(CX,autoY+30,`${state.autoCount}x`,{fontSize:"16px",color:"#fff",fontStyle:"bold"}).setOrigin(0.5);
this.trainingContent.add(countTxt);
const plusBtn=this.add.rectangle(CX+80,autoY+30,36,30,0x374151,1).setStrokeStyle(1,0x6b7280).setInteractive({useHandCursor:true});
this.trainingContent.add(plusBtn);
this.trainingContent.add(this.add.text(CX+80,autoY+30,"+",{fontSize:"18px",color:"#fff"}).setOrigin(0.5));
plusBtn.on("pointerdown",()=>{state.autoCount=Math.min(99,state.autoCount+1);this.renderTraining();});
// Quick set buttons
const quickBtns=[5,10,25];
quickBtns.forEach((n,i)=>{
const qx=CX-60+i*60;
const qBtn=this.add.rectangle(qx,autoY+65,50,24,0x1e3a5f,1).setStrokeStyle(1,0x3b82f6).setInteractive({useHandCursor:true});
this.trainingContent.add(qBtn);
this.trainingContent.add(this.add.text(qx,autoY+65,`${n}x`,{fontSize:"11px",color:"#93c5fd"}).setOrigin(0.5));
qBtn.on("pointerdown",()=>{state.autoCount=n;this.renderTraining();});
});
}
// Barra progresso + remaining
if(state.stat){
const barX=CX-200;const barY=modalY+210;const barW=400;const barH=28;
const bg=this.add.graphics();
bg.fillStyle(0x1e293b,1);
bg.fillRoundedRect(barX,barY,barW,barH,4);
this.trainingContent.add(bg);
const pct=state.progress/cfg.timePerPoint;
const fg=this.add.graphics();
fg.fillStyle(0x22c55e,1);
fg.fillRoundedRect(barX+2,barY+2,(barW-4)*pct,barH-4,3);
this.trainingContent.add(fg);
this.trainingContent.add(addFantasyText(this,CX,barY+14,`${Math.floor(pct*100)}%`,{...FONT_STYLES.small,color:"#fff"}).setOrigin(0.5));
// Remaining counter
if(state.remaining>0){
this.trainingContent.add(addFantasyText(this,CX,barY+45,`Rimanenti: ${state.remaining}/${state.autoCount}`,{fontSize:"12px",color:"#fbbf24"}).setOrigin(0.5));
}
// Interruzione
if(state.interrupted&&state.interruptMsg){
this.trainingContent.add(addFantasyText(this,CX,barY+70,state.interruptMsg,{...FONT_STYLES.body,fontSize:"12px",color:"#f59e0b"}).setOrigin(0.5));
}
// Pulsante annulla
const cancelBtn=drawFantasyButton(this,CX,barY+105,120,32,"Annulla",()=>{
this.stopTrainingTimer();
state.stat=null;state.progress=0;state.interrupted=false;state.remaining=0;
this.renderTraining();
},{color:0xef4444});
this.trainingContent.add(cancelBtn);
}
// Stats totali - centrati in basso
const bonusY=modalY+350;
this.trainingContent.add(addFantasyText(this,CX,bonusY,"Bonus Allenamento Totali:",{...FONT_STYLES.small,color:"#fbbf24"}).setOrigin(0.5));
const bonusParts=[];
["atk","hp","critChance","critDamage"].forEach(k=>{
const v=p.training?.[k]||0;if(v===0)return;
const lbl={atk:"ATK",hp:"HP",critChance:"Crit%",critDamage:"CritDmg"}[k];
const val=k.includes("crit")?`+${v}%`:`+${v*(k==="hp"?10:1)}`;
bonusParts.push(`${lbl}: ${val}`);
});
if(bonusParts.length>0){
this.trainingContent.add(addFantasyText(this,CX,bonusY+20,bonusParts.join("  |  "),{fontSize:"11px",color:"#a3e635"}).setOrigin(0.5));
}
}
startTrainingTimer(){
const state=this.trainingState;
const cfg=PLAYER_TRAINING_CONFIG;
const p=GameStore.player;
const tickMs=100;
this.stopTrainingTimer();
state.lastUiSync=0;
this.trainingTickEvent=this.time.addEvent({
delay:tickMs,
loop:true,
callback:()=>{
if(!state.stat)return;
let forceUiRefresh=false;
if(state.interrupted){
state.interruptPause-=tickMs;
if(state.interruptPause<=0){
state.interrupted=false;
state.interruptMsg="";
forceUiRefresh=true;
}
}else{
state.progress+=tickMs;
if(Math.random()<INTERRUPT_CHANCE/50){
const ev=pickPlayerTrainingEvent();
state.interrupted=true;
state.interruptMsg=ev.text;
state.interruptPause=ev.pause*1000;
forceUiRefresh=true;
}
if(state.progress>=cfg.timePerPoint){
if(!p.training)p.training={atk:0,hp:0,critChance:0,critDamage:0};
p.training[state.stat]++;
recalcStats(p,true);
GameStore.save();
state.remaining--;
this.toastScroller?.add(`+1 ${state.stat} allenato!`);
if(state.remaining>0){
state.progress=0;
}else{
this.stopTrainingTimer();
state.stat=null;
state.progress=0;
}
forceUiRefresh=true;
}
}
state.lastUiSync+=tickMs;
if(forceUiRefresh||state.lastUiSync>=250){
state.lastUiSync=0;
this.renderTraining();
}
}
});
state.timer=this.trainingTickEvent;
}
openForge(){
const p=GameStore.player;
ensureGachaState(p);
const c=this.createModal("🏪 Mercato e Forgia",760,500);

// Preserva stato esistente o crea nuovo
if(!this.forgeState) {
    this.forgeState = {
        mode:'market',
        category: 'weapons',
        subcategory: 'sword',
        selectedItem: null,
        offerSeed:Date.now()
    };
}
// Resetta solo selectedItem dopo acquisto
this.forgeState.selectedItem = null;

// Oro display
const goldText = addFantasyText(this, CX-340, CY-195, `💰 Oro: ${p.gold}`, {
    ...FONT_STYLES.body,
    color: COLORS.goldHex
});
c.add(goldText);

// Container per contenuto dinamico
this.forgeContent = this.add.container(0, 0);
c.add(this.forgeContent);

// Render iniziale
this.renderForgeContent();
}

renderForgeContent(){
// Pulisci contenuto precedente
this.forgeContent.removeAll(true);
const p = GameStore.player;
const state = this.forgeState;

const modeTabs=[
{id:"market",label:"Mercato"},
{id:"forge",label:"Forgia"},
{id:"petGacha",label:"Gacha Pet"},
{id:"blackMarket",label:"Mercante Nero"}
];
modeTabs.forEach((tab,i)=>{
    const active=state.mode===tab.id;
    const x=CX-340+i*170;
    const g=this.add.graphics();
    g.fillStyle(active?COLORS.panelLight:COLORS.panelDark,0.9);
    g.fillRoundedRect(x,CY-178,160,30,5);
    g.lineStyle(2,active?COLORS.gold:COLORS.borderBrown,active?1:0.6);
    g.strokeRoundedRect(x,CY-178,160,30,5);
    this.forgeContent.add(g);
    this.forgeContent.add(addFantasyText(this,x+80,CY-163,tab.label,{...FONT_STYLES.small,color:active?"#fbbf24":"#9ca3af"}).setOrigin(0.5));
    const hit=this.add.rectangle(x+80,CY-163,160,30,0,0).setInteractive({useHandCursor:true});
    hit.on("pointerdown",()=>{state.mode=tab.id;state.selectedItem=null;this.renderForgeContent();});
    this.forgeContent.add(hit);
});

if(state.mode==="petGacha"){
    const gacha=p.gacha;
    this.forgeContent.add(addFantasyText(this,CX-330,CY-128,`💠 Soul Sigils: ${gacha.soulSigils}`,{...FONT_STYLES.body,color:"#fbbf24"}));
    this.forgeContent.add(addFantasyText(this,CX-330,CY-105,`Pity Epic+: ${gacha.pityEpic}/30 | Legendary: ${gacha.pityLegendary}/80`,{...FONT_STYLES.small,color:"#c4b5fd"}));
    this.forgeContent.add(drawFantasyButton(this,CX-220,CY-66,140,34,"Summon x1",()=>{
        const out=rollPetSummon(1,gacha.bannerState,p);
        if(!out.ok){this.toastScroller?.add("Sigilli insufficienti");return;}
        GameStore.save();this.toastScroller?.add(`Summon: ${out.results[0]?.petName||"Pet"}`);this.renderForgeContent();
    },{color:0x7c3aed,borderColor:0xa78bfa}));
    this.forgeContent.add(drawFantasyButton(this,CX-60,CY-66,140,34,"Summon x10",()=>{
        const out=rollPetSummon(10,gacha.bannerState,p);
        if(!out.ok){this.toastScroller?.add("Sigilli insufficienti");return;}
        GameStore.save();this.toastScroller?.add(`Summon x10 completato`);this.renderForgeContent();
    },{color:0x5b21b6,borderColor:0xc084fc}));
    this.forgeContent.add(addFantasyText(this,CX-330,CY-20,"Vai in Rifugio Famigli per equip e upgrade.",{...FONT_STYLES.small,color:"#94a3b8"}));
    return;
}

if(state.mode==="blackMarket"){
    const offers=ALL_GEAR.filter((it)=>it.tier>=8).slice(0,6);
    this.forgeContent.add(addFantasyText(this,CX-330,CY-128,"Offerte ad alto rischio: prezzi alti, potere alto",{...FONT_STYLES.small,color:"#f87171"}));
    offers.forEach((item,i)=>{
        const y=CY-95+i*42;
        const price=Math.round((item.price||1000)*1.3);
        this.forgeContent.add(addFantasyText(this,CX-330,y,`${item.name} - ${price}g`,{...FONT_STYLES.small,color:"#e5e7eb"}));
        this.forgeContent.add(drawFantasyButton(this,CX+245,y+8,80,24,"Compra",()=>{
            if(p.gold<price){this.toastScroller?.add("Oro insufficiente");return;}
            p.gold-=price;addItem(p,item);GameStore.save();this.renderForgeContent();
        },{color:p.gold>=price?0x991b1b:0x374151,borderColor:0xf87171,fontSize:"10px"}));
    });
    return;
}

// Tab categorie principali
const tabsContainer = drawCategoryTabs(
    this, CX - 160, CY - 140,
    FORGE_CATEGORIES,
    state.category,
    (catId) => {
        state.category = catId;
        state.subcategory = FORGE_CATEGORIES[catId].subcategories[0];
        state.selectedItem = null;
        this.renderForgeContent();
    }
);
this.forgeContent.add(tabsContainer);

// Sottocategorie
const currentCat = FORGE_CATEGORIES[state.category];
const subcatContainer = drawSubcategoryBar(
    this, CX - 340, CY - 95,
    currentCat.subcategories,
    state.subcategory,
    (subId) => {
        state.subcategory = subId;
        state.selectedItem = null;
        this.renderForgeContent();
    }
);
this.forgeContent.add(subcatContainer);

// Griglia items
const items = SUBCAT_ITEMS[state.subcategory] || [];
const gridContainer = drawItemGrid(
    this, CX - 340, CY - 55,
    items,
    {
        cols: 5,
        cellSize: 58,
        gap: 6,
        player: p,
        allItems: items, // Per verifica requisito tier precedente
        onItemClick: (item) => {
            state.selectedItem = item;
            this.renderForgeContent();
        }
    }
);
this.forgeContent.add(gridContainer);

// Pannello dettaglio item (a destra)
if (state.selectedItem) {
    const detailPanel = drawItemDetail(
        this, CX + 50, CY - 55,
        290, 180,
        state.selectedItem,
        {
            player: p,
            allItems: items, // Per verifica requisito tier precedente
            onBuy: (item) => {
                if (p.gold >= item.price) {
                    p.gold -= item.price;
                    addItem(p, item);
                    GameStore.save();
                    // Salva stato prima di chiudere
                    const savedState = {...this.forgeState};
                    this.closeModal();
                    this.forgeState = savedState;
                    this.openForge();
                }
            }
        }
    );
    this.forgeContent.add(detailPanel);
} else {
    // Placeholder quando nessun item selezionato
    const placeholder = addFantasyText(this, CX + 195, CY, 'Seleziona un item', {
        ...FONT_STYLES.body,
        color: COLORS.textMutedHex
    }).setOrigin(0.5);
    this.forgeContent.add(placeholder);
}

// Pulsante Inventario
const invBtn = drawFantasyButton(
    this, CX, CY + 195, 160, 36,
    '📦 Inventario',
    () => { this.closeModal(); this.openInventory(); },
    { color: 0x6366f1, borderColor: 0x818cf8 }
);
this.forgeContent.add(invBtn);
}
openInventory(){
const p=GameStore.player;
const c=this.createModal("📦 Inventario",700,470);
this.inventoryContent=this.add.container(0,0);
c.add(this.inventoryContent);
this.renderInventory();
}
renderInventory(){
this.inventoryContent.removeAll(true);
const p=GameStore.player;
this.inventoryContent.add(this.add.text(CX-320,CY-200,"Equipaggiato",{fontSize:"16px",color:"#4ade80",fontStyle:"bold"}));
const slots=["weapon","helmet","armor","gloves","boots","accessory1","accessory2"];
slots.forEach((sl,i)=>{
const y=CY-165+i*32;
const item=p.equipment[sl];

// Icona item equipaggiato
if(item){
    const iconKey = getItemTextureKey(item.id);
    if(iconKey && hasTexture(this, iconKey)){
        const icon = this.add.image(CX-310, y+6, iconKey).setDisplaySize(24, 24);
        this.inventoryContent.add(icon);
    }
}

this.inventoryContent.add(this.add.text(CX-280,y,`${sl}: ${item?item.name:"[vuoto]"}`,{fontSize:"12px",color:item?"#e5e7eb":"#6b7280"}));
if(item){
const rm=this.add.text(CX-30,y,"❌",{fontSize:"12px",color:"#ef4444"}).setInteractive({useHandCursor:true});
rm.on("pointerdown",()=>{unequipItem(p,sl);GameStore.save();this.renderInventory();});
this.inventoryContent.add(rm);
}
});
this.inventoryContent.add(this.add.text(CX+50,CY-200,"Zaino",{fontSize:"16px",color:"#60a5fa",fontStyle:"bold"}));
if(p.inventory.length===0)this.inventoryContent.add(this.add.text(CX+50,CY-165,"(vuoto)",{fontSize:"12px",color:"#6b7280"}));
p.inventory.slice(0,10).forEach((item,i)=>{
const y=CY-165+i*30;

// Icona item inventario
const iconKey = getItemTextureKey(item.id);
if(iconKey && hasTexture(this, iconKey)){
    const icon = this.add.image(CX+40, y+6, iconKey).setDisplaySize(24, 24);
    this.inventoryContent.add(icon);
}

this.inventoryContent.add(this.add.text(CX+60,y,item.name,{fontSize:"12px",color:"#e5e7eb"}));
const act=this.add.text(CX+240,y,item.slot?"Equip":"Usa",{fontSize:"11px",color:"#60a5fa"}).setInteractive({useHandCursor:true});
act.on("pointerdown",()=>{
if(item.slot)equipItem(p,item);else useConsumable(p,item);
GameStore.save();this.renderInventory();
});
this.inventoryContent.add(act);
});
}
openSkills(){
this.closeModal();
const modal=openSkillTreeModal(this);
this.modalManager?.adoptModal("skills-modal",modal);
this.modal=modal;
}
openGuilds(){
this.closeModal();
const modal=openGuildModal(this);
this.modalManager?.adoptModal("guild-modal",modal);
this.modal=modal;
}
openEvents(){
// AVVENTURE - mostra cronologia e permette roll con gold
const p=GameStore.player;
p.completedEvents=p.completedEvents||[];
p.adventureRollCount=p.adventureRollCount||0;
const c=this.createModal("🎭 Taverna delle Avventure",580,440);

// Container per contenuto dinamico
this.adventureContent=this.add.container(0,0);
c.add(this.adventureContent);
this.renderAdventures();
}
renderAdventures(){
this.adventureContent.removeAll(true);
const p=GameStore.player;
const modalTop=CY-190;

// Oro display
const goldTxt=addFantasyText(this,CX-250,modalTop+50,`💰 ${p.gold}`,{...FONT_STYLES.body,color:COLORS.goldHex});
this.adventureContent.add(goldTxt);

// Titolo sezione
this.adventureContent.add(addFantasyText(this,CX,modalTop+50,"📜 Avventure Completate:",{...FONT_STYLES.body,color:"#d4af37"}).setOrigin(0.5));

// Lista avventure completate
const completed=p.completedEvents||[];
if(completed.length===0){
this.adventureContent.add(this.add.text(CX,modalTop+100,"Nessuna avventura completata.\nRolla per scoprire nuove avventure!",{fontSize:"13px",color:"#888",align:"center"}).setOrigin(0.5));
}else{
const listY=modalTop+80;
completed.slice(-5).forEach((evId,i)=>{
const evData=GAME_EVENTS[evId];
const name=evData?evData.name:evId;
this.adventureContent.add(this.add.text(CX,listY+i*22,`✓ ${name}`,{fontSize:"12px",color:"#4ade80"}).setOrigin(0.5));
});
}

// Sezione Roll Avventura
const rollY=modalTop+230;
this.adventureContent.add(this.add.text(CX,rollY,"🎲 Cerca una nuova Avventura",{fontSize:"14px",color:"#a855f7",fontStyle:"bold"}).setOrigin(0.5));

// Costo roll (aumenta di 1 ogni volta per debug)
const rollCost=1+p.adventureRollCount;
this.adventureContent.add(this.add.text(CX,rollY+25,`Costo: ${rollCost} 💰`,{fontSize:"12px",color:"#fbbf24"}).setOrigin(0.5));

// Bottone Roll
const canAfford=p.gold>=rollCost;
const rollBtn=this.add.rectangle(CX,rollY+65,200,40,canAfford?0xa855f7:0x4b5563,0.9).setStrokeStyle(2,canAfford?0xc084fc:0x6b7280).setInteractive({useHandCursor:canAfford});
this.adventureContent.add(rollBtn);
this.adventureContent.add(this.add.text(CX,rollY+65,"🎲 Rolla Avventura",{fontSize:"14px",color:canAfford?"#fff":"#888",fontStyle:"bold"}).setOrigin(0.5));

if(canAfford){
rollBtn.on("pointerdown",()=>{
p.gold-=rollCost;
p.adventureRollCount++;
this.rollAdventure();
});
}

// Info
this.adventureContent.add(this.add.text(CX,rollY+110,"Le avventure sbloccano classi, pet e bonus permanenti!",{fontSize:"10px",color:"#666",align:"center"}).setOrigin(0.5));

// Bottone Gilde
const guildBtn=this.add.rectangle(CX,rollY+150,160,30,0xfbbf24,0.9).setStrokeStyle(2,0xd4af37).setInteractive({useHandCursor:true});
this.adventureContent.add(guildBtn);
this.adventureContent.add(this.add.text(CX,rollY+150,"🏛️ Sala delle Gilde",{fontSize:"11px",color:"#000"}).setOrigin(0.5));
guildBtn.on("pointerdown",()=>{
this.closeModal();
this.openGuilds();
});
}
rollAdventure(){
const p=GameStore.player;
const runData=p.runData||{maxStage:p.maxStage||1};

// Costruisci pool avventure disponibili (rispetta requisiti)
const pool=[];
for(const[id,ev]of Object.entries(GAME_EVENTS)){
if(p.completedEvents.includes(id))continue;
// Verifica requisiti
if(!ev.checkUnlock(p,runData))continue;
pool.push({id,event:ev,weight:100});
}

if(pool.length===0){
// Tutte completate!
this.showAdventureResult(null,"complete");
return;
}

// Roll casuale
const totalWeight=pool.reduce((s,e)=>s+e.weight,0);
let r=Math.random()*totalWeight;
let rolled=pool[0];
for(const entry of pool){
r-=entry.weight;
if(r<=0){rolled=entry;break;}
}

// Applica avventura
p.completedEvents.push(rolled.id);
GameStore.save();
this.showAdventureResult(rolled,"success");
}
showAdventureResult(rolled,status){
const p=GameStore.player;
// Pulisci contenuto
this.adventureContent.removeAll(true);
const modalTop=CY-190;

if(status==="complete"){
// Tutte completate
this.adventureContent.add(addFantasyText(this,CX,CY,"🎉 Tutte le Avventure Completate!",{fontSize:"18px",color:"#4ade80"}).setOrigin(0.5));
this.adventureContent.add(this.add.text(CX,CY+40,"Hai scoperto ogni segreto del mondo.",{fontSize:"13px",color:"#888"}).setOrigin(0.5));
}else{
// Mostra avventura sbloccata (solo nome e rarità)
const ev=rolled.event;
this.adventureContent.add(addFantasyText(this,CX,modalTop+80,"🎭 NUOVA AVVENTURA!",{fontSize:"24px",color:"#a855f7"}).setOrigin(0.5));
this.adventureContent.add(addFantasyText(this,CX,modalTop+130,ev.name,{...FONT_STYLES.heading,fontSize:"18px"}).setOrigin(0.5));

// Rarità
const rarityColors={common:"#9ca3af",uncommon:"#22c55e",rare:"#3b82f6",epic:"#a855f7",legendary:"#f59e0b"};
const rarityCol=rarityColors[ev.rarity]||"#fff";
this.adventureContent.add(this.add.text(CX,modalTop+170,`[${ev.rarity.toUpperCase()}]`,{fontSize:"12px",color:rarityCol,fontStyle:"bold"}).setOrigin(0.5));

this.adventureContent.add(this.add.text(CX,modalTop+210,`✅ Avventura ${rolled.id} aggiunta!`,{fontSize:"13px",color:"#4ade80"}).setOrigin(0.5));
}

// Bottone continua
const contBtn=this.add.rectangle(CX,CY+160,180,36,0x6366f1,0.9).setStrokeStyle(2,0x818cf8).setInteractive({useHandCursor:true});
this.adventureContent.add(contBtn);
this.adventureContent.add(this.add.text(CX,CY+160,"Continua",{fontSize:"14px",color:"#fff",fontStyle:"bold"}).setOrigin(0.5));
contBtn.on("pointerdown",()=>this.renderAdventures());
}
openPetShelter(){
const p=GameStore.player;
if(!p.pets)p.pets={owned:p.ownedPets||[],equipped:p.equippedPets||[],ranks:{},shards:0};
p.ownedPets=p.pets.owned;
p.equippedPets=p.pets.equipped;
ensureGachaState(p);
const c=this.createModal("🐾 Rifugio dei Famigli",760,500);
this.petState={selectedPet:null,tab:"collection",summonLog:[]};
this.petContent=this.add.container(0,0);
c.add(this.petContent);
this.renderPetShelter();
}
renderPetShelter(){
this.petContent.removeAll(true);
const state=this.petState;
const tabs=[{id:"collection",label:"Collezione"},{id:"summon",label:"Summon"},{id:"upgrade",label:"Upgrade"}];
const tabY=CY-205;
tabs.forEach((tab,i)=>{
const active=state.tab===tab.id;
const gx=CX-320+i*126;
const g=this.add.graphics();
g.fillStyle(active?COLORS.panelLight:COLORS.panelDark,0.92);
g.fillRoundedRect(gx,tabY,118,30,5);
g.lineStyle(2,active?COLORS.gold:COLORS.borderBrown,active?1:0.55);
g.strokeRoundedRect(gx,tabY,118,30,5);
this.petContent.add(g);
this.petContent.add(addFantasyText(this,gx+59,tabY+15,tab.label,{...FONT_STYLES.small,color:active?"#fbbf24":"#9ca3af"}).setOrigin(0.5));
const hit=this.add.rectangle(gx+59,tabY+15,118,30,0,0).setInteractive({useHandCursor:true});
hit.on("pointerdown",()=>{state.tab=tab.id;state.selectedPet=null;this.renderPetShelter();});
this.petContent.add(hit);
});

if(state.tab==="collection"){this.renderPetCollection();return;}
if(state.tab==="summon"){this.renderPetSummon();return;}
this.renderPetUpgrade();
}

renderPetCollection(){
const p=GameStore.player;
const state=this.petState;
const eqY=CY-150;
this.petContent.add(addFantasyText(this,CX-320,eqY,"Equipaggiati:",{...FONT_STYLES.body,color:COLORS.textLightHex}));
[0,1].forEach((slot)=>{
const petId=p.pets.equipped[slot];
const pet=petId?ALL_PETS.find((x)=>x.id===petId):null;
const sx=CX-240+slot*110;
const g=this.add.graphics();
g.fillStyle(pet?0x3d2814:0x1e293b,0.84);
g.fillRoundedRect(sx,eqY+20,95,78,6);
g.lineStyle(2,pet?COLORS.gold:COLORS.borderBrown,0.9);
g.strokeRoundedRect(sx,eqY+20,95,78,6);
this.petContent.add(g);
this.petContent.add(addFantasyText(this,sx+47,eqY+58,pet?pet.name.split(",")[0]:"Vuoto",{...FONT_STYLES.small,fontSize:"10px",color:pet?"#fbbf24":"#6b7280"}).setOrigin(0.5));
if(pet){
const rm=drawFantasyButton(this,sx+47,eqY+88,74,20,"Rimuovi",()=>{
p.pets.equipped=p.pets.equipped.filter((id)=>id!==pet.id);
p.equippedPets=p.pets.equipped;
recalcStats(p,true);GameStore.save();this.renderPetShelter();
},{color:0xef4444,borderColor:0xf87171,fontSize:"10px"});
this.petContent.add(rm);
}
});

const list=ALL_PETS;
const listY=eqY+112;
const cols=6;const cellW=105;const cellH=58;
list.slice(0,18).forEach((pet,i)=>{
const col=i%cols,row=Math.floor(i/cols);
const px=CX-320+col*cellW,py=listY+row*cellH;
const owned=p.pets.owned.includes(pet.id);
const unlocked=isPetUnlocked(pet,p);
const selected=state.selectedPet?.id===pet.id;
const g=this.add.graphics();
g.fillStyle(owned?0x2d5a27:0x1f2937,selected?1:0.72);
g.fillRoundedRect(px,py,98,50,4);
g.lineStyle(2,selected?COLORS.gold:(owned?0x4ade80:0x475569),selected?1:0.65);
g.strokeRoundedRect(px,py,98,50,4);
this.petContent.add(g);
const name=pet.name.split(",")[0];
this.petContent.add(addFantasyText(this,px+49,py+14,owned?name:(unlocked?name:"???"),{...FONT_STYLES.small,fontSize:"9px",color:owned?"#4ade80":"#9ca3af"}).setOrigin(0.5));
this.petContent.add(addFantasyText(this,px+49,py+32,pet.rarity,{fontSize:"8px",color:pet.rarity==="Leggendario"?"#f59e0b":(pet.rarity==="Epico"?"#a855f7":"#9ca3af")}).setOrigin(0.5));
const hit=this.add.rectangle(px+49,py+25,98,50,0,0).setInteractive({useHandCursor:true});
hit.on("pointerdown",()=>{state.selectedPet=pet;this.renderPetShelter();});
this.petContent.add(hit);
});

if(state.selectedPet){
const pet=state.selectedPet;
const owned=p.pets.owned.includes(pet.id);
const equipped=p.pets.equipped.includes(pet.id);
const rank=getPetRank(p,pet.id);
const dx=CX+120,dy=CY-130,dw=250,dh=305;
const pg=this.add.graphics();
pg.fillStyle(COLORS.panelDark,0.95);
pg.fillRoundedRect(dx,dy,dw,dh,6);
pg.lineStyle(2,COLORS.gold,0.85);
pg.strokeRoundedRect(dx,dy,dw,dh,6);
this.petContent.add(pg);
this.petContent.add(addFantasyText(this,dx+10,dy+10,pet.name,{...FONT_STYLES.title,fontSize:"12px",color:"#fbbf24"}));
this.petContent.add(addFantasyText(this,dx+10,dy+30,`${pet.rarity} | Rank ${rank}/5`,{...FONT_STYLES.small,color:"#c4b5fd"}));
this.petContent.add(addFantasyText(this,dx+10,dy+50,pet.lore,{...FONT_STYLES.small,fontSize:"9px",color:"#9ca3af",wordWrap:{width:dw-20}}));
let sy=dy+86;
Object.entries(pet.bonuses).forEach(([k,v])=>{
const lbl={atk:"⚔ ATK",hp:"❤ HP",critChance:"🎯 Crit%",critDamage:"💥 CritDmg"}[k]||k;
const val=k.includes("crit")?`+${(v*100).toFixed(1)}%`:`+${v}`;
this.petContent.add(addFantasyText(this,dx+14,sy,`${lbl}: ${val}`,{...FONT_STYLES.small,color:"#a3e635"}));
sy+=15;
});
if(!owned){
this.petContent.add(addFantasyText(this,dx+10,dy+dh-38,"Non posseduto: ottienilo da Summon",{...FONT_STYLES.small,color:"#f87171"}));
}else if(!equipped&&p.pets.equipped.length<2){
this.petContent.add(drawFantasyButton(this,dx+dw/2,dy+dh-24,120,28,"Equipaggia",()=>{
p.pets.equipped.push(pet.id);
p.equippedPets=p.pets.equipped;
recalcStats(p,true);GameStore.save();this.renderPetShelter();
},{color:0x3b82f6,borderColor:0x60a5fa}));
}else if(equipped){
this.petContent.add(addFantasyText(this,dx+dw/2,dy+dh-24,"✓ Equipaggiato",{...FONT_STYLES.small,color:"#4ade80"}).setOrigin(0.5));
}
}
const bonuses=calcPetBonuses((p.pets.equipped||[]).map((id)=>ALL_PETS.find((x)=>x.id===id)).filter(Boolean),p.pets.ranks);
const bx=CX+120,by=CY+110;
this.petContent.add(addFantasyText(this,bx,by,"Bonus Pet Totali:",{...FONT_STYLES.body,color:"#fbbf24"}));
let bsy=by+18;
Object.entries(bonuses).forEach(([k,v])=>{
if(!v)return;
const lbl={atk:"ATK",hp:"HP",critChance:"Crit%",critDamage:"CritDmg"}[k]||k;
const val=k.includes("crit")?`+${(v*100).toFixed(2)}%`:`+${Math.round(v)}`;
this.petContent.add(addFantasyText(this,bx+8,bsy,`${lbl}: ${val}`,{...FONT_STYLES.small,color:"#a3e635"}));
bsy+=15;
});
}

renderPetSummon(){
const p=GameStore.player;
const state=this.petState;
ensureGachaState(p);
const g=p.gacha;
const featured=(g.bannerState?.featured||[]).map((id)=>ALL_PETS.find((x)=>x.id===id)?.name?.split(",")[0]).filter(Boolean).slice(0,4).join(", ");
this.petContent.add(addFantasyText(this,CX-320,CY-160,`💠 Soul Sigils: ${g.soulSigils}`,{...FONT_STYLES.body,color:"#fbbf24"}));
this.petContent.add(addFantasyText(this,CX-320,CY-135,`Pity Epic+: ${g.pityEpic}/30 | Pity Legendary: ${g.pityLegendary}/80`,{...FONT_STYLES.small,color:"#c4b5fd"}));
this.petContent.add(addFantasyText(this,CX-320,CY-108,`Banner Settimanale: ${featured||"Standard"}`,{...FONT_STYLES.small,color:"#94a3b8"}));
this.petContent.add(drawFantasyButton(this,CX-250,CY-70,150,36,"Summon x1",()=>{
const out=rollPetSummon(1,g.bannerState,p);
if(!out.ok){this.toastScroller?.add("Sigilli insufficienti");return;}
state.summonLog=(out.results||[]).map((r)=>`${r.rarity} ${r.petName}${r.duplicate?" (dup)":""}`);
recalcStats(p,true);GameStore.save();this.renderPetShelter();
},{color:0x7c3aed,borderColor:0xa78bfa}));
this.petContent.add(drawFantasyButton(this,CX-80,CY-70,170,36,"Summon x10",()=>{
const out=rollPetSummon(10,g.bannerState,p);
if(!out.ok){this.toastScroller?.add("Sigilli insufficienti");return;}
state.summonLog=(out.results||[]).map((r)=>`${r.rarity} ${r.petName}${r.duplicate?` (+${r.shardGain} shards)`:""}`);
recalcStats(p,true);GameStore.save();this.renderPetShelter();
},{color:0x5b21b6,borderColor:0xc084fc}));
this.petContent.add(addFantasyText(this,CX-320,CY-30,"Costo: 100 / 900 Sigils",{...FONT_STYLES.small,color:"#9ca3af"}));
const logPanel=this.add.graphics();
logPanel.fillStyle(COLORS.panelDark,0.9);
logPanel.fillRoundedRect(CX-320,CY-5,620,250,6);
logPanel.lineStyle(2,COLORS.borderGold,0.5);
logPanel.strokeRoundedRect(CX-320,CY-5,620,250,6);
this.petContent.add(logPanel);
this.petContent.add(addFantasyText(this,CX-300,CY+15,"Risultati Ultimo Summon:",{...FONT_STYLES.body,color:"#e2e8f0"}));
const lines=(state.summonLog&&state.summonLog.length?state.summonLog:["Nessuna estrazione ancora"]).slice(0,12);
lines.forEach((line,i)=>{this.petContent.add(addFantasyText(this,CX-295,CY+38+i*16,line,{...FONT_STYLES.small,color:"#a7f3d0"}));});
}

renderPetUpgrade(){
const p=GameStore.player;
const state=this.petState;
this.petContent.add(addFantasyText(this,CX-320,CY-160,`🔧 Pet Shards: ${p.pets.shards||0}`,{...FONT_STYLES.body,color:"#fbbf24"}));
const owned=ALL_PETS.filter((pet)=>p.pets.owned.includes(pet.id));
if(!owned.length){
this.petContent.add(addFantasyText(this,CX,CY,"Non hai pet da potenziare.",{...FONT_STYLES.body,color:"#9ca3af"}).setOrigin(0.5));
return;
}
const cols=5;
owned.slice(0,15).forEach((pet,i)=>{
const col=i%cols,row=Math.floor(i/cols);
const x=CX-320+col*122,y=CY-120+row*58;
const selected=state.selectedPet?.id===pet.id;
const rank=getPetRank(p,pet.id);
const g=this.add.graphics();
g.fillStyle(selected?0x374151:0x1f2937,0.85);
g.fillRoundedRect(x,y,114,50,4);
g.lineStyle(2,selected?COLORS.gold:COLORS.borderBrown,selected?1:0.6);
g.strokeRoundedRect(x,y,114,50,4);
this.petContent.add(g);
this.petContent.add(addFantasyText(this,x+8,y+10,pet.name.split(",")[0],{...FONT_STYLES.small,fontSize:"9px",color:"#e5e7eb"}));
this.petContent.add(addFantasyText(this,x+8,y+28,`Rank ${rank}/5`,{...FONT_STYLES.small,fontSize:"9px",color:"#a7f3d0"}));
const hit=this.add.rectangle(x+57,y+25,114,50,0,0).setInteractive({useHandCursor:true});
hit.on("pointerdown",()=>{state.selectedPet=pet;this.renderPetShelter();});
this.petContent.add(hit);
});
if(!state.selectedPet)state.selectedPet=owned[0];
const pet=state.selectedPet;
const rank=getPetRank(p,pet.id);
const cost=40+rank*35;
const px=CX+140,py=CY-90;
const panel=this.add.graphics();
panel.fillStyle(COLORS.panelDark,0.95);
panel.fillRoundedRect(px,py,260,230,6);
panel.lineStyle(2,COLORS.gold,0.8);
panel.strokeRoundedRect(px,py,260,230,6);
this.petContent.add(panel);
this.petContent.add(addFantasyText(this,px+12,py+12,pet.name,{...FONT_STYLES.title,fontSize:"13px",color:"#fbbf24"}));
this.petContent.add(addFantasyText(this,px+12,py+34,`Rank corrente: ${rank}/5`,{...FONT_STYLES.small,color:"#c4b5fd"}));
this.petContent.add(addFantasyText(this,px+12,py+56,`Costo upgrade: ${cost} shards`,{...FONT_STYLES.small,color:p.pets.shards>=cost?"#4ade80":"#f87171"}));
const btnLabel=rank>=5?"Max Rank":"Potenzia";
this.petContent.add(drawFantasyButton(this,px+130,py+190,130,32,btnLabel,()=>{
const out=upgradePetRank(p,pet.id);
if(!out.ok){this.toastScroller?.add(out.error);return;}
recalcStats(p,true);GameStore.save();this.renderPetShelter();
},{color:rank>=5?0x475569:0x16a34a,borderColor:rank>=5?0x6b7280:0x4ade80}));
}

openAscension(){
const p=GameStore.player;
const rewards=calcRebirthRewards(p);
const can=canRebirth(p);
const c=this.createModal("🌟 Santuario Rinascita",560,420);
c.add(addFantasyText(this,CX-250,CY-165,`Livello ${p.level}/${p.progression?.levelCap||200}`,{...FONT_STYLES.body,color:"#e5e7eb"}));
c.add(addFantasyText(this,CX-250,CY-140,`Rebirth Points: ${p.progression?.rebirthPoints||0}`,{...FONT_STYLES.body,color:"#c4b5fd"}));
c.add(addFantasyText(this,CX-250,CY-115,`Ricompensa reset: +${rewards.rebirthPoints} RP, +${rewards.soulSigils} Sigilli`,{...FONT_STYLES.small,color:"#fbbf24"}));
c.add(drawFantasyButton(this,CX,CY-70,230,40,can?"🔄 Rinascita (Lv200)":"🔒 Rinascita Bloccata",()=>{
if(!can){this.toastScroller?.add("Raggiungi il livello 200");return;}
const out=GameStore.requestRebirth();
if(!out.ok){this.toastScroller?.add(out.error||"Rinascita fallita");return;}
this.toastScroller?.add(`Rinascita! +${out.rewards.rebirthPoints} RP`);
this.scene.restart();
},{color:can?0x7c3aed:0x475569,borderColor:can?0xa855f7:0x6b7280}));

c.add(addFantasyText(this,CX-250,CY-20,"Meta Upgrade (costo: 1 RP):",{...FONT_STYLES.body,color:"#4ade80"}));
const ups=[{key:"atkPct",label:"+3% ATK"},{key:"hpPct",label:"+3% HP"},{key:"xpPct",label:"+3% XP"},{key:"goldPct",label:"+3% Gold"}];
ups.forEach((u,i)=>{
const y=CY+15+i*45;
const val=((p.ascension?.upgrades?.[u.key])||0)*100;
c.add(addFantasyText(this,CX-250,y,`${u.label} (${val.toFixed(0)}%)`,{...FONT_STYLES.small,color:"#e5e7eb"}));
c.add(drawFantasyButton(this,CX+175,y+8,90,24,"Compra",()=>{
if((p.progression?.rebirthPoints||0)<=0)return;
p.progression.rebirthPoints--;
p.ascension.upgrades[u.key]=(p.ascension.upgrades[u.key]||0)+0.03;
recalcStats(p,true);GameStore.save();this.openAscension();
},{color:(p.progression?.rebirthPoints||0)>0?0x2563eb:0x374151,borderColor:0x60a5fa,fontSize:"10px"}));
});
}
openImportDialog(){
// Crea input file hidden per import TOML
const input=document.createElement("input");
input.type="file";
input.accept=".toml";
input.onchange=async(e)=>{
const file=e.target.files[0];
if(!file)return;
const success=await GameStore.importToml(file);
if(success){
this.toastScroller?.add("✅ Salvataggio importato!");
this.scene.restart();
}else{
this.toastScroller?.add("❌ Errore import file!");
}
};
input.click();
}
}

