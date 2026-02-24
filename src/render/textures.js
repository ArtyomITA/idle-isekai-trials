// @file textures.js - Generazione textures runtime: gradient, icone, barre HP
import{GAME_WIDTH,GAME_HEIGHT}from"../config.js";
export function gradient(scene,key,w,h,top,bottom){
if(scene.textures.exists(key))return;
const g=scene.make.graphics({add:false});
const steps=10;
for(let i=0;i<steps;i++){
const t=i/(steps-1);
const c=Phaser.Display.Color.Interpolate.ColorWithColor(
Phaser.Display.Color.ValueToColor(top),
Phaser.Display.Color.ValueToColor(bottom),steps-1,i
);
const hex=Phaser.Display.Color.GetColor(c.r,c.g,c.b);
g.fillStyle(hex,1);
g.fillRect(0,Math.floor(h/steps*i),w,Math.ceil(h/steps));
}
g.generateTexture(key,w,h);g.destroy();
}
export function icon(scene,key,base,accent){
if(scene.textures.exists(key))return;
const g=scene.make.graphics({add:false});
g.fillStyle(base,1);g.fillCircle(32,32,30);
g.fillStyle(accent,1);g.fillTriangle(16,40,32,18,48,40);
g.lineStyle(3,0xffffff,0.6);g.strokeCircle(32,32,30);
g.generateTexture(key,64,64);g.destroy();
}
export function badge(scene,key,color){
if(scene.textures.exists(key))return;
const g=scene.make.graphics({add:false});
g.fillStyle(color,0.9);g.fillRoundedRect(0,0,120,36,8);
g.lineStyle(2,0xffffff,0.7);g.strokeRoundedRect(0,0,120,36,8);
g.generateTexture(key,120,36);g.destroy();
}
export function buildTextures(scene){
gradient(scene,"bg-start",GAME_WIDTH,GAME_HEIGHT,0x0f172a,0x111827);
gradient(scene,"bg-village",GAME_WIDTH,GAME_HEIGHT,0x0b1220,0x0f172a);
gradient(scene,"bg-forest",GAME_WIDTH,GAME_HEIGHT,0x0b372d,0x0f172a);
icon(scene,"hero-icon",0x4ade80,0x22c55e);
icon(scene,"enemy-icon",0xef4444,0xf97316);
badge(scene,"badge-btn",0x1f2937);
}
export function drawBar(g,x,y,w,h,val,max,color){
g.clear();
g.lineStyle(2,0xffffff,0.8);
g.strokeRoundedRect(x,y,w,h,4);
const fill=Phaser.Math.Clamp((val/max)*(w-4),0,w-4);
g.fillStyle(color,1);
g.fillRoundedRect(x+2,y+2,fill,h-4,4);
}
