// @file miniEvents.js - 40 mini-eventi foresta + eventi allenamento
// ME00 molto comune (30%), flavour comuni (65%), rari BE (4x1%)

export const MINI_EVENTS=[
// Molto comune - 30%
{id:"ME00",text:"Cammini e cammini e cammini… e non succede nulla.",weight:30,effect:null},
// Comuni flavour - nessun effetto
{id:"ME01",text:"Trovi una pietra 'perfetta da collezione'. La lasci lì.",weight:2,effect:null},
{id:"ME02",text:"Il vento porta un odore di minestra che non esiste.",weight:2,effect:null},
{id:"ME03",text:"Un'ombra ti segue. È la tua.",weight:2,effect:null},
{id:"ME04",text:"Un villager corrotto ti guarda e finge di non averti visto.",weight:2,effect:null},
{id:"ME05",text:"Una foglia cade drammaticamente. Applaudi dentro di te.",weight:2,effect:null},
{id:"ME06",text:"Un cartello dice: 'Qui una volta c'era un evento epico'.",weight:2,effect:null},
{id:"ME07",text:"Senti un suono di loot… era un sasso.",weight:2,effect:null},
{id:"ME08",text:"Una farfalla ti giudica e se ne va.",weight:2,effect:null},
{id:"ME09",text:"Il percorso sembra più lungo solo perché ci stai pensando.",weight:2,effect:null},
{id:"ME10",text:"Una pozzanghera riflette un te più forte.",weight:2,effect:null},
{id:"ME11",text:"Un corvo ti offre un bottone. Rifiuti con dignità.",weight:2,effect:null},
{id:"ME12",text:"Un fungo 'stranamente umano' ti saluta.",weight:2,effect:null},
{id:"ME13",text:"Un orco corrotto sta leggendo un libro di cucina.",weight:2,effect:null},
{id:"ME14",text:"Una statua antica ha la tua faccia. Imbarazzante.",weight:2,effect:null},
{id:"ME15",text:"Trovi un sentiero secondario. Non porta da nessuna parte.",weight:2,effect:null},
{id:"ME16",text:"Un suono di boss lontano. Forse era il tuo stomaco.",weight:2,effect:null},
{id:"ME17",text:"Una lucciola ti segue per 3 secondi e poi si annoia.",weight:2,effect:null},
{id:"ME18",text:"Vedi un forziere… era un ceppo.",weight:2,effect:null},
{id:"ME19",text:"Un elfo corrotto recita poesie al buio.",weight:2,effect:null},
{id:"ME20",text:"Ti sembra di aver già vissuto questo stage.",weight:2,effect:null},
{id:"ME21",text:"Una nube ha la forma del Re dei Demoni. Brivido gratis.",weight:2,effect:null},
{id:"ME22",text:"Un mercante appare… ma è solo un sasso con cappello.",weight:2,effect:null},
{id:"ME23",text:"Una finta trappola ti fa fare un salto inutile.",weight:2,effect:null},
{id:"ME24",text:"Trovi un foglietto: 'Non mollare.' Firmato: nessuno.",weight:2,effect:null},
{id:"ME25",text:"La foresta ti sussurra un segreto insondabile.",weight:2,effect:null},
{id:"ME26",text:"Un cane corrotto ti ignora. Dolore emotivo.",weight:2,effect:null},
{id:"ME27",text:"La musica cambia per un attimo e poi torna normale.",weight:2,effect:null},
{id:"ME28",text:"Un lampo lontano ti fa sentire protagonista.",weight:2,effect:null},
{id:"ME29",text:"Una roccia ha un nome inciso: 'Prova2'.",weight:2,effect:null},
{id:"ME30",text:"Un piccolo portale si apre e richiude timidissimo.",weight:1.5,effect:null},
{id:"ME31",text:"Un bardo corrotto fa soundcheck in mezzo agli alberi.",weight:1.5,effect:null},
{id:"ME32",text:"Un pipistrello ti batte il cinque immaginario.",weight:1.5,effect:null},
// Uncommon flavour
{id:"ME33",text:"Un NPC sussurra: 'La build tartaruga è reale.'",weight:1,effect:null},
{id:"ME34",text:"Vedi la tua barra BE lampeggiare… era un insetto.",weight:1,effect:null},
{id:"ME35",text:"Una freccia piantata indica 'non qui'.",weight:1,effect:null},
{id:"ME36",text:"Un piccolo demone ti chiede se hai già asceso oggi.",weight:1,effect:null},
// Rari - danno BE (1% ciascuno)
{id:"ME37",text:"Frammento di Memoria del Mondo. Senti un ricordo di una vita che non era tua.",weight:1,effect:{be:[1,3]},rare:true},
{id:"ME38",text:"Sigillo Dimenticato. Un simbolo si incide sulla tua arma per un istante.",weight:1,effect:{be:[1,3]},rare:true},
{id:"ME39",text:"Occhio del Re dei Demoni. Hai la certezza di essere osservato.",weight:1,effect:{be:[2,4]},rare:true},
{id:"ME40",text:"Scambio con un Mercante Fuori-Tempo. Scompare prima del ringraziamento.",weight:1,effect:{be:[1,2],gold:[50,150]},rare:true}
];

// Calcola peso totale e seleziona evento random
export function pickRandomEvent(){
const total=MINI_EVENTS.reduce((s,e)=>s+e.weight,0);
let r=Math.random()*total;
for(const e of MINI_EVENTS){r-=e.weight;if(r<=0)return e;}
return MINI_EVENTS[0];
}

// Applica effetto evento al player
export function applyEventEffect(event,player){
if(!event.effect)return null;
const result={};
if(event.effect.be){
const[min,max]=event.effect.be;
const amt=Math.floor(Math.random()*(max-min+1))+min;
player.be=(player.be||0)+amt;
result.be=amt;
}
if(event.effect.gold){
const[min,max]=event.effect.gold;
const amt=Math.floor(Math.random()*(max-min+1))+min;
player.gold+=amt;
result.gold=amt;
}
return result;
}
