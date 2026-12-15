// Nederlands: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "range-vs-hash": {
    "title": "Range- vs hash-sharding",
    "summary": "Gebruikers splitsen op id-bereik houdt buren bij elkaar, maar stuurt elke nieuwe aanmelding naar de laatste shard; de id hashen verdeelt ze gelijkmatig.",
    "nodes": {
      "app": {
        "label": "App",
        "sub": "100M gebruikers"
      },
      "router": {
        "label": "Shard router",
        "sub": "split op id-bereik"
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
        "sub": "ids 75M+ (nieuwst)"
      }
    },
    "edges": {
      "a-r": "op user-id"
    },
    "steps": [
      {
        "title": "Te groot voor één machine",
        "text": [
          "Een sociale app heeft 100 miljoen gebruikers, meer dan één database kan opslaan en bedienen. Dus splits je de tabel in vier delen, elk op een eigen machine.",
          "Elk deel is een <b>shard</b>. Een kleine router beslist welke shard welke gebruiker heeft."
        ],
        "metrics": [
          {
            "label": "Gebruikers",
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
        "title": "Range sharding: buren blijven samen",
        "text": [
          "Het eerste idee: geef elke shard een plak ids, 0–25M, 25M–50M enzovoort. Dat is <b>range sharding</b>.",
          "Een query voor \"users 1.000 tot 2.000\" raakt maar één shard, wat geweldig is voor scans en rapporten."
        ],
        "metrics": [
          {
            "label": "Shards gevraagd",
            "value": "1"
          }
        ],
        "flows": [
          "ids 1k–2k",
          "ids 1k–2k"
        ]
      },
      {
        "title": "De valkuil: elke nieuwe gebruiker landt op de laatste shard",
        "text": [
          "Ids groeien met de aanmeldtijd, dus elke nieuwe gebruiker krijgt een id boven 75M. Alle aanmeldingen, en de drukke nieuwe accounts erachter, raken shard 4.",
          "Eén shard staat in brand terwijl drie stilzitten: een <b>hot spot</b>."
        ],
        "subs": {
          "s1": "ids 0–25M · rustig",
          "s2": "ids 25M–50M · rustig",
          "s3": "ids 50M–75M · rustig",
          "s4": "alle nieuwe signups"
        },
        "metrics": [
          {
            "label": "Writes op shard 4",
            "value": "100%"
          }
        ],
        "flows": [
          "signups",
          "nieuwe ids"
        ]
      },
      {
        "title": "Hash sharding: husselen, dan splitsen",
        "text": [
          "In plaats daarvan haalt de router de id door een hashfunctie en neemt het resultaat mod 4. Ids 100M en 100M+1 landen op ongerelateerde shards.",
          "Deze <b>hash sharding</b> verdeelt nieuwe aanmeldingen gelijkmatig, dus geen shard loopt heet."
        ],
        "takeaway": "Hashen verbreekt de link tussen volgorde van keys en shard, dus de load spreidt gelijkmatig.",
        "subs": {
          "router": "hash(id) mod 4",
          "s1": "≈ 25% van users",
          "s2": "≈ 25% van users",
          "s3": "≈ 25% van users",
          "s4": "≈ 25% van users"
        },
        "metrics": [
          {
            "label": "Writes per shard",
            "value": "≈ 25%"
          }
        ],
        "flows": [
          "signups",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "De prijs: range queries vragen iedereen",
        "text": [
          "Nu liggen \"users 1.000 tot 2.000\" verspreid over alle vier shards. De router moet ze allemaal vragen en de antwoorden samenvoegen: een <b>scatter-gather</b>-query.",
          "Kies range als je vaak bereiken scant; kies hash als gelijke load het belangrijkst is."
        ],
        "takeaway": "Range houdt buren samen; hash houdt de load gelijk. Zelden krijg je beide.",
        "metrics": [
          {
            "label": "Shards gevraagd",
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
        "q": "Een app shardt sensormetingen op tijdstip-bereik. Wat gaat er waarschijnlijk mis?",
        "options": [
          "Oude metingen gaan verloren",
          "Alle huidige writes gaan naar de shard met \"nu\", die een hot spot wordt",
          "Queries voor één dag hebben elke shard nodig",
          "Hashen wordt te traag"
        ],
        "why": "De tijd gaat alleen vooruit, dus met range sharding landt elke nieuwe meting in het nieuwste bereik op één shard."
      },
      {
        "q": "Je hash-shardt orders op order_id. Welke query wordt duur?",
        "options": [
          "Haal order #8812 op",
          "Alle orders met ids tussen 5.000 en 6.000",
          "Een nieuwe order invoegen"
        ],
        "why": "Hashen verspreidt naburige ids over shards, dus een range query moet elke shard vragen en samenvoegen."
      }
    ]
  },
  "consistent-hashing": {
    "title": "Consistent hashing",
    "summary": "Een cachecluster laten groeien van 4 naar 5 nodes verplaatst zo'n 80% van de keys met hash-mod-N, maar maar zo'n 20% als keys en nodes op een ring zitten.",
    "nodes": {
      "keys": {
        "label": "Keys",
        "sub": "100M items in cache"
      },
      "how": {
        "label": "Ringregel",
        "sub": "hash de key naar een plek, loop met de klok mee naar de volgende node"
      },
      "router": {
        "label": "Router",
        "sub": "hash(key) mod 4",
        "tag": "router"
      },
      "A": {
        "label": "Node A",
        "sub": "25% van keys"
      },
      "B": {
        "label": "Node B",
        "sub": "25% van keys"
      },
      "C": {
        "label": "Node C",
        "sub": "25% van keys"
      },
      "D": {
        "label": "Node D",
        "sub": "25% van keys"
      },
      "E": {
        "label": "Node E",
        "sub": "nieuw"
      },
      "E2": {
        "label": "Node E",
        "sub": "nieuw"
      },
      "cmp": {
        "label": "Een 5e node erbij",
        "sub": "mod N: ~80% verhuist · ring: ~20%"
      }
    },
    "edges": {
      "k-r": "key 7"
    },
    "steps": [
      {
        "title": "De voor de hand liggende manier: hash mod N",
        "text": [
          "Een cachecluster heeft 4 nodes. Om de node van een key te vinden, hash je de key en neem je de rest: <b>hash mod N</b>.",
          "Key 7 → 7 mod 4 = 3 → node D. Simpel, snel en gelijk verdeeld."
        ],
        "metrics": [
          {
            "label": "Nodes",
            "value": "4"
          }
        ],
        "flows": [
          "key 7",
          "key 7"
        ]
      },
      {
        "title": "Voeg één node toe en bijna alles verhuist",
        "text": [
          "Het verkeer groeit, dus je voegt node E toe. Nu is het mod 5, en key 7 → 7 mod 5 = 2 → een andere node. Hetzelfde gebeurt met de meeste keys.",
          "Zo'n 80% van de keys <b>schuift</b> tegelijk: de cache is ineens grotendeels leeg en de database vangt de klap op."
        ],
        "subs": {
          "router": "hash(key) mod 5"
        },
        "metrics": [
          {
            "label": "Keys verhuisd",
            "value": "~80%"
          },
          {
            "label": "Cache hit rate",
            "value": "stort in"
          }
        ],
        "flows": [
          "verhuisd",
          null,
          null,
          null,
          null
        ],
        "callout": "key 7: mod 4 → D, mod 5 → C"
      },
      {
        "title": "Zet keys en nodes op een ring",
        "text": [
          "Begin opnieuw met 4 nodes. Hash elke node naar een plek op een cirkel, en hash elke key op dezelfde cirkel.",
          "Een key hoort bij de eerste node met de klok mee vanaf zijn plek. Die cirkel is de <b>hash ring</b>; elke node bezit de boog vlak vóór hem."
        ],
        "subs": {
          "A": "bezit boog D→A",
          "B": "bezit boog A→B",
          "C": "bezit boog B→C",
          "D": "bezit boog C→D"
        },
        "metrics": [
          {
            "label": "Nodes",
            "value": "4"
          }
        ],
        "flows": [
          "key 7",
          "key 12"
        ]
      },
      {
        "title": "Voeg node E toe: maar één boog wisselt van eigenaar",
        "text": [
          "Node E landt tussen A en B. Keys op de boog van A naar E stoppen nu bij E in plaats van door te lopen naar B.",
          "Elke andere key blijft waar hij was. Maar zo'n 1/N van de keys verhuist, allemaal van één <b>buur</b>."
        ],
        "takeaway": "Op een ring verplaatst een nieuwe node alleen de keys van één boog.",
        "subs": {
          "E2": "nam boog A→E",
          "B": "bezit boog E→B"
        },
        "metrics": [
          {
            "label": "Keys verhuisd",
            "value": "~20%"
          },
          {
            "label": "Nodes geraakt",
            "value": "2 van 5"
          }
        ],
        "flows": [
          "key 12",
          "overige"
        ]
      },
      {
        "title": "De ring gladstrijken met virtual nodes",
        "text": [
          "Met weinig nodes kunnen bogen ongelijk zijn. Echte systemen zetten elke machine op 100+ plekken op de ring, <b>virtual nodes</b> genoemd, zodat elke machine een eerlijk, goed verspreid deel krijgt.",
          "Caches zoals Memcached-clients, en databases zoals Cassandra en DynamoDB, gebruiken deze ring."
        ],
        "takeaway": "Consistent hashing laat een cluster groeien of krimpen terwijl de meeste keys blijven staan.",
        "subs": {
          "A": "~20% van keys",
          "B": "~20% van keys",
          "C": "~20% van keys",
          "D": "~20% van keys",
          "E2": "~20% van keys"
        },
        "metrics": [
          {
            "label": "mod N",
            "value": "~80% verhuist"
          },
          {
            "label": "Ring",
            "value": "~20% verhuist"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een ring heeft 10 nodes en je voegt een 11e toe. Welk deel van de keys verhuist ongeveer?",
        "options": [
          "Ongeveer 9%",
          "Ongeveer 50%",
          "Ongeveer 90%",
          "Geen"
        ],
        "why": "Alleen de keys op de boog van de nieuwe node verhuizen, zo'n 1/11 van alle keys (≈ 9%)."
      },
      {
        "q": "Waarom is hash mod N een slechte keuze voor een cachecluster dat vaak groeit?",
        "options": [
          "Hashen is te traag voor caches",
          "N veranderen wijst de meeste keys opnieuw toe, dus de cache mist ineens bijna alles",
          "Het kan niet meer dan 4 nodes aan"
        ],
        "why": "Met mod N houdt een key na een wijziging van N zijn node alleen bij toeval; massale misses overspoelen dan de database."
      }
    ]
  },
  "hot-keys": {
    "title": "Hot keys",
    "summary": "Een post van een celebrity trekt 50.000 reads per seconde naar één shard die er 10.000 aankan; de key cachen of opsplitsen in sub-keys verdeelt de hitte.",
    "nodes": {
      "fans": {
        "label": "Fans",
        "sub": "50k reads/s"
      },
      "app": {
        "label": "App servers",
        "sub": "hash(key) → shard"
      },
      "cache": {
        "label": "Cache",
        "sub": "post:777 in geheugen"
      },
      "more": {
        "label": "+ shards 4–10",
        "sub": "zelfde verhaal"
      },
      "s1": {
        "label": "Shard 1",
        "sub": "2k reads/s"
      },
      "s2": {
        "label": "Shard 2",
        "sub": "heeft post:777"
      },
      "s3": {
        "label": "Shard 3",
        "sub": "2k reads/s"
      }
    },
    "edges": {
      "f-a": "GET"
    },
    "steps": [
      {
        "title": "Eén post, één shard, 50.000 lezers",
        "text": [
          "Een popster plaatst een foto. De app van elke fan vraagt om <code>post:777</code>, 50.000 keer per seconde.",
          "Hashen stuurt die ene key naar één shard, die maximaal 10.000 reads per seconde aankan. Eén key die zo populair is, is een <b>hot key</b>."
        ],
        "metrics": [
          {
            "label": "Reads op shard 2",
            "value": "50k / s"
          },
          {
            "label": "Shardlimiet",
            "value": "10k / s"
          }
        ],
        "flows": [
          "post:777",
          "50k/s"
        ]
      },
      {
        "title": "Meer shards helpen niet",
        "text": [
          "Shards 1 en 3 zijn bijna idle met 2.000 reads per seconde. De load is gemiddeld prima; hij is alleen opgestapeld op één key.",
          "Deze <b>skew</b> is waarom meer shards niet helpen: dezelfde key hasht nog steeds naar één plek."
        ],
        "subs": {
          "s2": "post:777 · 50k reads/s"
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
        "title": "Fix 1: cache de hot key",
        "text": [
          "Houd <code>post:777</code> in een in-memory cache naast de app servers. Bijna elke read wordt daar beantwoord en bereikt de shard nooit.",
          "Voor een read-heavy hot key is <b>caching</b> de eerste en goedkoopste fix."
        ],
        "takeaway": "Vang een hete read op in een cache voordat hij de database bereikt.",
        "subs": {
          "s2": "post:777 · 500 reads/s"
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
          "misses"
        ]
      },
      {
        "title": "Fix 2: splits de key in sub-keys",
        "text": [
          "Of bewaar tien kopieën: <code>post:777#0</code> tot <code>post:777#9</code>. Hashen verspreidt ze over tien shards, en elke read kiest een willekeurige kopie.",
          "Met deze <b>key splitting</b> bedient elke shard zo'n 5.000 reads per seconde. Writes moeten nu wel alle tien kopieën bijwerken."
        ],
        "subs": {
          "s1": "post:777#3 · 5k/s",
          "s2": "post:777#0 · 5k/s",
          "s3": "post:777#7 · 5k/s"
        },
        "metrics": [
          {
            "label": "Per shard",
            "value": "5k / s"
          },
          {
            "label": "Kopieën",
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
        "title": "Splitsen lost ook hete writes op",
        "text": [
          "Likes op de post komen binnen met 30.000 per seconde; een cache kan geen writes opvangen. Splits de teller in tien subtellers, tel elke like bij een willekeurige op, en tel ze op bij het lezen.",
          "Gebruik een cache voor hete reads en <b>sub-keys</b> voor hete writes."
        ],
        "takeaway": "Eén beroemde key verslaat elke hashfunctie; cache hem of splits hem.",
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
            "label": "Writes per shard",
            "value": "3k / s"
          }
        ],
        "flows": [
          "+1 like",
          "+1",
          "+1",
          "+1"
        ],
        "callout": "likes = som van 10 subtellers"
      }
    ],
    "quiz": [
      {
        "q": "Een flash sale stuurt 80.000 reads/s naar één product-key op een gesharde database. Wat probeer je eerst?",
        "options": [
          "Meer shards toevoegen",
          "Het product in het geheugen cachen vóór de database",
          "Overstappen van hash- naar range-sharding",
          "De schijf van de shard groter maken"
        ],
        "why": "Meer shards helpen niet voor één key; een cache vangt herhaalde reads van dezelfde waarde goedkoop op."
      },
      {
        "q": "Een viewteller op één virale video krijgt 40.000 ophogingen per seconde. Waarom lost een cache dit niet op?",
        "options": [
          "Caches kunnen geen getallen opslaan",
          "De load bestaat uit writes; elke ophoging moet nog steeds worden vastgelegd, dus splits de teller in sub-keys",
          "De video is te groot om te cachen"
        ],
        "why": "Caches helpen bij reads. Hete writes moet je spreiden, bijvoorbeeld over subtellers die bij het lezen worden opgeteld."
      }
    ]
  }
});
