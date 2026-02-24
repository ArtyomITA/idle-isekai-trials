// @file items.js - Database completo: armi, armature, consumabili, eventi, frasi
// Tier 1-5 = early, Tier 6-10 = Ascension Gate (≥10 asc per armi)

export const SWORDS=[
{id:"sword_1",tier:1,name:"Spada del Recluta",slot:"weapon",type:"sword",bonuses:{atk:8,hp:10},reqAsc:0,price:200},
{id:"sword_2",tier:2,name:"Lama del Bosco",slot:"weapon",type:"sword",bonuses:{atk:16,hp:20},reqAsc:0,price:500},
{id:"sword_3",tier:3,name:"Spada del Rintocco",slot:"weapon",type:"sword",bonuses:{atk:28,hp:35},reqAsc:0,price:1200},
{id:"sword_4",tier:4,name:"Fendente d'Acciaio",slot:"weapon",type:"sword",bonuses:{atk:45,hp:60},reqAsc:0,price:3000},
{id:"sword_5",tier:5,name:"Spada del Capitano Errante",slot:"weapon",type:"sword",bonuses:{atk:65,hp:90},reqAsc:0,price:7500},
{id:"sword_6",tier:6,name:"Lama delle Dieci Rinascite",slot:"weapon",type:"sword",bonuses:{atk:90,hp:130,critDamage:0.05},reqAsc:10,price:18000},
{id:"sword_7",tier:7,name:"Spada del Patto Infranto",slot:"weapon",type:"sword",bonuses:{atk:120,hp:180,critDamage:0.08},reqAsc:10,price:45000},
{id:"sword_8",tier:8,name:"Furia del Mondo Successivo",slot:"weapon",type:"sword",bonuses:{atk:155,hp:240,critDamage:0.12},reqAsc:10,price:110000},
{id:"sword_9",tier:9,name:"Brandatore di Destini",slot:"weapon",type:"sword",bonuses:{atk:195,hp:310,critDamage:0.16},reqAsc:10,price:275000},
{id:"sword_10",tier:10,name:"Excalibur del Ciclo Infinito",slot:"weapon",type:"sword",bonuses:{atk:240,hp:400,critDamage:0.22},reqAsc:10,price:700000}
];

export const STAVES=[
{id:"staff_1",tier:1,name:"Bastone di Cenere",slot:"weapon",type:"staff",bonuses:{atk:7,critDamage:0.04},reqAsc:0,price:200},
{id:"staff_2",tier:2,name:"Verga delle Lucciole",slot:"weapon",type:"staff",bonuses:{atk:14,critDamage:0.08},reqAsc:0,price:500},
{id:"staff_3",tier:3,name:"Scettro del Primo Sigillo",slot:"weapon",type:"staff",bonuses:{atk:24,critDamage:0.12},reqAsc:0,price:1200},
{id:"staff_4",tier:4,name:"Bastone delle Rune Vive",slot:"weapon",type:"staff",bonuses:{atk:38,critDamage:0.18},reqAsc:0,price:3000},
{id:"staff_5",tier:5,name:"Scettro del Santuario Spezzato",slot:"weapon",type:"staff",bonuses:{atk:55,critDamage:0.26},reqAsc:0,price:7500},
{id:"staff_6",tier:6,name:"Verga della Memoria Cremisi",slot:"weapon",type:"staff",bonuses:{atk:78,critDamage:0.36,hp:60},reqAsc:10,price:18000},
{id:"staff_7",tier:7,name:"Scettro dei Mille Diagrammi",slot:"weapon",type:"staff",bonuses:{atk:105,critDamage:0.48,hp:90},reqAsc:10,price:45000},
{id:"staff_8",tier:8,name:"Bastone del Sole Nero",slot:"weapon",type:"staff",bonuses:{atk:138,critDamage:0.62,hp:130},reqAsc:10,price:110000},
{id:"staff_9",tier:9,name:"Archiscettro del Vuoto Gentile",slot:"weapon",type:"staff",bonuses:{atk:175,critDamage:0.78,hp:180},reqAsc:10,price:275000},
{id:"staff_10",tier:10,name:"Bastone dell'Ultima Formula",slot:"weapon",type:"staff",bonuses:{atk:220,critDamage:0.98,hp:250},reqAsc:10,price:700000}
];

