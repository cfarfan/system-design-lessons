// Italiano: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "lb-algorithms": {
    "title": "Distribuire il carico",
    "summary": "Un load balancer distribuisce le richieste su tre server; il round-robin funziona finché un server resta incastrato con report lenti, e il least connections lo risolve.",
    "nodes": {
      "users": {
        "label": "Utenti",
        "sub": "900 richieste/s"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "un indirizzo"
      },
      "s1": {
        "label": "Server 1",
        "sub": "inattivo"
      },
      "s2": {
        "label": "Server 2",
        "sub": "inattivo"
      },
      "s3": {
        "label": "Server 3",
        "sub": "inattivo"
      }
    },
    "edges": {
      "u-l": "richieste"
    },
    "steps": [
      {
        "title": "Tre server dietro un indirizzo",
        "text": [
          "Un server non regge più, quindi ne fai girare tre copie identiche. Gli utenti chiamano ancora un solo indirizzo: il <b>load balancer</b>.",
          "Riceve ogni richiesta e sceglie un server per lei."
        ],
        "metrics": [
          {
            "label": "Traffico",
            "value": "900 / s"
          },
          {
            "label": "Server",
            "value": "3"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          null
        ]
      },
      {
        "title": "Round-robin: a turno",
        "text": [
          "La regola più semplice è il <b>round-robin</b>: richiesta 1 al server 1, richiesta 2 al server 2, richiesta 3 al server 3, poi si ricomincia.",
          "Quando ogni richiesta costa più o meno uguale, ogni server riceve un terzo giusto."
        ],
        "subs": {
          "lb": "round-robin",
          "s1": "300/s · CPU 40%",
          "s2": "300/s · CPU 40%",
          "s3": "300/s · CPU 40%"
        },
        "metrics": [
          {
            "label": "Per server",
            "value": "300 / s"
          }
        ],
        "flows": [
          "1",
          "2",
          "3"
        ]
      },
      {
        "title": "Non tutte le richieste costano uguale",
        "text": [
          "Alcune richieste generano un report di vendite e durano 5 secondi; la maggior parte dura 20 ms. Qualche report si accumula sul server 2.",
          "Il round-robin conta i turni, non il <b>lavoro</b>, quindi continua a dare al server 2 il suo terzo di nuove richieste mentre affoga."
        ],
        "subs": {
          "s1": "3 aperte · CPU 35%",
          "s2": "12 aperte · CPU 98%",
          "s3": "4 aperte · CPU 40%"
        },
        "metrics": [
          {
            "label": "p99 (1% più lento)",
            "value": "4 s"
          }
        ],
        "flows": [
          "report",
          "turno dopo",
          null,
          null
        ]
      },
      {
        "title": "Least connections: scegli il meno occupato",
        "text": [
          "Con il <b>least connections</b>, il load balancer tiene il conto di quante richieste ogni server sta ancora lavorando e manda la prossima a quello con il numero più basso.",
          "Il server 2 non riceve niente di nuovo finché non recupera."
        ],
        "takeaway": "Il round-robin conta i turni; il least connections conta il lavoro in corso.",
        "subs": {
          "lb": "least connections"
        },
        "metrics": [
          {
            "label": "p99 (1% più lento)",
            "value": "400 ms"
          }
        ],
        "flows": [
          "prossima",
          "prossima",
          null
        ],
        "callout": "aperte ora: s1 3 · s2 12 · s3 4"
      },
      {
        "title": "Il server 2 recupera e rientra",
        "text": [
          "I report finiscono, il conteggio del server 2 scende, e ricomincia a ricevere richieste. La regola si <b>adatta</b> da sola.",
          "Usa il round-robin quando le richieste costano uguale; usa il least connections quando variano molto."
        ],
        "takeaway": "Scegli l'algoritmo in base a quanto variano i costi delle richieste.",
        "subs": {
          "s1": "4 aperte · CPU 45%",
          "s2": "3 aperte · CPU 40%",
          "s3": "4 aperte · CPU 45%"
        },
        "metrics": [
          {
            "label": "p99 (1% più lento)",
            "value": "350 ms"
          },
          {
            "label": "Carico server",
            "value": "uniforme"
          }
        ],
        "flows": [
          "prossima",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un servizio di transcodifica video riceve job che durano da 2 secondi a 10 minuti. Quale regola di load balancing va meglio?",
        "options": [
          "Round-robin",
          "Least connections",
          "Casuale",
          "Sempre il primo server"
        ],
        "why": "Quando i costi dei job variano molto, mandare il lavoro al server con meno job in corso evita di accumulare job lunghi su una sola macchina."
      },
      {
        "q": "Perché il round-robin funziona bene per una semplice API di sola lettura dove ogni chiamata dura ~10 ms?",
        "options": [
          "Perché richieste dal costo uguale si distribuiscono in modo uniforme quando i server fanno a turno",
          "Perché il round-robin conosce la CPU di ogni server",
          "Perché manda ogni utente allo stesso server"
        ],
        "why": "Il round-robin ignora il carico; va bene quando ogni richiesta costa più o meno uguale, perché turni uguali significano lavoro uguale."
      }
    ]
  },
  "health-checks": {
    "title": "Gli health check tolgono i server morti",
    "summary": "Un load balancer interroga ogni server ogni 5 secondi; un server che manca 3 check di fila smette di ricevere traffico finché non torna sano.",
    "nodes": {
      "users": {
        "label": "Utenti",
        "sub": "traffico costante"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "check ogni 5 s"
      },
      "s1": {
        "label": "Server 1",
        "sub": "sano"
      },
      "s2": {
        "label": "Server 2",
        "sub": "sano"
      },
      "s3": {
        "label": "Server 3",
        "sub": "sano"
      },
      "rule": {
        "label": "Regola",
        "sub": "3 mancati → fuori · 2 ok → dentro"
      }
    },
    "edges": {
      "u-l": "richieste",
      "h-2": "/health"
    },
    "steps": [
      {
        "title": "E se un server muore?",
        "text": [
          "Un load balancer distribuisce le richieste su tre server. Ma i server vanno in crash, finiscono la memoria o si bloccano.",
          "Un load balancer che non controlla mai è <b>cieco</b>: continua a mandare un terzo di tutti gli utenti a una macchina morta."
        ],
        "metrics": [
          {
            "label": "Sani",
            "value": "3 / 3"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          null
        ]
      },
      {
        "title": "Ping ogni 5 secondi",
        "text": [
          "Ogni 5 secondi il load balancer chiama <code>/health</code> su ogni server. Un rapido \"200 OK\" significa vivo e pronto.",
          "Questo <b>health check</b> regolare è un heartbeat: il silenzio significa guai."
        ],
        "metrics": [
          {
            "label": "Check ogni",
            "value": "5 s"
          }
        ],
        "flows": [
          "ping",
          "200 OK",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Il server 2 smette di rispondere",
        "text": [
          "Il server 2 finisce la memoria. I suoi check vanno in timeout: un mancato, due, tre. Una risposta lenta non basta per agire; tre di fila superano la <b>soglia</b>.",
          "Nel frattempo, la sua quota di richieste degli utenti fallisce."
        ],
        "subs": {
          "s2": "nessuna risposta · 3 mancati"
        },
        "metrics": [
          {
            "label": "Tempo di rilevamento",
            "value": "15 s"
          },
          {
            "label": "Richieste fallite",
            "value": "1 su 3"
          }
        ],
        "flows": [
          "ping",
          "req"
        ],
        "callout": "timeout, timeout, ancora timeout"
      },
      {
        "title": "Fuori dalla rotazione",
        "text": [
          "Il load balancer segna il server 2 come non sano e lo toglie <b>dalla rotazione</b>. Tutte le nuove richieste vanno ai server 1 e 3.",
          "Continua a fare ping al server 2 in background, aspettando che torni."
        ],
        "takeaway": "Gli utenti smettono di vedere errori appena il server morto esce dalla rotazione.",
        "subs": {
          "s2": "fuori rotazione"
        },
        "metrics": [
          {
            "label": "Sani",
            "value": "2 / 3"
          },
          {
            "label": "Richieste fallite",
            "value": "0"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          "ping"
        ]
      },
      {
        "title": "Di nuovo dentro quando è sano",
        "text": [
          "Il server 2 riparte e passa due check di fila. Il load balancer lo rimette dentro e il traffico <b>torna</b> su tre server, senza che nessuno svegli un ingegnere alle 3 di notte."
        ],
        "takeaway": "Controlla spesso, agisci dopo qualche mancato, e lascia che i server sani rientrino da soli.",
        "subs": {
          "s2": "di nuovo sano"
        },
        "metrics": [
          {
            "label": "Sani",
            "value": "3 / 3"
          }
        ],
        "flows": [
          "200 OK",
          "req",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "I check girano ogni 10 s e un server viene tolto dopo 3 mancati. Più o meno per quanto gli utenti possono colpire un server morto?",
        "options": [
          "Circa 1 secondo",
          "Circa 30 secondi",
          "Circa 10 minuti",
          "Mai: la rimozione è istantanea"
        ],
        "why": "Tempo di rilevamento ≈ intervallo dei check × mancati richiesti: 10 s × 3 = 30 s."
      },
      {
        "q": "Perché non togliere un server dopo un solo check mancato?",
        "options": [
          "Userebbe troppa banda",
          "Una risposta lenta può essere un singhiozzo; togliere al primo mancato fa entrare e uscire i server di continuo",
          "I load balancer sanno contare solo fino a tre"
        ],
        "why": "Una soglia di qualche mancato filtra i brevi intoppi, così i server sani non vengono buttati fuori per una risposta lenta."
      }
    ]
  },
  "api-gateway": {
    "title": "Una sola porta d'ingresso: l'API gateway",
    "summary": "Un'app mobile chiama tre servizi; un API gateway controlla i login, limita gli abusi e instrada ogni chiamata in un solo punto, così i servizi restano semplici.",
    "nodes": {
      "app": {
        "label": "App mobile",
        "sub": "uno di 2M telefoni"
      },
      "gw": {
        "label": "API gateway",
        "sub": "api.shop.com",
        "tag": "gateway"
      },
      "users": {
        "label": "Servizio utenti",
        "sub": "auth · limiti · logica"
      },
      "orders": {
        "label": "Servizio ordini",
        "sub": "auth · limiti · logica"
      },
      "pay": {
        "label": "Servizio pagamenti",
        "sub": "auth · limiti · logica"
      }
    },
    "edges": {
      "a-g": "HTTPS",
      "g-u": "/users",
      "g-o": "/orders",
      "g-p": "/payments"
    },
    "steps": [
      {
        "title": "Tre servizi, tre porte d'ingresso",
        "text": [
          "Un'app di shopping parla con tre servizi backend. Ognuno è aperto su internet, quindi ognuno deve controllare i login, bloccare gli abusi e loggare le chiamate.",
          "È lo stesso codice <b>trasversale</b> scritto tre volte, in tre modi leggermente diversi."
        ],
        "metrics": [
          {
            "label": "Copie del codice auth",
            "value": "3"
          },
          {
            "label": "Indirizzi pubblici",
            "value": "3"
          }
        ],
        "flows": [
          "chiamata",
          "chiamata",
          "chiamata"
        ]
      },
      {
        "title": "Metti una porta davanti",
        "text": [
          "Un <b>API gateway</b> diventa l'unico indirizzo pubblico. Ogni chiamata dall'app passa prima da lui.",
          "I servizi si spostano dietro, nella rete privata, e tengono solo la loro logica di business."
        ],
        "subs": {
          "users": "solo logica",
          "orders": "solo logica",
          "pay": "solo logica"
        },
        "metrics": [
          {
            "label": "Copie del codice auth",
            "value": "1"
          },
          {
            "label": "Indirizzi pubblici",
            "value": "1"
          }
        ],
        "flows": [
          "GET /orders",
          "GET /orders"
        ]
      },
      {
        "title": "Controlla il login una volta",
        "text": [
          "Arriva una chiamata con un token scaduto. Il gateway lo controlla e risponde subito \"401\": questa è l'<b>autenticazione</b> all'edge.",
          "Il servizio ordini non vede mai la chiamata sbagliata e non ha bisogno di un suo codice di login."
        ],
        "flows": [
          "token vecchio",
          "401"
        ],
        "callout": "401: token scaduto"
      },
      {
        "title": "Limita quanto spesso chiama un client",
        "text": [
          "Una versione buggata dell'app riprova in loop, 500 chiamate al minuto. Il gateway ne permette 100 al minuto per utente e respinge il resto. Questo è un <b>rate limit</b>.",
          "I servizi restano tranquilli qualunque cosa faccia un client."
        ],
        "metrics": [
          {
            "label": "Limite",
            "value": "100 / min"
          },
          {
            "label": "Chiamate bloccate",
            "value": "400 / min"
          }
        ],
        "flows": [
          "chiamata #101",
          "429",
          "chiamata #7"
        ],
        "callout": "429: oltre 100 chiamate/min"
      },
      {
        "title": "Instrada ogni path al suo servizio",
        "text": [
          "Le chiamate valide vengono inoltrate in base al path: <code>/users</code>, <code>/orders</code>, <code>/payments</code>. Questa tabella di <b>routing</b> vive in un solo punto, così puoi dividere o spostare un servizio senza cambiare l'app."
        ],
        "takeaway": "Una sola porta fa auth, limiti e routing una volta; i servizi tengono solo la loro logica.",
        "flows": [
          "chiamate",
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Il tuo team aggiunge un quarto servizio, \"reviews\". Con un API gateway, cosa deve cambiare nell'app mobile?",
        "options": [
          "Le servono l'indirizzo del nuovo servizio e un suo flusso di login",
          "Niente di nuovo: chiama /reviews sullo stesso indirizzo del gateway",
          "Va riscritta per parlare con quattro server"
        ],
        "why": "I client conoscono solo il gateway; aggiungere lì una route espone il nuovo servizio senza nuovi indirizzi né codice auth nell'app."
      },
      {
        "q": "Quale compito NON appartiene a un API gateway?",
        "options": [
          "Controllare gli access token",
          "Rate limiting per utente",
          "Instradare /orders al servizio ordini",
          "Calcolare le tasse di un ordine"
        ],
        "why": "I gateway gestiscono le questioni trasversali; le regole di business come le tasse restano nel servizio che ne è responsabile."
      }
    ]
  }
});
