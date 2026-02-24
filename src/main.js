// @file main.js - Entry point Phaser: config gioco, registrazione scene, avvio
import{GAME_WIDTH,GAME_HEIGHT}from"./config.js";
import BootScene from"./scenes/BootScene.js";
import StartScene from"./scenes/StartScene.js";
import VillageScene from"./scenes/VillageScene.js";
import ForestScene from"./scenes/ForestScene.js";
import GameStore from"./core/store.js";
const config={
type:Phaser.AUTO,
width:GAME_WIDTH,
height:GAME_HEIGHT,
backgroundColor:"#0e1117",
parent:"game-container",
transparent:true,
pixelArt:true,
render:{
antialias:false,
powerPreference:"high-performance",
roundPixels:true
},
fps:{
target:60,
min:30,
forceSetTimeOut:false
},
scale:{
mode:Phaser.Scale.FIT,
autoCenter:Phaser.Scale.CENTER_BOTH,
autoRound:true,
min:{width:960,height:540},
max:{width:1920,height:1080}
},
scene:[BootScene,StartScene,VillageScene,ForestScene]
};
window.GameStore=GameStore;
window.game=new Phaser.Game(config);

const tagPhaserCanvas=()=>{
if(window.game?.canvas){
window.game.canvas.classList.add("phaser-canvas");
return;
}
requestAnimationFrame(tagPhaserCanvas);
};
tagPhaserCanvas();
