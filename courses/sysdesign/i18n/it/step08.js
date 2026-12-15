// Italiano: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "leader-election": {
    "title": "Leader election",
    "summary": "Tre nodi di database concordano su un leader; quando va in crash, ne viene eletto uno nuovo in circa 300 ms e il term passa da 4 a 5.",
    "nodes": {
      "cl": {
        "label": "App server",
        "sub": "mandano scritture"
      },
      "a": {
        "label": "Nodo A",
        "sub": "LEADER · term 4"
      },
      "b": {
        "label": "Nodo B",
        "sub": "follower · term 4"
      },
      "c": {
        "label": "Nodo C",
        "sub": "follower · term 4"
      }
    },
    "edges": {
      "cl-a": "scrittura",
      "a-b": "heartbeat",
      "a-c": "heartbeat",
      "b-c": "richiesta di voto",
      "cl-b": "scrittura",
      "b-a": "heartbeat"
    },
    "steps": [
      {
        "title": "Esattamente un nodo prende le scritture",
        "text": [
          "Un database gira su tre nodi. Per evitare che due nodi accettino scritture in conflitto, concordano su un unico <b>leader</b>. Solo il nodo A prende le scritture; B e C copiano quello che fa.",
          "Ogni periodo di leadership ha un numero, il term. Adesso è il term 4."
        ],
        "metrics": [
          {
            "label": "Term",
            "value": "4"
          },
          {
            "label": "Leader",
            "value": "A"
          }
        ],
        "flows": [
          "scrittura"
        ]
      },
      {
        "title": "\"Sono ancora qui\", ogni 50 ms",
        "text": [
          "Il leader manda un <b>heartbeat</b> a ogni follower ogni 50 ms. Ogni follower ha un timer, impostato a un valore casuale tra 150 e 300 ms, che riparte a ogni heartbeat. Finché i battiti arrivano, nessuno avvia un'elezione."
        ],
        "metrics": [
          {
            "label": "Heartbeat",
            "value": "ogni 50 ms"
          },
          {
            "label": "Timeout",
            "value": "150–300 ms"
          }
        ],
        "flows": [
          "battito",
          "battito"
        ]
      },
      {
        "title": "Il leader va in crash",
        "text": [
          "Il nodo A perde l'alimentazione. Gli heartbeat si fermano. Le scritture iniziano a fallire. Il timer casuale di B è per caso più corto, 180 ms, quindi B se ne accorge per primo.",
          "I timer casuali sono voluti: rendono improbabile che due follower avviino un'elezione nello stesso momento."
        ],
        "subs": {
          "a": "in crash"
        },
        "metrics": [
          {
            "label": "Leader",
            "value": "nessuno"
          }
        ],
        "callout": "Nessun heartbeat da 180 ms. Leader sparito?"
      },
      {
        "title": "B chiede voti nel term 5",
        "text": [
          "B alza il term a 5, vota per sé, e chiede il voto a C. C non ha ancora votato nel term 5, quindi dice sì. Due su tre è una <b>maggioranza</b>, quindi B vince.",
          "Un nodo può votare una sola volta per term, quindi due leader non possono mai vincere lo stesso term."
        ],
        "subs": {
          "b": "candidato · term 5",
          "c": "ha votato B · term 5"
        },
        "metrics": [
          {
            "label": "Term",
            "value": "5"
          },
          {
            "label": "Voti",
            "value": "2 / 3"
          }
        ],
        "flows": [
          "voto? term 5",
          "sì"
        ]
      },
      {
        "title": "Nuovo leader in circa 300 ms",
        "text": [
          "Ora B è il leader del term 5. Inizia a mandare heartbeat a C, e gli app server mandano le loro scritture a B. Dal crash al nuovo leader sono passati circa 300 ms."
        ],
        "takeaway": "Gli heartbeat mancati avviano un'elezione; una maggioranza sceglie il nuovo leader.",
        "subs": {
          "b": "LEADER · term 5",
          "c": "follower · term 5"
        },
        "labels": {
          "b-c": "heartbeat"
        },
        "metrics": [
          {
            "label": "Failover",
            "value": "~300 ms"
          },
          {
            "label": "Leader",
            "value": "B"
          }
        ],
        "flows": [
          "battito",
          "scrittura"
        ]
      },
      {
        "title": "Il vecchio leader torna",
        "text": [
          "A si riavvia, convinto di guidare ancora il term 4. Il primo messaggio che riceve da B porta il term 5. Un <b>term</b> più alto vince sempre, quindi A si fa da parte e diventa follower. Niente <b>split brain</b> (due nodi che fanno entrambi da leader e accettano scritture)."
        ],
        "takeaway": "I term permettono a un leader superato di scoprire di esserlo.",
        "subs": {
          "a": "follower · term 5"
        },
        "metrics": [
          {
            "label": "Term",
            "value": "5"
          },
          {
            "label": "Leader",
            "value": "1"
          }
        ],
        "flows": [
          "term 5"
        ],
        "callout": "Term 5 > il mio term 4. Mi faccio da parte."
      }
    ],
    "quiz": [
      {
        "q": "Perché un cluster di solito ha un numero dispari di nodi, come 3 o 5?",
        "options": [
          "I numeri dispari fanno hash meglio",
          "Una maggioranza richiede più della metà, e un nodo in più che rende il numero pari aggiunge costi senza tollerare più guasti",
          "I leader devono stare in mezzo",
          "Gli heartbeat funzionano solo con numeri dispari"
        ],
        "why": "3 nodi sopravvivono a 1 guasto (maggioranza 2); 4 nodi sopravvivono ancora solo a 1 (maggioranza 3). Il 4° nodo non aggiunge niente alla disponibilità."
      },
      {
        "q": "Una divisione della rete lascia il vecchio leader da solo da un lato e due follower dall'altro. Cosa succede?",
        "options": [
          "Entrambi i lati tengono un leader e accettano scritture",
          "I due follower eleggono un nuovo leader con un term più alto; il vecchio leader isolato non raggiunge una maggioranza",
          "Niente finché la rete non si ripara",
          "Vince il vecchio leader perché era il primo"
        ],
        "why": "Solo un lato con la maggioranza può eleggere un leader o confermare scritture. Il nodo isolato può credere di guidare, ma non riesce a mettere d'accordo 2 su 3."
      }
    ]
  },
  "fencing-token": {
    "title": "I lock hanno bisogno di fencing token",
    "summary": "Un worker bloccato da una pausa del garbage collector continua a scrivere dopo che il suo lock è scaduto; token numerati permettono allo storage di rifiutare la scrittura superata.",
    "nodes": {
      "w1": {
        "label": "Worker 1",
        "sub": "modifica fattura 812"
      },
      "w2": {
        "label": "Worker 2",
        "sub": "aspetta il lock"
      },
      "lock": {
        "label": "Servizio di lock",
        "sub": "lock su fattura 812"
      },
      "st": {
        "label": "File storage",
        "sub": "fattura 812"
      }
    },
    "edges": {
      "w1-l": "acquisisci",
      "w2-l": "acquisisci",
      "w1-s": "scrittura",
      "w2-s": "scrittura"
    },
    "steps": [
      {
        "title": "Uno che scrive alla volta",
        "text": [
          "Due worker possono rigenerare la fattura 812, ma solo uno alla volta può scriverla. Il worker 1 chiede al servizio di lock e ottiene il lock come <b>lease</b>: vale 10 s, così un worker in crash non può tenerlo per sempre."
        ],
        "subs": {
          "lock": "di W1 · 10 s"
        },
        "metrics": [
          {
            "label": "Lease",
            "value": "10 s"
          }
        ],
        "flows": [
          "acquisisci",
          "tuo, 10 s"
        ]
      },
      {
        "title": "Il worker 1 si blocca",
        "text": [
          "Subito dopo aver preso il lock, il worker 1 incappa in una <b>pausa del garbage collector</b> di 15 secondi: tutto il processo si ferma, ignaro del tempo che passa. Al decimo secondo il lease scade."
        ],
        "subs": {
          "w1": "pausa GC · 15 s",
          "lock": "lease scaduto"
        },
        "metrics": [
          {
            "label": "Pausa",
            "value": "15 s"
          },
          {
            "label": "Lease",
            "value": "scaduto"
          }
        ],
        "callout": "Congelato. Crede ancora di avere il lock."
      },
      {
        "title": "Il worker 2 prende il lock e scrive",
        "text": [
          "Il lock è libero, quindi il worker 2 lo ottiene, come deve essere. Scrive la nuova versione della fattura nello storage. Finora è tutto corretto."
        ],
        "subs": {
          "lock": "di W2",
          "st": "versione di W2",
          "w2": "ha il lock"
        },
        "metrics": [
          {
            "label": "Chi ha il lock",
            "value": "Worker 2"
          }
        ],
        "flows": [
          "acquisisci",
          "tuo",
          "scrittura"
        ]
      },
      {
        "title": "Il worker 1 si sveglia e sovrascrive",
        "text": [
          "La pausa del worker 1 finisce. Dal suo punto di vista non è passato tempo, quindi completa la sua scrittura. Lo storage la accetta e sovrascrive la versione del worker 2: un <b>aggiornamento perso</b>. Il lock da solo non poteva fermare un client che non sapeva di averlo perso."
        ],
        "takeaway": "Un lease può scadere mentre chi lo tiene è in pausa, e chi lo tiene non lo saprà.",
        "subs": {
          "w1": "sveglio, \"ha\" ancora il lock",
          "st": "sovrascritta da W1"
        },
        "metrics": [
          {
            "label": "Dati",
            "value": "corrotti"
          }
        ],
        "flows": [
          "scrittura superata"
        ]
      },
      {
        "title": "Dai un numero a ogni lock",
        "text": [
          "Soluzione: ogni volta che il servizio di lock concede il lock, consegna un <b>fencing token</b>, un numero che sale soltanto. Il worker 1 ha ricevuto 33; il worker 2 ha ricevuto 34. Ogni scrittura porta il suo token, e lo storage ricorda il più alto che ha visto."
        ],
        "subs": {
          "w1": "token 33",
          "w2": "token 34",
          "lock": "prossimo token: 35",
          "st": "più alto visto: 34"
        },
        "metrics": [
          {
            "label": "Worker 1",
            "value": "#33"
          },
          {
            "label": "Worker 2",
            "value": "#34"
          }
        ],
        "flows": [
          "#34",
          "scrittura #34"
        ]
      },
      {
        "title": "La scrittura superata rimbalza",
        "text": [
          "Il worker 1 si sveglia e scrive con il token 33. Lo storage ha già visto 34, quindi 33 è un <b>token scaduto</b>: rifiutato. La versione del worker 2 è salva, e il worker 1 scopre di aver perso il lock."
        ],
        "takeaway": "È lo storage, non il client, a far rispettare il lock: rifiuta ogni token più basso del più alto visto.",
        "metrics": [
          {
            "label": "Controllo token",
            "value": "33 < 34"
          },
          {
            "label": "Dati",
            "value": "salvi"
          }
        ],
        "flows": [
          "scrittura #33",
          "rifiutata"
        ],
        "callout": "33 < 34: rifiutata"
      }
    ],
    "quiz": [
      {
        "q": "L'ultimo fencing token visto dallo storage è 51. Quale scrittura accetta?",
        "options": [
          "Una scrittura con token 50 arrivata in ritardo",
          "Una scrittura con token 52",
          "Qualsiasi scrittura finché esiste un lock",
          "Una scrittura senza token da chi ha il lock adesso"
        ],
        "why": "I token crescono soltanto. Un token più alto viene da una concessione del lock più recente; uno più basso viene da chi nel frattempo ha perso il lock."
      },
      {
        "q": "Perché un lease più lungo (diciamo 60 s) non risolve il problema del client in pausa?",
        "options": [
          "Lo risolve, purché le pause del GC siano brevi",
          "Una pausa, una rete lenta o un salto dell'orologio possono sempre durare più di qualsiasi lease",
          "I lease più lunghi non sono permessi",
          "I worker finirebbero la memoria"
        ],
        "why": "Non c'è un limite massimo a quanto un processo può restare fermo. Solo un controllo lato storage becca con certezza chi tiene un lock superato."
      }
    ]
  },
  "gossip": {
    "title": "Il gossip diffonde le notizie",
    "summary": "Senza un registro centrale, ogni nodo avvisa due peer a caso al secondo; la notizia che un nodo è morto raggiunge 1,000 nodi in circa 10 round.",
    "nodes": {
      "n8": {
        "label": "N8"
      },
      "n1": {
        "label": "N1"
      },
      "n2": {
        "label": "N2"
      },
      "n3": {
        "label": "N3"
      },
      "n4": {
        "label": "N4"
      },
      "n5": {
        "label": "N5"
      },
      "n6": {
        "label": "N6"
      },
      "n7": {
        "label": "N7"
      },
      "rule": {
        "label": "1,000 nodi → ~10 round",
        "sub": "ogni round raddoppia chi sa"
      }
    },
    "edges": {
      "n1-n8": "ping"
    },
    "steps": [
      {
        "title": "Chi è vivo? Nessuno comanda",
        "text": [
          "Un cluster di storage non ha un registro centrale dei membri. Ogni nodo tiene la sua <b>lista dei membri</b>: quali peer sono vivi. Quando uno muore, ogni nodo deve scoprirlo, senza un server che lo dica a tutti.",
          "Qui ci sono 8 nodi; i cluster reali ne hanno 1,000."
        ],
        "metrics": [
          {
            "label": "Nodi",
            "value": "8"
          },
          {
            "label": "Server centrale",
            "value": "nessuno"
          }
        ]
      },
      {
        "title": "N1 si accorge che N8 non c'è più",
        "text": [
          "N8 va in crash. N1 gli fa ping, non riceve risposta dopo qualche tentativo, e lo segna come morto: è la <b>failure detection</b>. Per ora lo sa solo N1. Mandare lui stesso la notizia a tutti gli altri 999 nodi renderebbe N1 un collo di bottiglia in un cluster grande."
        ],
        "metrics": [
          {
            "label": "Sanno che N8 è morto",
            "value": "1 / 7"
          }
        ],
        "flows": [
          "ping"
        ],
        "callout": "N8: nessuna risposta ×3 → morto"
      },
      {
        "title": "Round 1: avvisa due peer a caso",
        "text": [
          "Una volta al secondo, ogni nodo sceglie 2 peer a caso e condivide le sue notizie. Questo è il <b>gossip</b>, come un pettegolezzo a una festa. N1 sceglie per caso N3 e N6."
        ],
        "metrics": [
          {
            "label": "Round",
            "value": "1"
          },
          {
            "label": "Sanno che N8 è morto",
            "value": "3 / 7"
          }
        ],
        "flows": [
          "N8 morto",
          "N8 morto"
        ]
      },
      {
        "title": "Round 2: il pettegolezzo raddoppia",
        "text": [
          "Ora tre nodi fanno gossip insieme. N1 lo dice a N2, N3 a N4, N6 a N7. N3 sceglie anche N2, che lo sapeva già: un messaggio sprecato, e va bene così. Il numero di chi sa più o meno <b>raddoppia</b> a ogni round."
        ],
        "metrics": [
          {
            "label": "Round",
            "value": "2"
          },
          {
            "label": "Sanno che N8 è morto",
            "value": "6 / 7"
          }
        ],
        "flows": [
          "N8 morto",
          null,
          null,
          null
        ]
      },
      {
        "title": "Round 3: lo sanno tutti",
        "text": [
          "Nel round 3, N4 lo dice a N5, l'ultimo. Ogni nodo vivo ora ha N8 segnato come morto e smette di mandargli traffico: il cluster è <b>converso</b>. Nessun nodo ha mandato più di 2 messaggi per round, e nessun nodo era speciale."
        ],
        "takeaway": "Gossip: nessun coordinatore, poco traffico per nodo, e la notizia arriva comunque a tutti.",
        "metrics": [
          {
            "label": "Round",
            "value": "3"
          },
          {
            "label": "Sanno che N8 è morto",
            "value": "7 / 7"
          }
        ],
        "flows": [
          "N8 morto"
        ]
      },
      {
        "title": "Perché scala: O(log N) round",
        "text": [
          "Raddoppiare a ogni round significa che i round necessari crescono come <b>log₂ N</b>. Per 1,000 nodi sono circa 10 round, quindi circa 10 secondi a un round al secondo. Ogni nodo manda comunque solo 2 messaggi al secondo, qualunque sia la dimensione del cluster. Cassandra e Consul diffondono così l'appartenenza al cluster."
        ],
        "takeaway": "Il gossip raggiunge N nodi in O(log N) round con lavoro costante per nodo.",
        "metrics": [
          {
            "label": "Nodi",
            "value": "1,000"
          },
          {
            "label": "Round",
            "value": "~10"
          },
          {
            "label": "Msg / nodo / s",
            "value": "2"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un cluster passa da 1,000 a 1,000,000 di nodi. Più o meno quanti round di gossip servono ora a una notizia?",
        "options": [
          "Circa 10, gli stessi",
          "Circa 20",
          "Circa 10,000",
          "Circa 1,000,000"
        ],
        "why": "I round crescono con log₂ N: log₂ 1,000 ≈ 10 e log₂ 1,000,000 ≈ 20. Mille volte più nodi costano solo il doppio dei round."
      },
      {
        "q": "Qual è il trade-off principale del gossip rispetto a un server centrale che trasmette le modifiche?",
        "options": [
          "Il gossip ha bisogno di un leader",
          "Le notizie richiedono qualche round e alcuni messaggi sono duplicati",
          "Il gossip non funziona con più di 100 nodi",
          "Ogni nodo deve parlare con tutti gli altri a ogni round"
        ],
        "why": "Il gossip rinuncia a una consegna istantanea ed esatta in cambio di nessun single point of failure e un carico basso e costante per nodo."
      }
    ]
  }
});
