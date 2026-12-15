// Italiano: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "range-vs-hash": {
    "title": "Sharding per range o per hash",
    "summary": "Dividere gli utenti per range di id tiene vicini quelli adiacenti ma manda ogni nuovo iscritto all'ultimo shard; fare l'hash dell'id li distribuisce in modo uniforme.",
    "nodes": {
      "app": {
        "label": "App",
        "sub": "100M utenti"
      },
      "router": {
        "label": "Shard router",
        "sub": "divide per range di id"
      },
      "s1": {
        "label": "Shard 1",
        "sub": "id 0–25M"
      },
      "s2": {
        "label": "Shard 2",
        "sub": "id 25M–50M"
      },
      "s3": {
        "label": "Shard 3",
        "sub": "id 50M–75M"
      },
      "s4": {
        "label": "Shard 4",
        "sub": "id 75M+ (i più nuovi)"
      }
    },
    "edges": {
      "a-r": "per user id"
    },
    "steps": [
      {
        "title": "Troppo grande per una macchina",
        "text": [
          "Un'app social ha 100 milioni di utenti, più di quanti un database possa contenere e servire. Quindi dividi la tabella in quattro parti, ognuna sulla sua macchina.",
          "Ogni parte è uno <b>shard</b>. Un piccolo router decide quale shard contiene quale utente."
        ],
        "metrics": [
          {
            "label": "Utenti",
            "value": "100M"
          },
          {
            "label": "Shard",
            "value": "4"
          }
        ],
        "flows": [
          "utente 42",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Sharding per range: i vicini restano insieme",
        "text": [
          "La prima idea: dai a ogni shard una fetta di id, 0–25M, 25M–50M e così via. È lo <b>sharding per range</b>.",
          "Una query per \"utenti da 1,000 a 2,000\" tocca un solo shard, ottimo per scan e report."
        ],
        "metrics": [
          {
            "label": "Shard interrogati",
            "value": "1"
          }
        ],
        "flows": [
          "id 1k–2k",
          "id 1k–2k"
        ]
      },
      {
        "title": "La trappola: ogni nuovo utente finisce sull'ultimo shard",
        "text": [
          "Gli id crescono con la data di iscrizione, quindi ogni nuovo utente riceve un id sopra 75M. Tutte le iscrizioni, e i nuovi account attivi dietro di esse, colpiscono lo shard 4.",
          "Uno shard è in fiamme mentre tre restano fermi: un <b>hot spot</b>."
        ],
        "subs": {
          "s1": "id 0–25M · tranquillo",
          "s2": "id 25M–50M · tranquillo",
          "s3": "id 50M–75M · tranquillo",
          "s4": "tutti i nuovi iscritti"
        },
        "metrics": [
          {
            "label": "Scritture su shard 4",
            "value": "100%"
          }
        ],
        "flows": [
          "iscrizioni",
          "nuovi id"
        ]
      },
      {
        "title": "Sharding per hash: mescola, poi dividi",
        "text": [
          "Invece, il router passa l'id in una funzione di hash e prende il risultato mod 4. Gli id 100M e 100M+1 finiscono su shard non correlati.",
          "Questo <b>sharding per hash</b> distribuisce i nuovi iscritti in modo uniforme, così nessuno shard si surriscalda."
        ],
        "takeaway": "L'hash rompe il legame tra ordine delle chiavi e shard, così il carico si distribuisce in modo uniforme.",
        "subs": {
          "router": "hash(id) mod 4",
          "s1": "≈ 25% degli utenti",
          "s2": "≈ 25% degli utenti",
          "s3": "≈ 25% degli utenti",
          "s4": "≈ 25% degli utenti"
        },
        "metrics": [
          {
            "label": "Scritture per shard",
            "value": "≈ 25%"
          }
        ],
        "flows": [
          "iscrizioni",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Il prezzo: le query per range interrogano tutti",
        "text": [
          "Ora gli \"utenti da 1,000 a 2,000\" sono sparsi su tutti e quattro gli shard. Il router deve chiedere a ognuno e unire le risposte: una query <b>scatter-gather</b>.",
          "Scegli il range quando fai spesso scan per range; scegli l'hash quando conta di più un carico uniforme."
        ],
        "takeaway": "Il range tiene vicini i vicini; l'hash tiene uniforme il carico. Raramente hai entrambi.",
        "metrics": [
          {
            "label": "Shard interrogati",
            "value": "4"
          }
        ],
        "flows": [
          "id 1k–2k",
          null,
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un'app fa sharding delle letture dei sensori per range di timestamp. Cosa andrà storto più probabilmente?",
        "options": [
          "Le letture vecchie andranno perse",
          "Tutte le scritture attuali vanno allo shard che contiene \"adesso\", che diventa un hot spot",
          "Le query per un giorno richiederanno tutti gli shard",
          "L'hash sarà troppo lento"
        ],
        "why": "Il tempo va solo avanti, quindi con lo sharding per range ogni nuova lettura finisce nel range più recente su un solo shard."
      },
      {
        "q": "Fai sharding per hash degli ordini su order_id. Quale query diventa costosa?",
        "options": [
          "Leggere l'ordine #8812",
          "Tutti gli ordini con id tra 5,000 e 6,000",
          "Inserire un nuovo ordine"
        ],
        "why": "L'hash sparpaglia gli id vicini tra gli shard, quindi una query per range deve chiedere a ogni shard e unire."
      }
    ]
  },
  "consistent-hashing": {
    "title": "Consistent hashing",
    "summary": "Passare un cluster di cache da 4 a 5 nodi sposta circa l'80% delle chiavi con hash mod N, ma solo circa il 20% quando chiavi e nodi stanno su un anello.",
    "nodes": {
      "keys": {
        "label": "Chiavi",
        "sub": "100M elementi in cache"
      },
      "how": {
        "label": "Regola dell'anello",
        "sub": "hash della chiave su un punto, poi in senso orario fino al nodo"
      },
      "router": {
        "label": "Router",
        "sub": "hash(key) mod 4",
        "tag": "router"
      },
      "A": {
        "label": "Nodo A",
        "sub": "25% delle chiavi"
      },
      "B": {
        "label": "Nodo B",
        "sub": "25% delle chiavi"
      },
      "C": {
        "label": "Nodo C",
        "sub": "25% delle chiavi"
      },
      "D": {
        "label": "Nodo D",
        "sub": "25% delle chiavi"
      },
      "E": {
        "label": "Nodo E",
        "sub": "nuovo"
      },
      "E2": {
        "label": "Nodo E",
        "sub": "nuovo"
      },
      "cmp": {
        "label": "Aggiungere un 5° nodo",
        "sub": "mod N: ~80% si sposta · anello: ~20%"
      }
    },
    "edges": {
      "k-r": "chiave 7"
    },
    "steps": [
      {
        "title": "Il modo ovvio: hash mod N",
        "text": [
          "Un cluster di cache ha 4 nodi. Per trovare il nodo di una chiave, fai l'hash della chiave e prendi il resto: <b>hash mod N</b>.",
          "Chiave 7 → 7 mod 4 = 3 → nodo D. Semplice, veloce e uniforme."
        ],
        "metrics": [
          {
            "label": "Nodi",
            "value": "4"
          }
        ],
        "flows": [
          "chiave 7",
          "chiave 7"
        ]
      },
      {
        "title": "Aggiungi un nodo e quasi tutto si sposta",
        "text": [
          "Il traffico cresce, quindi aggiungi il nodo E. Ora è mod 5, e chiave 7 → 7 mod 5 = 2 → un nodo diverso. Lo stesso succede alla maggior parte delle chiavi.",
          "Circa l'80% delle chiavi si <b>rimescola</b> di colpo: la cache è all'improvviso quasi vuota e il database incassa il colpo."
        ],
        "subs": {
          "router": "hash(key) mod 5"
        },
        "metrics": [
          {
            "label": "Chiavi spostate",
            "value": "~80%"
          },
          {
            "label": "Hit rate cache",
            "value": "crolla"
          }
        ],
        "flows": [
          "spostata",
          null,
          null,
          null,
          null
        ],
        "callout": "chiave 7: mod 4 → D, mod 5 → C"
      },
      {
        "title": "Metti chiavi e nodi su un anello",
        "text": [
          "Ricomincia con 4 nodi. Fai l'hash di ogni nodo su un punto di un cerchio, e l'hash di ogni chiave sullo stesso cerchio.",
          "Una chiave appartiene al primo nodo in senso orario dal suo punto. Quel cerchio è l'<b>hash ring</b>; ogni nodo possiede l'arco subito prima di lui."
        ],
        "subs": {
          "A": "possiede l'arco D→A",
          "B": "possiede l'arco A→B",
          "C": "possiede l'arco B→C",
          "D": "possiede l'arco C→D"
        },
        "metrics": [
          {
            "label": "Nodi",
            "value": "4"
          }
        ],
        "flows": [
          "chiave 7",
          "chiave 12"
        ]
      },
      {
        "title": "Aggiungi il nodo E: cambia di mano un solo arco",
        "text": [
          "Il nodo E finisce tra A e B. Le chiavi sull'arco da A a E ora si fermano a E invece di proseguire fino a B.",
          "Ogni altra chiave resta dov'era. Si sposta solo circa 1/N delle chiavi, tutte da un unico <b>vicino</b>."
        ],
        "takeaway": "Su un anello, aggiungere un nodo sposta solo le chiavi di un arco.",
        "subs": {
          "E2": "ha preso l'arco A→E",
          "B": "possiede l'arco E→B"
        },
        "metrics": [
          {
            "label": "Chiavi spostate",
            "value": "~20%"
          },
          {
            "label": "Nodi toccati",
            "value": "2 su 5"
          }
        ],
        "flows": [
          "chiave 12",
          "altre"
        ]
      },
      {
        "title": "Rendere uniforme l'anello con i nodi virtuali",
        "text": [
          "Con pochi nodi, gli archi possono essere irregolari. I sistemi reali piazzano ogni macchina in 100+ punti dell'anello, detti <b>nodi virtuali</b>, così ogni macchina riceve una quota giusta e ben distribuita.",
          "Lo usano cache come i client Memcached, e database come Cassandra e DynamoDB."
        ],
        "takeaway": "Il consistent hashing permette a un cluster di crescere o ridursi mentre la maggior parte delle chiavi resta ferma.",
        "subs": {
          "A": "~20% delle chiavi",
          "B": "~20% delle chiavi",
          "C": "~20% delle chiavi",
          "D": "~20% delle chiavi",
          "E2": "~20% delle chiavi"
        },
        "metrics": [
          {
            "label": "mod N",
            "value": "~80% spostate"
          },
          {
            "label": "Anello",
            "value": "~20% spostate"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un anello ha 10 nodi e ne aggiungi un 11°. Più o meno che quota di chiavi si sposta?",
        "options": [
          "Circa il 9%",
          "Circa il 50%",
          "Circa il 90%",
          "Nessuna"
        ],
        "why": "Si spostano solo le chiavi sull'arco del nuovo nodo, circa 1/11 di tutte le chiavi (≈ 9%)."
      },
      {
        "q": "Perché hash mod N è una scelta scarsa per un cluster di cache che cresce spesso?",
        "options": [
          "L'hash è troppo lento per le cache",
          "Cambiare N rimappa la maggior parte delle chiavi, quindi la cache manca quasi tutto in un colpo",
          "Non regge più di 4 nodi"
        ],
        "why": "Con mod N, dopo che N cambia una chiave resta sul suo nodo solo per coincidenza; i miss in massa poi inondano il database."
      }
    ]
  },
  "hot-keys": {
    "title": "Hot key",
    "summary": "Il post di una celebrità attira 50,000 letture al secondo su uno shard che ne regge 10,000; mettere la chiave in cache o dividerla in sotto-chiavi distribuisce il calore.",
    "nodes": {
      "fans": {
        "label": "Fan",
        "sub": "50k letture/s"
      },
      "app": {
        "label": "App server",
        "sub": "hash(key) → shard"
      },
      "cache": {
        "label": "Cache",
        "sub": "post:777 in memoria"
      },
      "more": {
        "label": "+ shard 4–10",
        "sub": "stessa storia"
      },
      "s1": {
        "label": "Shard 1",
        "sub": "2k letture/s"
      },
      "s2": {
        "label": "Shard 2",
        "sub": "contiene post:777"
      },
      "s3": {
        "label": "Shard 3",
        "sub": "2k letture/s"
      }
    },
    "edges": {
      "f-a": "GET"
    },
    "steps": [
      {
        "title": "Un post, uno shard, 50,000 lettori",
        "text": [
          "Una pop star pubblica una foto. L'app di ogni fan chiede <code>post:777</code>, 50,000 volte al secondo.",
          "L'hash manda quell'unica chiave a un solo shard, che arriva al massimo a 10,000 letture al secondo. Una singola chiave così popolare è una <b>hot key</b>."
        ],
        "metrics": [
          {
            "label": "Letture su shard 2",
            "value": "50k / s"
          },
          {
            "label": "Limite shard",
            "value": "10k / s"
          }
        ],
        "flows": [
          "post:777",
          "50k/s"
        ]
      },
      {
        "title": "Più shard non aiuterebbero",
        "text": [
          "Gli shard 1 e 3 sono quasi fermi a 2,000 letture al secondo. In media il carico va bene; è solo ammucchiato su una chiave.",
          "Questo <b>squilibrio</b> è il motivo per cui aggiungere shard non aiuta: la stessa chiave finisce comunque in un solo posto."
        ],
        "subs": {
          "s2": "post:777 · 50k letture/s"
        },
        "metrics": [
          {
            "label": "Shard 2",
            "value": "500%"
          },
          {
            "label": "Shard 1, 3",
            "value": "20%"
          }
        ],
        "flows": [
          "post:777",
          null,
          null
        ]
      },
      {
        "title": "Soluzione 1: metti in cache la hot key",
        "text": [
          "Tieni <code>post:777</code> in una cache in memoria accanto agli app server. Quasi ogni lettura riceve risposta lì e non arriva mai allo shard.",
          "Per una hot key con tante letture, il <b>caching</b> è la prima soluzione e la più economica."
        ],
        "takeaway": "Assorbi una lettura calda in una cache prima che arrivi al database.",
        "subs": {
          "s2": "post:777 · 500 letture/s"
        },
        "metrics": [
          {
            "label": "Cache hit",
            "value": "99%"
          },
          {
            "label": "Shard 2",
            "value": "500 / s"
          }
        ],
        "flows": [
          "99% hit",
          "miss"
        ]
      },
      {
        "title": "Soluzione 2: dividi la chiave in sotto-chiavi",
        "text": [
          "Oppure salva dieci copie: da <code>post:777#0</code> a <code>post:777#9</code>. L'hash le distribuisce su dieci shard, e ogni lettura sceglie una copia a caso.",
          "Con questo <b>key splitting</b>, ogni shard serve circa 5,000 letture al secondo. Ora però le scritture devono aggiornare tutte e dieci le copie."
        ],
        "subs": {
          "s1": "post:777#3 · 5k/s",
          "s2": "post:777#0 · 5k/s",
          "s3": "post:777#7 · 5k/s"
        },
        "metrics": [
          {
            "label": "Per shard",
            "value": "5k / s"
          },
          {
            "label": "Copie",
            "value": "10"
          }
        ],
        "flows": [
          "#3",
          "#0",
          "#7"
        ]
      },
      {
        "title": "Dividere risolve anche le scritture calde",
        "text": [
          "I like al post arrivano a 30,000 al secondo; una cache non può assorbire le scritture. Dividi il contatore in dieci sotto-contatori, aggiungi ogni like a uno a caso, e sommali quando leggi.",
          "Usa una cache per le letture calde e le <b>sotto-chiavi</b> per le scritture calde."
        ],
        "takeaway": "Una chiave famosa batte qualsiasi funzione di hash; mettila in cache o dividila.",
        "subs": {
          "fans": "30k like/s",
          "s1": "likes#3 · 3k/s",
          "s2": "likes#0 · 3k/s",
          "s3": "likes#7 · 3k/s"
        },
        "labels": {
          "f-a": "like"
        },
        "metrics": [
          {
            "label": "Scritture per shard",
            "value": "3k / s"
          }
        ],
        "flows": [
          "+1 like",
          "+1",
          "+1",
          "+1"
        ],
        "callout": "like = somma di 10 sotto-contatori"
      }
    ],
    "quiz": [
      {
        "q": "Una flash sale manda 80,000 letture/s a una sola chiave prodotto su un database con sharding. Cosa provi per primo?",
        "options": [
          "Aggiungi più shard",
          "Metti il prodotto in una cache in memoria davanti al database",
          "Passa dallo sharding per hash a quello per range",
          "Ingrandisci il disco dello shard"
        ],
        "why": "Più shard non aiutano una sola chiave; una cache assorbe a basso costo le letture ripetute dello stesso valore."
      },
      {
        "q": "Un contatore di visualizzazioni su un video virale riceve 40,000 incrementi al secondo. Perché una cache non lo risolve?",
        "options": [
          "Le cache non possono salvare numeri",
          "Il carico sono scritture; ogni incremento va comunque registrato, quindi dividi il contatore in sotto-chiavi",
          "Il video è troppo grande per la cache"
        ],
        "why": "Le cache aiutano le letture. Le scritture calde vanno distribuite, per esempio su sotto-contatori sommati in lettura."
      }
    ]
  }
});
