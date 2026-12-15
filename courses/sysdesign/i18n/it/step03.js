// Italiano: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "db-index": {
    "title": "Un indice trasforma uno scan in un lookup",
    "summary": "Trovare un utente per email tra 50 milioni di righe richiede 8 secondi con uno scan e 3 ms con un indice, al prezzo di scritture un po' più lente.",
    "nodes": {
      "app": {
        "label": "Servizio login",
        "sub": "cerca ana@y.com"
      },
      "t1": {
        "label": "#1 · bo@x.com"
      },
      "t2": {
        "label": "#2 · ana@y.com"
      },
      "t3": {
        "label": "#3 · cy@z.com"
      },
      "t4": {
        "label": "… altre 49,999,996 …"
      },
      "t5": {
        "label": "#50M · zoe@q.com"
      },
      "ix": {
        "label": "Indice email",
        "sub": "ordinato: ana, bo, cy…",
        "tag": "b-tree"
      }
    },
    "edges": {
      "a-t1": "WHERE email = ?",
      "a-ix": "lookup",
      "ix-t2": "riga #2"
    },
    "groups": {
      "tbl": "tabella users · 50M righe"
    },
    "steps": [
      {
        "title": "Trova un utente tra 50 milioni",
        "text": [
          "Ogni login esegue <code>SELECT * FROM users WHERE email = ?</code>. La tabella ha 50 milioni di righe, salvate in ordine di registrazione, non per email.",
          "Il database non ha idea di dove sia <b>ana@y.com</b>."
        ],
        "metrics": [
          {
            "label": "Righe",
            "value": "50M"
          },
          {
            "label": "Login",
            "value": "300 / s"
          }
        ],
        "flows": [
          "ana@y.com?"
        ]
      },
      {
        "title": "Senza aiuto: leggi ogni riga",
        "text": [
          "Quindi legge la riga 1, la riga 2, la riga 3… fino alla fine, perché potrebbe esserci una seconda corrispondenza. Questo è un <b>full table scan</b>.",
          "Richiede circa 8 secondi e tiene occupato il disco per tutti gli altri."
        ],
        "metrics": [
          {
            "label": "Righe lette",
            "value": "50M"
          },
          {
            "label": "Tempo",
            "value": "~8 s"
          }
        ],
        "flows": [
          null,
          null,
          null,
          "sta ancora leggendo"
        ]
      },
      {
        "title": "Costruisci una copia ordinata di una colonna",
        "text": [
          "Un <b>indice</b> su <code>email</code> tiene ogni email in ordine, ognuna con il numero della sua riga. Come l'indice analitico in fondo a un libro.",
          "I dati ordinati si cercano dimezzando: 50M voci richiedono solo circa 26 passi."
        ],
        "metrics": [
          {
            "label": "Passi per trovare",
            "value": "~26"
          }
        ],
        "flows": [
          "ana@y.com?"
        ],
        "callout": "ana → #2 · bo → #1 · cy → #3 …"
      },
      {
        "title": "Salta dritto alla riga",
        "text": [
          "La voce dell'indice contiene un <b>puntatore</b> alla riga #2. Il database legge quella riga e nient'altro.",
          "Stessa query, stessi dati: 3 ms invece di 8 secondi."
        ],
        "takeaway": "Un indice scambia lo scan di ogni riga con una breve ricerca più una lettura.",
        "metrics": [
          {
            "label": "Righe lette",
            "value": "1"
          },
          {
            "label": "Tempo",
            "value": "~3 ms"
          }
        ],
        "flows": [
          "ana@y.com?",
          "#2"
        ]
      },
      {
        "title": "Il prezzo: ogni scrittura aggiorna l'indice",
        "text": [
          "Quando un nuovo utente si registra, il database scrive la riga e inserisce anche l'email nell'indice, nella posizione ordinata.",
          "Ogni indice aggiunge questo <b>costo in scrittura</b> e occupa spazio su disco, quindi indicizza le colonne su cui cerchi, non tutte."
        ],
        "takeaway": "Letture più veloci, scritture un po' più lente: indicizza ciò che interroghi.",
        "labels": {
          "a-t1": "INSERT",
          "a-ix": "aggiungi chiave"
        },
        "metrics": [
          {
            "label": "Dimensione indice",
            "value": "~1.5 GB"
          },
          {
            "label": "Extra per scrittura",
            "value": "+1 insert"
          }
        ],
        "flows": [
          "nuova riga",
          "inserisci chiave"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Gli ordini vengono cercati spesso per customer_id, ma la tabella non ha un indice su quella colonna. Cosa succede a ogni ricerca?",
        "options": [
          "Un full table scan",
          "Un lookup sull'indice",
          "La query fallisce",
          "Vengono lette solo le righe più recenti"
        ],
        "why": "Senza un indice sulla colonna filtrata, il database deve controllare ogni riga per trovare tutte le corrispondenze."
      },
      {
        "q": "Una tabella riceve 50,000 insert/s e viene letta di rado. Qualcuno propone di indicizzare 8 colonne. Qual è il rischio principale?",
        "options": [
          "Le letture diventano più lente",
          "Ogni insert deve aggiornare anche 8 indici, rallentando le scritture e occupando disco",
          "La tabella non si può più ordinare"
        ],
        "why": "Gli indici velocizzano le letture ma ognuno è lavoro extra a ogni scrittura; su una tabella con tante scritture costano più di quanto rendono."
      }
    ]
  },
  "leader-follower": {
    "title": "Leader, follower e replication lag",
    "summary": "Le scritture vanno a un leader e le letture a copie che restano 200 ms indietro, quindi un utente che ha appena modificato il profilo può leggere quello vecchio.",
    "nodes": {
      "user": {
        "label": "Maya",
        "sub": "modifica il profilo"
      },
      "leader": {
        "label": "Leader",
        "sub": "prende ogni scrittura"
      },
      "f1": {
        "label": "Follower 1",
        "sub": "copia di lettura"
      },
      "f2": {
        "label": "Follower 2",
        "sub": "copia di lettura"
      }
    },
    "edges": {
      "u-l": "scrittura",
      "l-f1": "replica",
      "l-f2": "replica",
      "u-f1": "lettura",
      "u-f2": "lettura"
    },
    "steps": [
      {
        "title": "Un leader prende tutte le scritture",
        "text": [
          "Un'app social tiene i profili in un database, il <b>leader</b>. Ogni modifica, come la nuova bio di Maya, viene scritta lì.",
          "Ma il 95% del traffico sono letture, e una macchina non riesce a servirle tutte."
        ],
        "metrics": [
          {
            "label": "Letture",
            "value": "95%"
          },
          {
            "label": "Scritture",
            "value": "5%"
          }
        ],
        "flows": [
          "nuova bio"
        ]
      },
      {
        "title": "I follower copiano il leader e servono le letture",
        "text": [
          "Aggiungi due <b>follower</b>: ognuno riceve un flusso delle modifiche del leader e le applica alla propria copia.",
          "Le letture si distribuiscono sui follower, quindi la capacità di lettura cresce con ogni copia che aggiungi."
        ],
        "metrics": [
          {
            "label": "Copie di lettura",
            "value": "2"
          }
        ],
        "flows": [
          "modifiche",
          "modifiche",
          "lettura",
          "lettura"
        ]
      },
      {
        "title": "Le copie arrivano un po' in ritardo",
        "text": [
          "Copiare richiede tempo: la modifica attraversa la rete e aspetta in fila. Il follower 1 è 200 ms indietro rispetto al leader.",
          "Quel ritardo è il <b>replication lag</b>. Di solito è piccolo, ma cresce quando un follower è occupato o lontano."
        ],
        "subs": {
          "f1": "200 ms indietro"
        },
        "metrics": [
          {
            "label": "Lag",
            "value": "200 ms"
          }
        ],
        "flows": [
          "nuova bio"
        ]
      },
      {
        "title": "Maya legge il suo vecchio profilo",
        "text": [
          "Maya salva la nuova bio e la pagina si ricarica subito. Il reload è una lettura, mandata al follower 1, che non ha ancora ricevuto la modifica.",
          "Vede la sua vecchia bio. Questo rompe il <b>read-your-writes</b>: dovresti sempre vedere le tue modifiche."
        ],
        "flows": [
          "nuova bio",
          "reload",
          "bio vecchia",
          "nuova bio"
        ],
        "callout": "\"Dov'è finita la mia nuova bio?\""
      },
      {
        "title": "Soluzione: leggi i tuoi dati dal leader",
        "text": [
          "Per qualche secondo dopo che Maya scrive, l'app manda le letture del suo profilo al leader, che ha sempre i dati più recenti.",
          "Tutti gli altri continuano a leggere dai follower. Questa regola <b>read-from-leader</b> risolve il bug mentre i follower reggono ancora la maggior parte del carico."
        ],
        "takeaway": "I follower scalano le letture ma sono in ritardo; manda al leader le letture fresche dell'utente sui suoi dati.",
        "labels": {
          "u-l": "scrittura + proprie letture"
        },
        "metrics": [
          {
            "label": "Proprie letture",
            "value": "leader"
          },
          {
            "label": "Altre letture",
            "value": "follower"
          }
        ],
        "flows": [
          "nuova bio",
          "reload",
          "nuova bio",
          "altri"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un utente pubblica un commento e aggiorna la pagina; il commento manca, poi compare un secondo dopo. Qual è la causa più probabile?",
        "options": [
          "La scrittura è fallita ed è stata ripetuta",
          "L'aggiornamento ha letto da un follower che non era ancora in pari",
          "Il TTL della cache è troppo lungo",
          "Il load balancer ha perso la richiesta"
        ],
        "why": "Replication lag: la lettura ha colpito un follower prima che gli arrivasse la modifica del leader."
      },
      {
        "q": "Perché non mandare tutte le letture al leader per evitare il lag?",
        "options": [
          "Il leader non può rispondere alle letture",
          "I follower non aggiungerebbero capacità di lettura e il leader sarebbe sovraccarico",
          "Le letture dal leader vedrebbero scritture non ancora confermate"
        ],
        "why": "I follower esistono per condividere il carico di lettura; manda al leader solo le letture che devono essere fresche."
      }
    ]
  },
  "quorum": {
    "title": "Letture e scritture a quorum",
    "summary": "Con 3 copie, scrivere su 2 e leggere da 2 si sovrappone sempre all'ultima scrittura, e continua a funzionare con una copia giù.",
    "nodes": {
      "svc": {
        "label": "Servizio carrello",
        "sub": "salva i carrelli"
      },
      "rule": {
        "label": "Regola: R + W > N",
        "sub": "N = 3 · W = 2 · R = 2"
      },
      "r1": {
        "label": "Replica A",
        "sub": "carrello v1"
      },
      "r2": {
        "label": "Replica B",
        "sub": "carrello v1"
      },
      "r3": {
        "label": "Replica C",
        "sub": "carrello v1"
      }
    },
    "edges": {
      "s-1": "scrittura",
      "s-2": "scrittura",
      "s-3": "scrittura"
    },
    "steps": [
      {
        "title": "Tre copie di ogni carrello",
        "text": [
          "Un negozio tiene ogni carrello su tre macchine, così un disco morto non fa perdere nulla. Ogni copia è una <b>replica</b>; N = 3.",
          "La domanda: quante repliche devono rispondere prima che una scrittura o una lettura conti?"
        ],
        "metrics": [
          {
            "label": "Copie (N)",
            "value": "3"
          }
        ],
        "flows": [
          "v1",
          "v1",
          "v1"
        ]
      },
      {
        "title": "Scrittura: aspetta 2 su 3",
        "text": [
          "Il cliente aggiunge delle scarpe, creando il carrello v2. Il servizio lo manda a tutte e tre e segnala successo appena due confermano. W = 2 è il <b>write quorum</b>.",
          "La replica C è lenta e per ora lo perde."
        ],
        "subs": {
          "r1": "carrello v2",
          "r2": "carrello v2",
          "r3": "carrello v1 (indietro)"
        },
        "metrics": [
          {
            "label": "Ack richiesti (W)",
            "value": "2 su 3"
          }
        ],
        "flows": [
          "v2",
          "v2",
          "v2",
          "ok",
          "ok"
        ]
      },
      {
        "title": "Lettura: chiedi a 2 su 3, tieni la più recente",
        "text": [
          "Per mostrare il carrello, il servizio legge da due repliche, R = 2: il <b>read quorum</b>. Capita che chieda a B e C.",
          "B dice v2, C dice v1. Ogni valore ha un numero di versione, quindi il servizio tiene v2."
        ],
        "labels": {
          "s-1": "lettura",
          "s-2": "lettura",
          "s-3": "lettura"
        },
        "flows": [
          "lettura",
          "lettura",
          "v2",
          "v1"
        ],
        "callout": "v2 è più nuova di v1: mostra v2"
      },
      {
        "title": "Perché funziona sempre: R + W > N",
        "text": [
          "Qualunque coppia di repliche tu legga, almeno una era tra le due che hanno preso la scrittura, perché 2 + 2 = 4 è più di 3.",
          "Questa <b>sovrapposizione</b> garantita significa che ogni lettura a quorum vede l'ultima scrittura a quorum."
        ],
        "takeaway": "Se R + W > N, ogni lettura si sovrappone all'ultima scrittura.",
        "metrics": [
          {
            "label": "R + W",
            "value": "4"
          },
          {
            "label": "N",
            "value": "3"
          }
        ],
        "flows": [
          "lettura",
          "lettura",
          "v2",
          "v1"
        ]
      },
      {
        "title": "Una replica giù? Va bene lo stesso",
        "text": [
          "La macchina della replica C muore. Le scritture ricevono ancora 2 ack da A e B, e le letture ricevono ancora 2 risposte.",
          "Il sistema continua a funzionare con una copia in meno: è la <b>disponibilità</b> che ti comprano i quorum."
        ],
        "subs": {
          "r1": "carrello v3",
          "r2": "carrello v3",
          "r3": "giù"
        },
        "labels": {
          "s-1": "scrittura",
          "s-2": "scrittura",
          "s-3": "scrittura"
        },
        "metrics": [
          {
            "label": "Repliche attive",
            "value": "2 / 3"
          },
          {
            "label": "Letture + scritture",
            "value": "ok"
          }
        ],
        "flows": [
          "v3",
          "v3",
          "ok",
          "ok"
        ]
      },
      {
        "title": "La manopola: W = 1, R = 1 è più veloce ma può dare dati vecchi",
        "text": [
          "Aspettare una sola replica è più veloce. Ma 1 + 1 = 2 non è più di 3: una scrittura può finire su A e la lettura dopo può chiedere a C, che non l'ha mai vista.",
          "I quorum sono una manopola <b>regolabile</b> tra velocità e freschezza."
        ],
        "takeaway": "Alza R e W per la freschezza, abbassali per la velocità; R + W > N è il confine.",
        "subs": {
          "r1": "carrello v4",
          "r2": "carrello v3",
          "r3": "carrello v3",
          "rule": "N = 3 · W = 1 · R = 1"
        },
        "labels": {
          "s-3": "lettura"
        },
        "metrics": [
          {
            "label": "W + R",
            "value": "2 ≤ 3"
          },
          {
            "label": "Letture vecchie",
            "value": "possibili"
          }
        ],
        "flows": [
          "v4",
          "lettura",
          "v3 (vecchia)"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Uno store tiene N = 5 copie e scrive con W = 3. Qual è l'R più piccolo che garantisce che le letture vedano l'ultima scrittura?",
        "options": [
          "R = 1",
          "R = 2",
          "R = 3",
          "R = 5"
        ],
        "why": "Ti serve R + W > N: R + 3 > 5, quindi R deve essere almeno 3."
      },
      {
        "q": "Con N = 3, W = 2, R = 2, due repliche vanno in crash insieme. Cosa succede?",
        "options": [
          "Tutto continua a funzionare normalmente",
          "Scritture e letture a quorum falliscono finché una replica non torna",
          "Le letture funzionano ma restituiscono dati casuali"
        ],
        "why": "Resta una sola replica, quindi non sono possibili né 2 ack di scrittura né 2 risposte di lettura; un quorum tollera N − W guasti in scrittura."
      }
    ]
  }
});
