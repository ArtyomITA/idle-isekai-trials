// @file toastScroller.js - Banner scorrevole con frasi flavour, scorre dx→sx ogni 5s
import{GAME_WIDTH}from"../config.js";
import{FLAVOUR_QUOTES}from"../data/items.js";

let currentIdx=0;
let currentText=null;
let scrollTween=null;
let currentScene=null;
let pendingMessages=[];

export function createToastScroller(scene,y=50){
stopToastScroller();
currentScene=scene;
const bg=scene.add.rectangle(GAME_WIDTH/2,y,GAME_WIDTH,20,0x000000,0.4).setDepth(90);
currentIdx=Math.floor(Math.random()*FLAVOUR_QUOTES.length);
currentText=scene.add.text(GAME_WIDTH+10,y,FLAVOUR_QUOTES[currentIdx],{
fontSize:"11px",color:"#f59e0b",fontStyle:"italic"
}).setOrigin(0,0.5).setDepth(91);
startScroll(scene);
const api={
bg,
text:currentText,
add:(message)=>queueMessage(message),
addToast:(message)=>queueMessage(message),
destroy:()=>{
stopToastScroller();
if(bg.active)bg.destroy();
}
};
return api;
}

function startScroll(scene){
if(!currentText||!currentText.active)return;
currentText.x=GAME_WIDTH+10;
currentText.setText(nextMessage());
const duration=8000+currentText.width*8;
scrollTween=scene.tweens.add({
targets:currentText,
x:-currentText.width-20,
duration:duration,
ease:"Linear",
onComplete:()=>{
if(!scene.sys?.isActive())return;
scene.time.delayedCall(2500,()=>{
if(scene.sys?.isActive())startScroll(scene);
});
}
});
}

function nextMessage(){
if(pendingMessages.length>0)return pendingMessages.shift();
const quote=FLAVOUR_QUOTES[currentIdx];
currentIdx=(currentIdx+1)%FLAVOUR_QUOTES.length;
return quote;
}

function queueMessage(message){
if(!message||typeof message!=="string")return;
pendingMessages.push(message.trim());
}

export function stopToastScroller(){
if(scrollTween){
try{
if(scrollTween.isPlaying&&scrollTween.isPlaying())scrollTween.stop();
}catch(_){}
scrollTween=null;
}
if(currentText&&currentText.active)currentText.destroy();
currentText=null;
pendingMessages=[];
currentScene=null;
}