export const BOWS=[
{id:"bow_1",tier:1,name:"Arco di Rovi",slot:"weapon",type:"bow",bonuses:{atk:6,critChance:0.015},reqAsc:0,price:200},
{id:"bow_2",tier:2,name:"Arco del Cacciatore Calmo",slot:"weapon",type:"bow",bonuses:{atk:12,critChance:0.03},reqAsc:0,price:500},
{id:"bow_3",tier:3,name:"Arco di Quercia Antica",slot:"weapon",type:"bow",bonuses:{atk:22,critChance:0.045},reqAsc:0,price:1200},
{id:"bow_4",tier:4,name:"Arco del Vento Corto",slot:"weapon",type:"bow",bonuses:{atk:35,critChance:0.065},reqAsc:0,price:3000},
{id:"bow_5",tier:5,name:"Arco del Branco Lunare",slot:"weapon",type:"bow",bonuses:{atk:52,critChance:0.09},reqAsc:0,price:7500},
{id:"bow_6",tier:6,name:"Arco della Freccia Ricordata",slot:"weapon",type:"bow",bonuses:{atk:72,critChance:0.12,critDamage:0.08},reqAsc:10,price:18000},
{id:"bow_7",tier:7,name:"Arco dei Dieci Sospiri",slot:"weapon",type:"bow",bonuses:{atk:98,critChance:0.15,critDamage:0.12},reqAsc:10,price:45000},
{id:"bow_8",tier:8,name:"Longbow della Caccia Astrale",slot:"weapon",type:"bow",bonuses:{atk:128,critChance:0.185,critDamage:0.18},reqAsc:10,price:110000},
{id:"bow_9",tier:9,name:"Arco del Giudizio Silenzioso",slot:"weapon",type:"bow",bonuses:{atk:165,critChance:0.22,critDamage:0.25},reqAsc:10,price:275000},
{id:"bow_10",tier:10,name:"Arco della Settima Settimana",slot:"weapon",type:"bow",bonuses:{atk:210,critChance:0.26,critDamage:0.35},reqAsc:10,price:700000}
];

export const HELMETS=[
{id:"helm_1",tier:1,name:"Elmo di Cuoio Grezzo",slot:"helmet",bonuses:{hp:20},reqAsc:0,price:150},
{id:"helm_2",tier:2,name:"Casco del Viandante",slot:"helmet",bonuses:{hp:40,critDamage:0.02},reqAsc:0,price:400},
{id:"helm_3",tier:3,name:"Elmo delle Prime Battaglie",slot:"helmet",bonuses:{hp:70,critDamage:0.04},reqAsc:0,price:1000},
{id:"helm_4",tier:4,name:"Elmo d'Acciaio Umile",slot:"helmet",bonuses:{hp:110,critDamage:0.06},reqAsc:0,price:2500},
{id:"helm_5",tier:5,name:"Cimiero del Guardaboschi",slot:"helmet",bonuses:{hp:160,critDamage:0.08},reqAsc:0,price:6000},
{id:"helm_6",tier:6,name:"Elmo del Ricordo",slot:"helmet",bonuses:{hp:220,critDamage:0.11},reqAsc:0,price:15000},
{id:"helm_7",tier:7,name:"Maschera del Comandante",slot:"helmet",bonuses:{hp:300,critDamage:0.14},reqAsc:0,price:38000},
{id:"helm_8",tier:8,name:"Elmo della Fortezza Nomade",slot:"helmet",bonuses:{hp:390,critDamage:0.18},reqAsc:0,price:95000},
{id:"helm_9",tier:9,name:"Corona del Sangue Freddo",slot:"helmet",bonuses:{hp:500,critDamage:0.23},reqAsc:0,price:240000},
{id:"helm_10",tier:10,name:"Diadema del Sopravvissuto",slot:"helmet",bonuses:{hp:650,critDamage:0.30},reqAsc:0,price:600000}
];

