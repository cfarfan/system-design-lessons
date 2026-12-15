// Nederlands: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "write-ahead-log": {
    "title": "Write-ahead log",
    "summary": "Een bankoverschrijving van $100 wordt door een stroomstoring doormidden gebroken, en een log dat eerst wordt geschreven zet hem weer in elkaar.",
    "nodes": {
      "app": {
        "label": "Bankapp",
        "sub": "$100 Ana → Ben"
      },
      "db": {
        "label": "Database",
        "sub": "past writes toe"
      },
      "wal": {
        "label": "Write-ahead log",
        "sub": "append-only bestand"
      },
      "pages": {
        "label": "Datapagina's",
        "sub": "Ana $500 · Ben $200"
      },
      "power": {
        "label": "Stroomstoring",
        "sub": "tussen twee writes"
      }
    },
    "edges": {
      "a-d": "overboeking",
      "d-p": "write",
      "d-w": "append + fsync",
      "w-p": "replay"
    },
    "steps": [
      {
        "title": "Eén overboeking, twee writes",
        "text": [
          "Ana stuurt Ben $100. Voor de database zijn dat twee aparte wijzigingen op schijf: haal $100 van Ana's rij, tel $100 op bij Bens rij.",
          "Allebei moeten gebeuren, of geen van beide. Schijven schrijven maar één pagina tegelijk."
        ],
        "metrics": [
          {
            "label": "Totaal geld",
            "value": "$700"
          }
        ],
        "flows": [
          "$100",
          "Ana −100",
          "Ben +100"
        ]
      },
      {
        "title": "Halverwege valt de stroom uit",
        "text": [
          "De eerste write landt: Ana heeft nu $400. Dan valt de stroom uit voordat Bens rij is aangeraakt.",
          "Na de herstart zeggen de pagina's Ana $400, Ben $200. <b>$100 is verdwenen</b>, en niets op schijf zegt wat er aan de hand was."
        ],
        "takeaway": "Een crash kan tussen elke twee writes vallen.",
        "subs": {
          "pages": "Ana $400 · Ben $200"
        },
        "metrics": [
          {
            "label": "Totaal geld",
            "value": "$600"
          }
        ],
        "flows": [
          "Ana −100"
        ]
      },
      {
        "title": "Schrijf eerst de intentie",
        "text": [
          "Nu voegt de database eerst één record toe aan een <b>write-ahead log</b>: \"tx 77: Ana −100, Ben +100\". Hij dwingt dat record naar schijf met fsync.",
          "Toevoegen aan het eind van één bestand is snel en is één kleine write."
        ],
        "subs": {
          "pages": "Ana $500 · Ben $200",
          "wal": "tx 77: Ana −100, Ben +100"
        },
        "metrics": [
          {
            "label": "Log-append",
            "value": "≈ 0,1 ms"
          }
        ],
        "flows": [
          "tx 77"
        ]
      },
      {
        "title": "Commit, dan pas de pagina's",
        "text": [
          "Zodra het logrecord veilig is, is de overboeking <b>gecommit</b>: de app krijgt \"OK\". De datapagina's worden daarna bijgewerkt, zelfs lui.",
          "Mislukt de log-write zelf, dan is er niets beloofd en niets veranderd."
        ],
        "subs": {
          "pages": "Ana $400 · Ben $200"
        },
        "metrics": [
          {
            "label": "Gecommit",
            "value": "tx 77"
          }
        ],
        "flows": [
          "OK",
          "Ana −100"
        ]
      },
      {
        "title": "Weer een crash, dan replay",
        "text": [
          "De stroom valt op hetzelfde slechte moment uit. Bij de herstart leest de database het log en <b>herhaalt</b> (replay) elk gecommit record waarvan de pagina's niet bij zijn.",
          "Ben krijgt zijn $100. Het geld klopt weer."
        ],
        "takeaway": "Eerst loggen, dan toepassen, na een crash opnieuw afspelen.",
        "subs": {
          "pages": "Ana $400 · Ben $300"
        },
        "metrics": [
          {
            "label": "Totaal geld",
            "value": "$700"
          },
          {
            "label": "Kwijt",
            "value": "$0"
          }
        ],
        "flows": [
          "Ben +100"
        ]
      },
      {
        "title": "Iedereen gebruikt deze truc",
        "text": [
          "Postgres, MySQL, Kafka en bestandssystemen houden allemaal een write-ahead log bij. Een periodiek <b>checkpoint</b> schrijft pagina's naar schijf zodat oude logrecords weg kunnen.",
          "Hetzelfde log kan ook naar replica's worden gestuurd: die spelen het af om synchroon te blijven."
        ],
        "takeaway": "Duurzaamheid komt uit het log, niet uit de databestanden.",
        "subs": {
          "wal": "ingekort bij checkpoints"
        },
        "flows": [
          "tx 78",
          "flush"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een database bevestigt \"opgeslagen\" aan de client. Wat moet er al op schijf staan zodat die belofte een crash overleeft?",
        "options": [
          "De bijgewerkte datapagina's",
          "Het logrecord van de wijziging",
          "Een volledige backup van de tabel",
          "Niets, de wijziging leeft tot het checkpoint in het geheugen"
        ],
        "why": "Het logrecord is de belofte. Pagina's kunnen na een herstart opnieuw worden opgebouwd door het af te spelen."
      },
      {
        "q": "Waarom is toevoegen aan het log sneller dan de datapagina's direct bijwerken?",
        "options": [
          "Het log staat alleen in RAM",
          "Het log is gecomprimeerd",
          "Het is één sequentiële write aan het eind van een bestand in plaats van meerdere verspreide writes",
          "Het log slaat fsync over"
        ],
        "why": "Sequentieel toevoegen is goedkoop op elke schijf; verspreide pagina-updates niet. Daarom kost eerst loggen weinig."
      }
    ]
  },
  "outbox-pattern": {
    "title": "Het outbox-patroon",
    "summary": "Een order wordt opgeslagen maar de e-mailservice hoort er nooit van; een outbox-tabel in dezelfde transactie dicht het gat.",
    "nodes": {
      "svc": {
        "label": "Orderservice",
        "sub": "checkout"
      },
      "orders": {
        "label": "tabel orders",
        "sub": "#1042 · $58"
      },
      "outbox": {
        "label": "tabel outbox",
        "sub": "events om te sturen"
      },
      "broker": {
        "label": "Message broker",
        "sub": "Kafka-topic"
      },
      "relay": {
        "label": "Relay",
        "sub": "pollt elke 1 s"
      },
      "email": {
        "label": "E-mailservice",
        "sub": "stuurt bonnetjes"
      }
    },
    "edges": {
      "s-o": "INSERT order",
      "s-b": "publiceer",
      "b-e": "order aangemaakt",
      "s-x": "INSERT event",
      "x-r": "onverstuurde rijen",
      "r-b": "publiceer"
    },
    "groups": {
      "tx": "één DB-transactie"
    },
    "steps": [
      {
        "title": "Sla de order op, vertel het dan iedereen",
        "text": [
          "Een webshop slaat order #1042 op in zijn database en publiceert dan \"order aangemaakt\" naar een message broker. De e-mailservice luistert en stuurt het bonnetje.",
          "Dat zijn twee writes naar twee verschillende systemen. Dit heet een <b>dual write</b>."
        ],
        "metrics": [
          {
            "label": "Orders / dag",
            "value": "40.000"
          }
        ],
        "flows": [
          "#1042",
          "event",
          "event"
        ]
      },
      {
        "title": "De crash ertussen",
        "text": [
          "De database commit #1042. Een moment later herstart de service tijdens een deploy, voordat de publish-call draait.",
          "De order bestaat, maar de e-mailservice hoort er nooit van. Draai de volgorde van de writes om en je krijgt de omgekeerde bug: een bonnetje voor een order die nooit is opgeslagen."
        ],
        "takeaway": "Geen transactie omspant een database én een broker.",
        "metrics": [
          {
            "label": "Events kwijt / dag",
            "value": "≈ 12"
          }
        ],
        "flows": [
          "#1042"
        ],
        "callout": "Geen bonnetje voor #1042"
      },
      {
        "title": "Schrijf het event naast de order",
        "text": [
          "In plaats van te publiceren voegt de service het event toe aan een <b>outbox-tabel</b> in dezelfde database, binnen dezelfde transactie als de order.",
          "Beide rijen committen samen of geen van beide. Er is geen gat meer om in te crashen."
        ],
        "takeaway": "Eén database, één transactie, twee rijen.",
        "subs": {
          "outbox": "1042 · onverstuurd"
        },
        "metrics": [
          {
            "label": "Transacties",
            "value": "1"
          }
        ],
        "flows": [
          "#1042",
          "event"
        ]
      },
      {
        "title": "Een relay doet het publiceren",
        "text": [
          "Een klein <b>relay</b>-proces leest onverstuurde rijen uit de outbox, publiceert ze één voor één naar de broker en markeert ze dan als verstuurd.",
          "Ligt de broker plat, dan wachten de rijen gewoon. De e-mail komt een paar seconden te laat in plaats van nooit."
        ],
        "subs": {
          "outbox": "1042 · verstuurd"
        },
        "metrics": [
          {
            "label": "Vertraging",
            "value": "≈ 1 s"
          },
          {
            "label": "Events kwijt",
            "value": "0"
          }
        ],
        "flows": [
          "1042",
          "event",
          "event"
        ]
      },
      {
        "title": "Soms twee keer",
        "text": [
          "Crasht de relay na het publiceren maar vóór hij de rij als verstuurd markeert, dan publiceert hij het event na de herstart opnieuw. Aflevering is <b>at-least-once</b>.",
          "Dus de e-mailservice onthoudt de event-ids die hij al heeft verwerkt en slaat herhalingen over."
        ],
        "takeaway": "Outbox + idempotente consumer = precies één e-mail.",
        "flows": [
          "1042",
          "1042 weer"
        ],
        "callout": "1042 al gezien, overslaan"
      },
      {
        "title": "Het hele patroon",
        "text": [
          "Schrijf data en event in één transactie; laat een relay het event naar buiten brengen. Sommige teams vervangen de pollende relay door <b>change data capture</b>, dat in plaats daarvan het databaselog volgt."
        ],
        "takeaway": "Schrijf nooit tegelijk naar twee systemen; schrijf één keer, en relay dan.",
        "flows": [
          "event",
          "event",
          "event",
          "event"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een service wijzigt het abonnement van een gebruiker in Postgres en moet billing via RabbitMQ inlichten. Wat gebeurt er met het outbox-patroon binnen de databasetransactie?",
        "options": [
          "Het abonnement bijwerken en naar RabbitMQ publiceren",
          "Het abonnement bijwerken en een rij \"abonnement gewijzigd\" in een outbox-tabel zetten",
          "Alleen het abonnement bijwerken; billing pollt de users-tabel",
          "Eerst publiceren, dan het abonnement bijwerken als de publish lukte"
        ],
        "why": "Alleen dingen in dezelfde database kunnen atomair committen, dus het event wordt daar als rij opgeslagen. Een relay publiceert het daarna."
      },
      {
        "q": "De relay kan een event twee keer publiceren. Wat maakt dat onschuldig?",
        "options": [
          "Consumers slaan event-ids over die ze al hebben verwerkt",
          "De broker verwijdert duplicaten automatisch",
          "Twee relays draaien in plaats van één",
          "De outbox-tabel read-only maken"
        ],
        "why": "Outbox geeft at-least-once-aflevering. Idempotente consumers maken daar een effect van dat één keer gebeurt."
      }
    ]
  },
  "saga": {
    "title": "Sagas: ongedaan maken in plaats van rollback",
    "summary": "Een reisboeking omspant vlucht-, hotel- en autoservices; als de auto mislukt, annuleert de saga het hotel en de vlucht.",
    "nodes": {
      "orch": {
        "label": "Reisservice",
        "sub": "boekt de hele reis"
      },
      "flight": {
        "label": "Vluchtservice",
        "sub": "eigen database"
      },
      "hotel": {
        "label": "Hotelservice",
        "sub": "eigen database"
      },
      "car": {
        "label": "Autoservice",
        "sub": "eigen database"
      },
      "log": {
        "label": "Saga-log",
        "sub": "vlucht ✓ hotel ✓ auto ✗ → undo"
      }
    },
    "edges": {
      "o-f": "boek",
      "o-h": "boek",
      "o-c": "boek",
      "o-l": "noteer"
    },
    "steps": [
      {
        "title": "Eén reis, drie databases",
        "text": [
          "Een reiziger boekt een reis van $1.240: vlucht, hotel en huurauto. Elk is een aparte service met een eigen database.",
          "Een <b>gedistribueerde transactie</b> over alle drie zou in elk locks vasthouden terwijl ze op elkaar wachten: traag en fragiel."
        ],
        "metrics": [
          {
            "label": "Reis",
            "value": "$1.240"
          },
          {
            "label": "Services",
            "value": "3"
          }
        ]
      },
      {
        "title": "Stap 1: boek de vlucht",
        "text": [
          "Een <b>saga</b> splitst de reis in lokale stappen. Elke stap commit meteen in zijn eigen service.",
          "De vluchtservice reserveert stoel 14C en commit. Dat deel is nu echt."
        ],
        "subs": {
          "flight": "stoel 14C · $620"
        },
        "flows": [
          "boek",
          "OK"
        ]
      },
      {
        "title": "Stap 2: boek het hotel",
        "text": [
          "Daarna boekt de hotelservice twee nachten in zijn eigen <b>lokale transactie</b> en commit ook.",
          "Twee van de drie stappen zijn klaar, en beide staan al in hun database. Er is niets meer om in de gewone zin terug te draaien."
        ],
        "subs": {
          "hotel": "2 nachten · $380"
        },
        "metrics": [
          {
            "label": "Gecommit",
            "value": "$1.000"
          }
        ],
        "flows": [
          "boek",
          "OK"
        ]
      },
      {
        "title": "Stap 3 mislukt: geen auto's meer",
        "text": [
          "De autoservice antwoordt: uitverkocht. De reis kan niet doorgaan, maar de reiziger heeft al een vlucht en een hotel die hij niet gaat gebruiken. Dat is een <b>gedeeltelijke fout</b>."
        ],
        "subs": {
          "car": "0 auto's op 3 mei"
        },
        "metrics": [
          {
            "label": "Gecommit",
            "value": "$1.000"
          }
        ],
        "flows": [
          "boek",
          "uitverkocht"
        ],
        "callout": "409: geen auto's beschikbaar"
      },
      {
        "title": "Ongedaan maken met compensaties",
        "text": [
          "Elke stap heeft een <b>compenserende actie</b>: een tegengestelde stap die het effect opheft. De saga voert ze in omgekeerde volgorde uit: annuleer het hotel, annuleer dan de vlucht.",
          "De data is nooit teruggedraaid; ze is ongedaan gemaakt met nieuwe writes."
        ],
        "takeaway": "Een saga draait niet terug; hij compenseert.",
        "subs": {
          "hotel": "geannuleerd · terugbetaald",
          "flight": "geannuleerd · terugbetaald"
        },
        "labels": {
          "o-h": "annuleer",
          "o-f": "annuleer"
        },
        "metrics": [
          {
            "label": "Gecommit",
            "value": "$0"
          }
        ],
        "flows": [
          "annuleer",
          "annuleer"
        ]
      },
      {
        "title": "Onthoud waar je bent",
        "text": [
          "De reisservice schrijft elke stap in een saga-log, zodat hij na een crash halverwege kan doorgaan of compenseren. Een centrale coördinator zoals deze heet <b>orchestration</b>.",
          "Compensaties moeten veilig opnieuw te proberen zijn, en voor sommige effecten (een al verstuurde e-mail) kun je alleen je excuses aanbieden."
        ],
        "takeaway": "Elke stap: doe het, noteer het, weet hoe je het ongedaan maakt.",
        "metrics": [
          {
            "label": "Eindstaat",
            "value": "niets geboekt"
          }
        ],
        "flows": [
          "hotel ongedaan",
          "vlucht ongedaan"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een order-saga reserveerde voorraad, daarna mislukte het afschrijven van de kaart. Wat moet er nu gebeuren?",
        "options": [
          "De voorraaddatabase terugdraaien naar het moment vóór de order",
          "De compensatie draaien: de gereserveerde voorraad vrijgeven",
          "Het afschrijven eindeloos opnieuw proberen tot het werkt",
          "De voorraad gereserveerd laten; een nachtelijke job merkt het wel"
        ],
        "why": "Eerdere stappen zijn al gecommit. Een saga maakt ze ongedaan met expliciete compenserende acties, in omgekeerde volgorde."
      },
      {
        "q": "Waarom moeten compensaties in een saga idempotent zijn?",
        "options": [
          "Zodat ze sneller draaien",
          "Omdat de coördinator een annulering na een crash of timeout opnieuw kan sturen",
          "Omdat databases het verwijderen van rijen verbieden",
          "Zodat twee sagas één log kunnen delen"
        ],
        "why": "Na een crash kan de coördinator niet weten of zijn annulering aankwam, dus stuurt hij haar opnieuw. Twee keer uitvoeren moet hetzelfde effect hebben als één keer."
      }
    ]
  }
});
