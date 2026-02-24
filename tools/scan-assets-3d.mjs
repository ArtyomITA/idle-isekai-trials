import fs from "fs";
import path from "path";

const root=process.cwd();
const sourceDir=path.join(root,"assets","texture avanzate");
const outToon=path.join(root,"src","assets","assetTree3d.generated.toon");
const outJson=path.join(root,"src","assets","assetTree3d.generated.json");
const outDoc=path.join(root,"docs","ASSET_TREE_3D.md");

const includeExt=new Set([".png",".glb",".gltf",".fbx",".obj",".mtl",".xml"]);
const noiseTextureRe=/\/models\/(fbx format|obj format|glb format)\/textures\/(colormap|variation-[a-z])\.png$/i;

function toPosix(value){
    return value.replace(/\\/g,"/");
}

function sanitize(value){
    return String(value||"")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g,"_")
        .replace(/^_+|_+$/g,"");
}

function tokenize(value){
    return String(value||"")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g," ")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
}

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

function inferTaxonomy(tokens,relPath){
    const has=(v)=>tokens.includes(v);
    const hasAny=(arr)=>arr.some((v)=>tokens.includes(v));
    const p=relPath.toLowerCase();

    if(hasAny(["road","roads"])){
        if(hasAny(["bend"]))return"terrain.road_bend";
        if(hasAny(["corner","curve","curved"]))return"terrain.paving";
        return"terrain.road";
    }
    if(hasAny(["paving","path","floor","planks","stairs"]))return"terrain.paving";
    if(hasAny(["grass","ground","patch","soil","dirt","sand","mud"])){
        if(hasAny(["water","river","pond"]))return"terrain.water_edge";
        if(hasAny(["dirt","sand","mud"]))return"terrain.dirt";
        return"terrain.grass";
    }
    if(hasAny(["water","river","pond","fountain"]))return"terrain.water_edge";

    if(hasAny(["structure","house","hut","building","tower","forge","smith","cave","mine","ruin","guild"])){
        if(hasAny(["forge","anvil","workbench"]))return"structures.forge";
        if(hasAny(["guild","hall"]))return"structures.guild";
        if(hasAny(["cave","mine"]))return"structures.cave";
        if(hasAny(["ruin","broken"]))return"structures.ruins";
        return"structures.house";
    }
    if(hasAny(["stall","shop","market"]))return"structures.stall";

    if(hasAny(["sign","signpost"]))return"props.sign";
    if(hasAny(["barrel","drum"]))return"props.barrels";
    if(hasAny(["crate","box","chest"]))return"props.crates";
    if(hasAny(["lamp","lantern","torch"]))return"props.lamp";
    if(hasAny(["fence","gate","hedge"]))return"props.fence";
    if(hasAny(["banner","flag"]))return"props.banner";
    if(hasAny(["wheel","watermill","windmill"]))return"props.wheel";
    if(hasAny(["anvil","hammer","tool","blade"]))return"props.anvil";

    if(hasAny(["tree","bush","plant","flower","leaf"])){
        if(hasAny(["tall","high"]))return"nature.tree_tall";
        if(hasAny(["round","crooked"]))return"nature.tree_round";
        if(hasAny(["bush"]))return"nature.bush";
        return"nature.tree_round";
    }
    if(hasAny(["rock","stone","boulder"]))return"nature.rock";

    if(hasAny(["character","hero","human","orc","elf","demon","goblin","zombie","knight","wizard","ninja","soldier","witch","worker","pirate","viking"])){
        if(hasAny(["human","knight","soldier"]))return"characters.hero_race";
        if(hasAny(["goblin","zombie","orc","enemy"]))return"characters.enemy";
        return"characters.npc";
    }

    if(p.includes("ui-pack")||hasAny(["panel","button","banner_modernimg","label","icon","hud"])){
        if(hasAny(["label","banner","panel"]))return"ui_anchors.zone_labels";
        return"ui_anchors.click_targets";
    }

    return"misc.misc";
}

