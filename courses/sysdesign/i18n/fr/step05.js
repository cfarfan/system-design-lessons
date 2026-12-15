// Français: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cap-partition": {
    "title": "CAP : quand le réseau se coupe",
    "summary": "Deux data centers perdent le lien qui les relie, et vous devez choisir : refuser les écritures, ou les accepter des deux côtés et réconcilier ensuite.",
    "nodes": {
      "rule": {
        "label": "Choisir par type de donnée",
        "sub": "argent → refuser (C) · likes → accepter (A)"
      },
      "east": {
        "label": "Copie Est",
        "sub": "solde 100 $"
      },
      "west": {
        "label": "Copie Ouest",
        "sub": "solde 100 $"
      },
      "ue": {
        "label": "Utilisateurs Est",
        "sub": "envoient des écritures"
      },
      "uw": {
        "label": "Utilisateurs Ouest",
        "sub": "envoient des écritures"
      }
    },
    "edges": {
      "rep": "réplication",
      "cut": "lien coupé",
      "heal": "lien rétabli",
      "ue-e": "écriture",
      "uw-w": "écriture"
    },
    "groups": {
      "g-east": "Data center Est",
      "g-west": "Data center Ouest"
    },
    "steps": [
      {
        "title": "Deux copies, synchronisées",
        "text": [
          "Une banque garde une copie de chaque compte dans deux data centers. Chaque écriture arrive sur la copie la plus proche et est <b>répliquée</b> vers l'autre par un lien privé : les deux affichent toujours 100 $."
        ],
        "metrics": [
          {
            "label": "Copies",
            "value": "2"
          },
          {
            "label": "Lien",
            "value": "actif"
          }
        ],
        "flows": [
          "écriture",
          "copie"
        ]
      },
      {
        "title": "Le lien entre eux est coupé",
        "text": [
          "Une fibre coupée sépare le réseau. Les deux data centers tournent toujours et reçoivent toujours du trafic, mais ne peuvent plus se parler. C'est une <b>partition réseau</b>.",
          "Les partitions ne sont pas une option : à grande échelle, elles arrivent. La seule question est ce que fait ensuite chaque côté."
        ],
        "metrics": [
          {
            "label": "Lien",
            "value": "coupé"
          }
        ],
        "callout": "Est injoignable. En panne, ou juste loin ?"
      },
      {
        "title": "Choix 1 : rester cohérent, refuser les écritures",
        "text": [
          "L'Ouest ne peut pas confirmer ce que l'Est a accepté, donc il refuse les écritures jusqu'au retour du lien. Un client qui veut retirer 80 $ reçoit une erreur plutôt qu'un solde peut-être faux.",
          "C'est le choix <b>CP</b> : toujours correct, parfois indisponible."
        ],
        "takeaway": "Cohérent (CP) : une seule vraie réponse, mais certains utilisateurs voient des erreurs.",
        "subs": {
          "west": "lecture seule jusqu'au retour"
        },
        "metrics": [
          {
            "label": "Écritures Ouest",
            "value": "refusées"
          },
          {
            "label": "Solde",
            "value": "toujours juste"
          }
        ],
        "flows": [
          "-80 $",
          "erreur"
        ]
      },
      {
        "title": "Choix 2 : rester disponible, accepter des deux côtés",
        "text": [
          "Imaginez maintenant un compteur de likes. Les deux côtés continuent d'accepter les likes, personne ne voit d'erreur, mais l'Est et l'Ouest affichent maintenant des nombres différents.",
          "C'est le choix <b>AP</b> : répond toujours, parfois périmé."
        ],
        "takeaway": "Disponible (AP) : chaque requête obtient une réponse, les copies divergent.",
        "subs": {
          "east": "likes 1 041",
          "west": "likes 1 038"
        },
        "metrics": [
          {
            "label": "Écritures",
            "value": "acceptées"
          },
          {
            "label": "Copies",
            "value": "divergent"
          }
        ],
        "flows": [
          "+1",
          "+1"
        ]
      },
      {
        "title": "Le lien revient : réconcilier",
        "text": [
          "Une fois la fibre réparée, les deux côtés s'échangent ce qu'ils ont manqué et fusionnent. Les likes se fusionnent facilement : on additionne les deux côtés. Cette <b>réconciliation</b> est le prix du choix de la disponibilité."
        ],
        "subs": {
          "east": "likes 1 044",
          "west": "likes 1 044"
        },
        "metrics": [
          {
            "label": "Lien",
            "value": "actif"
          },
          {
            "label": "Copies",
            "value": "de nouveau d'accord"
          }
        ],
        "flows": [
          "+6",
          "+3"
        ]
      },
      {
        "title": "Choisir par type de donnée",
        "text": [
          "<b>CAP</b> (cohérence, disponibilité, tolérance aux partitions) n'est pas un interrupteur unique pour toute l'entreprise. Un solde qui ne doit jamais être faux choisit la cohérence ; un compteur qui peut être brièvement faux choisit la disponibilité.",
          "Demandez-vous : qu'est-ce qui fait le plus mal pendant une coupure, une erreur ou un mauvais chiffre ?"
        ],
        "takeaway": "Pendant une partition, vous gardez la cohérence ou la disponibilité, pas les deux."
      }
    ],
    "quiz": [
      {
        "q": "Une partition coupe vos deux régions. Votre service stocke des réservations de sièges d'avion. Quel choix convient ?",
        "options": [
          "Accepter les réservations des deux côtés et fusionner ensuite",
          "Refuser les réservations du côté qui ne joint plus l'autre",
          "Continuer d'accepter, puis supprimer la réservation la plus récente",
          "Couper la réplication pour de bon"
        ],
        "why": "Deux personnes sur le même siège, c'est pire qu'une courte erreur : les sièges choisissent la cohérence (CP)."
      },
      {
        "q": "Quelle donnée convient le mieux au choix disponible (AP) ?",
        "options": [
          "Un virement bancaire",
          "Le stock du dernier article disponible",
          "Le nombre de vues d'une vidéo",
          "Un nom d'utilisateur unique"
        ],
        "why": "Un nombre de vues peut être brièvement faux et se fusionne facilement en additionnant ; les autres cassent si deux côtés divergent."
      }
    ]
  },
  "strong-vs-eventual": {
    "title": "Cohérence forte ou à terme",
    "summary": "Un commentaire, trois copies sur trois continents : attendre toutes les copies (200 ms) ou répondre tout de suite (8 ms) et les laisser rattraper.",
    "nodes": {
      "you": {
        "label": "Vous",
        "sub": "postez un commentaire"
      },
      "pri": {
        "label": "Primaire",
        "sub": "Virginie"
      },
      "fra": {
        "label": "Francfort",
        "sub": "réplica"
      },
      "tok": {
        "label": "Tokyo",
        "sub": "réplica"
      },
      "friend": {
        "label": "Ami",
        "sub": "lit à Tokyo"
      }
    },
    "edges": {
      "w": "écriture",
      "ack": "ack",
      "r1": "copie",
      "r2": "copie",
      "rd": "lecture"
    },
    "steps": [
      {
        "title": "Une écriture, trois copies",
        "text": [
          "Vous postez un commentaire depuis votre téléphone. L'écriture va à la base <b>primaire</b> en Virginie (le leader de l'étape 3), qui garde des réplicas (ses followers) à Francfort et à Tokyo pour que les lecteurs là-bas aient des réponses rapides.",
          "Quand la primaire doit-elle vous dire « enregistré » ?"
        ],
        "metrics": [
          {
            "label": "Copies",
            "value": "3"
          }
        ],
        "flows": [
          "commentaire"
        ]
      },
      {
        "title": "Forte : attendre chaque copie",
        "text": [
          "Avec la <b>cohérence forte</b>, la primaire envoie le commentaire aux deux réplicas et attend que chacun confirme. Seulement alors elle vous répond.",
          "Traverser deux fois les océans, c'est lent : votre tap met 200 ms à revenir."
        ],
        "takeaway": "Forte : ack seulement quand chaque copie a l'écriture.",
        "subs": {
          "fra": "a le commentaire",
          "tok": "a le commentaire"
        },
        "metrics": [
          {
            "label": "Temps d'ack",
            "value": "200 ms"
          }
        ],
        "flows": [
          "copie",
          "copie",
          "ok",
          null,
          "enregistré"
        ]
      },
      {
        "title": "Le bénéfice : personne ne lit de vieilles données",
        "text": [
          "Votre ami à Tokyo ouvre le post tout de suite. Tokyo a déjà le commentaire, car l'ack l'a attendu. Chaque lecteur, où qu'il soit, voit la dernière écriture."
        ],
        "metrics": [
          {
            "label": "Temps d'ack",
            "value": "200 ms"
          },
          {
            "label": "Lectures périmées",
            "value": "0"
          }
        ],
        "flows": [
          "lecture",
          "commentaire"
        ]
      },
      {
        "title": "À terme : ack maintenant, copie plus tard",
        "text": [
          "Avec la <b>cohérence à terme</b> (eventual), la primaire enregistre localement et vous répond tout de suite. Les copies vers Francfort et Tokyo partent ensuite, en arrière-plan.",
          "Votre tap revient en 8 ms."
        ],
        "subs": {
          "fra": "en rattrapage",
          "tok": "en rattrapage"
        },
        "metrics": [
          {
            "label": "Temps d'ack",
            "value": "8 ms"
          }
        ],
        "flows": [
          "enregistré",
          "copie",
          "copie"
        ]
      },
      {
        "title": "Le coût : une courte fenêtre périmée",
        "text": [
          "Si votre ami lit Tokyo pendant les ~300 ms avant l'arrivée de la copie, le commentaire n'y est pas encore. Un instant plus tard, il y est. Les copies s'accordent <b>à terme</b>, pas instantanément."
        ],
        "takeaway": "À terme : acks rapides, mais les lecteurs peuvent brièvement voir de vieilles données.",
        "metrics": [
          {
            "label": "Temps d'ack",
            "value": "8 ms"
          },
          {
            "label": "Replication lag",
            "value": "~300 ms"
          }
        ],
        "flows": [
          "lecture",
          "pas de commentaire"
        ]
      },
      {
        "title": "Entre les deux : lire ses propres écritures",
        "text": [
          "La lecture périmée qui agace le plus, c'est la sienne : « Je l'ai posté, où est-il passé ? » Le <b>read-your-writes</b> envoie vos lectures à la primaire pendant quelques secondes après votre écriture : vous voyez toujours votre commentaire.",
          "Vos amis peuvent encore avoir un instant de retard, et personne ne le remarque."
        ],
        "takeaway": "Choisissez la garantie la plus faible que les utilisateurs ne remarqueront pas.",
        "labels": {
          "w": "lecture",
          "ack": "à jour"
        },
        "metrics": [
          {
            "label": "Temps d'ack",
            "value": "8 ms"
          },
          {
            "label": "Vos lectures",
            "value": "toujours à jour"
          }
        ],
        "flows": [
          "lecture",
          "votre commentaire"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Une boutique affiche « plus que 3 en stock » depuis un réplica à cohérence à terme. Quel est le risque ?",
        "options": [
          "Les écritures deviennent plus lentes",
          "Le chiffre peut dater de quelques centaines de millisecondes",
          "Le réplica va perdre les données",
          "Les lecteurs voient des erreurs au lieu d'un chiffre"
        ],
        "why": "La cohérence à terme échange de la fraîcheur contre de la vitesse : les lectures peuvent être brièvement périmées, mais elles répondent."
      },
      {
        "q": "Un utilisateur modifie son profil, rafraîchit et voit l'ancien nom. Quelle garantie règle ça au moindre coût ?",
        "options": [
          "La cohérence forte pour chaque lecture et écriture",
          "Le read-your-writes pour cet utilisateur",
          "Couper la réplication",
          "Un TTL de cache plus long"
        ],
        "why": "Seul l'auteur a besoin de voir le changement tout de suite : envoyez ses lectures vers une copie à jour et gardez le reste rapide."
      }
    ]
  },
  "bloom-filter": {
    "title": "Bloom filter : « sûrement pas ici »",
    "summary": "Un formulaire d'inscription vérifie si un nom d'utilisateur est pris sans lire la base, avec une rangée de bits et trois hashes.",
    "nodes": {
      "user": {
        "label": "Inscription",
        "sub": "ce nom est-il libre ?"
      },
      "bf": {
        "label": "Bloom filter",
        "sub": "10 bits · 3 hashes"
      },
      "db": {
        "label": "Base users",
        "sub": "1 Md de noms sur disque"
      },
      "b0": {
        "label": "0",
        "tag": "0"
      },
      "b1": {
        "label": "0",
        "tag": "1"
      },
      "b1on": {
        "label": "1",
        "tag": "1"
      },
      "b2": {
        "label": "0",
        "tag": "2"
      },
      "b2on": {
        "label": "1",
        "tag": "2"
      },
      "b3": {
        "label": "0",
        "tag": "3"
      },
      "b4": {
        "label": "0",
        "tag": "4"
      },
      "b4on": {
        "label": "1",
        "tag": "4"
      },
      "b5": {
        "label": "0",
        "tag": "5"
      },
      "b6": {
        "label": "0",
        "tag": "6"
      },
      "b7": {
        "label": "0",
        "tag": "7"
      },
      "b7on": {
        "label": "1",
        "tag": "7"
      },
      "b8": {
        "label": "0",
        "tag": "8"
      },
      "b8on": {
        "label": "1",
        "tag": "8"
      },
      "b9": {
        "label": "0",
        "tag": "9"
      },
      "rule": {
        "label": "Un 0 → sûrement libre",
        "sub": "que des 1 → peut-être pris : demander à la base"
      }
    },
    "edges": {
      "u-db": "pris ?",
      "u-bf": "nom",
      "bf-db": "si peut-être"
    },
    "groups": {
      "g-bits": "Tableau de bits en mémoire"
    },
    "steps": [
      {
        "title": "Chaque frappe touche le disque",
        "text": [
          "Un formulaire d'inscription vérifie « ce nom est-il pris ? » pendant que vous tapez. Avec 1 milliard d'utilisateurs, chaque vérification est une lecture de base sur disque, et la plupart des noms essayés sont en fait libres.",
          "Beaucoup de lectures pour apprendre « non »."
        ],
        "metrics": [
          {
            "label": "Vérifs / s",
            "value": "20 000"
          },
          {
            "label": "Lectures DB / vérif",
            "value": "1"
          }
        ],
        "flows": [
          "« zoe » ?",
          "libre"
        ]
      },
      {
        "title": "Une rangée de bits et quelques hashes",
        "text": [
          "Placez un <b>Bloom filter</b> devant la base : une rangée de bits, tous à 0 au départ, plus 3 fonctions de hachage. Chaque hash transforme un nom en une position de bit.",
          "Ici, il est minuscule, 10 bits, pour que vous puissiez le suivre."
        ],
        "metrics": [
          {
            "label": "Bits à 1",
            "value": "0 sur 10"
          }
        ],
        "flows": [
          "nom"
        ]
      },
      {
        "title": "Ajouter « ana » met trois bits à 1",
        "text": [
          "Quand « ana » s'inscrit, les trois hashes donnent les positions 1, 4 et 7. Le filtre passe ces bits à 1. Il ne stocke jamais le nom lui-même, seulement les bits."
        ],
        "metrics": [
          {
            "label": "Bits à 1",
            "value": "3 sur 10"
          }
        ],
        "flows": [
          "ana",
          null,
          null
        ],
        "callout": "ana → 1, 4, 7"
      },
      {
        "title": "« bob » partage un bit",
        "text": [
          "« bob » se hache en 2, 4 et 8. Le bit 4 est déjà à 1 grâce à « ana » : les noms se <b>chevauchent</b> dans le tableau. Ce chevauchement garde le filtre petit, et le rend incertain."
        ],
        "metrics": [
          {
            "label": "Bits à 1",
            "value": "5 sur 10"
          }
        ],
        "flows": [
          "bob",
          null,
          null
        ],
        "callout": "bob → 2, 4, 8"
      },
      {
        "title": "« zoe » : un seul 0 veut dire sûrement libre",
        "text": [
          "Vérifier « zoe » donne 1, 5 et 8. Le bit 5 est toujours à 0 : personne nommé « zoe » n'a jamais été ajouté. La réponse est <b>sûrement pas ici</b>, sans aucune lecture de base."
        ],
        "takeaway": "Un seul bit à 0 prouve que le nom n'a jamais été ajouté.",
        "metrics": [
          {
            "label": "Lectures DB",
            "value": "0"
          },
          {
            "label": "Réponse",
            "value": "libre"
          }
        ],
        "flows": [
          "zoe",
          null,
          null
        ],
        "callout": "zoe → 1, 5, 8 · bit 5 à 0"
      },
      {
        "title": "« eve » : que des 1 veut dire peut-être",
        "text": [
          "« eve » se hache en 1, 2 et 7 : tous à 1, mais à cause d'« ana » et « bob », pas d'« eve ». Le filtre ne peut dire que « peut-être », donc celui-ci va à la base, qui répond libre. C'est un <b>faux positif</b> : une lecture gaspillée, jamais une mauvaise réponse."
        ],
        "metrics": [
          {
            "label": "Lectures DB",
            "value": "1"
          },
          {
            "label": "Réponse",
            "value": "libre"
          }
        ],
        "flows": [
          "eve",
          null,
          null,
          "vérif"
        ],
        "callout": "eve → 1, 2, 7 · tous à 1 → peut-être"
      },
      {
        "title": "À l'échelle réelle",
        "text": [
          "Pour 1 milliard de noms, environ 9,6 milliards de bits (~1,2 Go de RAM) et 7 hashes donnent un <b>taux de faux positifs</b> de 1%. Ainsi, 99 noms libres sur 100 sont répondus depuis la mémoire, et la base ne voit que les cas « peut-être »."
        ],
        "takeaway": "Bloom filter : le « non » est certain, le « oui » est un peut-être à vérifier.",
        "subs": {
          "bf": "1 Md de noms · 7 hashes"
        },
        "metrics": [
          {
            "label": "Mémoire",
            "value": "~1,2 Go"
          },
          {
            "label": "Faux positifs",
            "value": "1%"
          },
          {
            "label": "Lectures DB évitées",
            "value": "99%"
          }
        ],
        "flows": [
          "nom",
          "1%"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un Bloom filter dit qu'une URL n'est PAS dans la liste des sites de malware connus. À quel point pouvez-vous en être sûr ?",
        "options": [
          "Environ 99%, le taux de faux positifs",
          "Certain : un bit à 0 veut dire qu'elle n'a jamais été ajoutée",
          "Pas du tout avant d'avoir vérifié la base",
          "Cela dépend du nombre de hashes qui correspondent"
        ],
        "why": "Les Bloom filters n'ont pas de faux négatifs. Ajouter une URL met tous ses bits à 1, donc un 0 parmi eux prouve qu'elle n'a jamais été ajoutée."
      },
      {
        "q": "Le taux de faux positifs de votre filtre est passé de 1% à 20%. Que s'est-il probablement passé ?",
        "options": [
          "Une fonction de hachage a cassé",
          "Bien plus d'éléments ont été ajoutés que prévu à sa création, donc la plupart des bits sont maintenant à 1",
          "Des éléments en ont été supprimés",
          "La base est devenue plus lente"
        ],
        "why": "À mesure que le tableau se remplit de 1, plus de recherches trouvent tous leurs bits mis à 1 par d'autres éléments. Dimensionnez le filtre pour le volume prévu, ou reconstruisez-le plus grand."
      }
    ]
  }
});
