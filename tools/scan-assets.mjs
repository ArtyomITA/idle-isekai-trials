import fs from "fs";
import path from "path";

const root=process.cwd();
const advancedRoot=path.join(root,"assets","texture avanzate");
const outJson=path.join(root,"src","assets","assetManifest.generated.json");
const outJs=path.join(root,"src","assets","assetManifest.generated.js");

const includeExt=new Set([".png"]);

const tagRules=[
{match:/kenney_fantasy-town-kit/i,tags:["kenney_fantasy_town","fantasy_town"]},
{match:/kenney_ui-pack-adventure/i,tags:["ui_adventure","ui"]},
{match:/kenney_survival-kit/i,tags:["survival"]},
{match:/kenney_mini-dungeon/i,tags:["mini_dungeon","dungeon"]},
{match:/kenney_platformer-kit/i,tags:["platformer"]},
{match:/ultimate animated character pack/i,tags:["ultimate_character_pack","character_pack"]},
{match:/previews/i,tags:["preview"]},
{match:/spritesheet/i,tags:["spritesheet","tilesheet"]},
{match:/textures/i,tags:["texture"]},
{match:/models/i,tags:["model_texture"]},
{match:/character|hero|orc|human|elf|demon|zombie|goblin|knight/i,tags:["character"]},
{match:/icon|badge|button|panel|progress|banner/i,tags:["icon"]},
{match:/tree|rock|road|floor|grass|block|tile/i,tags:["terrain"]},
];

const tokenize=(value)=>value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g," ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

const sanitize=(value)=>value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g,"_")
    .replace(/^_+|_+$/g,"");

const toPosix=(value)=>value.replace(/\\/g,"/");

function listFiles(dir){
    const out=[];
    const stack=[dir];
    while(stack.length){
        const current=stack.pop();
        const entries=fs.readdirSync(current,{withFileTypes:true});
        for(const entry of entries){
            const full=path.join(current,entry.name);
            if(entry.isDirectory()){
                stack.push(full);
                continue;
            }
            const ext=path.extname(entry.name).toLowerCase();
            if(includeExt.has(ext))out.push(full);
        }
    }
    return out;
}

function deriveTags(relPath){
    const normalized=toPosix(relPath).toLowerCase();
    const tags=new Set();
    for(const rule of tagRules){
        if(rule.match.test(normalized)){
            rule.tags.forEach((tag)=>tags.add(tag));
        }
    }

    const rawTokens=tokenize(normalized);
    for(const token of rawTokens){
        if(token.length<3)continue;
        if(["assets","texture","avanzate","preview","previews","models","format","spritesheet","textures","variation","default","sample","pack"].includes(token))continue;
        if(token.match(/^\d+$/))continue;
        tags.add(token);
    }

    if(!tags.has("tilesheet")&&!normalized.includes("/spritesheet/")&&!normalized.includes("sheet")){
        tags.add("single");
    }
    return Array.from(tags);
}

function buildKey(relFromAdvanced){
    const normalized=toPosix(relFromAdvanced);
    const segments=normalized.split("/");
    const pack=segments[0]||"pack";
    const folderSegments=segments.slice(1,-1);
    const name=path.basename(segments.at(-1)||"",path.extname(segments.at(-1)||""));
    const parts=[sanitize(pack)];
    folderSegments.forEach((segment)=>{
        const token=sanitize(segment);
        if(token&&token!=="previews"&&token!=="spritesheet"&&token!=="png")parts.push(token);
    });
    parts.push(sanitize(name));
    return parts.filter(Boolean).join("_");
}

function makeUniqueKey(key,seen){
    if(!seen.has(key)){
        seen.add(key);
        return key;
    }
    let index=2;
    let next=`${key}_${index}`;
    while(seen.has(next)){
        index++;
        next=`${key}_${index}`;
    }
    seen.add(next);
    return next;
}

if(!fs.existsSync(advancedRoot)){
    console.error("Directory non trovata:",advancedRoot);
    process.exit(1);
}

const files=listFiles(advancedRoot);
const seenKeys=new Set();
const manifestEntries=files.map((filePath)=>{
    const relToRoot=toPosix(path.relative(root,filePath));
    const relToAdvanced=toPosix(path.relative(advancedRoot,filePath));
    const key=makeUniqueKey(buildKey(relToAdvanced),seenKeys);
    const tags=deriveTags(relToRoot);
    return{key,path:relToRoot,tags};
}).sort((a,b)=>a.path.localeCompare(b.path));

const manifest={
    generatedAt:new Date().toISOString(),
    source:"assets/texture avanzate",
    count:manifestEntries.length,
    entries:manifestEntries
};

fs.mkdirSync(path.dirname(outJson),{recursive:true});
fs.writeFileSync(outJson,`${JSON.stringify(manifest,null,2)}\n`,"utf8");

const jsModule=[
`export const generatedAt=${JSON.stringify(manifest.generatedAt)};`,
`export const source=${JSON.stringify(manifest.source)};`,
`export const count=${manifest.count};`,
`export const entries=${JSON.stringify(manifest.entries,null,2)};`,
"export default entries;",
""
].join("\n");
fs.writeFileSync(outJs,jsModule,"utf8");

console.log(`Manifest scritto: ${toPosix(path.relative(root,outJson))}`);
console.log(`Modulo scritto: ${toPosix(path.relative(root,outJs))}`);
console.log(`File PNG indicizzati: ${manifest.count}`);
