// @file skillTreeUI.js - Skill tree con nodi, layout gerarchico anti-overlap, linee tratteggiate per prereq speciali
import{GAME_WIDTH,GAME_HEIGHT,CLASSES}from"../config.js";
import{SUBCLASSES,ADVANCED_CLASSES,canUnlockSubclass,canUnlockAdvanced,getBuildType}from"../data/classes.js";
import{COLORS,addFantasyText}from"./fantasyUI.js";
import{recalcStats}from"../core/player.js";
import GameStore from"../core/store.js";

const CX=GAME_WIDTH/2,CY=GAME_HEIGHT/2;
const DEFAULT_NODE_SIZE=40;// Lato base (px) per nodi quadrati
const TIER_SPACING=90;// Distanza verticale tra tier

// Lato per tier (nodi più piccoli in alto)
const TIER_NODE_SIZE={0:56,1:50,2:44,3:36};

// Spaziatura orizzontale per tier (calcolata per evitare overlap)
// Tier 3: 18 nodi, ~1100px disponibili → 1100/17 = 64px
const TIER_NODE_SPACING={
0:0,      // Solo 1 nodo
1:200,    // 3 nodi base: 200px tra loro
2:120,    // 9 sottoclassi: 120px tra loro (raggruppa per parent)
3:62      // 18 avanzate: 62px tra loro
};

// Colori stato
const STATE_COLORS={
locked:0x3a3a3a,
unlockable:0x4f46e5,
unlocked:0x059669,
active:0xd97706
};
const STATE_BORDER={
locked:0x555555,
unlockable:0x818cf8,
unlocked:0x34d399,
active:0xfbbf24
};

// Struttura dati completa con tutte le relazioni
const ALL_NODES=[
// Tier 0 - Novizio
{id:"novice",name:"Novizio",tier:0,parent:null,prevReq:null},
// Tier 1 - Classi base
{id:"warrior",name:"Guerriero",tier:1,parent:"novice",prevReq:null},
{id:"archer",name:"Arciere",tier:1,parent:"novice",prevReq:null},
{id:"support",name:"Supporto",tier:1,parent:"novice",prevReq:null},
// Tier 2 - Sottoclassi
{id:"berserker",name:"Berserker",tier:2,parent:"warrior",prevReq:null},
{id:"guardian",name:"Guardiano",tier:2,parent:"warrior",prevReq:null},
{id:"duelist",name:"Duellante",tier:2,parent:"warrior",prevReq:null},
{id:"hunter",name:"Cacciatore",tier:2,parent:"archer",prevReq:null},
{id:"ranger",name:"Ranger",tier:2,parent:"archer",prevReq:null},
{id:"assassin",name:"Assassino",tier:2,parent:"archer",prevReq:null},
{id:"sage",name:"Saggio",tier:2,parent:"support",prevReq:null},
{id:"alchemist",name:"Alchimista",tier:2,parent:"support",prevReq:null},
{id:"bard",name:"Bardo",tier:2,parent:"support",prevReq:null},
// Tier 3 - Avanzate (con prevReq da ADVANCED_CLASSES.reqPrevSubclass)
{id:"rabbia",name:"Rabbia",tier:3,parent:"berserker",prevReq:"berserker"},
{id:"macellaio",name:"Macellaio",tier:3,parent:"berserker",prevReq:null},
{id:"tartaruga",name:"Tartaruga",tier:3,parent:"guardian",prevReq:"berserker"},// Richiede prev berserker!
{id:"sentinella",name:"Sentinella",tier:3,parent:"guardian",prevReq:null},
{id:"lama",name:"Lama",tier:3,parent:"duelist",prevReq:null},
{id:"signore",name:"Signore",tier:3,parent:"duelist",prevReq:null},
{id:"occhio",name:"Occhio",tier:3,parent:"hunter",prevReq:"hunter"},
{id:"predatore",name:"Predatore",tier:3,parent:"hunter",prevReq:null},
{id:"custode",name:"Custode",tier:3,parent:"ranger",prevReq:null},
{id:"corriere",name:"Corriere",tier:3,parent:"ranger",prevReq:null},
{id:"shadow",name:"Shadow",tier:3,parent:"assassin",prevReq:"assassin"},
{id:"giudice",name:"Giudice",tier:3,parent:"assassin",prevReq:null},
{id:"apostolo",name:"Apostolo",tier:3,parent:"sage",prevReq:null},
{id:"medico",name:"Medico",tier:3,parent:"sage",prevReq:null},
{id:"sintetista",name:"Sintetista",tier:3,parent:"alchemist",prevReq:null},
{id:"trasmutatore",name:"Trasmutatore",tier:3,parent:"alchemist",prevReq:null},
{id:"archivista",name:"Archivista",tier:3,parent:"bard",prevReq:null},
{id:"bardoRe",name:"Bardo Re",tier:3,parent:"bard",prevReq:null}
];
const NODE_BY_ID=Object.fromEntries(ALL_NODES.map((n)=>[n.id,n]));

