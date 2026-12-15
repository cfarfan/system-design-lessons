// Italiano: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "write-ahead-log": {
    "title": "Write-ahead log",
    "summary": "Un bonifico di $100 viene spezzato a metà da un blackout, e un log scritto per primo lo rimette insieme.",
    "nodes": {
      "app": {
        "label": "App della banca",
        "sub": "$100 Ana → Ben"
      },
      "db": {
        "label": "Database",
        "sub": "applica le scritture"
      },
      "wal": {
        "label": "Write-ahead log",
        "sub": "file append-only"
      },
      "pages": {
        "label": "Pagine dati",
        "sub": "Ana $500 · Ben $200"
      },
      "power": {
        "label": "Blackout",
        "sub": "tra due scritture"
      }
    },
    "edges": {
      "a-d": "bonifico",
      "d-p": "scrittura",
      "d-w": "append + fsync",
      "w-p": "replay"
    },
    "steps": [
      {
        "title": "Un bonifico, due scritture",
        "text": [
          "Ana manda $100 a Ben. Per il database sono due modifiche separate su disco: togliere $100 dalla riga di Ana, aggiungere $100 alla riga di Ben.",
          "Devono avvenire entrambe, o nessuna. I dischi scrivono solo una pagina alla volta."
        ],
        "metrics": [
          {
            "label": "Soldi totali",
            "value": "$700"
          }
        ],
        "flows": [
          "$100",
          "Ana −100",
          "Ben +100"
        ]
      },
      {
        "title": "La corrente salta a metà",
        "text": [
          "La prima scrittura va a segno: ora Ana ha $400. Poi salta la corrente prima che la riga di Ben venga toccata.",
          "Dopo il riavvio le pagine dicono Ana $400, Ben $200. <b>$100 sono spariti</b>, e niente su disco dice cosa stava succedendo."
        ],
        "takeaway": "Un crash può arrivare tra due scritture qualsiasi.",
        "subs": {
          "pages": "Ana $400 · Ben $200"
        },
        "metrics": [
          {
            "label": "Soldi totali",
            "value": "$600"
          }
        ],
        "flows": [
          "Ana −100"
        ]
      },
      {
        "title": "Scrivi prima l'intenzione",
        "text": [
          "Ora il database prima aggiunge un record a un <b>write-ahead log</b>: \"tx 77: Ana −100, Ben +100\". Forza quel record su disco con fsync.",
          "Aggiungere in fondo a un file è veloce ed è una sola piccola scrittura."
        ],
        "subs": {
          "pages": "Ana $500 · Ben $200",
          "wal": "tx 77: Ana −100, Ben +100"
        },
        "metrics": [
          {
            "label": "Append al log",
            "value": "≈ 0.1 ms"
          }
        ],
        "flows": [
          "tx 77"
        ]
      },
      {
        "title": "Commit, poi tocca le pagine",
        "text": [
          "Appena il record del log è al sicuro, il bonifico è <b>confermato</b> (commit): l'app riceve \"OK\". Le pagine dati vengono aggiornate dopo, anche con calma.",
          "Se fallisce la scrittura del log stessa, non è stato promesso niente e non è cambiato niente."
        ],
        "subs": {
          "pages": "Ana $400 · Ben $200"
        },
        "metrics": [
          {
            "label": "Confermato",
            "value": "tx 77"
          }
        ],
        "flows": [
          "OK",
          "Ana −100"
        ]
      },
      {
        "title": "Di nuovo crash, poi replay",
        "text": [
          "La corrente salta nello stesso momento sfortunato. Al riavvio, il database legge il log e <b>riesegue</b> ogni record confermato le cui pagine non sono aggiornate.",
          "Ben riceve i suoi $100. I conti tornano di nuovo."
        ],
        "takeaway": "Prima il log, poi l'applicazione, replay dopo un crash.",
        "subs": {
          "pages": "Ana $400 · Ben $300"
        },
        "metrics": [
          {
            "label": "Soldi totali",
            "value": "$700"
          },
          {
            "label": "Persi",
            "value": "$0"
          }
        ],
        "flows": [
          "Ben +100"
        ]
      },
      {
        "title": "Tutti usano questo trucco",
        "text": [
          "Postgres, MySQL, Kafka e i file system tengono tutti un write-ahead log. Un <b>checkpoint</b> periodico scarica le pagine su disco così i vecchi record del log si possono cancellare.",
          "Lo stesso log si può anche spedire alle repliche: lo rieseguono per restare in sync."
        ],
        "takeaway": "La durabilità viene dal log, non dai file di dati.",
        "subs": {
          "wal": "accorciato ai checkpoint"
        },
        "flows": [
          "tx 78",
          "flush"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un database conferma \"salvato\" al client. Cosa deve essere già su disco perché quella promessa sopravviva a un crash?",
        "options": [
          "Le pagine dati aggiornate",
          "Il record del log per la modifica",
          "Un backup completo della tabella",
          "Niente, la modifica vive in memoria fino al checkpoint"
        ],
        "why": "Il record del log è la promessa. Le pagine si possono ricostruire da lì con un replay dopo il riavvio."
      },
      {
        "q": "Perché aggiungere al log è più veloce che aggiornare direttamente le pagine dati?",
        "options": [
          "Il log sta solo in RAM",
          "Il log è compresso",
          "È una sola scrittura sequenziale in fondo a un file invece di tante scritture sparse",
          "Il log salta l'fsync"
        ],
        "why": "Gli append sequenziali costano poco su qualsiasi disco; gli aggiornamenti sparsi delle pagine no. Per questo loggare prima costa poco."
      }
    ]
  },
  "outbox-pattern": {
    "title": "Il pattern outbox",
    "summary": "Un ordine viene salvato ma il servizio email non ne sa niente; una tabella outbox nella stessa transazione chiude il buco.",
    "nodes": {
      "svc": {
        "label": "Servizio ordini",
        "sub": "checkout"
      },
      "orders": {
        "label": "tabella orders",
        "sub": "#1042 · $58"
      },
      "outbox": {
        "label": "tabella outbox",
        "sub": "eventi da mandare"
      },
      "broker": {
        "label": "Message broker",
        "sub": "topic Kafka"
      },
      "relay": {
        "label": "Relay",
        "sub": "controlla ogni 1 s"
      },
      "email": {
        "label": "Servizio email",
        "sub": "manda le ricevute"
      }
    },
    "edges": {
      "s-o": "INSERT ordine",
      "s-b": "pubblica",
      "b-e": "ordine creato",
      "s-x": "INSERT evento",
      "x-r": "righe non inviate",
      "r-b": "pubblica"
    },
    "groups": {
      "tx": "una transazione DB"
    },
    "steps": [
      {
        "title": "Salva l'ordine, poi avvisa tutti",
        "text": [
          "Un negozio salva l'ordine #1042 nel suo database, poi pubblica \"ordine creato\" su un message broker. Il servizio email ascolta e manda la ricevuta.",
          "Sono due scritture su due sistemi diversi. Si chiama <b>dual write</b>."
        ],
        "metrics": [
          {
            "label": "Ordini / giorno",
            "value": "40,000"
          }
        ],
        "flows": [
          "#1042",
          "evento",
          "evento"
        ]
      },
      {
        "title": "Il crash nel mezzo",
        "text": [
          "Il database fa commit di #1042. Un attimo dopo il servizio si riavvia durante un deploy, prima che parta la chiamata di pubblicazione.",
          "L'ordine esiste, ma il servizio email non ne sa niente. Inverti l'ordine delle scritture e ottieni il bug opposto: una ricevuta per un ordine mai salvato."
        ],
        "takeaway": "Nessuna transazione abbraccia un database e un broker.",
        "metrics": [
          {
            "label": "Eventi persi / giorno",
            "value": "≈ 12"
          }
        ],
        "flows": [
          "#1042"
        ],
        "callout": "Nessuna ricevuta per #1042"
      },
      {
        "title": "Scrivi l'evento accanto all'ordine",
        "text": [
          "Invece di pubblicare, il servizio inserisce l'evento in una <b>tabella outbox</b> nello stesso database, dentro la stessa transazione dell'ordine.",
          "Le due righe fanno commit insieme o nessuna delle due. Non resta nessun buco in cui fare crash."
        ],
        "takeaway": "Un database, una transazione, due righe.",
        "subs": {
          "outbox": "1042 · non inviato"
        },
        "metrics": [
          {
            "label": "Transazioni",
            "value": "1"
          }
        ],
        "flows": [
          "#1042",
          "evento"
        ]
      },
      {
        "title": "Un relay si occupa di pubblicare",
        "text": [
          "Un piccolo processo <b>relay</b> legge le righe non inviate dall'outbox, pubblica ognuna sul broker, poi la segna come inviata.",
          "Se il broker è giù, le righe semplicemente aspettano. L'email arriva qualche secondo dopo invece di mai."
        ],
        "subs": {
          "outbox": "1042 · inviato"
        },
        "metrics": [
          {
            "label": "Ritardo",
            "value": "≈ 1 s"
          },
          {
            "label": "Eventi persi",
            "value": "0"
          }
        ],
        "flows": [
          "1042",
          "evento",
          "evento"
        ]
      },
      {
        "title": "A volte due volte",
        "text": [
          "Se il relay va in crash dopo aver pubblicato ma prima di segnare la riga come inviata, dopo il riavvio pubblica di nuovo l'evento. La consegna è <b>at-least-once</b>.",
          "Quindi il servizio email tiene gli id degli eventi già gestiti e salta le ripetizioni."
        ],
        "takeaway": "Outbox + consumer idempotente = esattamente una email.",
        "flows": [
          "1042",
          "1042 di nuovo"
        ],
        "callout": "1042 già visto, salto"
      },
      {
        "title": "Il pattern completo",
        "text": [
          "Scrivi dati ed evento in una transazione; lascia che un relay porti fuori l'evento. Alcuni team sostituiscono il relay a polling con il <b>change data capture</b>, che invece segue il log del database."
        ],
        "takeaway": "Mai scrivere su due sistemi insieme; scrivi una volta, poi fai il relay.",
        "flows": [
          "evento",
          "evento",
          "evento",
          "evento"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un servizio aggiorna il piano di un utente in Postgres e deve avvisare il billing via RabbitMQ. Con il pattern outbox, cosa succede dentro la transazione del database?",
        "options": [
          "Aggiorna il piano e pubblica su RabbitMQ",
          "Aggiorna il piano e inserisce una riga \"piano cambiato\" in una tabella outbox",
          "Aggiorna solo il piano; il billing interroga la tabella users",
          "Pubblica prima, poi aggiorna il piano se la pubblicazione è riuscita"
        ],
        "why": "Solo le cose nello stesso database possono fare commit in modo atomico, quindi l'evento viene salvato lì come riga. Un relay lo pubblica dopo."
      },
      {
        "q": "Il relay può pubblicare un evento due volte. Cosa lo rende innocuo?",
        "options": [
          "I consumer saltano gli id evento che hanno già elaborato",
          "Il broker cancella i duplicati in automatico",
          "Far girare due relay invece di uno",
          "Rendere la tabella outbox di sola lettura"
        ],
        "why": "L'outbox dà una consegna at-least-once. I consumer idempotenti la trasformano in un effetto che avviene una volta."
      }
    ]
  },
  "saga": {
    "title": "Saga: annullare invece di fare rollback",
    "summary": "La prenotazione di un viaggio coinvolge i servizi volo, hotel e auto; quando l'auto fallisce, la saga cancella l'hotel e il volo.",
    "nodes": {
      "orch": {
        "label": "Servizio viaggi",
        "sub": "prenota tutto il viaggio"
      },
      "flight": {
        "label": "Servizio voli",
        "sub": "database proprio"
      },
      "hotel": {
        "label": "Servizio hotel",
        "sub": "database proprio"
      },
      "car": {
        "label": "Servizio auto",
        "sub": "database proprio"
      },
      "log": {
        "label": "Log della saga",
        "sub": "volo ✓ hotel ✓ auto ✗ → annulla"
      }
    },
    "edges": {
      "o-f": "prenota",
      "o-h": "prenota",
      "o-c": "prenota",
      "o-l": "registra"
    },
    "steps": [
      {
        "title": "Un viaggio, tre database",
        "text": [
          "Un viaggiatore prenota un viaggio da $1,240: volo, hotel e auto a noleggio. Ognuno è un servizio separato con il suo database.",
          "Una <b>transazione distribuita</b> su tutti e tre terrebbe lock in ognuno mentre si aspettano a vicenda: lento e fragile."
        ],
        "metrics": [
          {
            "label": "Viaggio",
            "value": "$1,240"
          },
          {
            "label": "Servizi",
            "value": "3"
          }
        ]
      },
      {
        "title": "Passo 1: prenota il volo",
        "text": [
          "Una <b>saga</b> divide il viaggio in passi locali. Ogni passo fa subito commit nel suo servizio.",
          "Il servizio voli tiene il posto 14C e fa commit. Quella parte ora è reale."
        ],
        "subs": {
          "flight": "posto 14C · $620"
        },
        "flows": [
          "prenota",
          "OK"
        ]
      },
      {
        "title": "Passo 2: prenota l'hotel",
        "text": [
          "Poi il servizio hotel prenota due notti nella sua <b>transazione locale</b> e fa commit anche lui.",
          "Due passi su tre sono fatti, ed entrambi sono già scritti nei loro database. Non resta niente da \"rollbackare\" nel senso solito."
        ],
        "subs": {
          "hotel": "2 notti · $380"
        },
        "metrics": [
          {
            "label": "Confermato",
            "value": "$1,000"
          }
        ],
        "flows": [
          "prenota",
          "OK"
        ]
      },
      {
        "title": "Il passo 3 fallisce: niente auto",
        "text": [
          "Il servizio auto risponde: esaurito. Il viaggio non può avvenire, eppure il viaggiatore ha già un volo e un hotel che non userà. È un <b>fallimento parziale</b>."
        ],
        "subs": {
          "car": "0 auto il 3 maggio"
        },
        "metrics": [
          {
            "label": "Confermato",
            "value": "$1,000"
          }
        ],
        "flows": [
          "prenota",
          "esaurito"
        ],
        "callout": "409: nessuna auto disponibile"
      },
      {
        "title": "Annulla con le compensazioni",
        "text": [
          "Ogni passo ha un'<b>azione di compensazione</b>: un passo opposto che ne cancella l'effetto. La saga le esegue in ordine inverso: cancella l'hotel, poi cancella il volo.",
          "I dati non sono mai stati riportati indietro con un rollback; sono stati annullati con nuove scritture."
        ],
        "takeaway": "Una saga non fa rollback; compensa.",
        "subs": {
          "hotel": "cancellato · rimborsato",
          "flight": "cancellato · rimborsato"
        },
        "labels": {
          "o-h": "cancella",
          "o-f": "cancella"
        },
        "metrics": [
          {
            "label": "Confermato",
            "value": "$0"
          }
        ],
        "flows": [
          "cancella",
          "cancella"
        ]
      },
      {
        "title": "Ricorda a che punto sei",
        "text": [
          "Il servizio viaggi scrive ogni passo in un log della saga, così se va in crash a metà può riprendere o compensare dopo il riavvio. Un coordinatore centrale come questo si chiama <b>orchestrazione</b>.",
          "Le compensazioni devono poter essere ripetute in sicurezza, e per alcuni effetti (una email già inviata) si può solo chiedere scusa."
        ],
        "takeaway": "Ogni passo: fallo, registralo, sappi come annullarlo.",
        "metrics": [
          {
            "label": "Stato finale",
            "value": "niente prenotato"
          }
        ],
        "flows": [
          "hotel annullato",
          "volo annullato"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Una saga di un ordine ha riservato lo stock, poi l'addebito sulla carta è fallito. Cosa deve succedere dopo?",
        "options": [
          "Riportare il database dello stock al momento prima dell'ordine",
          "Eseguire la compensazione: liberare lo stock riservato",
          "Ripetere l'addebito all'infinito finché funziona",
          "Lasciare lo stock riservato; se ne accorgerà un job notturno"
        ],
        "why": "I passi precedenti hanno già fatto commit. Una saga li annulla con azioni di compensazione esplicite, in ordine inverso."
      },
      {
        "q": "Perché le saga hanno bisogno di compensazioni idempotenti?",
        "options": [
          "Per farle girare più veloci",
          "Perché il coordinatore può rimandare una cancellazione dopo un crash o un timeout",
          "Perché i database vietano di cancellare righe",
          "Perché due saga possano condividere un log"
        ],
        "why": "Dopo un crash il coordinatore non può sapere se la sua cancellazione è arrivata, quindi la rimanda. Eseguirla due volte deve avere lo stesso effetto di una."
      }
    ]
  }
});
