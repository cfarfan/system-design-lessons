// Français: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-tinyurl": {
    "title": "Concevoir TinyURL",
    "summary": "Construire un raccourcisseur de liens pour 100M de nouveaux liens par mois : IDs en base62, un key-value store, un cache et la bonne redirection.",
    "nodes": {
      "user": {
        "label": "Navigateur",
        "sub": "colle une URL longue"
      },
      "api": {
        "label": "Service URL",
        "sub": "stateless, 6 machines"
      },
      "est": {
        "label": "Coin de table",
        "sub": "≈ 40 écritures/s · ≈ 4 000 lectures/s"
      },
      "ids": {
        "label": "Service d'ID",
        "sub": "blocs de 1 000 IDs"
      },
      "kv": {
        "label": "Key-value store",
        "sub": "code → URL longue"
      },
      "cache": {
        "label": "Cache",
        "sub": "codes chauds"
      }
    },
    "edges": {
      "u-a": "URL longue",
      "a-u": "URL courte",
      "i-a": "plage d'ID",
      "a-k": "put",
      "a-c": "get"
    },
    "steps": [
      {
        "title": "Exigences et chiffres d'abord",
        "text": [
          "Les utilisateurs collent une URL longue et en obtiennent une courte ; quiconque clique est redirigé. Comptez 100M de nouveaux liens par mois et 100 clics par lien créé.",
          "Cela fait environ 40 écritures et 4 000 lectures par seconde. Un système <b>orienté lecture</b> : optimisez la redirection."
        ],
        "metrics": [
          {
            "label": "Nouveaux liens",
            "value": "100M / mois"
          },
          {
            "label": "Lecture : écriture",
            "value": "100 : 1"
          }
        ],
        "flows": [
          "URL longue"
        ]
      },
      {
        "title": "Un code court à partir d'un compteur",
        "text": [
          "Prenez un nombre unique et écrivez-le en <b>base62</b> (0–9, a–z, A–Z). Sept caractères donnent 62⁷ ≈ 3 500 milliards de codes, de quoi tenir 2 900 ans à ce rythme.",
          "Un service d'ID donne à chaque serveur un bloc de 1 000 numéros : les serveurs n'entrent jamais en collision et demandent rarement."
        ],
        "takeaway": "Compteur + base62 : court, unique, sans vérification de collision.",
        "subs": {
          "ids": "suivant : 125 000 002 000"
        },
        "metrics": [
          {
            "label": "Espace de codes",
            "value": "3 500 milliards"
          }
        ],
        "flows": [
          "1 000 IDs"
        ],
        "callout": "125 000 001 234 → « 2crtgwa »"
      },
      {
        "title": "Stocker code → URL dans un key-value store",
        "text": [
          "Chaque lien est une seule recherche par clé, sans jointure. Un <b>key-value store</b> comme DynamoDB ou Cassandra convient et se sharde facilement par code.",
          "À ~500 octets par ligne, une année de liens fait environ 600 Go."
        ],
        "metrics": [
          {
            "label": "Stockage / an",
            "value": "≈ 600 Go"
          }
        ],
        "flows": [
          "2crtgwa",
          "tiny.ly/2crtgwa"
        ]
      },
      {
        "title": "La redirection : 301 ou 302",
        "text": [
          "Un clic envoie <code>GET /2crtgwa</code>. Le service cherche l'URL et répond par une redirection.",
          "Un <b>301</b> (permanent) est mis en cache par les navigateurs, ce qui économise de la charge mais cache les clics répétés. Un <b>302</b> (temporaire) fait revenir chaque clic, ce qu'il vous faut pour les statistiques de clics."
        ],
        "subs": {
          "user": "clique le lien"
        },
        "labels": {
          "u-a": "clic",
          "a-u": "redirection",
          "a-k": "get"
        },
        "metrics": [
          {
            "label": "Lectures",
            "value": "4 000 / s"
          }
        ],
        "flows": [
          "GET /2crtgwa",
          "get",
          "302"
        ]
      },
      {
        "title": "Mettre en cache les liens chauds",
        "text": [
          "Quelques liens reçoivent la plupart des clics : un post viral peut en recevoir des millions en une heure. Un <b>cache</b> comme Redis devant le store leur répond depuis la mémoire.",
          "Consultez d'abord le cache ; en cas de miss, lisez le store et remplissez le cache."
        ],
        "subs": {
          "cache": "20% codes, 90% hits"
        },
        "metrics": [
          {
            "label": "Hit rate du cache",
            "value": "90%"
          },
          {
            "label": "Redirection",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "hit",
          "miss"
        ]
      },
      {
        "title": "Le design complet",
        "text": [
          "IDs de compteur en base62, un key-value store, un cache pour les codes chauds et un 302 pour les statistiques. Chaque pièce scale horizontalement de son côté.",
          "En entretien, dites les chiffres à voix haute : ils justifient chaque choix."
        ],
        "takeaway": "Estimez d'abord ; un système orienté lecture vit ou meurt par son cache.",
        "flows": [
          "clic",
          "hit",
          "302"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Le marketing veut compter chaque clic sur chaque lien court. Quel statut de redirection le service doit-il renvoyer ?",
        "options": [
          "301, pour que les navigateurs le mettent en cache",
          "302, pour que chaque clic atteigne le service",
          "200 avec le contenu de la page",
          "404 jusqu'à ce que le lien soit vérifié"
        ],
        "why": "Un 301 est mémorisé par le navigateur, donc les clics répétés ne vous parviennent jamais. Un 302 n'est pas mis en cache de cette façon : vous voyez chaque clic."
      },
      {
        "q": "Pourquoi donner à chaque serveur d'URL un bloc d'IDs au lieu de demander au service d'ID pour chaque nouveau lien ?",
        "options": [
          "Les blocs rendent les codes plus courts",
          "Cela supprime un appel réseau par lien et garde les IDs uniques",
          "Cela permet à deux serveurs de réutiliser le même ID sans danger",
          "Les blocs sont exigés par le base62"
        ],
        "why": "Une requête achète 1 000 numéros uniques. Les serveurs travaillent en local et n'entrent jamais en collision, même si quelques numéros sont perdus lors d'un crash."
      }
    ]
  },
  "design-chat": {
    "title": "Concevoir une app de chat",
    "summary": "Ana envoie un message à Ben pendant qu'il est hors ligne : gateways, stockage de messages, présence, notifications push et accusés de réception.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "téléphone, en ligne"
      },
      "gwa": {
        "label": "Gateway A",
        "sub": "socket d'Ana"
      },
      "chat": {
        "label": "Service chat",
        "sub": "ordonne et stocke"
      },
      "store": {
        "label": "Store de messages",
        "sub": "par conversation"
      },
      "pres": {
        "label": "Présence",
        "sub": "utilisateur → gateway"
      },
      "ben": {
        "label": "Ben",
        "sub": "téléphone, hors ligne"
      },
      "push": {
        "label": "Service push",
        "sub": "APNs / FCM"
      },
      "gwb": {
        "label": "Gateway B",
        "sub": "socket de Ben"
      }
    },
    "edges": {
      "a-g": "WebSocket",
      "g-c": "envoi",
      "c-s": "ajout",
      "c-p": "où est Ben ?",
      "c-n": "notifie",
      "n-b": "bannière",
      "c-g": "livre",
      "g-b": "WebSocket"
    },
    "steps": [
      {
        "title": "Chaque téléphone garde un socket ouvert",
        "text": [
          "L'app d'Ana ouvre un WebSocket vers une <b>gateway</b>, un serveur dont le seul rôle est de tenir des connexions. Avec 50M d'utilisateurs en ligne et ~50k sockets par machine, cela fait environ 1 000 gateways.",
          "Ana tape « Dîner à 20 h ? » et appuie sur envoyer."
        ],
        "metrics": [
          {
            "label": "En ligne",
            "value": "50M"
          },
          {
            "label": "Gateways",
            "value": "≈ 1 000"
          }
        ],
        "flows": [
          "Dîner à 20 h ?",
          "msg"
        ]
      },
      {
        "title": "Le stocker avant tout",
        "text": [
          "Le service chat donne au message un <b>numéro de séquence</b> dans la conversation et l'ajoute au store de messages, partitionné par id de conversation.",
          "Alors seulement Ana voit une coche : envoyé. Le message ne peut plus être perdu."
        ],
        "subs": {
          "store": "Ana–Ben : seq 812"
        },
        "metrics": [
          {
            "label": "Messages / jour",
            "value": "20 Md"
          }
        ],
        "flows": [
          "seq 812",
          "✓ envoyé",
          "✓"
        ]
      },
      {
        "title": "Où est Ben en ce moment ?",
        "text": [
          "Le service de <b>présence</b> tient une table de chaque utilisateur vers la gateway qui tient son socket, rafraîchie par des heartbeats toutes les 30 s.",
          "Pour Ben, il dit : pas de socket, vu pour la dernière fois à 9:41."
        ],
        "subs": {
          "pres": "Ben : absent depuis 9:41"
        },
        "flows": [
          "Ben ?",
          "hors ligne"
        ]
      },
      {
        "title": "Hors ligne : notifier, ne pas jeter",
        "text": [
          "Le message attend dans le store comme non livré. Le service chat demande au <b>service push</b> d'Apple ou de Google d'afficher une bannière sur le téléphone de Ben.",
          "Le push n'est qu'un coup de coude ; le store est la source de vérité."
        ],
        "takeaway": "Stocker d'abord, pousser ensuite.",
        "flows": [
          "notifie",
          "Ana : Dîner…"
        ]
      },
      {
        "title": "Ben se connecte et se synchronise",
        "text": [
          "Ben ouvre l'app. Son téléphone se connecte à la gateway B et indique le dernier numéro de séquence qu'il a : 811.",
          "Le service chat envoie tout ce qui suit 811 depuis le store, et Ana reçoit une seconde coche : <b>livré</b>."
        ],
        "subs": {
          "ben": "téléphone, en ligne",
          "pres": "Ben : gateway B"
        },
        "flows": [
          "depuis 811",
          "seq 812",
          "seq 812",
          "✓✓"
        ]
      },
      {
        "title": "Les accusés de lecture reviennent",
        "text": [
          "Quand Ben ouvre la conversation, son app envoie un <b>accusé de lecture</b> : « lu jusqu'à 812 ». Il parcourt le même chemin en sens inverse et les coches d'Ana passent au bleu.",
          "Les accusés sont aussi de petits messages, stockés et livrés de la même façon."
        ],
        "subs": {
          "ana": "voit ✓✓ lu"
        },
        "flows": [
          "lu 812",
          "lu",
          "lu",
          "lu"
        ]
      },
      {
        "title": "Le design complet",
        "text": [
          "Les gateways tiennent les sockets, le service chat ordonne et stocke, la présence sait qui est où, le push réveille les téléphones hors ligne, et les numéros de séquence permettent à tout appareil de rattraper son retard.",
          "Chaque partie scale de son côté : les gateways selon les connexions, le store selon les conversations."
        ],
        "takeaway": "Store durable + numéros de séquence = rien de perdu, rien dans le désordre.",
        "flows": [
          "msg",
          "msg",
          "msg",
          "msg"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Le téléphone de Ben est resté hors ligne une journée. Comment récupère-t-il chaque message manqué, dans l'ordre ?",
        "options": [
          "Le service push rejoue toutes les notifications",
          "Il envoie son dernier numéro de séquence et récupère tout ce qui suit depuis le store",
          "La gateway B a gardé les messages en mémoire",
          "Le téléphone d'Ana les renvoie quand Ben se connecte"
        ],
        "why": "Les numéros de séquence par conversation transforment le rattrapage en « donne-moi tout après N » depuis le store durable."
      },
      {
        "q": "Quand Ana doit-elle voir la coche unique « envoyé » ?",
        "options": [
          "Quand son téléphone remet le message à la gateway",
          "Après l'écriture du message dans le store de messages",
          "Quand le téléphone de Ben le reçoit",
          "Quand la notification push s'affiche"
        ],
        "why": "Envoyé veut dire durable : une fois dans le store, il survit aux crashs et sera livré. Livré et lu viennent plus tard."
      }
    ]
  },
  "design-news-feed": {
    "title": "Concevoir un fil d'actualité",
    "summary": "Sara poste une photo et ses 300 abonnés la voient en quelques secondes : service posts, file, workers de fan-out, cache de fils et classement.",
    "nodes": {
      "sara": {
        "label": "Sara",
        "sub": "300 abonnés"
      },
      "post": {
        "label": "Service posts",
        "sub": "enregistre le post"
      },
      "blob": {
        "label": "Object storage",
        "sub": "photo + CDN"
      },
      "queue": {
        "label": "File",
        "sub": "événements nouveau post"
      },
      "work": {
        "label": "Workers fan-out",
        "sub": "cherchent les abonnés"
      },
      "cache": {
        "label": "Cache des fils",
        "sub": "ids de posts par user"
      },
      "feed": {
        "label": "Service fil",
        "sub": "lit, classe"
      },
      "leo": {
        "label": "Leo",
        "sub": "un abonné"
      }
    },
    "edges": {
      "s-p": "photo",
      "p-b": "upload",
      "p-q": "nouveau post",
      "q-w": "événement",
      "w-c": "pousse l'id",
      "c-f": "ids",
      "f-l": "fil"
    },
    "steps": [
      {
        "title": "Sara poste une photo",
        "text": [
          "Sara partage une photo de 3 Mo avec une légende. Ses 300 abonnés, dont Leo, doivent la voir dans leur fil en quelques secondes.",
          "Le <b>service posts</b> enregistre le post : auteur, légende, heure. Partez de là et faites grandir le design pièce par pièce."
        ],
        "metrics": [
          {
            "label": "Abonnés",
            "value": "300"
          },
          {
            "label": "Cible",
            "value": "< 5 s"
          }
        ],
        "flows": [
          "post"
        ]
      },
      {
        "title": "Les photos vont dans l'object storage",
        "text": [
          "L'image de 3 Mo n'a rien à faire dans la base. Elle va dans un <b>object storage</b> comme S3, servi via un CDN ; la ligne du post ne garde que son URL.",
          "La base reste petite et rapide, et l'image se charge depuis un serveur proche de chaque lecteur."
        ],
        "subs": {
          "post": "légende + URL photo"
        },
        "metrics": [
          {
            "label": "Ligne du post",
            "value": "≈ 1 Ko"
          }
        ],
        "flows": [
          "3 Mo"
        ]
      },
      {
        "title": "Répondre à Sara maintenant, diffuser plus tard",
        "text": [
          "Mettre à jour 300 fils avant de répondre ferait attendre Sara. À la place, le service posts dépose un événement « nouveau post » dans une <b>file</b> et répond aussitôt.",
          "Sara voit « Publié » en 80 ms ; la partie lente se fait en arrière-plan."
        ],
        "takeaway": "Faites le minimum dans la requête ; mettez le reste en file.",
        "metrics": [
          {
            "label": "Attente de Sara",
            "value": "80 ms"
          }
        ],
        "flows": [
          "post 9001",
          "Publié"
        ]
      },
      {
        "title": "Les workers trouvent les abonnés",
        "text": [
          "Les <b>workers de fan-out</b> tirent les événements de la file. Pour le post 9001, ils chargent la liste des abonnés de Sara depuis le graphe social : 300 ids d'utilisateurs.",
          "Ajoutez des workers quand la file grossit ; chaque événement est indépendant."
        ],
        "subs": {
          "work": "300 ids d'abonnés"
        },
        "flows": [
          "post 9001"
        ]
      },
      {
        "title": "Pousser dans chaque fil",
        "text": [
          "Les workers ajoutent l'id 9001 en tête de la liste de chaque abonné dans le <b>cache des fils</b>, une liste Redis par utilisateur limitée aux 800 ids les plus récents.",
          "Trois cents petites écritures prennent environ 2 secondes au total."
        ],
        "subs": {
          "cache": "Leo : [9001, 8996, …]"
        },
        "metrics": [
          {
            "label": "Écritures",
            "value": "300"
          },
          {
            "label": "Dans tous les fils",
            "value": "≈ 2 s"
          }
        ],
        "flows": [
          "9001"
        ]
      },
      {
        "title": "Leo ouvre l'app : lire et classer",
        "text": [
          "Le <b>service fil</b> lit la liste d'ids de Leo, charge ces posts et les URLs des photos, puis les classe : récents, amis proches, susceptibles d'engager.",
          "La photo de Sara arrive près du haut du fil de Leo."
        ],
        "subs": {
          "leo": "voit la photo"
        },
        "metrics": [
          {
            "label": "Chargement du fil",
            "value": "≈ 60 ms"
          }
        ],
        "flows": [
          "GET /feed",
          "50 ids",
          "classé"
        ]
      },
      {
        "title": "Le design complet",
        "text": [
          "Chemin d'écriture : service posts, object storage, file, workers de fan-out, cache des fils. Chemin de lecture : cache des fils, service fil, classement.",
          "Chaque chemin scale de son côté, et les stars passent à la fusion à la lecture comme dans la leçon sur le fan-out."
        ],
        "takeaway": "Séparez le fil en chemin d'écriture et chemin de lecture ; une file les relie.",
        "flows": [
          "événement",
          "événement",
          "id",
          "ids",
          "fil"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Les workers de fan-out prennent 10 minutes de retard pendant un grand événement. Que faites-vous d'abord ?",
        "options": [
          "Faire mettre à jour les fils par le service posts lui-même",
          "Ajouter des workers de fan-out qui lisent la file",
          "Abandonner le cache des fils et interroger la base à la lecture",
          "Empêcher les utilisateurs de poster des photos"
        ],
        "why": "La file absorbe les rafales et les événements sont indépendants : plus de consommateurs la vident plus vite sans toucher au chemin des posts."
      },
      {
        "q": "Pourquoi la ligne du post stocke-t-elle une URL de photo au lieu de l'image ?",
        "options": [
          "Les bases ne peuvent pas stocker de données binaires",
          "Les gros blobs gonflent la base ; un object storage plus un CDN les servent moins cher et plus près",
          "Les URLs sont chiffrées",
          "Les images casseraient le classement"
        ],
        "why": "Gardez la base petite et chaude. Les gros volumes d'octets vont dans l'object storage, mis en cache en bordure par un CDN."
      }
    ]
  },
  "design-typeahead": {
    "title": "Concevoir l'autocomplétion",
    "summary": "Taper « sys » doit renvoyer 5 suggestions en moins de 50 ms : un trie avec des top 5 précalculés, un cache et des reconstructions horaires à partir des logs de requêtes.",
    "nodes": {
      "user": {
        "label": "Champ de recherche",
        "sub": "a tapé « sys »"
      },
      "api": {
        "label": "Service suggest",
        "sub": "≈ 100k req/s"
      },
      "c1": {
        "label": "s"
      },
      "c2": {
        "label": "sy"
      },
      "c3": {
        "label": "sys"
      },
      "cache": {
        "label": "Cache",
        "sub": "préfixes chauds"
      },
      "logs": {
        "label": "Logs de requêtes",
        "sub": "chaque recherche"
      },
      "build": {
        "label": "Builder de trie",
        "sub": "batch, chaque heure"
      }
    },
    "edges": {
      "u-a": "frappe",
      "1-2": "y",
      "2-3": "s",
      "a-c": "get « sys »",
      "a-l": "recherché",
      "l-b": "comptes",
      "b-t": "nouveau trie"
    },
    "groups": {
      "trie": "trie en mémoire"
    },
    "steps": [
      {
        "title": "Cinq suggestions par frappe",
        "text": [
          "Chaque frappe envoie le préfixe actuel. Taper « sys » doit afficher 5 suggestions en moins de 50 ms, sinon ça paraît lent.",
          "Au pic, cela fait environ <b>100k requêtes par seconde</b>, presque toutes des lectures. Les écritures (nouvelles requêtes populaires) peuvent avoir une heure de retard."
        ],
        "metrics": [
          {
            "label": "Budget",
            "value": "< 50 ms"
          },
          {
            "label": "Pic",
            "value": "100k req/s"
          }
        ],
        "flows": [
          "s",
          "sy",
          "sys"
        ]
      },
      {
        "title": "Un trie : un nœud par préfixe",
        "text": [
          "Un <b>trie</b> stocke les chaînes caractère par caractère : depuis la racine, suivez « s », puis « y », puis « s ». Chaque nœud représente un préfixe.",
          "Parcourir trois caractères prend trois étapes, quel que soit le nombre de millions de requêtes stockées."
        ],
        "flows": [
          "s",
          "y",
          "s"
        ]
      },
      {
        "title": "Stocker la réponse dans le nœud",
        "text": [
          "Parcourir tout le sous-arbre sous « sys » serait lent. À la place, chaque nœud garde son <b>top 5</b> des complétions les plus populaires, calculé à l'avance.",
          "Répondre, c'est maintenant : aller jusqu'au nœud, renvoyer sa liste."
        ],
        "takeaway": "Précalculez la réponse ; ne cherchez pas au moment de la requête.",
        "metrics": [
          {
            "label": "Recherche",
            "value": "≈ 1 ms"
          }
        ],
        "flows": [
          "top 5"
        ],
        "callout": "system design · sysadmin · system of a down · sys32 · systemctl"
      },
      {
        "title": "Mettre en cache les préfixes chauds",
        "text": [
          "Les préfixes courts comme « s » ou « sys » sont tapés par des millions de gens. Un <b>cache</b> devant y répond sans toucher le trie, et les navigateurs peuvent garder un résultat une heure.",
          "Le trie lui-même est répliqué sur de nombreux serveurs."
        ],
        "metrics": [
          {
            "label": "Cache hits",
            "value": "85%"
          },
          {
            "label": "p99",
            "value": "20 ms"
          }
        ],
        "flows": [
          "sys"
        ]
      },
      {
        "title": "Logger ce que les gens cherchent",
        "text": [
          "Chaque recherche terminée est ajoutée aux <b>logs de requêtes</b>. La popularité vient de ces comptes, pas des frappes.",
          "Le logging est fire-and-forget, pour ne jamais ralentir la réponse."
        ],
        "subs": {
          "logs": "2 Md recherches / jour"
        },
        "flows": [
          "system design"
        ]
      },
      {
        "title": "Reconstruire par batch, basculer d'un coup",
        "text": [
          "Chaque heure, un <b>job batch</b> agrège les logs, reconstruit le trie avec des top 5 frais, et les serveurs basculent sur la nouvelle copie en une seule étape.",
          "Mettre à jour les comptes en direct à chaque recherche transformerait une structure en lecture seule en point chaud d'écriture."
        ],
        "metrics": [
          {
            "label": "Fraîcheur",
            "value": "≤ 1 h"
          }
        ],
        "flows": [
          "comptes",
          "trie v2"
        ]
      },
      {
        "title": "Le design complet",
        "text": [
          "Chemin de lecture : cache, puis un trie en mémoire dont les nœuds gardent des top 5 précalculés. Chemin d'écriture : logs, agrégation horaire, reconstruction et bascule.",
          "Des lectures rapides achetées au prix de suggestions un peu datées, un bon compromis ici."
        ],
        "takeaway": "Autocomplétion = réponses précalculées, servies depuis la mémoire, rafraîchies par batch.",
        "flows": [
          "sys",
          "hit",
          "top 5"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un terme lié à une actualité brûlante devient tendance. Avec des reconstructions horaires, quand apparaît-il dans les suggestions ?",
        "options": [
          "À la frappe suivante",
          "Après la prochaine reconstruction, jusqu'à une heure plus tard",
          "Jamais, les tries ne peuvent pas changer",
          "Seulement après avoir vidé le cache à la main"
        ],
        "why": "Les mises à jour par batch échangent la fraîcheur contre des lectures rapides et simples. Les équipes qui ont besoin de minutes ajoutent une petite couche temps réel pour les termes tendance."
      },
      {
        "q": "Pourquoi stocker le top 5 des complétions dans chaque nœud du trie ?",
        "options": [
          "Pour économiser de la mémoire",
          "Pour qu'une requête n'ait jamais à parcourir le sous-arbre sous le préfixe",
          "Parce que les tries ne peuvent avoir que 5 enfants",
          "Pour accélérer les reconstructions"
        ],
        "why": "Parcourir toutes les complétions d'un préfixe court pourrait toucher des millions de nœuds. Une liste précalculée fait de chaque requête un court parcours plus une lecture."
      }
    ]
  }
});