function inferUse(taxonomy,format,relPath){
    const use=[];
    if(["glb","gltf"].includes(format))use.push("village3d_primary");
    if(["png"].includes(format)&&/\/previews\//i.test(relPath))use.push("ui_fallback");
    if(["png"].includes(format)&&taxonomy.startsWith("ui_anchors."))use.push("ui_primary");
    if(["fbx","obj","mtl"].includes(format))use.push("source_only");
    if(["xml"].includes(format))use.push("atlas_meta");
    if(taxonomy.startsWith("characters."))use.push("character_profile");
    if(!use.length)use.push("reference");
    return use;
}

function scorePriority(entry){
    const tax=entry.taxonomy;
    const formatScore={gltf:120,glb:110,png:60,xml:20,obj:15,fbx:15,mtl:10}[entry.format]||1;
    let score=formatScore;
    if(tax.startsWith("terrain."))score+=40;
    if(tax.startsWith("structures."))score+=35;
    if(tax.startsWith("props."))score+=28;
    if(tax.startsWith("nature."))score+=20;
    if(tax.startsWith("characters."))score+=48;
    if(tax.startsWith("ui_anchors."))score+=12;
    if(entry.noise)score-=60;
    if(/\/previews\//i.test(entry.path))score-=8;
    return Math.max(1,score);
}

function buildKey(pack,relWithinPack,format){
    const withoutExt=relWithinPack.replace(/\.[^.]+$/,"");
    return sanitize(`${pack}_${withoutExt}_${format}`).replace(/_+/g,"_");
}

function findLicensePerPack(files){
    const map=new Map();
    for(const rel of files){
        const parts=rel.split("/");
        const pack=parts[2]||"unknown";
        const base=path.basename(rel).toLowerCase();
        if(base.startsWith("license")||base==="readme.txt"||base==="readme.md"){
            if(!map.has(pack))map.set(pack,rel);
        }
    }
    return map;
}

function safeValue(value){
    if(value===null||value===undefined||value==="")return"-";
    return String(value).replace(/"/g,"\\\"");
}

function toToon(manifest){
    const lines=[];
    lines.push(`meta generated_at=\"${safeValue(manifest.generatedAt)}\" source=\"${safeValue(manifest.source)}\" count=${manifest.count}`);
    manifest.packs.forEach((pack)=>{
        lines.push(`pack id=\"${safeValue(pack.id)}\" count=${pack.count} license_path=\"${safeValue(pack.license_path)}\"`);
    });
    manifest.entries.forEach((entry)=>{
        const use=entry.candidate_use.join("|");
        lines.push(
            `asset key=\"${safeValue(entry.key)}\" pack=\"${safeValue(entry.pack)}\" format=${entry.format} taxonomy=\"${safeValue(entry.taxonomy)}\" use=\"${safeValue(use)}\" priority=${entry.priority} noise=${entry.noise?1:0} path=\"${safeValue(entry.path)}\" related_texture=\"${safeValue(entry.related_texture)}\" preview_pair=\"${safeValue(entry.preview_pair)}\" license_path=\"${safeValue(entry.license_path)}\"`
        );
    });
    lines.push("");
    return lines.join("\n");
}

function writeDoc(manifest){
    const byFormat={};
    const byTaxonomy={};
    const byPack={};
    manifest.entries.forEach((entry)=>{
        byFormat[entry.format]=(byFormat[entry.format]||0)+1;
        byTaxonomy[entry.taxonomy]=(byTaxonomy[entry.taxonomy]||0)+1;
        byPack[entry.pack]=(byPack[entry.pack]||0)+1;
    });

    const topTax=Object.entries(byTaxonomy).sort((a,b)=>b[1]-a[1]).slice(0,40);
    const topPack=Object.entries(byPack).sort((a,b)=>b[1]-a[1]);

    const lines=[];
    lines.push("# ASSET TREE 3D");
    lines.push("");
    lines.push(`- Generated: ${manifest.generatedAt}`);
    lines.push(`- Source: \`${manifest.source}\``);
    lines.push(`- Entries: **${manifest.count}**`);
    lines.push("");
    lines.push("## Formats");
    Object.entries(byFormat).sort((a,b)=>b[1]-a[1]).forEach(([fmt,count])=>{
        lines.push(`- ${fmt}: ${count}`);
    });
    lines.push("");
    lines.push("## Packs");
    topPack.forEach(([pack,count])=>{
        const row=manifest.packs.find((p)=>p.id===pack);
        lines.push(`- ${pack}: ${count} (license: ${row?.license_path||"-"})`);
    });
    lines.push("");
    lines.push("## Top Taxonomy");
    topTax.forEach(([tax,count])=>{
        lines.push(`- ${tax}: ${count}`);
    });
    lines.push("");
    lines.push("## Files");
    lines.push("- `src/assets/assetTree3d.generated.toon`");
    lines.push("- `src/assets/assetTree3d.generated.json`");
    lines.push("- `src/assets/assetCatalog3d.generated.js` (via compile)");
    lines.push("");
    return lines.join("\n");
}

if(!fs.existsSync(sourceDir)){
    console.error("Missing source dir:",sourceDir);
    process.exit(1);
}

const allFiles=listFiles(sourceDir);
const relFiles=allFiles.map((abs)=>toPosix(path.relative(root,abs)));
const licenseByPack=findLicensePerPack(relFiles);
const fileSet=new Set(relFiles);

const seenKey=new Set();
const entries=[];
for(const abs of allFiles){
    const rel=toPosix(path.relative(root,abs));
    const relWithinSource=toPosix(path.relative(sourceDir,abs));
    const parts=rel.split("/");
    const pack=parts[2]||"unknown";
    const ext=path.extname(abs).toLowerCase();
    const format=ext.replace(".","");
    const base=path.basename(abs,ext).toLowerCase();
    const tokens=tokenize(`${rel} ${base}`);
    const taxonomy=inferTaxonomy(tokens,rel);
    const candidate_use=inferUse(taxonomy,format,rel);
    const noise=noiseTextureRe.test(rel);

    let key=buildKey(pack,relWithinSource,format);
    if(!key)key=`asset_${entries.length+1}`;
    if(seenKey.has(key)){
        let idx=2;
        while(seenKey.has(`${key}_${idx}`))idx++;
        key=`${key}_${idx}`;
    }
    seenKey.add(key);

    let preview_pair="";
    if(["glb","gltf","fbx","obj"].includes(format)){
        const previewCandidate=toPosix(path.join("assets","texture avanzate",pack,"Previews",`${base}.png`));
        if(fileSet.has(previewCandidate))preview_pair=previewCandidate;
    }

    let related_texture="";
    if(["glb","gltf","fbx","obj"].includes(format)){
        const textureCandidates=[
            toPosix(path.join("assets","texture avanzate",pack,"Models","GLB format","Textures","colormap.png")),
            toPosix(path.join("assets","texture avanzate",pack,"Models","FBX format","Textures","colormap.png")),
            toPosix(path.join("assets","texture avanzate",pack,"Models","OBJ format","Textures","colormap.png")),
            toPosix(path.join("assets","texture avanzate",pack,"Models","Textures","variation-a.png"))
        ];
        related_texture=textureCandidates.find((candidate)=>fileSet.has(candidate))||"";
    }

    const entry={
        key,
        path:rel,
        pack,
        format,
        name:base,
        taxonomy,
        category:taxonomy.split(".")[0]||"misc",
        taxonomy_type:taxonomy.split(".")[1]||"misc",
        candidate_use,
        related_texture,
        preview_pair,
        license_path:licenseByPack.get(pack)||"",
        noise
    };
    entry.priority=scorePriority(entry);
    entries.push(entry);
}

entries.sort((a,b)=>{
    if(b.priority!==a.priority)return b.priority-a.priority;
    return a.path.localeCompare(b.path);
});

const packMap=new Map();
entries.forEach((entry)=>{
    const row=packMap.get(entry.pack)||{id:entry.pack,count:0,license_path:entry.license_path||""};
    row.count++;
    if(!row.license_path&&entry.license_path)row.license_path=entry.license_path;
    packMap.set(entry.pack,row);
});

const manifest={
    generatedAt:new Date().toISOString(),
    source:"assets/texture avanzate",
    count:entries.length,
    packs:Array.from(packMap.values()).sort((a,b)=>b.count-a.count),
    entries
};

fs.mkdirSync(path.dirname(outToon),{recursive:true});
fs.mkdirSync(path.dirname(outJson),{recursive:true});
fs.mkdirSync(path.dirname(outDoc),{recursive:true});
fs.writeFileSync(outToon,toToon(manifest),"utf8");
fs.writeFileSync(outJson,`${JSON.stringify(manifest,null,2)}\n`,"utf8");
fs.writeFileSync(outDoc,`${writeDoc(manifest)}\n`,"utf8");

console.log(`Written: ${toPosix(path.relative(root,outToon))}`);
console.log(`Written: ${toPosix(path.relative(root,outJson))}`);
console.log(`Written: ${toPosix(path.relative(root,outDoc))}`);
console.log(`Entries: ${manifest.count}`);