function getNodeSizeByTier(tier){
return TIER_NODE_SIZE[tier]||DEFAULT_NODE_SIZE;
}

function getNodeHalfByTier(tier){
return Math.floor(getNodeSizeByTier(tier)/2);
}

// Calcola layout gerarchico senza sovrapposizioni
// Approccio: calcola dal tier più in alto (3) verso il basso,
// poi posiziona i parent centrati sui figli
function calculateLayout(){
const positions={};

// Raggruppa nodi per parent
const tier3ByParent={};// sottoclasse -> [nodi tier3]
const tier2ByParent={};// classe base -> [nodi tier2]

ALL_NODES.forEach(n=>{
if(n.tier===3){
if(!tier3ByParent[n.parent])tier3ByParent[n.parent]=[];
tier3ByParent[n.parent].push(n);
}
if(n.tier===2){
if(!tier2ByParent[n.parent])tier2ByParent[n.parent]=[];
tier2ByParent[n.parent].push(n);
}
});

// Y per tier
const tierY={
0:CY+150,  // Novizio in basso
1:CY+60,   // Classi base
2:CY-30,   // Sottoclassi
3:CY-120   // Avanzate in alto
};

// Ordine gerarchico
const tier1Order=["warrior","archer","support"];
const tier2Order=["berserker","guardian","duelist","hunter","ranger","assassin","sage","alchemist","bard"];

// STEP 1: Posiziona TIER 3 (18 nodi) uniformemente
const tier3=ALL_NODES.filter(n=>n.tier===3);
const tier3Spacing=TIER_NODE_SPACING[3];
const tier3TotalW=(tier3.length-1)*tier3Spacing;
const tier3StartX=CX-tier3TotalW/2;

// Ordina tier3 per parent nell'ordine delle sottoclassi
const tier3Ordered=[];
tier2Order.forEach(subId=>{
const group=tier3ByParent[subId]||[];
group.forEach(n=>tier3Ordered.push(n));
});

tier3Ordered.forEach((n,i)=>{
positions[n.id]={x:tier3StartX+i*tier3Spacing,y:tierY[3]};
});

// STEP 2: Posiziona TIER 2 centrati sui loro figli tier3
tier2Order.forEach(subId=>{
const children=tier3ByParent[subId]||[];
if(children.length===0)return;
// Calcola centro dei figli
const childXs=children.map(c=>positions[c.id]?.x||CX);
const centerX=childXs.reduce((a,b)=>a+b,0)/childXs.length;
positions[subId]={x:centerX,y:tierY[2]};
});

// STEP 3: Posiziona TIER 1 centrati sui loro figli tier2
tier1Order.forEach(classId=>{
const children=tier2ByParent[classId]||[];
if(children.length===0)return;
const childXs=children.map(c=>positions[c.id]?.x||CX);
const centerX=childXs.reduce((a,b)=>a+b,0)/childXs.length;
positions[classId]={x:centerX,y:tierY[1]};
});

// STEP 4: Posiziona TIER 0 (novizio) centrato sui tier1
const tier1Xs=tier1Order.map(id=>positions[id]?.x||CX);
const noviceCenterX=tier1Xs.reduce((a,b)=>a+b,0)/tier1Xs.length;
positions["novice"]={x:noviceCenterX,y:tierY[0]};

// Debug
console.log("=== LAYOUT DEBUG ===");
console.log("Tier3 spacing:",tier3Spacing,"totalW:",tier3TotalW);
console.log("Tier3 positions:",tier3Ordered.slice(0,5).map(n=>`${n.id}:${Math.round(positions[n.id].x)}`).join(", "));
console.log("Tier2 positions:",tier2Order.map(id=>`${id}:${Math.round(positions[id]?.x||0)}`).join(", "));
console.log("Tier1 positions:",tier1Order.map(id=>`${id}:${Math.round(positions[id]?.x||0)}`).join(", "));

return positions;
}

