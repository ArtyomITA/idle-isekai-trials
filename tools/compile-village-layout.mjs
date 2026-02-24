import fs from "fs";
import path from "path";

const root=process.cwd();
const layoutToml=path.join(root,"assets","config","village_layout.toml");
const themeToml=path.join(root,"assets","config","village_theme.toml");
const outJson=path.join(root,"src","render","villageLayout.generated.json");
const outJs=path.join(root,"src","render","villageLayout.generated.js");

function parseValue(raw){
    const value=String(raw||"").trim();
    if(value.startsWith("\"")&&value.endsWith("\""))return value.slice(1,-1).replace(/\\\"/g,"\"");
    if(value==="true")return true;
    if(value==="false")return false;
    if(value.startsWith("[")&&value.endsWith("]")){
        const inner=value.slice(1,-1).trim();
        if(!inner)return[];
        return splitComma(inner).map((part)=>parseValue(part));
    }
    if(/^[-+]?\d+(\.\d+)?$/.test(value))return Number(value);
    return value;
}

function splitComma(value){
    const out=[];
    let current="";
    let depth=0;
    let inQuote=false;
    for(let i=0;i<value.length;i++){
        const ch=value[i];
        if(ch==='"'&&value[i-1]!=="\\")inQuote=!inQuote;
        if(!inQuote){
            if(ch==='[')depth++;
            if(ch===']')depth--;
            if(ch===','&&depth===0){
                out.push(current.trim());
                current="";
                continue;
            }
        }
        current+=ch;
    }
    if(current.trim())out.push(current.trim());
    return out;
}

function parseToml(text){
    const rootObj={};
    let section=[];
    const lines=text.split(/\r?\n/);
    for(let line of lines){
        line=line.trim();
        if(!line||line.startsWith("#"))continue;
        const hashIndex=line.indexOf("#");
        if(hashIndex>=0)line=line.slice(0,hashIndex).trim();
        if(!line)continue;
        const sectionMatch=line.match(/^\[([^\]]+)\]$/);
        if(sectionMatch){
            section=sectionMatch[1].split(".").map((s)=>s.trim()).filter(Boolean);
            continue;
        }
        const kv=line.match(/^([A-Za-z0-9_\-]+)\s*=\s*(.+)$/);
        if(!kv)continue;
        const key=kv[1].trim();
        const value=parseValue(kv[2].trim());
        let target=rootObj;
        for(const part of section){
            if(!target[part]||typeof target[part]!=="object")target[part]={};
            target=target[part];
        }
        target[key]=value;
    }
    return rootObj;
}

function normalizeZoneMap(zones){
    const out={};
    Object.entries(zones||{}).forEach(([id,row])=>{
        const anchor=Array.isArray(row.anchor)?row.anchor:[0,0,0];
        out[id]={
            anchor:[Number(anchor[0]||0),Number(anchor[1]||0),Number(anchor[2]||0)],
            district:row.district||"core",
            marker_offset:Array.isArray(row.marker_offset)?row.marker_offset.map((n)=>Number(n||0)):[0,0,0]
        };
    });
    return out;
}

function normalizeRoad(road){
    return{
        main_step:Number(road?.main_step||2.05),
        main_span:Number(road?.main_span||5),
        ring_offset:Number(road?.ring_offset||4.6),
        branch_offsets:Array.isArray(road?.branch_offsets)?road.branch_offsets.map((n)=>Number(n||0)):[-2.4,2.4],
        curb_enabled:road?.curb_enabled!==false
    };
}

function normalizeLighting(light){
    return{
        exposure:Number(light?.exposure||1.12),
        hemi_intensity:Number(light?.hemi_intensity||0.72),
        ambient_intensity:Number(light?.ambient_intensity||0.54),
        sun_intensity:Number(light?.sun_intensity||1.05),
        fill_intensity:Number(light?.fill_intensity||0.42),
        rim_intensity:Number(light?.rim_intensity||0.34),
        day_tint:String(light?.day_tint||"#ffffff")
    };
}

if(!fs.existsSync(layoutToml)||!fs.existsSync(themeToml)){
    console.error("Missing config files in assets/config");
    process.exit(1);
}

const layoutRaw=parseToml(fs.readFileSync(layoutToml,"utf8"));
const themeRaw=parseToml(fs.readFileSync(themeToml,"utf8"));

const layout={
    generatedAt:new Date().toISOString(),
    meta:{
        version:Number(layoutRaw.meta?.version||1),
        seed:Number(layoutRaw.meta?.seed||1337),
        unit:Number(layoutRaw.meta?.unit||1)
    },
    world:{
        width:Number(layoutRaw.world?.width||32),
        depth:Number(layoutRaw.world?.depth||26),
        base_height:Number(layoutRaw.world?.base_height||0.82),
        skirt_height:Number(layoutRaw.world?.skirt_height||0.58)
    },
    camera:{
        fov:Number(layoutRaw.camera?.fov||44),
        x:Number(layoutRaw.camera?.x||0),
        y:Number(layoutRaw.camera?.y||16.2),
        z:Number(layoutRaw.camera?.z||23.4),
        follow:Number(layoutRaw.camera?.follow||0.14),
        min_z:Number(layoutRaw.camera?.min_z||22.4),
        max_z:Number(layoutRaw.camera?.max_z||24.6),
        look_y:Number(layoutRaw.camera?.look_y||0.9)
    },
    hero:{
        start:Array.isArray(layoutRaw.hero?.start)?layoutRaw.hero.start.map((n)=>Number(n||0)):[0,0,1.8],
        speed:Number(layoutRaw.hero?.speed||7.5)
    },
    roads:normalizeRoad(layoutRaw.roads||{}),
    zones:normalizeZoneMap(layoutRaw.zones||{}),
    dressing:{
        tree_density:Number(layoutRaw.dressing?.tree_density||0.72),
        prop_density:Number(layoutRaw.dressing?.prop_density||0.66),
        edge_density:Number(layoutRaw.dressing?.edge_density||0.74),
        max_props:Number(layoutRaw.dressing?.max_props||72)
    },
    theme:{
        palette:{
            ground:String(themeRaw.palette?.ground||"#2a4d34"),
            ground_skirt:String(themeRaw.palette?.ground_skirt||"#1b2d22"),
            road:String(themeRaw.palette?.road||"#55606d"),
            accent:String(themeRaw.palette?.accent||"#c99a3e")
        },
        lighting:normalizeLighting(themeRaw.lighting||{}),
        material:{
            roughness_bias:Number(themeRaw.material?.roughness_bias||0.86),
            metalness_bias:Number(themeRaw.material?.metalness_bias||0.05),
            toon_emissive:Number(themeRaw.material?.toon_emissive||0.16)
        }
    }
};

fs.mkdirSync(path.dirname(outJson),{recursive:true});
fs.writeFileSync(outJson,`${JSON.stringify(layout,null,2)}\n`,"utf8");

const js=[
`export const layoutConfig=${JSON.stringify(layout,null,2)};`,
"export default layoutConfig;",
""
].join("\n");
fs.writeFileSync(outJs,js,"utf8");

console.log(`Written: ${path.relative(root,outJson).replace(/\\/g,"/")}`);
console.log(`Written: ${path.relative(root,outJs).replace(/\\/g,"/")}`);
