// Italiano: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "polling-vs-push": {
    "title": "Polling, long polling, WebSocket",
    "summary": "Un'app di chat deve mostrare il messaggio di Ben sul telefono di Ana; confronta chiedere ogni 2 s, restare in attesa sulla linea, e tenere aperto un socket.",
    "nodes": {
      "ana": {
        "label": "Telefono di Ana",
        "sub": "chat aperta"
      },
      "srv": {
        "label": "Server chat",
        "sub": "tiene i nuovi messaggi"
      },
      "ben": {
        "label": "Ben",
        "sub": "scrive \"arrivo\""
      },
      "pick": {
        "label": "Quale scegliere?",
        "sub": "update rari: poll · feed: SSE · chat: WebSocket"
      }
    },
    "edges": {
      "b-s": "invia",
      "ask": "novità?",
      "ans": "niente",
      "ws": "WebSocket"
    },
    "steps": [
      {
        "title": "Il server lo sa, il telefono no",
        "text": [
          "Ben manda ad Ana \"arrivo\". Il messaggio arriva al server chat. Il telefono di Ana non ne sa ancora niente.",
          "L'HTTP semplice permette solo al client di chiedere. Allora come viaggia una notizia dal server al client? È il problema del <b>push</b>."
        ],
        "metrics": [
          {
            "label": "Utenti online",
            "value": "1M"
          }
        ],
        "flows": [
          "msg"
        ]
      },
      {
        "title": "Polling: chiedi ogni 2 secondi",
        "text": [
          "Con il <b>polling</b>, il telefono chiede \"c'è qualcosa di nuovo?\" ogni 2 s. Quasi ogni risposta è \"niente\".",
          "Sono 30 richieste al minuto per utente, ognuna con tutti gli header HTTP, e un messaggio aspetta comunque fino a 2 s per essere visto."
        ],
        "takeaway": "Il polling è semplice e spreca risorse.",
        "metrics": [
          {
            "label": "Richieste / min",
            "value": "30"
          },
          {
            "label": "Vuote",
            "value": "29 su 30"
          },
          {
            "label": "Ritardo",
            "value": "≤ 2 s"
          }
        ],
        "flows": [
          "GET",
          "vuota"
        ]
      },
      {
        "title": "Long polling: chiedi, poi aspetta",
        "text": [
          "Con il <b>long polling</b>, il server tiene aperta la richiesta finché arriva un messaggio o passano 30 s. Il messaggio di Ben parte subito, poi il telefono chiede di nuovo.",
          "Molte meno risposte vuote, ma ogni messaggio costa comunque una nuova richiesta."
        ],
        "labels": {
          "ask": "tenuta ≤ 30 s",
          "ans": "msg"
        },
        "metrics": [
          {
            "label": "Richieste / min",
            "value": "≈ 2"
          },
          {
            "label": "Ritardo",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET (tenuta)",
          "msg",
          "msg"
        ]
      },
      {
        "title": "WebSocket: una linea, tenuta aperta",
        "text": [
          "Un <b>WebSocket</b> trasforma una connessione HTTP in un canale a due vie che resta aperto. Entrambi i lati possono mandare un piccolo frame in qualsiasi momento.",
          "Il messaggio di Ben viene spinto ad Ana appena arriva, senza nessuna richiesta."
        ],
        "takeaway": "Push significa che la connessione c'è già.",
        "metrics": [
          {
            "label": "Richieste / min",
            "value": "0"
          },
          {
            "label": "Connessioni",
            "value": "1"
          },
          {
            "label": "Ritardo",
            "value": "< 100 ms"
          }
        ],
        "flows": [
          "msg",
          "arrivo"
        ]
      },
      {
        "title": "Il costo passa alle connessioni aperte",
        "text": [
          "Niente è gratis: 1M utenti online significa 1M socket aperti. Ognuno occupa memoria su un server, e quei server devono sopravvivere ai deploy e alle ondate di riconnessioni.",
          "I team usano <b>connection gateway</b> dedicati, circa 50k socket per macchina."
        ],
        "subs": {
          "srv": "1M socket, 20 macchine"
        },
        "metrics": [
          {
            "label": "Socket aperti",
            "value": "1M"
          },
          {
            "label": "Macchine gateway",
            "value": "20"
          }
        ],
        "flows": [
          "ping"
        ]
      },
      {
        "title": "Scegli in base a quanto spesso arrivano novità",
        "text": [
          "Update ogni pochi minuti: il polling va bene. Solo da server a client, come un risultato live: <b>Server-Sent Events</b> (SSE) su HTTP semplice. A due vie e con tanto traffico, come chat o giochi: WebSocket.",
          "Il long polling resta il ripiego quando nient'altro passa."
        ],
        "takeaway": "Scegli il canale in base al traffico, non alla moda.",
        "flows": [
          "scrive…",
          "visto"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Una dashboard di borsa mostra prezzi che cambiano ogni secondo; gli utenti non rimandano mai niente. Quale canale va meglio?",
        "options": [
          "Polling ogni 30 s",
          "Server-Sent Events",
          "Un WebSocket per tab più polling di riserva",
          "Notifiche email"
        ],
        "why": "Gli update vanno in una sola direzione, dal server al client. SSE li manda in streaming su HTTP semplice, più semplice di un socket a due vie."
      },
      {
        "q": "100,000 utenti fanno polling ogni 2 s. Più o meno quante richieste al secondo arrivano ai server?",
        "options": [
          "2,000",
          "50,000",
          "200,000",
          "100,000"
        ],
        "why": "Ogni utente manda 0.5 richieste al secondo, quindi 100,000 × 0.5 = 50,000 al secondo, quasi tutte vuote."
      }
    ]
  },
  "fan-out": {
    "title": "Fan-out in scrittura o in lettura",
    "summary": "Costruisci il feed di ogni follower quando un post viene scritto, o quando il feed viene letto; un utente con 200 follower e una celebrità con 30M richiedono risposte diverse.",
    "nodes": {
      "mia": {
        "label": "Sara",
        "sub": "200 follower"
      },
      "star": {
        "label": "Pop star",
        "sub": "30M follower"
      },
      "post": {
        "label": "Servizio post",
        "sub": "salva, poi fa fan-out"
      },
      "feeds": {
        "label": "Feed cache",
        "sub": "una lista per utente"
      },
      "posts": {
        "label": "Tabella post",
        "sub": "ogni post, una volta"
      },
      "leo": {
        "label": "Leo",
        "sub": "segue 300 account"
      }
    },
    "edges": {
      "m-p": "post",
      "p-f": "push dell'id",
      "p-d": "salva",
      "f-l": "feed",
      "s-p": "post",
      "d-l": "merge in lettura"
    },
    "steps": [
      {
        "title": "Un feed deve aprirsi in fretta",
        "text": [
          "Leo segue 300 account. Quando apre l'app, il suo feed deve comparire in meno di 200 ms, con i post più recenti in cima.",
          "Sara, una delle persone che segue, ha appena pubblicato una foto. Ogni post viene salvato una volta nella tabella dei post."
        ],
        "metrics": [
          {
            "label": "Obiettivo feed",
            "value": "< 200 ms"
          },
          {
            "label": "Leo segue",
            "value": "300"
          }
        ],
        "flows": [
          "foto",
          "foto"
        ]
      },
      {
        "title": "Fan-out in scrittura",
        "text": [
          "Con il <b>fan-out on write</b>, il servizio post spinge subito l'id del nuovo post nella lista del feed di ognuno dei 200 follower di Sara.",
          "È lavoro extra al momento della scrittura, fatto una volta, in background."
        ],
        "subs": {
          "feeds": "id di Sara in 200 liste"
        },
        "metrics": [
          {
            "label": "Scritture per post",
            "value": "200"
          }
        ],
        "flows": [
          "foto",
          "id"
        ]
      },
      {
        "title": "Leggere è un solo lookup",
        "text": [
          "Quando Leo apre l'app, il suo feed è già costruito. Il server legge una lista dalla cache e la restituisce.",
          "Le letture sono molto più frequenti dei post, quindi spostare il lavoro al momento della scrittura conviene."
        ],
        "takeaway": "Precalcola ciò che viene letto spesso.",
        "metrics": [
          {
            "label": "Caricamento feed",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "top 50"
        ]
      },
      {
        "title": "Poi pubblica una celebrità",
        "text": [
          "Una pop star con 30M follower pubblica un post. Ora il fan-out in scrittura significa 30M aggiornamenti di liste per un solo post.",
          "Ci vogliono minuti, la cache viene inondata, e i fan che la seguono lo vedono in ritardo. È il <b>problema delle celebrità</b>."
        ],
        "subs": {
          "feeds": "30M liste da aggiornare"
        },
        "metrics": [
          {
            "label": "Scritture per post",
            "value": "30M"
          },
          {
            "label": "L'ultimo fan lo vede",
            "value": "≈ 4 min"
          }
        ],
        "flows": [
          "post",
          "id"
        ]
      },
      {
        "title": "Fan-out in lettura per pochi",
        "text": [
          "Per gli account sopra una soglia, diciamo 100k follower, salta il fan-out. Il post viene salvato una volta.",
          "Quando Leo apre il feed, il server prende i post recenti delle poche celebrità che segue e li unisce. Questo è il <b>fan-out on read</b>."
        ],
        "subs": {
          "feeds": "solo utenti normali"
        },
        "metrics": [
          {
            "label": "Scritture per post",
            "value": "1"
          },
          {
            "label": "Lettura extra",
            "value": "+15 ms"
          }
        ],
        "flows": [
          "post",
          "post",
          "3 star"
        ]
      },
      {
        "title": "Il feed ibrido",
        "text": [
          "Ora il feed di Leo è la sua lista precalcolata più un piccolo merge dei post delle celebrità al momento della lettura. Gli utenti normali hanno letture economiche; le celebrità hanno scritture economiche.",
          "Questo <b>ibrido</b> è ciò che usano davvero i grandi social network."
        ],
        "takeaway": "Push per la maggioranza, pull per i pochi famosi.",
        "metrics": [
          {
            "label": "Caricamento feed",
            "value": "≈ 20 ms"
          }
        ],
        "flows": [
          "lista",
          "star"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un'app di chat per team: ogni canale ha al massimo 50 membri e i messaggi vengono letti molte volte. Quale approccio va bene?",
        "options": [
          "Fan-out in lettura per ogni canale",
          "Fan-out in scrittura nella lista di ogni membro",
          "Ibrido con una soglia per le celebrità",
          "Nessun feed: i membri interrogano il database"
        ],
        "why": "Pubblici piccoli e limitati rendono economico il fan-out in scrittura, e ogni lettura diventa un solo lookup."
      },
      {
        "q": "Perché i post delle celebrità usano il fan-out in lettura?",
        "options": [
          "Le celebrità pubblicano più spesso degli altri",
          "Un post scatenerebbe milioni di scritture nei feed",
          "I loro follower sono per lo più inattivi",
          "I loro post sono più grandi"
        ],
        "why": "Il costo in scrittura cresce con il numero di follower. Sopra una soglia conviene unire i loro post quando un follower legge."
      }
    ]
  }
});
