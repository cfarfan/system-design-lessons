// Italiano: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cache-aside": {
    "title": "Cache-aside: hit e miss",
    "summary": "Un negozio mette una cache accanto al suo database: l'app controlla prima la cache e la riempie in caso di miss, così la maggior parte delle pagine prodotto non tocca mai il database.",
    "nodes": {
      "shop": {
        "label": "Cliente",
        "sub": "apre il prodotto 42"
      },
      "app": {
        "label": "App server",
        "sub": "il tuo codice"
      },
      "cache": {
        "label": "Cache",
        "sub": "in memoria · vuota",
        "tag": "redis"
      },
      "db": {
        "label": "Database",
        "sub": "su disco · 40 ms"
      }
    },
    "edges": {
      "s-a": "GET /product/42",
      "a-c": "get p:42",
      "c-a": "miss",
      "a-d": "SELECT",
      "d-a": "riga"
    },
    "steps": [
      {
        "title": "Ogni visita colpisce il database",
        "text": [
          "Un negozio online mostra pagine prodotto. Ogni visita lancia una query che sul database richiede circa 40 ms.",
          "A 2,000 visite al secondo, il database fa tutto il lavoro, e gli stessi prodotti popolari vengono letti ancora e ancora. Quei dati ripetuti sono i <b>dati caldi</b>."
        ],
        "metrics": [
          {
            "label": "Lettura DB",
            "value": "40 ms"
          },
          {
            "label": "Carico DB",
            "value": "2,000 / s"
          }
        ],
        "flows": [
          "GET",
          "query",
          "riga"
        ]
      },
      {
        "title": "Chiedi prima alla cache",
        "text": [
          "Aggiungi una cache: un key-value store veloce in memoria. Nel <b>cache-aside</b>, è l'app stessa a controllare la cache prima di andare al database.",
          "La cache non ha mai visto il prodotto 42, quindi la risposta è un miss."
        ],
        "flows": [
          "p:42?",
          "miss"
        ],
        "callout": "p:42 → (niente)"
      },
      {
        "title": "Con un miss: leggi il DB, poi riempi la cache",
        "text": [
          "Dopo un miss, l'app legge la riga dal database come prima, poi ne scrive una copia nella cache.",
          "Questo passo di <b>riempimento</b> è ciò che rende veloce la richiesta successiva."
        ],
        "subs": {
          "cache": "in memoria · p:42 salvato"
        },
        "labels": {
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Questa richiesta",
            "value": "~42 ms"
          }
        ],
        "flows": [
          "query",
          "riga",
          "set p:42"
        ]
      },
      {
        "title": "La visita dopo è un hit",
        "text": [
          "Un altro cliente apre il prodotto 42. La cache ce l'ha, quindi l'app lo restituisce subito: un <b>cache hit</b>.",
          "La memoria risponde in circa 1 ms. Il database non viene toccato affatto."
        ],
        "labels": {
          "a-c": "get p:42",
          "c-a": "hit"
        },
        "metrics": [
          {
            "label": "Cache hit",
            "value": "1 ms"
          },
          {
            "label": "Lettura DB",
            "value": "40 ms"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "hit"
        ]
      },
      {
        "title": "Un hit rate del 90% riduce il carico DB di 10×",
        "text": [
          "I prodotti popolari restano in cache, quindi 9 visite su 10 sono hit. Quella quota è l'<b>hit rate</b>.",
          "Solo il 10% di miss arriva al database: 200 query al secondo invece di 2,000."
        ],
        "takeaway": "Controlla la cache, ripiega sul database, riempi la cache al ritorno.",
        "subs": {
          "db": "su disco · 200 / s"
        },
        "metrics": [
          {
            "label": "Hit rate",
            "value": "90%"
          },
          {
            "label": "Carico DB",
            "value": "200 / s"
          }
        ],
        "flows": [
          "90% hit",
          "10% miss"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Con il cache-aside, chi scrive un valore nella cache dopo un miss?",
        "options": [
          "Il database, in automatico",
          "Il codice dell'applicazione",
          "Il browser dell'utente",
          "Nessuno: la cache resta vuota"
        ],
        "why": "Nel cache-aside la cache è passiva: con un miss l'app legge il database e mette lei stessa il risultato in cache."
      },
      {
        "q": "Un database riceve 5,000 letture/s. Aggiungi una cache con hit rate dell'80%. Quante letture/s arrivano ancora al database?",
        "options": [
          "4,000",
          "1,000",
          "500"
        ],
        "why": "Al database arrivano solo i miss: il 20% di 5,000 = 1,000 letture al secondo."
      }
    ]
  },
  "cache-invalidation": {
    "title": "Dati vecchi e TTL",
    "summary": "Un negozio abbassa un prezzo da $20 a $15, ma la copia in cache continua a mostrare $20 finché non scade un TTL o l'app la cancella in scrittura.",
    "nodes": {
      "admin": {
        "label": "Admin negozio",
        "sub": "modifica i prezzi"
      },
      "shop": {
        "label": "Cliente",
        "sub": "vede il prodotto 42"
      },
      "app": {
        "label": "App server",
        "sub": "cache-aside"
      },
      "cache": {
        "label": "Cache",
        "sub": "p:42 = $20 · TTL 60 s",
        "tag": "redis"
      },
      "db": {
        "label": "Database",
        "sub": "p:42 = $20"
      }
    },
    "edges": {
      "ad-a": "nuovo prezzo",
      "s-a": "GET",
      "a-s": "prezzo",
      "a-c": "get p:42",
      "c-a": "hit",
      "a-d": "UPDATE",
      "d-a": "riga"
    },
    "steps": [
      {
        "title": "Un prezzo in cache con TTL di 60 secondi",
        "text": [
          "Il prodotto 42 costa $20, e la cache ne tiene una copia. Ogni chiave in cache ha un <b>TTL</b> (time to live): dopo 60 secondi la cache la elimina da sola.",
          "I clienti ricevono il prezzo dalla memoria in 1 ms."
        ],
        "metrics": [
          {
            "label": "Prezzo",
            "value": "$20"
          },
          {
            "label": "TTL",
            "value": "60 s"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "$20",
          "$20"
        ]
      },
      {
        "title": "L'admin abbassa il prezzo a $15",
        "text": [
          "Partono i saldi. L'admin imposta il prezzo a $15, e l'app lo scrive nel database, la <b>fonte di verità</b>.",
          "Nessuno l'ha detto alla cache. Tiene ancora $20 per altri 60 secondi al massimo."
        ],
        "subs": {
          "db": "p:42 = $15"
        },
        "metrics": [
          {
            "label": "Database",
            "value": "$15"
          },
          {
            "label": "Cache",
            "value": "$20"
          }
        ],
        "flows": [
          "$15",
          "UPDATE $15"
        ]
      },
      {
        "title": "I clienti vedono ancora $20",
        "text": [
          "Il cliente successivo colpisce la cache e riceve $20. La copia è sopravvissuta alla modifica: è <b>stale</b>, cioè vecchia.",
          "I clienti vedono un prezzo sulla pagina e un altro al checkout. Arrivano i ticket al supporto."
        ],
        "metrics": [
          {
            "label": "Vecchio per",
            "value": "fino a 60 s"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "$20",
          "$20"
        ],
        "callout": "Pagina: $20. Checkout: $15?"
      },
      {
        "title": "Soluzione 1: il TTL scade",
        "text": [
          "Dopo 60 secondi la chiave <b>scade</b>. La lettura successiva fa miss, l'app carica $15 dal database e riempie di nuovo la cache.",
          "Un TTL più corto significa meno dati vecchi ma più miss. Il TTL è quanto sei disposto ad accettare dati vecchi."
        ],
        "takeaway": "Un TTL limita quanto può vivere una copia vecchia.",
        "subs": {
          "cache": "p:42 = $15 · TTL 60 s"
        },
        "labels": {
          "c-a": "miss",
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Caso peggiore",
            "value": "60 s vecchio"
          }
        ],
        "flows": [
          "miss",
          "lettura",
          "$15",
          "set $15"
        ]
      },
      {
        "title": "Soluzione 2: cancella la chiave a ogni scrittura",
        "text": [
          "Meglio: quando l'app scrive un nuovo prezzo, cancella anche la chiave in cache. Questa è l'<b>invalidazione</b> in scrittura.",
          "La prossima volta che il prezzo cambia, a $12, la vecchia copia sparisce nella stessa richiesta."
        ],
        "subs": {
          "db": "p:42 = $12",
          "cache": "p:42 cancellato"
        },
        "labels": {
          "a-d": "UPDATE",
          "a-c": "DEL p:42"
        },
        "metrics": [
          {
            "label": "Database",
            "value": "$12"
          },
          {
            "label": "Cache",
            "value": "vuota"
          }
        ],
        "flows": [
          "$12",
          "UPDATE $12",
          "DEL p:42"
        ]
      },
      {
        "title": "La lettura dopo riceve il nuovo prezzo",
        "text": [
          "Il cliente successivo fa miss, l'app legge $12 e riempie la cache. I dati vecchi scendono da 60 s al massimo a quasi <b>zero</b>.",
          "Tieni anche il TTL, come rete di sicurezza nel caso una cancellazione fallisca."
        ],
        "takeaway": "Cancella in scrittura per la freschezza; tieni un TTL come paracadute.",
        "subs": {
          "cache": "p:42 = $12 · TTL 60 s"
        },
        "labels": {
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Vecchio per",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET",
          "lettura",
          "$12",
          "set $12",
          "$12"
        ]
      }
    ],
    "quiz": [
      {
        "q": "La tua cache usa solo un TTL di 10 minuti. Un utente cambia il suo nome visualizzato. Qual è il caso peggiore?",
        "options": [
          "Il vecchio nome compare per un massimo di 10 minuti",
          "Il nuovo nome va perso",
          "La cache va in crash",
          "Il database tiene il vecchio nome"
        ],
        "why": "Il database ha subito il nuovo nome; una copia in cache può continuare a mostrare quello vecchio finché il suo TTL non scade."
      },
      {
        "q": "Perché tenere un TTL anche quando cancelli le chiavi a ogni scrittura?",
        "options": [
          "Rende i cache hit più veloci",
          "Elimina il bisogno di un database",
          "Se una cancellazione fallisce, la copia vecchia scade comunque"
        ],
        "why": "Le cancellazioni si possono perdere (un crash, un errore di rete). Un TTL garantisce che ogni copia vecchia prima o poi muoia."
      }
    ]
  },
  "cdn-edge": {
    "title": "CDN: servire dall'edge",
    "summary": "Un cliente a Lima carica foto da un server in Virginia; un edge CDN a Lima ne tiene una copia, così solo la prima richiesta fa il viaggio lungo.",
    "nodes": {
      "user": {
        "label": "Cliente",
        "sub": "telefono a Lima"
      },
      "more": {
        "label": "Altri clienti",
        "sub": "stessa città"
      },
      "edge": {
        "label": "Edge CDN",
        "sub": "cache vuota",
        "tag": "edge server"
      },
      "origin": {
        "label": "Origin",
        "sub": "photo.jpg"
      }
    },
    "edges": {
      "u-o": "6,000 km",
      "u-e": "GET",
      "e-o": "solo la prima volta",
      "m-e": "GET"
    },
    "groups": {
      "lima": "Lima, Perù",
      "va": "Virginia, USA"
    },
    "steps": [
      {
        "title": "Ogni foto attraversa un continente",
        "text": [
          "Un negozio online ha i suoi server in Virginia. Quel server è l'<b>origin</b>: contiene la copia vera di ogni foto prodotto.",
          "Un cliente a Lima carica una pagina con 30 foto. Ogni richiesta percorre circa 6,000 km, andata e ritorno."
        ],
        "metrics": [
          {
            "label": "Andata e ritorno",
            "value": "180 ms"
          },
          {
            "label": "Foto / pagina",
            "value": "30"
          }
        ],
        "flows": [
          "GET",
          "foto"
        ]
      },
      {
        "title": "Metti un server vicino all'utente",
        "text": [
          "Una CDN (content delivery network) ha server in centinaia di città. Quello più vicino al cliente è l'<b>edge server</b>.",
          "Ora le richieste del cliente vanno a Lima, a pochi chilometri, invece che in Virginia."
        ],
        "metrics": [
          {
            "label": "Distanza",
            "value": "~10 km"
          }
        ],
        "flows": [
          "GET"
        ]
      },
      {
        "title": "La prima richiesta va all'origin",
        "text": [
          "L'edge non ha mai visto <code>photo.jpg</code>, quindi lo prende dalla Virginia, ne tiene una copia e lo inoltra. Questa è una CDN <b>pull</b>: si riempie su richiesta.",
          "Questo primo cliente aspetta comunque il viaggio lungo."
        ],
        "subs": {
          "edge": "photo.jpg in cache"
        },
        "metrics": [
          {
            "label": "Prima richiesta",
            "value": "~195 ms"
          }
        ],
        "flows": [
          "GET",
          "miss",
          "foto",
          "foto"
        ]
      },
      {
        "title": "Tutte le richieste dopo restano locali",
        "text": [
          "La volta dopo, l'edge ha già la foto e risponde subito: un <b>edge hit</b>.",
          "15 ms invece di 180 ms. Per una pagina con 30 foto, è la differenza tra istantaneo e lento."
        ],
        "takeaway": "La distanza è latenza: servi i file dalla città in cui si trova l'utente.",
        "metrics": [
          {
            "label": "Edge hit",
            "value": "15 ms"
          },
          {
            "label": "Origin",
            "value": "180 ms"
          }
        ],
        "flows": [
          "GET",
          "foto"
        ]
      },
      {
        "title": "L'origin quasi non se ne accorge",
        "text": [
          "Migliaia di clienti a Lima ora ricevono la foto dall'edge. L'origin l'ha mandata una volta.",
          "Questo <b>offload</b> è il secondo vantaggio: l'origin serve ogni file circa una volta per città, non una volta per visitatore."
        ],
        "takeaway": "Una CDN è una cache per file, vicina agli utenti: pagine più veloci e un origin più tranquillo.",
        "metrics": [
          {
            "label": "Hit all'edge",
            "value": "99%"
          },
          {
            "label": "Carico origin",
            "value": "1 per file"
          }
        ],
        "flows": [
          "GET",
          "GET",
          "foto",
          "foto"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un sito di video aggiunge una CDN. Quale richiesta resta lenta?",
        "options": [
          "Ogni richiesta da lontano",
          "La prima richiesta di un video su ogni edge",
          "Le richieste dei video popolari",
          "Nessuna: la CDN rende veloce ogni richiesta"
        ],
        "why": "Una CDN pull si riempie su richiesta: la prima richiesta di un file su un edge va all'origin; le successive sono servite in locale."
      },
      {
        "q": "Quale contenuto beneficia di più di una CDN?",
        "options": [
          "Il saldo bancario privato di un utente",
          "Immagini prodotto viste da milioni di persone",
          "Una password monouso"
        ],
        "why": "Le CDN danno il meglio con file che tante persone richiedono e che cambiano di rado, come immagini, video e script."
      }
    ]
  }
});
