# OpenLens Keep-Alive

Piccolo progetto di supporto per inviare richieste periodiche di controllo a `https://openlens-osint.onrender.com/api/health` nella fascia **09:00 – 21:00** (`Europe/Rome`) così da mantenere l'istanza pronta durante la giornata/lezione senza tenerla accesa tutta la notte.

## Cosa contiene
- **`index.html`**: pagina statica con log in tempo reale e pulsante per un ping manuale immediato.
- **`ping.mjs`**: script Node.js leggero (`node ping.mjs` oppure `node ping.mjs --once`) che verifica la fascia oraria `09:00–21:00` (`Europe/Rome`) prima di inviare la richiesta `GET`.
- **`LICENSE`**: licenza proprietaria del progetto.

## Come funziona
1. Controlla l'ora corrente nel fuso orario `Europe/Rome`.
2. Se l'ora è compresa tra le **09:00** e le **21:00** (oppure se viene attivato il ping manuale), invia una richiesta `GET` all'endpoint `/api/health` del servizio.
3. Fuori dalla fascia `09:00–21:00`, salta il ping automatico per risparmiare ore sul piano Free di Render (750 ore mensili per workspace).

## Nota sul funzionamento
- Una pagina statica in sé esegue il JavaScript solo quando è aperta in un browser; per esecuzioni automatiche anche a browser chiuso serve un processo o uno schedulatore esterno che avvii `node ping.mjs --once` a intervalli regolari (es. ogni 10 minuti).
