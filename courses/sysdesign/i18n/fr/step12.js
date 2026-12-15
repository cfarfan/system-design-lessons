// Français: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-ride-matching": {
    "title": "Concevoir le matching de courses",
    "summary": "Les chauffeurs envoient leur position toutes les 4 s dans un index geohash ; une passagère en centre-ville est associée à l'un des 3 chauffeurs à moins de 1 km.",
    "nodes": {
      "drv": {
        "label": "Chauffeurs",
        "sub": "GPS toutes les 4 s"
      },
      "loc": {
        "label": "Service position",
        "sub": "lat/long → cellule"
      },
      "cw": {
        "label": "9q8yv",
        "sub": "0 chauffeur"
      },
      "cc": {
        "label": "9q8yy",
        "sub": "2 chauffeurs"
      },
      "ce": {
        "label": "9q8yz",
        "sub": "1 chauffeur"
      },
      "rider": {
        "label": "Passagère",
        "sub": "centre-ville, 18 h 05"
      },
      "match": {
        "label": "Service matching",
        "sub": "trouve, classe, propose"
      }
    },
    "edges": {
      "d-l": "position",
      "l-c": "mise à jour",
      "l-e": "déplacé",
      "r-m": "demande",
      "m-c": "proches ?",
      "m-e": "voisines",
      "m-d": "offre"
    },
    "groups": {
      "geo": "index géo"
    },
    "steps": [
      {
        "title": "Un déluge de petites mises à jour",
        "text": [
          "Une app de VTC à l'échelle d'une ville compte 1M de chauffeurs actifs. Chaque téléphone envoie sa position toutes les 4 secondes.",
          "Cela fait <b>250k écritures de position par seconde</b>, chacune n'ayant d'intérêt que quelques secondes. Une table de base classique avec un index sur lat/long fondrait."
        ],
        "metrics": [
          {
            "label": "Chauffeurs",
            "value": "1M"
          },
          {
            "label": "Mises à jour",
            "value": "250k / s"
          }
        ],
        "flows": [
          "lat, long"
        ]
      },
      {
        "title": "Découper la carte en cellules",
        "text": [
          "Un <b>geohash</b> transforme une lat/long en une courte chaîne ; les points proches partagent un préfixe. Six caractères désignent une cellule d'environ 1,2 km × 0,6 km.",
          "Le service position place chaque chauffeur dans l'ensemble de sa cellule, gardé en mémoire (par exemple dans Redis)."
        ],
        "takeaway": "La recherche de proximité devient « regarder dans ces quelques cellules ».",
        "subs": {
          "cc": "3 chauffeurs"
        },
        "flows": [
          "chauffeur 42"
        ],
        "callout": "37.7793, −122.4193 → 9q8yy"
      },
      {
        "title": "Les cellules changent tout le temps",
        "text": [
          "Le chauffeur 42 traverse une rue et passe dans la cellule voisine : retiré de 9q8yy, ajouté à 9q8yz. Chaque entrée a aussi un <b>TTL</b> (time to live) de 10 s : un téléphone qui se tait disparaît tout seul.",
          "Aucun historique n'est gardé ici ; les courses sont enregistrées ailleurs."
        ],
        "subs": {
          "cc": "2 chauffeurs",
          "ce": "1 chauffeur"
        },
        "metrics": [
          {
            "label": "TTL d'entrée",
            "value": "10 s"
          }
        ],
        "flows": [
          "chauffeur 42"
        ]
      },
      {
        "title": "Une passagère demande une voiture",
        "text": [
          "Une passagère en centre-ville appuie sur « Commander ». Le <b>service matching</b> reçoit sa position et calcule sa cellule : 9q8yy, l'une des plus chargées de la ville à 18 h."
        ],
        "metrics": [
          {
            "label": "Demandes",
            "value": "≈ 2k / s"
          }
        ],
        "flows": [
          "9q8yy"
        ]
      },
      {
        "title": "Chercher dans la cellule et ses voisines",
        "text": [
          "La passagère peut se trouver près du bord d'une cellule : le service lit donc sa cellule et les 8 <b>cellules voisines</b> autour.",
          "Résultat : 3 chauffeurs à moins de 1 km. Il les classe selon le vrai temps de trajet, pas la distance à vol d'oiseau."
        ],
        "metrics": [
          {
            "label": "Candidats",
            "value": "3 à moins de 1 km"
          },
          {
            "label": "Meilleur ETA",
            "value": "3 min"
          }
        ],
        "flows": [
          "lecture",
          "lecture",
          "2",
          "1"
        ]
      },
      {
        "title": "Proposer à un chauffeur à la fois",
        "text": [
          "Le meilleur chauffeur reçoit une <b>offre</b> avec 15 secondes pour accepter, et il est verrouillé pour qu'aucune autre passagère ne se voie proposer la même voiture. En cas de refus ou de délai dépassé, le chauffeur suivant la reçoit.",
          "Le chauffeur 42 accepte ; la passagère voit la voiture sur la carte."
        ],
        "metrics": [
          {
            "label": "Délai d'acceptation",
            "value": "15 s"
          },
          {
            "label": "Temps de matching",
            "value": "≈ 4 s"
          }
        ],
        "flows": [
          "offre",
          "accepte",
          "voiture dans 3 min"
        ]
      },
      {
        "title": "Le design complet",
        "text": [
          "Chemin d'écriture : les chauffeurs envoient en continu leur position dans un index geohash en mémoire, avec des TTL courts. Chemin de lecture : cellule de la passagère plus voisines, classement par ETA, offre avec verrou.",
          "Shardez l'index par ville ou région ; un centre-ville chargé peut être découpé en cellules plus petites."
        ],
        "takeaway": "Transformez « qui est près de moi ? » en recherche dans quelques cellules connues.",
        "flows": [
          "gps",
          "mise à jour",
          "demande",
          "lecture"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Pourquoi le service matching lit-il aussi les 8 cellules voisines en plus de celle de la passagère ?",
        "options": [
          "Pour répartir la charge sur les serveurs",
          "Un chauffeur à 50 m peut se trouver dans la cellule voisine quand la passagère est près d'un bord",
          "Les cellules voisines gardent l'historique des chauffeurs",
          "Le geohash exige de lire 9 cellules"
        ],
        "why": "Les frontières des cellules sont arbitraires. Vérifier l'anneau autour attrape les chauffeurs proches de l'autre côté d'une frontière."
      },
      {
        "q": "Une cellule du centre-ville contient 400 chauffeurs à l'heure de pointe et les recherches ralentissent. Quelle solution est raisonnable ?",
        "options": [
          "Utiliser des geohashes plus longs (cellules plus petites) dans les zones denses",
          "Demander aux chauffeurs de se mettre à jour toutes les 60 s",
          "Déplacer l'index dans une base relationnelle",
          "Renvoyer le premier chauffeur trouvé"
        ],
        "why": "La taille des cellules doit suivre la densité. Des cellules plus petites en centre-ville gardent chaque recherche petite ; les banlieues calmes peuvent avoir des cellules plus grandes."
      }
    ]
  },
  "design-flash-sale": {
    "title": "Concevoir une vente flash de billets",
    "summary": "1M de fans veulent 50k places à 10:00 : une salle d'attente, un compteur de stock atomique et des réservations de 10 minutes gardent la vente équitable et jamais en survente.",
    "nodes": {
      "fans": {
        "label": "Fans",
        "sub": "1M à 10:00"
      },
      "room": {
        "label": "Salle d'attente",
        "sub": "laisse entrer 2 000/s"
      },
      "api": {
        "label": "Service réservation",
        "sub": "vend les places"
      },
      "stock": {
        "label": "Compteur de places",
        "sub": "50 000 restantes"
      },
      "holds": {
        "label": "Réservations",
        "sub": "expirent en 10 min"
      },
      "pay": {
        "label": "Paiement",
        "sub": "90 $ la place"
      }
    },
    "edges": {
      "f-a": "Acheter !",
      "f-r": "rejoint",
      "r-a": "votre tour",
      "a-s": "DECR",
      "a-h": "bloque place",
      "h-p": "paie"
    },
    "steps": [
      {
        "title": "1M de personnes, un bouton, 50k places",
        "text": [
          "Une tournée des stades est mise en vente à 10:00. Un million de fans appuient sur « Acheter » dans les mêmes deux secondes pour 50 000 places.",
          "Envoyé directement au service de réservation, c'est un <b>thundering herd</b> : 500k requêtes par seconde, des timeouts, et des fans furieux qui réessaient."
        ],
        "metrics": [
          {
            "label": "Fans",
            "value": "1M"
          },
          {
            "label": "Places",
            "value": "50 000"
          },
          {
            "label": "Pic",
            "value": "500k req/s"
          }
        ],
        "flows": [
          "achat"
        ]
      },
      {
        "title": "Une salle d'attente virtuelle",
        "text": [
          "Placez une <b>salle d'attente</b> devant. Chaque fan reçoit une place dans la file et une page qui montre sa position ; la salle laisse entrer 2 000 personnes par seconde.",
          "Le service de réservation ne voit jamais qu'une charge qu'il peut tenir, et la file est équitable : premier arrivé, premier servi."
        ],
        "takeaway": "Transformez un pic en file régulière.",
        "metrics": [
          {
            "label": "Charge réservation",
            "value": "2 000 / s"
          }
        ],
        "flows": [
          "rejoint",
          "suivant"
        ],
        "callout": "Vous êtes n°412 881. Environ 3 min."
      },
      {
        "title": "Ne jamais survendre : un compteur atomique",
        "text": [
          "Le stock vit dans un seul compteur, par exemple dans Redis. Chaque acheteur lance un <b>décrément atomique</b> : résultat ≥ 0, vous avez une place ; en dessous de 0, c'est complet.",
          "Deux acheteurs ne peuvent jamais obtenir la même dernière place, et aucun verrou n'est tenu."
        ],
        "subs": {
          "stock": "49 999 restantes"
        },
        "metrics": [
          {
            "label": "Survendu",
            "value": "0"
          }
        ],
        "flows": [
          "DECR",
          "49 999"
        ]
      },
      {
        "title": "Bloquer la place, lancer un minuteur",
        "text": [
          "L'acheteur a maintenant une <b>réservation</b> : une place bloquée qui expire dans 10 minutes. Personne d'autre ne peut la prendre tant qu'elle dure.",
          "Le fan voit un compte à rebours et passe au paiement."
        ],
        "flows": [
          "bloque A17"
        ],
        "callout": "Place A17 · expire à 10:14"
      },
      {
        "title": "Payer avant la fin du minuteur",
        "text": [
          "Le paiement débite 90 $. Quand il réussit, la réservation devient un billet définitif.",
          "Le paiement peut prendre une minute et échouer ; la réservation rend cela sûr, car la place n'est ni vendue deux fois ni perdue."
        ],
        "subs": {
          "holds": "A17 → billet"
        },
        "flows": [
          "90 $",
          "payé"
        ]
      },
      {
        "title": "Les réservations expirées sont remises en vente",
        "text": [
          "Environ 1 fan sur 5 ne paie jamais. Quand une réservation expire, le service réincrémente le compteur et la place revient aux personnes encore dans la file.",
          "C'est pourquoi les réservations doivent être <b>courtes</b> : des réservations longues privent de places les vrais acheteurs."
        ],
        "subs": {
          "stock": "+1 remise en vente",
          "holds": "10 000 expirées"
        },
        "labels": {
          "a-s": "INCR"
        },
        "metrics": [
          {
            "label": "Abandonnées",
            "value": "≈ 20%"
          },
          {
            "label": "Revendues",
            "value": "10 000"
          }
        ],
        "flows": [
          "expirée",
          "INCR"
        ]
      },
      {
        "title": "Le design complet",
        "text": [
          "Une salle d'attente pour lisser le pic, un compteur atomique pour la justesse, des réservations courtes qui expirent pour que le stock ne reste jamais bloqué, et le paiement en dernier.",
          "Complet en 25 minutes ; aucune place vendue deux fois."
        ],
        "takeaway": "Mettez la foule en file, décrémentez de façon atomique, réservez brièvement.",
        "subs": {
          "stock": "0 restante",
          "holds": "50 000 billets"
        },
        "labels": {
          "a-s": "DECR"
        },
        "metrics": [
          {
            "label": "Complet en",
            "value": "25 min"
          },
          {
            "label": "Survendu",
            "value": "0"
          }
        ],
        "flows": [
          "rejoint",
          "suivant",
          "DECR",
          "bloque",
          "paie"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Deux acheteurs lisent « 1 place restante » dans la base au même instant et écrivent tous deux « 0 restante ». Qu'est-ce qui n'a pas marché ?",
        "options": [
          "La salle d'attente a laissé entrer trop de monde",
          "Lire puis écrire n'est pas atomique ; un seul décrément atomique donnerait la place à un seul",
          "La durée de réservation était trop courte",
          "Le paiement a eu lieu avant la réservation"
        ],
        "why": "Une lecture et une écriture séparées laissent deux requêtes s'entrelacer. Un décrément atomique (ou une mise à jour conditionnelle) fait de la vérification et du changement une seule étape."
      },
      {
        "q": "Pourquoi les réservations de places expirent-elles après 10 minutes plutôt que 24 heures ?",
        "options": [
          "Redis ne peut pas stocker de clés plus longtemps",
          "Les réservations abandonnées priveraient de places des fans prêts à payer",
          "Les paiements prennent exactement 10 minutes",
          "Pour réduire le stockage"
        ],
        "why": "Une réservation est un verrou temporaire sur un stock rare. Une expiration courte rend les places impayées à la file tant que la demande est là."
      }
    ]
  },
  "design-payments": {
    "title": "Concevoir un système de paiement",
    "summary": "Une commande de 30 $ est débitée exactement une fois : une clé d'idempotence, un appel au prestataire de paiement, un webhook, un ledger en partie double et une réconciliation nocturne.",
    "nodes": {
      "shop": {
        "label": "Checkout",
        "sub": "commande #5521 · 30 $"
      },
      "pay": {
        "label": "Service paiement",
        "sub": "détient l'état du paiement"
      },
      "idem": {
        "label": "Clés d'idempotence",
        "sub": "clé → résultat"
      },
      "psp": {
        "label": "Prestataire carte",
        "sub": "PSP, ex. Stripe"
      },
      "ledger": {
        "label": "Ledger",
        "sub": "ajout seul"
      },
      "recon": {
        "label": "Réconciliation",
        "sub": "job de nuit"
      }
    },
    "edges": {
      "s-p": "payer 30 $",
      "p-i": "clé connue ?",
      "p-x": "débit",
      "x-p": "webhook",
      "p-l": "2 écritures",
      "l-r": "nos données",
      "x-r": "fichier de règlement"
    },
    "steps": [
      {
        "title": "Le retry qui débite deux fois",
        "text": [
          "Un client paie 30 $ pour la commande #5521. La requête expire sur un réseau mobile instable, donc l'app réessaie.",
          "Si la première tentative est en fait passée, un service naïf débite la carte <b>deux fois</b>. En paiement, « au moins une fois » est un bug."
        ],
        "metrics": [
          {
            "label": "Commande",
            "value": "30 $"
          },
          {
            "label": "Débité",
            "value": "60 $"
          }
        ],
        "flows": [
          "payer 30 $",
          "retry 30 $"
        ]
      },
      {
        "title": "Une clé par intention",
        "text": [
          "Le checkout crée une <b>clé d'idempotence</b> une fois par commande et l'envoie à chaque tentative. Le service stocke chaque clé avec son résultat.",
          "Un retry avec la même clé reçoit la réponse stockée ; aucun second débit n'a lieu."
        ],
        "takeaway": "Même clé, même résultat, un seul débit.",
        "subs": {
          "idem": "k-5521 → débité"
        },
        "metrics": [
          {
            "label": "Débité",
            "value": "30 $"
          }
        ],
        "flows": [
          "clé k-5521",
          "k-5521 ?",
          "déjà fait"
        ]
      },
      {
        "title": "Appeler le prestataire de paiement",
        "text": [
          "Le service enregistre le paiement comme <b>en attente</b> (pending), puis demande au prestataire carte (prestataire de services de paiement, ou PSP) de débiter 30 $, en transmettant la même clé pour que le prestataire déduplique aussi.",
          "Le prestataire parle aux réseaux de cartes et à la banque ; cela peut prendre des secondes."
        ],
        "subs": {
          "pay": "paiement : en attente"
        },
        "metrics": [
          {
            "label": "Appel prestataire",
            "value": "≈ 1,5 s"
          }
        ],
        "flows": [
          "débit 30 $"
        ]
      },
      {
        "title": "Le webhook confirme",
        "text": [
          "La réponse finale arrive sous forme de <b>webhook</b> signé : « paiement réussi ». Les webhooks peuvent arriver en retard, en double ou dans le désordre : le service ne traite chaque id d'événement qu'une fois.",
          "Seulement alors le paiement est marqué réussi."
        ],
        "subs": {
          "pay": "paiement : réussi"
        },
        "flows": [
          "réussi"
        ],
        "callout": "evt_88f · payment.succeeded · $30.00"
      },
      {
        "title": "Écrire les deux côtés dans le ledger",
        "text": [
          "L'argent est enregistré dans un <b>ledger en partie double</b> : chaque mouvement fait deux lignes qui s'annulent. Débit client 30 $, crédit marchand 30 $.",
          "Les lignes ne sont jamais modifiées ; un remboursement, c'est deux nouvelles lignes. La somme de toutes les lignes vaut toujours zéro."
        ],
        "takeaway": "Si la somme ne fait pas zéro, quelque chose cloche.",
        "subs": {
          "ledger": "somme des écritures = 0 $"
        },
        "metrics": [
          {
            "label": "Débits",
            "value": "30 $"
          },
          {
            "label": "Crédits",
            "value": "30 $"
          },
          {
            "label": "Solde",
            "value": "0 $"
          }
        ],
        "flows": [
          "−30 $ client",
          "+30 $ marchand"
        ]
      },
      {
        "title": "Vérifier contre le prestataire chaque nuit",
        "text": [
          "Chaque nuit, un job de <b>réconciliation</b> compare le ledger au fichier de règlement du prestataire, ligne par ligne.",
          "La plupart des nuits, tout correspond. Toute différence, comme un débit que le prestataire a mais pas le ledger, est signalée à un humain."
        ],
        "subs": {
          "recon": "1 écart signalé"
        },
        "metrics": [
          {
            "label": "Rapprochées",
            "value": "120 000"
          },
          {
            "label": "À vérifier",
            "value": "1"
          }
        ],
        "flows": [
          "120 000 lignes",
          "120 001 lignes"
        ]
      },
      {
        "title": "Le design complet",
        "text": [
          "Les clés d'idempotence empêchent les doubles débits, le prestataire déplace l'argent, les webhooks le confirment, le ledger en partie double l'enregistre et la réconciliation le prouve.",
          "Ici, la justesse prime sur la vitesse : chaque étape peut être relancée sans danger."
        ],
        "takeaway": "Argent exactly-once = idempotence + ledger + réconciliation.",
        "subs": {
          "recon": "tout correspond"
        },
        "flows": [
          "paie",
          "débit",
          "ok",
          "écritures"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un client réessaie un paiement avec une NOUVELLE clé d'idempotence à chaque fois. Que se passe-t-il ?",
        "options": [
          "Le service détecte quand même le doublon",
          "Chaque retry ressemble à un nouveau paiement et peut débiter à nouveau",
          "Le prestataire les refuse tous",
          "Le ledger corrige automatiquement"
        ],
        "why": "La clé identifie l'intention. Elle doit être créée une fois par commande et réutilisée à chaque retry, sinon la déduplication ne peut pas marcher."
      },
      {
        "q": "Un remboursement de 30 $ est émis. Comment un ledger en partie double l'enregistre-t-il ?",
        "options": [
          "Supprimer les deux lignes d'origine",
          "Modifier la ligne du client à 0 $",
          "Ajouter deux nouvelles lignes : crédit client 30 $, débit marchand 30 $",
          "Ajouter une ligne : −30 $"
        ],
        "why": "Les ledgers sont en ajout seul et équilibrés. Les corrections sont de nouvelles paires d'écritures : l'historique reste complet et sa somme vaut toujours zéro."
      }
    ]
  }
});