export const BRACERS=[
{id:"bracer_1",tier:1,name:"Bracciali di Stoffa",slot:"gloves",bonuses:{critChance:0.01},reqAsc:0,price:120},
{id:"bracer_2",tier:2,name:"Polsini dell'Addestramento",slot:"gloves",bonuses:{critChance:0.02,atk:4},reqAsc:0,price:300},
{id:"bracer_3",tier:3,name:"Bracciali del Duello",slot:"gloves",bonuses:{critChance:0.035,atk:8},reqAsc:0,price:750},
{id:"bracer_4",tier:4,name:"Polsi d'Argento",slot:"gloves",bonuses:{critChance:0.05,atk:14},reqAsc:0,price:1900},
{id:"bracer_5",tier:5,name:"Bracciali del Predatore",slot:"gloves",bonuses:{critChance:0.07,atk:22},reqAsc:0,price:4800},
{id:"bracer_6",tier:6,name:"Polsini della Precisione",slot:"gloves",bonuses:{critChance:0.095,atk:32},reqAsc:0,price:12000},
{id:"bracer_7",tier:7,name:"Bracciali delle Tre Frecce",slot:"gloves",bonuses:{critChance:0.12,atk:45},reqAsc:0,price:30000},
{id:"bracer_8",tier:8,name:"Polsi del Ritmo Infranto",slot:"gloves",bonuses:{critChance:0.15,atk:60},reqAsc:0,price:75000},
{id:"bracer_9",tier:9,name:"Bracciali dell'Occhio Finale",slot:"gloves",bonuses:{critChance:0.185,atk:80},reqAsc:0,price:190000},
{id:"bracer_10",tier:10,name:"Polsini del Colpo Perfetto",slot:"gloves",bonuses:{critChance:0.22,atk:105},reqAsc:0,price:480000}
];

export const BOOTS=[
{id:"boot_1",tier:1,name:"Stivali di Tela",slot:"boots",bonuses:{hp:15,critChance:0.005},reqAsc:0,price:100},
{id:"boot_2",tier:2,name:"Scarpe del Sentiero",slot:"boots",bonuses:{hp:35,critChance:0.012},reqAsc:0,price:250},
{id:"boot_3",tier:3,name:"Stivali del Vagabondo",slot:"boots",bonuses:{hp:60,critChance:0.02},reqAsc:0,price:650},
{id:"boot_4",tier:4,name:"Calzari di Cuoio Rinforzato",slot:"boots",bonuses:{hp:95,critChance:0.03},reqAsc:0,price:1600},
{id:"boot_5",tier:5,name:"Stivali del Passo Lungo",slot:"boots",bonuses:{hp:140,critChance:0.045},reqAsc:0,price:4000},
{id:"boot_6",tier:6,name:"Calzari del Cielo Basso",slot:"boots",bonuses:{hp:200,critChance:0.065},reqAsc:0,price:10000},
{id:"boot_7",tier:7,name:"Stivali della Fuga Intelligente",slot:"boots",bonuses:{hp:280,critChance:0.085},reqAsc:0,price:25000},
{id:"boot_8",tier:8,name:"Calzari della Danza di Guerra",slot:"boots",bonuses:{hp:380,critChance:0.11},reqAsc:0,price:62000},
{id:"boot_9",tier:9,name:"Stivali del Tempo Rubato",slot:"boots",bonuses:{hp:510,critChance:0.14},reqAsc:0,price:155000},
{id:"boot_10",tier:10,name:"Calzari del Mondo Nuovo",slot:"boots",bonuses:{hp:680,critChance:0.18},reqAsc:0,price:390000}
];

