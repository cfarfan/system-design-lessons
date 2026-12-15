// Nederlands: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "interview-framework": {
    "title": "Het 45-minutenplan",
    "summary": "Een kandidaat krijgt \"ontwerp een app om foto's te delen\" en gebruikt de 45 minuten in zeven vaste stappen in plaats van lukraak vakjes te tekenen.",
    "nodes": {
      "ask": {
        "label": "\"Ontwerp een foto-app\"",
        "sub": "de hele opdracht"
      },
      "req": {
        "label": "Requirements",
        "sub": "~5 min · features, schaal",
        "tag": "stap 1"
      },
      "est": {
        "label": "Schatting",
        "sub": "~5 min · ruwe getallen",
        "tag": "stap 2"
      },
      "api": {
        "label": "API",
        "sub": "~4 min · de calls",
        "tag": "stap 3"
      },
      "data": {
        "label": "Datamodel",
        "sub": "~3 min · de tabellen",
        "tag": "stap 4"
      },
      "hld": {
        "label": "High-level design",
        "sub": "~10 min · vakjes, pijlen",
        "tag": "stap 5"
      },
      "deep": {
        "label": "Deep dive",
        "sub": "~13 min · één lastig deel",
        "tag": "stap 6"
      },
      "bott": {
        "label": "Bottlenecks",
        "sub": "~5 min · wat breekt",
        "tag": "stap 7"
      }
    },
    "edges": {},
    "groups": {
      "agree": "Deel 1 · Eens over het probleem · ~17 min",
      "design": "Deel 2 · Ontwerp en verdedig · ~28 min"
    },
    "steps": [
      {
        "title": "Eén vage opdracht, 45 minuten",
        "text": [
          "De interviewer zegt één zin: \"Ontwerp een app om foto's te delen.\" Dan begint de klok.",
          "De gebruikelijke fout is in minuut één servers gaan tekenen. Een vast <b>framework</b> van zeven stappen zegt je wat je nu moet doen, zodat je nooit bevriest en nooit afdwaalt."
        ],
        "takeaway": "Het interview test hoe je denkt, niet één goed antwoord.",
        "metrics": [
          {
            "label": "Klok",
            "value": "0 / 45 min"
          }
        ]
      },
      {
        "title": "Stap 1: wat bouwen we precies?",
        "text": [
          "Vraag voordat je ontwerpt. Welke features tellen: upload, feed, volgen? Hoeveel gebruikers? Is het goed als een nieuwe foto een paar seconden later verschijnt?",
          "Die antwoorden zijn de <b>requirements</b>: wat de app doet, en hoe snel en betrouwbaar hij moet zijn."
        ],
        "metrics": [
          {
            "label": "Klok",
            "value": "5 / 45 min"
          }
        ],
        "flows": [
          "vragen"
        ],
        "callout": "Antwoorden: upload, feed, volgen. 10M gebruikers per dag."
      },
      {
        "title": "Stap 2: ruwe getallen",
        "text": [
          "Zet het aantal gebruikers om in requests per seconde en opslag per jaar. Deze <b>schatting</b> kost een paar minuten met ronde getallen.",
          "Ze vertelt je of één database genoeg is of dat je caches en veel servers nodig hebt."
        ],
        "subs": {
          "est": "~2.300 reads/s, 730 TB/jr"
        },
        "metrics": [
          {
            "label": "Klok",
            "value": "10 / 45 min"
          }
        ],
        "flows": [
          "10M gebruikers"
        ]
      },
      {
        "title": "Stap 3–4: de calls en de tabellen",
        "text": [
          "Schrijf de paar <b>API</b>-calls op die de app nodig heeft, zoals <code>uploadPhoto</code> en <code>getFeed</code>, en dan de tabellen erachter: users, photos, follows.",
          "Nu zijn jij en de interviewer het eens over het probleem. Er is zo'n 17 minuten voorbij, en dat is prima."
        ],
        "takeaway": "Deel 1 eindigt als jullie het eens zijn over wat er gebouwd wordt.",
        "metrics": [
          {
            "label": "Klok",
            "value": "17 / 45 min"
          }
        ],
        "flows": [
          "scope",
          "calls"
        ]
      },
      {
        "title": "Stap 5: het grote plaatje",
        "text": [
          "Teken het <b>high-level design</b>: clients, load balancer, app servers, database, foto-opslag, cache. Loop één upload en één feed-request erdoorheen.",
          "Houd het simpel. Elk vakje moet een requirement uit stap 1 beantwoorden."
        ],
        "metrics": [
          {
            "label": "Klok",
            "value": "27 / 45 min"
          }
        ],
        "flows": [
          "tabellen"
        ]
      },
      {
        "title": "Stap 6: duik diep in één lastig deel",
        "text": [
          "Kies het deel dat voor deze app het moeilijkst is, vaak het deel waar de interviewer naar vraagt. Voor foto's is dat snel de feed opbouwen.",
          "In deze <b>deep dive</b> vergelijk je opties en leg je uit welke trade-off je kiest."
        ],
        "metrics": [
          {
            "label": "Klok",
            "value": "40 / 45 min"
          }
        ],
        "flows": [
          "feed"
        ],
        "callout": "Feeds bouwen bij write of bij read?"
      },
      {
        "title": "Stap 7: wat breekt het eerst?",
        "text": [
          "Sluit af door de <b>bottlenecks</b> te noemen: één database, een populair celebrity-account, een trage regio. Zeg hoe je elk zou oplossen.",
          "Zeven stappen, 45 minuten, en de interviewer zag elke beslissing die je nam."
        ],
        "takeaway": "Word het eens over het probleem (~17 min), ontwerp en verdedig het dan (~28 min).",
        "metrics": [
          {
            "label": "Klok",
            "value": "45 / 45 min"
          }
        ],
        "flows": [
          "risico's"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Je krijgt de vraag \"ontwerp een chat-app.\" Wat doe je in de eerste vijf minuten?",
        "options": [
          "De servers en database tekenen die je bij je vorige baan gebruikte",
          "Vragen welke features tellen en hoeveel gebruikers je verwacht",
          "Gedetailleerd uitleggen hoe WebSockets werken",
          "Meteen de opslag per jaar berekenen"
        ],
        "why": "Requirements komen eerst: elk later getal en vakje hangt af van wat je bouwt en voor hoeveel mensen."
      },
      {
        "q": "Het is minuut 30 en de interviewer vraagt hoe berichten offline worden afgeleverd. Welke stap is dit?",
        "options": [
          "Requirements",
          "Datamodel",
          "Deep dive"
        ],
        "why": "De deep dive neemt één lastig deel van het ontwerp en verkent de opties en trade-offs in detail."
      }
    ]
  },
  "back-of-envelope": {
    "title": "Rekenen op een bierviltje",
    "summary": "Maak van \"10 miljoen gebruikers per dag\" reads per seconde en terabytes per jaar, en laat die twee getallen de bouwstenen kiezen.",
    "nodes": {
      "users": {
        "label": "Dagelijkse users",
        "sub": "10M, elk 20 views"
      },
      "avg": {
        "label": "Gem. reads",
        "sub": "?"
      },
      "peak": {
        "label": "Piek-reads",
        "sub": "?"
      },
      "cache": {
        "label": "Cache + replica's",
        "sub": "bedienen de reads"
      },
      "ups": {
        "label": "Uploads",
        "sub": "1M foto's per dag"
      },
      "day": {
        "label": "Per dag",
        "sub": "?"
      },
      "year": {
        "label": "Per jaar",
        "sub": "?"
      },
      "obj": {
        "label": "Object storage",
        "sub": "bewaart de foto's"
      }
    },
    "edges": {
      "u-a": "÷ 86.400 s",
      "a-p": "× 5",
      "u-d": "× 2 MB",
      "d-y": "× 365"
    },
    "steps": [
      {
        "title": "Twee getallen uit de requirements",
        "text": [
          "De interviewer zegt: 10 miljoen mensen gebruiken de app per dag, elk bekijkt zo'n 20 foto's, en samen uploaden ze 1 miljoen foto's.",
          "Snel, afgerond rekenen hiermee heet <b>back-of-the-envelope</b>-schatten. Je wilt de juiste orde van grootte, geen exacte cijfers."
        ],
        "metrics": [
          {
            "label": "Users per dag",
            "value": "10M"
          },
          {
            "label": "Uploads / dag",
            "value": "1M"
          }
        ]
      },
      {
        "title": "Per dag → per seconde",
        "text": [
          "10M gebruikers × 20 views = 200M reads per dag. Een dag heeft 86.400 seconden; rond af op <b>~100.000</b> om het uit je hoofd te doen.",
          "200M ÷ 86.400 ≈ 2.300 reads per seconde, gemiddeld."
        ],
        "subs": {
          "avg": "≈ 2.300 / s"
        },
        "metrics": [
          {
            "label": "Gem. reads",
            "value": "≈ 2.300 / s"
          }
        ],
        "flows": [
          "200M/dag"
        ]
      },
      {
        "title": "Plan voor het drukke uur",
        "text": [
          "Verkeer is niet vlak: avonden en grote events geven pieken. Een <b>piekfactor</b> van ongeveer 5× is een veilige gok als niemand er een geeft.",
          "Het systeem moet dus zo'n 12.000 reads per seconde aankunnen."
        ],
        "takeaway": "Dimensioneer op de piek, niet op het gemiddelde.",
        "subs": {
          "peak": "≈ 12.000 / s"
        },
        "metrics": [
          {
            "label": "Gemiddeld",
            "value": "2.300 / s"
          },
          {
            "label": "Piek",
            "value": "≈ 12.000 / s"
          }
        ],
        "flows": [
          "2.300/s"
        ]
      },
      {
        "title": "Opslag per jaar",
        "text": [
          "Elke foto is ongeveer 2 MB. 1M foto's × 2 MB = 2 TB nieuwe data per dag.",
          "Maal 365 dagen geeft zo'n 730 TB per jaar. Die <b>opslaggroei</b> is veel meer dan één databaseschijf kan bevatten."
        ],
        "subs": {
          "day": "2 TB",
          "year": "≈ 730 TB"
        },
        "metrics": [
          {
            "label": "Nieuwe data / dag",
            "value": "2 TB"
          },
          {
            "label": "Per jaar",
            "value": "≈ 730 TB"
          }
        ],
        "flows": [
          "1M foto's",
          "2 TB"
        ]
      },
      {
        "title": "De getallen kiezen de onderdelen",
        "text": [
          "12.000 reads/s is te veel voor één database, dus voeg je een cache en read replicas toe. 730 TB aan bestanden per jaar hoort in object storage, niet in databaserijen.",
          "Er komen maar 12 uploads per seconde binnen, dus de app is <b>read-heavy</b>: zo'n 200 reads per write."
        ],
        "takeaway": "Ruwe getallen maken van een vage opdracht concrete bouwstenen.",
        "metrics": [
          {
            "label": "Reads : writes",
            "value": "≈ 200 : 1"
          }
        ],
        "flows": [
          "12k/s",
          "730 TB"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een service krijgt 50M requests per dag. Hoeveel per seconde, ongeveer, gemiddeld?",
        "options": [
          "≈ 50 / s",
          "≈ 580 / s",
          "≈ 5.800 / s",
          "≈ 50.000 / s"
        ],
        "why": "Deel door ~86.400 seconden per dag (≈ 100.000 om uit je hoofd te rekenen): 50M ÷ 86.400 ≈ 580 per seconde."
      },
      {
        "q": "Je schatting toont 300 TB nieuwe video per jaar en 5.000 reads/s. Wat zegt het opslaggetal je eerst?",
        "options": [
          "Bewaar de bestanden in object storage, niet in de database",
          "Voeg meer app servers toe",
          "Gebruik een snellere programmeertaal"
        ],
        "why": "Honderden terabytes aan grote bestanden horen in goedkope, schaalbare object storage; de database houdt alleen de metadata."
      }
    ]
  }
});
