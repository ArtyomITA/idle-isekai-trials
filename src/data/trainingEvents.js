// @file trainingEvents.js - Eventi interruzione allenamento player e pet
// Player: 10 eventi, Pet: 10 eventi - aggiungono secondi di pausa

export const PLAYER_TRAINING_EVENTS=[
{id:"AT01",text:"Mi sono stirato un muscolo.",pause:3},
{id:"AT02",text:"Ho visto un'ombra sospetta e ho perso il ritmo.",pause:4},
{id:"AT03",text:"Il maestro ha iniziato un discorso motivazionale infinito.",pause:5},
{id:"AT04",text:"Una zanzara corrotto-epica mi ha scelto.",pause:3},
{id:"AT05",text:"Ho controllato per sbaglio il mercato.",pause:2},
{id:"AT06",text:"Un NPC mi ha chiesto indicazioni.",pause:4},
{id:"AT07",text:"Ho fatto un esercizio 'troppo perfetto' e mi sono emozionato.",pause:3},
{id:"AT08",text:"Il vento mi ha rubato la concentrazione.",pause:2},
{id:"AT09",text:"Una foglia ha deciso di atterrare sulla mia faccia.",pause:2},
{id:"AT10",text:"Ho ripensato alla mia ultima build.",pause:5}
];

export const PET_TRAINING_EVENTS=[
{id:"PT01",text:"Lo slime con cui {pet} stava giocando è stato schiacciato. Ops.",pause:4},
{id:"PT02",text:"{pet} ha trovato una farfalla e ha deciso che è priorità assoluta.",pause:3},
{id:"PT03",text:"{pet} si è addormentato con enorme convinzione.",pause:5},
{id:"PT04",text:"{pet} ha litigato con la sua ombra.",pause:3},
{id:"PT05",text:"{pet} ha chiesto una pausa emotiva.",pause:4},
{id:"PT06",text:"{pet} ha inseguito un sasso leggendario immaginario.",pause:3},
{id:"PT07",text:"Un NPC è venuto a complimentarsi con {pet}.",pause:2},
{id:"PT08",text:"{pet} ha confuso l'allenamento con una festa.",pause:4},
{id:"PT09",text:"{pet} ha perso un accessorio e lo sta cercando drammaticamente.",pause:5},
{id:"PT10",text:"{pet} ha guardato la foresta e ha scelto il caos interiore.",pause:3}
];

// Chance interruzione (15% per ciclo)
export const INTERRUPT_CHANCE=0.15;

// Seleziona evento casuale
export function pickPlayerTrainingEvent(){
return PLAYER_TRAINING_EVENTS[Math.floor(Math.random()*PLAYER_TRAINING_EVENTS.length)];
}

export function pickPetTrainingEvent(petName){
const e=PET_TRAINING_EVENTS[Math.floor(Math.random()*PET_TRAINING_EVENTS.length)];
return{...e,text:e.text.replace(/{pet}/g,petName)};
}

// Config allenamento
export const PLAYER_TRAINING_CONFIG={
timePerPoint:10000, // 10 secondi per +1 stat
stats:["atk","hp","critChance","critDamage"],
statLabels:{atk:"ATK",hp:"HP",critChance:"Crit%",critDamage:"CritDmg"}
};

export const PET_TRAINING_CONFIG={
timePerCycle:25000, // 20-30s, usiamo 25
failChance:0.45, // 45% fail
stats:["atk","hp","critChance","critDamage"],
legendaryFailReduction:0.05 // -5% fail per leggendari
};