export const CONSUMABLES=[
{id:"potion_small",tier:1,name:"Pozione Piccola",price:80,type:"consumable",heal:50,desc:"Cura 50 HP"},
{id:"potion_medium",tier:2,name:"Pozione Media",price:250,type:"consumable",heal:150,desc:"Cura 150 HP"},
{id:"potion_large",tier:3,name:"Pozione Grande",price:800,type:"consumable",heal:400,desc:"Cura 400 HP"},
{id:"potion_full",tier:4,name:"Elisir Completo",price:2500,type:"consumable",heal:9999,desc:"Cura HP al massimo"},
{id:"tonic_xp",tier:5,name:"Tonico dell'Esperienza",price:4200,type:"consumable",xp:1800,desc:"Conferisce XP bonus immediata"},
{id:"voucher_gold",tier:5,name:"Voucher del Mercante",price:4500,type:"consumable",gold:3500,desc:"Ottieni oro immediato"},
{id:"sigil_pack_s",tier:6,name:"Sacca Sigilli Piccola",price:6500,type:"consumable",soulSigils:45,desc:"Contiene Soul Sigils"},
{id:"sigil_pack_m",tier:7,name:"Sacca Sigilli Media",price:14500,type:"consumable",soulSigils:110,desc:"Contiene più Soul Sigils"},
{id:"pet_feed_basic",tier:6,name:"Mangime Pet Base",price:9000,type:"consumable",petShards:20,desc:"Aggiunge Pet Shards"},
{id:"pet_feed_epic",tier:8,name:"Mangime Pet Epico",price:26000,type:"consumable",petShards:65,desc:"Aggiunge molti Pet Shards"},
{id:"war_draft",tier:9,name:"Contratto di Guerra",price:48000,type:"consumable",xp:9000,gold:12000,desc:"Pacchetto XP e Oro"}
];

function makeExtraTierItem(base,idPrefix,namePrefix,slotOrType,tier,scaleAtk,scaleHp,scaleCrit,scaleCritDmg){
const b={...(base?.bonuses||{})};
const bonuses={};
if(b.atk)bonuses.atk=Math.round(b.atk*scaleAtk);
if(b.hp)bonuses.hp=Math.round(b.hp*scaleHp);
if(b.critChance)bonuses.critChance=Number((b.critChance*scaleCrit).toFixed(4));
if(b.critDamage)bonuses.critDamage=Number((b.critDamage*scaleCritDmg).toFixed(4));
return{
id:`${idPrefix}_${tier}`,
tier,
name:`${namePrefix} ${tier}`,
slot:base.slot||slotOrType,
type:base.type||slotOrType,
bonuses,
reqAsc:tier>=11?12:base.reqAsc||0,
price:Math.round((base.price||1000)*Math.pow(2.15,tier-10))
};
}

function extendToTier15(list,idPrefix,namePrefix,slotOrType){
const t10=list.find((x)=>x.tier===10)||list[list.length-1];
for(let tier=11;tier<=15;tier++){
const atkScale=1+0.22*(tier-10);
const hpScale=1+0.24*(tier-10);
const critScale=1+0.16*(tier-10);
const critDmgScale=1+0.18*(tier-10);
list.push(makeExtraTierItem(t10,idPrefix,namePrefix,slotOrType,tier,atkScale,hpScale,critScale,critDmgScale));
}
}

extendToTier15(SWORDS,"sword","Lama Astrale","sword");
extendToTier15(STAVES,"staff","Verga Astrale","staff");
extendToTier15(BOWS,"bow","Arco Astrale","bow");
extendToTier15(HELMETS,"helm","Elmo Astrale","helmet");
extendToTier15(BRACERS,"bracer","Bracciale Astrale","gloves");
extendToTier15(BOOTS,"boot","Stivale Astrale","boots");

export const ACCESSORY_RINGS=[
{id:"ring_1",tier:4,name:"Anello del Viandante",slot:"accessory",type:"ring",bonuses:{atk:10,critChance:0.015},reqAsc:0,price:1800},
{id:"ring_2",tier:5,name:"Anello del Predatore",slot:"accessory",type:"ring",bonuses:{atk:16,critChance:0.022},reqAsc:0,price:4200},
{id:"ring_3",tier:6,name:"Anello Cremisi",slot:"accessory",type:"ring",bonuses:{atk:24,critChance:0.03},reqAsc:8,price:9000},
{id:"ring_4",tier:7,name:"Anello delle Dieci Rune",slot:"accessory",type:"ring",bonuses:{atk:34,critChance:0.038,critDamage:0.05},reqAsc:10,price:21000},
{id:"ring_5",tier:8,name:"Anello della Cometa",slot:"accessory",type:"ring",bonuses:{atk:48,critChance:0.048,critDamage:0.08},reqAsc:10,price:46000},
{id:"ring_6",tier:9,name:"Anello del Refrain",slot:"accessory",type:"ring",bonuses:{atk:66,critChance:0.06,critDamage:0.12},reqAsc:10,price:98000}
];

