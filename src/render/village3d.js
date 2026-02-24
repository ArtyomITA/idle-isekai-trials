const THREE_MODULE_PATH="https://esm.sh/three@0.181.0";
const GLTF_LOADER_PATH="https://esm.sh/three@0.181.0/examples/jsm/loaders/GLTFLoader.js";

import GameStore from "../core/store.js";
import layoutConfig from "./villageLayout.generated.js";
import villageAssetMatrix from "./villageAssetMatrix.generated.js";
import {zoneHints} from "../assets/assetCatalog3d.generated.js";
import {getModelEntry} from "../assets/assetResolver.js";
import {resolveHeroAppearance,resolveForestEnemyProfiles} from "../assets/characterResolver.js";

const FALLBACK={
    groundLarge:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/grass-large.glb",
    groundPatch:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/patch-grass-large.glb",
    groundSmall:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/grass.glb",
    road:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/road.glb",
    roadBend:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/road-bend.glb",
    roadCorner:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/road-corner.glb",
    fountain:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/fountain-round.glb",
    stall:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/stall-red.glb",
    windmill:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/windmill.glb",
    watermill:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/watermill.glb",
    treeHigh:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/tree-high.glb",
    treeRound:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/tree-high-round.glb",
    treeTall:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/tree-tall.glb",
    anvil:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/workbench-anvil.glb",
    tent:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/tent-canvas.glb",
    sign:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/signpost.glb",
    chest:"assets/texture avanzate/kenney_mini-dungeon/Models/GLB format/chest.glb",
    rock:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/rock-flat-grass.glb",
    structure:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/structure.glb",
    fence:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/fence.glb",
    barrel:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/barrel.glb",
    crate:"assets/texture avanzate/kenney_survival-kit/Models/GLB format/box.glb",
    lantern:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/lantern.glb",
    wallDoor:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/wall-door.glb",
    wallWindowGlass:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/wall-window-glass.glb",
    wallBlock:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/wall-block.glb",
    wallCorner:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/wall-corner.glb",
    roofHighGable:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/roof-high-gable.glb",
    roofHighGableEnd:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/roof-high-gable-end.glb",
    roofHighPoint:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/roof-high-point.glb",
    roofHighCorner:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/roof-high-corner.glb",
    roofHighFlat:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/roof-high-flat.glb",
    cart:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/cart.glb",
    cartHigh:"assets/texture avanzate/kenney_fantasy-town-kit_2.0/Models/GLB format/cart-high.glb",
    hero:"assets/texture avanzate/Ultimate Animated Character Pack - Nov 2019/glTF/Knight_Golden_Male.gltf",
    goblin:"assets/texture avanzate/Ultimate Animated Character Pack - Nov 2019/glTF/Goblin_Male.gltf",
    zombie:"assets/texture avanzate/Ultimate Animated Character Pack - Nov 2019/glTF/Zombie_Male.gltf",
    orc:"assets/texture avanzate/kenney_mini-dungeon/Models/GLB format/character-orc.glb"
};

function url(path){
    return encodeURI(path);
}

function seedRandom(seed){
    let t=(seed||1337)>>>0;
    return()=>{
        t+=0x6D2B79F5;
        let x=Math.imul(t^t>>>15,1|t);
        x^=x+Math.imul(x^x>>>7,61|x);
        return((x^x>>>14)>>>0)/4294967296;
    };
}

