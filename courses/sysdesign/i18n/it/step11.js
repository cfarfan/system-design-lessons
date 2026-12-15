// Italiano: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-tinyurl": {
    "title": "Progetta TinyURL",
    "summary": "Costruisci un accorciatore di link per 100M nuovi link al mese: ID in base62, un key-value store, una cache e il redirect giusto.",
    "nodes": {
      "user": {
        "label": "Browser",
        "sub": "incolla un URL lungo"
      },
      "api": {
        "label": "Servizio URL",
        "sub": "stateless, 6 macchine"
      },
      "est": {
        "label": "Conti a spanne",
        "sub": "≈ 40 scritture/s · ≈ 4,000 letture/s"
      },
      "ids": {
        "label": "Servizio ID",
        "sub": "blocchi da 1,000 ID"
      },
      "kv": {
        "label": "Key-value store",
        "sub": "codice → URL lungo"
      },
      "cache": {
        "label": "Cache",
        "sub": "codici caldi"
      }
    },
    "edges": {
      "u-a": "URL lungo",
      "a-u": "URL corto",
      "i-a": "range di ID",
      "a-k": "put",
      "a-c": "get"
    },
    "steps": [
      {
        "title": "Prima requisiti e numeri",
        "text": [
          "Gli utenti incollano un URL lungo e ne ricevono uno corto; chiunque ci clicchi viene reindirizzato. Aspettati 100M nuovi link al mese e 100 clic per ogni link creato.",
          "Sono circa 40 scritture e 4,000 letture al secondo. Un sistema <b>read-heavy</b>: ottimizza il redirect."
        ],
        "metrics": [
          {
            "label": "Nuovi link",
            "value": "100M / mese"
          },
          {
            "label": "Letture : scritture",
            "value": "100 : 1"
          }
        ],
        "flows": [
          "URL lungo"
        ]
      },
      {
        "title": "Un codice corto da un contatore",
        "text": [
          "Prendi un numero unico e scrivilo in <b>base62</b> (0–9, a–z, A–Z). Sette caratteri danno 62⁷ ≈ 3,500 miliardi di codici, abbastanza per 2,900 anni a questo ritmo.",
          "Un servizio ID dà a ogni server un blocco di 1,000 numeri, così i server non collidono mai e chiedono di rado."
        ],
        "takeaway": "Contatore + base62: corto, unico, senza controlli di collisione.",
        "subs": {
          "ids": "prossimo: 125,000,002,000"
        },
        "metrics": [
          {
            "label": "Spazio codici",
            "value": "3,500 miliardi"
          }
        ],
        "flows": [
          "1,000 ID"
        ],
        "callout": "125,000,001,234 → \"2crtgwa\""
      },
      {
        "title": "Salva codice → URL in un key-value store",
        "text": [
          "Ogni link è un solo lookup per chiave, senza join. Un <b>key-value store</b> come DynamoDB o Cassandra va bene e si divide in shard facilmente per codice.",
          "A ~500 byte per riga, un anno di link occupa circa 600 GB."
        ],
        "metrics": [
          {
            "label": "Storage / anno",
            "value": "≈ 600 GB"
          }
        ],
        "flows": [
          "2crtgwa",
          "tiny.ly/2crtgwa"
        ]
      },
      {
        "title": "Il redirect: 301 o 302",
        "text": [
          "Un clic manda <code>GET /2crtgwa</code>. Il servizio cerca l'URL e risponde con un redirect.",
          "Un <b>301</b> (permanente) viene messo in cache dai browser, risparmiando carico ma nascondendo i clic ripetuti. Un <b>302</b> (temporaneo) fa tornare ogni clic, ed è quello che vuoi per le statistiche sui clic."
        ],
        "subs": {
          "user": "clicca il link"
        },
        "labels": {
          "u-a": "clic",
          "a-u": "redirect",
          "a-k": "get"
        },
        "metrics": [
          {
            "label": "Letture",
            "value": "4,000 / s"
          }
        ],
        "flows": [
          "GET /2crtgwa",
          "get",
          "302"
        ]
      },
      {
        "title": "Metti in cache i link caldi",
        "text": [
          "Pochi link prendono la maggior parte dei clic: un post virale può riceverne milioni in un'ora. Una <b>cache</b> come Redis davanti allo store risponde dalla memoria.",
          "Controlla prima la cache; in caso di miss, leggi lo store e riempi la cache."
        ],
        "subs": {
          "cache": "20% codici, 90% hit"
        },
        "metrics": [
          {
            "label": "Hit rate cache",
            "value": "90%"
          },
          {
            "label": "Redirect",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "hit",
          "miss"
        ]
      },
      {
        "title": "Il design completo",
        "text": [
          "ID da contatore in base62, un key-value store, una cache per i codici caldi, e un 302 per le statistiche. Ogni pezzo scala in orizzontale per conto suo.",
          "Nel colloquio, di' i numeri ad alta voce: giustificano ogni scelta."
        ],
        "takeaway": "Prima stima; un sistema read-heavy vive o muore con la sua cache.",
        "flows": [
          "clic",
          "hit",
          "302"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Il marketing vuole contare ogni clic su ogni link corto. Quale status di redirect deve restituire il servizio?",
        "options": [
          "301, così i browser lo mettono in cache",
          "302, così ogni clic arriva al servizio",
          "200 con il contenuto della pagina",
          "404 finché il link non è verificato"
        ],
        "why": "Un 301 viene ricordato dal browser, quindi i clic ripetuti non ti arrivano mai. Un 302 non viene messo in cache così, quindi vedi ogni clic."
      },
      {
        "q": "Perché dare a ogni server URL un blocco di ID invece di fargli chiedere al servizio ID per ogni nuovo link?",
        "options": [
          "I blocchi rendono i codici più corti",
          "Toglie una chiamata di rete per link e mantiene gli ID unici",
          "Permette a due server di riusare lo stesso ID in sicurezza",
          "I blocchi sono richiesti dal base62"
        ],
        "why": "Una richiesta compra 1,000 numeri unici. I server lavorano in locale e non collidono mai, anche se qualche numero va sprecato in un crash."
      }
    ]
  },
  "design-chat": {
    "title": "Progetta un'app di chat",
    "summary": "Ana manda un messaggio a Ben mentre Ben è offline: gateway, archivio messaggi, presenza, notifiche push e ricevute.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "telefono, online"
      },
      "gwa": {
        "label": "Gateway A",
        "sub": "socket di Ana"
      },
      "chat": {
        "label": "Servizio chat",
        "sub": "ordina e salva"
      },
      "store": {
        "label": "Archivio messaggi",
        "sub": "per conversazione"
      },
      "pres": {
        "label": "Presenza",
        "sub": "utente → gateway"
      },
      "ben": {
        "label": "Ben",
        "sub": "telefono, offline"
      },
      "push": {
        "label": "Servizio push",
        "sub": "APNs / FCM"
      },
      "gwb": {
        "label": "Gateway B",
        "sub": "socket di Ben"
      }
    },
    "edges": {
      "a-g": "WebSocket",
      "g-c": "invia",
      "c-s": "append",
      "c-p": "dov'è Ben?",
      "c-n": "notifica",
      "n-b": "banner",
      "c-g": "consegna",
      "g-b": "WebSocket"
    },
    "steps": [
      {
        "title": "Ogni telefono tiene aperto un socket",
        "text": [
          "L'app di Ana apre un WebSocket verso un <b>gateway</b>, un server il cui unico compito è tenere le connessioni. Con 50M utenti online e ~50k socket per macchina, sono circa 1,000 gateway.",
          "Ana scrive \"Cena alle 8?\" e preme invio."
        ],
        "metrics": [
          {
            "label": "Online",
            "value": "50M"
          },
          {
            "label": "Gateway",
            "value": "≈ 1,000"
          }
        ],
        "flows": [
          "Cena alle 8?",
          "msg"
        ]
      },
      {
        "title": "Salvalo prima di tutto",
        "text": [
          "Il servizio chat dà al messaggio un <b>numero di sequenza</b> dentro la conversazione e lo aggiunge all'archivio messaggi, partizionato per id di conversazione.",
          "Solo allora Ana vede una spunta: inviato. Il messaggio non si può più perdere."
        ],
        "subs": {
          "store": "Ana–Ben: seq 812"
        },
        "metrics": [
          {
            "label": "Messaggi / giorno",
            "value": "20B"
          }
        ],
        "flows": [
          "seq 812",
          "✓ inviato",
          "✓"
        ]
      },
      {
        "title": "Dov'è Ben in questo momento?",
        "text": [
          "Il servizio di <b>presenza</b> tiene una mappa da ogni utente al gateway che ha il suo socket, aggiornata da heartbeat ogni 30 s.",
          "Per Ben dice: nessun socket, ultimo accesso 9:41."
        ],
        "subs": {
          "pres": "Ben: assente dalle 9:41"
        },
        "flows": [
          "Ben?",
          "offline"
        ]
      },
      {
        "title": "Offline: notifica, non scartare",
        "text": [
          "Il messaggio aspetta nell'archivio come non consegnato. Il servizio chat chiede al <b>servizio push</b> di Apple o Google di mostrare un banner sul telefono di Ben.",
          "La push è solo un promemoria; la fonte di verità è l'archivio."
        ],
        "takeaway": "Prima salva, poi la push.",
        "flows": [
          "notifica",
          "Ana: Cena…"
        ]
      },
      {
        "title": "Ben torna online e si sincronizza",
        "text": [
          "Ben apre l'app. Il suo telefono si collega al gateway B e comunica l'ultimo numero di sequenza che ha: 811.",
          "Il servizio chat manda dall'archivio tutto ciò che viene dopo 811, e Ana riceve una seconda spunta: <b>consegnato</b>."
        ],
        "subs": {
          "ben": "telefono, online",
          "pres": "Ben: gateway B"
        },
        "flows": [
          "dopo 811",
          "seq 812",
          "seq 812",
          "✓✓"
        ]
      },
      {
        "title": "Le conferme di lettura tornano indietro",
        "text": [
          "Quando Ben apre la conversazione, la sua app manda una <b>conferma di lettura</b>: \"letto fino a 812\". Fa lo stesso percorso al contrario e le spunte di Ana diventano blu.",
          "Anche le conferme sono piccoli messaggi, salvati e consegnati allo stesso modo."
        ],
        "subs": {
          "ana": "vede ✓✓ letto"
        },
        "flows": [
          "letto 812",
          "letto",
          "letto",
          "letto"
        ]
      },
      {
        "title": "Il design completo",
        "text": [
          "I gateway tengono i socket, il servizio chat ordina e salva, la presenza sa chi è dove, la push sveglia i telefoni offline, e i numeri di sequenza permettono a qualsiasi dispositivo di mettersi in pari.",
          "Ogni parte scala per conto suo: i gateway per connessioni, l'archivio per conversazioni."
        ],
        "takeaway": "Archivio durevole + numeri di sequenza = niente perso, niente fuori ordine.",
        "flows": [
          "msg",
          "msg",
          "msg",
          "msg"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Il telefono di Ben è stato offline per un giorno. Come riceve in ordine ogni messaggio perso?",
        "options": [
          "Il servizio push ripete tutte le notifiche",
          "Manda il suo ultimo numero di sequenza e prende dall'archivio tutto ciò che viene dopo",
          "Il gateway B ha tenuto i messaggi in memoria",
          "Il telefono di Ana li rimanda quando Ben torna online"
        ],
        "why": "I numeri di sequenza per conversazione trasformano il recupero in \"dammi tutto dopo N\" dall'archivio durevole."
      },
      {
        "q": "Quando dovrebbe vedere Ana la spunta singola \"inviato\"?",
        "options": [
          "Quando il suo telefono passa il messaggio al gateway",
          "Dopo che il messaggio è scritto nell'archivio messaggi",
          "Quando il telefono di Ben lo riceve",
          "Quando viene mostrata la notifica push"
        ],
        "why": "Inviato significa durevole: una volta nell'archivio, sopravvive ai crash e verrà consegnato. Consegnato e letto arrivano dopo."
      }
    ]
  },
  "design-news-feed": {
    "title": "Progetta un news feed",
    "summary": "Sara pubblica una foto e i suoi 300 follower la vedono in pochi secondi: servizio post, coda, worker di fan-out, feed cache e ranking.",
    "nodes": {
      "sara": {
        "label": "Sara",
        "sub": "300 follower"
      },
      "post": {
        "label": "Servizio post",
        "sub": "salva la riga del post"
      },
      "blob": {
        "label": "Object storage",
        "sub": "foto + CDN"
      },
      "queue": {
        "label": "Coda",
        "sub": "eventi nuovo post"
      },
      "work": {
        "label": "Worker di fan-out",
        "sub": "cercano i follower"
      },
      "cache": {
        "label": "Feed cache",
        "sub": "id dei post per utente"
      },
      "feed": {
        "label": "Servizio feed",
        "sub": "legge, ordina"
      },
      "leo": {
        "label": "Leo",
        "sub": "un follower"
      }
    },
    "edges": {
      "s-p": "foto",
      "p-b": "upload",
      "p-q": "nuovo post",
      "q-w": "evento",
      "w-c": "push dell'id",
      "c-f": "id",
      "f-l": "feed"
    },
    "steps": [
      {
        "title": "Sara pubblica una foto",
        "text": [
          "Sara condivide una foto da 3 MB con una didascalia. I suoi 300 follower, tra cui Leo, dovrebbero vederla nei loro feed entro pochi secondi.",
          "Il <b>servizio post</b> salva il post: autore, didascalia, ora. Parti da lì e fai crescere il design un pezzo alla volta."
        ],
        "metrics": [
          {
            "label": "Follower",
            "value": "300"
          },
          {
            "label": "Obiettivo",
            "value": "< 5 s"
          }
        ],
        "flows": [
          "post"
        ]
      },
      {
        "title": "Le foto vanno nell'object storage",
        "text": [
          "L'immagine da 3 MB non va nel database. Va in un <b>object storage</b> come S3, servita tramite una CDN; la riga del post tiene solo il suo URL.",
          "Il database resta piccolo e veloce, e l'immagine si carica da un server vicino a ogni lettore."
        ],
        "subs": {
          "post": "didascalia + URL foto"
        },
        "metrics": [
          {
            "label": "Riga post",
            "value": "≈ 1 KB"
          }
        ],
        "flows": [
          "3 MB"
        ]
      },
      {
        "title": "Rispondi subito a Sara, fan-out dopo",
        "text": [
          "Aggiornare 300 feed prima di rispondere farebbe aspettare Sara. Invece il servizio post mette un evento \"nuovo post\" su una <b>coda</b> e risponde subito.",
          "Sara vede \"Pubblicato\" in 80 ms; la parte lenta avviene in background."
        ],
        "takeaway": "Fai il minimo nella richiesta; metti in coda il resto.",
        "metrics": [
          {
            "label": "Sara aspetta",
            "value": "80 ms"
          }
        ],
        "flows": [
          "post 9001",
          "Pubblicato"
        ]
      },
      {
        "title": "I worker trovano i follower",
        "text": [
          "I <b>worker di fan-out</b> prendono gli eventi dalla coda. Per il post 9001 caricano la lista dei follower di Sara dal grafo social: 300 id utente.",
          "Aggiungi worker quando la coda cresce; ogni evento è indipendente."
        ],
        "subs": {
          "work": "300 id di follower"
        },
        "flows": [
          "post 9001"
        ]
      },
      {
        "title": "Push in ogni feed",
        "text": [
          "I worker mettono l'id 9001 in testa alla lista di ogni follower nella <b>feed cache</b>, una lista Redis per utente limitata agli 800 id più recenti.",
          "Trecento piccole scritture richiedono circa 2 secondi in tutto."
        ],
        "subs": {
          "cache": "Leo: [9001, 8996, …]"
        },
        "metrics": [
          {
            "label": "Scritture",
            "value": "300"
          },
          {
            "label": "In tutti i feed",
            "value": "≈ 2 s"
          }
        ],
        "flows": [
          "9001"
        ]
      },
      {
        "title": "Leo apre l'app: leggi e ordina",
        "text": [
          "Il <b>servizio feed</b> legge la lista di id di Leo, carica quei post e gli URL delle foto, poi li ordina: recenti, amici stretti, probabilità di interazione.",
          "La foto di Sara finisce vicino alla cima del feed di Leo."
        ],
        "subs": {
          "leo": "vede la foto"
        },
        "metrics": [
          {
            "label": "Caricamento feed",
            "value": "≈ 60 ms"
          }
        ],
        "flows": [
          "GET /feed",
          "50 id",
          "ordinati"
        ]
      },
      {
        "title": "Il design completo",
        "text": [
          "Percorso di scrittura: servizio post, object storage, coda, worker di fan-out, feed cache. Percorso di lettura: feed cache, servizio feed, ranking.",
          "Ogni percorso scala per conto suo, e le celebrità passano al merge in lettura come nella lezione sul fan-out."
        ],
        "takeaway": "Dividi il feed in un percorso di scrittura e uno di lettura; una coda li collega.",
        "flows": [
          "evento",
          "evento",
          "id",
          "id",
          "feed"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Durante un grande evento i worker di fan-out restano 10 minuti indietro. Qual è la prima cosa da fare?",
        "options": [
          "Far aggiornare i feed direttamente al servizio post",
          "Aggiungere altri worker di fan-out che leggono la coda",
          "Togliere la feed cache e interrogare il database in lettura",
          "Impedire agli utenti di pubblicare foto"
        ],
        "why": "La coda assorbe i picchi e gli eventi sono indipendenti, quindi più consumer la svuotano più in fretta senza toccare il percorso dei post."
      },
      {
        "q": "Perché la riga del post salva un URL della foto invece dell'immagine?",
        "options": [
          "I database non possono salvare dati binari",
          "I blob grandi gonfiano il database; object storage più CDN li servono a costo minore e più vicino",
          "Gli URL sono cifrati",
          "Le immagini romperebbero il ranking"
        ],
        "why": "Tieni il database piccolo e caldo. I byte in massa vanno nell'object storage, messi in cache all'edge da una CDN."
      }
    ]
  },
  "design-typeahead": {
    "title": "Progetta il typeahead",
    "summary": "Scrivere \"sys\" deve restituire 5 suggerimenti in meno di 50 ms: un trie con liste top-5 precalcolate, una cache, e ricostruzioni orarie dai log delle ricerche.",
    "nodes": {
      "user": {
        "label": "Barra di ricerca",
        "sub": "scritto \"sys\""
      },
      "api": {
        "label": "Servizio suggest",
        "sub": "≈ 100k req/s"
      },
      "c1": {
        "label": "s"
      },
      "c2": {
        "label": "sy"
      },
      "c3": {
        "label": "sys"
      },
      "cache": {
        "label": "Cache",
        "sub": "prefissi caldi"
      },
      "logs": {
        "label": "Log ricerche",
        "sub": "ogni ricerca"
      },
      "build": {
        "label": "Builder del trie",
        "sub": "batch, ogni ora"
      }
    },
    "edges": {
      "u-a": "tasto",
      "1-2": "y",
      "2-3": "s",
      "a-c": "get \"sys\"",
      "a-l": "cercato",
      "l-b": "conteggi",
      "b-t": "nuovo trie"
    },
    "groups": {
      "trie": "trie in memoria"
    },
    "steps": [
      {
        "title": "Cinque suggerimenti per tasto",
        "text": [
          "Ogni tasto manda il prefisso attuale. Scrivere \"sys\" deve mostrare 5 suggerimenti in meno di 50 ms, o sembra lento.",
          "Nel picco sono circa <b>100k richieste al secondo</b>, quasi tutte letture. Le scritture (nuove ricerche popolari) possono arrivare con un'ora di ritardo."
        ],
        "metrics": [
          {
            "label": "Budget",
            "value": "< 50 ms"
          },
          {
            "label": "Picco",
            "value": "100k req/s"
          }
        ],
        "flows": [
          "s",
          "sy",
          "sys"
        ]
      },
      {
        "title": "Un trie: un nodo per prefisso",
        "text": [
          "Un <b>trie</b> salva le stringhe per caratteri: dalla radice segui \"s\", poi \"y\", poi \"s\". Ogni nodo rappresenta un prefisso.",
          "Percorrere tre caratteri richiede tre passi, per quanti milioni di ricerche siano salvate."
        ],
        "flows": [
          "s",
          "y",
          "s"
        ]
      },
      {
        "title": "Salva la risposta nel nodo",
        "text": [
          "Cercare in tutto il sottoalbero sotto \"sys\" sarebbe lento. Invece ogni nodo tiene i suoi <b>top 5</b> completamenti più popolari, calcolati in anticipo.",
          "Rispondere ora significa: arriva al nodo, restituisci la sua lista."
        ],
        "takeaway": "Precalcola la risposta; non cercare al momento della richiesta.",
        "metrics": [
          {
            "label": "Lookup",
            "value": "≈ 1 ms"
          }
        ],
        "flows": [
          "top 5"
        ],
        "callout": "system design · sysadmin · system of a down · sys32 · systemctl"
      },
      {
        "title": "Metti in cache i prefissi caldi",
        "text": [
          "Prefissi corti come \"s\" o \"sys\" vengono scritti da milioni di persone. Una <b>cache</b> davanti risponde senza toccare il trie, e i browser possono tenere un risultato per un'ora.",
          "Il trie stesso è replicato su molti server."
        ],
        "metrics": [
          {
            "label": "Cache hit",
            "value": "85%"
          },
          {
            "label": "p99",
            "value": "20 ms"
          }
        ],
        "flows": [
          "sys"
        ]
      },
      {
        "title": "Registra cosa cerca la gente",
        "text": [
          "Ogni ricerca completata viene aggiunta ai <b>log delle ricerche</b>. La popolarità viene da questi conteggi, non dai tasti premuti.",
          "Il logging è fire-and-forget, così non rallenta mai la risposta."
        ],
        "subs": {
          "logs": "2B ricerche / giorno"
        },
        "flows": [
          "system design"
        ]
      },
      {
        "title": "Ricostruisci a batch, sostituisci in modo atomico",
        "text": [
          "Ogni ora un <b>job batch</b> aggrega i log, ricostruisce il trie con liste top-5 fresche, e i server passano alla nuova copia in un solo passo.",
          "Aggiornare i conteggi in tempo reale a ogni ricerca trasformerebbe una struttura di sola lettura in un hotspot di scritture."
        ],
        "metrics": [
          {
            "label": "Freschezza",
            "value": "≤ 1 h"
          }
        ],
        "flows": [
          "conteggi",
          "trie v2"
        ]
      },
      {
        "title": "Il design completo",
        "text": [
          "Percorso di lettura: cache, poi un trie in memoria i cui nodi tengono liste top-5 precalcolate. Percorso di scrittura: log, aggregazione oraria, ricostruzione e sostituzione.",
          "Le letture veloci si pagano con suggerimenti un po' vecchi, un buon compromesso qui."
        ],
        "takeaway": "Typeahead = risposte precalcolate, servite dalla memoria, aggiornate a batch.",
        "flows": [
          "sys",
          "hit",
          "top 5"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un termine di ultim'ora diventa di tendenza. Con ricostruzioni orarie, quando compare nei suggerimenti?",
        "options": [
          "Al tasto successivo",
          "Dopo la prossima ricostruzione, fino a un'ora dopo",
          "Mai, i trie non possono cambiare",
          "Solo dopo aver svuotato la cache a mano"
        ],
        "why": "Gli aggiornamenti a batch scambiano freschezza con letture veloci e semplici. I team che hanno bisogno di minuti aggiungono un piccolo livello in tempo reale per i termini di tendenza."
      },
      {
        "q": "Perché salvare i top 5 completamenti in ogni nodo del trie?",
        "options": [
          "Per risparmiare memoria",
          "Così una richiesta non deve mai scorrere il sottoalbero sotto il prefisso",
          "Perché i trie possono avere solo 5 figli",
          "Per rendere più veloci le ricostruzioni"
        ],
        "why": "Scorrere tutti i completamenti di un prefisso corto potrebbe toccare milioni di nodi. Una lista precalcolata rende ogni richiesta un breve percorso più una lettura."
      }
    ]
  }
});
