export default class ModalManager{
constructor(scene,options={}){
this.scene=scene;
this.modalDepth=options.modalDepth??1000;
this.overlayAlpha=options.overlayAlpha??0.75;
this.onLockChange=typeof options.onLockChange==="function"?options.onLockChange:null;
this.current=null;
}

isOpen(){
return !!this.current;
}

openModal(name,data={}){
this.closeModal();
const scene=this.scene;
const width=data.width??640;
const height=data.height??420;
const title=data.title??"";
const overlayAlpha=data.overlayAlpha??this.overlayAlpha;
const container=scene.add.container(0,0).setDepth(this.modalDepth);
const overlay=scene.add.rectangle(0,0,scene.scale.width,scene.scale.height,0x000000,overlayAlpha).setOrigin(0).setInteractive();
const panel=scene.add.rectangle(scene.scale.width/2,scene.scale.height/2,width,height,0x101010,0.96).setStrokeStyle(2,0xd4af37,1);
const titleText=scene.add.text(scene.scale.width/2,scene.scale.height/2-height/2+24,title,{
fontFamily:"Cinzel, serif",
fontSize:"26px",
color:"#fbbf24"
}).setOrigin(0.5);
const close=scene.add.text(scene.scale.width/2+width/2-20,scene.scale.height/2-height/2+22,"x",{
fontFamily:"Cinzel, serif",
fontSize:"24px",
color:"#ef4444"
}).setOrigin(0.5).setInteractive({useHandCursor:true});
close.on("pointerdown",()=>this.closeModal());
container.add([overlay,panel,titleText,close]);
this.current={name,container,onClose:data.onClose||null};
if(this.onLockChange)this.onLockChange(true,name);
container.once(Phaser.GameObjects.Events.DESTROY,()=>{
if(this.current&&this.current.container===container){
const current=this.current;
this.current=null;
if(this.onLockChange)this.onLockChange(false,current.name);
if(typeof current.onClose==="function")current.onClose();
}
});
return container;
}

adoptModal(name,container,onClose=null){
this.closeModal();
if(!container)return null;
container.setDepth(this.modalDepth);
this.current={name,container,onClose};
if(this.onLockChange)this.onLockChange(true,name);
container.once(Phaser.GameObjects.Events.DESTROY,()=>{
if(this.current&&this.current.container===container){
const current=this.current;
this.current=null;
if(this.onLockChange)this.onLockChange(false,current.name);
if(typeof current.onClose==="function")current.onClose();
}
});
return container;
}

closeModal(){
if(!this.current)return;
const container=this.current.container;
if(container&&!container.destroyed)container.destroy(true);
}
}
