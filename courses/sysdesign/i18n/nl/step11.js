// Nederlands: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-tinyurl": {
    "title": "Ontwerp TinyURL",
    "summary": "Bouw een linkverkorter voor 100M nieuwe links per maand: base62-ID's, een key-value store, een cache en de juiste redirect.",
    "nodes": {
      "user": {
        "label": "Browser",
        "sub": "plakt een lange URL"
      },
      "api": {
        "label": "URL-service",
        "sub": "stateless, 6 machines"
      },
      "est": {
        "label": "Bierviltjesrekening",
        "sub": "≈ 40 writes/s · ≈ 4.000 reads/s"
      },
      "ids": {
        "label": "ID-service",
        "sub": "blokken van 1.000 ID's"
      },
      "kv": {
        "label": "Key-value store",
        "sub": "code → lange URL"
      },
      "cache": {
        "label": "Cache",
        "sub": "hete codes"
      }
    },
    "edges": {
      "u-a": "lange URL",
      "a-u": "korte URL",
      "i-a": "ID-bereik",
      "a-k": "put",
      "a-c": "get"
    },
    "steps": [
      {
        "title": "Eerst requirements en getallen",
        "text": [
          "Gebruikers plakken een lange URL en krijgen een korte; wie erop klikt wordt doorgestuurd. Reken op 100M nieuwe links per maand en 100 klikken per aangemaakte link.",
          "Dat is zo'n 40 writes en 4.000 reads per seconde. Een <b>read-heavy</b> systeem: optimaliseer de redirect."
        ],
        "metrics": [
          {
            "label": "Nieuwe links",
            "value": "100M / maand"
          },
          {
            "label": "Read : write",
            "value": "100 : 1"
          }
        ],
        "flows": [
          "lange URL"
        ]
      },
      {
        "title": "Een korte code uit een teller",
        "text": [
          "Neem een uniek getal en schrijf het in <b>base62</b> (0–9, a–z, A–Z). Zeven tekens geven 62⁷ ≈ 3,5 biljoen codes, genoeg voor 2.900 jaar in dit tempo.",
          "Een ID-service geeft elke server een blok van 1.000 getallen, zodat servers nooit botsen en zelden hoeven te vragen."
        ],
        "takeaway": "Teller + base62: kort, uniek, geen botsingschecks.",
        "subs": {
          "ids": "volgende: 125.000.002.000"
        },
        "metrics": [
          {
            "label": "Coderuimte",
            "value": "3,5 biljoen"
          }
        ],
        "flows": [
          "1.000 ID's"
        ],
        "callout": "125.000.001.234 → \"2crtgwa\""
      },
      {
        "title": "Bewaar code → URL in een key-value store",
        "text": [
          "Elke link is één lookup op key, zonder joins. Een <b>key-value store</b> zoals DynamoDB of Cassandra past en shardt makkelijk op code.",
          "Met ~500 bytes per rij is een jaar aan links zo'n 600 GB."
        ],
        "metrics": [
          {
            "label": "Opslag / jaar",
            "value": "≈ 600 GB"
          }
        ],
        "flows": [
          "2crtgwa",
          "tiny.ly/2crtgwa"
        ]
      },
      {
        "title": "De redirect: 301 of 302",
        "text": [
          "Een klik stuurt <code>GET /2crtgwa</code>. De service zoekt de URL op en antwoordt met een redirect.",
          "Een <b>301</b> (permanent) wordt door browsers gecachet, wat load bespaart maar herhaalde klikken verbergt. Een <b>302</b> (tijdelijk) brengt elke klik terug, en dat wil je voor klikstatistieken."
        ],
        "subs": {
          "user": "klikt op de link"
        },
        "labels": {
          "u-a": "klik",
          "a-u": "redirect",
          "a-k": "get"
        },
        "metrics": [
          {
            "label": "Reads",
            "value": "4.000 / s"
          }
        ],
        "flows": [
          "GET /2crtgwa",
          "get",
          "302"
        ]
      },
      {
        "title": "Cache de hete links",
        "text": [
          "Een paar links krijgen de meeste klikken: een virale post kan er miljoenen per uur krijgen. Een <b>cache</b> zoals Redis vóór de store beantwoordt ze uit het geheugen.",
          "Kijk eerst in de cache; bij een miss lees je de store en vul je de cache."
        ],
        "subs": {
          "cache": "20% codes, 90% hits"
        },
        "metrics": [
          {
            "label": "Cache hit rate",
            "value": "90%"
          },
          {
            "label": "Redirect",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "hit",
          "miss"
        ]
      },
      {
        "title": "Het hele ontwerp",
        "text": [
          "Teller-ID's in base62, een key-value store, een cache voor hete codes, en een 302 voor statistieken. Elk onderdeel schaalt zelfstandig uit.",
          "Zeg in het interview de getallen hardop: ze onderbouwen elke keuze."
        ],
        "takeaway": "Schat eerst; een read-heavy systeem staat of valt met zijn cache.",
        "flows": [
          "klik",
          "hit",
          "302"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Marketing wil elke klik op elke korte link tellen. Welke redirectstatus moet de service teruggeven?",
        "options": [
          "301, zodat browsers hem cachen",
          "302, zodat elke klik de service bereikt",
          "200 met de inhoud van de pagina",
          "404 tot de link geverifieerd is"
        ],
        "why": "Een 301 wordt door de browser onthouden, dus herhaalde klikken bereiken je nooit. Een 302 wordt niet zo gecachet, dus je ziet elke klik."
      },
      {
        "q": "Waarom elke URL-server een blok ID's geven in plaats van voor elke nieuwe link de ID-service te vragen?",
        "options": [
          "Blokken maken codes korter",
          "Het scheelt een netwerkcall per link en houdt ID's uniek",
          "Zo kunnen twee servers veilig dezelfde ID hergebruiken",
          "Blokken zijn verplicht voor base62"
        ],
        "why": "Eén request levert 1.000 unieke getallen op. Servers werken lokaal en botsen nooit, ook als er bij een crash een paar getallen verloren gaan."
      }
    ]
  },
  "design-chat": {
    "title": "Ontwerp een chat-app",
    "summary": "Ana stuurt Ben een bericht terwijl Ben offline is: gateways, een message store, presence, pushnotificaties en leesbevestigingen.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "telefoon, online"
      },
      "gwa": {
        "label": "Gateway A",
        "sub": "socket van Ana"
      },
      "chat": {
        "label": "Chatservice",
        "sub": "ordent en bewaart"
      },
      "store": {
        "label": "Message store",
        "sub": "per gesprek"
      },
      "pres": {
        "label": "Presence",
        "sub": "user → gateway"
      },
      "ben": {
        "label": "Ben",
        "sub": "telefoon, offline"
      },
      "push": {
        "label": "Pushservice",
        "sub": "APNs / FCM"
      },
      "gwb": {
        "label": "Gateway B",
        "sub": "socket van Ben"
      }
    },
    "edges": {
      "a-g": "WebSocket",
      "g-c": "stuur",
      "c-s": "append",
      "c-p": "waar is Ben?",
      "c-n": "notificeer",
      "n-b": "banner",
      "c-g": "aflever",
      "g-b": "WebSocket"
    },
    "steps": [
      {
        "title": "Elke telefoon houdt een socket open",
        "text": [
          "Ana's app opent een WebSocket naar een <b>gateway</b>, een server die alleen verbindingen vasthoudt. Met 50M gebruikers online en ~50k sockets per machine zijn dat zo'n 1.000 gateways.",
          "Ana typt \"Eten om 8?\" en drukt op verzenden."
        ],
        "metrics": [
          {
            "label": "Online",
            "value": "50M"
          },
          {
            "label": "Gateways",
            "value": "≈ 1.000"
          }
        ],
        "flows": [
          "Eten om 8?",
          "bericht"
        ]
      },
      {
        "title": "Sla het op vóór al het andere",
        "text": [
          "De chatservice geeft het bericht een <b>volgnummer</b> binnen het gesprek en voegt het toe aan de message store, gepartitioneerd op gesprek-id.",
          "Pas dan ziet Ana één vinkje: verzonden. Het bericht kan niet meer verloren gaan."
        ],
        "subs": {
          "store": "Ana–Ben: seq 812"
        },
        "metrics": [
          {
            "label": "Berichten / dag",
            "value": "20 mld"
          }
        ],
        "flows": [
          "seq 812",
          "✓ verzonden",
          "✓"
        ]
      },
      {
        "title": "Waar is Ben nu?",
        "text": [
          "De <b>presence</b>-service houdt per gebruiker bij welke gateway zijn socket heeft, ververst door heartbeats elke 30 s.",
          "Voor Ben zegt hij: geen socket, laatst gezien 9:41."
        ],
        "subs": {
          "pres": "Ben: weg sinds 9:41"
        },
        "flows": [
          "Ben?",
          "offline"
        ]
      },
      {
        "title": "Offline: notificeer, gooi niet weg",
        "text": [
          "Het bericht wacht in de store als niet afgeleverd. De chatservice vraagt de <b>pushservice</b> van Apple of Google om een banner op Bens telefoon te tonen.",
          "De push is alleen een duwtje; de store is de source of truth."
        ],
        "takeaway": "Eerst opslaan, dan pushen.",
        "flows": [
          "notificeer",
          "Ana: Eten…"
        ]
      },
      {
        "title": "Ben komt online en synchroniseert",
        "text": [
          "Ben opent de app. Zijn telefoon verbindt met gateway B en meldt het laatste volgnummer dat hij heeft: 811.",
          "De chatservice stuurt alles na 811 uit de store, en Ana krijgt een tweede vinkje: <b>afgeleverd</b>."
        ],
        "subs": {
          "ben": "telefoon, online",
          "pres": "Ben: gateway B"
        },
        "flows": [
          "sinds 811",
          "seq 812",
          "seq 812",
          "✓✓"
        ]
      },
      {
        "title": "Leesbevestigingen stromen terug",
        "text": [
          "Als Ben het gesprek opent, stuurt zijn app een <b>leesbevestiging</b>: \"gelezen tot 812\". Die reist hetzelfde pad terug en Ana's vinkjes worden blauw.",
          "Bevestigingen zijn ook kleine berichten, op dezelfde manier opgeslagen en afgeleverd."
        ],
        "subs": {
          "ana": "ziet ✓✓ gelezen"
        },
        "flows": [
          "gelezen 812",
          "gelezen",
          "gelezen",
          "gelezen"
        ]
      },
      {
        "title": "Het hele ontwerp",
        "text": [
          "Gateways houden sockets vast, de chatservice ordent en bewaart, presence weet wie waar is, push wekt offline telefoons, en volgnummers laten elk apparaat bijlopen.",
          "Elk deel schaalt zelfstandig: gateways op verbindingen, de store op gesprekken."
        ],
        "takeaway": "Duurzame store + volgnummers = niets kwijt, niets in de verkeerde volgorde.",
        "flows": [
          "bericht",
          "bericht",
          "bericht",
          "bericht"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bens telefoon was een dag offline. Hoe krijgt hij elk gemist bericht in de juiste volgorde?",
        "options": [
          "De pushservice speelt alle notificaties opnieuw af",
          "Hij stuurt zijn laatste volgnummer en haalt alles daarna uit de store",
          "Gateway B bufferde de berichten in het geheugen",
          "Ana's telefoon stuurt ze opnieuw als Ben online komt"
        ],
        "why": "Volgnummers per gesprek maken van bijlopen \"geef me alles na N\" uit de duurzame store."
      },
      {
        "q": "Wanneer moet Ana het enkele vinkje \"verzonden\" zien?",
        "options": [
          "Als haar telefoon het bericht aan de gateway geeft",
          "Nadat het bericht in de message store is geschreven",
          "Als Bens telefoon het ontvangt",
          "Als de pushnotificatie getoond wordt"
        ],
        "why": "Verzonden betekent duurzaam: zodra het in de store staat, overleeft het crashes en wordt het afgeleverd. Afgeleverd en gelezen komen later."
      }
    ]
  },
  "design-news-feed": {
    "title": "Ontwerp een nieuwsfeed",
    "summary": "Sara plaatst een foto en haar 300 volgers zien hem binnen seconden: postservice, queue, fan-out-workers, feedcache en ranking.",
    "nodes": {
      "sara": {
        "label": "Sara",
        "sub": "300 volgers"
      },
      "post": {
        "label": "Postservice",
        "sub": "slaat de postrij op"
      },
      "blob": {
        "label": "Object storage",
        "sub": "foto + CDN"
      },
      "queue": {
        "label": "Queue",
        "sub": "nieuwe-post-events"
      },
      "work": {
        "label": "Fan-out-workers",
        "sub": "zoeken volgers op"
      },
      "cache": {
        "label": "Feedcache",
        "sub": "post-ids per user"
      },
      "feed": {
        "label": "Feedservice",
        "sub": "leest, rankt"
      },
      "leo": {
        "label": "Leo",
        "sub": "een volger"
      }
    },
    "edges": {
      "s-p": "foto",
      "p-b": "upload",
      "p-q": "nieuwe post",
      "q-w": "event",
      "w-c": "push id",
      "c-f": "ids",
      "f-l": "feed"
    },
    "steps": [
      {
        "title": "Sara plaatst een foto",
        "text": [
          "Sara deelt een foto van 3 MB met een bijschrift. Haar 300 volgers, onder wie Leo, moeten hem binnen een paar seconden in hun feed zien.",
          "De <b>postservice</b> slaat de post op: auteur, bijschrift, tijd. Begin daar en laat het ontwerp stukje voor stukje groeien."
        ],
        "metrics": [
          {
            "label": "Volgers",
            "value": "300"
          },
          {
            "label": "Doel",
            "value": "< 5 s"
          }
        ],
        "flows": [
          "post"
        ]
      },
      {
        "title": "Foto's gaan naar object storage",
        "text": [
          "De afbeelding van 3 MB hoort niet in de database. Ze gaat naar <b>object storage</b> zoals S3, geserveerd via een CDN; de postrij houdt alleen haar URL.",
          "De database blijft klein en snel, en de afbeelding laadt van een server dicht bij elke lezer."
        ],
        "subs": {
          "post": "bijschrift + foto-URL"
        },
        "metrics": [
          {
            "label": "Postrij",
            "value": "≈ 1 KB"
          }
        ],
        "flows": [
          "3 MB"
        ]
      },
      {
        "title": "Antwoord Sara nu, fan-out later",
        "text": [
          "300 feeds bijwerken vóór het antwoord zou Sara laten wachten. In plaats daarvan zet de postservice een event \"nieuwe post\" op een <b>queue</b> en is meteen klaar.",
          "Sara ziet \"Geplaatst\" in 80 ms; het trage deel gebeurt op de achtergrond."
        ],
        "takeaway": "Doe het minimum in de request; zet de rest in een queue.",
        "metrics": [
          {
            "label": "Sara wacht",
            "value": "80 ms"
          }
        ],
        "flows": [
          "post 9001",
          "Geplaatst"
        ]
      },
      {
        "title": "Workers vinden de volgers",
        "text": [
          "<b>Fan-out-workers</b> halen events van de queue. Voor post 9001 laden ze Sara's volgerslijst uit de social graph: 300 user-ids.",
          "Voeg meer workers toe als de queue groeit; elk event staat op zichzelf."
        ],
        "subs": {
          "work": "300 volger-ids"
        },
        "flows": [
          "post 9001"
        ]
      },
      {
        "title": "Push in elke feed",
        "text": [
          "De workers zetten post-id 9001 vooraan in de lijst van elke volger in de <b>feedcache</b>, een Redis-lijst per gebruiker, begrensd op de nieuwste 800 ids.",
          "Driehonderd kleine writes kosten samen zo'n 2 seconden."
        ],
        "subs": {
          "cache": "Leo: [9001, 8996, …]"
        },
        "metrics": [
          {
            "label": "Writes",
            "value": "300"
          },
          {
            "label": "In alle feeds",
            "value": "≈ 2 s"
          }
        ],
        "flows": [
          "9001"
        ]
      },
      {
        "title": "Leo opent de app: lezen en ranken",
        "text": [
          "De <b>feedservice</b> leest Leo's id-lijst, laadt die posts en foto-URL's, en rankt ze: recent, goede vrienden, kans op interactie.",
          "Sara's foto landt bovenaan in Leo's feed."
        ],
        "subs": {
          "leo": "ziet de foto"
        },
        "metrics": [
          {
            "label": "Feed laden",
            "value": "≈ 60 ms"
          }
        ],
        "flows": [
          "GET /feed",
          "50 ids",
          "gerankt"
        ]
      },
      {
        "title": "Het hele ontwerp",
        "text": [
          "Write-pad: postservice, object storage, queue, fan-out-workers, feedcache. Read-pad: feedcache, feedservice, ranking.",
          "Elk pad schaalt zelfstandig, en celebrities schakelen over op merge bij het lezen, zoals in de fan-out-les."
        ],
        "takeaway": "Splits de feed in een write-pad en een read-pad; een queue verbindt ze.",
        "flows": [
          "event",
          "event",
          "id",
          "ids",
          "feed"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Fan-out-workers lopen tijdens een groot event 10 minuten achter. Wat doe je eerst?",
        "options": [
          "De postservice zelf feeds laten bijwerken",
          "Meer fan-out-workers toevoegen die de queue lezen",
          "De feedcache weghalen en bij het lezen de database bevragen",
          "Gebruikers verbieden foto's te plaatsen"
        ],
        "why": "De queue vangt pieken op en events staan op zichzelf, dus meer consumers legen hem sneller zonder het post-pad aan te raken."
      },
      {
        "q": "Waarom bewaart de postrij een foto-URL in plaats van de afbeelding?",
        "options": [
          "Databases kunnen geen binaire data opslaan",
          "Grote blobs laten de database opzwellen; object storage plus een CDN serveert ze goedkoper en dichterbij",
          "URL's zijn versleuteld",
          "Afbeeldingen zouden de ranking breken"
        ],
        "why": "Houd de database klein en heet. Grote hoeveelheden bytes horen in object storage, aan de rand gecachet door een CDN."
      }
    ]
  },
  "design-typeahead": {
    "title": "Ontwerp typeahead",
    "summary": "\"sys\" typen moet in minder dan 50 ms 5 suggesties geven: een trie met vooraf berekende top-5-lijsten, een cache, en elk uur een rebuild uit de zoeklogs.",
    "nodes": {
      "user": {
        "label": "Zoekvak",
        "sub": "typte \"sys\""
      },
      "api": {
        "label": "Suggestieservice",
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
        "sub": "hete prefixen"
      },
      "logs": {
        "label": "Zoeklogs",
        "sub": "elke zoekopdracht"
      },
      "build": {
        "label": "Trie-bouwer",
        "sub": "batch, elk uur"
      }
    },
    "edges": {
      "u-a": "toetsaanslag",
      "1-2": "y",
      "2-3": "s",
      "a-c": "get \"sys\"",
      "a-l": "gezocht",
      "l-b": "tellingen",
      "b-t": "nieuwe trie"
    },
    "groups": {
      "trie": "trie in geheugen"
    },
    "steps": [
      {
        "title": "Vijf suggesties per toetsaanslag",
        "text": [
          "Elke toetsaanslag stuurt de huidige prefix. \"sys\" typen moet binnen 50 ms 5 suggesties tonen, anders voelt het traag.",
          "Op de piek zijn dat zo'n <b>100k requests per seconde</b>, bijna allemaal reads. Writes (nieuwe populaire zoekopdrachten) mogen een uur achterlopen."
        ],
        "metrics": [
          {
            "label": "Budget",
            "value": "< 50 ms"
          },
          {
            "label": "Piek",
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
        "title": "Een trie: één node per prefix",
        "text": [
          "Een <b>trie</b> bewaart strings per teken: volg vanaf de root \"s\", dan \"y\", dan \"s\". Elke node staat voor één prefix.",
          "Drie tekens aflopen kost drie stappen, hoeveel miljoenen zoekopdrachten er ook zijn opgeslagen."
        ],
        "flows": [
          "s",
          "y",
          "s"
        ]
      },
      {
        "title": "Bewaar het antwoord in de node",
        "text": [
          "De hele subboom onder \"sys\" doorzoeken zou traag zijn. In plaats daarvan houdt elke node zijn <b>top 5</b> populairste aanvullingen bij, vooraf berekend.",
          "Antwoorden is nu: loop naar de node, geef zijn lijst terug."
        ],
        "takeaway": "Bereken het antwoord vooraf; zoek niet tijdens de request.",
        "metrics": [
          {
            "label": "Lookup",
            "value": "≈ 1 ms"
          }
        ],
        "flows": [
          "top 5"
        ],
        "callout": "system design · sysadmin · system of a down · sys32 · systemctl"
      },
      {
        "title": "Cache de hete prefixen",
        "text": [
          "Korte prefixen zoals \"s\" of \"sys\" worden door miljoenen mensen getypt. Een <b>cache</b> ervoor beantwoordt ze zonder de trie te raken, en browsers kunnen een resultaat een uur bewaren.",
          "De trie zelf is op veel servers gerepliceerd."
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
        "title": "Log wat mensen zoeken",
        "text": [
          "Elke afgeronde zoekopdracht wordt aan de <b>zoeklogs</b> toegevoegd. Populariteit komt uit deze tellingen, niet uit de toetsaanslagen.",
          "Loggen is fire-and-forget, zodat het het antwoord nooit vertraagt."
        ],
        "subs": {
          "logs": "2 mld zoekopdrachten / dag"
        },
        "flows": [
          "system design"
        ]
      },
      {
        "title": "Herbouw in batches, wissel atomair",
        "text": [
          "Elk uur aggregeert een <b>batchjob</b> de logs en bouwt de trie opnieuw met verse top-5-lijsten, en de servers wisselen in één stap naar de nieuwe kopie.",
          "Tellingen live bijwerken bij elke zoekopdracht zou van een read-only structuur een write-hotspot maken."
        ],
        "metrics": [
          {
            "label": "Versheid",
            "value": "≤ 1 u"
          }
        ],
        "flows": [
          "tellingen",
          "trie v2"
        ]
      },
      {
        "title": "Het hele ontwerp",
        "text": [
          "Read-pad: cache, dan een in-memory trie waarvan de nodes vooraf berekende top-5-lijsten bevatten. Write-pad: logs, aggregatie per uur, rebuild en wissel.",
          "Snelle reads worden gekocht met iets verouderde suggesties, hier een goede ruil."
        ],
        "takeaway": "Typeahead = vooraf berekende antwoorden, uit het geheugen geserveerd, in batches ververst.",
        "flows": [
          "sys",
          "hit",
          "top 5"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een term uit het breaking news begint te trenden. Wanneer verschijnt hij met rebuilds per uur in de suggesties?",
        "options": [
          "Bij de volgende toetsaanslag",
          "Na de volgende rebuild, tot een uur later",
          "Nooit, tries kunnen niet veranderen",
          "Pas als de cache met de hand geleegd wordt"
        ],
        "why": "Batch-updates ruilen versheid in voor snelle, simpele reads. Teams die minuten nodig hebben voegen een kleine realtime-laag toe voor trending termen."
      },
      {
        "q": "Waarom de top 5 aanvullingen in elke trie-node bewaren?",
        "options": [
          "Om geheugen te besparen",
          "Zodat een request nooit de subboom onder de prefix hoeft te scannen",
          "Omdat tries maar 5 kinderen kunnen hebben",
          "Om rebuilds sneller te maken"
        ],
        "why": "Alle aanvullingen van een korte prefix scannen kan miljoenen nodes raken. Een vooraf berekende lijst maakt van elke request een korte wandeling plus een read."
      }
    ]
  }
});
