// Italiano: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cap-partition": {
    "title": "CAP: quando la rete si spezza",
    "summary": "Due data center perdono il collegamento tra loro, e devi scegliere: rifiutare le scritture o accettarle da entrambi i lati e riconciliare dopo.",
    "nodes": {
      "rule": {
        "label": "Scegli per tipo di dato",
        "sub": "soldi → rifiuta (C) · like → accetta (A)"
      },
      "east": {
        "label": "Copia Est",
        "sub": "saldo $100"
      },
      "west": {
        "label": "Copia Ovest",
        "sub": "saldo $100"
      },
      "ue": {
        "label": "Utenti Est",
        "sub": "mandano scritture"
      },
      "uw": {
        "label": "Utenti Ovest",
        "sub": "mandano scritture"
      }
    },
    "edges": {
      "rep": "replica",
      "cut": "link tagliato",
      "heal": "link di nuovo su",
      "ue-e": "scrittura",
      "uw-w": "scrittura"
    },
    "groups": {
      "g-east": "Data center Est",
      "g-west": "Data center Ovest"
    },
    "steps": [
      {
        "title": "Due copie, tenute in sync",
        "text": [
          "Una banca tiene una copia di ogni conto in due data center. Ogni scrittura arriva sulla copia più vicina e viene <b>replicata</b> sull'altra con un link privato, così entrambe mostrano sempre $100."
        ],
        "metrics": [
          {
            "label": "Copie",
            "value": "2"
          },
          {
            "label": "Link",
            "value": "su"
          }
        ],
        "flows": [
          "scrittura",
          "copia"
        ]
      },
      {
        "title": "Il collegamento tra loro si interrompe",
        "text": [
          "Un taglio della fibra spezza la rete. Entrambi i data center girano ancora e ricevono ancora traffico, ma non riescono a parlarsi. Questa è una <b>network partition</b>.",
          "Le partition non sono facoltative: su larga scala succedono. L'unica domanda è cosa fa dopo ciascun lato."
        ],
        "metrics": [
          {
            "label": "Link",
            "value": "giù"
          }
        ],
        "callout": "Est non risponde. È giù, o solo lontano?"
      },
      {
        "title": "Scelta 1: resta consistente, rifiuta le scritture",
        "text": [
          "Ovest non può confermare cosa ha accettato Est, quindi rifiuta le scritture finché il link non torna. Un utente che prova a prelevare $80 riceve un errore invece di un saldo che potrebbe essere sbagliato.",
          "Questa è la scelta <b>CP</b>: sempre corretto, a volte non disponibile."
        ],
        "takeaway": "Consistente (CP): una sola risposta vera, ma alcuni utenti vedono errori.",
        "subs": {
          "west": "sola lettura fino al ripristino"
        },
        "metrics": [
          {
            "label": "Scritture Ovest",
            "value": "rifiutate"
          },
          {
            "label": "Saldo",
            "value": "sempre giusto"
          }
        ],
        "flows": [
          "-$80",
          "errore"
        ]
      },
      {
        "title": "Scelta 2: resta disponibile, accetta da entrambi i lati",
        "text": [
          "Ora immagina un contatore di like. Entrambi i lati continuano ad accettare like, quindi nessuno vede un errore, ma Est e Ovest ora mostrano numeri diversi.",
          "Questa è la scelta <b>AP</b>: risponde sempre, a volte con dati vecchi."
        ],
        "takeaway": "Disponibile (AP): ogni richiesta risponde, le copie si allontanano.",
        "subs": {
          "east": "like 1,041",
          "west": "like 1,038"
        },
        "metrics": [
          {
            "label": "Scritture",
            "value": "accettate"
          },
          {
            "label": "Copie",
            "value": "non concordano"
          }
        ],
        "flows": [
          "+1",
          "+1"
        ]
      },
      {
        "title": "Il link si ripara: riconcilia",
        "text": [
          "Quando la fibra viene riparata, i due lati si scambiano ciò che hanno perso e uniscono. I like sono facili da unire: sommi i due lati. Questa <b>riconciliazione</b> è il prezzo della scelta della disponibilità."
        ],
        "subs": {
          "east": "like 1,044",
          "west": "like 1,044"
        },
        "metrics": [
          {
            "label": "Link",
            "value": "su"
          },
          {
            "label": "Copie",
            "value": "di nuovo d'accordo"
          }
        ],
        "flows": [
          "+6",
          "+3"
        ]
      },
      {
        "title": "Scegli per tipo di dato",
        "text": [
          "<b>CAP</b> (consistenza, disponibilità, tolleranza alle partizioni) non è un unico interruttore per tutta l'azienda. Un saldo che non deve mai sbagliare sceglie la consistenza; un contatore che può essere sbagliato per poco sceglie la disponibilità.",
          "Chiediti: cosa fa più male durante una divisione, un errore o un numero sbagliato?"
        ],
        "takeaway": "Durante una partition tieni la consistenza o la disponibilità, non entrambe."
      }
    ],
    "quiz": [
      {
        "q": "Una partition divide le tue due regioni. Il tuo servizio salva le prenotazioni dei posti aerei. Quale scelta va bene?",
        "options": [
          "Accetta prenotazioni da entrambi i lati e unisci dopo",
          "Rifiuta le prenotazioni sul lato che non raggiunge l'altro",
          "Continua ad accettare, poi cancella la prenotazione più recente",
          "Spegni la replica per sempre"
        ],
        "why": "Due persone con lo stesso posto è peggio di un breve errore, quindi i posti scelgono la consistenza (CP)."
      },
      {
        "q": "Quali dati si adattano meglio alla scelta disponibile (AP)?",
        "options": [
          "Un bonifico bancario",
          "L'inventario dell'ultimo articolo in magazzino",
          "Il numero di visualizzazioni di un video",
          "Uno username unico"
        ],
        "why": "Un conteggio di visualizzazioni può essere sbagliato per poco ed è facile da unire sommando; gli altri si rompono se i due lati non concordano."
      }
    ]
  },
  "strong-vs-eventual": {
    "title": "Consistenza forte o eventuale",
    "summary": "Un commento, tre copie su tre continenti: aspetta tutte (200 ms) o rispondi subito (8 ms) e lascia che si mettano in pari.",
    "nodes": {
      "you": {
        "label": "Tu",
        "sub": "pubblichi un commento"
      },
      "pri": {
        "label": "Primario",
        "sub": "Virginia"
      },
      "fra": {
        "label": "Francoforte",
        "sub": "replica"
      },
      "tok": {
        "label": "Tokyo",
        "sub": "replica"
      },
      "friend": {
        "label": "Amico",
        "sub": "legge a Tokyo"
      }
    },
    "edges": {
      "w": "scrittura",
      "ack": "ack",
      "r1": "copia",
      "r2": "copia",
      "rd": "lettura"
    },
    "steps": [
      {
        "title": "Una scrittura, tre copie",
        "text": [
          "Pubblichi un commento dal telefono. La scrittura va al database <b>primario</b> in Virginia (il leader del passo 3), che tiene repliche (i suoi follower) a Francoforte e Tokyo così i lettori lì ricevono risposte veloci.",
          "Quando dovrebbe dirti \"salvato\" il primario?"
        ],
        "metrics": [
          {
            "label": "Copie",
            "value": "3"
          }
        ],
        "flows": [
          "commento"
        ]
      },
      {
        "title": "Forte: aspetta ogni copia",
        "text": [
          "Con la <b>consistenza forte</b>, il primario manda il commento a entrambe le repliche e aspetta che ognuna confermi. Solo allora ti dà l'ack.",
          "Attraversare gli oceani due volte è lento: il tuo tap torna indietro in 200 ms."
        ],
        "takeaway": "Forte: ack solo dopo che ogni copia ha la scrittura.",
        "subs": {
          "fra": "ha il commento",
          "tok": "ha il commento"
        },
        "metrics": [
          {
            "label": "Tempo di ack",
            "value": "200 ms"
          }
        ],
        "flows": [
          "copia",
          "copia",
          "ok",
          null,
          "salvato"
        ]
      },
      {
        "title": "Il vantaggio: nessuno legge dati vecchi",
        "text": [
          "Il tuo amico a Tokyo apre subito il post. Tokyo ha già il commento, perché l'ack lo ha aspettato. Ogni lettore, ovunque, vede l'ultima scrittura."
        ],
        "metrics": [
          {
            "label": "Tempo di ack",
            "value": "200 ms"
          },
          {
            "label": "Letture vecchie",
            "value": "0"
          }
        ],
        "flows": [
          "lettura",
          "commento"
        ]
      },
      {
        "title": "Eventuale: ack ora, copia dopo",
        "text": [
          "Con la <b>consistenza eventuale</b>, il primario salva in locale e ti dà subito l'ack. Le copie verso Francoforte e Tokyo viaggiano dopo, in background.",
          "Il tuo tap torna in 8 ms."
        ],
        "subs": {
          "fra": "si mette in pari",
          "tok": "si mette in pari"
        },
        "metrics": [
          {
            "label": "Tempo di ack",
            "value": "8 ms"
          }
        ],
        "flows": [
          "salvato",
          "copia",
          "copia"
        ]
      },
      {
        "title": "Il costo: una breve finestra di dati vecchi",
        "text": [
          "Se il tuo amico legge da Tokyo nei ~300 ms prima che arrivi la copia, il commento non c'è ancora. Un attimo dopo c'è. Le copie concordano <b>alla fine</b>, non all'istante."
        ],
        "takeaway": "Eventuale: ack veloci, ma i lettori possono vedere per poco dati vecchi.",
        "metrics": [
          {
            "label": "Tempo di ack",
            "value": "8 ms"
          },
          {
            "label": "Replication lag",
            "value": "~300 ms"
          }
        ],
        "flows": [
          "lettura",
          "niente commento"
        ]
      },
      {
        "title": "Via di mezzo: leggi le tue scritture",
        "text": [
          "La lettura vecchia che dà più fastidio è la propria: \"L'ho pubblicato, dov'è finito?\" Il <b>read-your-writes</b> manda le tue letture al primario per qualche secondo dopo che scrivi, così vedi sempre il tuo commento.",
          "Gli amici possono essere indietro di un attimo, e nessuno se ne accorge."
        ],
        "takeaway": "Scegli la garanzia più debole che gli utenti non noteranno.",
        "labels": {
          "w": "lettura",
          "ack": "fresco"
        },
        "metrics": [
          {
            "label": "Tempo di ack",
            "value": "8 ms"
          },
          {
            "label": "Le tue letture",
            "value": "sempre fresche"
          }
        ],
        "flows": [
          "lettura",
          "il tuo commento"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un negozio mostra \"ne restano 3\" da una replica eventualmente consistente. Qual è il rischio?",
        "options": [
          "Le scritture diventano più lente",
          "Il numero può essere vecchio di qualche centinaio di millisecondi",
          "La replica perderà i dati",
          "I lettori vedono errori invece di un numero"
        ],
        "why": "La consistenza eventuale scambia freschezza con velocità: le letture possono essere per poco vecchie, ma rispondono comunque."
      },
      {
        "q": "Un utente modifica il profilo, aggiorna la pagina, e vede il vecchio nome. Quale garanzia lo risolve al costo minore?",
        "options": [
          "Consistenza forte per ogni lettura e scrittura",
          "Read-your-writes per quell'utente",
          "Spegnere la replica",
          "Un TTL di cache più lungo"
        ],
        "why": "Solo chi scrive ha bisogno di vedere subito la modifica, quindi manda le sue letture a una copia aggiornata e tieni veloce il resto."
      }
    ]
  },
  "bloom-filter": {
    "title": "Bloom filter: \"di sicuro non c'è\"",
    "summary": "Un form di registrazione controlla se uno username è già preso senza leggere il database, usando una fila di bit e tre hash.",
    "nodes": {
      "user": {
        "label": "Form di registrazione",
        "sub": "questo nome è libero?"
      },
      "bf": {
        "label": "Bloom filter",
        "sub": "10 bit · 3 hash"
      },
      "db": {
        "label": "DB utenti",
        "sub": "1B nomi su disco"
      },
      "b0": {
        "label": "0",
        "tag": "0"
      },
      "b1": {
        "label": "0",
        "tag": "1"
      },
      "b1on": {
        "label": "1",
        "tag": "1"
      },
      "b2": {
        "label": "0",
        "tag": "2"
      },
      "b2on": {
        "label": "1",
        "tag": "2"
      },
      "b3": {
        "label": "0",
        "tag": "3"
      },
      "b4": {
        "label": "0",
        "tag": "4"
      },
      "b4on": {
        "label": "1",
        "tag": "4"
      },
      "b5": {
        "label": "0",
        "tag": "5"
      },
      "b6": {
        "label": "0",
        "tag": "6"
      },
      "b7": {
        "label": "0",
        "tag": "7"
      },
      "b7on": {
        "label": "1",
        "tag": "7"
      },
      "b8": {
        "label": "0",
        "tag": "8"
      },
      "b8on": {
        "label": "1",
        "tag": "8"
      },
      "b9": {
        "label": "0",
        "tag": "9"
      },
      "rule": {
        "label": "uno 0 → di sicuro libero",
        "sub": "tutti 1 → forse preso: chiedi al DB"
      }
    },
    "edges": {
      "u-db": "preso?",
      "u-bf": "nome",
      "bf-db": "solo se forse"
    },
    "groups": {
      "g-bits": "Array di bit in memoria"
    },
    "steps": [
      {
        "title": "Ogni tasto colpisce il disco",
        "text": [
          "Un form di registrazione controlla \"questo username è preso?\" mentre scrivi. Con 1 miliardo di utenti, ogni controllo è una lettura del database su disco, e la maggior parte dei nomi che la gente prova è in realtà libera.",
          "Sono un sacco di letture per sentirsi dire \"no\"."
        ],
        "metrics": [
          {
            "label": "Controlli / s",
            "value": "20,000"
          },
          {
            "label": "Letture DB / controllo",
            "value": "1"
          }
        ],
        "flows": [
          "\"zoe\"?",
          "libero"
        ]
      },
      {
        "title": "Una fila di bit e qualche hash",
        "text": [
          "Metti un <b>Bloom filter</b> davanti al database: una fila di bit, tutti a 0 all'inizio, più 3 funzioni di hash. Ogni hash trasforma un nome in una posizione di bit.",
          "Qui è minuscolo, 10 bit, così puoi guardarlo lavorare."
        ],
        "metrics": [
          {
            "label": "Bit a 1",
            "value": "0 su 10"
          }
        ],
        "flows": [
          "nome"
        ]
      },
      {
        "title": "Aggiungere \"ana\" accende tre bit",
        "text": [
          "Quando \"ana\" si registra, i tre hash danno le posizioni 1, 4 e 7. Il filtro mette quei bit a 1. Non salva mai il nome, solo i bit."
        ],
        "metrics": [
          {
            "label": "Bit a 1",
            "value": "3 su 10"
          }
        ],
        "flows": [
          "ana",
          null,
          null
        ],
        "callout": "ana → 1, 4, 7"
      },
      {
        "title": "\"bob\" condivide un bit",
        "text": [
          "\"bob\" dà come hash 2, 4 e 8. Il bit 4 è già a 1 per \"ana\", quindi i nomi si <b>sovrappongono</b> nell'array. È questa sovrapposizione che tiene piccolo il filtro, e che lo rende incerto."
        ],
        "metrics": [
          {
            "label": "Bit a 1",
            "value": "5 su 10"
          }
        ],
        "flows": [
          "bob",
          null,
          null
        ],
        "callout": "bob → 2, 4, 8"
      },
      {
        "title": "\"zoe\": uno 0 significa di sicuro libero",
        "text": [
          "Controllare \"zoe\" dà 1, 5 e 8. Il bit 5 è ancora 0, quindi nessuno di nome \"zoe\" è mai stato aggiunto. La risposta è <b>di sicuro non c'è</b>, senza nessuna lettura del database."
        ],
        "takeaway": "Un solo bit a 0 prova che il nome non è mai stato aggiunto.",
        "metrics": [
          {
            "label": "Letture DB",
            "value": "0"
          },
          {
            "label": "Risposta",
            "value": "libero"
          }
        ],
        "flows": [
          "zoe",
          null,
          null
        ],
        "callout": "zoe → 1, 5, 8 · il bit 5 è 0"
      },
      {
        "title": "\"eve\": tutti 1 significa forse",
        "text": [
          "\"eve\" dà come hash 1, 2 e 7: tutti a 1, ma per \"ana\" e \"bob\", non per \"eve\". Il filtro può dire solo \"forse\", quindi questo va al database, che dice libero. È un <b>falso positivo</b>: una lettura sprecata, mai una risposta sbagliata."
        ],
        "metrics": [
          {
            "label": "Letture DB",
            "value": "1"
          },
          {
            "label": "Risposta",
            "value": "libero"
          }
        ],
        "flows": [
          "eve",
          null,
          null,
          "verifica"
        ],
        "callout": "eve → 1, 2, 7 · tutti 1 → forse"
      },
      {
        "title": "Su scala reale",
        "text": [
          "Per 1 miliardo di nomi, circa 9.6 miliardi di bit (~1.2 GB di RAM) e 7 hash danno un <b>tasso di falsi positivi</b> dell'1%. Quindi 99 nomi liberi su 100 ricevono risposta dalla memoria, e il database vede solo i casi \"forse\"."
        ],
        "takeaway": "Bloom filter: il \"no\" è certo, il \"sì\" è un forse da verificare.",
        "subs": {
          "bf": "1B nomi · 7 hash"
        },
        "metrics": [
          {
            "label": "Memoria",
            "value": "~1.2 GB"
          },
          {
            "label": "Falsi positivi",
            "value": "1%"
          },
          {
            "label": "Letture DB risparmiate",
            "value": "99%"
          }
        ],
        "flows": [
          "nome",
          "1%"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un Bloom filter dice che un URL NON è nella lista dei siti malware noti. Quanto puoi esserne sicuro?",
        "options": [
          "Circa al 99%, il tasso di falsi positivi",
          "Certo: un bit a 0 significa che non è mai stato aggiunto",
          "Per niente finché non controlli il database",
          "Dipende da quanti hash corrispondono"
        ],
        "why": "I Bloom filter non hanno falsi negativi. Aggiungere un URL accende tutti i suoi bit, quindi uno 0 tra loro prova che non è mai stato aggiunto."
      },
      {
        "q": "Il tasso di falsi positivi del tuo filtro è salito dall'1% al 20%. Cosa è successo più probabilmente?",
        "options": [
          "Una funzione di hash si è rotta",
          "Sono stati aggiunti molti più elementi di quelli per cui era dimensionato, quindi ora quasi tutti i bit sono a 1",
          "Sono stati cancellati elementi dal filtro",
          "Il database è diventato più lento"
        ],
        "why": "Man mano che l'array si riempie di 1, più ricerche trovano tutti i loro bit accesi da altri elementi. Dimensiona il filtro per il numero previsto, o ricostruiscilo più grande."
      }
    ]
  }
});
