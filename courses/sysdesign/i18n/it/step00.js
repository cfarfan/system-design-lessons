// Italiano: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "interview-framework": {
    "title": "Il piano dei 45 minuti",
    "summary": "Un candidato riceve \"progetta un'app per condividere foto\" e usa i 45 minuti in sette passi fissi invece di disegnare box a caso.",
    "nodes": {
      "ask": {
        "label": "\"Progetta un'app di foto\"",
        "sub": "tutta la consegna"
      },
      "req": {
        "label": "Requisiti",
        "sub": "~5 min · feature, scala",
        "tag": "passo 1"
      },
      "est": {
        "label": "Stima",
        "sub": "~5 min · numeri a spanne",
        "tag": "passo 2"
      },
      "api": {
        "label": "API",
        "sub": "~4 min · le chiamate",
        "tag": "passo 3"
      },
      "data": {
        "label": "Modello dati",
        "sub": "~3 min · le tabelle",
        "tag": "passo 4"
      },
      "hld": {
        "label": "Design di alto livello",
        "sub": "~10 min · box, frecce",
        "tag": "passo 5"
      },
      "deep": {
        "label": "Approfondimento",
        "sub": "~13 min · una parte dura",
        "tag": "passo 6"
      },
      "bott": {
        "label": "Colli di bottiglia",
        "sub": "~5 min · cosa si rompe",
        "tag": "passo 7"
      }
    },
    "edges": {},
    "groups": {
      "agree": "Parte 1 · Concordare il problema · ~17 min",
      "design": "Parte 2 · Progettare e difendere · ~28 min"
    },
    "steps": [
      {
        "title": "Una consegna vaga, 45 minuti",
        "text": [
          "L'intervistatore dice una frase: \"Progetta un'app per condividere foto.\" Poi parte il cronometro.",
          "L'errore tipico è iniziare a disegnare server al primo minuto. Un <b>framework</b> fisso di sette passi ti dice cosa fare dopo, così non ti blocchi e non vai alla deriva."
        ],
        "takeaway": "Il colloquio valuta come ragioni, non un'unica risposta giusta.",
        "metrics": [
          {
            "label": "Tempo",
            "value": "0 / 45 min"
          }
        ]
      },
      {
        "title": "Passo 1: cosa stiamo costruendo esattamente?",
        "text": [
          "Chiedi prima di progettare. Quali feature contano: upload, feed, follow? Quanti utenti? Va bene se una nuova foto compare con qualche secondo di ritardo?",
          "Queste risposte sono i <b>requisiti</b>: cosa fa l'app, e quanto deve essere veloce e affidabile."
        ],
        "metrics": [
          {
            "label": "Tempo",
            "value": "5 / 45 min"
          }
        ],
        "flows": [
          "domande"
        ],
        "callout": "Risposte: upload, feed, follow. 10M utenti al giorno."
      },
      {
        "title": "Passo 2: numeri a spanne",
        "text": [
          "Trasforma il numero di utenti in richieste al secondo e storage all'anno. Questa <b>stima</b> richiede pochi minuti con numeri tondi.",
          "Ti dice se basta un database o se servono cache e tanti server."
        ],
        "subs": {
          "est": "~2,300 letture/s, 730 TB/anno"
        },
        "metrics": [
          {
            "label": "Tempo",
            "value": "10 / 45 min"
          }
        ],
        "flows": [
          "10M utenti"
        ]
      },
      {
        "title": "Passi 3–4: le chiamate e le tabelle",
        "text": [
          "Scrivi le poche chiamate <b>API</b> che servono all'app, come <code>uploadPhoto</code> e <code>getFeed</code>, poi le tabelle dietro: utenti, foto, follow.",
          "Ora tu e l'intervistatore siete d'accordo sul problema. Sono passati circa 17 minuti, e va bene così."
        ],
        "takeaway": "La parte 1 finisce quando siete d'accordo su cosa si costruisce.",
        "metrics": [
          {
            "label": "Tempo",
            "value": "17 / 45 min"
          }
        ],
        "flows": [
          "ambito",
          "chiamate"
        ]
      },
      {
        "title": "Passo 5: il quadro generale",
        "text": [
          "Disegna il <b>design di alto livello</b>: client, load balancer, app server, database, storage delle foto, cache. Fai passare un upload e una richiesta di feed.",
          "Tienilo semplice. Ogni box deve rispondere a un requisito del passo 1."
        ],
        "metrics": [
          {
            "label": "Tempo",
            "value": "27 / 45 min"
          }
        ],
        "flows": [
          "tabelle"
        ]
      },
      {
        "title": "Passo 6: approfondisci una parte difficile",
        "text": [
          "Scegli la parte più difficile per questa app, spesso quella su cui chiede l'intervistatore. Per le foto, è costruire il feed in fretta.",
          "Questo <b>approfondimento</b> è dove confronti le opzioni e spieghi il trade-off che scegli."
        ],
        "metrics": [
          {
            "label": "Tempo",
            "value": "40 / 45 min"
          }
        ],
        "flows": [
          "feed"
        ],
        "callout": "Feed costruiti in scrittura o in lettura?"
      },
      {
        "title": "Passo 7: cosa si rompe per primo?",
        "text": [
          "Chiudi nominando i <b>colli di bottiglia</b>: un unico database, un account celebre molto caldo, una regione lenta. Di' come risolveresti ciascuno.",
          "Sette passi, 45 minuti, e l'intervistatore ha visto ogni decisione che hai preso."
        ],
        "takeaway": "Concorda il problema (~17 min), poi progetta e difendi (~28 min).",
        "metrics": [
          {
            "label": "Tempo",
            "value": "45 / 45 min"
          }
        ],
        "flows": [
          "rischi"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ti chiedono di \"progettare un'app di chat\". Cosa fai nei primi cinque minuti?",
        "options": [
          "Disegni i server e il database che usavi nel lavoro precedente",
          "Chiedi quali feature contano e quanti utenti aspettarsi",
          "Spieghi nel dettaglio come funzionano i WebSocket",
          "Calcoli subito lo storage all'anno"
        ],
        "why": "I requisiti vengono prima: ogni numero e box successivo dipende da cosa costruisci e per quante persone."
      },
      {
        "q": "Sei al minuto 30 e l'intervistatore chiede come funziona la consegna dei messaggi offline. Che passo è?",
        "options": [
          "Requisiti",
          "Modello dati",
          "Approfondimento"
        ],
        "why": "L'approfondimento prende una parte difficile del design ed esplora nel dettaglio le opzioni e i trade-off."
      }
    ]
  },
  "back-of-envelope": {
    "title": "Conti a spanne",
    "summary": "Trasforma \"10 milioni di utenti al giorno\" in letture al secondo e terabyte all'anno, e lascia che quei due numeri scelgano i building block.",
    "nodes": {
      "users": {
        "label": "Utenti al giorno",
        "sub": "10M, 20 viste a testa"
      },
      "avg": {
        "label": "Letture medie",
        "sub": "?"
      },
      "peak": {
        "label": "Letture di picco",
        "sub": "?"
      },
      "cache": {
        "label": "Cache + repliche",
        "sub": "servono le letture"
      },
      "ups": {
        "label": "Upload",
        "sub": "1M foto al giorno"
      },
      "day": {
        "label": "Al giorno",
        "sub": "?"
      },
      "year": {
        "label": "All'anno",
        "sub": "?"
      },
      "obj": {
        "label": "Object storage",
        "sub": "contiene le foto"
      }
    },
    "edges": {
      "u-a": "÷ 86,400 s",
      "a-p": "× 5",
      "u-d": "× 2 MB",
      "d-y": "× 365"
    },
    "steps": [
      {
        "title": "Due numeri dai requisiti",
        "text": [
          "L'intervistatore dice: 10 milioni di persone usano l'app ogni giorno, ognuna guarda circa 20 foto, e insieme caricano 1 milione di foto.",
          "I conti rapidi e arrotondati su questi numeri si chiamano stima <b>back-of-the-envelope</b>. Ti serve l'ordine di grandezza giusto, non cifre esatte."
        ],
        "metrics": [
          {
            "label": "Utenti al giorno",
            "value": "10M"
          },
          {
            "label": "Upload / giorno",
            "value": "1M"
          }
        ]
      },
      {
        "title": "Al giorno → al secondo",
        "text": [
          "10M utenti × 20 viste = 200M letture al giorno. Un giorno ha 86,400 secondi; arrotonda a <b>~100,000</b> per fare il conto a mente.",
          "200M ÷ 86,400 ≈ 2,300 letture al secondo, in media."
        ],
        "subs": {
          "avg": "≈ 2,300 / s"
        },
        "metrics": [
          {
            "label": "Letture medie",
            "value": "≈ 2,300 / s"
          }
        ],
        "flows": [
          "200M/giorno"
        ]
      },
      {
        "title": "Pianifica per l'ora di punta",
        "text": [
          "Il traffico non è piatto: le sere e i grandi eventi portano picchi. Un <b>fattore di picco</b> di circa 5× è una stima sicura quando nessuno te ne dà uno.",
          "Quindi il sistema deve reggere circa 12,000 letture al secondo."
        ],
        "takeaway": "Dimensiona per il picco, non per la media.",
        "subs": {
          "peak": "≈ 12,000 / s"
        },
        "metrics": [
          {
            "label": "Media",
            "value": "2,300 / s"
          },
          {
            "label": "Picco",
            "value": "≈ 12,000 / s"
          }
        ],
        "flows": [
          "2,300/s"
        ]
      },
      {
        "title": "Storage all'anno",
        "text": [
          "Ogni foto pesa circa 2 MB. 1M foto × 2 MB = 2 TB di dati nuovi ogni giorno.",
          "Per 365 giorni fa circa 730 TB all'anno. Questa <b>crescita dello storage</b> è molto più di quanto possa contenere il disco di un database."
        ],
        "subs": {
          "day": "2 TB",
          "year": "≈ 730 TB"
        },
        "metrics": [
          {
            "label": "Dati nuovi / giorno",
            "value": "2 TB"
          },
          {
            "label": "All'anno",
            "value": "≈ 730 TB"
          }
        ],
        "flows": [
          "1M foto",
          "2 TB"
        ]
      },
      {
        "title": "I numeri scelgono i pezzi",
        "text": [
          "12,000 letture/s sono troppe per un database, quindi aggiungi una cache e delle read replica. 730 TB di file all'anno vanno in un object storage, non nelle righe di un database.",
          "Arrivano solo 12 upload al secondo, quindi l'app è <b>read-heavy</b>: circa 200 letture per ogni scrittura."
        ],
        "takeaway": "I numeri a spanne trasformano una consegna vaga in building block concreti.",
        "metrics": [
          {
            "label": "Letture : scritture",
            "value": "≈ 200 : 1"
          }
        ],
        "flows": [
          "12k/s",
          "730 TB"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un servizio riceve 50M richieste al giorno. Più o meno quante al secondo in media?",
        "options": [
          "≈ 50 / s",
          "≈ 580 / s",
          "≈ 5,800 / s",
          "≈ 50,000 / s"
        ],
        "why": "Dividi per i ~86,400 secondi di un giorno (≈ 100,000 per il calcolo a mente): 50M ÷ 86,400 ≈ 580 al secondo."
      },
      {
        "q": "La tua stima dà 300 TB di nuovi video all'anno e 5,000 letture/s. Cosa ti dice per prima cosa il numero dello storage?",
        "options": [
          "Salva i file in un object storage, non nel database",
          "Aggiungi più app server",
          "Usa un linguaggio di programmazione più veloce"
        ],
        "why": "Centinaia di terabyte di file grandi vanno in un object storage economico e scalabile; il database tiene solo i metadati."
      }
    ]
  }
});
