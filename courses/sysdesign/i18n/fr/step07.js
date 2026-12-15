// Français: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "token-bucket": {
    "title": "Rate limiting par token bucket",
    "summary": "Un seau de 10 jetons rechargé à 5 par seconde laisse un client faire une petite rafale, puis le tient à 5 requêtes par seconde.",
    "nodes": {
      "cl": {
        "label": "App cliente",
        "sub": "une clé d'API"
      },
      "lim": {
        "label": "Rate limiter",
        "sub": "à la gateway"
      },
      "api": {
        "label": "API Orders",
        "sub": "le vrai travail"
      },
      "refill": {
        "label": "Recharge",
        "sub": "+5 jetons/s"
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
        "label": "Rafale ≤ 10 · moyenne ≤ 5/s",
        "sub": "taille du seau · recharge"
      }
    },
    "edges": {
      "c-l": "requête",
      "l-a": "autorisée",
      "take": "prend 1",
      "fill": "ajoute"
    },
    "groups": {
      "g-bucket": "Seau · max 10"
    },
    "steps": [
      {
        "title": "Un seau par client",
        "text": [
          "Une API publique donne à chaque client un <b>token bucket</b> : jusqu'à 10 jetons, rechargés à 5 par seconde. Il démarre plein.",
          "Le limiter vérifie le seau avant que la moindre requête n'atteigne la vraie API."
        ],
        "metrics": [
          {
            "label": "Jetons",
            "value": "10 / 10"
          },
          {
            "label": "Recharge",
            "value": "5/s"
          }
        ]
      },
      {
        "title": "Chaque requête dépense un jeton",
        "text": [
          "Une requête arrive. Le limiter prend un jeton dans le seau et laisse passer la requête. Il reste neuf jetons.",
          "Pas de compteur partagé par seconde, pas d'horloge à aligner : juste « y a-t-il un jeton ? »"
        ],
        "metrics": [
          {
            "label": "Jetons",
            "value": "9 / 10"
          }
        ],
        "flows": [
          "req",
          "jeton",
          "ok"
        ]
      },
      {
        "title": "Une rafale de 20 vide le seau",
        "text": [
          "Un script bogué envoie maintenant 20 requêtes au même instant. Les 10 premières trouvent chacune un jeton et passent. C'est la tolérance de <b>rafale</b> (burst) : les pics courts sont acceptés."
        ],
        "metrics": [
          {
            "label": "Jetons",
            "value": "0 / 10"
          },
          {
            "label": "Passées",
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
        "title": "Seau vide : 429",
        "text": [
          "Les 10 autres requêtes trouvent le seau vide. Le limiter répond aussitôt <code>429 Too Many Requests</code>, et l'API Orders ne les voit jamais. Le client apprend quand réessayer."
        ],
        "takeaway": "Pas de jeton, pas de requête : rejetée avant de coûter quoi que ce soit.",
        "metrics": [
          {
            "label": "Jetons",
            "value": "0 / 10"
          },
          {
            "label": "Rejetées",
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
        "title": "Une seconde plus tard : 5 jetons de retour",
        "text": [
          "Le seau <b>se recharge</b> à un rythme constant de 5 jetons par seconde, jamais au-delà de 10. Après une seconde, 5 nouvelles tentatives peuvent passer ; après deux secondes, le seau est de nouveau plein."
        ],
        "metrics": [
          {
            "label": "Jetons",
            "value": "5 / 10"
          },
          {
            "label": "Plein dans",
            "value": "1 s"
          }
        ],
        "flows": [
          "+5"
        ]
      },
      {
        "title": "Deux chiffres, deux promesses",
        "text": [
          "La taille du seau fixe la rafale maximale ; le rythme de recharge fixe la moyenne sur la durée. Un client qui reste à 5 requêtes par seconde ne voit jamais de 429. Un client qui inonde en fait passer 10, puis 5 par seconde."
        ],
        "takeaway": "Token bucket : capacité = rafale permise, recharge = moyenne permise.",
        "metrics": [
          {
            "label": "Rafale",
            "value": "10"
          },
          {
            "label": "Soutenu",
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
        "q": "Un seau contient 100 jetons et se recharge de 10 par seconde. Un client est resté inactif une minute, puis envoie 150 requêtes d'un coup. Combien passent immédiatement ?",
        "options": [
          "10",
          "100",
          "150",
          "600"
        ],
        "why": "Le seau ne contient jamais plus que sa capacité, quelle que soit la durée d'attente. 100 passent ; les autres reçoivent un 429 jusqu'à la recharge."
      },
      {
        "q": "Vous voulez autoriser 1 000 requêtes par minute en moyenne mais empêcher un client de les envoyer toutes dans la première seconde. Que réglez-vous ?",
        "options": [
          "Augmenter le rythme de recharge",
          "Réduire la capacité du seau, garder le rythme de recharge",
          "Supprimer le seau et compter par minute",
          "Ajouter des serveurs d'API"
        ],
        "why": "La capacité plafonne la rafale ; la recharge fixe la moyenne. Un seau plus petit avec la même recharge garde la moyenne et limite les pics."
      }
    ]
  },
  "circuit-breaker": {
    "title": "Circuit breaker",
    "summary": "Un prestataire de paiement lent bloque tous les threads du checkout avec des timeouts de 5 s, jusqu'à ce qu'un breaker arrête de l'appeler et échoue vite.",
    "nodes": {
      "ck": {
        "label": "Service checkout",
        "sub": "gère les commandes"
      },
      "th": {
        "label": "Pool de threads",
        "sub": "15 / 200 occupés"
      },
      "br": {
        "label": "Circuit breaker",
        "sub": "CLOSED · appels passent"
      },
      "pv": {
        "label": "Prestataire paiement",
        "sub": "répond en 300 ms"
      },
      "fb": {
        "label": "Fallback",
        "sub": "« Paiement en attente, on vous enverra un e-mail »"
      }
    },
    "edges": {
      "ck-pv": "débit",
      "ck-br": "débit",
      "br-pv": "appel"
    },
    "steps": [
      {
        "title": "Une dépendance en bonne santé",
        "text": [
          "Le checkout d'une boutique en ligne appelle un prestataire de paiement externe pour chaque commande. Un jour normal, il répond en 300 ms, et seuls 15 des 200 threads de requête sont occupés à la fois."
        ],
        "metrics": [
          {
            "label": "Prestataire",
            "value": "300 ms"
          },
          {
            "label": "Threads occupés",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "débit",
          "ok"
        ]
      },
      {
        "title": "Le prestataire ralentit, et vous entraîne avec lui",
        "text": [
          "Le prestataire a un mauvais jour : les appels pendent maintenant jusqu'à votre timeout de 5 s. Chaque appel en attente garde un thread, donc en quelques secondes les 200 sont bloqués. Même les pages sans paiement ne se chargent plus.",
          "Une seule dépendance lente a fait tomber toute la boutique : une <b>panne en cascade</b>."
        ],
        "subs": {
          "pv": "pend jusqu'au timeout 5 s",
          "th": "200 / 200 occupés"
        },
        "metrics": [
          {
            "label": "Prestataire",
            "value": "timeout 5 s"
          },
          {
            "label": "Threads occupés",
            "value": "200 / 200"
          }
        ],
        "flows": [
          "débit",
          "timeout 5 s"
        ]
      },
      {
        "title": "Mettre un breaker sur le chemin",
        "text": [
          "Enveloppez l'appel dans un <b>circuit breaker</b>. Il compte les résultats récents. Après 5 échecs d'affilée, il se déclenche : l'état passe de CLOSED à OPEN, comme un fusible chez vous."
        ],
        "takeaway": "Le breaker surveille les échecs et se déclenche avant que les threads ne s'épuisent.",
        "subs": {
          "br": "5 échecs → OPEN"
        },
        "metrics": [
          {
            "label": "Échecs d'affilée",
            "value": "5 / 5"
          }
        ],
        "flows": [
          "échec"
        ]
      },
      {
        "title": "Open : échouer vite, sans même appeler",
        "text": [
          "En état OPEN, le breaker rejette les appels de paiement en 1 ms sans toucher le prestataire. Le checkout affiche un <b>fallback</b> : la commande est enregistrée « paiement en attente » et relancée plus tard. Les threads sont de nouveau libres, et le reste de la boutique fonctionne."
        ],
        "subs": {
          "br": "OPEN · rejette en 1 ms",
          "th": "12 / 200 occupés"
        },
        "metrics": [
          {
            "label": "Temps de réponse",
            "value": "1 ms"
          },
          {
            "label": "Threads occupés",
            "value": "12 / 200"
          }
        ],
        "flows": [
          "débit",
          "échec rapide"
        ]
      },
      {
        "title": "Half-open : envoyer une requête de test",
        "text": [
          "Au bout de 30 s, le breaker passe en <b>HALF-OPEN</b> et laisse passer un seul appel d'essai. Tous les autres reçoivent toujours l'échec rapide. Si l'essai échoue, le breaker se rouvre pour 30 s de plus."
        ],
        "subs": {
          "br": "HALF-OPEN · 1 essai",
          "pv": "répond en 300 ms"
        },
        "metrics": [
          {
            "label": "Ouvert pendant",
            "value": "30 s"
          }
        ],
        "flows": [
          "essai",
          "300 ms ok"
        ],
        "callout": "Attendre 30 s, puis tenter un seul appel"
      },
      {
        "title": "De nouveau sain : refermer le circuit",
        "text": [
          "L'essai a réussi : le breaker se referme et le trafic reprend normalement. La boutique a survécu à la panne avec des erreurs rapides au lieu d'un site figé, et s'est rétablie sans que personne ne touche un interrupteur."
        ],
        "takeaway": "Closed → open sur échecs → half-open après une pause → closed quand un essai marche.",
        "subs": {
          "br": "CLOSED · appels passent",
          "th": "15 / 200 occupés"
        },
        "metrics": [
          {
            "label": "Prestataire",
            "value": "300 ms"
          },
          {
            "label": "Threads occupés",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "débit",
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Votre service de recommandations commence à expirer. Les pages produit l'attendent et tout le site ralentit. Que fait un circuit breaker sur cet appel ?",
        "options": [
          "Il rend le service de recommandations plus rapide",
          "Il réessaie chaque appel 3 fois pour qu'il finisse par réussir",
          "Il arrête de l'appeler un moment et affiche les pages sans recommandations",
          "Il redémarre le service de recommandations"
        ],
        "why": "Un breaker ne peut pas réparer la dépendance ; il limite les dégâts en échouant vite et en vous laissant servir un fallback."
      },
      {
        "q": "Pourquoi le breaker ne laisse-t-il passer qu'UNE requête en état half-open ?",
        "options": [
          "Pour tester le rétablissement sans inonder un service peut-être encore malade",
          "Parce que le prestataire n'accepte qu'une requête",
          "Pour économiser sur les appels d'API",
          "Parce que half-open veut dire la moitié du trafic"
        ],
        "why": "Un service en difficulté peut être remis à terre par une vague complète de trafic. Une seule sonde dit s'il est sûr de rouvrir les vannes."
      }
    ]
  },
  "idempotency-keys": {
    "title": "Les clés d'idempotence rendent les retries sûrs",
    "summary": "Un paiement de 49 $ réussit mais la réponse se perd ; l'app réessaie, et une clé garantit que la carte n'est débitée qu'une fois.",
    "nodes": {
      "app": {
        "label": "App de shopping",
        "sub": "dans un train"
      },
      "api": {
        "label": "API Payments",
        "sub": "votre serveur"
      },
      "card": {
        "label": "Réseau de cartes",
        "sub": "déplace l'argent"
      },
      "ks": {
        "label": "Store de clés",
        "sub": "clé → résultat enregistré"
      },
      "rule": {
        "label": "Même clé → même réponse",
        "sub": "clés gardées 24 h"
      }
    },
    "edges": {
      "a-p": "payer 49 $",
      "p-c": "débit",
      "p-k": "clé ?"
    },
    "steps": [
      {
        "title": "Le paiement passe, la réponse se perd",
        "text": [
          "Vous appuyez sur « Payer 49 $ » dans un train. Le serveur débite la carte avec succès, mais le train entre dans un tunnel et la réponse n'atteint jamais votre téléphone. L'app ne voit qu'un <b>timeout</b>.",
          "A-t-elle payé ou non ? L'app ne peut pas le savoir."
        ],
        "metrics": [
          {
            "label": "Débité",
            "value": "49 $"
          }
        ],
        "flows": [
          "49 $",
          "débit",
          "ok",
          "perdue"
        ],
        "callout": "La requête a expiré. Réessayer ?"
      },
      {
        "title": "Un retry à l'aveugle débite deux fois",
        "text": [
          "L'app fait ce qui semble raisonnable et réessaie. Le serveur voit ce qui ressemble à un tout nouveau paiement et débite à nouveau la carte. Le client paie 98 $ pour une seule commande et appelle le support."
        ],
        "takeaway": "Le réseau échoue après que le travail est fait, donc les retries sont inévitables.",
        "metrics": [
          {
            "label": "Débité",
            "value": "98 $"
          }
        ],
        "flows": [
          "retry 49 $",
          "débit"
        ]
      },
      {
        "title": "Envoyer une clé avec la requête",
        "text": [
          "La solution : quand vous appuyez sur Payer, l'app crée une <b>clé d'idempotence</b> aléatoire pour cet achat et l'envoie à chaque tentative. Le serveur cherche d'abord la clé. Clé nouvelle : débiter la carte et enregistrer le résultat sous cette clé."
        ],
        "subs": {
          "ks": "7f3a → débité 49 $"
        },
        "metrics": [
          {
            "label": "Débité",
            "value": "49 $"
          }
        ],
        "flows": [
          "clé 7f3a",
          "nouvelle ?",
          "débit",
          "enregistre"
        ],
        "callout": "Idempotency-Key: 7f3a…"
      },
      {
        "title": "Le retry trouve la clé",
        "text": [
          "La réponse se perd encore, donc l'app réessaie avec la même clé. Le serveur trouve 7f3a dans le store et renvoie la réponse enregistrée. Il n'appelle jamais le réseau de cartes : le client paie toujours 49 $, une seule fois."
        ],
        "takeaway": "Même clé, même résultat : un retry devient une rediffusion sans danger.",
        "metrics": [
          {
            "label": "Débité",
            "value": "49 $"
          },
          {
            "label": "Appels carte",
            "value": "1"
          }
        ],
        "flows": [
          "retry 7f3a",
          "recherche",
          "trouvée",
          "payé 49 $"
        ]
      },
      {
        "title": "Réessayez librement",
        "text": [
          "L'app peut maintenant réessayer autant qu'elle veut. Les clés vivent 24 heures, assez pour n'importe quel retry. Une opération qui donne le même résultat quel que soit le nombre d'exécutions est <b>idempotente</b>."
        ],
        "metrics": [
          {
            "label": "Retries",
            "value": "3"
          },
          {
            "label": "Débité",
            "value": "49 $"
          }
        ],
        "flows": [
          "retry",
          "payé 49 $"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Où la clé d'idempotence doit-elle être créée ?",
        "options": [
          "Sur le serveur, pour chaque requête reçue",
          "Sur le client, une fois par action de l'utilisateur, réutilisée à chaque retry",
          "Sur le client, nouvelle à chaque retry",
          "Par le réseau de cartes"
        ],
        "why": "La clé doit identifier l'intention (« cet achat ») : le client la crée une fois et renvoie la même à chaque retry."
      },
      {
        "q": "Quelle requête est déjà idempotente sans aucune clé ?",
        "options": [
          "POST /charge amount=49",
          "PUT /users/42/email = \"a@b.com\"",
          "POST /orders",
          "POST /counter/increment"
        ],
        "why": "Donner deux fois la même valeur laisse le même état. Créer, débiter ou incrémenter change l'état à chaque appel."
      }
    ]
  }
});
