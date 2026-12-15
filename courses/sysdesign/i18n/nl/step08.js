// Nederlands: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "leader-election": {
    "title": "Leader election",
    "summary": "Drie databasenodes worden het eens over één leader; als die crasht, wordt er in zo'n 300 ms een nieuwe gekozen en gaat de term van 4 naar 5.",
    "nodes": {
      "cl": {
        "label": "App servers",
        "sub": "sturen writes"
      },
      "a": {
        "label": "Node A",
        "sub": "LEADER · term 4"
      },
      "b": {
        "label": "Node B",
        "sub": "follower · term 4"
      },
      "c": {
        "label": "Node C",
        "sub": "follower · term 4"
      }
    },
    "edges": {
      "cl-a": "write",
      "a-b": "heartbeat",
      "a-c": "heartbeat",
      "b-c": "stemverzoek",
      "cl-b": "write",
      "b-a": "heartbeat"
    },
    "steps": [
      {
        "title": "Precies één node neemt writes",
        "text": [
          "Een database draait op drie nodes. Om te voorkomen dat twee nodes tegenstrijdige writes accepteren, kiezen ze samen één <b>leader</b>. Alleen Node A neemt writes; B en C kopiëren wat hij doet.",
          "Elke periode van leiderschap heeft een nummer, de term. Nu is het term 4."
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
          "write"
        ]
      },
      {
        "title": "\"Ik ben er nog,\" elke 50 ms",
        "text": [
          "De leader stuurt elke 50 ms een <b>heartbeat</b> naar elke follower. Elke follower heeft een timer, op een willekeurige waarde tussen 150 en 300 ms, die bij elke heartbeat opnieuw start. Zolang de beats binnenkomen, begint niemand een verkiezing."
        ],
        "metrics": [
          {
            "label": "Heartbeat",
            "value": "elke 50 ms"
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
        "title": "De leader crasht",
        "text": [
          "Node A verliest stroom. De heartbeats stoppen. Writes beginnen te falen. De willekeurige timer van B is toevallig korter, 180 ms, dus B merkt het als eerste.",
          "Willekeurige timers zijn met opzet: ze maken het onwaarschijnlijk dat twee followers op hetzelfde moment een verkiezing starten."
        ],
        "subs": {
          "a": "gecrasht"
        },
        "metrics": [
          {
            "label": "Leader",
            "value": "geen"
          }
        ],
        "callout": "180 ms geen heartbeat. Leader weg?"
      },
      {
        "title": "B vraagt om stemmen in term 5",
        "text": [
          "B verhoogt de term naar 5, stemt op zichzelf en vraagt C om zijn stem. C heeft in term 5 nog niet gestemd, dus zegt ja. Twee van de drie is een <b>meerderheid</b>, dus B wint.",
          "Een node kan maar één keer per term stemmen, dus twee leaders kunnen nooit dezelfde term winnen."
        ],
        "subs": {
          "b": "kandidaat · term 5",
          "c": "stemde B · term 5"
        },
        "metrics": [
          {
            "label": "Term",
            "value": "5"
          },
          {
            "label": "Stemmen",
            "value": "2 / 3"
          }
        ],
        "flows": [
          "stem? term 5",
          "ja"
        ]
      },
      {
        "title": "Nieuwe leader in zo'n 300 ms",
        "text": [
          "B is nu de leader van term 5. Hij begint heartbeats naar C te sturen, en de app servers sturen hun writes naar B. Van crash tot nieuwe leader duurde zo'n 300 ms."
        ],
        "takeaway": "Gemiste heartbeats starten een verkiezing; een meerderheid kiest de nieuwe leader.",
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
          "write"
        ]
      },
      {
        "title": "De oude leader komt terug",
        "text": [
          "A start opnieuw op en denkt nog dat hij term 4 leidt. Zijn eerste bericht van B draagt term 5. Een hogere <b>term</b> wint altijd, dus A treedt terug en wordt follower. Geen <b>split brain</b> (twee nodes die allebei als leader optreden en writes accepteren)."
        ],
        "takeaway": "Dankzij terms ontdekt een verouderde leader dat hij verouderd is.",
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
        "callout": "Term 5 > mijn term 4. Ik treed terug."
      }
    ],
    "quiz": [
      {
        "q": "Waarom heeft een cluster meestal een oneven aantal nodes, zoals 3 of 5?",
        "options": [
          "Oneven getallen hashen beter",
          "Een meerderheid moet meer dan de helft zijn, en een extra even node kost geld zonder meer uitval te verdragen",
          "Leaders moeten in het midden staan",
          "Heartbeats werken alleen met oneven aantallen"
        ],
        "why": "3 nodes overleven 1 uitval (meerderheid 2); 4 nodes overleven er nog steeds maar 1 (meerderheid 3). De 4e node voegt niets toe aan beschikbaarheid."
      },
      {
        "q": "Een netwerksplitsing laat de oude leader alleen aan één kant en twee followers aan de andere. Wat gebeurt er?",
        "options": [
          "Beide kanten houden een leader en accepteren writes",
          "De twee followers kiezen een nieuwe leader met een hogere term; de eenzame oude leader haalt geen meerderheid",
          "Niets tot het netwerk herstelt",
          "De oude leader wint omdat hij eerst was"
        ],
        "why": "Alleen een kant met een meerderheid kan een leader kiezen of writes committen. De geïsoleerde node denkt misschien dat hij leidt, maar krijgt geen 2 van 3 mee."
      }
    ]
  },
  "fencing-token": {
    "title": "Locks hebben fencing tokens nodig",
    "summary": "Een worker die bevroren is door een garbage-collection-pauze blijft schrijven nadat zijn lock verliep; genummerde tokens laten de storage de verouderde write weigeren.",
    "nodes": {
      "w1": {
        "label": "Worker 1",
        "sub": "bewerkt factuur 812"
      },
      "w2": {
        "label": "Worker 2",
        "sub": "wacht op de lock"
      },
      "lock": {
        "label": "Lockservice",
        "sub": "lock op factuur 812"
      },
      "st": {
        "label": "Bestandsopslag",
        "sub": "factuur 812"
      }
    },
    "edges": {
      "w1-l": "acquire",
      "w2-l": "acquire",
      "w1-s": "write",
      "w2-s": "write"
    },
    "steps": [
      {
        "title": "Eén schrijver tegelijk",
        "text": [
          "Twee workers kunnen factuur 812 opnieuw genereren, maar maar één mag hem tegelijk schrijven. Worker 1 vraagt de lockservice en krijgt de lock als <b>lease</b>: die is 10 s geldig, zodat een gecrashte worker hem niet eeuwig kan vasthouden."
        ],
        "subs": {
          "lock": "bij W1 · 10 s"
        },
        "metrics": [
          {
            "label": "Lease",
            "value": "10 s"
          }
        ],
        "flows": [
          "acquire",
          "van jou, 10 s"
        ]
      },
      {
        "title": "Worker 1 bevriest",
        "text": [
          "Vlak na het krijgen van de lock raakt Worker 1 in een <b>garbage-collection-pauze</b> van 15 seconden: het hele proces stopt, zonder te merken dat de tijd verstrijkt. Na 10 s verloopt de lease."
        ],
        "subs": {
          "w1": "GC-pauze · 15 s",
          "lock": "lease verlopen"
        },
        "metrics": [
          {
            "label": "Pauze",
            "value": "15 s"
          },
          {
            "label": "Lease",
            "value": "verlopen"
          }
        ],
        "callout": "Bevroren. Denkt nog dat hij de lock heeft."
      },
      {
        "title": "Worker 2 neemt de lock en schrijft",
        "text": [
          "De lock is vrij, dus Worker 2 krijgt hem, zoals het hoort. Hij schrijft de nieuwe versie van de factuur naar de storage. Tot nu toe klopt alles."
        ],
        "subs": {
          "lock": "bij W2",
          "st": "versie van W2",
          "w2": "heeft de lock"
        },
        "metrics": [
          {
            "label": "Lockhouder",
            "value": "Worker 2"
          }
        ],
        "flows": [
          "acquire",
          "van jou",
          "write"
        ]
      },
      {
        "title": "Worker 1 wordt wakker en overschrijft",
        "text": [
          "De pauze van Worker 1 eindigt. Vanuit zijn standpunt is er geen tijd verstreken, dus maakt hij zijn write af. De storage accepteert die en overschrijft de versie van Worker 2: een <b>lost update</b>. De lock alleen kon een client die niet wist dat hij hem kwijt was niet tegenhouden."
        ],
        "takeaway": "Een lease kan verlopen terwijl de houder gepauzeerd is, en de houder weet het niet.",
        "subs": {
          "w1": "wakker, \"heeft\" nog lock",
          "st": "overschreven door W1"
        },
        "metrics": [
          {
            "label": "Data",
            "value": "corrupt"
          }
        ],
        "flows": [
          "verouderde write"
        ]
      },
      {
        "title": "Geef elke lock een nummer",
        "text": [
          "De fix: elke keer dat de lockservice de lock uitgeeft, geeft hij een <b>fencing token</b> mee, een nummer dat alleen omhoog gaat. Worker 1 kreeg 33; Worker 2 kreeg 34. Elke write draagt zijn token, en de storage onthoudt de hoogste die hij heeft gezien."
        ],
        "subs": {
          "w1": "token 33",
          "w2": "token 34",
          "lock": "volgende token: 35",
          "st": "hoogste gezien: 34"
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
          "write #34"
        ]
      },
      {
        "title": "De verouderde write ketst af",
        "text": [
          "Worker 1 wordt wakker en schrijft met token 33. De storage heeft 34 al gezien, dus 33 is een <b>verouderd token</b>: geweigerd. De versie van Worker 2 is veilig, en Worker 1 leert dat hij de lock kwijt is."
        ],
        "takeaway": "De storage, niet de client, dwingt de lock af: weiger elk token lager dan het hoogste dat je zag.",
        "metrics": [
          {
            "label": "Tokencheck",
            "value": "33 < 34"
          },
          {
            "label": "Data",
            "value": "veilig"
          }
        ],
        "flows": [
          "write #33",
          "geweigerd"
        ],
        "callout": "33 < 34: geweigerd"
      }
    ],
    "quiz": [
      {
        "q": "De storage zag als laatste fencing token 51. Welke write accepteert hij?",
        "options": [
          "Een write met token 50 die laat binnenkwam",
          "Een write met token 52",
          "Elke write zolang er een lock bestaat",
          "Een write zonder token van de huidige lockhouder"
        ],
        "why": "Tokens groeien alleen. Een hoger token komt van een nieuwere uitgifte van de lock; een lager token van een houder die de lock inmiddels kwijt is."
      },
      {
        "q": "Waarom lost een langere lease (zeg 60 s) het probleem van de gepauzeerde client niet op?",
        "options": [
          "Dat doet het wel, zolang GC-pauzes kort zijn",
          "Een pauze, traag netwerk of klokspong kan altijd langer duren dan welke lease ook",
          "Langere leases zijn niet toegestaan",
          "Workers zouden zonder geheugen raken"
        ],
        "why": "Er is geen bovengrens aan hoe lang een proces kan stilvallen. Alleen een check aan de kant van de storage vangt een verouderde houder zeker."
      }
    ]
  },
  "gossip": {
    "title": "Gossip verspreidt het nieuws",
    "summary": "Zonder centraal register vertelt elke node per seconde twee willekeurige peers het nieuws; dat een node dood is bereikt 1.000 nodes in zo'n 10 rondes.",
    "nodes": {
      "n8": { "label": "N8" },
      "n1": { "label": "N1" },
      "n2": { "label": "N2" },
      "n3": { "label": "N3" },
      "n4": { "label": "N4" },
      "n5": { "label": "N5" },
      "n6": { "label": "N6" },
      "n7": { "label": "N7" },
      "rule": {
        "label": "1.000 nodes → ~10 rondes",
        "sub": "elke ronde verdubbelt wie het weet"
      }
    },
    "edges": {
      "n1-n8": "ping"
    },
    "steps": [
      {
        "title": "Wie leeft er? Niemand is de baas",
        "text": [
          "Een storagecluster heeft geen centraal register van leden. Elke node houdt zijn eigen <b>ledenlijst</b> bij: welke peers leven. Als er een sterft, moet elke node het te weten komen, zonder een server die het iedereen vertelt.",
          "Hier zijn 8 nodes; echte clusters hebben er 1.000."
        ],
        "metrics": [
          {
            "label": "Nodes",
            "value": "8"
          },
          {
            "label": "Centrale server",
            "value": "geen"
          }
        ]
      },
      {
        "title": "N1 merkt dat N8 weg is",
        "text": [
          "N8 crasht. N1 pingt hem, krijgt na een paar pogingen geen antwoord en markeert hem als dood: dat is <b>failure detection</b>. Nu weet alleen N1 het. Als N1 het nieuws zelf naar alle 999 andere nodes stuurt, wordt hij in een groot cluster een bottleneck."
        ],
        "metrics": [
          {
            "label": "Weten: N8 dood",
            "value": "1 / 7"
          }
        ],
        "flows": [
          "ping"
        ],
        "callout": "N8: geen antwoord ×3 → dood"
      },
      {
        "title": "Ronde 1: vertel het twee willekeurige peers",
        "text": [
          "Eén keer per seconde kiest elke node 2 willekeurige peers en deelt zijn nieuws. Dit is <b>gossip</b>, zoals een gerucht op een feestje. N1 kiest toevallig N3 en N6."
        ],
        "metrics": [
          {
            "label": "Ronde",
            "value": "1"
          },
          {
            "label": "Weten: N8 dood",
            "value": "3 / 7"
          }
        ],
        "flows": [
          "N8 dood",
          "N8 dood"
        ]
      },
      {
        "title": "Ronde 2: het gerucht verdubbelt",
        "text": [
          "Nu roddelen drie nodes tegelijk. N1 vertelt N2, N3 vertelt N4, N6 vertelt N7. N3 kiest ook N2, die het al hoorde: een verspild bericht, en dat is prima. Het aantal dat het weet <b>verdubbelt</b> ruwweg elke ronde."
        ],
        "metrics": [
          {
            "label": "Ronde",
            "value": "2"
          },
          {
            "label": "Weten: N8 dood",
            "value": "6 / 7"
          }
        ],
        "flows": [
          "N8 dood",
          null,
          null,
          null
        ]
      },
      {
        "title": "Ronde 3: iedereen weet het",
        "text": [
          "In ronde 3 vertelt N4 het aan N5, de laatste. Elke levende node heeft N8 nu als dood gemarkeerd en stuurt er geen verkeer meer heen: het cluster is <b>geconvergeerd</b>. Geen node stuurde meer dan 2 berichten per ronde, en geen node was speciaal."
        ],
        "takeaway": "Gossip: geen coördinator, weinig verkeer per node, en het nieuws bereikt toch iedereen.",
        "metrics": [
          {
            "label": "Ronde",
            "value": "3"
          },
          {
            "label": "Weten: N8 dood",
            "value": "7 / 7"
          }
        ],
        "flows": [
          "N8 dood"
        ]
      },
      {
        "title": "Waarom het schaalt: O(log N) rondes",
        "text": [
          "Elke ronde verdubbelen betekent dat het aantal nodige rondes groeit als <b>log₂ N</b>. Voor 1.000 nodes is dat zo'n 10 rondes, dus zo'n 10 seconden bij één ronde per seconde. Elke node stuurt nog steeds maar 2 berichten per seconde, hoe groot het cluster ook is. Cassandra en Consul verspreiden zo het lidmaatschap."
        ],
        "takeaway": "Gossip bereikt N nodes in O(log N) rondes met constant werk per node.",
        "metrics": [
          {
            "label": "Nodes",
            "value": "1.000"
          },
          {
            "label": "Rondes",
            "value": "~10"
          },
          {
            "label": "Berichten / node / s",
            "value": "2"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een cluster groeit van 1.000 naar 1.000.000 nodes. Hoeveel gossiprondes heeft nieuws nu ongeveer nodig?",
        "options": [
          "Zo'n 10, hetzelfde",
          "Zo'n 20",
          "Zo'n 10.000",
          "Zo'n 1.000.000"
        ],
        "why": "Rondes groeien met log₂ N: log₂ 1.000 ≈ 10 en log₂ 1.000.000 ≈ 20. Duizend keer meer nodes kost maar twee keer zoveel rondes."
      },
      {
        "q": "Wat is de belangrijkste trade-off van gossip vergeleken met een centrale server die wijzigingen rondstuurt?",
        "options": [
          "Gossip heeft een leader nodig",
          "Nieuws kost een paar rondes en sommige berichten zijn dubbel",
          "Gossip werkt niet met meer dan 100 nodes",
          "Elke node moet elke ronde met elke andere node praten"
        ],
        "why": "Gossip ruilt directe, exacte aflevering in voor geen single point of failure en een stabiele, lage load per node."
      }
    ]
  }
});
