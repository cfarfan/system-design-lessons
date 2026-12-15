// Français: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cache-aside": {
    "title": "Cache-aside : hit et miss",
    "summary": "Une boutique place un cache à côté de sa base de données : l'app consulte d'abord le cache et le remplit en cas de miss, si bien que la plupart des pages produit ne touchent jamais la base.",
    "nodes": {
      "shop": {
        "label": "Client",
        "sub": "ouvre le produit 42"
      },
      "app": {
        "label": "Serveur d'app",
        "sub": "votre code"
      },
      "cache": {
        "label": "Cache",
        "sub": "en mémoire · vide",
        "tag": "redis"
      },
      "db": {
        "label": "Base de données",
        "sub": "sur disque · 40 ms"
      }
    },
    "edges": {
      "s-a": "GET /product/42",
      "a-c": "get p:42",
      "c-a": "miss",
      "a-d": "SELECT",
      "d-a": "ligne"
    },
    "steps": [
      {
        "title": "Chaque vue de page frappe la base",
        "text": [
          "Une boutique en ligne affiche des pages produit. Chaque vue lance une requête d'environ 40 ms sur la base de données.",
          "À 2 000 vues par seconde, la base fait tout le travail, et les mêmes produits populaires sont lus encore et encore. Ces données répétées sont les <b>données chaudes</b>."
        ],
        "metrics": [
          {
            "label": "Lecture DB",
            "value": "40 ms"
          },
          {
            "label": "Charge DB",
            "value": "2 000 / s"
          }
        ],
        "flows": [
          "GET",
          "requête",
          "ligne"
        ]
      },
      {
        "title": "Demander d'abord au cache",
        "text": [
          "Ajoutez un cache : un key-value store rapide en mémoire. En <b>cache-aside</b>, c'est l'app elle-même qui consulte le cache avant d'aller à la base.",
          "Le cache n'a jamais vu le produit 42 : la réponse est un miss."
        ],
        "flows": [
          "p:42?",
          "miss"
        ],
        "callout": "p:42 → (rien)"
      },
      {
        "title": "En cas de miss : lire la DB, puis remplir le cache",
        "text": [
          "Après un miss, l'app lit la ligne dans la base comme avant, puis en écrit une copie dans le cache.",
          "C'est ce <b>remplissage</b> qui rend la requête suivante rapide."
        ],
        "subs": {
          "cache": "en mémoire · p:42 stocké"
        },
        "labels": {
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Cette requête",
            "value": "~42 ms"
          }
        ],
        "flows": [
          "requête",
          "ligne",
          "set p:42"
        ]
      },
      {
        "title": "La vue suivante est un hit",
        "text": [
          "Un autre client ouvre le produit 42. Le cache l'a, donc l'app le renvoie tout de suite : un <b>cache hit</b>.",
          "La mémoire répond en environ 1 ms. La base n'est pas touchée du tout."
        ],
        "labels": {
          "a-c": "get p:42",
          "c-a": "hit"
        },
        "metrics": [
          {
            "label": "Cache hit",
            "value": "1 ms"
          },
          {
            "label": "Lecture DB",
            "value": "40 ms"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "hit"
        ]
      },
      {
        "title": "Un hit rate de 90% divise la charge DB par 10",
        "text": [
          "Les produits populaires restent dans le cache : 9 vues sur 10 sont des hits. Cette proportion, c'est le <b>hit rate</b>.",
          "Seuls les 10% de miss atteignent la base : 200 requêtes par seconde au lieu de 2 000."
        ],
        "takeaway": "Consultez le cache, repliez-vous sur la base, remplissez le cache au retour.",
        "subs": {
          "db": "sur disque · 200 / s"
        },
        "metrics": [
          {
            "label": "Hit rate",
            "value": "90%"
          },
          {
            "label": "Charge DB",
            "value": "200 / s"
          }
        ],
        "flows": [
          "90% hits",
          "10% miss"
        ]
      }
    ],
    "quiz": [
      {
        "q": "En cache-aside, qui écrit une valeur dans le cache après un miss ?",
        "options": [
          "La base de données, automatiquement",
          "Le code de l'application",
          "Le navigateur de l'utilisateur",
          "Personne : le cache reste vide"
        ],
        "why": "En cache-aside, le cache est passif : l'app lit la base en cas de miss et met elle-même le résultat dans le cache."
      },
      {
        "q": "Une base reçoit 5 000 lectures/s. Vous ajoutez un cache avec un hit rate de 80%. Combien de lectures/s atteignent encore la base ?",
        "options": [
          "4 000",
          "1 000",
          "500"
        ],
        "why": "Seuls les miss atteignent la base : 20% de 5 000 = 1 000 lectures par seconde."
      }
    ]
  },
  "cache-invalidation": {
    "title": "Données périmées et TTL",
    "summary": "Une boutique baisse un prix de 20 $ à 15 $, mais la copie en cache continue d'afficher 20 $ jusqu'à ce qu'un TTL expire ou que l'app la supprime à l'écriture.",
    "nodes": {
      "admin": {
        "label": "Admin boutique",
        "sub": "modifie les prix"
      },
      "shop": {
        "label": "Client",
        "sub": "voit le produit 42"
      },
      "app": {
        "label": "Serveur d'app",
        "sub": "cache-aside"
      },
      "cache": {
        "label": "Cache",
        "sub": "p:42 = 20 $ · TTL 60 s",
        "tag": "redis"
      },
      "db": {
        "label": "Base de données",
        "sub": "p:42 = 20 $"
      }
    },
    "edges": {
      "ad-a": "nouveau prix",
      "s-a": "GET",
      "a-s": "prix",
      "a-c": "get p:42",
      "c-a": "hit",
      "a-d": "UPDATE",
      "d-a": "ligne"
    },
    "steps": [
      {
        "title": "Un prix en cache avec un TTL de 60 secondes",
        "text": [
          "Le produit 42 coûte 20 $, et le cache en garde une copie. Chaque clé en cache a un <b>TTL</b> (time to live) : au bout de 60 secondes, le cache la supprime tout seul.",
          "Les clients obtiennent le prix depuis la mémoire en 1 ms."
        ],
        "metrics": [
          {
            "label": "Prix",
            "value": "20 $"
          },
          {
            "label": "TTL",
            "value": "60 s"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "20 $",
          "20 $"
        ]
      },
      {
        "title": "L'admin baisse le prix à 15 $",
        "text": [
          "Les soldes commencent. L'admin fixe le prix à 15 $, et l'app l'écrit dans la base de données, la <b>source de vérité</b>.",
          "Personne n'a prévenu le cache. Il garde 20 $ pendant encore 60 secondes au maximum."
        ],
        "subs": {
          "db": "p:42 = 15 $"
        },
        "metrics": [
          {
            "label": "Base",
            "value": "15 $"
          },
          {
            "label": "Cache",
            "value": "20 $"
          }
        ],
        "flows": [
          "15 $",
          "UPDATE 15 $"
        ]
      },
      {
        "title": "Les clients voient encore 20 $",
        "text": [
          "Le client suivant tombe sur le cache et obtient 20 $. La copie a survécu au changement : elle est <b>périmée</b> (stale).",
          "Les clients voient un prix sur la page et un autre au paiement. Les tickets de support suivent."
        ],
        "metrics": [
          {
            "label": "Périmé pendant",
            "value": "jusqu'à 60 s"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "20 $",
          "20 $"
        ],
        "callout": "Page : 20 $. Paiement : 15 $ ?"
      },
      {
        "title": "Solution 1 : le TTL expire",
        "text": [
          "Au bout de 60 secondes, la clé <b>expire</b>. La lecture suivante fait un miss, l'app charge 15 $ depuis la base et remplit à nouveau le cache.",
          "Un TTL plus court veut dire moins de données périmées mais plus de miss. Le TTL, c'est le retard que vous acceptez."
        ],
        "takeaway": "Un TTL limite la durée de vie d'une copie périmée.",
        "subs": {
          "cache": "p:42 = 15 $ · TTL 60 s"
        },
        "labels": {
          "c-a": "miss",
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Pire cas",
            "value": "60 s périmé"
          }
        ],
        "flows": [
          "miss",
          "lecture",
          "15 $",
          "set 15 $"
        ]
      },
      {
        "title": "Solution 2 : supprimer la clé à chaque écriture",
        "text": [
          "Mieux : quand l'app écrit un nouveau prix, elle supprime aussi la clé en cache. C'est l'<b>invalidation</b> à l'écriture.",
          "La prochaine fois que le prix change, à 12 $, l'ancienne copie disparaît dans la même requête."
        ],
        "subs": {
          "db": "p:42 = 12 $",
          "cache": "p:42 supprimé"
        },
        "labels": {
          "a-d": "UPDATE",
          "a-c": "DEL p:42"
        },
        "metrics": [
          {
            "label": "Base",
            "value": "12 $"
          },
          {
            "label": "Cache",
            "value": "vide"
          }
        ],
        "flows": [
          "12 $",
          "UPDATE 12 $",
          "DEL p:42"
        ]
      },
      {
        "title": "La lecture suivante voit le nouveau prix",
        "text": [
          "Le client suivant fait un miss, l'app lit 12 $ et remplit le cache. Le retard passe de 60 s maximum à presque <b>zéro</b>.",
          "Gardez aussi le TTL, comme filet de sécurité si une suppression échoue un jour."
        ],
        "takeaway": "Supprimez à l'écriture pour la fraîcheur ; gardez un TTL en garde-fou.",
        "subs": {
          "cache": "p:42 = 12 $ · TTL 60 s"
        },
        "labels": {
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Périmé pendant",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET",
          "lecture",
          "12 $",
          "set 12 $",
          "12 $"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Votre cache n'utilise qu'un TTL de 10 minutes. Un utilisateur change son nom affiché. Quel est le pire cas ?",
        "options": [
          "L'ancien nom s'affiche jusqu'à 10 minutes",
          "Le nouveau nom est perdu",
          "Le cache plante",
          "La base garde l'ancien nom"
        ],
        "why": "La base a le nouveau nom tout de suite ; une copie en cache peut continuer d'afficher l'ancien jusqu'à l'expiration de son TTL."
      },
      {
        "q": "Pourquoi garder un TTL même si vous supprimez les clés à chaque écriture ?",
        "options": [
          "Il rend les cache hits plus rapides",
          "Il évite d'avoir besoin d'une base de données",
          "Si une suppression échoue, la copie périmée expire quand même"
        ],
        "why": "Les suppressions peuvent se perdre (un crash, une erreur réseau). Un TTL garantit que toute copie périmée finit par disparaître."
      }
    ]
  },
  "cdn-edge": {
    "title": "CDN : servir depuis l'edge",
    "summary": "Une cliente à Lima charge des photos depuis un serveur en Virginie ; un edge CDN à Lima en garde une copie, si bien que seule la première requête fait le long voyage.",
    "nodes": {
      "user": {
        "label": "Cliente",
        "sub": "téléphone à Lima"
      },
      "more": {
        "label": "Autres clients",
        "sub": "même ville"
      },
      "edge": {
        "label": "Edge CDN",
        "sub": "cache vide",
        "tag": "edge server"
      },
      "origin": {
        "label": "Origine",
        "sub": "photo.jpg"
      }
    },
    "edges": {
      "u-o": "6 000 km",
      "u-e": "GET",
      "e-o": "1re fois seulement",
      "m-e": "GET"
    },
    "groups": {
      "lima": "Lima, Pérou",
      "va": "Virginie, USA"
    },
    "steps": [
      {
        "title": "Chaque photo traverse un continent",
        "text": [
          "Une boutique en ligne fait tourner ses serveurs en Virginie. Ce serveur est l'<b>origine</b> : il détient la vraie copie de chaque photo produit.",
          "Une cliente à Lima charge une page de 30 photos. Chaque requête parcourt environ 6 000 km aller et retour."
        ],
        "metrics": [
          {
            "label": "Aller-retour",
            "value": "180 ms"
          },
          {
            "label": "Photos / page",
            "value": "30"
          }
        ],
        "flows": [
          "GET",
          "photo"
        ]
      },
      {
        "title": "Placer un serveur près de l'utilisateur",
        "text": [
          "Un CDN (content delivery network) fait tourner des serveurs dans des centaines de villes. Le plus proche de la cliente est l'<b>edge server</b>.",
          "Les requêtes de la cliente vont maintenant à Lima, à quelques kilomètres, au lieu de la Virginie."
        ],
        "metrics": [
          {
            "label": "Distance",
            "value": "~10 km"
          }
        ],
        "flows": [
          "GET"
        ]
      },
      {
        "title": "La première requête va à l'origine",
        "text": [
          "L'edge n'a jamais vu <code>photo.jpg</code> : il la récupère en Virginie, en garde une copie et la transmet. C'est un CDN <b>pull</b> : il se remplit à la demande.",
          "Cette première cliente attend quand même le long trajet."
        ],
        "subs": {
          "edge": "photo.jpg en cache"
        },
        "metrics": [
          {
            "label": "1re requête",
            "value": "~195 ms"
          }
        ],
        "flows": [
          "GET",
          "miss",
          "photo",
          "photo"
        ]
      },
      {
        "title": "Toutes les requêtes suivantes restent locales",
        "text": [
          "La fois suivante, l'edge a déjà la photo et répond tout de suite : un <b>edge hit</b>.",
          "15 ms au lieu de 180 ms. Pour une page de 30 photos, c'est la différence entre instantané et poussif."
        ],
        "takeaway": "La distance, c'est de la latence : servez les fichiers depuis la ville de l'utilisateur.",
        "metrics": [
          {
            "label": "Edge hit",
            "value": "15 ms"
          },
          {
            "label": "Origine",
            "value": "180 ms"
          }
        ],
        "flows": [
          "GET",
          "photo"
        ]
      },
      {
        "title": "L'origine le remarque à peine",
        "text": [
          "Des milliers de clients à Lima obtiennent maintenant la photo depuis l'edge. L'origine ne l'a envoyée qu'une fois.",
          "Ce <b>délestage</b> (offload) est le second gain : l'origine sert chaque fichier environ une fois par ville, pas une fois par visiteur."
        ],
        "takeaway": "Un CDN est un cache pour fichiers, placé près des utilisateurs : pages plus rapides et origine plus tranquille.",
        "metrics": [
          {
            "label": "Hits à l'edge",
            "value": "99%"
          },
          {
            "label": "Charge origine",
            "value": "1 par fichier"
          }
        ],
        "flows": [
          "GET",
          "GET",
          "photo",
          "photo"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un site vidéo ajoute un CDN. Quelle requête reste lente ?",
        "options": [
          "Toute requête venant de loin",
          "La première requête d'une vidéo sur chaque edge",
          "Les requêtes de vidéos populaires",
          "Aucune : le CDN rend toutes les requêtes rapides"
        ],
        "why": "Un CDN pull se remplit à la demande : la première requête d'un fichier sur un edge va à l'origine ; les suivantes sont servies localement."
      },
      {
        "q": "Quel contenu profite le plus d'un CDN ?",
        "options": [
          "Le solde bancaire privé d'un utilisateur",
          "Des images produit vues par des millions de gens",
          "Un mot de passe à usage unique"
        ],
        "why": "Les CDN brillent pour les fichiers demandés par beaucoup de gens et rarement modifiés, comme les images, la vidéo et les scripts."
      }
    ]
  }
});
