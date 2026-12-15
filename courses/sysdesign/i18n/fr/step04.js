// Français: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "range-vs-hash": {
    "title": "Sharding par plages ou par hash",
    "summary": "Découper les utilisateurs par plage d'id garde les voisins ensemble mais envoie chaque nouvel inscrit sur le dernier shard ; hacher l'id les répartit uniformément.",
    "nodes": {
      "app": {
        "label": "App",
        "sub": "100M utilisateurs"
      },
      "router": {
        "label": "Routeur de shards",
        "sub": "découpe par plage d'id"
      },
      "s1": {
        "label": "Shard 1",
        "sub": "ids 0–25M"
      },
      "s2": {
        "label": "Shard 2",
        "sub": "ids 25M–50M"
      },
      "s3": {
        "label": "Shard 3",
        "sub": "ids 50M–75M"
      },
      "s4": {
        "label": "Shard 4",
        "sub": "ids 75M+ (récents)"
      }
    },
    "edges": {
      "a-r": "par user id"
    },
    "steps": [
      {
        "title": "Trop gros pour une machine",
        "text": [
          "Une app sociale compte 100 millions d'utilisateurs, plus qu'une base de données ne peut stocker et servir. Vous découpez donc la table en quatre parties, chacune sur sa propre machine.",
          "Chaque partie est un <b>shard</b>. Un petit routeur décide quel shard contient quel utilisateur."
        ],
        "metrics": [
          {
            "label": "Utilisateurs",
            "value": "100M"
          },
          {
            "label": "Shards",
            "value": "4"
          }
        ],
        "flows": [
          "user 42",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Sharding par plages : les voisins restent ensemble",
        "text": [
          "Première idée : donner à chaque shard une tranche d'ids, 0–25M, 25M–50M, etc. C'est le <b>sharding par plages</b>.",
          "Une requête sur « utilisateurs 1 000 à 2 000 » ne touche qu'un shard, idéal pour les scans et les rapports."
        ],
        "metrics": [
          {
            "label": "Shards interrogés",
            "value": "1"
          }
        ],
        "flows": [
          "ids 1k–2k",
          "ids 1k–2k"
        ]
      },
      {
        "title": "Le piège : chaque nouvel utilisateur atterrit sur le dernier shard",
        "text": [
          "Les ids croissent avec la date d'inscription : chaque nouvel utilisateur reçoit un id au-dessus de 75M. Toutes les inscriptions, et les nouveaux comptes très actifs derrière, frappent le shard 4.",
          "Un shard est en feu pendant que trois dorment : un <b>point chaud</b>."
        ],
        "subs": {
          "s1": "ids 0–25M · calme",
          "s2": "ids 25M–50M · calme",
          "s3": "ids 50M–75M · calme",
          "s4": "toutes les inscriptions"
        },
        "metrics": [
          {
            "label": "Écritures shard 4",
            "value": "100%"
          }
        ],
        "flows": [
          "inscriptions",
          "nouveaux ids"
        ]
      },
      {
        "title": "Sharding par hash : mélanger, puis découper",
        "text": [
          "À la place, le routeur passe l'id dans une fonction de hachage et prend le résultat modulo 4. Les ids 100M et 100M+1 tombent sur des shards sans rapport.",
          "Ce <b>sharding par hash</b> répartit uniformément les inscriptions : aucun shard ne chauffe."
        ],
        "takeaway": "Le hachage casse le lien entre l'ordre des clés et le shard, donc la charge se répartit uniformément.",
        "subs": {
          "router": "hash(id) mod 4",
          "s1": "≈ 25% des utilisateurs",
          "s2": "≈ 25% des utilisateurs",
          "s3": "≈ 25% des utilisateurs",
          "s4": "≈ 25% des utilisateurs"
        },
        "metrics": [
          {
            "label": "Écritures par shard",
            "value": "≈ 25%"
          }
        ],
        "flows": [
          "inscriptions",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Le prix : les requêtes par plage interrogent tout le monde",
        "text": [
          "Maintenant, « utilisateurs 1 000 à 2 000 » sont dispersés sur les quatre shards. Le routeur doit interroger chacun et fusionner les réponses : une requête <b>scatter-gather</b>.",
          "Choisissez les plages si vous scannez souvent des intervalles ; le hash si une charge égale compte le plus."
        ],
        "takeaway": "Les plages gardent les voisins ensemble ; le hash garde la charge égale. On a rarement les deux.",
        "metrics": [
          {
            "label": "Shards interrogés",
            "value": "4"
          }
        ],
        "flows": [
          "ids 1k–2k",
          null,
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Une app shard des mesures de capteurs par plage de timestamp. Qu'est-ce qui risque le plus de mal tourner ?",
        "options": [
          "Les anciennes mesures seront perdues",
          "Toutes les écritures actuelles vont au shard qui contient « maintenant », qui devient un point chaud",
          "Les requêtes sur une journée devront interroger tous les shards",
          "Le hachage sera trop lent"
        ],
        "why": "Le temps ne fait qu'avancer : avec le sharding par plages, chaque nouvelle mesure atterrit dans la plage la plus récente, sur un seul shard."
      },
      {
        "q": "Vous shardez les commandes par hash de order_id. Quelle requête devient coûteuse ?",
        "options": [
          "Récupérer la commande #8812",
          "Toutes les commandes dont l'id est entre 5 000 et 6 000",
          "Insérer une nouvelle commande"
        ],
        "why": "Le hachage disperse les ids voisins sur les shards : une requête par plage doit interroger chaque shard puis fusionner."
      }
    ]
  },
  "consistent-hashing": {
    "title": "Consistent hashing",
    "summary": "Passer un cluster de cache de 4 à 5 nœuds déplace environ 80% des clés avec hash mod N, mais seulement environ 20% quand clés et nœuds sont placés sur un anneau.",
    "nodes": {
      "keys": {
        "label": "Clés",
        "sub": "100M éléments en cache"
      },
      "how": {
        "label": "Règle de l'anneau",
        "sub": "hachez la clé vers un point, avancez dans le sens horaire jusqu'au nœud suivant"
      },
      "router": {
        "label": "Routeur",
        "sub": "hash(key) mod 4",
        "tag": "routeur"
      },
      "A": {
        "label": "Nœud A",
        "sub": "25% des clés"
      },
      "B": {
        "label": "Nœud B",
        "sub": "25% des clés"
      },
      "C": {
        "label": "Nœud C",
        "sub": "25% des clés"
      },
      "D": {
        "label": "Nœud D",
        "sub": "25% des clés"
      },
      "E": {
        "label": "Nœud E",
        "sub": "nouveau"
      },
      "E2": {
        "label": "Nœud E",
        "sub": "nouveau"
      },
      "cmp": {
        "label": "Ajout d'un 5e nœud",
        "sub": "mod N : ~80% bougent · anneau : ~20%"
      }
    },
    "edges": {
      "k-r": "clé 7"
    },
    "steps": [
      {
        "title": "La méthode évidente : hash mod N",
        "text": [
          "Un cluster de cache a 4 nœuds. Pour trouver le nœud d'une clé, on hache la clé et on prend le reste : <b>hash mod N</b>.",
          "Clé 7 → 7 mod 4 = 3 → nœud D. Simple, rapide et équilibré."
        ],
        "metrics": [
          {
            "label": "Nœuds",
            "value": "4"
          }
        ],
        "flows": [
          "clé 7",
          "clé 7"
        ]
      },
      {
        "title": "Ajoutez un nœud et presque tout bouge",
        "text": [
          "Le trafic grandit, vous ajoutez le nœud E. C'est maintenant mod 5, et clé 7 → 7 mod 5 = 2 → un autre nœud. Il en va de même pour la plupart des clés.",
          "Environ 80% des clés sont <b>rebattues</b> d'un coup : le cache est soudain presque vide et la base encaisse le choc."
        ],
        "subs": {
          "router": "hash(key) mod 5"
        },
        "metrics": [
          {
            "label": "Clés déplacées",
            "value": "~80%"
          },
          {
            "label": "Hit rate du cache",
            "value": "s'effondre"
          }
        ],
        "flows": [
          "déplacée",
          null,
          null,
          null,
          null
        ],
        "callout": "clé 7 : mod 4 → D, mod 5 → C"
      },
      {
        "title": "Placer clés et nœuds sur un anneau",
        "text": [
          "Repartez de 4 nœuds. Hachez chaque nœud vers un point d'un cercle, et chaque clé sur le même cercle.",
          "Une clé appartient au premier nœud dans le sens horaire depuis son point. Ce cercle est l'<b>anneau de hachage</b> ; chaque nœud possède l'arc juste avant lui."
        ],
        "subs": {
          "A": "possède l'arc D→A",
          "B": "possède l'arc A→B",
          "C": "possède l'arc B→C",
          "D": "possède l'arc C→D"
        },
        "metrics": [
          {
            "label": "Nœuds",
            "value": "4"
          }
        ],
        "flows": [
          "clé 7",
          "clé 12"
        ]
      },
      {
        "title": "Ajout du nœud E : un seul arc change de main",
        "text": [
          "Le nœud E tombe entre A et B. Les clés de l'arc A→E s'arrêtent maintenant à E au lieu de continuer jusqu'à B.",
          "Toutes les autres clés restent en place. Seule environ 1/N des clés bouge, toutes venant d'un seul <b>voisin</b>."
        ],
        "takeaway": "Sur un anneau, ajouter un nœud ne déplace que les clés d'un arc.",
        "subs": {
          "E2": "a pris l'arc A→E",
          "B": "possède l'arc E→B"
        },
        "metrics": [
          {
            "label": "Clés déplacées",
            "value": "~20%"
          },
          {
            "label": "Nœuds touchés",
            "value": "2 sur 5"
          }
        ],
        "flows": [
          "clé 12",
          "autres"
        ]
      },
      {
        "title": "Lisser l'anneau avec des nœuds virtuels",
        "text": [
          "Avec peu de nœuds, les arcs peuvent être inégaux. Les vrais systèmes placent chaque machine à plus de 100 points sur l'anneau, les <b>nœuds virtuels</b>, pour que chacune reçoive une part juste et bien répartie.",
          "Des caches comme les clients Memcached, et des bases comme Cassandra et DynamoDB, utilisent cet anneau."
        ],
        "takeaway": "Le consistent hashing permet à un cluster de grandir ou rétrécir sans bouger la plupart des clés.",
        "subs": {
          "A": "~20% des clés",
          "B": "~20% des clés",
          "C": "~20% des clés",
          "D": "~20% des clés",
          "E2": "~20% des clés"
        },
        "metrics": [
          {
            "label": "mod N",
            "value": "~80% bougent"
          },
          {
            "label": "Anneau",
            "value": "~20% bougent"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un anneau a 10 nœuds et vous en ajoutez un 11e. Quelle part des clés bouge, environ ?",
        "options": [
          "Environ 9%",
          "Environ 50%",
          "Environ 90%",
          "Aucune"
        ],
        "why": "Seules les clés de l'arc du nouveau nœud bougent, environ 1/11 de toutes les clés (≈ 9%)."
      },
      {
        "q": "Pourquoi hash mod N est-il un mauvais choix pour un cluster de cache qui grandit souvent ?",
        "options": [
          "Le hachage est trop lent pour les caches",
          "Changer N réaffecte la plupart des clés, donc le cache rate presque tout d'un coup",
          "Il ne gère pas plus de 4 nœuds"
        ],
        "why": "Avec mod N, une clé ne garde son nœud que par hasard après un changement de N ; les miss en masse inondent alors la base."
      }
    ]
  },
  "hot-keys": {
    "title": "Hot keys",
    "summary": "Le post d'une star attire 50 000 lectures par seconde sur un shard qui en supporte 10 000 ; mettre la clé en cache ou la découper en sous-clés répartit la chaleur.",
    "nodes": {
      "fans": {
        "label": "Fans",
        "sub": "50k lectures/s"
      },
      "app": {
        "label": "Serveurs d'app",
        "sub": "hash(key) → shard"
      },
      "cache": {
        "label": "Cache",
        "sub": "post:777 en mémoire"
      },
      "more": {
        "label": "+ shards 4–10",
        "sub": "même histoire"
      },
      "s1": {
        "label": "Shard 1",
        "sub": "2k lectures/s"
      },
      "s2": {
        "label": "Shard 2",
        "sub": "contient post:777"
      },
      "s3": {
        "label": "Shard 3",
        "sub": "2k lectures/s"
      }
    },
    "edges": {
      "f-a": "GET"
    },
    "steps": [
      {
        "title": "Un post, un shard, 50 000 lecteurs",
        "text": [
          "Une pop star poste une photo. L'app de chaque fan demande <code>post:777</code>, 50 000 fois par seconde.",
          "Le hachage envoie cette clé unique sur un seul shard, qui plafonne à 10 000 lectures par seconde. Une clé aussi populaire est une <b>hot key</b>."
        ],
        "metrics": [
          {
            "label": "Lectures shard 2",
            "value": "50k / s"
          },
          {
            "label": "Limite du shard",
            "value": "10k / s"
          }
        ],
        "flows": [
          "post:777",
          "50k/s"
        ]
      },
      {
        "title": "Plus de shards n'aideraient pas",
        "text": [
          "Les shards 1 et 3 sont presque au repos, à 2 000 lectures par seconde. En moyenne, la charge va bien ; elle est juste empilée sur une clé.",
          "Ce <b>déséquilibre</b> (skew) explique pourquoi ajouter des shards n'aide pas : la même clé se hache toujours au même endroit."
        ],
        "subs": {
          "s2": "post:777 · 50k lectures/s"
        },
        "metrics": [
          {
            "label": "Shard 2",
            "value": "500%"
          },
          {
            "label": "Shards 1, 3",
            "value": "20%"
          }
        ],
        "flows": [
          "post:777",
          null,
          null
        ]
      },
      {
        "title": "Solution 1 : mettre la hot key en cache",
        "text": [
          "Gardez <code>post:777</code> dans un cache en mémoire à côté des serveurs d'app. Presque chaque lecture y trouve sa réponse et n'atteint jamais le shard.",
          "Pour une hot key en lecture, le <b>cache</b> est la première solution, et la moins chère."
        ],
        "takeaway": "Absorbez une lecture chaude dans un cache avant qu'elle n'atteigne la base.",
        "subs": {
          "s2": "post:777 · 500 lectures/s"
        },
        "metrics": [
          {
            "label": "Cache hits",
            "value": "99%"
          },
          {
            "label": "Shard 2",
            "value": "500 / s"
          }
        ],
        "flows": [
          "99% hits",
          "miss"
        ]
      },
      {
        "title": "Solution 2 : découper la clé en sous-clés",
        "text": [
          "Ou stockez dix copies : <code>post:777#0</code> à <code>post:777#9</code>. Le hachage les répartit sur dix shards, et chaque lecture choisit une copie au hasard.",
          "Avec ce <b>découpage de clé</b>, chaque shard sert environ 5 000 lectures par seconde. Les écritures doivent maintenant mettre à jour les dix copies."
        ],
        "subs": {
          "s1": "post:777#3 · 5k/s",
          "s2": "post:777#0 · 5k/s",
          "s3": "post:777#7 · 5k/s"
        },
        "metrics": [
          {
            "label": "Par shard",
            "value": "5k / s"
          },
          {
            "label": "Copies",
            "value": "10"
          }
        ],
        "flows": [
          "#3",
          "#0",
          "#7"
        ]
      },
      {
        "title": "Le découpage règle aussi les écritures chaudes",
        "text": [
          "Les likes du post arrivent à 30 000 par seconde ; un cache ne peut pas absorber des écritures. Découpez le compteur en dix sous-compteurs, ajoutez chaque like à l'un d'eux au hasard, et faites la somme à la lecture.",
          "Un cache pour les lectures chaudes, des <b>sous-clés</b> pour les écritures chaudes."
        ],
        "takeaway": "Une clé célèbre bat n'importe quelle fonction de hachage ; mettez-la en cache ou découpez-la.",
        "subs": {
          "fans": "30k likes/s",
          "s1": "likes#3 · 3k/s",
          "s2": "likes#0 · 3k/s",
          "s3": "likes#7 · 3k/s"
        },
        "labels": {
          "f-a": "likes"
        },
        "metrics": [
          {
            "label": "Écritures par shard",
            "value": "3k / s"
          }
        ],
        "flows": [
          "+1 like",
          "+1",
          "+1",
          "+1"
        ],
        "callout": "likes = somme de 10 sous-compteurs"
      }
    ],
    "quiz": [
      {
        "q": "Une vente flash envoie 80 000 lectures/s vers une clé produit sur une base shardée. Que tentez-vous d'abord ?",
        "options": [
          "Ajouter des shards",
          "Mettre le produit en cache en mémoire devant la base",
          "Passer du sharding par hash au sharding par plages",
          "Agrandir le disque du shard"
        ],
        "why": "Plus de shards n'aident pas une clé unique ; un cache absorbe à bas coût les lectures répétées d'une même valeur."
      },
      {
        "q": "Le compteur de vues d'une vidéo virale reçoit 40 000 incréments par seconde. Pourquoi un cache ne règle-t-il pas le problème ?",
        "options": [
          "Les caches ne peuvent pas stocker de nombres",
          "La charge, ce sont des écritures ; chaque incrément doit quand même être enregistré, donc découpez le compteur en sous-clés",
          "La vidéo est trop grosse pour être mise en cache"
        ],
        "why": "Les caches aident les lectures. Les écritures chaudes doivent être réparties, par exemple sur des sous-compteurs additionnés à la lecture."
      }
    ]
  }
});
