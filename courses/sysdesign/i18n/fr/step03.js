// Français: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "db-index": {
    "title": "Un index transforme un scan en recherche",
    "summary": "Trouver un utilisateur par e-mail parmi 50 millions de lignes prend 8 secondes en scan et 3 ms avec un index, au prix d'écritures un peu plus lentes.",
    "nodes": {
      "app": {
        "label": "Service login",
        "sub": "cherche ana@y.com"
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
        "label": "… 49 999 996 de plus …"
      },
      "t5": {
        "label": "#50M · zoe@q.com"
      },
      "ix": {
        "label": "Index e-mail",
        "sub": "trié : ana, bo, cy…",
        "tag": "b-tree"
      }
    },
    "edges": {
      "a-t1": "WHERE email = ?",
      "a-ix": "recherche",
      "ix-t2": "ligne #2"
    },
    "groups": {
      "tbl": "table users · 50M lignes"
    },
    "steps": [
      {
        "title": "Trouver un utilisateur parmi 50 millions",
        "text": [
          "Chaque login lance <code>SELECT * FROM users WHERE email = ?</code>. La table a 50 millions de lignes, stockées dans l'ordre d'inscription, pas par e-mail.",
          "La base n'a aucune idée d'où se trouve <b>ana@y.com</b>."
        ],
        "metrics": [
          {
            "label": "Lignes",
            "value": "50M"
          },
          {
            "label": "Logins",
            "value": "300 / s"
          }
        ],
        "flows": [
          "ana@y.com?"
        ]
      },
      {
        "title": "Sans aide : lire chaque ligne",
        "text": [
          "Elle lit donc la ligne 1, la ligne 2, la ligne 3… jusqu'à la fin, car il pourrait y avoir un second résultat. C'est un <b>full table scan</b>.",
          "Cela prend environ 8 secondes et occupe le disque pour tout le monde."
        ],
        "metrics": [
          {
            "label": "Lignes lues",
            "value": "50M"
          },
          {
            "label": "Temps",
            "value": "~8 s"
          }
        ],
        "flows": [
          null,
          null,
          null,
          "lit encore"
        ]
      },
      {
        "title": "Construire une copie triée d'une colonne",
        "text": [
          "Un <b>index</b> sur <code>email</code> garde tous les e-mails triés, chacun avec le numéro de sa ligne. Comme l'index à la fin d'un livre.",
          "Des données triées se cherchent par moitiés : 50M entrées demandent seulement environ 26 étapes."
        ],
        "metrics": [
          {
            "label": "Étapes",
            "value": "~26"
          }
        ],
        "flows": [
          "ana@y.com?"
        ],
        "callout": "ana → #2 · bo → #1 · cy → #3 …"
      },
      {
        "title": "Aller directement à la ligne",
        "text": [
          "L'entrée d'index contient un <b>pointeur</b> vers la ligne #2. La base lit cette ligne et rien d'autre.",
          "Même requête, mêmes données : 3 ms au lieu de 8 secondes."
        ],
        "takeaway": "Un index remplace le scan de toutes les lignes par une courte recherche plus une lecture.",
        "metrics": [
          {
            "label": "Lignes lues",
            "value": "1"
          },
          {
            "label": "Temps",
            "value": "~3 ms"
          }
        ],
        "flows": [
          "ana@y.com?",
          "#2"
        ]
      },
      {
        "title": "Le prix : chaque écriture met l'index à jour",
        "text": [
          "Quand un nouvel utilisateur s'inscrit, la base écrit la ligne et insère aussi l'e-mail dans l'index, à sa place dans l'ordre.",
          "Chaque index ajoute ce <b>coût d'écriture</b> et prend de la place sur disque : indexez les colonnes sur lesquelles vous cherchez, pas toutes."
        ],
        "takeaway": "Lectures plus rapides, écritures un peu plus lentes : indexez ce que vous requêtez.",
        "labels": {
          "a-t1": "INSERT",
          "a-ix": "ajout clé"
        },
        "metrics": [
          {
            "label": "Taille de l'index",
            "value": "~1,5 Go"
          },
          {
            "label": "En plus par écriture",
            "value": "+1 insert"
          }
        ],
        "flows": [
          "nouvelle ligne",
          "insère clé"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Les commandes sont souvent cherchées par customer_id, mais la table n'a pas d'index dessus. Que se passe-t-il à chaque recherche ?",
        "options": [
          "Un full table scan",
          "Une recherche dans l'index",
          "La requête échoue",
          "Seules les lignes les plus récentes sont lues"
        ],
        "why": "Sans index sur la colonne filtrée, la base doit examiner chaque ligne pour trouver tous les résultats."
      },
      {
        "q": "Une table reçoit 50 000 inserts/s et est rarement lue. Quelqu'un propose d'indexer 8 colonnes. Quel est le risque principal ?",
        "options": [
          "Les lectures deviennent plus lentes",
          "Chaque insert doit aussi mettre à jour 8 index, ce qui ralentit les écritures et prend du disque",
          "La table ne peut plus être triée"
        ],
        "why": "Les index accélèrent les lectures, mais chacun ajoute du travail à chaque écriture ; sur une table très écrite, ils coûtent plus qu'ils ne rapportent."
      }
    ]
  },
  "leader-follower": {
    "title": "Leader, followers et replication lag",
    "summary": "Les écritures vont à un leader et les lectures à des copies qui ont 200 ms de retard : un utilisateur qui vient de modifier son profil peut relire l'ancien.",
    "nodes": {
      "user": {
        "label": "Maya",
        "sub": "modifie son profil"
      },
      "leader": {
        "label": "Leader",
        "sub": "prend toutes les écritures"
      },
      "f1": {
        "label": "Follower 1",
        "sub": "copie de lecture"
      },
      "f2": {
        "label": "Follower 2",
        "sub": "copie de lecture"
      }
    },
    "edges": {
      "u-l": "écriture",
      "l-f1": "réplique",
      "l-f2": "réplique",
      "u-f1": "lecture",
      "u-f2": "lecture"
    },
    "steps": [
      {
        "title": "Un leader prend toutes les écritures",
        "text": [
          "Une app sociale garde ses profils dans une base, le <b>leader</b>. Chaque changement, comme la nouvelle bio de Maya, y est écrit.",
          "Mais 95% du trafic, ce sont des lectures, et une seule machine ne peut pas toutes les servir."
        ],
        "metrics": [
          {
            "label": "Lectures",
            "value": "95%"
          },
          {
            "label": "Écritures",
            "value": "5%"
          }
        ],
        "flows": [
          "nouvelle bio"
        ]
      },
      {
        "title": "Les followers copient le leader et servent les lectures",
        "text": [
          "Ajoutez deux <b>followers</b> : chacun reçoit un flux des changements du leader et les applique à sa propre copie.",
          "Les lectures sont réparties sur les followers : la capacité de lecture grandit avec chaque copie ajoutée."
        ],
        "metrics": [
          {
            "label": "Copies de lecture",
            "value": "2"
          }
        ],
        "flows": [
          "changements",
          "changements",
          "lecture",
          "lecture"
        ]
      },
      {
        "title": "Les copies arrivent un peu en retard",
        "text": [
          "Copier prend du temps : le changement traverse le réseau et attend son tour. Le follower 1 a 200 ms de retard sur le leader.",
          "Ce délai, c'est le <b>replication lag</b>. Souvent faible, il grandit quand un follower est occupé ou loin."
        ],
        "subs": {
          "f1": "200 ms de retard"
        },
        "metrics": [
          {
            "label": "Lag",
            "value": "200 ms"
          }
        ],
        "flows": [
          "nouvelle bio"
        ]
      },
      {
        "title": "Maya relit son ancien profil",
        "text": [
          "Maya enregistre sa nouvelle bio et la page se recharge aussitôt. Le rechargement est une lecture, envoyée au follower 1, qui n'a pas encore reçu le changement.",
          "Elle voit son ancienne bio. Cela casse le <b>read-your-writes</b> : vous devriez toujours voir vos propres changements."
        ],
        "flows": [
          "nouvelle bio",
          "recharge",
          "ancienne bio",
          "nouvelle bio"
        ],
        "callout": "« Où est passée ma nouvelle bio ? »"
      },
      {
        "title": "Solution : lire ses propres données sur le leader",
        "text": [
          "Pendant quelques secondes après l'écriture de Maya, l'app envoie les lectures de son propre profil au leader, qui a toujours les dernières données.",
          "Tous les autres continuent de lire sur les followers. Cette règle de <b>lecture sur le leader</b> corrige le bug, et les followers portent toujours l'essentiel de la charge."
        ],
        "takeaway": "Les followers font scaler les lectures mais ont du retard ; envoyez au leader les lectures fraîches d'un utilisateur sur ses propres données.",
        "labels": {
          "u-l": "écriture + ses lectures"
        },
        "metrics": [
          {
            "label": "Ses lectures",
            "value": "leader"
          },
          {
            "label": "Autres lectures",
            "value": "followers"
          }
        ],
        "flows": [
          "nouvelle bio",
          "recharge",
          "nouvelle bio",
          "autres"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un utilisateur poste un commentaire et rafraîchit ; le commentaire manque, puis apparaît une seconde plus tard. Quelle est la cause la plus probable ?",
        "options": [
          "L'écriture a échoué et a été relancée",
          "Le rafraîchissement a lu sur un follower qui n'était pas encore à jour",
          "Le TTL du cache est trop long",
          "Le load balancer a perdu la requête"
        ],
        "why": "Replication lag : la lecture a touché un follower avant que le changement du leader ne l'atteigne."
      },
      {
        "q": "Pourquoi ne pas envoyer toutes les lectures au leader pour éviter le lag ?",
        "options": [
          "Le leader ne peut pas répondre aux lectures",
          "Les followers n'ajouteraient alors aucune capacité de lecture et le leader serait surchargé",
          "Les lectures sur le leader verraient des écritures non validées"
        ],
        "why": "Les followers existent pour partager la charge de lecture ; n'envoyez au leader que les lectures qui doivent être fraîches."
      }
    ]
  },
  "quorum": {
    "title": "Lectures et écritures en quorum",
    "summary": "Avec 3 copies, écrire sur 2 et lire sur 2 recoupe toujours la dernière écriture, et continue de marcher avec une copie en panne.",
    "nodes": {
      "svc": {
        "label": "Service panier",
        "sub": "enregistre les paniers"
      },
      "rule": {
        "label": "Règle : R + W > N",
        "sub": "N = 3 · W = 2 · R = 2"
      },
      "r1": {
        "label": "Réplica A",
        "sub": "panier v1"
      },
      "r2": {
        "label": "Réplica B",
        "sub": "panier v1"
      },
      "r3": {
        "label": "Réplica C",
        "sub": "panier v1"
      }
    },
    "edges": {
      "s-1": "écriture",
      "s-2": "écriture",
      "s-3": "écriture"
    },
    "steps": [
      {
        "title": "Trois copies de chaque panier",
        "text": [
          "Une boutique garde chaque panier sur trois machines, pour qu'un disque mort ne fasse rien perdre. Chaque copie est un <b>réplica</b> ; N = 3.",
          "La question : combien de réplicas doivent répondre pour qu'une écriture ou une lecture compte ?"
        ],
        "metrics": [
          {
            "label": "Copies (N)",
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
        "title": "Écriture : attendre 2 sur 3",
        "text": [
          "La cliente ajoute des chaussures, ce qui crée le panier v2. Le service l'envoie aux trois et annonce le succès dès que deux confirment. W = 2 est le <b>quorum d'écriture</b>.",
          "Le réplica C est lent et la rate pour l'instant."
        ],
        "subs": {
          "r1": "panier v2",
          "r2": "panier v2",
          "r3": "panier v1 (en retard)"
        },
        "metrics": [
          {
            "label": "Acks requis (W)",
            "value": "2 sur 3"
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
        "title": "Lecture : interroger 2 sur 3, garder la plus récente",
        "text": [
          "Pour afficher le panier, le service lit sur deux réplicas, R = 2 : le <b>quorum de lecture</b>. Il tombe sur B et C.",
          "B dit v2, C dit v1. Chaque valeur porte un numéro de version, donc le service garde v2."
        ],
        "labels": {
          "s-1": "lecture",
          "s-2": "lecture",
          "s-3": "lecture"
        },
        "flows": [
          "lecture",
          "lecture",
          "v2",
          "v1"
        ],
        "callout": "v2 est plus récente que v1 : afficher v2"
      },
      {
        "title": "Pourquoi ça marche toujours : R + W > N",
        "text": [
          "Quels que soient les deux réplicas lus, au moins l'un d'eux faisait partie des deux qui ont pris l'écriture, car 2 + 2 = 4, c'est plus que 3.",
          "Ce <b>recouvrement</b> garanti veut dire que chaque lecture en quorum voit la dernière écriture en quorum."
        ],
        "takeaway": "Si R + W > N, chaque lecture recoupe la dernière écriture.",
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
          "lecture",
          "lecture",
          "v2",
          "v1"
        ]
      },
      {
        "title": "Un réplica en panne ? Toujours bon",
        "text": [
          "La machine du réplica C meurt. Les écritures obtiennent toujours 2 acks de A et B, et les lectures toujours 2 réponses.",
          "Le système continue avec une copie en moins : c'est la <b>disponibilité</b> que vous achètent les quorums."
        ],
        "subs": {
          "r1": "panier v3",
          "r2": "panier v3",
          "r3": "en panne"
        },
        "labels": {
          "s-1": "écriture",
          "s-2": "écriture",
          "s-3": "écriture"
        },
        "metrics": [
          {
            "label": "Réplicas en ligne",
            "value": "2 / 3"
          },
          {
            "label": "Lectures + écritures",
            "value": "OK"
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
        "title": "Le curseur : W = 1, R = 1 va plus vite mais peut être périmé",
        "text": [
          "Attendre un seul réplica est plus rapide. Mais 1 + 1 = 2 n'est pas plus que 3 : une écriture peut tomber sur A et la lecture suivante interroger C, qui ne l'a jamais vue.",
          "Les quorums sont un curseur <b>réglable</b> entre vitesse et fraîcheur."
        ],
        "takeaway": "Montez R et W pour la fraîcheur, baissez-les pour la vitesse ; R + W > N est la limite.",
        "subs": {
          "r1": "panier v4",
          "r2": "panier v3",
          "r3": "panier v3",
          "rule": "N = 3 · W = 1 · R = 1"
        },
        "labels": {
          "s-3": "lecture"
        },
        "metrics": [
          {
            "label": "W + R",
            "value": "2 ≤ 3"
          },
          {
            "label": "Lectures périmées",
            "value": "possibles"
          }
        ],
        "flows": [
          "v4",
          "lecture",
          "v3 (ancienne)"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un store garde N = 5 copies et écrit avec W = 3. Quel est le plus petit R qui garantit que les lectures voient la dernière écriture ?",
        "options": [
          "R = 1",
          "R = 2",
          "R = 3",
          "R = 5"
        ],
        "why": "Il faut R + W > N : R + 3 > 5, donc R doit valoir au moins 3."
      },
      {
        "q": "Avec N = 3, W = 2, R = 2, deux réplicas plantent en même temps. Que se passe-t-il ?",
        "options": [
          "Tout continue de marcher normalement",
          "Les écritures et les lectures en quorum échouent jusqu'au retour d'un réplica",
          "Les lectures marchent mais renvoient des données au hasard"
        ],
        "why": "Il ne reste qu'un réplica : ni 2 acks d'écriture ni 2 réponses de lecture ne sont possibles ; un quorum tolère N − W pannes pour les écritures."
      }
    ]
  }
});
