import fs from"fs";
import path from"path";
import net from"net";
import{spawn}from"child_process";
import{chromium}from"playwright";

const root=process.cwd();
const url="http://localhost:3000";
const outputDir=path.join(root,"docs","screenshots");
const labelEqArg=process.argv.find((arg)=>arg.startsWith("--label="));
const labelIdx=process.argv.indexOf("--label");
const labelEnv=process.env.npm_config_label||"";
const label=labelEqArg
    ?labelEqArg.split("=")[1].trim()
    :(labelIdx>=0&&process.argv[labelIdx+1]?String(process.argv[labelIdx+1]).trim():String(labelEnv).trim());

function isPortOpen(port,host="127.0.0.1"){
    return new Promise((resolve)=>{
        const socket=new net.Socket();
        socket.setTimeout(900);
        socket.on("connect",()=>{
            socket.destroy();
            resolve(true);
        });
        socket.on("error",()=>resolve(false));
        socket.on("timeout",()=>{
            socket.destroy();
            resolve(false);
        });
        socket.connect(port,host);
    });
}

async function waitPort(port,timeoutMs=15000){
    const start=Date.now();
    while(Date.now()-start<timeoutMs){
        if(await isPortOpen(port))return true;
        await new Promise((resolve)=>setTimeout(resolve,250));
    }
    return false;
}

function screenshotName(scene,width,height){
    const suffix=label?`-${label}`:"";
    return `${scene}-${width}x${height}${suffix}.png`;
}

async function captureAt(page,width,height){
    await page.setViewportSize({width,height});
    await page.goto(url,{waitUntil:"networkidle"});
    await page.waitForFunction(()=>!!window.game&&!!window.GameStore,{timeout:20000});
    await page.waitForTimeout(1200);
    await page.screenshot({path:path.join(outputDir,screenshotName("start",width,height)),fullPage:true});
    await page.evaluate(()=>{
        window.GameStore.init("human");
        const startScene=window.game.scene.getScene("StartScene");
        if(startScene&&startScene.scene){
            startScene.scene.start("VillageScene");
            return;
        }
        window.game.scene.start("VillageScene");
    });
    await page.waitForFunction(()=>{
        const village=window.game.scene.getScene("VillageScene");
        return !!village&&village.scene.isActive();
    },{timeout:12000});
    await page.waitForFunction(()=>{
        const village=window.game.scene.getScene("VillageScene");
        if(!village||!village.scene.isActive())return false;
        if(!village.prefer3DVillage)return true;
        return !!village.village3d?.ready;
    },{timeout:20000});
    await page.waitForTimeout(1800);
    await page.screenshot({path:path.join(outputDir,screenshotName("village",width,height)),fullPage:true});

    await page.evaluate(()=>{
        const scene=window.game.scene.getScene("VillageScene");
        if(scene&&typeof scene.openTraining==="function"){
            scene.openTraining();
        }
    });
    await page.waitForTimeout(900);
    await page.screenshot({path:path.join(outputDir,screenshotName("training-overlay",width,height)),fullPage:true});

    await page.evaluate(()=>{
        const scene=window.game.scene.getScene("VillageScene");
        if(scene&&typeof scene.closeModal==="function"){
            scene.closeModal();
        }
        window.game.scene.start("ForestScene",{stage:8});
    });
    await page.waitForTimeout(2200);
    await page.screenshot({path:path.join(outputDir,screenshotName("forest",width,height)),fullPage:true});
}

async function main(){
    fs.mkdirSync(outputDir,{recursive:true});
    const alreadyRunning=await isPortOpen(3000);
    const serverProc=alreadyRunning?null:spawn("node",["server.js"],{
        cwd:root,
        stdio:"ignore",
        windowsHide:true
    });

    const ready=await waitPort(3000,18000);
    if(!ready)throw new Error("Server non raggiungibile su porta 3000");

    const browser=await chromium.launch({headless:true});
    try{
        const page=await browser.newPage({viewport:{width:1280,height:720}});
        await captureAt(page,1280,720);
        await captureAt(page,1920,1080);
    }finally{
        await browser.close();
        if(serverProc)serverProc.kill("SIGTERM");
    }
}

main().catch((error)=>{
    console.error(error);
    process.exit(1);
});
