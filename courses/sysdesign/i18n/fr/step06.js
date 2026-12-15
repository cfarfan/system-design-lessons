// Français: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "queue-spike": {
    "title": "Une file absorbe le pic",
    "summary": "Le jour du Black Friday, 5 000 commandes/s frappent des workers qui en traitent 1 000/s ; une file transforme la surcharge en courte attente.",
    "nodes": {
      "shop": {
        "label": "Clients",
        "sub": "Black Friday"
      },
      "api": {
        "label": "API de paiement",
        "sub": "prend les commandes"
      },
      "q": {
        "label": "File de commandes",
        "sub": "vide"
      },
      "wk": {
        "label": "Workers",
        "sub": "1 000 commandes/s"
      }
    },
    "edges": {
      "s-a": "checkout",
      "a-w": "appel et attente",
      "a-q": "enqueue",
      "q-w": "pull"
    },
    "steps": [
      {
        "title": "Le pic : 5× plus de commandes que les workers n'en traitent",
        "text": [
          "À minuit, le jour du Black Friday, les clients envoient 5 000 commandes par seconde. Les workers qui débitent les cartes et réservent le stock en traitent 1 000/s.",
          "Si l'API les appelle directement et attend, 4 requêtes sur 5 expirent et le client voit une erreur."
        ],
        "metrics": [
          {
            "label": "Entrant",
            "value": "5 000/s"
          },
          {
            "label": "Capacité",
            "value": "1 000/s"
          },
          {
            "label": "Erreurs",
            "value": "80%"
          }
        ],
        "flows": [
          "commande",
          "commande",
          "timeout"
        ]
      },
      {
        "title": "Déposer la commande dans une file et répondre aussitôt",
        "text": [
          "Placez une <b>file de messages</b> entre les deux. L'API écrit la commande dans la file, ce qui prend une milliseconde, et dit immédiatement au client « commande reçue ».",
          "Plus personne n'attend la partie lente."
        ],
        "takeaway": "Le producteur répond tout de suite ; le travail se fait plus tard.",
        "subs": {
          "q": "commandes en attente"
        },
        "metrics": [
          {
            "label": "Réponse",
            "value": "30 ms"
          },
          {
            "label": "Erreurs",
            "value": "0%"
          }
        ],
        "flows": [
          "commande",
          "commande",
          "reçue"
        ]
      },
      {
        "title": "Les workers piochent à leur rythme",
        "text": [
          "Les workers retirent les commandes de la file aussi vite qu'ils peuvent, 1 000 par seconde, pas plus. Ils ne voient jamais le pic ; ils voient juste une file jamais vide.",
          "Cette séparation s'appelle le <b>découplage</b> : chaque côté tourne à sa propre vitesse."
        ],
        "metrics": [
          {
            "label": "Débit de sortie",
            "value": "1 000/s"
          }
        ],
        "flows": [
          "commande"
        ]
      },
      {
        "title": "Pendant ce temps, la file grossit",
        "text": [
          "5 000/s en entrée, 1 000/s en sortie : la file gagne 4 000 commandes chaque seconde. Après un pic de 5 minutes, elle contient 1,2 million de commandes. Ce <b>backlog</b>, c'est la surcharge, stockée en sécurité au lieu d'être transformée en erreurs."
        ],
        "subs": {
          "q": "1,2M en attente"
        },
        "metrics": [
          {
            "label": "Entrée",
            "value": "5 000/s"
          },
          {
            "label": "Sortie",
            "value": "1 000/s"
          },
          {
            "label": "Backlog",
            "value": "1,2M"
          }
        ],
        "flows": [
          "5 000/s",
          "1 000/s"
        ]
      },
      {
        "title": "Le pic se termine, la file se vide",
        "text": [
          "Après minuit, le trafic tombe à 200 commandes/s. Les workers continuent à 1 000/s : le backlog baisse de 800 par seconde et disparaît en environ 25 minutes. Chaque commande a été gardée ; certains e-mails de confirmation sont juste arrivés plus tard."
        ],
        "takeaway": "Une file transforme un pic en délai plutôt qu'en erreurs. Quand la file absorbe le pic, dimensionnez les workers pour la moyenne.",
        "subs": {
          "q": "de nouveau vide"
        },
        "metrics": [
          {
            "label": "Backlog",
            "value": "0"
          },
          {
            "label": "Vidé en",
            "value": "~25 min"
          },
          {
            "label": "Commandes perdues",
            "value": "0"
          }
        ],
        "flows": [
          "200/s",
          null,
          "1 000/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Les uploads de vidéos de profil montent à 10× la normale chaque soir. Le transcodage prend 30 s par vidéo. Qu'apporte une file devant les transcodeurs ?",
        "options": [
          "Un transcodage plus rapide de chaque vidéo",
          "Des uploads qui répondent tout de suite, le transcodage se terminant un peu plus tard",
          "Plus besoin d'aucun worker de transcodage",
          "La garantie que le backlog ne grossit jamais"
        ],
        "why": "Une file ne rend pas le travail plus rapide ; elle découple l'acceptation du travail de son exécution, et le pic devient une attente."
      },
      {
        "q": "Les commandes arrivent à 1 500/s toute la journée et les workers en traitent 1 000/s. Que se passe-t-il avec une file ?",
        "options": [
          "Elle absorbe la différence indéfiniment",
          "Le backlog grossit sans fin ; il faut plus de workers",
          "Les workers accélèrent pour suivre",
          "Les commandes sont traitées dans le désordre"
        ],
        "why": "Une file ne fait que lisser les rafales. Si l'entrée moyenne dépasse le débit de sortie, le backlog grossit jusqu'à ce que quelque chose casse."
      }
    ]
  },
  "backpressure": {
    "title": "Backpressure",
    "summary": "Des importeurs de catalogue poussent 3 000 articles/s dans une file vidée à 1 000/s ; une limite de 100k et un « 429, réessayez plus tard » gardent le broker en vie.",
    "nodes": {
      "imp": {
        "label": "Importeurs",
        "sub": "envoient 3 000 articles/s"
      },
      "api": {
        "label": "API d'ingestion",
        "sub": "accepte les articles"
      },
      "q": {
        "label": "Broker de file",
        "sub": "RAM 16 Go"
      },
      "wk": {
        "label": "Workers",
        "sub": "1 000 articles/s"
      },
      "lim": {
        "label": "Limite : 100 000 articles",
        "sub": "pleine → refuser le travail"
      }
    },
    "edges": {
      "i-a": "articles",
      "a-q": "enqueue",
      "q-w": "pull"
    },
    "steps": [
      {
        "title": "Les producteurs vont plus vite que les consommateurs",
        "text": [
          "Chaque nuit, des boutiques partenaires (les <b>producteurs</b>) envoient leurs catalogues : 3 000 articles par seconde. Les workers qui redimensionnent les photos et indexent les articles (les <b>consommateurs</b>) en gèrent 1 000/s.",
          "La file absorbe la différence, 2 000 articles de plus chaque seconde, et elle ne cesse de grossir."
        ],
        "subs": {
          "q": "2M en attente · en hausse"
        },
        "metrics": [
          {
            "label": "Entrée",
            "value": "3 000/s"
          },
          {
            "label": "Sortie",
            "value": "1 000/s"
          },
          {
            "label": "File",
            "value": "+2 000/s"
          }
        ],
        "flows": [
          "3 000/s",
          null,
          "1 000/s"
        ]
      },
      {
        "title": "Une file sans limite ne fait que retarder le crash",
        "text": [
          "Chaque article prend 2 Ko. Au bout d'environ une heure, 8 millions d'articles en attente remplissent les 16 Go de mémoire du broker, qui plante en perdant tout ce qu'il contenait.",
          "Une file <b>sans limite</b> ne supprime pas la surcharge ; elle la cache jusqu'à ce qu'elle explose."
        ],
        "takeaway": "Toute file a besoin d'une taille maximale.",
        "subs": {
          "q": "mémoire pleine · en panne"
        },
        "metrics": [
          {
            "label": "RAM utilisée",
            "value": "16 / 16 Go"
          },
          {
            "label": "Articles perdus",
            "value": "8M"
          }
        ],
        "flows": [
          "article"
        ]
      },
      {
        "title": "Donner une limite à la file",
        "text": [
          "Faites-en une <b>file bornée</b> : au plus 100 000 articles, environ 200 Mo. C'est 100 secondes de travail pour les workers : assez pour lisser une rafale, assez petit pour ne jamais menacer la mémoire."
        ],
        "subs": {
          "q": "max 100 000 articles"
        },
        "metrics": [
          {
            "label": "Limite",
            "value": "100 000"
          },
          {
            "label": "Mémoire",
            "value": "~200 Mo"
          }
        ]
      },
      {
        "title": "Pleine ? Dire « pas maintenant »",
        "text": [
          "Cinquante secondes après le début de l'envoi, la file est pleine. Au lieu d'accepter plus, l'API répond <code>429 Too Many Requests</code> en indiquant de réessayer plus tard. Ce refoulement vers l'expéditeur s'appelle la <b>backpressure</b>."
        ],
        "subs": {
          "q": "pleine · 100 000"
        },
        "metrics": [
          {
            "label": "File",
            "value": "100k / 100k"
          },
          {
            "label": "Refusés",
            "value": "2 000/s"
          }
        ],
        "flows": [
          "article",
          "429"
        ],
        "callout": "429 Too Many Requests, réessayez dans 5 s"
      },
      {
        "title": "Les producteurs ralentissent, rien ne casse",
        "text": [
          "Les importeurs font un <b>backoff</b> : ils attendent 5 secondes et réessaient : leur débit réel tombe à ce que les workers peuvent prendre. L'envoi se termine plus tard, mais chaque article arrive et le broker reste en bonne santé."
        ],
        "takeaway": "La backpressure renvoie l'attente vers qui peut se la permettre : l'expéditeur.",
        "subs": {
          "imp": "ralenti à 1 000/s",
          "q": "stable"
        },
        "metrics": [
          {
            "label": "Entrée",
            "value": "1 000/s"
          },
          {
            "label": "Sortie",
            "value": "1 000/s"
          },
          {
            "label": "Articles perdus",
            "value": "0"
          }
        ],
        "flows": [
          "1 000/s",
          null,
          "1 000/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "La file de votre pipeline de logs grossit sans cesse aux heures de pointe et le broker a planté deux fois. Qu'est-ce qui règle la cause profonde ?",
        "options": [
          "Donner deux fois plus de mémoire au broker",
          "Limiter la file et faire ralentir les producteurs, ou abandonner les logs peu utiles, quand elle est pleine",
          "Redémarrer le broker toutes les heures",
          "Ajouter devant une seconde file sans limite"
        ],
        "why": "Plus de mémoire ne fait que gagner du temps. Une limite plus un signal vers les producteurs aligne l'entrée sur ce que les consommateurs peuvent traiter."
      }
    ]
  },
  "batch-vs-stream": {
    "title": "Batch ou stream",
    "summary": "Une banque repère une carte volée soit dans le rapport de fraude du lendemain, soit 2 secondes après le paiement suspect.",
    "nodes": {
      "pay": {
        "label": "Paiements carte",
        "sub": "40M par jour"
      },
      "lake": {
        "label": "Data lake",
        "sub": "paiements du jour"
      },
      "job": {
        "label": "Job de nuit",
        "sub": "tourne à 02:00"
      },
      "rep": {
        "label": "Rapport",
        "sub": "prêt à 09:00"
      },
      "st": {
        "label": "Event stream",
        "sub": "un événement par paiement"
      },
      "chk": {
        "label": "Détecteur",
        "sub": "note chaque paiement"
      },
      "blk": {
        "label": "Bloquer carte",
        "sub": "SMS envoyé"
      }
    },
    "edges": {
      "p-l": "ajout",
      "l-j": "lit tout",
      "p-s": "publie",
      "s-c": "événements"
    },
    "groups": {
      "g-batch": "Batch · une fois par nuit",
      "g-stream": "Stream · chaque événement"
    },
    "steps": [
      {
        "title": "Une carte volée à 14:02",
        "text": [
          "Une banque traite 40 millions de paiements par carte par jour. À 14:02, une carte de Lisbonne est soudain débitée de 900 $ dans un autre pays. Chaque paiement est ajouté à un data lake.",
          "En combien de temps la banque s'en aperçoit-elle ?"
        ],
        "metrics": [
          {
            "label": "Paiements / jour",
            "value": "40M"
          }
        ],
        "flows": [
          "900 $",
          "paiement"
        ],
        "callout": "14:02 · 900 $ · carte de Lisbonne utilisée à l'étranger"
      },
      {
        "title": "Batch : traiter toute la journée d'un coup",
        "text": [
          "À 02:00, un job <b>batch</b> lit d'un seul coup les 40 millions de paiements de la veille et cherche des motifs. C'est simple, bon marché, et ça voit tout ensemble."
        ],
        "metrics": [
          {
            "label": "Lignes lues",
            "value": "40M"
          },
          {
            "label": "Durée du job",
            "value": "45 min"
          }
        ],
        "flows": [
          "40M lignes"
        ]
      },
      {
        "title": "Le rapport arrive le lendemain matin",
        "text": [
          "Le rapport de fraude est prêt à 09:00. Il signale bien la carte, mais 19 heures après le premier paiement. Entre-temps, le voleur a fait 14 achats de plus.",
          "Les réponses batch sont complètes, mais parlent toujours du passé. Ce délai s'appelle la <b>latence</b>, et ici elle coûte de l'argent."
        ],
        "takeaway": "Batch : bon marché et exhaustif, mais avec des heures de retard.",
        "metrics": [
          {
            "label": "Détecté après",
            "value": "19 h"
          },
          {
            "label": "Paiements frauduleux",
            "value": "15 · 6 300 $"
          }
        ],
        "flows": [
          "signalée"
        ]
      },
      {
        "title": "Stream : publier chaque paiement à l'instant",
        "text": [
          "Désormais, chaque paiement est aussi publié dans un event stream dès qu'il est approuvé. Un détecteur de fraude lit le stream en continu, un événement à la fois. C'est le <b>stream processing</b>."
        ],
        "metrics": [
          {
            "label": "Événements / s",
            "value": "~460"
          }
        ],
        "flows": [
          "paiement",
          "paiement"
        ]
      },
      {
        "title": "Bloquée 2 secondes plus tard",
        "text": [
          "Le détecteur compare le paiement de 900 $ à l'historique récent de la carte : Lisbonne il y a une heure, l'étranger maintenant. Il le classe comme fraude et bloque la carte en 2 secondes. Le paiement suivant est refusé."
        ],
        "takeaway": "Stream : agir sur chaque événement en quelques secondes.",
        "metrics": [
          {
            "label": "Détecté après",
            "value": "2 s"
          },
          {
            "label": "Paiements frauduleux",
            "value": "1 · 900 $"
          }
        ],
        "flows": [
          "900 $",
          null,
          "blocage"
        ]
      },
      {
        "title": "La plupart des entreprises font les deux",
        "text": [
          "Les streams décident maintenant avec le peu de contexte qu'ils ont. Le batch de nuit tourne toujours : il reconstruit les rapports, trouve des motifs lents sur des millions de cartes et réentraîne le modèle qu'utilise le détecteur."
        ],
        "takeaway": "Le stream pour les décisions qui ne peuvent pas attendre, le batch pour les réponses qui ont besoin de tout.",
        "subs": {
          "rep": "tendances + modèle"
        },
        "metrics": [
          {
            "label": "Stream",
            "value": "secondes"
          },
          {
            "label": "Batch",
            "value": "heures, vue complète"
          }
        ],
        "flows": [
          "événement",
          "toute la journée"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Une app de VTC a besoin (a) d'une tarification dynamique qui réagit à la demande en ce moment et (b) d'un relevé mensuel des gains des chauffeurs. Qu'est-ce qui convient ?",
        "options": [
          "Batch pour les deux",
          "Stream pour (a), batch pour (b)",
          "Batch pour (a), stream pour (b)",
          "Stream pour les deux, le batch est dépassé"
        ],
        "why": "Une tarification dynamique ne sert à rien avec des heures de retard ; le relevé mensuel a besoin de toutes les courses et peut attendre. Choisissez l'outil selon la fraîcheur requise."
      }
    ]
  }
});
