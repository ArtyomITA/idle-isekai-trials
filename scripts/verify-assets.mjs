import fs from "fs";
import path from "path";

const root=process.cwd();
const required=[
"assets/textures/icons/consumables/icon_potion_small.png",
"assets/textures/icons/consumables/icon_potion_medium.png",
"assets/textures/icons/consumables/icon_potion_large.png",
"assets/textures/icons/consumables/icon_potion_full.png",
"assets/textures/icons/boots/icon_boot_10.png"
];

for(let i=1;i<=10;i++){
required.push(`assets/textures/icons/swords/icon_sword_${i}.png`);
required.push(`assets/textures/icons/staves/icon_staff_${i}.png`);
required.push(`assets/textures/icons/bows/icon_bow_${i}.png`);
required.push(`assets/textures/icons/helmets/icon_helm_${i}.png`);
required.push(`assets/textures/icons/bracers/icon_bracer_${i}.png`);
required.push(`assets/textures/icons/boots/icon_boot_${i}.png`);
}

const missing=required.filter((rel)=>!fs.existsSync(path.join(root,rel)));

const enemyDir=path.join(root,"assets/textures/portraits/enemies");
const bossDir=path.join(root,"assets/textures/portraits/bosses");
const bgDir=path.join(root,"assets/textures/backgrounds");

function countFiles(dir){
if(!fs.existsSync(dir))return 0;
return fs.readdirSync(dir).filter((f)=>fs.statSync(path.join(dir,f)).isFile()).length;
}

const enemyCount=countFiles(enemyDir);
const bossCount=countFiles(bossDir);
const bgCount=countFiles(bgDir);

console.log("[verify-assets] required files:",required.length);
console.log("[verify-assets] missing required:",missing.length);
if(missing.length){
missing.forEach((m)=>console.log(" -",m));
}
console.log(`[verify-assets] portraits enemies: ${enemyCount}`);
console.log(`[verify-assets] portraits bosses: ${bossCount}`);
console.log(`[verify-assets] backgrounds: ${bgCount}`);

if(enemyCount===0||bossCount===0||bgCount===0){
console.log("[verify-assets] warning: portraits/backgrounds non completi, verranno usati fallback procedurali.");
}

if(missing.length){
process.exit(1);
}
console.log("[verify-assets] OK");