function hexToNumber(value,fallback){
    if(typeof value==="number")return value;
    const text=String(value||"").trim().replace(/^#/,"");
    if(!text)return fallback;
    const num=Number.parseInt(text,16);
    return Number.isFinite(num)?num:fallback;
}

export async function createVillage3DController(phaserScene){
    try{
        return await new Village3DController(phaserScene).init();
    }catch(error){
        console.error("Village3D disabilitato:",error);
        return null;
    }
}

class Village3DController{
    constructor(phaserScene){
        this.phaserScene=phaserScene;
        this.layout=layoutConfig;
        this.zoneAnchors={};
        this.ready=false;
        this.THREE=null;
        this.renderer=null;
        this.camera=null;
        this.scene3d=null;
        this.world=null;
        this.clock=null;
        this.loader=null;
        this.modelCache=new Map();
        this.modelLookupLog=new Map();
        this.hero=null;
        this.heroRoot=null;
        this.heroWeapon=null;
        this.heroMixer=null;
        this.heroActions={idle:null,run:null};
        this.heroMoveTarget=null;
        this.heroMoveDone=null;
        this.heroSpeed=this.layout.hero?.speed||7.8;
        this.mixers=[];
        this.rotatingMeshes=[];
        this.rand=seedRandom(this.layout.meta?.seed||1337);
        this.assetMatrix=villageAssetMatrix;
    }

    async init(){
        const [threeModule,{GLTFLoader}]=await Promise.all([
            import(THREE_MODULE_PATH),
            import(GLTF_LOADER_PATH)
        ]);
        this.THREE=threeModule;
        const T=this.THREE;

        this.scene3d=new T.Scene();
        this.world=new T.Group();
        this.scene3d.add(this.world);
        this.clock=new T.Clock();

        const cam=this.layout.camera||{};
        this.camera=new T.PerspectiveCamera(cam.fov||44,16/9,0.1,220);
        this.camera.position.set(cam.x||0,cam.y||16.2,cam.z||23.4);
        this.camera.lookAt(0,cam.look_y||0.9,0);

        this.renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false});
        this.renderer.domElement.classList.add("village-3d-canvas");
        this.renderer.outputColorSpace=T.SRGBColorSpace;
        this.renderer.toneMapping=T.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure=this.layout.theme?.lighting?.exposure||1.14;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));

        const container=this.phaserScene.game.canvas?.parentElement||document.getElementById("game-container");
        if(!container)throw new Error("Container canvas non trovato");
        container.appendChild(this.renderer.domElement);

        this.loader=new GLTFLoader();
        this.addLights();
        await this.buildVillage(this.layout,null);

        this.syncCanvasSize();
        this.phaserScene.scale.on("resize",this.syncCanvasSize,this);
        this.phaserScene.events.on(Phaser.Scenes.Events.UPDATE,this.update,this);
        this.phaserScene.events.on(Phaser.Scenes.Events.POST_UPDATE,this.render,this);
        this.ready=true;
        return this;
    }

    addLights(){
        const T=this.THREE;
        const light=this.layout.theme?.lighting||{};
        const dayTint=hexToNumber(light.day_tint,0xfff4d8);

        const hemi=new T.HemisphereLight(0xcbe4ff,0x203025,light.hemi_intensity||0.74);
        this.scene3d.add(hemi);

        const amb=new T.AmbientLight(0xffffff,light.ambient_intensity||0.54);
        this.scene3d.add(amb);

        const sun=new T.DirectionalLight(dayTint,light.sun_intensity||1.08);
        sun.position.set(16,24,10);
        this.scene3d.add(sun);

        const fill=new T.DirectionalLight(0x7cb3ff,light.fill_intensity||0.44);
        fill.position.set(-12,12,-18);
        this.scene3d.add(fill);

        const rim=new T.DirectionalLight(0x9bd2ff,light.rim_intensity||0.34);
        rim.position.set(0,9,-18);
        this.scene3d.add(rim);
    }

    getZoneAnchor(zoneId){
        return this.zoneAnchors[zoneId]||null;
    }

    getWorldAnchor(zoneId){
        return this.getZoneAnchor(zoneId);
    }

    resolveModelPath({key,category,theme,nameHints=[],zone="",fallbackPath=""}={}){
        if(key){
            const direct=getModelEntry({nameHint:key,preferredFormats:["gltf","glb"]});
            if(direct)return direct.path;
        }
        const hints=Array.isArray(nameHints)?nameHints:[nameHints];
        for(const hint of hints){
            if(!hint)continue;
            const entry=getModelEntry({category,theme,nameHint:hint,zone,preferredFormats:["gltf","glb"]});
            if(entry){
                this.modelLookupLog.set(`${category}:${theme}:${hint}`,entry.path);
                return entry.path;
            }
        }
        if(zone&&zoneHints?.[zone]?.landmark){
            const zoneKey=zoneHints[zone].landmark;
            const zoneEntry=getModelEntry({nameHint:zoneKey,preferredFormats:["gltf","glb"]});
            if(zoneEntry)return zoneEntry.path;
        }
        return fallbackPath||null;
    }

    matrixPath(role,fallbackPath){
        const row=this.assetMatrix?.roles?.[role];
        return row?.path||fallbackPath;
    }

    matrixScale(role,fallback=[1,1,1]){
        const row=this.assetMatrix?.roles?.[role];
        return Array.isArray(row?.scale)&&row.scale.length===3?row.scale:fallback;
    }

    setZoneAnchorsFromLayout(){
        const fallback={
            skills:{x:-8.8,y:0,z:-2.8},
            forest:{x:0,y:0,z:-10.1},
            training:{x:8.9,y:0,z:-2.9},
            pets:{x:7.4,y:0,z:7.2},
            forge:{x:0.6,y:0,z:10.3},
            guilds:{x:-7.7,y:0,z:7.2},
            events:{x:-9.5,y:0,z:1.3}
        };
        const zones=this.layout.zones||{};
        Object.entries(fallback).forEach(([id,anchor])=>{
            const fromLayout=zones[id]?.anchor;
            if(Array.isArray(fromLayout)&&fromLayout.length>=3){
                this.zoneAnchors[id]={x:fromLayout[0],y:fromLayout[1],z:fromLayout[2]};
                return;
            }
            this.zoneAnchors[id]=anchor;
        });
    }

    async buildVillage(layoutConfig,catalog){
        this.layout=layoutConfig||this.layout;
        this.catalog=catalog||null;
        this.setZoneAnchorsFromLayout();
        await this.buildGround();
        await this.buildRoads();
        await this.buildDistrictLandmarks();
        await this.buildDistrictStructures();
        await this.setHeroAppearance({raceId:GameStore.player?.raceId||"human",classId:GameStore.player?.classId||GameStore.player?.subclassId||"warrior"});
        await this.buildForestMonsters();
        await this.buildWorldDecor();
    }

    createTerrainPad(){
        const T=this.THREE;
        const world=this.layout.world||{};
        const palette=this.layout.theme?.palette||{};
        const baseColor=hexToNumber(palette.ground,0x2a4d34);
        const skirtColor=hexToNumber(palette.ground_skirt,0x1b2d22);

        const base=new T.Mesh(
            new T.BoxGeometry(world.width||32,world.base_height||0.82,world.depth||26),
            new T.MeshStandardMaterial({color:baseColor,roughness:0.9,metalness:0.03})
        );
        base.position.set(0,-(world.base_height||0.82)*0.52,0);
        this.world.add(base);

        const skirt=new T.Mesh(
            new T.BoxGeometry((world.width||32)+1.6,world.skirt_height||0.58,(world.depth||26)+1.6),
            new T.MeshStandardMaterial({color:skirtColor,roughness:0.96,metalness:0.03})
        );
        skirt.position.set(0,-(world.base_height||0.82)-((world.skirt_height||0.58)*0.5),0);
        this.world.add(skirt);
    }

    async buildGround(){
        this.createTerrainPad();

        const groundLarge=this.resolveModelPath({category:"terrain",theme:"survival",nameHints:["grass-large","ground-large"],fallbackPath:FALLBACK.groundLarge});
        const groundPatch=this.resolveModelPath({category:"terrain",theme:"survival",nameHints:["patch-grass-large","patch-grass"],fallbackPath:FALLBACK.groundPatch});
        const groundSmall=this.resolveModelPath({category:"terrain",theme:"survival",nameHints:["grass","ground"],fallbackPath:FALLBACK.groundSmall});

        const mainScale=[1.12,1,1.12];
        const patchScale=[1.05,1,1.05];
        const size=await this.measureFootprint(groundLarge,mainScale);
        const stepX=Math.max(2.1,size.x*0.92);
        const stepZ=Math.max(2.1,size.z*0.92);

        for(let x=-4;x<=4;x++){
            for(let z=-3;z<=3;z++){
                await this.spawn(groundLarge,{position:[x*stepX,0,z*stepZ],scale:mainScale,rotY:(x+z)%2===0?0:Math.PI*0.5});
            }
        }

        for(let x=-5;x<=5;x++){
            await this.spawn(groundPatch,{position:[x*stepX,0,-4*stepZ],scale:patchScale,rotY:Math.PI});
            await this.spawn(groundPatch,{position:[x*stepX,0,4*stepZ],scale:patchScale,rotY:0});
        }
        for(let z=-3;z<=3;z++){
            await this.spawn(groundSmall,{position:[-5.2*stepX,0,z*stepZ],scale:[1.22,1,1.22],rotY:Math.PI*0.5});
            await this.spawn(groundSmall,{position:[5.2*stepX,0,z*stepZ],scale:[1.22,1,1.22],rotY:-Math.PI*0.5});
        }
    }

    async spawnRoadLine(road,start,end,scale=[1.05,1,1.05],step=2.05){
        const dx=end.x-start.x;
        const dz=end.z-start.z;
        const length=Math.hypot(dx,dz);
        const segments=Math.max(1,Math.round(length/step));
        for(let i=0;i<=segments;i++){
            const t=i/segments;
            const x=start.x+(dx*t);
            const z=start.z+(dz*t);
            const rot=Math.abs(dx)>=Math.abs(dz)?0:Math.PI*0.5;
            await this.spawn(road,{position:[x,0,z],scale,rotY:rot});
        }
    }

    async buildRoads(){
        const road=this.matrixPath("terrain_road",FALLBACK.road);
        const roadBend=this.matrixPath("terrain_road_bend",FALLBACK.roadBend);
        const roadCorner=this.matrixPath("terrain_road_corner",FALLBACK.roadCorner);
        const roads=this.layout.roads||{};
        const roadScale=this.matrixScale("terrain_road",[1.02,1,1.02]);
        const roadSize=await this.measureFootprint(road,roadScale);
        const step=Math.max(1.8,Math.min(2.2,roadSize.z*0.9||2.02));

        const trunkTargets=[
            {x:0,z:-9.4},
            {x:0,z:9.8},
            {x:-8.6,z:0.2},
            {x:8.4,z:0.2}
        ];
        for(const target of trunkTargets){
            await this.spawnRoadLine(road,{x:0,z:0},target,roadScale,step);
        }

        const pathTargets=Object.values(this.zoneAnchors||{});
        for(const anchor of pathTargets){
            if(!anchor)continue;
            const mid={x:anchor.x*0.65,z:anchor.z*0.35};
            await this.spawnRoadLine(road,{x:0,z:0},mid,[0.94,1,0.94],step);
            await this.spawnRoadLine(road,mid,{x:anchor.x*0.88,z:anchor.z*0.86},[0.9,1,0.9],step);
        }

        const ring=Number(roads.ring_offset||3.45)*step;
        await this.spawn(roadBend,{position:[-ring,0,-ring],scale:[1.04,1,1.04],rotY:0});
        await this.spawn(roadBend,{position:[ring,0,-ring],scale:[1.04,1,1.04],rotY:Math.PI*0.5});
        await this.spawn(roadBend,{position:[ring,0,ring],scale:[1.04,1,1.04],rotY:Math.PI});
        await this.spawn(roadBend,{position:[-ring,0,ring],scale:[1.04,1,1.04],rotY:Math.PI*1.5});

        await this.spawn(roadCorner,{position:[-step*2.2,0,-step*0.7],scale:[0.94,1,0.94],rotY:Math.PI*0.5});
        await this.spawn(roadCorner,{position:[step*2.2,0,step*0.7],scale:[0.94,1,0.94],rotY:Math.PI*1.5});

        const fountain=this.matrixPath("landmark_center",FALLBACK.fountain);
        await this.spawn(fountain,{position:[0,0,0],scale:this.matrixScale("landmark_center",[1.45,1.45,1.45])});
    }

    async buildDistrictLandmarks(){
        const place=async(id,role,opts={})=>{
            const anchor=this.getZoneAnchor(id);
            if(!anchor)return;
            const modelPath=this.matrixPath(role,opts.fallbackPath);
            const scale=this.matrixScale(role,opts.scale||[1,1,1]);
            await this.spawn(modelPath,{position:[anchor.x,anchor.y,anchor.z],scale,rotY:opts.rotY||0,rotate:!!opts.rotate});
        };

        await place("skills","landmark_skills",{fallbackPath:FALLBACK.windmill,scale:[1.24,1.24,1.24],rotY:-Math.PI*0.16,rotate:true});
        await place("forest","landmark_forest",{fallbackPath:FALLBACK.treeRound,scale:[1.58,1.58,1.58]});
        await place("training","landmark_training",{fallbackPath:FALLBACK.anvil,scale:[1.46,1.46,1.46],rotY:Math.PI*0.32});
        await place("pets","landmark_pets",{fallbackPath:FALLBACK.tent,scale:[1.34,1.34,1.34],rotY:Math.PI*0.35});
        await place("forge","landmark_forge",{fallbackPath:FALLBACK.structure,scale:[1.2,1.2,1.2],rotY:Math.PI*0.2});
        await place("guilds","landmark_guilds",{fallbackPath:FALLBACK.watermill,scale:[1.12,1.12,1.12],rotY:-Math.PI*0.1,rotate:true});
        await place("events","landmark_events",{fallbackPath:FALLBACK.stall,scale:[1.3,1.3,1.3],rotY:Math.PI*0.06});

        const forestAnchor=this.getZoneAnchor("forest");
        if(forestAnchor){
            const treeHigh=this.matrixPath("nature_tree_high",FALLBACK.treeHigh);
            await this.spawn(treeHigh,{position:[forestAnchor.x-1.9,0,forestAnchor.z-1.1],scale:[1.28,1.28,1.28],rotY:Math.PI*0.2});
            await this.spawn(treeHigh,{position:[forestAnchor.x+2.2,0,forestAnchor.z-0.8],scale:[1.22,1.22,1.22],rotY:-Math.PI*0.15});
        }
    }

    async buildDistrictStructures(){
        const matrix=this.assetMatrix?.placement||{};
        const placeRole=async(item)=>{
            const path=this.matrixPath(item.role,null);
            if(!path)return;
            const scale=this.matrixScale(item.role,[1,1,1]);
            await this.spawn(path,{position:[item.x||0,item.y||0,item.z||0],scale,rotY:item.rot||0,rotate:!!item.rotate});
        };

        for(const item of (matrix.buildings||[]))await placeRole(item);
        for(const item of (matrix.markets||[]))await placeRole(item);
        for(const item of (matrix.props||[]))await placeRole(item);
    }

    async buildForestMonsters(){
        const forest=this.getZoneAnchor("forest")||{x:0,y:0,z:-10};
        const enemies=resolveForestEnemyProfiles();
        const positions=[[-2.3,0,-0.9],[2.3,0,-0.2],[0,0,1.8]];
        for(let i=0;i<3;i++){
            const profile=enemies[i];
            const path=profile?.path||[FALLBACK.goblin,FALLBACK.zombie,FALLBACK.orc][i];
            await this.spawnCharacter(path,{
                position:[forest.x+positions[i][0],forest.y+positions[i][1],forest.z+positions[i][2]],
                scale:[1.5,1.5,1.5],
                rotY:(i===1?-Math.PI*0.2:Math.PI*0.24),
                animCandidates:["Idle","Walk"]
            });
        }
    }

    async buildWorldDecor(){
        const matrix=this.assetMatrix?.placement||{};
        for(const item of (matrix.nature||[])){
            const path=this.matrixPath(item.role,null);
            if(!path)continue;
            const scale=this.matrixScale(item.role,[1,1,1]);
            await this.spawn(path,{position:[item.x||0,item.y||0,item.z||0],scale,rotY:item.rot||0});
        }
    }

    pickAnimationClip(animations,names=[]){
        if(!Array.isArray(animations)||animations.length===0)return null;
        for(const wanted of names){
            const clip=animations.find((row)=>row?.name===wanted);
            if(clip)return clip;
        }
        return animations[0]||null;
    }

    async buildHero(){
        return this.setHeroAppearance({raceId:GameStore.player?.raceId||"human",classId:GameStore.player?.classId||GameStore.player?.subclassId||"warrior"});
    }

    async setHeroAppearance({raceId="human",classId="warrior"}={}){
        const profile=resolveHeroAppearance({raceId,classId});
        const modelPath=profile.heroModelPath||FALLBACK.hero;
        const start=this.layout.hero?.start||[0,0,1.8];

        if(this.heroRoot){
            this.world.remove(this.heroRoot);
            this.heroRoot=null;
        }
        if(this.heroWeapon){
            this.world.remove(this.heroWeapon);
            this.heroWeapon=null;
        }
        this.heroMixer=null;
        this.heroActions={idle:null,run:null};

        this.heroRoot=await this.spawnCharacter(modelPath,{
            position:[start[0],start[1],start[2]],
            scale:[2.28,2.28,2.28],
            rotY:Math.PI,
            bindAsHero:true,
            animCandidates:["Idle","Run","Walk"],
            accent:profile.accent
        });
        this.hero=this.heroRoot;

        if(profile.weaponModelPath){
            this.heroWeapon=await this.spawn(profile.weaponModelPath,{position:[start[0]+0.38,start[1],start[2]-0.08],scale:[0.74,0.74,0.74],rotY:Math.PI*0.42,snap:false});
            if(this.heroWeapon&&this.heroRoot){
                this.heroRoot.add(this.heroWeapon);
                this.heroWeapon.position.set(0.16,0.84,0.18);
            }
        }

        this.playHeroAction("idle",true);
        return profile;
    }

    async spawnCharacter(path,opts={}){
        const gltf=await this.loadModel(path);
        const actor=gltf.scene.clone(true);
        const {
            position=[0,0,0],
            scale=[1,1,1],
            rotY=0,
            bindAsHero=false,
            animCandidates=["Idle","Walk"],
            accent=0x6fa3ff
        }=opts;
        actor.position.set(position[0],position[1],position[2]);
        actor.scale.set(scale[0],scale[1],scale[2]);
        actor.rotation.y=rotY;
        this.snapToGround(actor,position[1]);
        actor.traverse((node)=>{
            if(node.isMesh){
                node.castShadow=true;
                node.receiveShadow=true;
                if(node.material?.isMeshStandardMaterial){
                    node.material.roughness=Math.min(1,Math.max(0,node.material.roughness*(this.layout.theme?.material?.roughness_bias||0.86)));
                    node.material.metalness=Math.min(1,Math.max(0,node.material.metalness*(this.layout.theme?.material?.metalness_bias||0.05)));
                    node.material.emissive=new this.THREE.Color(accent);
                    node.material.emissiveIntensity=this.layout.theme?.material?.toon_emissive||0.17;
                    node.material.needsUpdate=true;
                }
            }
        });
        this.world.add(actor);

        if(Array.isArray(gltf.animations)&&gltf.animations.length){
            const mixer=new this.THREE.AnimationMixer(actor);
            this.mixers.push(mixer);
            const idleClip=this.pickAnimationClip(gltf.animations,[animCandidates[0],"Idle","Walk","Run"]);
            const runClip=this.pickAnimationClip(gltf.animations,[animCandidates[1],"Run","Walk","Idle"]);
            if(bindAsHero){
                this.heroMixer=mixer;
                this.heroActions.idle=idleClip?mixer.clipAction(idleClip):null;
                this.heroActions.run=runClip?mixer.clipAction(runClip):null;
            }else{
                const action=idleClip?mixer.clipAction(idleClip):null;
                if(action){
                    action.reset().setEffectiveTimeScale(0.92).setEffectiveWeight(1).play();
                }
            }
        }

        return actor;
    }

    playHeroAction(name,instant=false){
        const target=name==="run"?this.heroActions.run:this.heroActions.idle;
        const other=name==="run"?this.heroActions.idle:this.heroActions.run;
        if(!target)return;
        if(other&&other.isRunning())other.fadeOut(instant?0.05:0.18);
        target.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(instant?0.05:0.18).play();
    }

    cancelHeroMove(){
        this.heroMoveTarget=null;
        this.heroMoveDone=null;
        this.playHeroAction("idle");
    }

    moveHeroTo(zoneId,onArrive){
        if(!this.ready||!this.heroRoot)return false;
        const anchor=this.getZoneAnchor(zoneId);
        if(!anchor)return false;
        this.heroMoveTarget=new this.THREE.Vector3(anchor.x,this.layout.hero?.start?.[1]||0,anchor.z+0.75);
        this.heroMoveDone=onArrive||null;
        this.playHeroAction("run");
        return true;
    }

    projectToScreen(vec3){
        if(!this.camera||!this.renderer||!vec3)return null;
        const v=new this.THREE.Vector3(vec3.x,vec3.y,vec3.z);
        v.project(this.camera);
        const width=this.renderer.domElement.clientWidth||this.renderer.domElement.width;
        const height=this.renderer.domElement.clientHeight||this.renderer.domElement.height;
        return{
            x:(v.x*0.5+0.5)*width,
            y:(-v.y*0.5+0.5)*height,
            visible:v.z>-1&&v.z<1
        };
    }

    async loadModel(path){
        const key=url(path);
        if(this.modelCache.has(key))return this.modelCache.get(key);
        const gltf=await new Promise((resolve,reject)=>{
            this.loader.load(key,resolve,undefined,reject);
        });
        this.modelCache.set(key,gltf);
        return gltf;
    }

    async measureFootprint(path,scale=[1,1,1]){
        const gltf=await this.loadModel(path);
        const probe=gltf.scene.clone(true);
        probe.scale.set(scale[0],scale[1],scale[2]);
        const box=new this.THREE.Box3().setFromObject(probe);
        const size=new this.THREE.Vector3();
        box.getSize(size);
        return size;
    }

    snapToGround(mesh,baseY=0){
        const box=new this.THREE.Box3().setFromObject(mesh);
        if(!Number.isFinite(box.min.y))return;
        mesh.position.y+=baseY-box.min.y;
    }

    async spawn(path,opts={}){
        const gltf=await this.loadModel(path);
        const mesh=gltf.scene.clone(true);
        const{position=[0,0,0],scale=[1,1,1],rotY=0,rotate=false,snap=true}=opts;
        mesh.position.set(position[0],position[1],position[2]);
        mesh.scale.set(scale[0],scale[1],scale[2]);
        mesh.rotation.y=rotY;
        if(snap)this.snapToGround(mesh,position[1]);
        mesh.traverse((node)=>{
            if(node.isMesh){
                node.castShadow=true;
                node.receiveShadow=true;
            }
        });
        this.world.add(mesh);
        if(rotate)this.rotatingMeshes.push(mesh);
        return mesh;
    }

    syncCanvasSize(){
        const phaserCanvas=this.phaserScene.game.canvas;
        if(!phaserCanvas||!this.renderer)return;
        const width=this.phaserScene.scale.gameSize.width;
        const height=this.phaserScene.scale.gameSize.height;
        this.renderer.setSize(width,height,false);
        this.camera.aspect=width/height;
        this.camera.updateProjectionMatrix();

        this.renderer.domElement.style.width=`${phaserCanvas.clientWidth}px`;
        this.renderer.domElement.style.height=`${phaserCanvas.clientHeight}px`;
    }

    update(_,deltaMs){
        if(!this.ready)return;
        const dt=Math.min((deltaMs||16)/1000,0.05);

        for(const mixer of this.mixers)mixer.update(dt);

        if(this.heroMoveTarget&&this.heroRoot){
            const toTarget=this.heroMoveTarget.clone().sub(this.heroRoot.position);
            const dist=toTarget.length();
            const step=this.heroSpeed*dt;
            if(dist<=step){
                this.heroRoot.position.copy(this.heroMoveTarget);
                this.heroMoveTarget=null;
                this.playHeroAction("idle");
                if(this.heroMoveDone){
                    const done=this.heroMoveDone;
                    this.heroMoveDone=null;
                    done();
                }
            }else{
                toTarget.normalize();
                this.heroRoot.position.addScaledVector(toTarget,step);
                const lookPoint=this.heroMoveTarget.clone();
                lookPoint.y=this.heroRoot.position.y;
                this.heroRoot.lookAt(lookPoint);
            }
        }

        const t=this.clock?.getElapsedTime?.()||0;
        const heroX=this.heroRoot?.position?.x||0;
        const heroZ=this.heroRoot?.position?.z||0;
        const camCfg=this.layout.camera||{};
        const dynamicZ=(camCfg.z||23.4)+heroZ*0.06;
        const minZ=camCfg.min_z||22.4;
        const maxZ=camCfg.max_z||24.6;
        this.camera.position.x=Math.sin(t*0.16)*1.15+heroX*(camCfg.follow||0.14);
        this.camera.position.z=Math.max(minZ,Math.min(maxZ,dynamicZ));
        this.camera.lookAt(heroX*0.16,camCfg.look_y||0.9,heroZ*0.12);

        for(const mesh of this.rotatingMeshes){
            mesh.rotation.y+=0.0023;
        }
    }

    render(){
        if(!this.ready||!this.renderer)return;
        this.renderer.render(this.scene3d,this.camera);
    }

    destroy(){
        this.phaserScene.scale.off("resize",this.syncCanvasSize,this);
        this.phaserScene.events.off(Phaser.Scenes.Events.UPDATE,this.update,this);
        this.phaserScene.events.off(Phaser.Scenes.Events.POST_UPDATE,this.render,this);
        this.cancelHeroMove();
        if(this.renderer){
            this.renderer.dispose();
            const canvas=this.renderer.domElement;
            if(canvas?.parentNode)canvas.parentNode.removeChild(canvas);
        }
        this.mixers.length=0;
        this.rotatingMeshes.length=0;
        this.ready=false;
    }
}
