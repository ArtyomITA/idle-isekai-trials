import fs from "fs";
import path from "path";

const root=process.cwd();
const inToon=path.join(root,"src","assets","assetTree3d.generated.toon");
const outJs=path.join(root,"src","assets","assetCatalog3d.generated.js");

function unquote(value){
    if(value===undefined||value===null)return"";
    const v=String(value).trim();
    if(v.startsWith("\"")&&v.endsWith("\"")){
        return v.slice(1,-1).replace(/\\\"/g,"\"");
    }
    return v;
}

function parseLine(line){
    const out={};
    const regex=/([a-zA-Z0-9_]+)=((?:\"(?:\\\"|[^\"])*\")|[^\s]+)/g;
    let match;
    while((match=regex.exec(line))){
        out[match[1]]=unquote(match[2]);
    }
    return out;
}

function scoreEntry(entry){
    let score=Number(entry.priority)||1;
    if(entry.format==="gltf")score+=12;
    if(entry.format==="glb")score+=10;
    if(entry.taxonomy?.startsWith("terrain."))score+=8;
    if(entry.taxonomy?.startsWith("structures."))score+=6;
    if(entry.taxonomy?.startsWith("characters."))score+=12;
    if(entry.noise)score-=50;
    return score;
}

function buildZoneHints(modelEntries){
    const pick=(taxonomyContains,nameHint)=>{
        const filtered=modelEntries.filter((entry)=>{
            if(taxonomyContains&&!entry.taxonomy.includes(taxonomyContains))return false;
            if(nameHint&&!`${entry.path} ${entry.key}`.toLowerCase().includes(nameHint))return false;
            return true;
        }).sort((a,b)=>scoreEntry(b)-scoreEntry(a));
        return filtered[0]?.key||null;
    };

    return{
        skills:{landmark:pick("props.anvil","blade")||pick("props.anvil","")},
        forest:{landmark:pick("nature.tree","tree")||pick("nature.","tree")},
        training:{landmark:pick("structures.forge","workbench")||pick("props.anvil","anvil")},
        pets:{landmark:pick("structures.house","tent")||pick("props.crates","chest")},
        forge:{landmark:pick("structures.forge","")||pick("props.anvil","")},
        guilds:{landmark:pick("structures.guild","windmill")||pick("props.wheel","watermill")},
        events:{landmark:pick("structures.stall","stall")||pick("props.banner","banner")}
    };
}

if(!fs.existsSync(inToon)){
    console.error(`Missing TOON input: ${path.relative(root,inToon)}`);
    process.exit(1);
}

const lines=fs.readFileSync(inToon,"utf8").split(/\r?\n/).map((line)=>line.trim()).filter(Boolean);
const meta={};
const entries=[];

for(const line of lines){
    if(line.startsWith("meta ")){
        Object.assign(meta,parseLine(line));
        continue;
    }
    if(!line.startsWith("asset "))continue;
    const row=parseLine(line);
    const candidate_use=(row.use||"").split("|").filter(Boolean);
    const entry={
        key:row.key,
        path:row.path,
        pack:row.pack,
        format:(row.format||"").toLowerCase(),
        taxonomy:row.taxonomy||"misc.misc",
        candidate_use,
        priority:Number(row.priority||0),
        noise:row.noise==="1",
        related_texture:row.related_texture&&row.related_texture!=="-"?row.related_texture:null,
        preview_pair:row.preview_pair&&row.preview_pair!=="-"?row.preview_pair:null,
        license_path:row.license_path&&row.license_path!=="-"?row.license_path:null
    };
    entries.push(entry);
}

const runtimeEntries=entries
    .filter((entry)=>["glb","gltf","png"].includes(entry.format))
    .filter((entry)=>!(entry.noise&&entry.format==="png"))
    .filter((entry)=>!entry.path.toLowerCase().includes("/models/fbx format/textures/"))
    .filter((entry)=>!entry.path.toLowerCase().includes("/models/obj format/textures/"))
    .sort((a,b)=>scoreEntry(b)-scoreEntry(a));

const modelEntries=runtimeEntries.filter((entry)=>["glb","gltf"].includes(entry.format));
const textureEntries=runtimeEntries.filter((entry)=>entry.format==="png");

const materialPairs={};
modelEntries.forEach((entry)=>{
    if(entry.related_texture)materialPairs[entry.key]=entry.related_texture;
});

const zoneHints=buildZoneHints(modelEntries);
const generatedAt=meta.generated_at||new Date().toISOString();

const jsLines=[];
jsLines.push(`export const generatedAt=${JSON.stringify(generatedAt)};`);
jsLines.push(`export const source=${JSON.stringify(meta.source||"assets/texture avanzate")};`);
jsLines.push(`export const totalEntries=${entries.length};`);
jsLines.push(`export const runtimeEntries=${JSON.stringify(runtimeEntries,null,2)};`);
jsLines.push(`export const modelEntries=${JSON.stringify(modelEntries,null,2)};`);
jsLines.push(`export const textureEntries=${JSON.stringify(textureEntries,null,2)};`);
jsLines.push(`export const materialPairs=${JSON.stringify(materialPairs,null,2)};`);
jsLines.push(`export const zoneHints=${JSON.stringify(zoneHints,null,2)};`);
jsLines.push("export default runtimeEntries;");
jsLines.push("");

fs.mkdirSync(path.dirname(outJs),{recursive:true});
fs.writeFileSync(outJs,jsLines.join("\n"),"utf8");

console.log(`Written: ${path.relative(root,outJs).replace(/\\/g,"/")}`);
console.log(`Runtime entries: ${runtimeEntries.length}`);
console.log(`Model entries: ${modelEntries.length}`);
