// Français: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "polling-vs-push": {
    "title": "Polling, long polling et WebSockets",
    "summary": "Une app de chat doit afficher le message de Ben sur le téléphone d'Ana ; comparez demander toutes les 2 s, attendre en ligne et garder un socket ouvert.",
    "nodes": {
      "ana": {
        "label": "Téléphone d'Ana",
        "sub": "chat ouvert"
      },
      "srv": {
        "label": "Serveur de chat",
        "sub": "garde les nouveaux messages"
      },
      "ben": {
        "label": "Ben",
        "sub": "écrit « j'arrive »"
      },
      "pick": {
        "label": "Lequel choisir ?",
        "sub": "rares mises à jour : polling · fils : SSE · chat : WebSocket"
      }
    },
    "edges": {
      "b-s": "envoi",
      "ask": "du nouveau ?",
      "ans": "rien",
      "ws": "WebSocket"
    },
    "steps": [
      {
        "title": "Le serveur sait, le téléphone non",
        "text": [
          "Ben envoie « j'arrive » à Ana. Le message atteint le serveur de chat. Le téléphone d'Ana n'en sait encore rien.",
          "Le HTTP de base ne permet qu'au client de demander. Alors comment une nouvelle va-t-elle du serveur au client ? C'est le problème du <b>push</b>."
        ],
        "metrics": [
          {
            "label": "En ligne",
            "value": "1M"
          }
        ],
        "flows": [
          "msg"
        ]
      },
      {
        "title": "Polling : demander toutes les 2 secondes",
        "text": [
          "Avec le <b>polling</b>, le téléphone demande « du nouveau ? » toutes les 2 s. Presque chaque réponse est « rien ».",
          "Cela fait 30 requêtes par minute et par utilisateur, chacune avec tous ses en-têtes HTTP, et un message attend quand même jusqu'à 2 s avant d'être vu."
        ],
        "takeaway": "Le polling est simple et gaspilleur.",
        "metrics": [
          {
            "label": "Requêtes / min",
            "value": "30"
          },
          {
            "label": "Vides",
            "value": "29 sur 30"
          },
          {
            "label": "Délai",
            "value": "≤ 2 s"
          }
        ],
        "flows": [
          "GET",
          "vide"
        ]
      },
      {
        "title": "Long polling : demander, puis attendre",
        "text": [
          "Avec le <b>long polling</b>, le serveur garde la requête ouverte jusqu'à l'arrivée d'un message ou pendant 30 s. Le message de Ben part aussitôt, puis le téléphone redemande.",
          "Beaucoup moins de réponses vides, mais chaque message coûte toujours une nouvelle requête."
        ],
        "labels": {
          "ask": "gardée ≤ 30 s",
          "ans": "msg"
        },
        "metrics": [
          {
            "label": "Requêtes / min",
            "value": "≈ 2"
          },
          {
            "label": "Délai",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET (gardée)",
          "msg",
          "msg"
        ]
      },
      {
        "title": "WebSocket : une ligne, gardée ouverte",
        "text": [
          "Un <b>WebSocket</b> transforme une connexion HTTP en canal bidirectionnel qui reste ouvert. Chaque côté peut envoyer une petite trame à tout moment.",
          "Le message de Ben est poussé vers Ana dès son arrivée, sans aucune requête."
        ],
        "takeaway": "Pousser, c'est avoir la connexion déjà en place.",
        "metrics": [
          {
            "label": "Requêtes / min",
            "value": "0"
          },
          {
            "label": "Connexions",
            "value": "1"
          },
          {
            "label": "Délai",
            "value": "< 100 ms"
          }
        ],
        "flows": [
          "msg",
          "j'arrive"
        ]
      },
      {
        "title": "Le coût passe aux connexions ouvertes",
        "text": [
          "Rien n'est gratuit : 1M d'utilisateurs en ligne, c'est 1M de sockets ouverts. Chacun occupe de la mémoire sur un serveur, et ces serveurs doivent survivre aux déploiements et aux tempêtes de reconnexion.",
          "Les équipes font tourner des <b>gateways de connexion</b> dédiées, environ 50k sockets par machine."
        ],
        "subs": {
          "srv": "1M sockets, 20 machines"
        },
        "metrics": [
          {
            "label": "Sockets ouverts",
            "value": "1M"
          },
          {
            "label": "Machines gateway",
            "value": "20"
          }
        ],
        "flows": [
          "ping"
        ]
      },
      {
        "title": "Choisir selon la fréquence des nouvelles",
        "text": [
          "Mises à jour toutes les quelques minutes : le polling suffit. Du serveur vers le client seulement, comme un score en direct : les <b>Server-Sent Events</b> (SSE) sur du HTTP simple. Bidirectionnel et bavard, comme un chat ou un jeu : WebSocket.",
          "Le long polling reste la solution de repli quand rien d'autre ne passe."
        ],
        "takeaway": "Adaptez le canal au trafic, pas à la mode.",
        "flows": [
          "écrit…",
          "vu"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un tableau de bord boursier affiche des prix qui changent chaque seconde ; les utilisateurs n'envoient jamais rien. Quel canal convient le mieux ?",
        "options": [
          "Polling toutes les 30 s",
          "Server-Sent Events",
          "Un WebSocket par onglet plus du polling en secours",
          "Des notifications par e-mail"
        ],
        "why": "Les mises à jour vont dans un seul sens, du serveur au client. SSE les diffuse sur du HTTP simple, plus simple qu'un socket bidirectionnel."
      },
      {
        "q": "100 000 utilisateurs font du polling toutes les 2 s. Combien de requêtes par seconde frappent les serveurs, environ ?",
        "options": [
          "2 000",
          "50 000",
          "200 000",
          "100 000"
        ],
        "why": "Chaque utilisateur envoie 0,5 requête par seconde, donc 100 000 × 0,5 = 50 000 par seconde, presque toutes vides."
      }
    ]
  },
  "fan-out": {
    "title": "Fan-out à l'écriture ou à la lecture",
    "summary": "Construire le fil de chaque abonné quand un post est écrit, ou quand le fil est lu ; une utilisatrice avec 200 abonnés et une star avec 30M demandent des réponses différentes.",
    "nodes": {
      "mia": {
        "label": "Sara",
        "sub": "200 abonnés"
      },
      "star": {
        "label": "Pop star",
        "sub": "30M abonnés"
      },
      "post": {
        "label": "Service posts",
        "sub": "enregistre, puis diffuse"
      },
      "feeds": {
        "label": "Cache des fils",
        "sub": "une liste par utilisateur"
      },
      "posts": {
        "label": "Table posts",
        "sub": "chaque post, une fois"
      },
      "leo": {
        "label": "Leo",
        "sub": "suit 300 comptes"
      }
    },
    "edges": {
      "m-p": "post",
      "p-f": "pousse l'id",
      "p-d": "stocke",
      "f-l": "fil",
      "s-p": "post",
      "d-l": "fusion à la lecture"
    },
    "steps": [
      {
        "title": "Un fil doit s'ouvrir vite",
        "text": [
          "Leo suit 300 comptes. Quand il ouvre l'app, son fil doit apparaître en moins de 200 ms, posts les plus récents en premier.",
          "Sara, l'une des personnes qu'il suit, vient de poster une photo. Chaque post est enregistré une seule fois dans la table posts."
        ],
        "metrics": [
          {
            "label": "Cible du fil",
            "value": "< 200 ms"
          },
          {
            "label": "Leo suit",
            "value": "300"
          }
        ],
        "flows": [
          "photo",
          "photo"
        ]
      },
      {
        "title": "Fan-out à l'écriture",
        "text": [
          "Avec le <b>fan-out on write</b>, le service posts pousse tout de suite l'id du nouveau post dans la liste de fil de chacun des 200 abonnés de Sara.",
          "C'est du travail en plus à l'écriture, fait une fois, en arrière-plan."
        ],
        "subs": {
          "feeds": "l'id de Sara dans 200 listes"
        },
        "metrics": [
          {
            "label": "Écritures par post",
            "value": "200"
          }
        ],
        "flows": [
          "photo",
          "id"
        ]
      },
      {
        "title": "Lire, c'est une seule recherche",
        "text": [
          "Quand Leo ouvre l'app, son fil est déjà construit. Le serveur lit une liste dans le cache et la renvoie.",
          "Les lectures sont bien plus fréquentes que les posts : déplacer le travail au moment de l'écriture est rentable."
        ],
        "takeaway": "Précalculez ce qui est souvent lu.",
        "metrics": [
          {
            "label": "Chargement du fil",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "top 50"
        ]
      },
      {
        "title": "Puis une star poste",
        "text": [
          "Une pop star avec 30M d'abonnés poste. Le fan-out à l'écriture veut maintenant dire 30M de mises à jour de listes pour un seul post.",
          "Cela prend des minutes, inonde le cache, et les fans la voient en retard. C'est le <b>problème de la star</b>."
        ],
        "subs": {
          "feeds": "30M listes à mettre à jour"
        },
        "metrics": [
          {
            "label": "Écritures par post",
            "value": "30M"
          },
          {
            "label": "Dernier fan le voit",
            "value": "≈ 4 min"
          }
        ],
        "flows": [
          "post",
          "id"
        ]
      },
      {
        "title": "Fan-out à la lecture pour quelques-uns",
        "text": [
          "Pour les comptes au-dessus d'un seuil, disons 100k abonnés, on saute le fan-out. Le post est stocké une fois.",
          "Quand Leo ouvre son fil, le serveur récupère les posts récents des quelques stars qu'il suit et les fusionne. C'est le <b>fan-out on read</b>."
        ],
        "subs": {
          "feeds": "utilisateurs normaux seulement"
        },
        "metrics": [
          {
            "label": "Écritures par post",
            "value": "1"
          },
          {
            "label": "Lecture en plus",
            "value": "+15 ms"
          }
        ],
        "flows": [
          "post",
          "post",
          "3 stars"
        ]
      },
      {
        "title": "Le fil hybride",
        "text": [
          "Le fil de Leo est maintenant sa liste précalculée plus une petite fusion des posts de stars à la lecture. Les utilisateurs normaux ont des lectures bon marché ; les stars, des écritures bon marché.",
          "Cet <b>hybride</b> est ce que les grands réseaux sociaux font vraiment tourner."
        ],
        "takeaway": "Pousser pour la plupart, tirer pour les quelques célébrités.",
        "metrics": [
          {
            "label": "Chargement du fil",
            "value": "≈ 20 ms"
          }
        ],
        "flows": [
          "liste",
          "stars"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Une app de chat d'équipe : chaque canal a au plus 50 membres et les messages sont lus de nombreuses fois. Quelle approche convient ?",
        "options": [
          "Fan-out à la lecture pour chaque canal",
          "Fan-out à l'écriture dans la liste de chaque membre",
          "Hybride avec un seuil de célébrité",
          "Pas de fil : les membres interrogent la base"
        ],
        "why": "Des audiences petites et bornées rendent le fan-out à l'écriture bon marché, et chaque lecture devient une seule recherche."
      },
      {
        "q": "Pourquoi les posts de stars utilisent-ils le fan-out à la lecture ?",
        "options": [
          "Les stars postent plus souvent que les autres",
          "Un seul post déclencherait des millions d'écritures de fil",
          "Leurs abonnés sont surtout inactifs",
          "Leurs posts sont plus gros"
        ],
        "why": "Le coût à l'écriture croît avec le nombre d'abonnés. Au-delà d'un seuil, il est moins cher de fusionner leurs posts quand un abonné lit."
      }
    ]
  }
});
