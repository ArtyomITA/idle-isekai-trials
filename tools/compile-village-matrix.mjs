import fs from "fs";
import path from "path";
import {modelEntries} from "../src/assets/assetCatalog3d.generated.js";

const root=process.cwd();
const outJson=path.join(root,"src","render","villageAssetMatrix.generated.json");
const outJs=path.join(root,"src","render","villageAssetMatrix.generated.js");
const outDoc=path.join(root,"docs","VILLAGE_ASSET_MATRIX.md");

const roleDefs={
    terrain_road:{category:"terrain",theme:"fantasy town",nameHint:"road",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/road.glb",scale:[1.02,1,1.02]},
    terrain_road_bend:{category:"terrain",theme:"fantasy town",nameHint:"road-bend",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/road-bend.glb",scale:[1.02,1,1.02]},
    terrain_road_corner:{category:"terrain",theme:"fantasy town",nameHint:"road-corner",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/road-corner.glb",scale:[1,1,1]},
    landmark_center:{category:"terrain",theme:"fantasy town",nameHint:"fountain-round",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/fountain-round.glb",scale:[1.45,1.45,1.45]},
    landmark_skills:{category:"props",theme:"fantasy town",nameHint:"windmill",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/windmill.glb",scale:[1.24,1.24,1.24]},
    landmark_forest:{category:"nature",theme:"fantasy town",nameHint:"tree-high-round",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/tree-high-round.glb",scale:[1.5,1.5,1.5]},
    landmark_training:{category:"structures",theme:"survival",nameHint:"workbench-anvil",fallback:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/workbench-anvil.glb",scale:[1.4,1.4,1.4]},
    landmark_pets:{category:"structures",theme:"survival",nameHint:"tent-canvas",fallback:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/tent-canvas.glb",scale:[1.3,1.3,1.3]},
    landmark_forge:{category:"structures",theme:"survival",nameHint:"structure",fallback:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/structure.glb",scale:[1.1,1.1,1.1]},
    landmark_guilds:{category:"props",theme:"fantasy town",nameHint:"watermill-wide",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/watermill-wide.glb",scale:[1.1,1.1,1.1]},
    landmark_events:{category:"structures",theme:"fantasy town",nameHint:"stall-red",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/stall-red.glb",scale:[1.2,1.2,1.2]},
    building_large:{category:"structures",theme:"survival",nameHint:"structure",fallback:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/structure.glb",scale:[1.05,1.05,1.05]},
    building_canvas:{category:"structures",theme:"survival",nameHint:"structure-canvas",fallback:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/structure-canvas.glb",scale:[1.02,1.02,1.02]},
    building_stall_red:{category:"structures",theme:"fantasy town",nameHint:"stall-red",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/stall-red.glb",scale:[1.02,1.02,1.02]},
    building_stall_green:{category:"structures",theme:"fantasy town",nameHint:"stall-green",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/stall-green.glb",scale:[1.02,1.02,1.02]},
    prop_fence:{category:"props",theme:"survival",nameHint:"fence",fallback:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/fence.glb",scale:[0.9,0.9,0.9]},
    prop_barrel:{category:"props",theme:"survival",nameHint:"barrel",fallback:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/barrel.glb",scale:[0.9,0.9,0.9]},
    prop_crate:{category:"props",theme:"survival",nameHint:"box",fallback:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/box.glb",scale:[0.9,0.9,0.9]},
    prop_lantern:{category:"props",theme:"fantasy town",nameHint:"lantern",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/lantern.glb",scale:[0.95,0.95,0.95]},
    prop_cart:{category:"props",theme:"fantasy town",nameHint:"cart",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/cart.glb",scale:[1,1,1]},
    prop_cart_high:{category:"props",theme:"fantasy town",nameHint:"cart-high",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/cart-high.glb",scale:[1,1,1]},
    prop_chest:{category:"props",theme:"survival",nameHint:"chest",fallback:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/chest.glb",scale:[1.1,1.1,1.1]},
    nature_tree_tall:{category:"nature",theme:"survival",nameHint:"tree-tall",fallback:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/tree-tall.glb",scale:[1,1,1]},
    nature_tree_round:{category:"nature",theme:"fantasy town",nameHint:"tree-high-round",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/tree-high-round.glb",scale:[1,1,1]},
    nature_tree_high:{category:"nature",theme:"fantasy town",nameHint:"tree-high",fallback:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/tree-high.glb",scale:[1,1,1]},
    nature_rock:{category:"nature",theme:"survival",nameHint:"rock-flat-grass",fallback:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/rock-flat-grass.glb",scale:[1.1,1.1,1.1]}
};

const placement={
    buildings:[
        {role:"building_large",x:-7.4,y:0,z:-3.6,rot:0.02},{role:"building_canvas",x:-5.2,y:0,z:-3.1,rot:-0.05},
        {role:"building_large",x:5.3,y:0,z:-3.7,rot:0.04},{role:"building_canvas",x:7.6,y:0,z:-3.2,rot:-0.05},
        {role:"building_canvas",x:-7.8,y:0,z:3.6,rot:0.06},{role:"building_large",x:-5.2,y:0,z:4.1,rot:-0.02},
        {role:"building_large",x:5.6,y:0,z:4.0,rot:0.03},{role:"building_canvas",x:8.1,y:0,z:3.7,rot:-0.05}
    ],
    markets:[
        {role:"building_stall_red",x:-9.2,y:0,z:0.9,rot:0.1},{role:"building_stall_green",x:-8.4,y:0,z:-0.6,rot:-0.2},
        {role:"building_stall_red",x:9.1,y:0,z:0.8,rot:-0.1},{role:"building_stall_green",x:8.2,y:0,z:-0.7,rot:0.2},
        {role:"building_stall_red",x:0.8,y:0,z:6.8,rot:0.14}
    ],
    props:[
        {role:"prop_cart",x:-3.2,y:0,z:2.1,rot:0.12},{role:"prop_cart_high",x:3.2,y:0,z:2.0,rot:-0.1},
        {role:"prop_lantern",x:-3.3,y:0,z:-1.1,rot:0},{role:"prop_lantern",x:3.3,y:0,z:-1.1,rot:0},
        {role:"prop_lantern",x:-3.3,y:0,z:1.1,rot:0},{role:"prop_lantern",x:3.3,y:0,z:1.1,rot:0},
        {role:"prop_fence",x:-2.3,y:0,z:-2.2,rot:0},{role:"prop_fence",x:0,y:0,z:-2.4,rot:0},{role:"prop_fence",x:2.3,y:0,z:-2.2,rot:0},
        {role:"prop_fence",x:-2.3,y:0,z:2.2,rot:0},{role:"prop_fence",x:0,y:0,z:2.4,rot:0},{role:"prop_fence",x:2.3,y:0,z:2.2,rot:0},
        {role:"prop_chest",x:6.1,y:0,z:6.2,rot:0.2}
    ],
    nature:[
        {role:"nature_tree_high",x:-11.8,y:0,z:-8.6,rot:0.3},{role:"nature_tree_round",x:-10.2,y:0,z:-3.9,rot:0.4},
        {role:"nature_tree_tall",x:-11.6,y:0,z:8.2,rot:0.2},{role:"nature_tree_high",x:11.8,y:0,z:-8.7,rot:0.6},
        {role:"nature_tree_round",x:10.8,y:0,z:-3.9,rot:0.4},{role:"nature_tree_tall",x:11.5,y:0,z:8.4,rot:0.2},
        {role:"nature_rock",x:-9.2,y:0,z:-6.3,rot:1.2},{role:"nature_rock",x:9.0,y:0,z:-6.1,rot:2.1},
        {role:"nature_rock",x:-7.0,y:0,z:10.1,rot:0.5},{role:"nature_rock",x:7.1,y:0,z:10.2,rot:0.3}
    ]
};

function score(entry,def){
    const source=`${entry.path} ${entry.key} ${entry.taxonomy}`.toLowerCase();
    let s=Number(entry.priority||0);
    if(def.category&&entry.taxonomy.startsWith(`${def.category}.`))s+=18;
    if(def.theme&&source.includes(def.theme.toLowerCase()))s+=10;
    if(def.nameHint&&source.includes(def.nameHint.toLowerCase()))s+=24;
    if(entry.format==="gltf")s+=6;
    if(entry.format==="glb")s+=4;
    if(entry.noise)s-=80;
    return s;
}

const matrixRoles={};
for(const [role,def] of Object.entries(roleDefs)){
    const candidates=modelEntries
        .filter((entry)=>["glb","gltf"].includes(entry.format))
        .map((entry)=>({entry,score:score(entry,def)}))
        .sort((a,b)=>b.score-a.score);
    const best=candidates[0]?.entry;
    matrixRoles[role]={
        role,
        category:def.category,
        theme:def.theme,
        name_hint:def.nameHint,
        path:best?.path||def.fallback,
        selected_key:best?.key||null,
        score:candidates[0]?.score||0,
        fallback:def.fallback,
        scale:def.scale
    };
}

const matrix={
    generatedAt:new Date().toISOString(),
    source:"src/assets/assetCatalog3d.generated.js",
    roles:matrixRoles,
    placement
};

fs.mkdirSync(path.dirname(outJson),{recursive:true});
fs.writeFileSync(outJson,`${JSON.stringify(matrix,null,2)}\n`,"utf8");
const js=[`export const villageAssetMatrix=${JSON.stringify(matrix,null,2)};`,`export default villageAssetMatrix;`,`""`].join("\n");
fs.writeFileSync(outJs,js,"utf8");

const lines=[];
lines.push("# VILLAGE ASSET MATRIX");
lines.push("");
lines.push(`- Generated: ${matrix.generatedAt}`);
lines.push(`- Roles: ${Object.keys(matrix.roles).length}`);
lines.push("");
lines.push("## Roles");
Object.values(matrix.roles).forEach((row)=>{
    lines.push(`- ${row.role}: ${row.path}`);
});
lines.push("");
lines.push("## Placement groups");
Object.entries(placement).forEach(([group,arr])=>{
    lines.push(`- ${group}: ${arr.length}`);
});
lines.push("");
fs.writeFileSync(outDoc,`${lines.join("\n")}\n`,"utf8");

console.log(`Written: ${path.relative(root,outJson).replace(/\\/g,"/")}`);
console.log(`Written: ${path.relative(root,outJs).replace(/\\/g,"/")}`);
console.log(`Written: ${path.relative(root,outDoc).replace(/\\/g,"/")}`);
console.log(`Roles: ${Object.keys(matrixRoles).length}`);
