// Français: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "write-ahead-log": {
    "title": "Write-ahead log",
    "summary": "Un virement bancaire de 100 $ est coupé en deux par une panne de courant, et un log écrit en premier le reconstitue.",
    "nodes": {
      "app": {
        "label": "App bancaire",
        "sub": "100 $ Ana → Ben"
      },
      "db": {
        "label": "Base de données",
        "sub": "applique les écritures"
      },
      "wal": {
        "label": "Write-ahead log",
        "sub": "fichier en ajout seul"
      },
      "pages": {
        "label": "Pages de données",
        "sub": "Ana 500 $ · Ben 200 $"
      },
      "power": {
        "label": "Coupure",
        "sub": "entre deux écritures"
      }
    },
    "edges": {
      "a-d": "virement",
      "d-p": "écriture",
      "d-w": "append + fsync",
      "w-p": "rejeu"
    },
    "steps": [
      {
        "title": "Un virement, deux écritures",
        "text": [
          "Ana envoie 100 $ à Ben. Pour la base, ce sont deux changements séparés sur disque : retirer 100 $ de la ligne d'Ana, ajouter 100 $ à celle de Ben.",
          "Les deux doivent avoir lieu, ou aucun. Les disques n'écrivent qu'une page à la fois."
        ],
        "metrics": [
          {
            "label": "Total",
            "value": "700 $"
          }
        ],
        "flows": [
          "100 $",
          "Ana −100",
          "Ben +100"
        ]
      },
      {
        "title": "Le courant coupe à mi-chemin",
        "text": [
          "La première écriture passe : Ana a maintenant 400 $. Puis le courant coupe avant que la ligne de Ben ne soit touchée.",
          "Au redémarrage, les pages disent Ana 400 $, Ben 200 $. <b>100 $ ont disparu</b>, et rien sur le disque ne dit ce qui était en cours."
        ],
        "takeaway": "Un crash peut tomber entre deux écritures quelconques.",
        "subs": {
          "pages": "Ana 400 $ · Ben 200 $"
        },
        "metrics": [
          {
            "label": "Total",
            "value": "600 $"
          }
        ],
        "flows": [
          "Ana −100"
        ]
      },
      {
        "title": "Écrire l'intention d'abord",
        "text": [
          "Désormais, la base ajoute d'abord un enregistrement à un <b>write-ahead log</b> : « tx 77 : Ana −100, Ben +100 ». Elle force cet enregistrement sur disque avec fsync.",
          "Ajouter à la fin d'un fichier est rapide et ne coûte qu'une petite écriture."
        ],
        "subs": {
          "pages": "Ana 500 $ · Ben 200 $",
          "wal": "tx 77 : Ana −100, Ben +100"
        },
        "metrics": [
          {
            "label": "Ajout au log",
            "value": "≈ 0,1 ms"
          }
        ],
        "flows": [
          "tx 77"
        ]
      },
      {
        "title": "Commit, puis toucher les pages",
        "text": [
          "Une fois l'enregistrement du log en sécurité, le virement est <b>validé</b> (committed) : l'app reçoit « OK ». Les pages de données sont mises à jour ensuite, même tranquillement.",
          "Si l'écriture du log elle-même échoue, rien n'a été promis et rien n'a changé."
        ],
        "subs": {
          "pages": "Ana 400 $ · Ben 200 $"
        },
        "metrics": [
          {
            "label": "Validé",
            "value": "tx 77"
          }
        ],
        "flows": [
          "OK",
          "Ana −100"
        ]
      },
      {
        "title": "Nouveau crash, puis rejeu",
        "text": [
          "Le courant coupe au même mauvais moment. Au redémarrage, la base lit le log et <b>rejoue</b> chaque enregistrement validé dont les pages ne sont pas à jour.",
          "Ben reçoit ses 100 $. Les comptes sont de nouveau justes."
        ],
        "takeaway": "Logger d'abord, appliquer ensuite, rejouer après un crash.",
        "subs": {
          "pages": "Ana 400 $ · Ben 300 $"
        },
        "metrics": [
          {
            "label": "Total",
            "value": "700 $"
          },
          {
            "label": "Perdu",
            "value": "0 $"
          }
        ],
        "flows": [
          "Ben +100"
        ]
      },
      {
        "title": "Tout le monde utilise cette astuce",
        "text": [
          "Postgres, MySQL, Kafka et les systèmes de fichiers gardent tous un write-ahead log. Un <b>checkpoint</b> périodique écrit les pages sur disque pour que les vieux enregistrements du log puissent être supprimés.",
          "Le même log peut aussi être envoyé aux réplicas : ils le rejouent pour rester synchronisés."
        ],
        "takeaway": "La durabilité vient du log, pas des fichiers de données.",
        "subs": {
          "wal": "tronqué aux checkpoints"
        },
        "flows": [
          "tx 78",
          "flush"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Une base confirme « enregistré » au client. Qu'est-ce qui doit déjà être sur disque pour que cette promesse survive à un crash ?",
        "options": [
          "Les pages de données mises à jour",
          "L'enregistrement du log pour ce changement",
          "Une sauvegarde complète de la table",
          "Rien, le changement vit en mémoire jusqu'au checkpoint"
        ],
        "why": "L'enregistrement du log est la promesse. Les pages peuvent être reconstruites en le rejouant après un redémarrage."
      },
      {
        "q": "Pourquoi ajouter au log est-il plus rapide que mettre à jour directement les pages de données ?",
        "options": [
          "Le log n'est gardé qu'en RAM",
          "Le log est compressé",
          "C'est une seule écriture séquentielle en fin de fichier au lieu de plusieurs écritures dispersées",
          "Le log saute le fsync"
        ],
        "why": "Les ajouts séquentiels sont bon marché sur n'importe quel disque ; les mises à jour de pages dispersées, non. C'est pourquoi logger d'abord coûte peu."
      }
    ]
  },
  "outbox-pattern": {
    "title": "Le pattern outbox",
    "summary": "Une commande est enregistrée mais le service d'e-mails n'en entend jamais parler ; une table outbox dans la même transaction comble le trou.",
    "nodes": {
      "svc": {
        "label": "Service orders",
        "sub": "checkout"
      },
      "orders": {
        "label": "table orders",
        "sub": "#1042 · 58 $"
      },
      "outbox": {
        "label": "table outbox",
        "sub": "événements à envoyer"
      },
      "broker": {
        "label": "Broker de messages",
        "sub": "topic Kafka"
      },
      "relay": {
        "label": "Relais",
        "sub": "interroge chaque 1 s"
      },
      "email": {
        "label": "Service e-mails",
        "sub": "envoie les reçus"
      }
    },
    "edges": {
      "s-o": "INSERT order",
      "s-b": "publie",
      "b-e": "commande créée",
      "s-x": "INSERT event",
      "x-r": "lignes non envoyées",
      "r-b": "publie"
    },
    "groups": {
      "tx": "une transaction DB"
    },
    "steps": [
      {
        "title": "Enregistrer la commande, puis prévenir tout le monde",
        "text": [
          "Une boutique enregistre la commande #1042 dans sa base, puis publie « commande créée » sur un broker de messages. Le service d'e-mails écoute et envoie le reçu.",
          "Ce sont deux écritures vers deux systèmes différents. On appelle ça un <b>dual write</b>."
        ],
        "metrics": [
          {
            "label": "Commandes / jour",
            "value": "40 000"
          }
        ],
        "flows": [
          "#1042",
          "événement",
          "événement"
        ]
      },
      {
        "title": "Le crash entre les deux",
        "text": [
          "La base valide #1042. Un instant plus tard, le service redémarre pendant un déploiement, avant que l'appel de publication ne s'exécute.",
          "La commande existe, mais le service d'e-mails n'en entend jamais parler. Inversez l'ordre des écritures et vous obtenez le bug inverse : un reçu pour une commande jamais enregistrée."
        ],
        "takeaway": "Aucune transaction ne couvre à la fois une base et un broker.",
        "metrics": [
          {
            "label": "Événements perdus / jour",
            "value": "≈ 12"
          }
        ],
        "flows": [
          "#1042"
        ],
        "callout": "Pas de reçu pour #1042"
      },
      {
        "title": "Écrire l'événement à côté de la commande",
        "text": [
          "Au lieu de publier, le service insère l'événement dans une <b>table outbox</b> de la même base, dans la même transaction que la commande.",
          "Les deux lignes sont validées ensemble, ou aucune. Il ne reste plus de trou où planter."
        ],
        "takeaway": "Une base, une transaction, deux lignes.",
        "subs": {
          "outbox": "1042 · non envoyé"
        },
        "metrics": [
          {
            "label": "Transactions",
            "value": "1"
          }
        ],
        "flows": [
          "#1042",
          "événement"
        ]
      },
      {
        "title": "Un relais s'occupe de publier",
        "text": [
          "Un petit processus <b>relais</b> lit les lignes non envoyées de l'outbox, publie chacune sur le broker, puis la marque envoyée.",
          "Si le broker est en panne, les lignes attendent simplement. L'e-mail arrive quelques secondes en retard au lieu de jamais."
        ],
        "subs": {
          "outbox": "1042 · envoyé"
        },
        "metrics": [
          {
            "label": "Délai",
            "value": "≈ 1 s"
          },
          {
            "label": "Événements perdus",
            "value": "0"
          }
        ],
        "flows": [
          "1042",
          "événement",
          "événement"
        ]
      },
      {
        "title": "Parfois deux fois",
        "text": [
          "Si le relais plante après avoir publié mais avant de marquer la ligne envoyée, il republie l'événement après redémarrage. La livraison est <b>at-least-once</b> (au moins une fois).",
          "Le service d'e-mails garde donc les ids d'événements déjà traités et ignore les répétitions."
        ],
        "takeaway": "Outbox + consommateur idempotent = un seul e-mail.",
        "flows": [
          "1042",
          "1042 encore"
        ],
        "callout": "1042 déjà vu, on ignore"
      },
      {
        "title": "Le pattern complet",
        "text": [
          "Écrivez données et événement dans une transaction ; laissez un relais sortir l'événement. Certaines équipes remplacent le relais par polling par du <b>change data capture</b>, qui suit plutôt le log de la base."
        ],
        "takeaway": "N'écrivez jamais dans deux systèmes à la fois ; écrivez une fois, puis relayez.",
        "flows": [
          "événement",
          "événement",
          "événement",
          "événement"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un service met à jour l'abonnement d'un utilisateur dans Postgres et doit prévenir la facturation via RabbitMQ. Avec le pattern outbox, que se passe-t-il dans la transaction de base ?",
        "options": [
          "Mettre à jour l'abonnement et publier sur RabbitMQ",
          "Mettre à jour l'abonnement et insérer une ligne « abonnement changé » dans une table outbox",
          "Seulement mettre à jour l'abonnement ; la facturation interroge la table users",
          "Publier d'abord, puis mettre à jour l'abonnement si la publication a réussi"
        ],
        "why": "Seules les choses d'une même base peuvent être validées de façon atomique, donc l'événement y est stocké comme une ligne. Un relais le publie ensuite."
      },
      {
        "q": "Le relais peut publier un événement deux fois. Qu'est-ce qui rend ça inoffensif ?",
        "options": [
          "Les consommateurs ignorent les ids d'événements déjà traités",
          "Le broker supprime automatiquement les doublons",
          "Faire tourner deux relais au lieu d'un",
          "Rendre la table outbox en lecture seule"
        ],
        "why": "L'outbox donne une livraison at-least-once. Des consommateurs idempotents en font un effet qui n'a lieu qu'une fois."
      }
    ]
  },
  "saga": {
    "title": "Sagas : annuler au lieu de rollback",
    "summary": "Une réservation de voyage touche les services vol, hôtel et voiture ; quand la voiture échoue, la saga annule l'hôtel et le vol.",
    "nodes": {
      "orch": {
        "label": "Service voyage",
        "sub": "réserve tout le voyage"
      },
      "flight": {
        "label": "Service vols",
        "sub": "sa propre base"
      },
      "hotel": {
        "label": "Service hôtels",
        "sub": "sa propre base"
      },
      "car": {
        "label": "Service voitures",
        "sub": "sa propre base"
      },
      "log": {
        "label": "Log de saga",
        "sub": "vol ✓ hôtel ✓ voiture ✗ → annuler"
      }
    },
    "edges": {
      "o-f": "réserve",
      "o-h": "réserve",
      "o-c": "réserve",
      "o-l": "enregistre"
    },
    "steps": [
      {
        "title": "Un voyage, trois bases",
        "text": [
          "Un voyageur réserve un voyage à 1 240 $ : vol, hôtel et voiture de location. Chacun est un service séparé avec sa propre base.",
          "Une <b>transaction distribuée</b> sur les trois garderait des verrous dans chacun pendant qu'ils s'attendent les uns les autres : lent et fragile."
        ],
        "metrics": [
          {
            "label": "Voyage",
            "value": "1 240 $"
          },
          {
            "label": "Services",
            "value": "3"
          }
        ]
      },
      {
        "title": "Étape 1 : réserver le vol",
        "text": [
          "Une <b>saga</b> découpe le voyage en étapes locales. Chaque étape est validée tout de suite dans son propre service.",
          "Le service vols bloque le siège 14C et valide. Cette partie est désormais réelle."
        ],
        "subs": {
          "flight": "siège 14C · 620 $"
        },
        "flows": [
          "réserve",
          "OK"
        ]
      },
      {
        "title": "Étape 2 : réserver l'hôtel",
        "text": [
          "Ensuite, le service hôtels réserve deux nuits dans sa propre <b>transaction locale</b> et valide aussi.",
          "Deux étapes sur trois sont faites, et les deux sont déjà écrites dans leurs bases. Il n'y a plus rien à « rollback » au sens habituel."
        ],
        "subs": {
          "hotel": "2 nuits · 380 $"
        },
        "metrics": [
          {
            "label": "Validé",
            "value": "1 000 $"
          }
        ],
        "flows": [
          "réserve",
          "OK"
        ]
      },
      {
        "title": "L'étape 3 échoue : plus de voitures",
        "text": [
          "Le service voitures répond : complet. Le voyage ne peut pas avoir lieu, et pourtant le voyageur détient déjà un vol et un hôtel qu'il n'utilisera pas. C'est un <b>échec partiel</b>."
        ],
        "subs": {
          "car": "0 voiture le 3 mai"
        },
        "metrics": [
          {
            "label": "Validé",
            "value": "1 000 $"
          }
        ],
        "flows": [
          "réserve",
          "complet"
        ],
        "callout": "409 : aucune voiture disponible"
      },
      {
        "title": "Annuler par compensations",
        "text": [
          "Chaque étape a une <b>action de compensation</b> : une étape inverse qui annule son effet. La saga les exécute dans l'ordre inverse : annuler l'hôtel, puis annuler le vol.",
          "Les données n'ont jamais été rollbackées ; elles ont été annulées par de nouvelles écritures."
        ],
        "takeaway": "Une saga ne fait pas de rollback ; elle compense.",
        "subs": {
          "hotel": "annulé · remboursé",
          "flight": "annulé · remboursé"
        },
        "labels": {
          "o-h": "annule",
          "o-f": "annule"
        },
        "metrics": [
          {
            "label": "Validé",
            "value": "0 $"
          }
        ],
        "flows": [
          "annule",
          "annule"
        ]
      },
      {
        "title": "Se souvenir où on en est",
        "text": [
          "Le service voyage écrit chaque étape dans un log de saga : s'il plante en cours de route, il peut reprendre ou compenser après redémarrage. Un coordinateur central de ce type s'appelle l'<b>orchestration</b>.",
          "Les compensations doivent pouvoir être relancées sans danger, et certains effets (un e-mail déjà envoyé) ne peuvent qu'être suivis d'excuses."
        ],
        "takeaway": "Chaque étape : la faire, l'enregistrer, savoir l'annuler.",
        "metrics": [
          {
            "label": "État final",
            "value": "rien de réservé"
          }
        ],
        "flows": [
          "hôtel annulé",
          "vol annulé"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Une saga de commande a réservé du stock, puis le débit de la carte a échoué. Que doit-il se passer ensuite ?",
        "options": [
          "Rollback de la base de stock jusqu'au moment précédant la commande",
          "Exécuter la compensation : libérer le stock réservé",
          "Réessayer le débit indéfiniment jusqu'à ce qu'il marche",
          "Laisser le stock réservé ; un job de nuit le remarquera"
        ],
        "why": "Les étapes précédentes sont déjà validées. Une saga les annule par des actions de compensation explicites, dans l'ordre inverse."
      },
      {
        "q": "Pourquoi les sagas ont-elles besoin de compensations idempotentes ?",
        "options": [
          "Pour qu'elles s'exécutent plus vite",
          "Parce que le coordinateur peut renvoyer une annulation après un crash ou un timeout",
          "Parce que les bases interdisent de supprimer des lignes",
          "Pour que deux sagas puissent partager un log"
        ],
        "why": "Après un crash, le coordinateur ne peut pas savoir si son annulation est arrivée, donc il la renvoie. L'exécuter deux fois doit avoir le même effet qu'une seule."
      }
    ]
  }
});
