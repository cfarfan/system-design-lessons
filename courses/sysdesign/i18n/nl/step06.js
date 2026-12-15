// Nederlands: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "queue-spike": {
    "title": "Een queue vangt de piek op",
    "summary": "Op Black Friday raken 5.000 orders/s workers die er 1.000/s aankunnen; een queue maakt van de overbelasting een korte wachttijd.",
    "nodes": {
      "shop": {
        "label": "Klanten",
        "sub": "Black Friday"
      },
      "api": {
        "label": "Checkout-API",
        "sub": "neemt orders aan"
      },
      "q": {
        "label": "Orderqueue",
        "sub": "leeg"
      },
      "wk": {
        "label": "Workers",
        "sub": "1.000 orders/s"
      }
    },
    "edges": {
      "s-a": "checkout",
      "a-w": "roep aan en wacht",
      "a-q": "enqueue",
      "q-w": "pull"
    },
    "steps": [
      {
        "title": "De piek: 5× meer orders dan workers aankunnen",
        "text": [
          "Om middernacht op Black Friday sturen klanten 5.000 orders per seconde. De workers die kaarten belasten en voorraad reserveren doen er 1.000/s.",
          "Als de API ze direct aanroept en wacht, krijgen 4 van elke 5 requests een timeout en ziet de klant een fout."
        ],
        "metrics": [
          {
            "label": "Binnenkomend",
            "value": "5.000/s"
          },
          {
            "label": "Capaciteit",
            "value": "1.000/s"
          },
          {
            "label": "Fouten",
            "value": "80%"
          }
        ],
        "flows": [
          "order",
          "order",
          "timeout"
        ]
      },
      {
        "title": "Zet de order in een queue en antwoord meteen",
        "text": [
          "Zet een <b>message queue</b> ertussen. De API schrijft de order naar de queue, wat een milliseconde kost, en zegt de klant meteen \"order ontvangen\".",
          "Niemand wacht meer op het trage deel."
        ],
        "takeaway": "De producer is meteen klaar; het werk gebeurt later.",
        "subs": {
          "q": "orders wachten"
        },
        "metrics": [
          {
            "label": "Antwoord",
            "value": "30 ms"
          },
          {
            "label": "Fouten",
            "value": "0%"
          }
        ],
        "flows": [
          "order",
          "order",
          "ontvangen"
        ]
      },
      {
        "title": "Workers halen in hun eigen tempo",
        "text": [
          "De workers halen orders van de queue zo snel als ze kunnen, 1.000 per seconde, niet sneller. Ze zien de piek nooit; ze zien alleen een queue die nooit leeg is.",
          "Deze splitsing heet <b>decoupling</b>: elke kant draait op zijn eigen snelheid."
        ],
        "metrics": [
          {
            "label": "Afvoer",
            "value": "1.000/s"
          }
        ],
        "flows": [
          "order"
        ]
      },
      {
        "title": "Intussen groeit de queue",
        "text": [
          "Erin 5.000/s, eruit 1.000/s: de queue groeit elke seconde met 4.000 orders. Na een piek van 5 minuten bevat hij 1,2 miljoen orders. Die <b>backlog</b> is de overbelasting, veilig opgeslagen in plaats van omgezet in fouten."
        ],
        "subs": {
          "q": "1,2M wachten"
        },
        "metrics": [
          {
            "label": "Erin",
            "value": "5.000/s"
          },
          {
            "label": "Eruit",
            "value": "1.000/s"
          },
          {
            "label": "Backlog",
            "value": "1,2M"
          }
        ],
        "flows": [
          "5.000/s",
          "1.000/s"
        ]
      },
      {
        "title": "De piek eindigt, de queue loopt leeg",
        "text": [
          "Na middernacht daalt het verkeer naar 200 orders/s. Workers gaan door op 1.000/s, dus de backlog krimpt met 800 per seconde en is na zo'n 25 minuten weg. Elke order is bewaard; sommige bevestigingsmails kwamen alleen later."
        ],
        "takeaway": "Een queue maakt van een piek vertraging in plaats van fouten. Vangt de queue de piek op, dimensioneer workers dan op het gemiddelde.",
        "subs": {
          "q": "weer leeg"
        },
        "metrics": [
          {
            "label": "Backlog",
            "value": "0"
          },
          {
            "label": "Leeg na",
            "value": "~25 min"
          },
          {
            "label": "Orders kwijt",
            "value": "0"
          }
        ],
        "flows": [
          "200/s",
          null,
          "1.000/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Uploads van profielvideo's pieken elke avond tot 10× normaal. Transcoding kost 30 s per stuk. Wat levert een queue vóór de transcoders op?",
        "options": [
          "Snellere transcoding van elke video",
          "Uploads die meteen terugkomen, met transcoding die iets later klaar is",
          "Je hebt geen transcoding-workers meer nodig",
          "Een garantie dat de backlog nooit groeit"
        ],
        "why": "Een queue maakt het werk niet sneller; hij ontkoppelt werk aannemen van werk doen, zodat de piek een wachttijd wordt."
      },
      {
        "q": "Orders komen de hele dag binnen met 1.500/s en workers doen 1.000/s. Wat gebeurt er met een queue?",
        "options": [
          "Hij vangt het verschil voor altijd op",
          "De backlog groeit eindeloos; je hebt meer workers nodig",
          "Workers versnellen om bij te blijven",
          "Orders worden in de verkeerde volgorde verwerkt"
        ],
        "why": "Een queue strijkt alleen pieken glad. Als de gemiddelde input groter is dan de afvoer, groeit de backlog tot er iets breekt."
      }
    ]
  },
  "backpressure": {
    "title": "Backpressure",
    "summary": "Catalogus-importers duwen 3.000 items/s in een queue die 1.000/s afvoert; een limiet van 100k en een \"429 probeer later\" houden de broker in leven.",
    "nodes": {
      "imp": {
        "label": "Catalogus-importers",
        "sub": "sturen 3.000 items/s"
      },
      "api": {
        "label": "Ingest-API",
        "sub": "accepteert items"
      },
      "q": {
        "label": "Queue broker",
        "sub": "RAM 16 GB"
      },
      "wk": {
        "label": "Workers",
        "sub": "1.000 items/s"
      },
      "lim": {
        "label": "Limiet: 100.000 items",
        "sub": "vol → weiger nieuw werk"
      }
    },
    "edges": {
      "i-a": "items",
      "a-q": "enqueue",
      "q-w": "pull"
    },
    "steps": [
      {
        "title": "Producers zijn sneller dan consumers",
        "text": [
          "Elke nacht uploaden partnerwinkels (de <b>producers</b>) hun catalogus: 3.000 items per seconde. De workers die foto's verkleinen en items indexeren (de <b>consumers</b>) halen 1.000/s.",
          "De queue vangt het verschil op, elke seconde 2.000 items meer, en blijft groeien."
        ],
        "subs": {
          "q": "2M wachten · groeit"
        },
        "metrics": [
          {
            "label": "Erin",
            "value": "3.000/s"
          },
          {
            "label": "Eruit",
            "value": "1.000/s"
          },
          {
            "label": "Queue",
            "value": "+2.000/s"
          }
        ],
        "flows": [
          "3.000/s",
          null,
          "1.000/s"
        ]
      },
      {
        "title": "Een onbegrensde queue stelt de crash alleen uit",
        "text": [
          "Elk item kost 2 KB. Na zo'n uur vullen 8 miljoen wachtende items alle 16 GB geheugen van de broker en crasht hij, en verliest alles wat hij had.",
          "Een queue <b>zonder limiet</b> haalt de overbelasting niet weg; hij verstopt haar tot ze ontploft."
        ],
        "takeaway": "Elke queue heeft een maximale grootte nodig.",
        "subs": {
          "q": "geheugen vol · plat"
        },
        "metrics": [
          {
            "label": "RAM gebruikt",
            "value": "16 / 16 GB"
          },
          {
            "label": "Items kwijt",
            "value": "8M"
          }
        ],
        "flows": [
          "item"
        ]
      },
      {
        "title": "Geef de queue een limiet",
        "text": [
          "Maak er een <b>begrensde queue</b> van: hooguit 100.000 items, zo'n 200 MB. Dat is 100 seconden werk voor de workers: genoeg om een piek glad te strijken, klein genoeg om het geheugen nooit te bedreigen."
        ],
        "subs": {
          "q": "max 100.000 items"
        },
        "metrics": [
          {
            "label": "Limiet",
            "value": "100.000"
          },
          {
            "label": "Geheugen",
            "value": "~200 MB"
          }
        ]
      },
      {
        "title": "Vol? Zeg \"nu even niet\"",
        "text": [
          "Vijftig seconden na het begin van de upload is de queue vol. In plaats van meer te accepteren antwoordt de API <code>429 Too Many Requests</code> met een hint om het later te proberen. Dat terugduwen naar de afzender heet <b>backpressure</b>."
        ],
        "subs": {
          "q": "vol · 100.000"
        },
        "metrics": [
          {
            "label": "Queue",
            "value": "100k / 100k"
          },
          {
            "label": "Geweigerd",
            "value": "2.000/s"
          }
        ],
        "flows": [
          "item",
          "429"
        ],
        "callout": "429 Too Many Requests, probeer over 5 s"
      },
      {
        "title": "Producers remmen af, niets breekt",
        "text": [
          "De importers doen een <b>back-off</b>: ze wachten 5 seconden en proberen opnieuw, dus hun echte tempo daalt naar wat de workers aankunnen. De upload is later klaar, maar elk item komt aan en de broker blijft gezond."
        ],
        "takeaway": "Backpressure legt het wachten terug bij wie het zich kan veroorloven: de afzender.",
        "subs": {
          "imp": "afgeremd tot 1.000/s",
          "q": "stabiel"
        },
        "metrics": [
          {
            "label": "Erin",
            "value": "1.000/s"
          },
          {
            "label": "Eruit",
            "value": "1.000/s"
          },
          {
            "label": "Items kwijt",
            "value": "0"
          }
        ],
        "flows": [
          "1.000/s",
          null,
          "1.000/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "De queue van je logpipeline groeit in piekuren steeds door en de broker crashte twee keer. Wat lost de oorzaak op?",
        "options": [
          "De broker twee keer zoveel geheugen geven",
          "De queue begrenzen en producers laten afremmen of minder waardevolle logs laten vallen als hij vol is",
          "De broker elk uur herstarten",
          "Een tweede onbegrensde queue ervoor zetten"
        ],
        "why": "Meer geheugen koopt alleen tijd. Een limiet plus een signaal terug naar producers houdt de input gelijk aan wat consumers kunnen verwerken."
      }
    ]
  },
  "batch-vs-stream": {
    "title": "Batch of stream",
    "summary": "Een bank vangt een gestolen kaart óf in het fraudeverslag van morgen, óf 2 seconden na de verdachte betaling.",
    "nodes": {
      "pay": {
        "label": "Kaartbetalingen",
        "sub": "40M per dag"
      },
      "lake": {
        "label": "Data lake",
        "sub": "betalingen van vandaag"
      },
      "job": {
        "label": "Nachtelijke job",
        "sub": "draait om 02:00"
      },
      "rep": {
        "label": "Rapport",
        "sub": "klaar om 09:00"
      },
      "st": {
        "label": "Event stream",
        "sub": "één event per betaling"
      },
      "chk": {
        "label": "Fraudechecker",
        "sub": "scoort elke betaling"
      },
      "blk": {
        "label": "Blokkeer kaart",
        "sub": "sms verstuurd"
      }
    },
    "edges": {
      "p-l": "append",
      "l-j": "lees alles",
      "p-s": "publiceer",
      "s-c": "events"
    },
    "groups": {
      "g-batch": "Batch · één keer per nacht",
      "g-stream": "Stream · elk event"
    },
    "steps": [
      {
        "title": "Een gestolen kaart om 14:02",
        "text": [
          "Een bank verwerkt 40 miljoen kaartbetalingen per dag. Om 14:02 wordt een kaart uit Lissabon ineens voor $900 belast in een ander land. Elke betaling wordt aan een data lake toegevoegd.",
          "Hoe snel merkt de bank het?"
        ],
        "metrics": [
          {
            "label": "Betalingen / dag",
            "value": "40M"
          }
        ],
        "flows": [
          "$900",
          "betaling"
        ],
        "callout": "14:02 · $900 · kaart uit Lissabon in het buitenland gebruikt"
      },
      {
        "title": "Batch: verwerk de hele dag in één keer",
        "text": [
          "Om 02:00 leest een <b>batch</b>-job alle 40 miljoen betalingen van gisteren in één keer en zoekt naar patronen. Simpel, goedkoop, en hij ziet alles samen."
        ],
        "metrics": [
          {
            "label": "Rijen gelezen",
            "value": "40M"
          },
          {
            "label": "Jobduur",
            "value": "45 min"
          }
        ],
        "flows": [
          "40M rijen"
        ]
      },
      {
        "title": "Het rapport komt de volgende ochtend",
        "text": [
          "Het fraudeverslag is om 09:00 klaar. Het markeert de kaart correct, maar 19 uur na de eerste betaling. Tegen die tijd heeft de dief nog 14 aankopen gedaan.",
          "Batch-antwoorden zijn compleet, maar gaan altijd over het verleden. De vertraging heet <b>latency</b>, en hier kost die geld."
        ],
        "takeaway": "Batch: goedkoop en grondig, maar uren achter.",
        "metrics": [
          {
            "label": "Ontdekt na",
            "value": "19 u"
          },
          {
            "label": "Fraudebetalingen",
            "value": "15 · $6.300"
          }
        ],
        "flows": [
          "gemarkeerd"
        ]
      },
      {
        "title": "Stream: publiceer elke betaling zodra ze gebeurt",
        "text": [
          "Nu wordt elke betaling ook naar een event stream gepubliceerd op het moment dat ze is goedgekeurd. Een fraudechecker leest de stream continu, één event per keer. Dit is <b>stream processing</b>."
        ],
        "metrics": [
          {
            "label": "Events / s",
            "value": "~460"
          }
        ],
        "flows": [
          "betaling",
          "betaling"
        ]
      },
      {
        "title": "2 seconden later geblokkeerd",
        "text": [
          "De checker vergelijkt de betaling van $900 met de recente geschiedenis van de kaart: een uur geleden Lissabon, nu het buitenland. Hij scoort het als fraude en blokkeert de kaart binnen 2 seconden. De volgende betaling wordt geweigerd."
        ],
        "takeaway": "Stream: handel binnen seconden op elk event.",
        "metrics": [
          {
            "label": "Ontdekt na",
            "value": "2 s"
          },
          {
            "label": "Fraudebetalingen",
            "value": "1 · $900"
          }
        ],
        "flows": [
          "$900",
          null,
          "blokkeer"
        ]
      },
      {
        "title": "De meeste bedrijven draaien allebei",
        "text": [
          "Streams beslissen nu, met de weinige context die ze hebben. De nachtelijke batch draait nog steeds: hij bouwt rapporten opnieuw, vindt trage patronen over miljoenen kaarten, en hertraint het model dat de checker gebruikt."
        ],
        "takeaway": "Stream voor beslissingen die niet kunnen wachten, batch voor antwoorden die alles nodig hebben.",
        "subs": {
          "rep": "trends + model"
        },
        "metrics": [
          {
            "label": "Stream",
            "value": "seconden"
          },
          {
            "label": "Batch",
            "value": "uren, volledig beeld"
          }
        ],
        "flows": [
          "event",
          "hele dag"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een ride-sharing-app heeft (a) surge pricing nodig die nu op de vraag reageert en (b) een maandelijks inkomstenoverzicht voor chauffeurs. Wat past?",
        "options": [
          "Batch voor allebei",
          "Stream voor (a), batch voor (b)",
          "Batch voor (a), stream voor (b)",
          "Stream voor allebei, batch is achterhaald"
        ],
        "why": "Surge pricing is nutteloos als hij uren te laat is; het maandoverzicht heeft alle ritten samen nodig en kan wachten. Kies het gereedschap op hoe vers het antwoord moet zijn."
      }
    ]
  }
});
