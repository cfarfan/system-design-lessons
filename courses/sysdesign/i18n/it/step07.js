// Italiano: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "token-bucket": {
    "title": "Rate limiting con token bucket",
    "summary": "Un secchio di 10 token ricaricato a 5 al secondo lascia a un client un piccolo burst, poi lo tiene a 5 richieste al secondo.",
    "nodes": {
      "cl": {
        "label": "App client",
        "sub": "una API key"
      },
      "lim": {
        "label": "Rate limiter",
        "sub": "sul gateway"
      },
      "api": {
        "label": "API ordini",
        "sub": "il lavoro vero"
      },
      "refill": {
        "label": "Ricarica",
        "sub": "+5 token/s"
      },
      "t0": {
        "label": ""
      },
      "t1": {
        "label": ""
      },
      "t2": {
        "label": ""
      },
      "t3": {
        "label": ""
      },
      "t4": {
        "label": ""
      },
      "t5": {
        "label": ""
      },
      "t6": {
        "label": ""
      },
      "t7": {
        "label": ""
      },
      "t8": {
        "label": ""
      },
      "t9": {
        "label": ""
      },
      "rule": {
        "label": "Burst ≤ 10 · media ≤ 5/s",
        "sub": "capienza · velocità di ricarica"
      }
    },
    "edges": {
      "c-l": "richiesta",
      "l-a": "ammessa",
      "take": "prendi 1",
      "fill": "aggiungi"
    },
    "groups": {
      "g-bucket": "Bucket · max 10"
    },
    "steps": [
      {
        "title": "Un bucket per client",
        "text": [
          "Un'API pubblica dà a ogni client un <b>token bucket</b>: fino a 10 token, ricaricati a 5 al secondo. Parte pieno.",
          "Il limiter controlla il bucket prima che una richiesta arrivi all'API vera."
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "10 / 10"
          },
          {
            "label": "Ricarica",
            "value": "5/s"
          }
        ]
      },
      {
        "title": "Ogni richiesta spende un token",
        "text": [
          "Arriva una richiesta. Il limiter prende un token dal bucket e la fa passare. Restano nove token.",
          "Nessun contatore condiviso al secondo, nessun allineamento di orologi: solo \"c'è un token?\""
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "9 / 10"
          }
        ],
        "flows": [
          "req",
          "token",
          "ok"
        ]
      },
      {
        "title": "Un burst di 20 svuota il bucket",
        "text": [
          "Ora uno script buggato spara 20 richieste nello stesso istante. Le prime 10 trovano ognuna un token e passano. Questa è la tolleranza al <b>burst</b>: i picchi brevi vanno bene."
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "0 / 10"
          },
          {
            "label": "Passate",
            "value": "10"
          }
        ],
        "flows": [
          "20 req",
          null,
          "10 ok"
        ]
      },
      {
        "title": "Bucket vuoto: 429",
        "text": [
          "Le altre 10 richieste trovano il bucket vuoto. Il limiter risponde subito <code>429 Too Many Requests</code>, e l'API ordini non le vede mai. Al client viene detto quando riprovare."
        ],
        "takeaway": "Niente token, niente richiesta: rifiutata prima che costi qualcosa.",
        "metrics": [
          {
            "label": "Token",
            "value": "0 / 10"
          },
          {
            "label": "Rifiutate",
            "value": "10"
          }
        ],
        "flows": [
          "req",
          "429"
        ],
        "callout": "429 · Retry-After: 1"
      },
      {
        "title": "Un secondo dopo: tornano 5 token",
        "text": [
          "Il bucket si <b>ricarica</b> a un ritmo costante di 5 token al secondo, mai oltre 10. Dopo un secondo possono passare 5 retry; dopo due secondi il bucket è di nuovo pieno."
        ],
        "metrics": [
          {
            "label": "Token",
            "value": "5 / 10"
          },
          {
            "label": "Pieno di nuovo in",
            "value": "1 s"
          }
        ],
        "flows": [
          "+5"
        ]
      },
      {
        "title": "Due numeri, due promesse",
        "text": [
          "La capienza del bucket fissa quanto può essere grande un burst; la velocità di ricarica fissa la media nel lungo periodo. Un client che resta a 5 richieste al secondo non vede mai un 429. Un client che inonda ne fa passare 10, poi 5 al secondo."
        ],
        "takeaway": "Token bucket: capienza = burst ammesso, ricarica = media ammessa.",
        "metrics": [
          {
            "label": "Burst",
            "value": "10"
          },
          {
            "label": "Sostenuto",
            "value": "5/s"
          }
        ],
        "flows": [
          "5/s",
          null,
          "+5/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un bucket contiene 100 token e si ricarica di 10 al secondo. Un client è rimasto fermo per un minuto, poi manda 150 richieste insieme. Quante passano subito?",
        "options": [
          "10",
          "100",
          "150",
          "600"
        ],
        "why": "Il bucket non contiene mai più della sua capienza, per quanto il client abbia aspettato. Ne passano 100; le altre ricevono 429 finché i token non si ricaricano."
      },
      {
        "q": "Vuoi permettere in media 1,000 richieste al minuto ma impedire a un client di mandarle tutte e 1,000 nel primo secondo. Cosa regoli?",
        "options": [
          "Alzi la velocità di ricarica",
          "Riduci la capienza del bucket, tieni la velocità di ricarica",
          "Togli il bucket e conti al minuto",
          "Aggiungi altri server API"
        ],
        "why": "La capienza limita il burst; la ricarica fissa la media. Un bucket più piccolo con la stessa ricarica mantiene la media e limita i picchi."
      }
    ]
  },
  "circuit-breaker": {
    "title": "Circuit breaker",
    "summary": "Un provider di pagamenti lento occupa ogni thread del checkout con timeout di 5 s, finché un breaker smette di chiamarlo e fallisce subito.",
    "nodes": {
      "ck": {
        "label": "Servizio checkout",
        "sub": "gestisce gli ordini"
      },
      "th": {
        "label": "Thread pool",
        "sub": "15 / 200 occupati"
      },
      "br": {
        "label": "Circuit breaker",
        "sub": "CLOSED · chiamate passano"
      },
      "pv": {
        "label": "Provider pagamenti",
        "sub": "risponde in 300 ms"
      },
      "fb": {
        "label": "Fallback",
        "sub": "\"Pagamento in sospeso, ti scriviamo\""
      }
    },
    "edges": {
      "ck-pv": "addebito",
      "ck-br": "addebito",
      "br-pv": "chiamata"
    },
    "steps": [
      {
        "title": "Una dipendenza in salute",
        "text": [
          "Il checkout di un negozio online chiama un provider di pagamenti esterno per ogni ordine. In un giorno normale risponde in 300 ms, e solo 15 dei 200 thread di richiesta sono occupati alla volta."
        ],
        "metrics": [
          {
            "label": "Provider",
            "value": "300 ms"
          },
          {
            "label": "Thread occupati",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "addebito",
          "ok"
        ]
      },
      {
        "title": "Il provider rallenta, e ti trascina con sé",
        "text": [
          "Il provider ha una brutta giornata: ora le chiamate restano appese fino al tuo timeout di 5 s. Ogni chiamata in attesa tiene un thread, quindi in pochi secondi tutti e 200 sono bloccati. Anche le pagine che non toccano i pagamenti smettono di caricarsi.",
          "Una dipendenza lenta ha buttato giù tutto il negozio: un <b>guasto a cascata</b>."
        ],
        "subs": {
          "pv": "appeso fino al timeout di 5 s",
          "th": "200 / 200 occupati"
        },
        "metrics": [
          {
            "label": "Provider",
            "value": "timeout 5 s"
          },
          {
            "label": "Thread occupati",
            "value": "200 / 200"
          }
        ],
        "flows": [
          "addebito",
          "timeout 5 s"
        ]
      },
      {
        "title": "Metti un breaker sul percorso",
        "text": [
          "Avvolgi la chiamata in un <b>circuit breaker</b>. Conta i risultati recenti. Dopo 5 fallimenti di fila scatta: lo stato passa da CLOSED a OPEN, come il salvavita di casa."
        ],
        "takeaway": "Il breaker osserva i fallimenti e scatta prima che i thread finiscano.",
        "subs": {
          "br": "5 fallimenti → OPEN"
        },
        "metrics": [
          {
            "label": "Fallimenti di fila",
            "value": "5 / 5"
          }
        ],
        "flows": [
          "errore"
        ]
      },
      {
        "title": "Open: fallisci subito, non chiamare nemmeno",
        "text": [
          "Mentre è OPEN, il breaker rifiuta le chiamate di pagamento in 1 ms senza toccare il provider. Il checkout mostra un <b>fallback</b>: l'ordine viene salvato come \"pagamento in sospeso\" e riprovato dopo. I thread sono di nuovo liberi, e il resto del negozio funziona."
        ],
        "subs": {
          "br": "OPEN · rifiuta in 1 ms",
          "th": "12 / 200 occupati"
        },
        "metrics": [
          {
            "label": "Tempo di risposta",
            "value": "1 ms"
          },
          {
            "label": "Thread occupati",
            "value": "12 / 200"
          }
        ],
        "flows": [
          "addebito",
          "fail fast"
        ]
      },
      {
        "title": "Half-open: manda una richiesta di prova",
        "text": [
          "Dopo 30 s il breaker passa in <b>HALF-OPEN</b> e lascia passare una sola chiamata di prova. Tutti gli altri ricevono ancora il fallimento rapido. Se la prova fallisce, il breaker si riapre per altri 30 s."
        ],
        "subs": {
          "br": "HALF-OPEN · 1 prova",
          "pv": "risponde in 300 ms"
        },
        "metrics": [
          {
            "label": "Aperto per",
            "value": "30 s"
          }
        ],
        "flows": [
          "prova",
          "300 ms ok"
        ],
        "callout": "Aspetta 30 s, poi prova una sola chiamata"
      },
      {
        "title": "Di nuovo in salute: chiudi il circuito",
        "text": [
          "La prova è riuscita, quindi il breaker si chiude e il traffico scorre normalmente. Il negozio è sopravvissuto al disservizio con errori rapidi invece di un sito congelato, e si è ripreso senza che nessuno toccasse un interruttore."
        ],
        "takeaway": "Closed → open sui fallimenti → half-open dopo una pausa → closed quando una prova funziona.",
        "subs": {
          "br": "CLOSED · chiamate passano",
          "th": "15 / 200 occupati"
        },
        "metrics": [
          {
            "label": "Provider",
            "value": "300 ms"
          },
          {
            "label": "Thread occupati",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "addebito",
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Il tuo servizio di raccomandazioni inizia ad andare in timeout. Le pagine prodotto lo aspettano e tutto il sito rallenta. Cosa fa un circuit breaker su quella chiamata?",
        "options": [
          "Rende più veloce il servizio di raccomandazioni",
          "Ripete ogni chiamata 3 volte così prima o poi riesce",
          "Smette di chiamarlo per un po' e mostra le pagine senza raccomandazioni",
          "Riavvia il servizio di raccomandazioni"
        ],
        "why": "Un breaker non può riparare la dipendenza; limita il danno fallendo subito e permettendoti di servire un fallback."
      },
      {
        "q": "Perché il breaker lascia passare UNA sola richiesta nello stato half-open?",
        "options": [
          "Per verificare il recupero senza inondare un servizio che potrebbe stare ancora male",
          "Perché il provider accetta una sola richiesta",
          "Per risparmiare sulle chiamate API",
          "Perché half-open significa metà del traffico"
        ],
        "why": "Un servizio in difficoltà può essere abbattuto di nuovo da un'ondata piena di traffico. Una sonda ti dice se è sicuro riaprire i cancelli."
      }
    ]
  },
  "idempotency-keys": {
    "title": "Le chiavi di idempotenza rendono sicuri i retry",
    "summary": "Un addebito di $49 riesce ma la risposta si perde; l'app riprova, e una chiave assicura che la carta venga addebitata una volta.",
    "nodes": {
      "app": {
        "label": "App di shopping",
        "sub": "su un treno"
      },
      "api": {
        "label": "API pagamenti",
        "sub": "il tuo server"
      },
      "card": {
        "label": "Circuito carte",
        "sub": "muove i soldi"
      },
      "ks": {
        "label": "Store delle chiavi",
        "sub": "chiave → risultato salvato"
      },
      "rule": {
        "label": "Stessa chiave → stessa risposta",
        "sub": "chiavi tenute per 24 h"
      }
    },
    "edges": {
      "a-p": "paga $49",
      "p-c": "addebito",
      "p-k": "chiave?"
    },
    "steps": [
      {
        "title": "L'addebito riesce, la risposta si perde",
        "text": [
          "Tocchi \"Paga $49\" su un treno. Il server addebita la carta con successo, ma il treno entra in galleria e la risposta non arriva mai al telefono. L'app vede solo un <b>timeout</b>.",
          "Ha pagato o no? L'app non può saperlo."
        ],
        "metrics": [
          {
            "label": "Addebitato",
            "value": "$49"
          }
        ],
        "flows": [
          "$49",
          "addebito",
          "ok",
          "persa"
        ],
        "callout": "Richiesta scaduta. Riprovare?"
      },
      {
        "title": "Un retry alla cieca addebita due volte",
        "text": [
          "L'app fa la cosa sensata e riprova. Il server vede quello che sembra un pagamento nuovo e addebita di nuovo la carta. Il cliente paga $98 per un ordine e chiama il supporto."
        ],
        "takeaway": "Le reti falliscono dopo che il lavoro è fatto, quindi i retry sono inevitabili.",
        "metrics": [
          {
            "label": "Addebitato",
            "value": "$98"
          }
        ],
        "flows": [
          "retry $49",
          "addebito"
        ]
      },
      {
        "title": "Manda una chiave con la richiesta",
        "text": [
          "Soluzione: quando tocchi Paga, l'app crea una <b>chiave di idempotenza</b> casuale per questo acquisto e la manda con ogni tentativo. Il server cerca prima la chiave. Chiave nuova: addebita la carta e salva il risultato sotto quella chiave."
        ],
        "subs": {
          "ks": "7f3a → addebitati $49"
        },
        "metrics": [
          {
            "label": "Addebitato",
            "value": "$49"
          }
        ],
        "flows": [
          "chiave 7f3a",
          "nuova?",
          "addebito",
          "salva"
        ],
        "callout": "Idempotency-Key: 7f3a…"
      },
      {
        "title": "Il retry trova la chiave",
        "text": [
          "La risposta si perde di nuovo, quindi l'app riprova con la stessa chiave. Il server trova 7f3a nello store e restituisce la risposta salvata. Non chiama mai il circuito carte, quindi il cliente paga comunque $49 una volta sola."
        ],
        "takeaway": "Stessa chiave, stesso risultato: un retry diventa un replay innocuo.",
        "metrics": [
          {
            "label": "Addebitato",
            "value": "$49"
          },
          {
            "label": "Chiamate carta",
            "value": "1"
          }
        ],
        "flows": [
          "retry 7f3a",
          "lookup",
          "trovata",
          "pagato $49"
        ]
      },
      {
        "title": "Riprova senza paura",
        "text": [
          "Ora l'app può riprovare quante volte vuole. Le chiavi vivono 24 ore, abbastanza per qualsiasi retry. Un'operazione che dà lo stesso risultato per quante volte venga eseguita è <b>idempotente</b>."
        ],
        "metrics": [
          {
            "label": "Retry",
            "value": "3"
          },
          {
            "label": "Addebitato",
            "value": "$49"
          }
        ],
        "flows": [
          "retry",
          "pagato $49"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Dove va creata la chiave di idempotenza?",
        "options": [
          "Sul server, per ogni richiesta che riceve",
          "Sul client, una volta per azione dell'utente, riusata a ogni retry",
          "Sul client, nuova per ogni retry",
          "Dal circuito carte"
        ],
        "why": "La chiave deve identificare l'intenzione (\"questo acquisto\"), quindi il client la crea una volta e manda la stessa a ogni retry."
      },
      {
        "q": "Quale richiesta è già idempotente senza nessuna chiave?",
        "options": [
          "POST /charge amount=49",
          "PUT /users/42/email = \"a@b.com\"",
          "POST /orders",
          "POST /counter/increment"
        ],
        "why": "Impostare due volte un valore alla stessa cosa lascia lo stesso stato. Creare, addebitare o incrementare cambia lo stato a ogni chiamata."
      }
    ]
  }
});
