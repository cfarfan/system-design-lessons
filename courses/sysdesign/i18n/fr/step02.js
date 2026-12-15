// Français: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "lb-algorithms": {
    "title": "Répartir la charge",
    "summary": "Un load balancer répartit les requêtes sur trois serveurs ; le round-robin marche jusqu'à ce qu'un serveur se retrouve coincé avec des rapports lents, et least connections règle le problème.",
    "nodes": {
      "users": {
        "label": "Utilisateurs",
        "sub": "900 requêtes/s"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "une adresse"
      },
      "s1": {
        "label": "Serveur 1",
        "sub": "inactif"
      },
      "s2": {
        "label": "Serveur 2",
        "sub": "inactif"
      },
      "s3": {
        "label": "Serveur 3",
        "sub": "inactif"
      }
    },
    "edges": {
      "u-l": "requêtes"
    },
    "steps": [
      {
        "title": "Trois serveurs derrière une adresse",
        "text": [
          "Un seul serveur ne suit plus, alors vous en faites tourner trois copies identiques. Les utilisateurs appellent toujours une seule adresse : le <b>load balancer</b>.",
          "Il reçoit chaque requête et lui choisit un serveur."
        ],
        "metrics": [
          {
            "label": "Trafic",
            "value": "900 / s"
          },
          {
            "label": "Serveurs",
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
        "title": "Round-robin : chacun son tour",
        "text": [
          "La règle la plus simple est le <b>round-robin</b> : requête 1 au serveur 1, requête 2 au serveur 2, requête 3 au serveur 3, puis on recommence.",
          "Quand chaque requête coûte à peu près pareil, chaque serveur reçoit un tiers équitable."
        ],
        "subs": {
          "lb": "round-robin",
          "s1": "300/s · CPU 40%",
          "s2": "300/s · CPU 40%",
          "s3": "300/s · CPU 40%"
        },
        "metrics": [
          {
            "label": "Par serveur",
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
        "title": "Toutes les requêtes ne coûtent pas pareil",
        "text": [
          "Certaines requêtes construisent un rapport de ventes et prennent 5 secondes ; la plupart prennent 20 ms. Quelques rapports s'empilent sur le serveur 2.",
          "Le round-robin compte les tours, pas le <b>travail</b> : il continue de donner au serveur 2 son tiers des nouvelles requêtes alors qu'il se noie."
        ],
        "subs": {
          "s1": "3 en cours · CPU 35%",
          "s2": "12 en cours · CPU 98%",
          "s3": "4 en cours · CPU 40%"
        },
        "metrics": [
          {
            "label": "p99 (1% le plus lent)",
            "value": "4 s"
          }
        ],
        "flows": [
          "rapport",
          "tour suivant",
          null,
          null
        ]
      },
      {
        "title": "Least connections : le moins occupé",
        "text": [
          "Avec <b>least connections</b>, le load balancer suit combien de requêtes chaque serveur traite encore et envoie la suivante au plus petit compte.",
          "Le serveur 2 ne reçoit rien de nouveau tant qu'il n'a pas rattrapé son retard."
        ],
        "takeaway": "Le round-robin compte les tours ; least connections compte le travail en cours.",
        "subs": {
          "lb": "least connections"
        },
        "metrics": [
          {
            "label": "p99 (1% le plus lent)",
            "value": "400 ms"
          }
        ],
        "flows": [
          "suivante",
          "suivante",
          null
        ],
        "callout": "en cours : s1 3 · s2 12 · s3 4"
      },
      {
        "title": "Le serveur 2 se rattrape et revient",
        "text": [
          "Les rapports se terminent, le compte du serveur 2 baisse, et il recommence à recevoir des requêtes. La règle <b>s'adapte</b> toute seule.",
          "Utilisez le round-robin quand les requêtes coûtent pareil ; least connections quand elles varient beaucoup."
        ],
        "takeaway": "Choisissez l'algorithme selon l'écart de coût entre les requêtes.",
        "subs": {
          "s1": "4 en cours · CPU 45%",
          "s2": "3 en cours · CPU 40%",
          "s3": "4 en cours · CPU 45%"
        },
        "metrics": [
          {
            "label": "p99 (1% le plus lent)",
            "value": "350 ms"
          },
          {
            "label": "Charge serveurs",
            "value": "équilibrée"
          }
        ],
        "flows": [
          "suivante",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un service de transcodage vidéo reçoit des jobs qui durent de 2 secondes à 10 minutes. Quelle règle de load balancing convient le mieux ?",
        "options": [
          "Round-robin",
          "Least connections",
          "Aléatoire",
          "Toujours le premier serveur"
        ],
        "why": "Quand le coût des jobs varie beaucoup, envoyer le travail au serveur qui a le moins de jobs en cours évite d'empiler les longs jobs sur une machine."
      },
      {
        "q": "Pourquoi le round-robin marche-t-il bien pour une API simple en lecture seule où chaque appel prend ~10 ms ?",
        "options": [
          "Parce que des requêtes de même coût se répartissent uniformément quand les serveurs passent à tour de rôle",
          "Parce que le round-robin connaît le CPU de chaque serveur",
          "Parce qu'il envoie chaque utilisateur au même serveur"
        ],
        "why": "Le round-robin ignore la charge ; ce n'est pas grave quand chaque requête coûte à peu près pareil, car des tours égaux font un travail égal."
      }
    ]
  },
  "health-checks": {
    "title": "Les health checks écartent les serveurs morts",
    "summary": "Un load balancer interroge chaque serveur toutes les 5 secondes ; un serveur qui rate 3 checks d'affilée ne reçoit plus de trafic jusqu'à ce qu'il soit de nouveau sain.",
    "nodes": {
      "users": {
        "label": "Utilisateurs",
        "sub": "trafic régulier"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "vérifie toutes les 5 s"
      },
      "s1": {
        "label": "Serveur 1",
        "sub": "sain"
      },
      "s2": {
        "label": "Serveur 2",
        "sub": "sain"
      },
      "s3": {
        "label": "Serveur 3",
        "sub": "sain"
      },
      "rule": {
        "label": "Règle",
        "sub": "3 échecs → dehors · 2 succès → retour"
      }
    },
    "edges": {
      "u-l": "requêtes",
      "h-2": "/health"
    },
    "steps": [
      {
        "title": "Et si un serveur meurt ?",
        "text": [
          "Un load balancer répartit les requêtes sur trois serveurs. Mais les serveurs plantent, manquent de mémoire ou se figent.",
          "Un load balancer qui ne vérifie jamais est <b>aveugle</b> : il continue d'envoyer un tiers des utilisateurs vers une machine morte."
        ],
        "metrics": [
          {
            "label": "Sains",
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
        "title": "Un ping toutes les 5 secondes",
        "text": [
          "Toutes les 5 secondes, le load balancer appelle <code>/health</code> sur chaque serveur. Un « 200 OK » rapide veut dire vivant et prêt.",
          "Ce <b>health check</b> régulier est un battement de cœur : le silence signale un problème."
        ],
        "metrics": [
          {
            "label": "Check toutes les",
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
        "title": "Le serveur 2 ne répond plus",
        "text": [
          "Le serveur 2 manque de mémoire. Ses checks expirent : un échec, deux, trois. Une seule réponse lente ne suffit pas pour agir ; trois d'affilée franchissent le <b>seuil</b>.",
          "Pendant ce temps, sa part des requêtes utilisateur échoue."
        ],
        "subs": {
          "s2": "pas de réponse · 3 échecs"
        },
        "metrics": [
          {
            "label": "Temps de détection",
            "value": "15 s"
          },
          {
            "label": "Requêtes en échec",
            "value": "1 sur 3"
          }
        ],
        "flows": [
          "ping",
          "req"
        ],
        "callout": "expiré, expiré, expiré"
      },
      {
        "title": "Hors rotation",
        "text": [
          "Le load balancer marque le serveur 2 comme malade et le met <b>hors rotation</b>. Toutes les nouvelles requêtes vont aux serveurs 1 et 3.",
          "Il continue de pinger le serveur 2 en arrière-plan, en attendant son retour."
        ],
        "takeaway": "Les utilisateurs ne voient plus d'erreurs une fois le serveur mort hors rotation.",
        "subs": {
          "s2": "hors rotation"
        },
        "metrics": [
          {
            "label": "Sains",
            "value": "2 / 3"
          },
          {
            "label": "Requêtes en échec",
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
        "title": "De retour une fois sain",
        "text": [
          "Le serveur 2 redémarre et réussit deux checks d'affilée. Le load balancer le réintègre et le trafic <b>se rétablit</b> sur trois serveurs, sans réveiller un ingénieur à 3 h du matin."
        ],
        "takeaway": "Vérifiez souvent, agissez après quelques échecs, et laissez les serveurs sains revenir d'eux-mêmes.",
        "subs": {
          "s2": "de nouveau sain"
        },
        "metrics": [
          {
            "label": "Sains",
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
        "q": "Les checks tournent toutes les 10 s et un serveur est retiré après 3 échecs. Combien de temps, environ, les utilisateurs peuvent-ils tomber sur un serveur mort ?",
        "options": [
          "Environ 1 seconde",
          "Environ 30 secondes",
          "Environ 10 minutes",
          "Jamais : le retrait est instantané"
        ],
        "why": "Temps de détection ≈ intervalle des checks × échecs requis : 10 s × 3 = 30 s."
      },
      {
        "q": "Pourquoi ne pas retirer un serveur après un seul check raté ?",
        "options": [
          "Cela consommerait trop de bande passante",
          "Une réponse lente peut être un simple accroc ; retirer au premier échec fait osciller les serveurs entre dedans et dehors",
          "Les load balancers ne savent compter que jusqu'à trois"
        ],
        "why": "Un seuil de quelques échecs filtre les petits ratés : un serveur sain n'est pas exclu pour une seule réponse lente."
      }
    ]
  },
  "api-gateway": {
    "title": "Une seule porte d'entrée : l'API gateway",
    "summary": "Une app mobile appelle trois services ; une API gateway vérifie les connexions, limite les abus et route chaque appel en un seul endroit, pour que les services restent simples.",
    "nodes": {
      "app": {
        "label": "App mobile",
        "sub": "un des 2M téléphones"
      },
      "gw": {
        "label": "API gateway",
        "sub": "api.shop.com",
        "tag": "gateway"
      },
      "users": {
        "label": "Service users",
        "sub": "auth · limites · logique"
      },
      "orders": {
        "label": "Service orders",
        "sub": "auth · limites · logique"
      },
      "pay": {
        "label": "Service payments",
        "sub": "auth · limites · logique"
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
        "title": "Trois services, trois portes d'entrée",
        "text": [
          "Une app de shopping parle à trois services backend. Chacun est exposé sur internet, donc chacun doit vérifier les connexions, bloquer les abus et journaliser les appels.",
          "C'est le même code <b>transverse</b> écrit trois fois, de trois façons légèrement différentes."
        ],
        "metrics": [
          {
            "label": "Copies du code d'auth",
            "value": "3"
          },
          {
            "label": "Adresses publiques",
            "value": "3"
          }
        ],
        "flows": [
          "appel",
          "appel",
          "appel"
        ]
      },
      {
        "title": "Mettre une seule porte devant",
        "text": [
          "Une <b>API gateway</b> devient la seule adresse publique. Chaque appel de l'app passe d'abord par elle.",
          "Les services passent derrière, dans le réseau privé, et ne gardent que leur propre logique métier."
        ],
        "subs": {
          "users": "logique seule",
          "orders": "logique seule",
          "pay": "logique seule"
        },
        "metrics": [
          {
            "label": "Copies du code d'auth",
            "value": "1"
          },
          {
            "label": "Adresses publiques",
            "value": "1"
          }
        ],
        "flows": [
          "GET /orders",
          "GET /orders"
        ]
      },
      {
        "title": "Vérifier la connexion une seule fois",
        "text": [
          "Un appel arrive avec un token expiré. La gateway le vérifie et répond « 401 » immédiatement : c'est l'<b>authentification</b> en bordure.",
          "Le service orders ne voit jamais le mauvais appel et n'a jamais besoin de son propre code de connexion."
        ],
        "flows": [
          "vieux token",
          "401"
        ],
        "callout": "401 : token expiré"
      },
      {
        "title": "Limiter la cadence d'un client",
        "text": [
          "Une version boguée de l'app réessaie en boucle, 500 appels par minute. La gateway en autorise 100 par minute et par utilisateur et refuse le reste. C'est un <b>rate limit</b>.",
          "Les services restent calmes, quoi que fasse un client."
        ],
        "metrics": [
          {
            "label": "Limite",
            "value": "100 / min"
          },
          {
            "label": "Appels bloqués",
            "value": "400 / min"
          }
        ],
        "flows": [
          "appel n°101",
          "429",
          "appel n°7"
        ],
        "callout": "429 : plus de 100 appels/min"
      },
      {
        "title": "Router chaque chemin vers son service",
        "text": [
          "Les appels valides sont transmis selon le chemin : <code>/users</code>, <code>/orders</code>, <code>/payments</code>. Cette table de <b>routage</b> vit en un seul endroit : vous pouvez découper ou déplacer un service sans changer l'app."
        ],
        "takeaway": "Une seule porte d'entrée fait l'auth, les limites et le routage une fois ; les services ne gardent que leur logique.",
        "flows": [
          "appels",
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Votre équipe ajoute un quatrième service, « reviews ». Avec une API gateway en place, que faut-il changer dans l'app mobile ?",
        "options": [
          "Il lui faut l'adresse du nouveau service et son propre flux de connexion",
          "Rien de neuf : elle appelle /reviews sur la même adresse de gateway",
          "Il faut la réécrire pour parler à quatre serveurs"
        ],
        "why": "Les clients ne connaissent que la gateway ; y ajouter une route expose le nouveau service sans nouvelle adresse ni code d'auth dans l'app."
      },
      {
        "q": "Quelle tâche n'a PAS sa place dans une API gateway ?",
        "options": [
          "Vérifier les tokens d'accès",
          "Le rate limiting par utilisateur",
          "Router /orders vers le service orders",
          "Calculer la taxe d'une commande"
        ],
        "why": "Les gateways gèrent les préoccupations transverses ; les règles métier comme la taxe restent dans le service qui les possède."
      }
    ]
  }
});
