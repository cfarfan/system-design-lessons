// Nederlands: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-ride-matching": {
    "title": "Ontwerp ritmatching",
    "summary": "Chauffeurs melden hun locatie elke 4 s in een geohash-index; een reiziger in het centrum wordt gematcht met een van 3 chauffeurs binnen 1 km.",
    "nodes": {
      "drv": {
        "label": "Chauffeurs",
        "sub": "gps elke 4 s"
      },
      "loc": {
        "label": "Locatieservice",
        "sub": "lat/long → cel"
      },
      "cw": {
        "label": "9q8yv",
        "sub": "0 chauffeurs"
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
        "label": "Reiziger",
        "sub": "centrum, 18:05"
      },
      "match": {
        "label": "Matchingservice",
        "sub": "zoekt, rankt, biedt aan"
      }
    },
    "edges": {
      "d-l": "locatie",
      "l-c": "update",
      "l-e": "verplaatst",
      "r-m": "aanvraag",
      "m-c": "dichtbij?",
      "m-e": "buren",
      "m-d": "aanbod"
    },
    "groups": {
      "geo": "geo-index"
    },
    "steps": [
      {
        "title": "Een vloed aan kleine updates",
        "text": [
          "Een ritten-app op stadsschaal heeft 1M actieve chauffeurs. Elke telefoon stuurt elke 4 seconden zijn positie.",
          "Dat zijn <b>250k locatie-writes per seconde</b>, en elke write doet er maar een paar seconden toe. Een gewone databasetabel met een index op lat/long zou smelten."
        ],
        "metrics": [
          {
            "label": "Chauffeurs",
            "value": "1M"
          },
          {
            "label": "Updates",
            "value": "250k / s"
          }
        ],
        "flows": [
          "lat, long"
        ]
      },
      {
        "title": "Snijd de kaart in cellen",
        "text": [
          "Een <b>geohash</b> maakt van lat/long een korte string; punten dicht bij elkaar delen een prefix. Zes tekens benoemen een cel van zo'n 1,2 km × 0,6 km.",
          "De locatieservice zet elke chauffeur in de set van zijn cel, in het geheugen (bijvoorbeeld Redis)."
        ],
        "takeaway": "Dichtbij zoeken wordt \"kijk in deze paar cellen\".",
        "subs": {
          "cc": "3 chauffeurs"
        },
        "flows": [
          "chauffeur 42"
        ],
        "callout": "37,7793, −122,4193 → 9q8yy"
      },
      {
        "title": "Cellen veranderen voortdurend",
        "text": [
          "Chauffeur 42 steekt een straat over naar de volgende cel: weg uit 9q8yy, erbij in 9q8yz. Elk item heeft ook een <b>time to live</b> van 10 s, zodat een telefoon die stil valt vanzelf verdwijnt.",
          "Hier wordt geen geschiedenis bewaard; ritten worden elders gelogd."
        ],
        "subs": {
          "cc": "2 chauffeurs",
          "ce": "1 chauffeur"
        },
        "metrics": [
          {
            "label": "TTL per item",
            "value": "10 s"
          }
        ],
        "flows": [
          "chauffeur 42"
        ]
      },
      {
        "title": "Een reiziger vraagt een auto",
        "text": [
          "Een reiziger in het centrum tikt op \"Aanvragen\". De <b>matchingservice</b> krijgt haar positie en berekent haar cel: 9q8yy, een van de drukste van de stad om 18:00."
        ],
        "metrics": [
          {
            "label": "Aanvragen",
            "value": "≈ 2k / s"
          }
        ],
        "flows": [
          "9q8yy"
        ]
      },
      {
        "title": "Zoek in de cel en zijn buren",
        "text": [
          "De reiziger staat misschien vlak bij een celgrens, dus de service leest haar cel en de 8 <b>buurcellen</b> eromheen.",
          "Dat levert 3 chauffeurs binnen 1 km op. Hij rankt ze op echte rijtijd, niet op afstand in rechte lijn."
        ],
        "metrics": [
          {
            "label": "Kandidaten",
            "value": "3 binnen 1 km"
          },
          {
            "label": "Beste ETA",
            "value": "3 min"
          }
        ],
        "flows": [
          "read",
          "read",
          "2",
          "1"
        ]
      },
      {
        "title": "Bied aan één chauffeur tegelijk aan",
        "text": [
          "De beste chauffeur krijgt een <b>aanbod</b> met 15 seconden om te accepteren, en wordt gelockt zodat geen andere reiziger dezelfde auto aangeboden krijgt. Bij weigeren of timeout gaat het naar de volgende.",
          "Chauffeur 42 accepteert; de reiziger ziet de auto op de kaart."
        ],
        "metrics": [
          {
            "label": "Accepteertijd",
            "value": "15 s"
          },
          {
            "label": "Matchtijd",
            "value": "≈ 4 s"
          }
        ],
        "flows": [
          "aanbod",
          "accepteer",
          "auto over 3 min"
        ]
      },
      {
        "title": "Het hele ontwerp",
        "text": [
          "Write-pad: chauffeurs streamen locaties naar een geohash-index in het geheugen, met korte TTL's. Read-pad: cel van de reiziger plus buren, ranken op ETA, aanbieden met een lock.",
          "Shard de index per stad of regio; een druk centrum kan in kleinere cellen worden gesplitst."
        ],
        "takeaway": "Maak van \"wie is er bij mij in de buurt?\" een lookup van een paar bekende cellen.",
        "flows": [
          "gps",
          "update",
          "aanvraag",
          "read"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Waarom leest de matchingservice ook de 8 buurcellen, naast de eigen cel van de reiziger?",
        "options": [
          "Om de load over servers te verdelen",
          "Een chauffeur op 50 m kan in de volgende cel zitten als de reiziger bij een rand staat",
          "Buurcellen bevatten de geschiedenis van chauffeurs",
          "Geohash vereist het lezen van 9 cellen"
        ],
        "why": "Celgrenzen zijn willekeurig. De ring eromheen checken vangt nabije chauffeurs aan de andere kant van een grens."
      },
      {
        "q": "Een cel in het centrum bevat in de spits 400 chauffeurs en zoekopdrachten worden traag. Wat is een verstandige fix?",
        "options": [
          "Langere geohashes (kleinere cellen) gebruiken in drukke gebieden",
          "Chauffeurs vragen elke 60 s te updaten",
          "De index naar een relationele database verhuizen",
          "De eerste gevonden chauffeur teruggeven"
        ],
        "why": "De celgrootte moet de dichtheid volgen. Kleinere cellen in het centrum houden elke lookup klein; rustige buitenwijken kunnen grotere cellen gebruiken."
      }
    ]
  },
  "design-flash-sale": {
    "title": "Ontwerp een flash sale voor tickets",
    "summary": "1M fans willen om 10:00 50k stoelen: een wachtkamer, een atomaire voorraadteller en reserveringen van 10 minuten houden de verkoop eerlijk en nooit oververkocht.",
    "nodes": {
      "fans": {
        "label": "Fans",
        "sub": "1M om 10:00"
      },
      "room": {
        "label": "Wachtkamer",
        "sub": "laat 2.000/s binnen"
      },
      "api": {
        "label": "Boekingsservice",
        "sub": "verkoopt stoelen"
      },
      "stock": {
        "label": "Stoelenteller",
        "sub": "nog 50.000"
      },
      "holds": {
        "label": "Holds",
        "sub": "verlopen na 10 min"
      },
      "pay": {
        "label": "Betaling",
        "sub": "$90 per stoel"
      }
    },
    "edges": {
      "f-a": "Kopen!",
      "f-r": "aansluiten",
      "r-a": "jouw beurt",
      "a-s": "DECR",
      "a-h": "houd stoel",
      "h-p": "betaal"
    },
    "steps": [
      {
        "title": "1M mensen, één knop, 50k stoelen",
        "text": [
          "Een stadiontour gaat om 10:00 in de verkoop. Een miljoen fans drukken binnen dezelfde twee seconden op \"Kopen\" voor 50.000 stoelen.",
          "Rechtstreeks naar de boekingsservice is dat een <b>thundering herd</b>: 500k requests per seconde, timeouts, en boze fans die het opnieuw proberen."
        ],
        "metrics": [
          {
            "label": "Fans",
            "value": "1M"
          },
          {
            "label": "Stoelen",
            "value": "50.000"
          },
          {
            "label": "Piek",
            "value": "500k req/s"
          }
        ],
        "flows": [
          "koop"
        ]
      },
      {
        "title": "Een virtuele wachtkamer",
        "text": [
          "Zet er een <b>wachtkamer</b> voor. Elke fan krijgt een plek in de rij en een pagina die zijn positie toont; de wachtkamer laat 2.000 mensen per seconde binnen.",
          "De boekingsservice ziet alleen load die hij aankan, en de rij is eerlijk: wie het eerst komt, het eerst maalt."
        ],
        "takeaway": "Maak van een piek een gestage rij.",
        "metrics": [
          {
            "label": "Boekingsload",
            "value": "2.000 / s"
          }
        ],
        "flows": [
          "aansluiten",
          "volgende"
        ],
        "callout": "Je bent #412.881. Ongeveer 3 min."
      },
      {
        "title": "Nooit oververkopen: één atomaire teller",
        "text": [
          "De voorraad staat in één teller, bijvoorbeeld in Redis. Elke koper doet een <b>atomaire decrement</b>: is het resultaat ≥ 0, dan heb je een stoel; onder 0 is het uitverkocht.",
          "Twee kopers kunnen nooit dezelfde laatste stoel krijgen, en er wordt geen lock vastgehouden."
        ],
        "subs": {
          "stock": "nog 49.999"
        },
        "metrics": [
          {
            "label": "Oververkocht",
            "value": "0"
          }
        ],
        "flows": [
          "DECR",
          "49.999"
        ]
      },
      {
        "title": "Houd de stoel vast, start een timer",
        "text": [
          "De koper heeft nu een <b>hold</b>: een gereserveerde stoel die over 10 minuten verloopt. Niemand anders kan hem nemen zolang die loopt.",
          "De fan ziet een aftelklok en gaat naar de checkout."
        ],
        "flows": [
          "hold A17"
        ],
        "callout": "Stoel A17 · verloopt 10:14"
      },
      {
        "title": "Betaal voordat de timer afloopt",
        "text": [
          "De checkout schrijft $90 af. Als de betaling lukt, wordt de hold voorgoed een ticket.",
          "Betalen kan een minuut duren en kan mislukken; de hold maakt dat veilig, want de stoel wordt niet twee keer verkocht en raakt ook niet kwijt."
        ],
        "subs": {
          "holds": "A17 → ticket"
        },
        "flows": [
          "$90",
          "betaald"
        ]
      },
      {
        "title": "Verlopen holds gaan terug in de verkoop",
        "text": [
          "Zo'n 1 op de 5 fans betaalt nooit. Als een hold verloopt, hoogt de service de teller weer op en gaat de stoel terug naar de mensen die nog in de rij staan.",
          "Daarom moeten holds <b>kort</b> zijn: lange holds houden stoelen weg van echte kopers."
        ],
        "subs": {
          "stock": "+1 terug in verkoop",
          "holds": "10.000 verlopen"
        },
        "labels": {
          "a-s": "INCR"
        },
        "metrics": [
          {
            "label": "Afgehaakt",
            "value": "≈ 20%"
          },
          {
            "label": "Opnieuw verkocht",
            "value": "10.000"
          }
        ],
        "flows": [
          "verlopen",
          "INCR"
        ]
      },
      {
        "title": "Het hele ontwerp",
        "text": [
          "Een wachtkamer om de piek vorm te geven, een atomaire teller voor correctheid, korte holds met een vervaltijd zodat voorraad nooit vastzit, en betalen als laatste.",
          "Uitverkocht in 25 minuten; nul stoelen dubbel verkocht."
        ],
        "takeaway": "Zet de menigte in een rij, verlaag atomair, houd kort vast.",
        "subs": {
          "stock": "nog 0",
          "holds": "50.000 tickets"
        },
        "labels": {
          "a-s": "DECR"
        },
        "metrics": [
          {
            "label": "Uitverkocht",
            "value": "25 min"
          },
          {
            "label": "Oververkocht",
            "value": "0"
          }
        ],
        "flows": [
          "aansluiten",
          "volgende",
          "DECR",
          "hold",
          "betaal"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Twee kopers lezen op hetzelfde moment \"nog 1 stoel\" uit de database en schrijven allebei \"nog 0\". Wat ging er mis?",
        "options": [
          "De wachtkamer liet te veel mensen binnen",
          "Lezen-dan-schrijven is niet atomair; één atomaire decrement zou de stoel aan maar één geven",
          "De holdtijd was te kort",
          "De betaling liep vóór de hold"
        ],
        "why": "Aparte read en write laten twee requests door elkaar lopen. Een atomaire decrement (of een conditionele update) maakt van de check en de wijziging één stap."
      },
      {
        "q": "Waarom verlopen stoel-holds na 10 minuten in plaats van na 24 uur?",
        "options": [
          "Redis kan keys niet langer bewaren",
          "Verlaten holds zouden stoelen weghouden van fans die klaar zijn om te betalen",
          "Betalingen duren precies 10 minuten",
          "Om opslag te besparen"
        ],
        "why": "Een hold is een tijdelijke lock op schaarse voorraad. Een korte vervaltijd geeft onbetaalde stoelen terug aan de rij terwijl de vraag er nog is."
      }
    ]
  },
  "design-payments": {
    "title": "Ontwerp een betaalsysteem",
    "summary": "Een order van $30 wordt precies één keer afgeschreven: een idempotency key, een call naar de betaalprovider, een webhook, een grootboek met dubbele boekhouding en nachtelijke reconciliatie.",
    "nodes": {
      "shop": {
        "label": "Checkout",
        "sub": "order #5521 · $30"
      },
      "pay": {
        "label": "Betaalservice",
        "sub": "bezit betaalstatus"
      },
      "idem": {
        "label": "Idempotency keys",
        "sub": "key → resultaat"
      },
      "psp": {
        "label": "Kaartprovider",
        "sub": "PSP, bv. Stripe"
      },
      "ledger": {
        "label": "Grootboek",
        "sub": "append-only"
      },
      "recon": {
        "label": "Reconciliatie",
        "sub": "nachtelijke job"
      }
    },
    "edges": {
      "s-p": "betaal $30",
      "p-i": "key gezien?",
      "p-x": "afschrijven",
      "x-p": "webhook",
      "p-l": "2 boekingen",
      "l-r": "onze records",
      "x-r": "settlementbestand"
    },
    "steps": [
      {
        "title": "De retry die twee keer afschrijft",
        "text": [
          "Een klant betaalt $30 voor order #5521. De request loopt in een timeout op een wankel mobiel netwerk, dus de app probeert opnieuw.",
          "Als de eerste poging toch doorging, schrijft een naïeve service de kaart <b>twee keer</b> af. Bij betalingen is \"at least once\" een bug."
        ],
        "metrics": [
          {
            "label": "Order",
            "value": "$30"
          },
          {
            "label": "Afgeschreven",
            "value": "$60"
          }
        ],
        "flows": [
          "betaal $30",
          "retry $30"
        ]
      },
      {
        "title": "Eén key per intentie",
        "text": [
          "De checkout maakt één keer per order een <b>idempotency key</b> en stuurt die mee met elke poging. De service bewaart elke key met zijn resultaat.",
          "Een retry met dezelfde key krijgt het bewaarde antwoord terug; er wordt niet nog eens afgeschreven."
        ],
        "takeaway": "Zelfde key, zelfde resultaat, één afschrijving.",
        "subs": {
          "idem": "k-5521 → afgeschreven"
        },
        "metrics": [
          {
            "label": "Afgeschreven",
            "value": "$30"
          }
        ],
        "flows": [
          "key k-5521",
          "k-5521?",
          "al gedaan"
        ]
      },
      {
        "title": "Roep de betaalprovider aan",
        "text": [
          "De service legt de betaling vast als <b>pending</b> en vraagt dan de kaartprovider (payment service provider, of PSP) om $30 af te schrijven, met dezelfde key erbij zodat ook de provider dubbele verzoeken eruit filtert.",
          "De provider praat met de kaartnetwerken en de bank; dat kan seconden duren."
        ],
        "subs": {
          "pay": "betaling: pending"
        },
        "metrics": [
          {
            "label": "Providercall",
            "value": "≈ 1,5 s"
          }
        ],
        "flows": [
          "schrijf $30 af"
        ]
      },
      {
        "title": "De webhook bevestigt",
        "text": [
          "Het definitieve antwoord komt als een ondertekende <b>webhook</b>: \"betaling geslaagd\". Webhooks kunnen laat, dubbel of in de verkeerde volgorde komen, dus de service verwerkt elke event-id maar één keer.",
          "Pas nu wordt de betaling als geslaagd gemarkeerd."
        ],
        "subs": {
          "pay": "betaling: geslaagd"
        },
        "flows": [
          "geslaagd"
        ],
        "callout": "evt_88f · payment.succeeded · $30,00"
      },
      {
        "title": "Schrijf beide kanten in het grootboek",
        "text": [
          "Geld wordt vastgelegd in een <b>grootboek met dubbele boekhouding</b>: elke beweging is twee rijen die elkaar opheffen. Debiteer de klant $30, crediteer de verkoper $30.",
          "Rijen worden nooit gewijzigd; een terugbetaling is twee nieuwe rijen. De som van alle rijen is altijd nul."
        ],
        "takeaway": "Komt de som niet op nul, dan is er iets mis.",
        "subs": {
          "ledger": "som van boekingen = $0"
        },
        "metrics": [
          {
            "label": "Debet",
            "value": "$30"
          },
          {
            "label": "Credit",
            "value": "$30"
          },
          {
            "label": "Saldo",
            "value": "$0"
          }
        ],
        "flows": [
          "−$30 klant",
          "+$30 verkoper"
        ]
      },
      {
        "title": "Controleer elke nacht tegen de provider",
        "text": [
          "Elke nacht vergelijkt een <b>reconciliatie</b>-job het grootboek regel voor regel met het settlementbestand van de provider.",
          "De meeste nachten klopt alles. Elk verschil, zoals een afschrijving die de provider heeft maar het grootboek mist, wordt gemarkeerd voor een mens."
        ],
        "subs": {
          "recon": "1 verschil gemarkeerd"
        },
        "metrics": [
          {
            "label": "Gematcht",
            "value": "120.000"
          },
          {
            "label": "Na te kijken",
            "value": "1"
          }
        ],
        "flows": [
          "120.000 rijen",
          "120.001 rijen"
        ]
      },
      {
        "title": "Het hele ontwerp",
        "text": [
          "Idempotency keys stoppen dubbele afschrijvingen, de provider verplaatst het geld, webhooks bevestigen het, het grootboek met dubbele boekhouding legt het vast, en reconciliatie bewijst het.",
          "Correctheid gaat hier boven snelheid: elke stap is veilig opnieuw te proberen."
        ],
        "takeaway": "Geld precies één keer = idempotency + grootboek + reconciliatie.",
        "subs": {
          "recon": "alles gematcht"
        },
        "flows": [
          "betaal",
          "afschrijven",
          "ok",
          "boekingen"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een client probeert een betaling opnieuw met elke keer een NIEUWE idempotency key. Wat gebeurt er?",
        "options": [
          "De service herkent het duplicaat toch",
          "Elke retry lijkt een nieuwe betaling en kan opnieuw afschrijven",
          "De provider weigert ze allemaal",
          "Het grootboek corrigeert het automatisch"
        ],
        "why": "De key identificeert de intentie. Hij moet één keer per order worden gemaakt en bij elke retry worden hergebruikt, anders kan deduplicatie niet werken."
      },
      {
        "q": "Er wordt $30 terugbetaald. Hoe legt een grootboek met dubbele boekhouding dat vast?",
        "options": [
          "De oorspronkelijke twee rijen verwijderen",
          "De klantrij wijzigen naar $0",
          "Twee nieuwe rijen toevoegen: crediteer de klant $30, debiteer de verkoper $30",
          "Eén rij toevoegen: −$30"
        ],
        "why": "Grootboeken zijn append-only en in balans. Correcties zijn nieuwe paren boekingen, zodat de geschiedenis compleet blijft en nog steeds op nul uitkomt."
      }
    ]
  }
});
