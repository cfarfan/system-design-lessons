// Français: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "interview-framework": {
    "title": "Le plan en 45 minutes",
    "summary": "Un candidat reçoit « concevez une app de partage de photos » et passe les 45 minutes en sept étapes fixes au lieu de dessiner des boîtes au hasard.",
    "nodes": {
      "ask": {
        "label": "« Concevez une app photo »",
        "sub": "tout l'énoncé"
      },
      "req": {
        "label": "Exigences",
        "sub": "~5 min · fonctions, échelle",
        "tag": "étape 1"
      },
      "est": {
        "label": "Estimation",
        "sub": "~5 min · ordres de grandeur",
        "tag": "étape 2"
      },
      "api": {
        "label": "API",
        "sub": "~4 min · les appels",
        "tag": "étape 3"
      },
      "data": {
        "label": "Modèle de données",
        "sub": "~3 min · les tables",
        "tag": "étape 4"
      },
      "hld": {
        "label": "Design global",
        "sub": "~10 min · boîtes, flèches",
        "tag": "étape 5"
      },
      "deep": {
        "label": "Deep dive",
        "sub": "~13 min · un point dur",
        "tag": "étape 6"
      },
      "bott": {
        "label": "Goulots",
        "sub": "~5 min · ce qui casse",
        "tag": "étape 7"
      }
    },
    "edges": {},
    "groups": {
      "agree": "Partie 1 · S'accorder sur le problème · ~17 min",
      "design": "Partie 2 · Concevoir et défendre · ~28 min"
    },
    "steps": [
      {
        "title": "Un énoncé flou, 45 minutes",
        "text": [
          "L'interviewer dit une phrase : « Concevez une app de partage de photos. » Puis le chrono démarre.",
          "L'erreur classique est de dessiner des serveurs dès la première minute. Un <b>framework</b> fixe de sept étapes vous dit quoi faire ensuite : vous ne bloquez jamais et ne vous égarez jamais."
        ],
        "takeaway": "L'entretien teste votre façon de penser, pas une bonne réponse unique.",
        "metrics": [
          {
            "label": "Chrono",
            "value": "0 / 45 min"
          }
        ]
      },
      {
        "title": "Étape 1 : que construit-on exactement ?",
        "text": [
          "Posez des questions avant de concevoir. Quelles fonctions comptent : upload, fil, abonnement ? Combien d'utilisateurs ? Est-ce grave si une nouvelle photo apparaît avec quelques secondes de retard ?",
          "Ces réponses sont les <b>exigences</b> : ce que fait l'app, et à quel point elle doit être rapide et fiable."
        ],
        "metrics": [
          {
            "label": "Chrono",
            "value": "5 / 45 min"
          }
        ],
        "flows": [
          "questions"
        ],
        "callout": "Réponses : upload, fil, abonnement. 10M utilisateurs par jour."
      },
      {
        "title": "Étape 2 : ordres de grandeur",
        "text": [
          "Transformez le nombre d'utilisateurs en requêtes par seconde et en stockage par an. Cette <b>estimation</b> prend quelques minutes avec des chiffres ronds.",
          "Elle vous dit si une seule base de données suffit ou s'il faut des caches et de nombreux serveurs."
        ],
        "subs": {
          "est": "~2 300 lectures/s, 730 To/an"
        },
        "metrics": [
          {
            "label": "Chrono",
            "value": "10 / 45 min"
          }
        ],
        "flows": [
          "10M usagers"
        ]
      },
      {
        "title": "Étapes 3–4 : les appels et les tables",
        "text": [
          "Écrivez les quelques appels d'<b>API</b> dont l'app a besoin, comme <code>uploadPhoto</code> et <code>getFeed</code>, puis les tables derrière : users, photos, follows.",
          "Vous et l'interviewer êtes maintenant d'accord sur le problème. Environ 17 minutes sont passées, et c'est normal."
        ],
        "takeaway": "La partie 1 se termine quand vous êtes d'accord sur ce qu'on construit.",
        "metrics": [
          {
            "label": "Chrono",
            "value": "17 / 45 min"
          }
        ],
        "flows": [
          "périmètre",
          "appels"
        ]
      },
      {
        "title": "Étape 5 : la vue d'ensemble",
        "text": [
          "Dessinez le <b>design global</b> : clients, load balancer, serveurs d'app, base de données, stockage des photos, cache. Faites-y passer un upload et une requête de fil.",
          "Restez simple. Chaque boîte doit répondre à une exigence de l'étape 1."
        ],
        "metrics": [
          {
            "label": "Chrono",
            "value": "27 / 45 min"
          }
        ],
        "flows": [
          "tables"
        ]
      },
      {
        "title": "Étape 6 : creuser un point difficile",
        "text": [
          "Choisissez la partie la plus dure pour cette app, souvent celle sur laquelle l'interviewer vous interroge. Pour des photos, c'est construire le fil rapidement.",
          "Ce <b>deep dive</b> est le moment de comparer les options et d'expliquer le compromis que vous choisissez."
        ],
        "metrics": [
          {
            "label": "Chrono",
            "value": "40 / 45 min"
          }
        ],
        "flows": [
          "fil"
        ],
        "callout": "Construire les fils à l'écriture ou à la lecture ?"
      },
      {
        "title": "Étape 7 : qu'est-ce qui casse en premier ?",
        "text": [
          "Terminez en nommant les <b>goulots d'étranglement</b> : une base de données unique, un compte de star très sollicité, une région lente. Dites comment vous corrigeriez chacun.",
          "Sept étapes, 45 minutes, et l'interviewer a vu chacune de vos décisions."
        ],
        "takeaway": "S'accorder sur le problème (~17 min), puis le concevoir et le défendre (~28 min).",
        "metrics": [
          {
            "label": "Chrono",
            "value": "45 / 45 min"
          }
        ],
        "flows": [
          "risques"
        ]
      }
    ],
    "quiz": [
      {
        "q": "On vous demande de « concevoir une app de chat ». Que faites-vous les cinq premières minutes ?",
        "options": [
          "Dessiner les serveurs et la base de votre ancien poste",
          "Demander quelles fonctions comptent et combien d'utilisateurs prévoir",
          "Expliquer en détail le fonctionnement des WebSockets",
          "Calculer tout de suite le stockage par an"
        ],
        "why": "Les exigences d'abord : chaque chiffre et chaque boîte qui suivent dépendent de ce que vous construisez et pour combien de personnes."
      },
      {
        "q": "À la minute 30, l'interviewer demande comment fonctionne la livraison des messages hors ligne. Quelle étape est-ce ?",
        "options": [
          "Exigences",
          "Modèle de données",
          "Deep dive"
        ],
        "why": "Le deep dive prend une partie difficile du design et en explore en détail les options et les compromis."
      }
    ]
  },
  "back-of-envelope": {
    "title": "Calculs de coin de table",
    "summary": "Transformez « 10 millions d'utilisateurs par jour » en lectures par seconde et en téraoctets par an, et laissez ces deux chiffres choisir les briques.",
    "nodes": {
      "users": {
        "label": "Utilisateurs/jour",
        "sub": "10M, 20 vues chacun"
      },
      "avg": {
        "label": "Lectures moyennes",
        "sub": "?"
      },
      "peak": {
        "label": "Lectures en pic",
        "sub": "?"
      },
      "cache": {
        "label": "Cache + réplicas",
        "sub": "servent les lectures"
      },
      "ups": {
        "label": "Uploads",
        "sub": "1M photos par jour"
      },
      "day": {
        "label": "Par jour",
        "sub": "?"
      },
      "year": {
        "label": "Par an",
        "sub": "?"
      },
      "obj": {
        "label": "Object storage",
        "sub": "garde les photos"
      }
    },
    "edges": {
      "u-a": "÷ 86 400 s",
      "a-p": "× 5",
      "u-d": "× 2 Mo",
      "d-y": "× 365"
    },
    "steps": [
      {
        "title": "Deux chiffres tirés des exigences",
        "text": [
          "L'interviewer dit : 10 millions de personnes utilisent l'app chaque jour, chacune voit environ 20 photos, et ensemble elles en uploadent 1 million.",
          "Faire un calcul rapide et arrondi sur ces chiffres, c'est une estimation <b>de coin de table</b>. Vous cherchez le bon ordre de grandeur, pas des valeurs exactes."
        ],
        "metrics": [
          {
            "label": "Utilisateurs/jour",
            "value": "10M"
          },
          {
            "label": "Uploads / jour",
            "value": "1M"
          }
        ]
      },
      {
        "title": "Par jour → par seconde",
        "text": [
          "10M utilisateurs × 20 vues = 200M lectures par jour. Une journée compte 86 400 secondes ; arrondissez à <b>~100 000</b> pour calculer de tête.",
          "200M ÷ 86 400 ≈ 2 300 lectures par seconde, en moyenne."
        ],
        "subs": {
          "avg": "≈ 2 300 / s"
        },
        "metrics": [
          {
            "label": "Lectures moyennes",
            "value": "≈ 2 300 / s"
          }
        ],
        "flows": [
          "200M/jour"
        ]
      },
      {
        "title": "Prévoir l'heure de pointe",
        "text": [
          "Le trafic n'est pas plat : les soirées et les grands événements amènent des pics. Un <b>facteur de pic</b> d'environ 5× est une hypothèse sûre quand personne ne vous en donne.",
          "Le système doit donc tenir environ 12 000 lectures par seconde."
        ],
        "takeaway": "Dimensionnez pour le pic, pas pour la moyenne.",
        "subs": {
          "peak": "≈ 12 000 / s"
        },
        "metrics": [
          {
            "label": "Moyenne",
            "value": "2 300 / s"
          },
          {
            "label": "Pic",
            "value": "≈ 12 000 / s"
          }
        ],
        "flows": [
          "2 300/s"
        ]
      },
      {
        "title": "Stockage par an",
        "text": [
          "Chaque photo pèse environ 2 Mo. 1M photos × 2 Mo = 2 To de nouvelles données chaque jour.",
          "Multiplié par 365 jours, cela donne environ 730 To par an. Cette <b>croissance du stockage</b> dépasse de loin ce que peut contenir le disque d'une base de données."
        ],
        "subs": {
          "day": "2 To",
          "year": "≈ 730 To"
        },
        "metrics": [
          {
            "label": "Nouvelles données / jour",
            "value": "2 To"
          },
          {
            "label": "Par an",
            "value": "≈ 730 To"
          }
        ],
        "flows": [
          "1M photos",
          "2 To"
        ]
      },
      {
        "title": "Les chiffres choisissent les pièces",
        "text": [
          "12 000 lectures/s, c'est trop pour une seule base : vous ajoutez un cache et des réplicas en lecture. 730 To de fichiers par an vont dans un object storage, pas dans des lignes de base de données.",
          "Seulement 12 uploads arrivent par seconde : l'app est <b>orientée lecture</b>, environ 200 lectures pour chaque écriture."
        ],
        "takeaway": "Des chiffres approximatifs transforment un énoncé flou en briques concrètes.",
        "metrics": [
          {
            "label": "Lectures : écritures",
            "value": "≈ 200 : 1"
          }
        ],
        "flows": [
          "12k/s",
          "730 To"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un service reçoit 50M requêtes par jour. Combien par seconde, environ, en moyenne ?",
        "options": [
          "≈ 50 / s",
          "≈ 580 / s",
          "≈ 5 800 / s",
          "≈ 50 000 / s"
        ],
        "why": "Divisez par ~86 400 secondes par jour (≈ 100 000 pour le calcul mental) : 50M ÷ 86 400 ≈ 580 par seconde."
      },
      {
        "q": "Votre estimation donne 300 To de nouvelles vidéos par an et 5 000 lectures/s. Que vous dit d'abord le chiffre du stockage ?",
        "options": [
          "Stocker les fichiers dans un object storage, pas dans la base",
          "Ajouter des serveurs d'app",
          "Utiliser un langage de programmation plus rapide"
        ],
        "why": "Des centaines de téraoctets de gros fichiers vont dans un object storage bon marché et scalable ; la base ne garde que les métadonnées."
      }
    ]
  }
});
