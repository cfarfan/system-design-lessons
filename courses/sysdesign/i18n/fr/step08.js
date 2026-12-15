// Français: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "leader-election": {
    "title": "Élection de leader",
    "summary": "Trois nœuds de base de données s'accordent sur un leader ; quand il plante, un nouveau est élu en environ 300 ms et le term passe de 4 à 5.",
    "nodes": {
      "cl": {
        "label": "Serveurs d'app",
        "sub": "envoient des écritures"
      },
      "a": {
        "label": "Nœud A",
        "sub": "LEADER · term 4"
      },
      "b": {
        "label": "Nœud B",
        "sub": "follower · term 4"
      },
      "c": {
        "label": "Nœud C",
        "sub": "follower · term 4"
      }
    },
    "edges": {
      "cl-a": "écriture",
      "a-b": "heartbeat",
      "a-c": "heartbeat",
      "b-c": "demande de vote",
      "cl-b": "écriture",
      "b-a": "heartbeat"
    },
    "steps": [
      {
        "title": "Un seul nœud prend les écritures",
        "text": [
          "Une base de données tourne sur trois nœuds. Pour éviter que deux nœuds acceptent des écritures contradictoires, ils s'accordent sur un seul <b>leader</b>. Seul le nœud A prend les écritures ; B et C copient ce qu'il fait.",
          "Chaque période de leadership a un numéro, le term. En ce moment, c'est le term 4."
        ],
        "metrics": [
          {
            "label": "Term",
            "value": "4"
          },
          {
            "label": "Leader",
            "value": "A"
          }
        ],
        "flows": [
          "écriture"
        ]
      },
      {
        "title": "« Je suis toujours là », toutes les 50 ms",
        "text": [
          "Le leader envoie un <b>heartbeat</b> à chaque follower toutes les 50 ms. Chaque follower a un minuteur, réglé sur une valeur aléatoire entre 150 et 300 ms, qui redémarre à chaque heartbeat. Tant que les battements arrivent, personne ne lance d'élection."
        ],
        "metrics": [
          {
            "label": "Heartbeat",
            "value": "toutes les 50 ms"
          },
          {
            "label": "Timeout",
            "value": "150–300 ms"
          }
        ],
        "flows": [
          "beat",
          "beat"
        ]
      },
      {
        "title": "Le leader plante",
        "text": [
          "Le nœud A perd son alimentation. Les heartbeats s'arrêtent. Les écritures commencent à échouer. Le minuteur aléatoire de B se trouve être plus court, 180 ms, donc B le remarque en premier.",
          "Les minuteurs aléatoires sont voulus : ils rendent peu probable que deux followers lancent une élection au même moment."
        ],
        "subs": {
          "a": "planté"
        },
        "metrics": [
          {
            "label": "Leader",
            "value": "aucun"
          }
        ],
        "callout": "Aucun heartbeat depuis 180 ms. Leader parti ?"
      },
      {
        "title": "B demande des votes pour le term 5",
        "text": [
          "B passe le term à 5, vote pour lui-même et demande son vote à C. C n'a pas encore voté au term 5, donc il dit oui. Deux sur trois, c'est une <b>majorité</b> : B gagne.",
          "Un nœud ne peut voter qu'une fois par term, donc deux leaders ne peuvent jamais gagner le même term."
        ],
        "subs": {
          "b": "candidat · term 5",
          "c": "a voté B · term 5"
        },
        "metrics": [
          {
            "label": "Term",
            "value": "5"
          },
          {
            "label": "Votes",
            "value": "2 / 3"
          }
        ],
        "flows": [
          "vote ? term 5",
          "oui"
        ]
      },
      {
        "title": "Nouveau leader en environ 300 ms",
        "text": [
          "B est maintenant le leader du term 5. Il commence à envoyer des heartbeats à C, et les serveurs d'app envoient leurs écritures à B. Du crash au nouveau leader, il s'est écoulé environ 300 ms."
        ],
        "takeaway": "Des heartbeats manqués déclenchent une élection ; une majorité choisit le nouveau leader.",
        "subs": {
          "b": "LEADER · term 5",
          "c": "follower · term 5"
        },
        "labels": {
          "b-c": "heartbeat"
        },
        "metrics": [
          {
            "label": "Failover",
            "value": "~300 ms"
          },
          {
            "label": "Leader",
            "value": "B"
          }
        ],
        "flows": [
          "beat",
          "écriture"
        ]
      },
      {
        "title": "L'ancien leader revient",
        "text": [
          "A redémarre, croyant toujours diriger le term 4. Son premier message de B porte le term 5. Un <b>term</b> plus élevé gagne toujours : A se retire et devient follower. Pas de <b>split brain</b> (deux nœuds qui se prennent tous deux pour le leader et acceptent des écritures)."
        ],
        "takeaway": "Les terms permettent à un leader dépassé de s'en rendre compte.",
        "subs": {
          "a": "follower · term 5"
        },
        "metrics": [
          {
            "label": "Term",
            "value": "5"
          },
          {
            "label": "Leaders",
            "value": "1"
          }
        ],
        "flows": [
          "term 5"
        ],
        "callout": "Term 5 > mon term 4. Je me retire."
      }
    ],
    "quiz": [
      {
        "q": "Pourquoi un cluster a-t-il en général un nombre impair de nœuds, comme 3 ou 5 ?",
        "options": [
          "Les nombres impairs se hachent mieux",
          "Une majorité exige plus de la moitié, et un nœud pair en plus coûte sans tolérer plus de pannes",
          "Les leaders doivent être au milieu",
          "Les heartbeats ne marchent qu'avec un nombre impair"
        ],
        "why": "3 nœuds survivent à 1 panne (majorité 2) ; 4 nœuds n'en survivent toujours qu'à 1 (majorité 3). Le 4e nœud n'apporte rien à la disponibilité."
      },
      {
        "q": "Une coupure réseau laisse l'ancien leader seul d'un côté et deux followers de l'autre. Que se passe-t-il ?",
        "options": [
          "Les deux côtés gardent un leader et acceptent des écritures",
          "Les deux followers élisent un nouveau leader avec un term plus élevé ; l'ancien leader isolé ne peut pas atteindre de majorité",
          "Rien jusqu'à ce que le réseau se rétablisse",
          "L'ancien leader gagne parce qu'il était là en premier"
        ],
        "why": "Seul un côté majoritaire peut élire un leader ou valider des écritures. Le nœud isolé peut se croire leader, mais il ne peut pas obtenir l'accord de 2 sur 3."
      }
    ]
  },
  "fencing-token": {
    "title": "Les verrous ont besoin de fencing tokens",
    "summary": "Un worker figé par une pause de garbage collection continue d'écrire après l'expiration de son verrou ; des tokens numérotés permettent au stockage de rejeter l'écriture périmée.",
    "nodes": {
      "w1": {
        "label": "Worker 1",
        "sub": "modifie la facture 812"
      },
      "w2": {
        "label": "Worker 2",
        "sub": "attend le verrou"
      },
      "lock": {
        "label": "Service de verrous",
        "sub": "verrou facture 812"
      },
      "st": {
        "label": "Stockage fichiers",
        "sub": "facture 812"
      }
    },
    "edges": {
      "w1-l": "acquiert",
      "w2-l": "acquiert",
      "w1-s": "écriture",
      "w2-s": "écriture"
    },
    "steps": [
      {
        "title": "Un seul rédacteur à la fois",
        "text": [
          "Deux workers peuvent régénérer la facture 812, mais un seul peut l'écrire à la fois. Le worker 1 demande au service de verrous et obtient le verrou sous forme de <b>bail</b> (lease) : valable 10 s, pour qu'un worker planté ne puisse pas le garder éternellement."
        ],
        "subs": {
          "lock": "tenu par W1 · 10 s"
        },
        "metrics": [
          {
            "label": "Bail",
            "value": "10 s"
          }
        ],
        "flows": [
          "acquiert",
          "à toi, 10 s"
        ]
      },
      {
        "title": "Le worker 1 se fige",
        "text": [
          "Juste après avoir obtenu le verrou, le worker 1 subit une <b>pause de garbage collection</b> de 15 secondes : tout le processus s'arrête, sans conscience du temps qui passe. À 10 s, le bail expire."
        ],
        "subs": {
          "w1": "pause GC · 15 s",
          "lock": "bail expiré"
        },
        "metrics": [
          {
            "label": "Pause",
            "value": "15 s"
          },
          {
            "label": "Bail",
            "value": "expiré"
          }
        ],
        "callout": "Figé. Se croit toujours détenteur du verrou."
      },
      {
        "title": "Le worker 2 prend le verrou et écrit",
        "text": [
          "Le verrou est libre, donc le worker 2 l'obtient, comme prévu. Il écrit la nouvelle version de la facture dans le stockage. Jusqu'ici, tout est correct."
        ],
        "subs": {
          "lock": "tenu par W2",
          "st": "version de W2",
          "w2": "tient le verrou"
        },
        "metrics": [
          {
            "label": "Détenteur",
            "value": "Worker 2"
          }
        ],
        "flows": [
          "acquiert",
          "à toi",
          "écriture"
        ]
      },
      {
        "title": "Le worker 1 se réveille et écrase",
        "text": [
          "La pause du worker 1 se termine. De son point de vue, aucun temps n'a passé, donc il finit son écriture. Le stockage l'accepte et écrase la version du worker 2 : une <b>mise à jour perdue</b>. Le verrou seul ne pouvait pas arrêter un client qui ignorait l'avoir perdu."
        ],
        "takeaway": "Un bail peut expirer pendant que son détenteur est en pause, et le détenteur ne le saura pas.",
        "subs": {
          "w1": "réveillé, « a » le verrou",
          "st": "écrasé par W1"
        },
        "metrics": [
          {
            "label": "Données",
            "value": "corrompues"
          }
        ],
        "flows": [
          "écriture périmée"
        ]
      },
      {
        "title": "Donner un numéro à chaque verrou",
        "text": [
          "La solution : chaque fois que le service accorde le verrou, il remet un <b>fencing token</b>, un nombre qui ne fait que monter. Le worker 1 a reçu 33 ; le worker 2 a reçu 34. Chaque écriture porte son token, et le stockage retient le plus élevé qu'il a vu."
        ],
        "subs": {
          "w1": "token 33",
          "w2": "token 34",
          "lock": "prochain token : 35",
          "st": "plus haut vu : 34"
        },
        "metrics": [
          {
            "label": "Worker 1",
            "value": "#33"
          },
          {
            "label": "Worker 2",
            "value": "#34"
          }
        ],
        "flows": [
          "#34",
          "écriture #34"
        ]
      },
      {
        "title": "L'écriture périmée est rejetée",
        "text": [
          "Le worker 1 se réveille et écrit avec le token 33. Le stockage a déjà vu 34, donc 33 est un <b>token périmé</b> : rejeté. La version du worker 2 est sauve, et le worker 1 apprend qu'il a perdu le verrou."
        ],
        "takeaway": "C'est le stockage, pas le client, qui fait respecter le verrou : rejeter tout token inférieur au plus haut vu.",
        "metrics": [
          {
            "label": "Vérif token",
            "value": "33 < 34"
          },
          {
            "label": "Données",
            "value": "sauves"
          }
        ],
        "flows": [
          "écriture #33",
          "rejetée"
        ],
        "callout": "33 < 34 : rejeté"
      }
    ],
    "quiz": [
      {
        "q": "Le stockage a vu en dernier le fencing token 51. Quelle écriture accepte-t-il ?",
        "options": [
          "Une écriture avec le token 50 arrivée en retard",
          "Une écriture avec le token 52",
          "Toute écriture tant qu'un verrou existe",
          "Une écriture sans token venant du détenteur actuel"
        ],
        "why": "Les tokens ne font que croître. Un token plus élevé vient d'un octroi plus récent ; un plus bas vient d'un détenteur qui a depuis perdu le verrou."
      },
      {
        "q": "Pourquoi un bail plus long (disons 60 s) ne règle-t-il pas le problème du client en pause ?",
        "options": [
          "Il le règle, tant que les pauses GC sont courtes",
          "Une pause, un réseau lent ou un saut d'horloge peut toujours dépasser n'importe quel bail",
          "Les baux plus longs sont interdits",
          "Les workers manqueraient de mémoire"
        ],
        "why": "Il n'y a pas de borne supérieure à la durée de blocage d'un processus. Seule une vérification côté stockage attrape à coup sûr un détenteur périmé."
      }
    ]
  },
  "gossip": {
    "title": "Le gossip propage les nouvelles",
    "summary": "Sans registre central, chaque nœud prévient deux pairs au hasard par seconde ; la nouvelle qu'un nœud est mort atteint 1 000 nœuds en environ 10 rounds.",
    "nodes": {
      "n8": {
        "label": "N8"
      },
      "n1": {
        "label": "N1"
      },
      "n2": {
        "label": "N2"
      },
      "n3": {
        "label": "N3"
      },
      "n4": {
        "label": "N4"
      },
      "n5": {
        "label": "N5"
      },
      "n6": {
        "label": "N6"
      },
      "n7": {
        "label": "N7"
      },
      "rule": {
        "label": "1 000 nœuds → ~10 rounds",
        "sub": "chaque round double ceux qui savent"
      }
    },
    "edges": {
      "n1-n8": "ping"
    },
    "steps": [
      {
        "title": "Qui est vivant ? Personne n'est aux commandes",
        "text": [
          "Un cluster de stockage n'a pas de registre central des membres. Chaque nœud tient sa propre <b>liste des membres</b> : les pairs vivants. Quand l'un meurt, chaque nœud doit l'apprendre, sans serveur qui prévient tout le monde.",
          "Voici 8 nœuds ; les vrais clusters en ont 1 000."
        ],
        "metrics": [
          {
            "label": "Nœuds",
            "value": "8"
          },
          {
            "label": "Serveur central",
            "value": "aucun"
          }
        ]
      },
      {
        "title": "N1 remarque que N8 a disparu",
        "text": [
          "N8 plante. N1 le pingue, n'obtient pas de réponse après quelques essais, et le marque mort : c'est la <b>détection de pannes</b>. Pour l'instant, seul N1 le sait. Envoyer lui-même la nouvelle aux 999 autres nœuds ferait de N1 un goulot d'étranglement dans un grand cluster."
        ],
        "metrics": [
          {
            "label": "Savent N8 mort",
            "value": "1 / 7"
          }
        ],
        "flows": [
          "ping"
        ],
        "callout": "N8 : pas de réponse ×3 → mort"
      },
      {
        "title": "Round 1 : prévenir deux pairs au hasard",
        "text": [
          "Une fois par seconde, chaque nœud choisit 2 pairs au hasard et partage ses nouvelles. C'est le <b>gossip</b>, comme une rumeur dans une soirée. N1 tombe sur N3 et N6."
        ],
        "metrics": [
          {
            "label": "Round",
            "value": "1"
          },
          {
            "label": "Savent N8 mort",
            "value": "3 / 7"
          }
        ],
        "flows": [
          "N8 mort",
          "N8 mort"
        ]
      },
      {
        "title": "Round 2 : la rumeur double",
        "text": [
          "Maintenant trois nœuds bavardent à la fois. N1 prévient N2, N3 prévient N4, N6 prévient N7. N3 choisit aussi N2, qui savait déjà : un message gaspillé, et ce n'est pas grave. Le nombre de nœuds informés <b>double</b> à peu près à chaque round."
        ],
        "metrics": [
          {
            "label": "Round",
            "value": "2"
          },
          {
            "label": "Savent N8 mort",
            "value": "6 / 7"
          }
        ],
        "flows": [
          "N8 mort",
          null,
          null,
          null
        ]
      },
      {
        "title": "Round 3 : tout le monde sait",
        "text": [
          "Au round 3, N4 prévient N5, le dernier. Chaque nœud vivant a maintenant N8 marqué mort et cesse de lui envoyer du trafic : le cluster a <b>convergé</b>. Aucun nœud n'a envoyé plus de 2 messages par round, et aucun n'était spécial."
        ],
        "takeaway": "Gossip : pas de coordinateur, peu de trafic par nœud, et la nouvelle atteint quand même tout le monde.",
        "metrics": [
          {
            "label": "Round",
            "value": "3"
          },
          {
            "label": "Savent N8 mort",
            "value": "7 / 7"
          }
        ],
        "flows": [
          "N8 mort"
        ]
      },
      {
        "title": "Pourquoi ça scale : O(log N) rounds",
        "text": [
          "Doubler à chaque round veut dire que le nombre de rounds croît comme <b>log₂ N</b>. Pour 1 000 nœuds, c'est environ 10 rounds, donc environ 10 secondes à un round par seconde. Chaque nœud n'envoie toujours que 2 messages par seconde, quelle que soit la taille du cluster. Cassandra et Consul propagent l'appartenance de cette façon."
        ],
        "takeaway": "Le gossip atteint N nœuds en O(log N) rounds avec un travail constant par nœud.",
        "metrics": [
          {
            "label": "Nœuds",
            "value": "1 000"
          },
          {
            "label": "Rounds",
            "value": "~10"
          },
          {
            "label": "Msgs / nœud / s",
            "value": "2"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un cluster passe de 1 000 à 1 000 000 de nœuds. Combien de rounds de gossip faut-il maintenant, environ ?",
        "options": [
          "Environ 10, pareil",
          "Environ 20",
          "Environ 10 000",
          "Environ 1 000 000"
        ],
        "why": "Les rounds croissent comme log₂ N : log₂ 1 000 ≈ 10 et log₂ 1 000 000 ≈ 20. Mille fois plus de nœuds ne coûte que deux fois plus de rounds."
      },
      {
        "q": "Quel est le principal compromis du gossip par rapport à un serveur central qui diffuse les changements ?",
        "options": [
          "Le gossip a besoin d'un leader",
          "La nouvelle prend quelques rounds et certains messages sont des doublons",
          "Le gossip ne marche pas au-delà de 100 nœuds",
          "Chaque nœud doit parler à tous les autres à chaque round"
        ],
        "why": "Le gossip renonce à une livraison instantanée et exacte en échange d'aucun point de défaillance unique et d'une charge faible et stable par nœud."
      }
    ]
  }
});
