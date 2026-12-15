// Italiano: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "queue-spike": {
    "title": "Una coda assorbe il picco",
    "summary": "Al Black Friday 5,000 ordini/s colpiscono worker che ne reggono 1,000/s; una coda trasforma il sovraccarico in una breve attesa.",
    "nodes": {
      "shop": {
        "label": "Clienti",
        "sub": "Black Friday"
      },
      "api": {
        "label": "API checkout",
        "sub": "prende gli ordini"
      },
      "q": {
        "label": "Coda ordini",
        "sub": "vuota"
      },
      "wk": {
        "label": "Worker",
        "sub": "1,000 ordini/s"
      }
    },
    "edges": {
      "s-a": "checkout",
      "a-w": "chiama e aspetta",
      "a-q": "accoda",
      "q-w": "pull"
    },
    "steps": [
      {
        "title": "Il picco: 5× più ordini di quanti i worker ne reggano",
        "text": [
          "A mezzanotte del Black Friday, i clienti mandano 5,000 ordini al secondo. I worker che addebitano le carte e riservano lo stock ne gestiscono 1,000/s.",
          "Se l'API li chiama direttamente e aspetta, 4 richieste su 5 vanno in timeout e il cliente vede un errore."
        ],
        "metrics": [
          {
            "label": "In arrivo",
            "value": "5,000/s"
          },
          {
            "label": "Capacità",
            "value": "1,000/s"
          },
          {
            "label": "Errori",
            "value": "80%"
          }
        ],
        "flows": [
          "ordine",
          "ordine",
          "timeout"
        ]
      },
      {
        "title": "Metti l'ordine in coda e rispondi subito",
        "text": [
          "Metti una <b>coda di messaggi</b> tra i due. L'API scrive l'ordine nella coda, cosa che richiede un millisecondo, e dice subito al cliente \"ordine ricevuto\".",
          "Nessuno aspetta più la parte lenta."
        ],
        "takeaway": "Il producer risponde subito; il lavoro avviene dopo.",
        "subs": {
          "q": "ordini in attesa"
        },
        "metrics": [
          {
            "label": "Risposta",
            "value": "30 ms"
          },
          {
            "label": "Errori",
            "value": "0%"
          }
        ],
        "flows": [
          "ordine",
          "ordine",
          "ricevuto"
        ]
      },
      {
        "title": "I worker prelevano al loro ritmo",
        "text": [
          "I worker prendono gli ordini dalla coda il più veloce possibile, 1,000 al secondo, non di più. Non vedono mai il picco; vedono solo una coda che non è mai vuota.",
          "Questa separazione si chiama <b>disaccoppiamento</b>: ogni lato va alla sua velocità."
        ],
        "metrics": [
          {
            "label": "Velocità di smaltimento",
            "value": "1,000/s"
          }
        ],
        "flows": [
          "ordine"
        ]
      },
      {
        "title": "Intanto la coda cresce",
        "text": [
          "Entrano 5,000/s, escono 1,000/s: la coda guadagna 4,000 ordini ogni secondo. Dopo un picco di 5 minuti contiene 1.2 milioni di ordini. Quel <b>backlog</b> è il sovraccarico, conservato al sicuro invece di diventare errori."
        ],
        "subs": {
          "q": "1.2M in attesa"
        },
        "metrics": [
          {
            "label": "Entrata",
            "value": "5,000/s"
          },
          {
            "label": "Uscita",
            "value": "1,000/s"
          },
          {
            "label": "Backlog",
            "value": "1.2M"
          }
        ],
        "flows": [
          "5,000/s",
          "1,000/s"
        ]
      },
      {
        "title": "Il picco finisce, la coda si svuota",
        "text": [
          "Dopo mezzanotte il traffico scende a 200 ordini/s. I worker continuano a 1,000/s, quindi il backlog cala di 800 al secondo e sparisce in circa 25 minuti. Ogni ordine è stato tenuto; alcune email di conferma sono solo arrivate più tardi."
        ],
        "takeaway": "Una coda trasforma un picco in un ritardo invece che in errori. Se la coda assorbe il picco, dimensiona i worker per la media.",
        "subs": {
          "q": "di nuovo vuota"
        },
        "metrics": [
          {
            "label": "Backlog",
            "value": "0"
          },
          {
            "label": "Smaltito in",
            "value": "~25 min"
          },
          {
            "label": "Ordini persi",
            "value": "0"
          }
        ],
        "flows": [
          "200/s",
          null,
          "1,000/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ogni sera gli upload dei video profilo salgono a 10× il normale. La transcodifica richiede 30 s ciascuno. Cosa ti dà una coda davanti ai transcoder?",
        "options": [
          "Una transcodifica più veloce di ogni video",
          "Upload che rispondono subito, con la transcodifica che finisce poco dopo",
          "Nessun bisogno di worker di transcodifica",
          "La garanzia che il backlog non cresca mai"
        ],
        "why": "Una coda non rende il lavoro più veloce; separa l'accettare il lavoro dal farlo, così il picco diventa un'attesa."
      },
      {
        "q": "Gli ordini arrivano a 1,500/s tutto il giorno e i worker ne gestiscono 1,000/s. Cosa succede con una coda?",
        "options": [
          "Assorbe la differenza per sempre",
          "Il backlog cresce senza fine; servono più worker",
          "I worker accelerano per stare al passo",
          "Gli ordini vengono elaborati fuori ordine"
        ],
        "why": "Una coda attenua solo i picchi. Se l'input medio supera la velocità di smaltimento, il backlog cresce finché qualcosa si rompe."
      }
    ]
  },
  "backpressure": {
    "title": "Backpressure",
    "summary": "Gli importer del catalogo spingono 3,000 articoli/s in una coda smaltita a 1,000/s; un limite di 100k e un \"429 riprova dopo\" tengono in vita il broker.",
    "nodes": {
      "imp": {
        "label": "Importer catalogo",
        "sub": "mandano 3,000 articoli/s"
      },
      "api": {
        "label": "API di ingest",
        "sub": "accetta articoli"
      },
      "q": {
        "label": "Broker della coda",
        "sub": "RAM 16 GB"
      },
      "wk": {
        "label": "Worker",
        "sub": "1,000 articoli/s"
      },
      "lim": {
        "label": "Limite: 100,000 articoli",
        "sub": "piena → rifiuta nuovo lavoro"
      }
    },
    "edges": {
      "i-a": "articoli",
      "a-q": "accoda",
      "q-w": "pull"
    },
    "steps": [
      {
        "title": "I producer superano i consumer",
        "text": [
          "Ogni notte, i negozi partner (i <b>producer</b>) caricano i loro cataloghi: 3,000 articoli al secondo. I worker che ridimensionano le foto e indicizzano gli articoli (i <b>consumer</b>) ne gestiscono 1,000/s.",
          "La coda assorbe la differenza, 2,000 articoli in più ogni secondo, e continua a crescere."
        ],
        "subs": {
          "q": "2M in attesa · in crescita"
        },
        "metrics": [
          {
            "label": "Entrata",
            "value": "3,000/s"
          },
          {
            "label": "Uscita",
            "value": "1,000/s"
          },
          {
            "label": "Coda",
            "value": "+2,000/s"
          }
        ],
        "flows": [
          "3,000/s",
          null,
          "1,000/s"
        ]
      },
      {
        "title": "Una coda senza limiti rimanda solo il crash",
        "text": [
          "Ogni articolo occupa 2 KB. Dopo circa un'ora, 8 milioni di articoli in attesa riempiono tutti i 16 GB di memoria del broker, che va in crash perdendo tutto ciò che conteneva.",
          "Una coda <b>senza limite</b> non elimina il sovraccarico; lo nasconde finché non esplode."
        ],
        "takeaway": "Ogni coda ha bisogno di un limite di dimensione.",
        "subs": {
          "q": "memoria finita · giù"
        },
        "metrics": [
          {
            "label": "RAM usata",
            "value": "16 / 16 GB"
          },
          {
            "label": "Articoli persi",
            "value": "8M"
          }
        ],
        "flows": [
          "articolo"
        ]
      },
      {
        "title": "Dai un limite alla coda",
        "text": [
          "Rendila una <b>coda limitata</b>: al massimo 100,000 articoli, circa 200 MB. Sono 100 secondi di lavoro per i worker: abbastanza per attenuare un picco, abbastanza pochi da non minacciare mai la memoria."
        ],
        "subs": {
          "q": "max 100,000 articoli"
        },
        "metrics": [
          {
            "label": "Limite",
            "value": "100,000"
          },
          {
            "label": "Memoria",
            "value": "~200 MB"
          }
        ]
      },
      {
        "title": "Piena? Di' \"non ora\"",
        "text": [
          "Cinquanta secondi dopo l'inizio del caricamento, la coda è piena. Invece di accettarne altri, l'API risponde <code>429 Too Many Requests</code> con l'indicazione di riprovare dopo. Questa spinta contro chi manda si chiama <b>backpressure</b>."
        ],
        "subs": {
          "q": "piena · 100,000"
        },
        "metrics": [
          {
            "label": "Coda",
            "value": "100k / 100k"
          },
          {
            "label": "Rifiutati",
            "value": "2,000/s"
          }
        ],
        "flows": [
          "articolo",
          "429"
        ],
        "callout": "429 Too Many Requests, riprova tra 5 s"
      },
      {
        "title": "I producer rallentano, niente si rompe",
        "text": [
          "Gli importer fanno <b>back off</b>: aspettano 5 secondi e riprovano, quindi la loro velocità reale scende a quella che i worker reggono. Il caricamento finisce più tardi, ma ogni articolo arriva e il broker resta sano."
        ],
        "takeaway": "La backpressure sposta l'attesa su chi se la può permettere: chi manda.",
        "subs": {
          "imp": "rallentati a 1,000/s",
          "q": "stabile"
        },
        "metrics": [
          {
            "label": "Entrata",
            "value": "1,000/s"
          },
          {
            "label": "Uscita",
            "value": "1,000/s"
          },
          {
            "label": "Articoli persi",
            "value": "0"
          }
        ],
        "flows": [
          "1,000/s",
          null,
          "1,000/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "La coda della tua pipeline di log continua a crescere nelle ore di punta e il broker è andato in crash due volte. Cosa risolve la causa vera?",
        "options": [
          "Dare al broker il doppio della memoria",
          "Limitare la coda e far rallentare i producer, o scartare i log meno importanti, quando è piena",
          "Riavviare il broker ogni ora",
          "Aggiungere davanti una seconda coda senza limiti"
        ],
        "why": "Più memoria compra solo tempo. Un limite più un segnale di ritorno ai producer tiene l'input allineato a ciò che i consumer riescono a elaborare."
      }
    ]
  },
  "batch-vs-stream": {
    "title": "Batch o stream",
    "summary": "Una banca scopre una carta rubata o nel report antifrode di domani o 2 secondi dopo l'addebito sospetto.",
    "nodes": {
      "pay": {
        "label": "Pagamenti con carta",
        "sub": "40M addebiti al giorno"
      },
      "lake": {
        "label": "Data lake",
        "sub": "addebiti di oggi"
      },
      "job": {
        "label": "Job notturno",
        "sub": "parte alle 02:00"
      },
      "rep": {
        "label": "Report",
        "sub": "pronto alle 09:00"
      },
      "st": {
        "label": "Event stream",
        "sub": "un evento per addebito"
      },
      "chk": {
        "label": "Controllo antifrode",
        "sub": "valuta ogni addebito"
      },
      "blk": {
        "label": "Blocca carta",
        "sub": "SMS inviato"
      }
    },
    "edges": {
      "p-l": "append",
      "l-j": "legge tutto",
      "p-s": "pubblica",
      "s-c": "eventi"
    },
    "groups": {
      "g-batch": "Batch · una volta a notte",
      "g-stream": "Stream · ogni evento"
    },
    "steps": [
      {
        "title": "Una carta rubata alle 14:02",
        "text": [
          "Una banca gestisce 40 milioni di addebiti con carta al giorno. Alle 14:02 una carta di Lisbona riceve all'improvviso un addebito di $900 in un altro paese. Ogni addebito viene aggiunto a un data lake.",
          "Quanto ci mette la banca ad accorgersene?"
        ],
        "metrics": [
          {
            "label": "Addebiti / giorno",
            "value": "40M"
          }
        ],
        "flows": [
          "$900",
          "addebito"
        ],
        "callout": "14:02 · $900 · carta di Lisbona usata all'estero"
      },
      {
        "title": "Batch: elabora tutta la giornata in un colpo",
        "text": [
          "Alle 02:00 un job <b>batch</b> legge tutti i 40 milioni di addebiti di ieri in un colpo solo e cerca degli schemi. È semplice, economico, e vede tutto insieme."
        ],
        "metrics": [
          {
            "label": "Righe lette",
            "value": "40M"
          },
          {
            "label": "Durata job",
            "value": "45 min"
          }
        ],
        "flows": [
          "40M righe"
        ]
      },
      {
        "title": "Il report arriva la mattina dopo",
        "text": [
          "Il report antifrode è pronto alle 09:00. Segnala correttamente la carta, ma 19 ore dopo il primo addebito. Nel frattempo il ladro ha fatto altri 14 acquisti.",
          "Le risposte batch sono complete, ma riguardano sempre il passato. Il ritardo si chiama <b>latenza</b>, e qui costa soldi."
        ],
        "takeaway": "Batch: economico e completo, ma ore indietro.",
        "metrics": [
          {
            "label": "Rilevato dopo",
            "value": "19 h"
          },
          {
            "label": "Addebiti frodati",
            "value": "15 · $6,300"
          }
        ],
        "flows": [
          "segnalata"
        ]
      },
      {
        "title": "Stream: pubblica ogni addebito appena avviene",
        "text": [
          "Ora ogni addebito viene anche pubblicato su un event stream nel momento in cui è approvato. Un controllo antifrode legge lo stream di continuo, un evento alla volta. Questo è lo <b>stream processing</b>."
        ],
        "metrics": [
          {
            "label": "Eventi / s",
            "value": "~460"
          }
        ],
        "flows": [
          "addebito",
          "addebito"
        ]
      },
      {
        "title": "Bloccata 2 secondi dopo",
        "text": [
          "Il controllo confronta l'addebito da $900 con la storia recente della carta: Lisbona un'ora fa, all'estero adesso. Lo valuta come frode e blocca la carta entro 2 secondi. L'addebito successivo viene rifiutato."
        ],
        "takeaway": "Stream: agisci su ogni evento in pochi secondi.",
        "metrics": [
          {
            "label": "Rilevato dopo",
            "value": "2 s"
          },
          {
            "label": "Addebiti frodati",
            "value": "1 · $900"
          }
        ],
        "flows": [
          "$900",
          null,
          "blocca"
        ]
      },
      {
        "title": "La maggior parte delle aziende usa entrambi",
        "text": [
          "Gli stream decidono adesso con il poco contesto che hanno. Il batch notturno gira comunque: ricostruisce i report, trova schemi lenti su milioni di carte, e riaddestra il modello che usa il controllo."
        ],
        "takeaway": "Stream per le decisioni che non possono aspettare, batch per le risposte che hanno bisogno di tutto.",
        "subs": {
          "rep": "trend + modello"
        },
        "metrics": [
          {
            "label": "Stream",
            "value": "secondi"
          },
          {
            "label": "Batch",
            "value": "ore, quadro completo"
          }
        ],
        "flows": [
          "evento",
          "tutto il giorno"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un'app di ride-sharing ha bisogno di (a) prezzi dinamici che reagiscono alla domanda in questo momento e (b) un estratto mensile dei guadagni dei driver. Cosa va bene?",
        "options": [
          "Batch per entrambi",
          "Stream per (a), batch per (b)",
          "Batch per (a), stream per (b)",
          "Stream per entrambi, il batch è superato"
        ],
        "why": "I prezzi dinamici sono inutili se arrivano con ore di ritardo; l'estratto mensile ha bisogno di tutte le corse insieme e può aspettare. Scegli lo strumento in base a quanto fresca deve essere la risposta."
      }
    ]
  }
});