export const ACCESSORY_CHARMS=[
{id:"charm_1",tier:4,name:"Talismano in Corteccia",slot:"accessory",type:"charm",bonuses:{hp:80,critDamage:0.03},reqAsc:0,price:1700},
{id:"charm_2",tier:5,name:"Talismano del Guardiano",slot:"accessory",type:"charm",bonuses:{hp:130,critDamage:0.05},reqAsc:0,price:3900},
{id:"charm_3",tier:6,name:"Talismano Lunare",slot:"accessory",type:"charm",bonuses:{hp:210,critDamage:0.08},reqAsc:8,price:8600},
{id:"charm_4",tier:7,name:"Talismano delle Ceneri",slot:"accessory",type:"charm",bonuses:{hp:320,critDamage:0.11},reqAsc:10,price:19800},
{id:"charm_5",tier:8,name:"Talismano dell'Eco",slot:"accessory",type:"charm",bonuses:{hp:470,critDamage:0.14,critChance:0.02},reqAsc:10,price:43000},
{id:"charm_6",tier:9,name:"Talismano del Reset",slot:"accessory",type:"charm",bonuses:{hp:660,critDamage:0.18,critChance:0.03},reqAsc:10,price:92000}
];

export const ALL_ACCESSORIES=[...ACCESSORY_RINGS,...ACCESSORY_CHARMS];

export const ALL_GEAR=[...SWORDS,...STAVES,...BOWS,...HELMETS,...BRACERS,...BOOTS,...ALL_ACCESSORIES];

export const DAILY_EVENTS=[
{id:"daily_xp",name:"Dungeon XP",desc:"Premio XP e punto stat",reward:{xp:150,statPoint:1}},
{id:"daily_gold",name:"Sfida Oro",desc:"Premio oro extra",reward:{gold:180}},
{id:"daily_boss",name:"Boss Giornaliero",desc:"Ricompensa equip o oro",reward:{gold:120,itemTier:2}}
];

