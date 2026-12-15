// Italiano: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-ride-matching": {
    "title": "Progetta il ride matching",
    "summary": "I driver inviano la loro posizione ogni 4 s in un indice geohash; una passeggera in centro viene abbinata a uno dei 3 driver entro 1 km.",
    "nodes": {
      "drv": {
        "label": "Driver",
        "sub": "GPS ogni 4 s"
      },
      "loc": {
        "label": "Servizio posizioni",
        "sub": "lat/long → cella"
      },
      "cw": {
        "label": "9q8yv",
        "sub": "0 driver"
      },
      "cc": {
        "label": "9q8yy",
        "sub": "2 driver"
      },
      "ce": {
        "label": "9q8yz",
        "sub": "1 driver"
      },
      "rider": {
        "label": "Passeggera",
        "sub": "in centro, 18:05"
      },
      "match": {
        "label": "Servizio matching",
        "sub": "trova, ordina, offre"
      }
    },
    "edges": {
      "d-l": "posizione",
      "l-c": "aggiorna",
      "l-e": "spostato",
      "r-m": "richiesta",
      "m-c": "vicini?",
      "m-e": "celle vicine",
      "m-d": "offerta"
    },
    "groups": {
      "geo": "indice geografico"
    },
    "steps": [
      {
        "title": "Un'ondata di piccoli aggiornamenti",
        "text": [
          "Un'app di corse su scala cittadina ha 1M driver attivi. Ogni telefono manda la sua posizione ogni 4 secondi.",
          "Sono <b>250k scritture di posizione al secondo</b>, e ognuna conta solo per pochi secondi. Una normale tabella di database con un indice su lat/long si scioglierebbe."
        ],
        "metrics": [
          {
            "label": "Driver",
            "value": "1M"
          },
          {
            "label": "Aggiornamenti",
            "value": "250k / s"
          }
        ],
        "flows": [
          "lat, long"
        ]
      },
      {
        "title": "Taglia la mappa in celle",
        "text": [
          "Un <b>geohash</b> trasforma una lat/long in una stringa corta; i punti vicini condividono un prefisso. Sei caratteri indicano una cella di circa 1.2 km × 0.6 km.",
          "Il servizio posizioni mette ogni driver nell'insieme della sua cella, tenuto in memoria (per esempio Redis)."
        ],
        "takeaway": "La ricerca dei vicini diventa \"guarda in queste poche celle\".",
        "subs": {
          "cc": "3 driver"
        },
        "flows": [
          "driver 42"
        ],
        "callout": "37.7793, −122.4193 → 9q8yy"
      },
      {
        "title": "Le celle cambiano di continuo",
        "text": [
          "Il driver 42 attraversa una strada ed entra nella cella accanto: togli da 9q8yy, aggiungi a 9q8yz. Ogni voce ha anche un <b>time to live</b> di 10 s, così un telefono che tace esce da solo.",
          "Qui non si tiene nessuno storico; le corse vengono registrate altrove."
        ],
        "subs": {
          "cc": "2 driver",
          "ce": "1 driver"
        },
        "metrics": [
          {
            "label": "TTL della voce",
            "value": "10 s"
          }
        ],
        "flows": [
          "driver 42"
        ]
      },
      {
        "title": "Una passeggera chiede un'auto",
        "text": [
          "Una passeggera in centro tocca \"Richiedi\". Il <b>servizio matching</b> riceve la sua posizione e calcola la sua cella: 9q8yy, una delle più affollate della città alle 18."
        ],
        "metrics": [
          {
            "label": "Richieste",
            "value": "≈ 2k / s"
          }
        ],
        "flows": [
          "9q8yy"
        ]
      },
      {
        "title": "Cerca nella cella e nelle vicine",
        "text": [
          "La passeggera potrebbe trovarsi vicino al bordo di una cella, quindi il servizio legge la sua cella e le 8 <b>celle vicine</b> intorno.",
          "Ne escono 3 driver entro 1 km. Il servizio li ordina per tempo di guida reale, non per distanza in linea d'aria."
        ],
        "metrics": [
          {
            "label": "Candidati",
            "value": "3 entro 1 km"
          },
          {
            "label": "ETA migliore",
            "value": "3 min"
          }
        ],
        "flows": [
          "lettura",
          "lettura",
          "2",
          "1"
        ]
      },
      {
        "title": "Offri a un driver alla volta",
        "text": [
          "Il driver migliore riceve un'<b>offerta</b> con 15 secondi per accettare, e viene bloccato così a nessun altro passeggero viene offerta la stessa auto. Se rifiuta o scade il tempo, tocca al driver successivo.",
          "Il driver 42 accetta; la passeggera vede l'auto sulla mappa."
        ],
        "metrics": [
          {
            "label": "Tempo per accettare",
            "value": "15 s"
          },
          {
            "label": "Tempo di match",
            "value": "≈ 4 s"
          }
        ],
        "flows": [
          "offerta",
          "accetta",
          "auto tra 3 min"
        ]
      },
      {
        "title": "Il design completo",
        "text": [
          "Percorso di scrittura: i driver mandano in streaming le posizioni a un indice geohash in memoria, con TTL brevi. Percorso di lettura: cella della passeggera più le vicine, ordina per ETA, offri con un lock.",
          "Dividi l'indice in shard per città o regione; un centro affollato si può dividere in celle più piccole."
        ],
        "takeaway": "Trasforma \"chi è vicino a me?\" nel lookup di poche celle note.",
        "flows": [
          "gps",
          "aggiorna",
          "richiesta",
          "lettura"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Perché il servizio matching legge anche le 8 celle vicine oltre a quella della passeggera?",
        "options": [
          "Per distribuire il carico sui server",
          "Un driver a 50 m può stare nella cella accanto quando la passeggera è vicino a un bordo",
          "Le celle vicine contengono lo storico dei driver",
          "Il geohash richiede di leggere 9 celle"
        ],
        "why": "I confini delle celle sono arbitrari. Controllare l'anello intorno trova i driver vicini dall'altra parte di un confine."
      },
      {
        "q": "Una cella del centro contiene 400 driver nell'ora di punta e le ricerche diventano lente. Qual è una soluzione sensata?",
        "options": [
          "Usare geohash più lunghi (celle più piccole) nelle zone dense",
          "Chiedere ai driver di aggiornare ogni 60 s",
          "Spostare l'indice in un database relazionale",
          "Restituire il primo driver trovato"
        ],
        "why": "La dimensione delle celle deve seguire la densità. Celle più piccole in centro tengono piccolo ogni lookup; le periferie tranquille possono usare celle più grandi."
      }
    ]
  },
  "design-flash-sale": {
    "title": "Progetta una flash sale di biglietti",
    "summary": "1M fan vogliono 50k posti alle 10:00: una sala d'attesa, un contatore atomico dello stock e prenotazioni da 10 minuti tengono la vendita equa e mai oltre i posti.",
    "nodes": {
      "fans": {
        "label": "Fan",
        "sub": "1M alle 10:00"
      },
      "room": {
        "label": "Sala d'attesa",
        "sub": "fa entrare 2,000/s"
      },
      "api": {
        "label": "Servizio prenotazioni",
        "sub": "vende i posti"
      },
      "stock": {
        "label": "Contatore posti",
        "sub": "ne restano 50,000"
      },
      "holds": {
        "label": "Prenotazioni",
        "sub": "scadono in 10 min"
      },
      "pay": {
        "label": "Pagamento",
        "sub": "$90 a posto"
      }
    },
    "edges": {
      "f-a": "Compra!",
      "f-r": "entra",
      "r-a": "tocca a te",
      "a-s": "DECR",
      "a-h": "blocca posto",
      "h-p": "paga"
    },
    "steps": [
      {
        "title": "1M persone, un pulsante, 50k posti",
        "text": [
          "Alle 10:00 aprono le vendite di un tour negli stadi. Un milione di fan preme \"Compra\" negli stessi due secondi per 50,000 posti.",
          "Mandato dritto al servizio prenotazioni, è un <b>thundering herd</b>: 500k richieste al secondo, timeout, e fan arrabbiati che riprovano."
        ],
        "metrics": [
          {
            "label": "Fan",
            "value": "1M"
          },
          {
            "label": "Posti",
            "value": "50,000"
          },
          {
            "label": "Picco",
            "value": "500k req/s"
          }
        ],
        "flows": [
          "compra"
        ]
      },
      {
        "title": "Una sala d'attesa virtuale",
        "text": [
          "Metti una <b>sala d'attesa</b> davanti. Ogni fan riceve un posto in fila e una pagina che mostra la sua posizione; la sala fa entrare 2,000 persone al secondo.",
          "Il servizio prenotazioni vede sempre e solo un carico che riesce a reggere, e la fila è equa: chi prima arriva, prima è servito."
        ],
        "takeaway": "Trasforma un picco in una fila costante.",
        "metrics": [
          {
            "label": "Carico prenotazioni",
            "value": "2,000 / s"
          }
        ],
        "flows": [
          "entra",
          "avanti"
        ],
        "callout": "Sei il n. 412,881. Circa 3 min."
      },
      {
        "title": "Mai vendere troppo: un contatore atomico",
        "text": [
          "Lo stock vive in un contatore, per esempio in Redis. Ogni acquirente esegue un <b>decremento atomico</b>: se il risultato è ≥ 0, hai un posto; sotto 0, esaurito.",
          "Due acquirenti non possono mai prendere lo stesso ultimo posto, e non si tiene nessun lock."
        ],
        "subs": {
          "stock": "ne restano 49,999"
        },
        "metrics": [
          {
            "label": "Venduti in eccesso",
            "value": "0"
          }
        ],
        "flows": [
          "DECR",
          "49,999"
        ]
      },
      {
        "title": "Blocca il posto, fai partire un timer",
        "text": [
          "Ora l'acquirente ha una <b>prenotazione</b>: un posto riservato che scade tra 10 minuti. Finché dura, nessun altro può prenderlo.",
          "Il fan vede un conto alla rovescia e va al checkout."
        ],
        "flows": [
          "blocca A17"
        ],
        "callout": "Posto A17 · scade alle 10:14"
      },
      {
        "title": "Paga prima che scada il timer",
        "text": [
          "Il checkout addebita $90. Quando il pagamento riesce, la prenotazione diventa un biglietto definitivo.",
          "Il pagamento può richiedere un minuto e può fallire; la prenotazione lo rende sicuro, perché il posto non viene né venduto due volte né perso."
        ],
        "subs": {
          "holds": "A17 → biglietto"
        },
        "flows": [
          "$90",
          "pagato"
        ]
      },
      {
        "title": "Le prenotazioni scadute tornano in vendita",
        "text": [
          "Circa 1 fan su 5 non paga mai. Quando una prenotazione scade, il servizio incrementa di nuovo il contatore e il posto torna alle persone ancora in fila.",
          "Ecco perché le prenotazioni devono essere <b>brevi</b>: prenotazioni lunghe tengono i posti lontani da chi vuole davvero comprare."
        ],
        "subs": {
          "stock": "+1 di nuovo in vendita",
          "holds": "10,000 scadute"
        },
        "labels": {
          "a-s": "INCR"
        },
        "metrics": [
          {
            "label": "Abbandonate",
            "value": "≈ 20%"
          },
          {
            "label": "Rivenduti",
            "value": "10,000"
          }
        ],
        "flows": [
          "scaduta",
          "INCR"
        ]
      },
      {
        "title": "Il design completo",
        "text": [
          "Sala d'attesa per dare forma al picco, contatore atomico per la correttezza, prenotazioni brevi con scadenza così lo stock non resta mai bloccato, e il pagamento per ultimo.",
          "Esaurito in 25 minuti; zero posti venduti due volte."
        ],
        "takeaway": "Metti in fila la folla, decrementa in modo atomico, prenota per poco.",
        "subs": {
          "stock": "ne restano 0",
          "holds": "50,000 biglietti"
        },
        "labels": {
          "a-s": "DECR"
        },
        "metrics": [
          {
            "label": "Esaurito",
            "value": "25 min"
          },
          {
            "label": "Venduti in eccesso",
            "value": "0"
          }
        ],
        "flows": [
          "entra",
          "avanti",
          "DECR",
          "blocca",
          "paga"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Due acquirenti leggono \"resta 1 posto\" dal database nello stesso momento ed entrambi scrivono \"ne restano 0\". Cosa è andato storto?",
        "options": [
          "La sala d'attesa ha fatto entrare troppe persone",
          "Leggere e poi scrivere non è atomico; un unico decremento atomico darebbe il posto a uno solo",
          "Il tempo di prenotazione era troppo breve",
          "Il pagamento è partito prima della prenotazione"
        ],
        "why": "Lettura e scrittura separate permettono a due richieste di intrecciarsi. Un decremento atomico (o un update condizionale) fa del controllo e della modifica un solo passo."
      },
      {
        "q": "Perché le prenotazioni dei posti scadono dopo 10 minuti invece che dopo 24 ore?",
        "options": [
          "Redis non può salvare chiavi più a lungo",
          "Le prenotazioni abbandonate terrebbero i posti lontani dai fan pronti a pagare",
          "I pagamenti durano esattamente 10 minuti",
          "Per ridurre lo storage"
        ],
        "why": "Una prenotazione è un lock temporaneo su uno stock scarso. Una scadenza breve rimette in fila i posti non pagati mentre la domanda c'è ancora."
      }
    ]
  },
  "design-payments": {
    "title": "Progetta un sistema di pagamenti",
    "summary": "Un ordine da $30 viene addebitato esattamente una volta: una chiave di idempotenza, una chiamata al provider di pagamenti, un webhook, un ledger a partita doppia e la riconciliazione notturna.",
    "nodes": {
      "shop": {
        "label": "Checkout",
        "sub": "ordine #5521 · $30"
      },
      "pay": {
        "label": "Servizio pagamenti",
        "sub": "gestisce lo stato"
      },
      "idem": {
        "label": "Chiavi di idempotenza",
        "sub": "chiave → risultato"
      },
      "psp": {
        "label": "Provider carte",
        "sub": "PSP, es. Stripe"
      },
      "ledger": {
        "label": "Ledger",
        "sub": "append-only"
      },
      "recon": {
        "label": "Riconciliazione",
        "sub": "job notturno"
      }
    },
    "edges": {
      "s-p": "paga $30",
      "p-i": "chiave vista?",
      "p-x": "addebito",
      "x-p": "webhook",
      "p-l": "2 voci",
      "l-r": "i nostri record",
      "x-r": "file di settlement"
    },
    "steps": [
      {
        "title": "Il retry che addebita due volte",
        "text": [
          "Un cliente paga $30 per l'ordine #5521. La richiesta va in timeout su una rete mobile instabile, quindi l'app riprova.",
          "Se il primo tentativo in realtà è andato a buon fine, un servizio ingenuo addebita la carta <b>due volte</b>. Nei pagamenti, \"almeno una volta\" è un bug."
        ],
        "metrics": [
          {
            "label": "Ordine",
            "value": "$30"
          },
          {
            "label": "Addebitato",
            "value": "$60"
          }
        ],
        "flows": [
          "paga $30",
          "retry $30"
        ]
      },
      {
        "title": "Una chiave per intenzione",
        "text": [
          "Il checkout crea una <b>chiave di idempotenza</b> una volta per ordine e la manda con ogni tentativo. Il servizio salva ogni chiave con il suo risultato.",
          "Un retry con la stessa chiave riceve indietro la risposta salvata; non viene fatto un secondo addebito."
        ],
        "takeaway": "Stessa chiave, stesso risultato, un addebito.",
        "subs": {
          "idem": "k-5521 → addebitato"
        },
        "metrics": [
          {
            "label": "Addebitato",
            "value": "$30"
          }
        ],
        "flows": [
          "chiave k-5521",
          "k-5521?",
          "già fatto"
        ]
      },
      {
        "title": "Chiama il provider di pagamenti",
        "text": [
          "Il servizio registra il pagamento come <b>pending</b>, poi chiede al provider carte (payment service provider, o PSP) di addebitare $30, passando la stessa chiave così anche il provider elimina i duplicati.",
          "Il provider parla con i circuiti delle carte e con la banca; può richiedere secondi."
        ],
        "subs": {
          "pay": "pagamento: pending"
        },
        "metrics": [
          {
            "label": "Chiamata provider",
            "value": "≈ 1.5 s"
          }
        ],
        "flows": [
          "addebita $30"
        ]
      },
      {
        "title": "Il webhook conferma",
        "text": [
          "La risposta finale arriva come <b>webhook</b> firmato: \"pagamento riuscito\". I webhook possono arrivare in ritardo, due volte o fuori ordine, quindi il servizio gestisce ogni id evento una sola volta.",
          "Solo ora il pagamento viene segnato come riuscito."
        ],
        "subs": {
          "pay": "pagamento: riuscito"
        },
        "flows": [
          "riuscito"
        ],
        "callout": "evt_88f · payment.succeeded · $30.00"
      },
      {
        "title": "Scrivi entrambi i lati nel ledger",
        "text": [
          "I soldi vengono registrati in un <b>ledger a partita doppia</b>: ogni movimento è due righe che si annullano. Addebita $30 al cliente, accredita $30 al venditore.",
          "Le righe non vengono mai modificate; un rimborso è due righe nuove. La somma di tutte le righe è sempre zero."
        ],
        "takeaway": "Se la somma non fa zero, c'è qualcosa che non va.",
        "subs": {
          "ledger": "somma delle voci = $0"
        },
        "metrics": [
          {
            "label": "Addebiti",
            "value": "$30"
          },
          {
            "label": "Accrediti",
            "value": "$30"
          },
          {
            "label": "Saldo",
            "value": "$0"
          }
        ],
        "flows": [
          "−$30 cliente",
          "+$30 venditore"
        ]
      },
      {
        "title": "Confronta con il provider ogni notte",
        "text": [
          "Ogni notte un job di <b>riconciliazione</b> confronta il ledger con il file di settlement del provider, riga per riga.",
          "Quasi tutte le notti torna tutto. Ogni differenza, come un addebito che il provider ha ma il ledger no, viene segnalata a una persona."
        ],
        "subs": {
          "recon": "1 discrepanza segnalata"
        },
        "metrics": [
          {
            "label": "Corrispondenti",
            "value": "120,000"
          },
          {
            "label": "Da rivedere",
            "value": "1"
          }
        ],
        "flows": [
          "120,000 righe",
          "120,001 righe"
        ]
      },
      {
        "title": "Il design completo",
        "text": [
          "Le chiavi di idempotenza fermano i doppi addebiti, il provider muove i soldi, i webhook lo confermano, il ledger a partita doppia lo registra, e la riconciliazione lo dimostra.",
          "Qui la correttezza batte la velocità: ogni passo si può ripetere in sicurezza."
        ],
        "takeaway": "Soldi exactly-once = idempotenza + ledger + riconciliazione.",
        "subs": {
          "recon": "tutto corrisponde"
        },
        "flows": [
          "paga",
          "addebito",
          "ok",
          "voci"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un client ripete un pagamento con una NUOVA chiave di idempotenza ogni volta. Cosa succede?",
        "options": [
          "Il servizio rileva comunque il duplicato",
          "Ogni retry sembra un nuovo pagamento e può addebitare di nuovo",
          "Il provider li rifiuta tutti",
          "Il ledger lo corregge in automatico"
        ],
        "why": "La chiave identifica l'intenzione. Va creata una volta per ordine e riusata a ogni retry, altrimenti la deduplicazione non può funzionare."
      },
      {
        "q": "Viene emesso un rimborso di $30. Come lo registra un ledger a partita doppia?",
        "options": [
          "Cancella le due righe originali",
          "Modifica la riga del cliente a $0",
          "Aggiunge due righe nuove: accredita $30 al cliente, addebita $30 al venditore",
          "Aggiunge una riga: −$30"
        ],
        "why": "I ledger sono append-only e bilanciati. Le correzioni sono nuove coppie di voci, così lo storico resta completo e la somma fa ancora zero."
      }
    ]
  }
});
