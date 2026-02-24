# Specifica UI Classi/Sottoclassi + Logica Eventi (Revisione)

Questo documento serve a chiarire **due correzioni di design** rispetto a quanto era stato impostato/interpretato finora:

1) **UI di Classi/Sottoclassi**  
2) **Sistema Eventi** (randomico con requisiti + casi speciali legati alle Gilde offline)

L’obiettivo è che tu (o l’agente di coding) implementi esattamente questa visione.

---

## 1) Classi e Sottoclassi: UI a *Skill Tree* come nello screen

### 1.1 Cosa voglio
Non voglio una UI a schede/tab (“Classe / Sottoclasse / Avanzate” in pannelli separati).  
Voglio invece una **mappa ad albero di nodi con collegamenti** come nello screenshot allegato.

Caratteristiche chiave del layout richiesto:
- **Nodi circolari** (icone tipo spada, magia, cuore, ecc.)
- **Linee di connessione** tra nodi
- **Progressione visiva**:
  - nodi bloccati (spenti/opacity bassa)
  - nodi sbloccabili (evidenziati)
  - nodi attivi (glow o bordo più marcato)
- **Struttura “a rete”** ma leggibile:
  - un **nucleo centrale**  
  - rami che si aprono gradualmente
- **Feedback immediato** quando sblocchi un nodo:
  - piccola animazione
  - pop di stats o descrizione breve

> L’idea è che la UI stessa comunichi:  
> “Questo gioco è sulla combinazione di scelte e build, non sulla scelta di un menu statico”.

### 1.2 Come mappare Classi/Sottoclassi dentro l’albero
Per integrare le “classi” nell’albero:

- **Nodi di Classe Base**  
  - Guerriero / Arciere / Supporto  
  - Appaiono come “nodi di scelta” iniziali (ramo 1).

- **Nodi di Sottoclasse**  
  - 3 per classe (come definito nei documenti precedenti).  
  - Sono **rami successivi** collegati direttamente alla classe di appartenenza.

- **Nodi di Sottosottoclasse (Avanzate)**  
  - 2 per sottoclasse  
  - Si sbloccano solo se:
    - nell’ascensione precedente era stata rispettata la build richiesta  
    - + evento chiave  
    - + stage minimo  
  - Questi nodi devono risultare **visivamente importanti** (rare-tier, glow più forte).

### 1.3 Funzione “Attiva”
Come nello screen:
- deve esistere un comando tipo **“Attiva”** o **“Applica build”**  
- che conferma:
  - il nodo di classe/sottoclasse attivo
  - eventuali passivi abilita/disabilita
- evitare confusione:  
  - se mi sposto con UI, devo capire cosa sto “guardando” e cosa è “attivo”.

---

## 2) Eventi: NON a scelta libera, ma RANDOMICI con requisiti

### 2.1 Problema attuale da correggere
Se ora l’implementazione permette al player di:
- vedere una lista eventi fatti  
- e scegliere liberamente quali “usare”  

**questa cosa va cambiata.**

### 2.2 Regola corretta
Gli eventi devono essere:
- **randomici**
- con **requisiti precisi** (come già definiti nelle liste eventi precedenti)
- con probabilità legate a:
  - progressione stage
  - ascensioni
  - classe/sottoclasse attiva
  - build stat (es. Full ATK / Full HP / Crit Route)
  - eventuali requisiti di BE

Lato gameplay:
- il player **non sceglie** l’evento standard
- lo **subisce/scopre** durante:
  - Foresta
  - Hub
  - Allenamenti
  - (eventualmente) ricompense di fine boss

### 2.3 Esempio di flusso corretto
- Hai i prerequisiti di un evento raro.  
- Il sistema lo inserisce nel pool randomico disponibile.  
- Quando scatta il trigger (timer/kill/boss completion):  
  - roll RNG  
  - se successo → evento appare  
  - altrimenti → flavour o nulla

---

## 3) Eccezione controllata: Eventi “a scelta” legati alle Gilde

### 3.1 Decisione di design
Alcuni eventi **saranno a scelta**, ma solo:
- tramite **Gilde**
- e per ora **le Gilde sono OFFLINE** (non multiplayer online).

### 3.2 Cosa intendo con “Gilda offline”
La gilda è una **fazione fantasy/NPC** a cui il player può affiliarsi.  
Non serve infrastruttura online.

UI suggerita:
- nel Villaggio appare una via:
  - **“Sala delle Gilde”**

Funzione:
- la gilda offre **missioni** che sono di fatto:
  - **eventi speciali guidati**
  - con scelta limitata e contestualizzata

### 3.3 Come funziona la scelta eventi tramite gilda
- Il player sceglie 1 missione tra 2–4 proposte
- Ogni missione:
  - sblocca un evento speciale  
  - può avere outcomes leggermente randomici  
  - può essere disponibile con cicli:
    - daily  
    - settimanali  
    - o gating per stage/ascensioni

Quindi:
- **libertà sì**
- ma incanalata in un sistema diegetico:
  - “la gilda ti manda in missione”
  - non “scegli un evento qualsiasi dalla lista”.

### 3.4 Collegamento con sottoclassi/pet
È perfettamente coerente che:
- alcune sottoclassi  
- e alcuni pet avanzati  

richiedano:
- **missioni della gilda**  
- come variante dei requisiti evento standard.

---

## 4) Sintesi requisiti da implementare

### 4.1 UI Classi/Sottoclassi
- **Sostituire UI a schede** con:
  - **albero di nodi e connessioni** in stile screen allegato  
- Inserire:
  - nodi classe base  
  - nodi sottoclasse  
  - nodi avanzati  
- Un bottone tipo:
  - **“Attiva”** per confermare build/nodo principale attivo

### 4.2 Eventi standard
- **Randomici**
- **con requisiti**
- Il player non seleziona liberamente “eventi già fatti”.

### 4.3 Eventi a scelta
- Solo dentro il sistema:
  - **Gilde offline**
- Implementare:
  - **Sala delle Gilde** nel Villaggio  
  - missioni con scelta limitata  
  - gating coerente

---

## 5) Nota di tono
Il sistema deve mantenere lo stile:
- isekai  
- ironico  
- con flavour leggero  

ma senza compromettere:
- chiarezza UI  
- leggibilità dei requisiti  
- soddisfazione da progressione

---

Fine documento.