export const FLAVOUR_QUOTES=[
"Che bello reincarnarsi ogni settimana, peccato per il tempo.",
"Lo sviluppatore ha bevuto troppo caffè ed è morto.",
"La mia build era perfetta. Poi ho cliccato 'Reset' per sbaglio.",
"Questo boss non è difficile: sei tu che sei giovane di anima.",
"Ogni ascensione è una nuova scusa per sbagliare meglio.",
"Il crit non arriva mai quando serve.",
"Ho investito tutto in HP e ora non so uccidere una foglia.",
"Ho investito tutto in ATK e ora mi uccide una foglia.",
"La foresta è piena di mostri e di scelte discutibili.",
"Il Re dei Demoni ha letto la mia build e ha riso.",
"'Solo un altro stage.' Mentivo.",
"Il villaggio mi conosce per nome e per debiti.",
"Se non droppa, non esiste.",
"Il mio arco ha più personalità di me.",
"Il bastone magico mi giudica silenziosamente.",
"La spada è d'accordo: sono un caso perso.",
"Il mercante raro appare solo quando non ho oro.",
"Aiuto, ho sbloccato una classe che non so pronunciare.",
"Il tutorial mi ha lasciato più domande che risposte.",
"La fortuna è una statistica non dichiarata.",
"L'isekai è bello finché non devi ricominciare dal livello 1.",
"Il mio crit chance è alto, la mia autostima no.",
"L'HP è amore, l'ATK è guerra.",
"Se la matematica non torna, colpa dei demoni.",
"Ho spento l'autoplay e ho sentito il vuoto.",
"L'autoplay ha fatto più progressi di me.",
"La mia build è un'opinione impopolare.",
"Il boss del 10-5 mi ha insegnato l'umiltà.",
"Il boss del 20-5 mi ha insegnato la terapia.",
"Il boss del 30-5 mi ha insegnato a piangere in silenzio.",
"Il Re dei Demoni è solo un manager più motivato.",
"Ho trovato un elmo leggendario… in sogno.",
"I bracciali dicono che devo credere nei colpi critici.",
"Le scarpe dicono che devo scappare.",
"Ho scelto Supporto ma nessuno mi supporta.",
"Ho scelto Arciere e ora ho paura delle scale di difficoltà.",
"Ho scelto Guerriero e ora ho paura dei conti dell'oro.",
"Ascensione numero 11: devo fare un hobby.",
"La mia razza preferita è 'quella con drop migliori'.",
"Il villager corrotto mi ha salutato per nome.",
"Non è un bug, è un evento epico non annunciato.",
"Ho chiamato il mio personaggio 'Prova1'. Ora è un eroe vero.",
"Il destino è RNG con la cravatta.",
"Non guardare i numeri: sentili.",
"Se funziona, non toccarlo. Se non funziona, è colpa tua.",
"Ho perso un boss per 1 HP. Ovviamente 1.",
"L'albero delle skill è un labirinto di tentazioni.",
"La build tartaruga è una filosofia di vita.",
"La build berserker è una filosofia di morte.",
"Il mercante nero ha più etica del mio crit.",
"Ho fatto full ATK e mi sono sentito invincibile per 6 secondi.",
"Ho fatto full HP e mi sono sentito eterno per 6 minuti.",
"La magia è solo fisica che non ha studiato.",
"La spada ha un passato, io ho solo reset.",
"Il mio arco spara giudizi oltre che frecce.",
"Il bastone magico ha una laurea in sarcasmo.",
"Questo stage richiede BE. Io richiedo pace.",
"Se non puoi batterlo, farmalo.",
"Se non puoi farmarlo, ascendilo.",
"Se non puoi ascendere, mangia uno snack.",
"I demoni non dormono mai, io sì.",
"Questo gioco è una relazione tossica ma onesta.",
"Il mio equip è un collage di scelte sbagliate.",
"L'elfo corrotto è più elegante della mia UI.",
"L'orco corrotto ha più strategia di me.",
"L'umano corrotto mi ricorda lunedì mattina.",
"Ho visto un evento leggendario… poi è crashato.",
"La mia fortuna è in manutenzione.",
"Il boss non è forte: tu sei ancora in fase narrativa.",
"Il drop rate è un mito urbano.",
"La mia build è 'speranza e colla a caldo'.",
"Il Re dei Demoni ha un KPI settimanale.",
"Non ho perso: ho fatto ricerca applicata.",
"Il villaggio ha aperto un fan club del mio fallimento.",
"Le mie scarpe sono più veloci dei miei progressi.",
"Le mie braccia tremano: forse è il crit.",
"Ho comprato un elmo per proteggere le idee sbagliate.",
"Il mio supporto cura… i traumi.",
"Il mio arciere mira bene… ai miei sogni infranti.",
"Il mio guerriero ha un dialogo interiore violento.",
"Questa run sarà diversa. Certo.",
"Ho detto 'ultima ascensione' sei ascensioni fa.",
"L'RNG mi ha ghostato.",
"I mostri corrotti sono la mia lista cose da fare.",
"Se fosse facile, non sarebbe isekai.",
"Il mercato vende speranza a rate.",
"Il mercante raro è il mio ex.",
"Ho sbloccato una classe segreta e ho paura di usarla.",
"La foresta è un luogo sicuro… per i mostri.",
"La mia BE è alta, la mia pazienza no.",
"Il boss ha crittato la mia dignità.",
"Ho farmato fino a diventare un concetto astratto.",
"La reincarnazione è un reset con amore.",
"Il 'solo 5 minuti' è un incantesimo oscuro.",
"Il mio equip è a tema 'sopravvivenza creativa'.",
"Il Re dei Demoni non è cattivo: è efficiente.",
"La mia run migliore è sempre la prossima.",
"Ho perso il conto delle mie vite.",
"Il tutorial non mi ha preparato a questo.",
"Se arrivo a 100-5, offro da bere al codice."
];
