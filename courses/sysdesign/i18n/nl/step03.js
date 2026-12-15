// Nederlands: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "db-index": {
    "title": "Een index maakt van een scan een lookup",
    "summary": "Eén gebruiker vinden op e-mail tussen 50 miljoen rijen kost 8 seconden als scan en 3 ms met een index, ten koste van iets tragere writes.",
    "nodes": {
      "app": {
        "label": "Loginservice",
        "sub": "zoek ana@y.com"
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
        "label": "… nog 49.999.996 …"
      },
      "t5": {
        "label": "#50M · zoe@q.com"
      },
      "ix": {
        "label": "E-mailindex",
        "sub": "gesorteerd: ana, bo, cy…",
        "tag": "b-tree"
      }
    },
    "edges": {
      "a-t1": "WHERE email = ?",
      "a-ix": "lookup",
      "ix-t2": "rij #2"
    },
    "groups": {
      "tbl": "tabel users · 50M rijen"
    },
    "steps": [
      {
        "title": "Zoek één gebruiker tussen 50 miljoen",
        "text": [
          "Elke login draait <code>SELECT * FROM users WHERE email = ?</code>. De tabel heeft 50 miljoen rijen, opgeslagen in volgorde van aanmelden, niet op e-mail.",
          "De database heeft geen idee waar <b>ana@y.com</b> staat."
        ],
        "metrics": [
          {
            "label": "Rijen",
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
        "title": "Zonder hulp: lees elke rij",
        "text": [
          "Dus leest hij rij 1, rij 2, rij 3… tot het eind, want er kan een tweede match zijn. Dit is een <b>full table scan</b>.",
          "Het duurt zo'n 8 seconden en houdt de schijf bezig voor iedereen."
        ],
        "metrics": [
          {
            "label": "Rijen gelezen",
            "value": "50M"
          },
          {
            "label": "Tijd",
            "value": "~8 s"
          }
        ],
        "flows": [
          null,
          null,
          null,
          "leest nog"
        ]
      },
      {
        "title": "Bouw een gesorteerde kopie van één kolom",
        "text": [
          "Een <b>index</b> op <code>email</code> houdt elke e-mail in gesorteerde volgorde, elk met het nummer van zijn rij. Zoals het register achterin een boek.",
          "Gesorteerde data kun je doorzoeken door te halveren: 50M items vragen maar zo'n 26 stappen."
        ],
        "metrics": [
          {
            "label": "Stappen",
            "value": "~26"
          }
        ],
        "flows": [
          "ana@y.com?"
        ],
        "callout": "ana → #2 · bo → #1 · cy → #3 …"
      },
      {
        "title": "Spring direct naar de rij",
        "text": [
          "Het index-item bevat een <b>pointer</b> naar rij #2. De database leest die ene rij en verder niets.",
          "Zelfde query, zelfde data: 3 ms in plaats van 8 seconden."
        ],
        "takeaway": "Een index ruilt een scan van elke rij in voor een korte zoektocht plus één read.",
        "metrics": [
          {
            "label": "Rijen gelezen",
            "value": "1"
          },
          {
            "label": "Tijd",
            "value": "~3 ms"
          }
        ],
        "flows": [
          "ana@y.com?",
          "#2"
        ]
      },
      {
        "title": "De prijs: elke write werkt de index bij",
        "text": [
          "Als een nieuwe gebruiker zich aanmeldt, schrijft de database de rij en voegt hij de e-mail ook op de juiste gesorteerde plek in de index toe.",
          "Elke index voegt deze <b>write-kosten</b> toe en kost schijfruimte, dus indexeer de kolommen waarop je zoekt, niet elke kolom."
        ],
        "takeaway": "Snellere reads, iets tragere writes: indexeer waar je op zoekt.",
        "labels": {
          "a-t1": "INSERT",
          "a-ix": "key erbij"
        },
        "metrics": [
          {
            "label": "Indexgrootte",
            "value": "~1,5 GB"
          },
          {
            "label": "Extra per write",
            "value": "+1 insert"
          }
        ],
        "flows": [
          "nieuwe rij",
          "insert key"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Orders worden vaak gezocht op customer_id, maar de tabel heeft daar geen index op. Wat gebeurt er bij elke zoekopdracht?",
        "options": [
          "Een full table scan",
          "Een index-lookup",
          "De query mislukt",
          "Alleen de nieuwste rijen worden gelezen"
        ],
        "why": "Zonder index op de gefilterde kolom moet de database elke rij checken om alle matches te vinden."
      },
      {
        "q": "Een tabel krijgt 50.000 inserts/s en wordt zelden gelezen. Iemand stelt voor 8 kolommen te indexeren. Wat is het grootste risico?",
        "options": [
          "Reads worden trager",
          "Elke insert moet ook 8 indexen bijwerken, wat writes vertraagt en schijf kost",
          "De tabel kan niet meer gesorteerd worden"
        ],
        "why": "Indexen versnellen reads, maar elke index is extra werk bij elke write; op een write-heavy tabel kosten ze meer dan ze opleveren."
      }
    ]
  },
  "leader-follower": {
    "title": "Leader, followers en replication lag",
    "summary": "Writes gaan naar één leader en reads naar kopieën die 200 ms achterlopen, dus een gebruiker die net zijn profiel wijzigde kan het oude lezen.",
    "nodes": {
      "user": {
        "label": "Maya",
        "sub": "wijzigt haar profiel"
      },
      "leader": {
        "label": "Leader",
        "sub": "neemt elke write"
      },
      "f1": {
        "label": "Follower 1",
        "sub": "leeskopie"
      },
      "f2": {
        "label": "Follower 2",
        "sub": "leeskopie"
      }
    },
    "edges": {
      "u-l": "write",
      "l-f1": "repliceer",
      "l-f2": "repliceer",
      "u-f1": "read",
      "u-f2": "read"
    },
    "steps": [
      {
        "title": "Eén leader neemt alle writes",
        "text": [
          "Een sociale app houdt zijn profielen in één database, de <b>leader</b>. Elke wijziging, zoals Maya's nieuwe bio, wordt daar geschreven.",
          "Maar 95% van het verkeer is reads, en één machine kan die niet allemaal bedienen."
        ],
        "metrics": [
          {
            "label": "Reads",
            "value": "95%"
          },
          {
            "label": "Writes",
            "value": "5%"
          }
        ],
        "flows": [
          "nieuwe bio"
        ]
      },
      {
        "title": "Followers kopiëren de leader en bedienen reads",
        "text": [
          "Voeg twee <b>followers</b> toe: elk ontvangt een stroom van de wijzigingen van de leader en past ze toe op zijn eigen kopie.",
          "Reads worden over de followers verdeeld, dus de leescapaciteit groeit met elke kopie die je toevoegt."
        ],
        "metrics": [
          {
            "label": "Leeskopieën",
            "value": "2"
          }
        ],
        "flows": [
          "wijzigingen",
          "wijzigingen",
          "read",
          "read"
        ]
      },
      {
        "title": "Kopieën komen iets te laat",
        "text": [
          "Kopiëren kost tijd: de wijziging gaat over het netwerk en wacht in de rij. Follower 1 loopt 200 ms achter op de leader.",
          "Die vertraging is <b>replication lag</b>. Meestal klein, maar hij groeit als een follower druk is of ver weg staat."
        ],
        "subs": {
          "f1": "200 ms achter"
        },
        "metrics": [
          {
            "label": "Lag",
            "value": "200 ms"
          }
        ],
        "flows": [
          "nieuwe bio"
        ]
      },
      {
        "title": "Maya leest haar oude profiel",
        "text": [
          "Maya slaat haar nieuwe bio op en de pagina herlaadt meteen. Het herladen is een read, naar follower 1, die de wijziging nog niet heeft.",
          "Ze ziet haar oude bio. Dit breekt <b>read-your-writes</b>: je moet je eigen wijzigingen altijd zien."
        ],
        "flows": [
          "nieuwe bio",
          "herlaad",
          "oude bio",
          "nieuwe bio"
        ],
        "callout": "\"Waar is mijn nieuwe bio?\""
      },
      {
        "title": "Fix: lees je eigen data van de leader",
        "text": [
          "Een paar seconden nadat Maya schrijft, stuurt de app reads van haar eigen profiel naar de leader, die altijd de nieuwste data heeft.",
          "Alle anderen blijven van followers lezen. Deze <b>read-from-leader</b>-regel lost de bug op, terwijl followers nog steeds de meeste load dragen."
        ],
        "takeaway": "Followers schalen reads maar lopen achter; stuur verse reads van een gebruiker zelf naar de leader.",
        "labels": {
          "u-l": "write + eigen reads"
        },
        "metrics": [
          {
            "label": "Eigen reads",
            "value": "leader"
          },
          {
            "label": "Andere reads",
            "value": "followers"
          }
        ],
        "flows": [
          "nieuwe bio",
          "herlaad",
          "nieuwe bio",
          "anderen"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een gebruiker plaatst een reactie en ververst; de reactie ontbreekt en verschijnt een seconde later. Wat is de meest waarschijnlijke oorzaak?",
        "options": [
          "De write mislukte en werd opnieuw geprobeerd",
          "Het verversen las van een follower die nog niet bij was",
          "De cache-TTL is te lang",
          "De load balancer liet de request vallen"
        ],
        "why": "Replication lag: de read raakte een follower voordat de wijziging van de leader daar aankwam."
      },
      {
        "q": "Waarom niet alle reads naar de leader sturen om lag te vermijden?",
        "options": [
          "De leader kan geen reads beantwoorden",
          "Dan voegen followers geen leescapaciteit toe en raakt de leader overbelast",
          "Reads van de leader zouden niet-gecommitte writes zien"
        ],
        "why": "Followers bestaan om de leesload te delen; stuur alleen de reads die vers moeten zijn naar de leader."
      }
    ]
  },
  "quorum": {
    "title": "Quorum-reads en -writes",
    "summary": "Met 3 kopieën overlapt schrijven naar 2 en lezen van 2 altijd met de laatste write, en het blijft werken als één kopie uitvalt.",
    "nodes": {
      "svc": {
        "label": "Cartservice",
        "sub": "bewaart carts"
      },
      "rule": {
        "label": "Regel: R + W > N",
        "sub": "N = 3 · W = 2 · R = 2"
      },
      "r1": {
        "label": "Replica A",
        "sub": "cart v1"
      },
      "r2": {
        "label": "Replica B",
        "sub": "cart v1"
      },
      "r3": {
        "label": "Replica C",
        "sub": "cart v1"
      }
    },
    "edges": {
      "s-1": "write",
      "s-2": "write",
      "s-3": "write"
    },
    "steps": [
      {
        "title": "Drie kopieën van elk winkelmandje",
        "text": [
          "Een webshop houdt elk winkelmandje op drie machines, zodat een dode schijf niets verliest. Elke kopie is een <b>replica</b>; N = 3.",
          "De vraag: hoeveel replica's moeten antwoorden voordat een write of read telt?"
        ],
        "metrics": [
          {
            "label": "Kopieën (N)",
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
        "title": "Write: wacht op 2 van 3",
        "text": [
          "De klant voegt schoenen toe, wat cart v2 maakt. De service stuurt hem naar alle drie en meldt succes zodra er twee bevestigen. W = 2 is het <b>write-quorum</b>.",
          "Replica C is traag en mist hem voorlopig."
        ],
        "subs": {
          "r1": "cart v2",
          "r2": "cart v2",
          "r3": "cart v1 (achter)"
        },
        "metrics": [
          {
            "label": "Acks nodig (W)",
            "value": "2 van 3"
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
        "title": "Read: vraag 2 van 3, houd de nieuwste",
        "text": [
          "Om het mandje te tonen leest de service van twee replica's, R = 2: het <b>read-quorum</b>. Toevallig vraagt hij B en C.",
          "B zegt v2, C zegt v1. Elke waarde heeft een versienummer, dus de service houdt v2."
        ],
        "labels": {
          "s-1": "read",
          "s-2": "read",
          "s-3": "read"
        },
        "flows": [
          "read",
          "read",
          "v2",
          "v1"
        ],
        "callout": "v2 is nieuwer dan v1: toon v2"
      },
      {
        "title": "Waarom het altijd werkt: R + W > N",
        "text": [
          "Welke twee replica's je ook leest, minstens één ervan zat bij de twee die de write kregen, want 2 + 2 = 4 is meer dan 3.",
          "Die gegarandeerde <b>overlap</b> betekent dat elke quorum-read de laatste quorum-write ziet."
        ],
        "takeaway": "Als R + W > N, overlapt elke read met de laatste write.",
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
          "read",
          "read",
          "v2",
          "v1"
        ]
      },
      {
        "title": "Eén replica plat? Nog steeds prima",
        "text": [
          "De machine van replica C sterft. Writes krijgen nog steeds 2 acks van A en B, en reads nog steeds 2 antwoorden.",
          "Het systeem blijft werken met één kopie weg: dat is de <b>beschikbaarheid</b> die quorums je opleveren."
        ],
        "subs": {
          "r1": "cart v3",
          "r2": "cart v3",
          "r3": "plat"
        },
        "labels": {
          "s-1": "write",
          "s-2": "write",
          "s-3": "write"
        },
        "metrics": [
          {
            "label": "Replica's op",
            "value": "2 / 3"
          },
          {
            "label": "Reads + writes",
            "value": "werken"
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
        "title": "De knop: W = 1, R = 1 is sneller maar kan verouderd zijn",
        "text": [
          "Op één replica wachten is sneller. Maar 1 + 1 = 2 is niet meer dan 3: een write kan op A landen en de volgende read kan C vragen, die hem nooit zag.",
          "Quorums zijn een <b>instelbare</b> knop tussen snelheid en versheid."
        ],
        "takeaway": "Verhoog R en W voor versheid, verlaag ze voor snelheid; R + W > N is de grens.",
        "subs": {
          "r1": "cart v4",
          "r2": "cart v3",
          "r3": "cart v3",
          "rule": "N = 3 · W = 1 · R = 1"
        },
        "labels": {
          "s-3": "read"
        },
        "metrics": [
          {
            "label": "W + R",
            "value": "2 ≤ 3"
          },
          {
            "label": "Verouderde reads",
            "value": "mogelijk"
          }
        ],
        "flows": [
          "v4",
          "read",
          "v3 (oud)"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een store houdt N = 5 kopieën en schrijft met W = 3. Wat is de kleinste R die garandeert dat reads de laatste write zien?",
        "options": [
          "R = 1",
          "R = 2",
          "R = 3",
          "R = 5"
        ],
        "why": "Je hebt R + W > N nodig: R + 3 > 5, dus R moet minstens 3 zijn."
      },
      {
        "q": "Met N = 3, W = 2, R = 2 crashen twee replica's tegelijk. Wat gebeurt er?",
        "options": [
          "Alles blijft gewoon werken",
          "Writes en quorum-reads mislukken tot een replica terugkomt",
          "Reads werken maar geven willekeurige data"
        ],
        "why": "Er is maar één replica over, dus 2 write-acks of 2 read-antwoorden zijn niet mogelijk; een quorum verdraagt N − W uitvallers voor writes."
      }
    ]
  }
});
