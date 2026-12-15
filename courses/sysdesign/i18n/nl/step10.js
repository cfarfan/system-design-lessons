// Nederlands: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "polling-vs-push": {
    "title": "Polling, long polling en WebSockets",
    "summary": "Een chat-app moet het bericht van Ben op Ana's telefoon tonen; vergelijk elke 2 s vragen, aan de lijn wachten, en een socket openhouden.",
    "nodes": {
      "ana": {
        "label": "Telefoon van Ana",
        "sub": "chat open"
      },
      "srv": {
        "label": "Chatserver",
        "sub": "heeft nieuwe berichten"
      },
      "ben": {
        "label": "Ben",
        "sub": "schrijft \"ik kom eraan\""
      },
      "pick": {
        "label": "Welke?",
        "sub": "zelden updates: poll · feeds: SSE · chat: WebSocket"
      }
    },
    "edges": {
      "b-s": "stuur",
      "ask": "iets nieuws?",
      "ans": "niets",
      "ws": "WebSocket"
    },
    "steps": [
      {
        "title": "De server weet het, de telefoon niet",
        "text": [
          "Ben stuurt Ana \"ik kom eraan\". Het bericht bereikt de chatserver. Ana's telefoon heeft nog geen idee.",
          "Gewone HTTP laat alleen de client vragen. Hoe reist nieuws dan van server naar client? Dat is het <b>push</b>-probleem."
        ],
        "metrics": [
          {
            "label": "Users online",
            "value": "1M"
          }
        ],
        "flows": [
          "bericht"
        ]
      },
      {
        "title": "Polling: vraag elke 2 seconden",
        "text": [
          "Met <b>polling</b> vraagt de telefoon elke 2 s \"iets nieuws?\". Bijna elk antwoord is \"niets\".",
          "Dat zijn 30 requests per minuut per gebruiker, elk met volledige HTTP-headers, en een bericht wacht nog steeds tot 2 s voordat het gezien wordt."
        ],
        "takeaway": "Polling is simpel en verspillend.",
        "metrics": [
          {
            "label": "Requests / min",
            "value": "30"
          },
          {
            "label": "Leeg",
            "value": "29 van 30"
          },
          {
            "label": "Vertraging",
            "value": "≤ 2 s"
          }
        ],
        "flows": [
          "GET",
          "leeg"
        ]
      },
      {
        "title": "Long polling: vraag, en wacht dan",
        "text": [
          "Met <b>long polling</b> houdt de server de request open tot er een bericht binnenkomt of 30 s voorbij zijn. Bens bericht gaat meteen de deur uit, daarna vraagt de telefoon opnieuw.",
          "Veel minder lege antwoorden, maar elk bericht kost nog steeds een nieuwe request."
        ],
        "labels": {
          "ask": "open ≤ 30 s",
          "ans": "bericht"
        },
        "metrics": [
          {
            "label": "Requests / min",
            "value": "≈ 2"
          },
          {
            "label": "Vertraging",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET (open)",
          "bericht",
          "bericht"
        ]
      },
      {
        "title": "WebSocket: één lijn, open gehouden",
        "text": [
          "Een <b>WebSocket</b> maakt van één HTTP-verbinding een tweerichtingskanaal dat open blijft. Beide kanten kunnen op elk moment een klein frame sturen.",
          "Bens bericht wordt naar Ana gepusht zodra het binnenkomt, zonder enige request."
        ],
        "takeaway": "Push betekent dat de verbinding er al ligt.",
        "metrics": [
          {
            "label": "Requests / min",
            "value": "0"
          },
          {
            "label": "Verbindingen",
            "value": "1"
          },
          {
            "label": "Vertraging",
            "value": "< 100 ms"
          }
        ],
        "flows": [
          "bericht",
          "ik kom eraan"
        ]
      },
      {
        "title": "De kosten verschuiven naar open verbindingen",
        "text": [
          "Niets is gratis: 1M gebruikers online betekent 1M open sockets. Elk houdt geheugen vast op een server, en die servers moeten deploys en reconnect-stormen overleven.",
          "Teams draaien aparte <b>connection gateways</b>, zo'n 50k sockets per machine."
        ],
        "subs": {
          "srv": "1M sockets, 20 machines"
        },
        "metrics": [
          {
            "label": "Open sockets",
            "value": "1M"
          },
          {
            "label": "Gateway-machines",
            "value": "20"
          }
        ],
        "flows": [
          "ping"
        ]
      },
      {
        "title": "Kies op hoe vaak er nieuws is",
        "text": [
          "Updates om de paar minuten: polling is prima. Alleen van server naar client, zoals een live score: <b>Server-Sent Events</b> (SSE) over gewone HTTP. Tweerichtingsverkeer met veel praat, zoals chat of games: WebSocket.",
          "Long polling blijft de fallback als niets anders erdoor komt."
        ],
        "takeaway": "Kies het kanaal op het verkeer, niet op de mode.",
        "flows": [
          "typt…",
          "gezien"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een aandelendashboard toont koersen die elke seconde veranderen; gebruikers sturen nooit iets terug. Welk kanaal past het best?",
        "options": [
          "Polling elke 30 s",
          "Server-Sent Events",
          "Een WebSocket per tab plus polling als backup",
          "E-mailnotificaties"
        ],
        "why": "Updates stromen één kant op, van server naar client. SSE streamt ze over gewone HTTP, simpeler dan een tweerichtingssocket."
      },
      {
        "q": "100.000 gebruikers pollen elke 2 s. Hoeveel requests per seconde raken de servers ongeveer?",
        "options": [
          "2.000",
          "50.000",
          "200.000",
          "100.000"
        ],
        "why": "Elke gebruiker stuurt 0,5 requests per seconde, dus 100.000 × 0,5 = 50.000 per seconde, de meeste leeg."
      }
    ]
  },
  "fan-out": {
    "title": "Fan-out bij write of bij read",
    "summary": "Bouw de feed van elke volger als een post geschreven wordt, of als de feed gelezen wordt; een gebruiker met 200 volgers en een celebrity met 30M vragen om verschillende antwoorden.",
    "nodes": {
      "mia": {
        "label": "Sara",
        "sub": "200 volgers"
      },
      "star": {
        "label": "Popster",
        "sub": "30M volgers"
      },
      "post": {
        "label": "Postservice",
        "sub": "slaat op, dan fan-out"
      },
      "feeds": {
        "label": "Feedcache",
        "sub": "één lijst per user"
      },
      "posts": {
        "label": "Tabel posts",
        "sub": "elke post, één keer"
      },
      "leo": {
        "label": "Leo",
        "sub": "volgt 300"
      }
    },
    "edges": {
      "m-p": "post",
      "p-f": "push id",
      "p-d": "opslaan",
      "f-l": "feed",
      "s-p": "post",
      "d-l": "merge bij read"
    },
    "steps": [
      {
        "title": "Een feed moet snel openen",
        "text": [
          "Leo volgt 300 accounts. Als hij de app opent, moet zijn feed in minder dan 200 ms verschijnen, nieuwste posts eerst.",
          "Sara, een van de mensen die hij volgt, plaatste net een foto. Elke post wordt één keer opgeslagen in de tabel posts."
        ],
        "metrics": [
          {
            "label": "Feeddoel",
            "value": "< 200 ms"
          },
          {
            "label": "Leo volgt",
            "value": "300"
          }
        ],
        "flows": [
          "foto",
          "foto"
        ]
      },
      {
        "title": "Fan-out on write",
        "text": [
          "Met <b>fan-out on write</b> zet de postservice de id van de nieuwe post meteen in de feedlijst van elk van Sara's 200 volgers.",
          "Het is extra werk bij het schrijven, één keer gedaan, op de achtergrond."
        ],
        "subs": {
          "feeds": "id van Sara in 200 lijsten"
        },
        "metrics": [
          {
            "label": "Writes per post",
            "value": "200"
          }
        ],
        "flows": [
          "foto",
          "id"
        ]
      },
      {
        "title": "Lezen is één lookup",
        "text": [
          "Als Leo de app opent, is zijn feed al gebouwd. De server leest één lijst uit de cache en geeft die terug.",
          "Er wordt veel vaker gelezen dan gepost, dus het werk naar schrijftijd verplaatsen loont."
        ],
        "takeaway": "Bereken vooraf wat vaak gelezen wordt.",
        "metrics": [
          {
            "label": "Feed laden",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "top 50"
        ]
      },
      {
        "title": "Dan post een celebrity",
        "text": [
          "Een popster met 30M volgers plaatst iets. Fan-out on write betekent nu 30M lijstupdates voor één post.",
          "Dat kost minuten, overspoelt de cache, en fans die haar volgen zien het laat. Dit is het <b>celebrity-probleem</b>."
        ],
        "subs": {
          "feeds": "30M lijsten bijwerken"
        },
        "metrics": [
          {
            "label": "Writes per post",
            "value": "30M"
          },
          {
            "label": "Laatste fan ziet het",
            "value": "≈ 4 min"
          }
        ],
        "flows": [
          "post",
          "id"
        ]
      },
      {
        "title": "Fan-out on read voor de enkelingen",
        "text": [
          "Voor accounts boven een drempel, zeg 100k volgers, sla je de fan-out over. De post wordt één keer opgeslagen.",
          "Als Leo zijn feed opent, haalt de server recente posts op van de paar celebrities die hij volgt en voegt ze erin. Dit is <b>fan-out on read</b>."
        ],
        "subs": {
          "feeds": "alleen gewone users"
        },
        "metrics": [
          {
            "label": "Writes per post",
            "value": "1"
          },
          {
            "label": "Extra read",
            "value": "+15 ms"
          }
        ],
        "flows": [
          "post",
          "post",
          "3 sterren"
        ]
      },
      {
        "title": "De hybride feed",
        "text": [
          "Leo's feed is nu zijn vooraf berekende lijst plus een kleine merge van celebrity-posts bij het lezen. Gewone gebruikers krijgen goedkope reads; celebrities goedkope writes.",
          "Deze <b>hybride</b> is wat grote sociale netwerken echt draaien."
        ],
        "takeaway": "Push voor de meesten, pull voor de beroemde enkelingen.",
        "metrics": [
          {
            "label": "Feed laden",
            "value": "≈ 20 ms"
          }
        ],
        "flows": [
          "lijst",
          "sterren"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een team-chatapp: elk kanaal heeft maximaal 50 leden en berichten worden vaak gelezen. Welke aanpak past?",
        "options": [
          "Fan-out on read voor elk kanaal",
          "Fan-out on write in de lijst van elk lid",
          "Hybride met een celebrity-drempel",
          "Geen feed: leden pollen de database"
        ],
        "why": "Kleine, begrensde publieken maken fan-out bij het schrijven goedkoop, en elke read wordt één lookup."
      },
      {
        "q": "Waarom gebruiken posts van celebrities fan-out on read?",
        "options": [
          "Celebrities posten vaker dan anderen",
          "Eén post zou miljoenen feed-writes veroorzaken",
          "Hun volgers zijn meestal inactief",
          "Hun posts zijn groter"
        ],
        "why": "De kosten bij het schrijven groeien met het aantal volgers. Boven een drempel is het goedkoper hun posts samen te voegen als een volger leest."
      }
    ]
  }
});
