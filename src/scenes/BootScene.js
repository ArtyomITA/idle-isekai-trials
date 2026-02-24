// @file BootScene.js - Preload assets, genera textures, avvia StartScene
import{buildTextures}from"../render/textures.js";
import{preloadAllAssets}from"../render/assetLoader.js";

export default class BootScene extends Phaser.Scene{
constructor(){super("BootScene")}

preload(){
    const fill=document.getElementById("boot-fill");
    const overlay=document.getElementById("boot-overlay");
    // Genera texture procedurali di fallback
    buildTextures(this);
    
    // Precarica immagini generate da AI (con error handling)
    this.load.on('loaderror', (file) => {
        console.warn(`Asset non trovato: ${file.key} - uso fallback`);
    });
    
    preloadAllAssets(this);
    
    // Loading bar semplice
    const w = this.cameras.main.width;
    const h = this.cameras.main.height;
    const bar = this.add.graphics();
    const box = this.add.graphics();
    box.fillStyle(0x222222, 0.8);
    box.fillRect(w/2 - 160, h/2 - 15, 320, 30);
    
    this.load.on('progress', (value) => {
        bar.clear();
        bar.fillStyle(0x4ade80, 1);
        bar.fillRect(w/2 - 155, h/2 - 10, 310 * value, 20);
        if(fill)fill.style.width=`${Math.round(value*100)}%`;
    });
    
    this.load.on('complete', () => {
        bar.destroy();
        box.destroy();
        if(fill)fill.style.width="100%";
        if(overlay){
            overlay.classList.add("hidden");
            setTimeout(()=>overlay.remove(),420);
        }
    });
}

create(){
    this.textures.list&&Object.values(this.textures.list).forEach((texture)=>{
        if(texture&&typeof texture.setFilter==="function"){
            texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
        }
    });
    this.scene.start("StartScene");
}
}
