// Nederlands: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cache-aside": {
    "title": "Cache-aside: hit en miss",
    "summary": "Een webshop zet een cache naast zijn database: de app kijkt eerst in de cache en vult hem bij een miss, zodat de meeste productpagina's de database nooit raken.",
    "nodes": {
      "shop": {
        "label": "Klant",
        "sub": "opent product 42"
      },
      "app": {
        "label": "App server",
        "sub": "jouw code"
      },
      "cache": {
        "label": "Cache",
        "sub": "in geheugen · leeg",
        "tag": "redis"
      },
      "db": {
        "label": "Database",
        "sub": "op schijf · 40 ms"
      }
    },
    "edges": {
      "s-a": "GET /product/42",
      "a-c": "get p:42",
      "c-a": "miss",
      "a-d": "SELECT",
      "d-a": "rij"
    },
    "steps": [
      {
        "title": "Elke paginaweergave raakt de database",
        "text": [
          "Een webshop toont productpagina's. Elke weergave draait een query die zo'n 40 ms kost op de database.",
          "Bij 2.000 weergaven per seconde doet de database al het werk, en dezelfde populaire producten worden steeds opnieuw gelezen. Die herhaalde data is <b>hot data</b>."
        ],
        "metrics": [
          {
            "label": "DB-read",
            "value": "40 ms"
          },
          {
            "label": "DB-load",
            "value": "2.000 / s"
          }
        ],
        "flows": [
          "GET",
          "query",
          "rij"
        ]
      },
      {
        "title": "Vraag het eerst aan de cache",
        "text": [
          "Voeg een cache toe: een snelle key-value store in het geheugen. Bij <b>cache-aside</b> kijkt de app zelf in de cache voordat hij naar de database gaat.",
          "De cache heeft product 42 nog nooit gezien, dus het antwoord is een miss."
        ],
        "flows": [
          "p:42?",
          "miss"
        ],
        "callout": "p:42 → (niets)"
      },
      {
        "title": "Bij een miss: lees de DB, vul dan de cache",
        "text": [
          "Na een miss leest de app de rij uit de database zoals vroeger, en schrijft dan een kopie in de cache.",
          "Deze <b>vul</b>stap maakt de volgende request snel."
        ],
        "subs": {
          "cache": "in geheugen · p:42 opgeslagen"
        },
        "labels": {
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Deze request",
            "value": "~42 ms"
          }
        ],
        "flows": [
          "query",
          "rij",
          "set p:42"
        ]
      },
      {
        "title": "De volgende weergave is een hit",
        "text": [
          "Een andere klant opent product 42. De cache heeft het, dus de app geeft het meteen terug: een <b>cache hit</b>.",
          "Geheugen antwoordt in zo'n 1 ms. De database wordt helemaal niet aangeraakt."
        ],
        "labels": {
          "a-c": "get p:42",
          "c-a": "hit"
        },
        "metrics": [
          {
            "label": "Cache hit",
            "value": "1 ms"
          },
          {
            "label": "DB-read",
            "value": "40 ms"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "hit"
        ]
      },
      {
        "title": "90% hit rate = 10× minder DB-load",
        "text": [
          "Populaire producten blijven in de cache, dus 9 van de 10 weergaven zijn hits. Dat aandeel is de <b>hit rate</b>.",
          "Alleen de 10% misses bereikt de database: 200 queries per seconde in plaats van 2.000."
        ],
        "takeaway": "Kijk in de cache, val terug op de database, vul de cache op de terugweg.",
        "subs": {
          "db": "op schijf · 200 / s"
        },
        "metrics": [
          {
            "label": "Hit rate",
            "value": "90%"
          },
          {
            "label": "DB-load",
            "value": "200 / s"
          }
        ],
        "flows": [
          "90% hits",
          "10% misses"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Wie schrijft bij cache-aside na een miss een waarde in de cache?",
        "options": [
          "De database, automatisch",
          "De applicatiecode",
          "De browser van de gebruiker",
          "Niemand: de cache blijft leeg"
        ],
        "why": "Bij cache-aside is de cache passief: de app leest bij een miss de database en zet het resultaat zelf in de cache."
      },
      {
        "q": "Een database krijgt 5.000 reads/s. Je voegt een cache toe met 80% hit rate. Hoeveel reads/s bereiken de database nog?",
        "options": [
          "4.000",
          "1.000",
          "500"
        ],
        "why": "Alleen misses bereiken de database: 20% van 5.000 = 1.000 reads per seconde."
      }
    ]
  },
  "cache-invalidation": {
    "title": "Verouderde data en TTL's",
    "summary": "Een webshop verlaagt een prijs van $20 naar $15, maar de kopie in de cache blijft $20 tonen tot een TTL verloopt of de app hem bij de write verwijdert.",
    "nodes": {
      "admin": {
        "label": "Shopbeheerder",
        "sub": "past prijzen aan"
      },
      "shop": {
        "label": "Klant",
        "sub": "bekijkt product 42"
      },
      "app": {
        "label": "App server",
        "sub": "cache-aside"
      },
      "cache": {
        "label": "Cache",
        "sub": "p:42 = $20 · TTL 60 s",
        "tag": "redis"
      },
      "db": {
        "label": "Database",
        "sub": "p:42 = $20"
      }
    },
    "edges": {
      "ad-a": "nieuwe prijs",
      "s-a": "GET",
      "a-s": "prijs",
      "a-c": "get p:42",
      "c-a": "hit",
      "a-d": "UPDATE",
      "d-a": "rij"
    },
    "steps": [
      {
        "title": "Een prijs in de cache met een TTL van 60 seconden",
        "text": [
          "Product 42 kost $20, en de cache heeft een kopie. Elke key in de cache heeft een <b>TTL</b> (time to live): na 60 seconden gooit de cache hem zelf weg.",
          "Klanten krijgen de prijs in 1 ms uit het geheugen."
        ],
        "metrics": [
          {
            "label": "Prijs",
            "value": "$20"
          },
          {
            "label": "TTL",
            "value": "60 s"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "$20",
          "$20"
        ]
      },
      {
        "title": "De beheerder verlaagt de prijs naar $15",
        "text": [
          "Een uitverkoop begint. De beheerder zet de prijs op $15, en de app schrijft die naar de database, de <b>source of truth</b>.",
          "Niemand heeft de cache iets gezegd. Die houdt nog tot 60 seconden lang $20 vast."
        ],
        "subs": {
          "db": "p:42 = $15"
        },
        "metrics": [
          {
            "label": "Database",
            "value": "$15"
          },
          {
            "label": "Cache",
            "value": "$20"
          }
        ],
        "flows": [
          "$15",
          "UPDATE $15"
        ]
      },
      {
        "title": "Klanten zien nog steeds $20",
        "text": [
          "De volgende klant raakt de cache en krijgt $20. De kopie heeft de wijziging overleefd: ze is <b>stale</b> (verouderd).",
          "Klanten zien één prijs op de pagina en een andere bij het afrekenen. Supporttickets volgen."
        ],
        "metrics": [
          {
            "label": "Verouderd",
            "value": "tot 60 s"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "$20",
          "$20"
        ],
        "callout": "Pagina: $20. Kassa: $15?"
      },
      {
        "title": "Fix 1: de TTL loopt af",
        "text": [
          "Na 60 seconden <b>verloopt</b> de key. De volgende read is een miss, de app laadt $15 uit de database en vult de cache opnieuw.",
          "Een kortere TTL betekent minder verouderde data maar meer misses. De TTL is hoe verouderd je wilt toestaan."
        ],
        "takeaway": "Een TTL begrenst hoe lang een verouderde kopie kan leven.",
        "subs": {
          "cache": "p:42 = $15 · TTL 60 s"
        },
        "labels": {
          "c-a": "miss",
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Slechtste geval",
            "value": "60 s oud"
          }
        ],
        "flows": [
          "miss",
          "read",
          "$15",
          "set $15"
        ]
      },
      {
        "title": "Fix 2: verwijder de key bij elke write",
        "text": [
          "Beter: als de app een nieuwe prijs schrijft, verwijdert hij ook de key in de cache. Dit is <b>invalidatie</b> bij de write.",
          "De volgende keer dat de prijs verandert, naar $12, verdwijnt de oude kopie in dezelfde request."
        ],
        "subs": {
          "db": "p:42 = $12",
          "cache": "p:42 verwijderd"
        },
        "labels": {
          "a-d": "UPDATE",
          "a-c": "DEL p:42"
        },
        "metrics": [
          {
            "label": "Database",
            "value": "$12"
          },
          {
            "label": "Cache",
            "value": "leeg"
          }
        ],
        "flows": [
          "$12",
          "UPDATE $12",
          "DEL p:42"
        ]
      },
      {
        "title": "De volgende read krijgt de nieuwe prijs",
        "text": [
          "De volgende klant krijgt een miss, de app leest $12 en vult de cache. Verouderde data daalt van tot 60 s naar bijna <b>nul</b>.",
          "Houd de TTL ook, als vangnet voor het geval een delete ooit mislukt."
        ],
        "takeaway": "Verwijder bij de write voor versheid; houd een TTL als vangnet.",
        "subs": {
          "cache": "p:42 = $12 · TTL 60 s"
        },
        "labels": {
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Verouderd",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET",
          "read",
          "$12",
          "set $12",
          "$12"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Je cache gebruikt alleen een TTL van 10 minuten. Een gebruiker wijzigt zijn weergavenaam. Wat is het slechtste geval?",
        "options": [
          "De oude naam blijft tot 10 minuten zichtbaar",
          "De nieuwe naam gaat verloren",
          "De cache crasht",
          "De database houdt de oude naam"
        ],
        "why": "De database heeft de nieuwe naam meteen; een kopie in de cache kan de oude blijven tonen tot de TTL verloopt."
      },
      {
        "q": "Waarom een TTL houden als je keys al bij elke write verwijdert?",
        "options": [
          "Het maakt cache hits sneller",
          "Je hebt dan geen database meer nodig",
          "Mislukt een delete ooit, dan verloopt de verouderde kopie toch"
        ],
        "why": "Deletes kunnen verloren gaan (een crash, een netwerkfout). Een TTL garandeert dat elke verouderde kopie uiteindelijk verdwijnt."
      }
    ]
  },
  "cdn-edge": {
    "title": "CDN: serveer vanaf de edge",
    "summary": "Een klant in Lima laadt foto's van een server in Virginia; een CDN-edge in Lima houdt een kopie, zodat alleen de eerste request de lange reis maakt.",
    "nodes": {
      "user": {
        "label": "Klant",
        "sub": "telefoon in Lima"
      },
      "more": {
        "label": "Meer klanten",
        "sub": "zelfde stad"
      },
      "edge": {
        "label": "CDN-edge",
        "sub": "lege cache",
        "tag": "edge server"
      },
      "origin": {
        "label": "Origin",
        "sub": "photo.jpg"
      }
    },
    "edges": {
      "u-o": "6.000 km",
      "u-e": "GET",
      "e-o": "alleen de 1e keer",
      "m-e": "GET"
    },
    "groups": {
      "lima": "Lima, Peru",
      "va": "Virginia, VS"
    },
    "steps": [
      {
        "title": "Elke foto steekt een continent over",
        "text": [
          "Een webwinkel draait zijn servers in Virginia. Die server is de <b>origin</b>: hij heeft de echte kopie van elke productfoto.",
          "Een klant in Lima laadt een pagina met 30 foto's. Elke request reist zo'n 6.000 km heen en terug."
        ],
        "metrics": [
          {
            "label": "Round trip",
            "value": "180 ms"
          },
          {
            "label": "Foto's / pagina",
            "value": "30"
          }
        ],
        "flows": [
          "GET",
          "foto"
        ]
      },
      {
        "title": "Zet een server dicht bij de gebruiker",
        "text": [
          "Een CDN (content delivery network) draait servers in honderden steden. De server het dichtst bij de klant is de <b>edge server</b>.",
          "De requests van de klant gaan nu naar Lima, een paar kilometer verderop, in plaats van naar Virginia."
        ],
        "metrics": [
          {
            "label": "Afstand",
            "value": "~10 km"
          }
        ],
        "flows": [
          "GET"
        ]
      },
      {
        "title": "De eerste request gaat naar de origin",
        "text": [
          "De edge heeft <code>photo.jpg</code> nog nooit gezien, dus haalt hij hem uit Virginia, houdt een kopie en geeft hem door. Dit is een <b>pull</b>-CDN: hij vult zichzelf op aanvraag.",
          "Deze eerste klant wacht nog steeds op de lange reis."
        ],
        "subs": {
          "edge": "photo.jpg in cache"
        },
        "metrics": [
          {
            "label": "Eerste request",
            "value": "~195 ms"
          }
        ],
        "flows": [
          "GET",
          "miss",
          "foto",
          "foto"
        ]
      },
      {
        "title": "Elke latere request blijft lokaal",
        "text": [
          "De volgende keer heeft de edge de foto al en antwoordt meteen: een <b>edge hit</b>.",
          "15 ms in plaats van 180 ms. Voor een pagina met 30 foto's is dat het verschil tussen direct en traag."
        ],
        "takeaway": "Afstand is latency: serveer bestanden vanuit de stad waar de gebruiker is.",
        "metrics": [
          {
            "label": "Edge hit",
            "value": "15 ms"
          },
          {
            "label": "Origin",
            "value": "180 ms"
          }
        ],
        "flows": [
          "GET",
          "foto"
        ]
      },
      {
        "title": "De origin merkt er nauwelijks iets van",
        "text": [
          "Duizenden klanten in Lima krijgen de foto nu van de edge. De origin stuurde hem één keer.",
          "Deze <b>offload</b> is de tweede winst: de origin serveert elk bestand ongeveer één keer per stad, niet één keer per bezoeker."
        ],
        "takeaway": "Een CDN is een cache voor bestanden, dicht bij gebruikers: snellere pagina's en een rustigere origin.",
        "metrics": [
          {
            "label": "Hits op edge",
            "value": "99%"
          },
          {
            "label": "Origin-load",
            "value": "1 per bestand"
          }
        ],
        "flows": [
          "GET",
          "GET",
          "foto",
          "foto"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een videosite voegt een CDN toe. Welke request is nog steeds traag?",
        "options": [
          "Elke request van ver weg",
          "De eerste request voor een video op elke edge",
          "Requests voor populaire video's",
          "Geen: de CDN maakt elke request snel"
        ],
        "why": "Een pull-CDN vult op aanvraag: de eerste request voor een bestand op een edge gaat naar de origin; latere worden lokaal bediend."
      },
      {
        "q": "Welke content heeft het meeste aan een CDN?",
        "options": [
          "Het privé-banksaldo van een gebruiker",
          "Productfoto's die miljoenen mensen zien",
          "Een eenmalig wachtwoord"
        ],
        "why": "CDN's blinken uit voor bestanden die veel mensen opvragen en die zelden veranderen, zoals afbeeldingen, video en scripts."
      }
    ]
  }
});
