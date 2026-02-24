// @file ui.js - Componenti UI riutilizzabili: createButton
export function createButton(scene,x,y,w,h,label,onClick,disabled=false){
const rect=scene.add.rectangle(x,y,w,h,disabled?0x4b5563:0x1f2937,1).setStrokeStyle(2,0xffffff,disabled?0.1:0.3);
const text=scene.add.text(x,y,label,{fontSize:"15px",color:disabled?"#9ca3af":"#e5e7eb"}).setOrigin(0.5);
if(!disabled){
rect.setInteractive({useHandCursor:true}).on("pointerdown",onClick);
text.setInteractive({useHandCursor:true}).on("pointerdown",onClick);
}
rect.textObj=text;
return rect;
}
export function createPanel(scene,x,y,w,h,alpha=0.95){
return scene.add.rectangle(x,y,w,h,0x111827,alpha).setStrokeStyle(2,0x4ade80,0.4);
}
export function modalContainer(scene,title,builder,onClose){
const c=scene.add.container(0,0);
const bg=scene.add.rectangle(0,0,scene.scale.width,scene.scale.height,0x000000,0.6).setOrigin(0).setInteractive();
const panel=createPanel(scene,scene.scale.width/2,scene.scale.height/2,scene.scale.width-160,scene.scale.height-140);
const titleText=scene.add.text(scene.scale.width/2,100,title,{fontSize:"20px",color:"#e5e7eb",fontStyle:"bold"}).setOrigin(0.5,0);
const closeBtn=scene.add.text(scene.scale.width-110,70,"Chiudi ✕",{fontSize:"14px",color:"#e5e7eb"}).setInteractive({useHandCursor:true}).on("pointerdown",()=>{c.destroy(true);if(onClose)onClose();});
c.add([bg,panel,titleText,closeBtn]);
builder(c,scene);
return c;
}