// Toast temporaneo
function showToast(scene,container,msg,color="#f59e0b"){
const toast=scene.add.container(CX,70);
container.add(toast);
const w=Math.min(msg.length*8+50,500);
const bg=scene.add.rectangle(0,0,w,32,0x1a1a1a,0.95);
bg.setStrokeStyle(2,Phaser.Display.Color.HexStringToColor(color).color);
toast.add(bg);
const txt=scene.add.text(0,0,msg,{fontSize:"12px",color:color,fontStyle:"bold"}).setOrigin(0.5);
toast.add(txt);
toast.setAlpha(0);
scene.tweens.add({targets:toast,alpha:1,duration:150,yoyo:true,hold:1200,onComplete:()=>toast.destroy()});
}

// Disegna linea tratteggiata
function drawDashedLine(graphics,x1,y1,x2,y2,dashLen=8,gapLen=6,color=0x888888,alpha=0.6){
graphics.lineStyle(2,color,alpha);
const dx=x2-x1,dy=y2-y1;
const dist=Math.sqrt(dx*dx+dy*dy);
const dashes=Math.floor(dist/(dashLen+gapLen));
const ux=dx/dist,uy=dy/dist;
for(let i=0;i<dashes;i++){
const sx=x1+(dashLen+gapLen)*i*ux;
const sy=y1+(dashLen+gapLen)*i*uy;
const ex=sx+dashLen*ux;
const ey=sy+dashLen*uy;
graphics.beginPath();
graphics.moveTo(sx,sy);
graphics.lineTo(ex,ey);
graphics.strokePath();
}
}

function drawNodeRect(graphics,x,y,size,fillColor,fillAlpha,borderWidth,borderColor,borderAlpha,corner=10){
const half=size/2;
graphics.fillStyle(fillColor,fillAlpha);
graphics.fillRoundedRect(x-half,y-half,size,size,corner);
graphics.lineStyle(borderWidth,borderColor,borderAlpha);
graphics.strokeRoundedRect(x-half,y-half,size,size,corner);
}

