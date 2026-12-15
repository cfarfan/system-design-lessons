// Nederlands: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "token-bucket": {
    "title": "Rate limiting met een token bucket",
    "summary": "Een emmer van 10 tokens die met 5 per seconde wordt bijgevuld laat een client even pieken, en houdt hem daarna op 5 requests per seconde.",
    "nodes": {
      "cl": {
        "label": "Client-app",
        "sub": "één API key"
      },
      "lim": {
        "label": "Rate limiter",
        "sub": "bij de gateway"
      },
      "api": {
        "label": "Orders-API",
        "sub": "het echte werk"
      },
      "refill": {
        "label": "Bijvullen",
        "sub": "+5 tokens/s"
      },
      "t0": { "label": "" },
      "t1": { "label": "" },
      "t2": { "label": "" },
      "t3": { "label": "" },
      "t4": { "label": "" },
      "t5": { "label": "" },
      "t6": { "label": "" },
      "t7": { "label": "" },
      "t8": { "label": "" },
      "t9": { "label": "" },
      "rule": {
        "label": "Piek ≤ 10 · gemiddeld ≤ 5/s",
        "sub": "emmergrootte · vulsnelheid"
      }
    },
    "edges": {
      "c-l": "request",
      "l-a": "toegestaan",
      "take": "neem 1",
      "fill": "erbij"
    },
    "groups": {
      "g-bucket": "Emmer · max 10"
    },
    "steps": [
      {
        "title": "Eén emmer per client",
        "text": [
          "Een publieke API geeft elke client een <b>token bucket</b>: maximaal 10 tokens, bijgevuld met 5 per seconde. Hij begint vol.",
          "De limiter checkt de emmer voordat een request de echte API bereikt."
        ],
        "metrics": [
          {
            "label": "Tokens",
            "value": "10 / 10"
          },
          {
            "label": "Bijvullen",
            "value": "5/s"
          }
        ]
      },
      {
        "title": "Elke request kost één token",
        "text": [
          "Er komt een request binnen. De limiter neemt één token uit de emmer en laat de request door. Er zijn er nog negen.",
          "Geen gedeelde teller per seconde, geen klokken gelijkzetten: alleen \"is er een token?\""
        ],
        "metrics": [
          {
            "label": "Tokens",
            "value": "9 / 10"
          }
        ],
        "flows": [
          "req",
          "token",
          "ok"
        ]
      },
      {
        "title": "Een piek van 20 leegt de emmer",
        "text": [
          "Nu vuurt een buggy script 20 requests op hetzelfde moment af. De eerste 10 vinden elk een token en gaan door. Dit is de <b>burst</b>-ruimte: korte pieken zijn prima."
        ],
        "metrics": [
          {
            "label": "Tokens",
            "value": "0 / 10"
          },
          {
            "label": "Door",
            "value": "10"
          }
        ],
        "flows": [
          "20 req",
          null,
          "10 ok"
        ]
      },
      {
        "title": "Lege emmer: 429",
        "text": [
          "De andere 10 requests vinden de emmer leeg. De limiter antwoordt meteen <code>429 Too Many Requests</code>, en de Orders-API ziet ze nooit. De client hoort wanneer hij het opnieuw mag proberen."
        ],
        "takeaway": "Geen token, geen request: geweigerd voordat het iets kost.",
        "metrics": [
          {
            "label": "Tokens",
            "value": "0 / 10"
          },
          {
            "label": "Geweigerd",
            "value": "10"
          }
        ],
        "flows": [
          "req",
          "429"
        ],
        "callout": "429 · Retry-After: 1"
      },
      {
        "title": "Een seconde later: 5 tokens terug",
        "text": [
          "De emmer <b>vult zich bij</b> met een vaste 5 tokens per seconde, nooit boven de 10. Na één seconde kunnen 5 retries door; na twee seconden is de emmer weer vol."
        ],
        "metrics": [
          {
            "label": "Tokens",
            "value": "5 / 10"
          },
          {
            "label": "Weer vol over",
            "value": "1 s"
          }
        ],
        "flows": [
          "+5"
        ]
      },
      {
        "title": "Twee getallen, twee beloftes",
        "text": [
          "De emmergrootte bepaalt hoe groot een piek mag zijn; de vulsnelheid bepaalt het gemiddelde op lange termijn. Een client die op 5 requests per seconde blijft, ziet nooit een 429. Een client die overspoelt krijgt er 10 door, daarna 5 per seconde."
        ],
        "takeaway": "Token bucket: capaciteit = toegestane piek, vulsnelheid = toegestaan gemiddelde.",
        "metrics": [
          {
            "label": "Piek",
            "value": "10"
          },
          {
            "label": "Duurzaam",
            "value": "5/s"
          }
        ],
        "flows": [
          "5/s",
          null,
          "+5/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een emmer houdt 100 tokens en vult 10 per seconde bij. Een client is een minuut stil geweest en stuurt dan 150 requests tegelijk. Hoeveel gaan er meteen door?",
        "options": [
          "10",
          "100",
          "150",
          "600"
        ],
        "why": "De emmer houdt nooit meer dan zijn capaciteit, hoe lang de client ook wachtte. 100 gaan door; de rest krijgt 429 tot er tokens bijkomen."
      },
      {
        "q": "Je wilt gemiddeld 1.000 requests per minuut toestaan, maar voorkomen dat een client ze alle 1.000 in de eerste seconde stuurt. Wat stel je bij?",
        "options": [
          "De vulsnelheid verhogen",
          "De emmercapaciteit verkleinen, de vulsnelheid houden",
          "De emmer weghalen en per minuut tellen",
          "Meer API servers toevoegen"
        ],
        "why": "Capaciteit begrenst de piek; vulsnelheid bepaalt het gemiddelde. Een kleinere emmer met dezelfde vulsnelheid houdt het gemiddelde en begrenst pieken."
      }
    ]
  },
  "circuit-breaker": {
    "title": "Circuit breaker",
    "summary": "Een trage betaalprovider legt elke checkout-thread vast met timeouts van 5 s, tot een breaker hem niet meer aanroept en snel faalt.",
    "nodes": {
      "ck": {
        "label": "Checkoutservice",
        "sub": "verwerkt orders"
      },
      "th": {
        "label": "Thread pool",
        "sub": "15 / 200 bezet"
      },
      "br": {
        "label": "Circuit breaker",
        "sub": "CLOSED · calls gaan door"
      },
      "pv": {
        "label": "Betaalprovider",
        "sub": "antwoordt in 300 ms"
      },
      "fb": {
        "label": "Fallback",
        "sub": "\"Betaling in behandeling, je krijgt mail\""
      }
    },
    "edges": {
      "ck-pv": "afschrijven",
      "ck-br": "afschrijven",
      "br-pv": "call"
    },
    "steps": [
      {
        "title": "Een gezonde dependency",
        "text": [
          "De checkout van een webshop roept voor elke order een externe betaalprovider aan. Op een normale dag antwoordt die in 300 ms, en zijn maar 15 van de 200 request-threads tegelijk bezet."
        ],
        "metrics": [
          {
            "label": "Provider",
            "value": "300 ms"
          },
          {
            "label": "Threads bezet",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "afschrijven",
          "ok"
        ]
      },
      {
        "title": "De provider wordt traag, en sleept jou mee",
        "text": [
          "De provider heeft een slechte dag: calls hangen nu tot je timeout van 5 s. Elke wachtende call houdt een thread vast, dus binnen seconden zitten alle 200 vast. Zelfs pagina's die niets met betalen te maken hebben laden niet meer.",
          "Eén trage dependency haalde de hele shop onderuit: een <b>cascading failure</b>."
        ],
        "subs": {
          "pv": "hangt tot timeout 5 s",
          "th": "200 / 200 bezet"
        },
        "metrics": [
          {
            "label": "Provider",
            "value": "timeout 5 s"
          },
          {
            "label": "Threads bezet",
            "value": "200 / 200"
          }
        ],
        "flows": [
          "afschrijven",
          "timeout 5 s"
        ]
      },
      {
        "title": "Zet een breaker in het pad",
        "text": [
          "Verpak de call in een <b>circuit breaker</b>. Die telt recente resultaten. Na 5 fouten op rij springt hij: de staat gaat van CLOSED naar OPEN, zoals een stop in je meterkast."
        ],
        "takeaway": "De breaker let op fouten en springt voordat de threads op zijn.",
        "subs": {
          "br": "5 fouten → OPEN"
        },
        "metrics": [
          {
            "label": "Fouten op rij",
            "value": "5 / 5"
          }
        ],
        "flows": [
          "fout"
        ]
      },
      {
        "title": "Open: faal snel, roep niet eens aan",
        "text": [
          "Zolang hij OPEN is, weigert de breaker betaalcalls in 1 ms zonder de provider te raken. Checkout toont een <b>fallback</b>: de order wordt bewaard als \"betaling in behandeling\" en later opnieuw geprobeerd. Threads zijn weer vrij, en de rest van de shop werkt."
        ],
        "subs": {
          "br": "OPEN · weigert in 1 ms",
          "th": "12 / 200 bezet"
        },
        "metrics": [
          {
            "label": "Antwoordtijd",
            "value": "1 ms"
          },
          {
            "label": "Threads bezet",
            "value": "12 / 200"
          }
        ],
        "flows": [
          "afschrijven",
          "faal snel"
        ]
      },
      {
        "title": "Half-open: stuur één testrequest",
        "text": [
          "Na 30 s gaat de breaker naar <b>HALF-OPEN</b> en laat één proefcall door. Alle anderen krijgen nog de snelle fout. Mislukt de proef, dan gaat de breaker nog 30 s open."
        ],
        "subs": {
          "br": "HALF-OPEN · 1 proef",
          "pv": "antwoordt in 300 ms"
        },
        "metrics": [
          {
            "label": "Open voor",
            "value": "30 s"
          }
        ],
        "flows": [
          "proef",
          "300 ms ok"
        ],
        "callout": "Wacht 30 s, probeer dan maar één call"
      },
      {
        "title": "Weer gezond: sluit het circuit",
        "text": [
          "De proef slaagde, dus de breaker sluit en het verkeer stroomt normaal. De shop overleefde de storing met snelle fouten in plaats van een bevroren site, en herstelde zonder dat iemand een knop omzette."
        ],
        "takeaway": "Closed → open bij fouten → half-open na een pauze → closed als een proef werkt.",
        "subs": {
          "br": "CLOSED · calls gaan door",
          "th": "15 / 200 bezet"
        },
        "metrics": [
          {
            "label": "Provider",
            "value": "300 ms"
          },
          {
            "label": "Threads bezet",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "afschrijven",
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Je aanbevelingsservice begint timeouts te geven. Productpagina's wachten erop en de hele site wordt traag. Wat doet een circuit breaker op die call?",
        "options": [
          "Maakt de aanbevelingsservice sneller",
          "Probeert elke call 3 keer opnieuw tot hij slaagt",
          "Roept hem even niet meer aan en toont pagina's zonder aanbevelingen",
          "Herstart de aanbevelingsservice"
        ],
        "why": "Een breaker kan de dependency niet repareren; hij beperkt de schade door snel te falen en je een fallback te laten tonen."
      },
      {
        "q": "Waarom laat de breaker in de half-open staat maar ÉÉN request door?",
        "options": [
          "Om herstel te testen zonder een service die misschien nog ziek is te overspoelen",
          "Omdat de provider maar één request accepteert",
          "Om geld te besparen op API-calls",
          "Omdat half-open de helft van het verkeer betekent"
        ],
        "why": "Een worstelende service kan door een volle golf verkeer opnieuw omvallen. Eén probe vertelt je of het veilig is de poorten weer te openen."
      }
    ]
  },
  "idempotency-keys": {
    "title": "Idempotency keys maken retries veilig",
    "summary": "Een betaling van $49 lukt maar het antwoord gaat verloren; de app probeert opnieuw, en een key zorgt dat de kaart één keer wordt belast.",
    "nodes": {
      "app": {
        "label": "Shopping-app",
        "sub": "in de trein"
      },
      "api": {
        "label": "Payments-API",
        "sub": "jouw server"
      },
      "card": {
        "label": "Kaartnetwerk",
        "sub": "verplaatst het geld"
      },
      "ks": {
        "label": "Key store",
        "sub": "key → bewaard resultaat"
      },
      "rule": {
        "label": "Zelfde key → zelfde antwoord",
        "sub": "keys 24 u bewaard"
      }
    },
    "edges": {
      "a-p": "betaal $49",
      "p-c": "afschrijven",
      "p-k": "key?"
    },
    "steps": [
      {
        "title": "De betaling lukt, het antwoord raakt zoek",
        "text": [
          "Je tikt \"Betaal $49\" in de trein. De server belast de kaart, maar de trein rijdt een tunnel in en het antwoord bereikt je telefoon nooit. De app ziet alleen een <b>timeout</b>.",
          "Is er betaald of niet? De app kan het niet zien."
        ],
        "metrics": [
          {
            "label": "Afgeschreven",
            "value": "$49"
          }
        ],
        "flows": [
          "$49",
          "afschrijven",
          "ok",
          "zoek"
        ],
        "callout": "Request verlopen. Opnieuw proberen?"
      },
      {
        "title": "Een blinde retry schrijft twee keer af",
        "text": [
          "De app doet het verstandige en probeert opnieuw. De server ziet wat lijkt op een gloednieuwe betaling en belast de kaart nog eens. De klant betaalt $98 voor één order en belt de klantenservice."
        ],
        "takeaway": "Netwerken falen nadat het werk gedaan is, dus retries zijn onvermijdelijk.",
        "metrics": [
          {
            "label": "Afgeschreven",
            "value": "$98"
          }
        ],
        "flows": [
          "retry $49",
          "afschrijven"
        ]
      },
      {
        "title": "Stuur een key mee met de request",
        "text": [
          "De fix: als je op Betaal tikt, maakt de app één willekeurige <b>idempotency key</b> voor deze aankoop en stuurt die mee met elke poging. De server zoekt de key eerst op. Nieuwe key: belast de kaart en bewaar het resultaat onder die key."
        ],
        "subs": {
          "ks": "7f3a → $49 afgeschreven"
        },
        "metrics": [
          {
            "label": "Afgeschreven",
            "value": "$49"
          }
        ],
        "flows": [
          "key 7f3a",
          "nieuw?",
          "afschrijven",
          "bewaar"
        ],
        "callout": "Idempotency-Key: 7f3a…"
      },
      {
        "title": "De retry vindt de key",
        "text": [
          "Het antwoord gaat weer verloren, dus de app probeert opnieuw met dezelfde key. De server vindt 7f3a in de store en geeft het bewaarde antwoord terug. Hij roept het kaartnetwerk nooit aan, dus de klant betaalt nog steeds één keer $49."
        ],
        "takeaway": "Zelfde key, zelfde resultaat: een retry wordt een onschuldige herhaling.",
        "metrics": [
          {
            "label": "Afgeschreven",
            "value": "$49"
          },
          {
            "label": "Kaartcalls",
            "value": "1"
          }
        ],
        "flows": [
          "retry 7f3a",
          "opzoeken",
          "gevonden",
          "$49 betaald"
        ]
      },
      {
        "title": "Probeer gerust opnieuw",
        "text": [
          "Nu kan de app zo vaak opnieuw proberen als hij wil. Keys leven 24 uur, lang genoeg voor elke retry. Een operatie die hetzelfde resultaat geeft hoe vaak je haar ook uitvoert, is <b>idempotent</b>."
        ],
        "metrics": [
          {
            "label": "Retries",
            "value": "3"
          },
          {
            "label": "Afgeschreven",
            "value": "$49"
          }
        ],
        "flows": [
          "retry",
          "$49 betaald"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Waar moet de idempotency key worden gemaakt?",
        "options": [
          "Op de server, voor elke request die binnenkomt",
          "Op de client, één keer per gebruikersactie, hergebruikt bij elke retry",
          "Op de client, nieuw voor elke retry",
          "Door het kaartnetwerk"
        ],
        "why": "De key moet de intentie identificeren (\"deze aankoop\"), dus de client maakt hem één keer en stuurt dezelfde bij elke retry."
      },
      {
        "q": "Welke request is al idempotent zonder key?",
        "options": [
          "POST /charge amount=49",
          "PUT /users/42/email = \"a@b.com\"",
          "POST /orders",
          "POST /counter/increment"
        ],
        "why": "Een waarde twee keer op hetzelfde zetten laat dezelfde staat achter. Aanmaken, afschrijven of ophogen verandert de staat bij elke call."
      }
    ]
  }
});