export function createSkillTreeUI(scene,container,onClose){
const p=GameStore.player;
const completedEvents=p.completedEvents||[];
const prevRun=p.prevRunData||{maxStage:0,buildType:null,subclassId:null};
const positions=calculateLayout();

// Pannello sfondo
const panelW=GAME_WIDTH-60,panelH=GAME_HEIGHT-80;
const bg=scene.add.rectangle(CX,CY,panelW,panelH,0x12151a,0.98);
bg.setStrokeStyle(3,COLORS.borderGold);
container.add(bg);

// Titolo centrato
const title=scene.add.text(CX,CY-panelH/2+28,"⚔ ALBERO DELLE CLASSI",{
fontFamily:"Cinzel, serif",fontSize:"20px",color:"#d4af37",fontStyle:"bold"
}).setOrigin(0.5);
container.add(title);

// Chiudi
const closeBtn=scene.add.text(CX+panelW/2-30,CY-panelH/2+28,"✕",{
fontSize:"22px",color:"#ef4444"
}).setOrigin(0.5).setInteractive({useHandCursor:true});
closeBtn.on("pointerdown",()=>onClose());
container.add(closeBtn);

let selectedNode=null;
let selectedState="locked";
const detailH=panelH-110;
const detailPanel=scene.add.container(CX+panelW/2-172,CY);
container.add(detailPanel);
const dBg=scene.add.rectangle(0,0,300,detailH,0x171a1f,0.94).setStrokeStyle(2,0x6b7280);
detailPanel.add(dBg);
const dTitle=scene.add.text(-132,-detailH/2+24,"Dettaglio Nodo",{fontSize:"13px",color:"#fbbf24",fontStyle:"bold"});
detailPanel.add(dTitle);
const dName=scene.add.text(-132,-196,"Seleziona un nodo",{fontSize:"15px",color:"#e5e7eb",fontStyle:"bold"});
const dReq=scene.add.text(-132,-164,"",{fontSize:"11px",color:"#f87171",wordWrap:{width:260}});
const dBonus=scene.add.text(-132,-132,"",{fontSize:"11px",color:"#a3e635",wordWrap:{width:260}});
detailPanel.add(dName);
detailPanel.add(dReq);
detailPanel.add(dBonus);
const activateBtn=scene.add.rectangle(0,detailH/2-30,220,36,0x3b82f6,0.9).setStrokeStyle(2,0x93c5fd).setInteractive({useHandCursor:true});
const activateTxt=scene.add.text(0,detailH/2-30,"Attiva Build",{fontSize:"13px",color:"#fff",fontStyle:"bold"}).setOrigin(0.5);
detailPanel.add(activateBtn);
detailPanel.add(activateTxt);

// Calcola stato nodo
function getState(node){
const id=node.id;
if(id==="novice")return"unlocked";
if(node.tier===1){
if(p.classId===id)return"active";
if(!p.classId)return"unlockable";
return"unlocked";
}
if(node.tier===2){
const sub=SUBCLASSES?.[id];
if(p.subclassId===id)return"active";
if(!sub||p.classId!==sub.parent)return"locked";
if(canUnlockSubclass(sub,p,completedEvents))return"unlockable";
return"locked";
}
if(node.tier===3){
const adv=ADVANCED_CLASSES?.[id];
if(p.advancedClassId===id)return"active";
if(!adv||p.subclassId!==adv.parent)return"locked";
if(canUnlockAdvanced(adv,prevRun,completedEvents))return"unlockable";
return"locked";
}
return"locked";
}

// Disegna linee di connessione
const lineG=scene.add.graphics();
container.add(lineG);

ALL_NODES.forEach(node=>{
const pos=positions[node.id];
if(!pos)return;

// Linea verso parent (solida)
if(node.parent&&positions[node.parent]){
const pp=positions[node.parent];
lineG.lineStyle(2,0x4a5568,0.7);
lineG.beginPath();
lineG.moveTo(pp.x,pp.y);
lineG.lineTo(pos.x,pos.y);
lineG.strokePath();
}

// Linea verso prevReq (tratteggiata) - prerequisito speciale
if(node.prevReq&&positions[node.prevReq]&&node.prevReq!==node.parent){
const rp=positions[node.prevReq];
const prevReqTier=NODE_BY_ID[node.prevReq]?.tier??2;
const fromPad=getNodeHalfByTier(prevReqTier)+4;
const toPad=getNodeHalfByTier(node.tier)+4;
// La linea va dal nodo prevReq (tier inferiore, sotto) al nodo corrente (tier superiore, sopra)
// prevReq è in tier più basso (y maggiore), node è in tier più alto (y minore)
drawDashedLine(lineG,rp.x,rp.y-fromPad,pos.x,pos.y+toPad,6,4,0xa855f7,0.8);
}
});

// Disegna nodi
const nodeGraphics={};
ALL_NODES.forEach(node=>{
const pos=positions[node.id];
if(!pos)return;
const state=getState(node);
const x=pos.x,y=pos.y;
const nodeSize=getNodeSizeByTier(node.tier);
const nodeHalf=Math.floor(nodeSize/2);

// Grafica nodo
const g=scene.add.graphics();
container.add(g);

const fillColor=STATE_COLORS[state];
const borderColor=STATE_BORDER[state];
const alpha=state==="locked"?0.5:1;

// Nodo quadrato arrotondato
drawNodeRect(g,x,y,nodeSize,fillColor,alpha,state==="active"?4:2,borderColor,1,10);

// Glow per attivo
if(state==="active"){
g.lineStyle(2,0xfbbf24,0.3);
g.strokeRoundedRect(x-nodeHalf-6,y-nodeHalf-6,nodeSize+12,nodeSize+12,12);
}

// Icona/iniziale
const initial=node.name.charAt(0).toUpperCase();
const icon=node.id==="novice"?"⭐":initial;
const fontSize=node.tier===0?"20px":node.tier===3?"12px":"16px";
const iconTxt=scene.add.text(x,y,icon,{
fontSize:fontSize,
color:state==="locked"?"#666":"#fff",
fontStyle:"bold"
}).setOrigin(0.5).setAlpha(alpha);
container.add(iconTxt);

// Hitarea
const hit=scene.add.rectangle(x,y,nodeSize+12,nodeSize+12,0,0).setInteractive({useHandCursor:true});
container.add(hit);

nodeGraphics[node.id]={g,iconTxt,hit,pos,state,nodeSize,nodeHalf};

// Hover effects
hit.on("pointerover",()=>{
g.clear();
drawNodeRect(g,x,y,nodeSize+4,0x3d5a47,1,3,0xffd700,1,10);
// Mostra nome
showNodeName(node,pos,nodeHalf);
});

hit.on("pointerout",()=>{
g.clear();
drawNodeRect(g,x,y,nodeSize,fillColor,alpha,state==="active"?4:2,borderColor,1,10);
if(state==="active"){
g.lineStyle(2,0xfbbf24,0.3);
g.strokeRoundedRect(x-nodeHalf-6,y-nodeHalf-6,nodeSize+12,nodeSize+12,12);
}
hideNodeName();
});

hit.on("pointerdown",()=>selectNode(node,state));
});

// Tooltip nome nodo
let nameTooltip=null;
function showNodeName(node,pos,nodeHalf){
hideNodeName();
const r=nodeHalf||20;
nameTooltip=scene.add.container(pos.x,pos.y-r-16);
container.add(nameTooltip);
const bg=scene.add.rectangle(0,0,node.name.length*7+24,20,0x1a1a1a,0.95);
bg.setStrokeStyle(1,0x666666);
nameTooltip.add(bg);
const txt=scene.add.text(0,0,node.name,{fontSize:"10px",color:"#fff"}).setOrigin(0.5);
nameTooltip.add(txt);

// Se ha prevReq speciale, mostra info
if(node.prevReq&&node.prevReq!==node.parent){
const reqTxt=scene.add.text(0,14,`(richiede ${node.prevReq} in run precedente)`,{fontSize:"9px",color:"#a855f7"}).setOrigin(0.5);
nameTooltip.add(reqTxt);
bg.setSize(Math.max(node.name.length*8+20,180),36);
nameTooltip.y-=8;
}
}
function hideNodeName(){
if(nameTooltip){nameTooltip.destroy();nameTooltip=null;}
}

function getLockReason(node){
let reason="Requisiti non soddisfatti";
if(node.tier===2){
const sub=SUBCLASSES?.[node.id];
if(sub&&p.classId!==sub.parent)reason=`Richiede classe: ${sub.parent}`;
else if(sub?.reqLvl&&p.level<sub.reqLvl)reason=`Richiede Lv.${sub.reqLvl}`;
else if(sub?.reqEvents)reason=`Eventi richiesti: ${sub.reqEvents.join(", ")}`;
}else if(node.tier===3){
const adv=ADVANCED_CLASSES?.[node.id];
if(adv&&p.subclassId!==adv.parent)reason=`Richiede sottoclasse: ${adv.parent}`;
else if(adv?.reqPrevSubclass)reason=`Richiede ${adv.reqPrevSubclass} nella run precedente`;
else if(adv?.reqStage)reason=`Richiede stage ${adv.reqStage}+`;
}
return reason;
}

function formatBonuses(node){
const data=SUBCLASSES[node.id]||ADVANCED_CLASSES[node.id]||CLASSES[node.id]||{};
const b=data.bonuses||{};
const lines=[];
Object.entries(b).forEach(([k,v])=>{
const lbl={atkPct:"ATK%",hpPct:"HP%",critChance:"Crit%",critDamage:"CritDmg%",lifesteal:"Lifesteal%"}[k]||k;
const val=Math.abs(v)<1?`${(v*100).toFixed(0)}%`:`${v}`;
lines.push(`${lbl}: ${v>=0?"+":""}${val}`);
});
if(!lines.length)lines.push("Nessun bonus diretto");
return lines.join("\\n");
}

function selectNode(node,state){
selectedNode=node;
selectedState=state;
dName.setText(node.name);
dBonus.setText(formatBonuses(node));
dReq.setText(state==="locked"?`🔒 ${getLockReason(node)}`:(state==="unlockable"?"✅ Sbloccabile ora":""));
activateTxt.setText(state==="unlockable"?"Attiva Build":(state==="active"?"Gia Attivo":"Seleziona"));
activateBtn.setFillStyle(state==="unlockable"?0x16a34a:0x334155,0.9);
}

activateBtn.on("pointerdown",()=>{
if(!selectedNode){showToast(scene,container,"Seleziona un nodo","#f59e0b");return;}
if(selectedState==="locked"){showToast(scene,container,`🔒 ${getLockReason(selectedNode)}`,"#ef4444");return;}
if(selectedState==="active"){showToast(scene,container,`✓ ${selectedNode.name} già attivo`,"#4ade80");return;}
if(selectedState==="unlocked"){showToast(scene,container,`ℹ️ Nodo già sbloccato`,"#9ca3af");return;}
if(selectedState==="unlockable"){
unlockNode(selectedNode);
showToast(scene,container,`✅ ${selectedNode.name} attivato!`,"#4ade80");
scene.time.delayedCall(520,()=>{container.destroy();openSkillTreeModal(scene);});
}
});

function unlockNode(node){
if(node.tier===1){
p.classId=node.id;
p.className=node.name;
}else if(node.tier===2){
p.subclassId=node.id;
p.subclassName=node.name;
p.subclassHistory=p.subclassHistory||{};
p.subclassHistory[node.id]=(p.subclassHistory[node.id]||0)+1;
}else if(node.tier===3){
p.advancedClassId=node.id;
p.advancedClassName=node.name;
}
p.runData=p.runData||{};
p.runData.buildType=getBuildType(p);
p.runData.subclassId=p.subclassId||null;
recalcStats(p,true);
GameStore.save();
}

// Legenda
const legendY=CY+panelH/2-25;
const legends=[
{c:STATE_BORDER.active,l:"Attivo"},
{c:STATE_BORDER.unlockable,l:"Sbloccabile"},
{c:STATE_BORDER.unlocked,l:"Sbloccato"},
{c:STATE_BORDER.locked,l:"Bloccato"}
];
legends.forEach((leg,i)=>{
const lx=CX-180+i*95;
container.add(scene.add.rectangle(lx,legendY,11,11,leg.c,1).setStrokeStyle(1,0x0f172a,0.8));
container.add(scene.add.text(lx+10,legendY,leg.l,{fontSize:"9px",color:"#888"}).setOrigin(0,0.5));
});

// Legenda linee
container.add(scene.add.text(CX+200,legendY-8,"── parent",{fontSize:"9px",color:"#4a5568"}));
container.add(scene.add.text(CX+200,legendY+8,"┄┄ prereq run",{fontSize:"9px",color:"#a855f7"}));

// Build attuale
const buildParts=[];
if(p.classId)buildParts.push(p.className||p.classId);
if(p.subclassId)buildParts.push(p.subclassName||p.subclassId);
if(p.advancedClassId)buildParts.push(p.advancedClassName||p.advancedClassId);
if(buildParts.length){
container.add(scene.add.text(CX,legendY+15,`Build: ${buildParts.join(" → ")}`,{fontSize:"10px",color:"#4ade80"}).setOrigin(0.5));
}
}

export function openSkillTreeModal(scene){
const c=scene.add.container(0,0);
c.setDepth(100);
const overlay=scene.add.rectangle(CX,CY,GAME_WIDTH,GAME_HEIGHT,0x000000,0.85).setInteractive();
c.add(overlay);
createSkillTreeUI(scene,c,()=>c.destroy());
return c;
}
