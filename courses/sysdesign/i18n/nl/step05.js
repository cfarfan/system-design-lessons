// Nederlands: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cap-partition": {
    "title": "CAP: als het netwerk splitst",
    "summary": "Twee datacenters verliezen de verbinding tussen hen, en je moet kiezen: writes weigeren of ze aan beide kanten accepteren en later verzoenen.",
    "nodes": {
      "rule": {
        "label": "Kies per soort data",
        "sub": "geld → weigeren (C) · likes → accepteren (A)"
      },
      "east": {
        "label": "Kopie Oost",
        "sub": "saldo $100"
      },
      "west": {
        "label": "Kopie West",
        "sub": "saldo $100"
      },
      "ue": {
        "label": "Users Oost",
        "sub": "sturen writes"
      },
      "uw": {
        "label": "Users West",
        "sub": "sturen writes"
      }
    },
    "edges": {
      "rep": "replicatie",
      "cut": "link weg",
      "heal": "link terug",
      "ue-e": "write",
      "uw-w": "write"
    },
    "groups": {
      "g-east": "Datacenter Oost",
      "g-west": "Datacenter West"
    },
    "steps": [
      {
        "title": "Twee kopieën, synchroon gehouden",
        "text": [
          "Een bank houdt een kopie van elke rekening in twee datacenters. Elke write landt op de dichtstbijzijnde kopie en wordt via een privéverbinding naar de andere <b>gerepliceerd</b>, zodat beide altijd $100 tonen."
        ],
        "metrics": [
          {
            "label": "Kopieën",
            "value": "2"
          },
          {
            "label": "Link",
            "value": "up"
          }
        ],
        "flows": [
          "write",
          "kopie"
        ]
      },
      {
        "title": "De verbinding ertussen wordt doorgesneden",
        "text": [
          "Een kapotte glasvezel splitst het netwerk. Beide datacenters draaien nog en krijgen nog verkeer, maar ze kunnen niet met elkaar praten. Dat is een <b>network partition</b>.",
          "Partities zijn niet optioneel: op schaal gebeuren ze. De enige vraag is wat elke kant daarna doet."
        ],
        "metrics": [
          {
            "label": "Link",
            "value": "down"
          }
        ],
        "callout": "Oost onbereikbaar. Is het plat, of gewoon ver weg?"
      },
      {
        "title": "Keuze 1: blijf consistent, weiger writes",
        "text": [
          "West kan niet bevestigen wat Oost accepteerde, dus weigert het writes tot de link terug is. Een gebruiker die $80 wil opnemen krijgt een fout in plaats van een saldo dat misschien niet klopt.",
          "Dat is de <b>CP</b>-keuze: altijd correct, soms onbereikbaar."
        ],
        "takeaway": "Consistent (CP): één waar antwoord, maar sommige gebruikers zien fouten.",
        "subs": {
          "west": "read-only tot herstel"
        },
        "metrics": [
          {
            "label": "Writes West",
            "value": "geweigerd"
          },
          {
            "label": "Saldo",
            "value": "altijd juist"
          }
        ],
        "flows": [
          "-$80",
          "fout"
        ]
      },
      {
        "title": "Keuze 2: blijf beschikbaar, accepteer aan beide kanten",
        "text": [
          "Denk nu aan een likes-teller. Beide kanten blijven likes accepteren, dus niemand ziet een fout, maar Oost en West tonen nu verschillende getallen.",
          "Dat is de <b>AP</b>-keuze: antwoordt altijd, soms verouderd."
        ],
        "takeaway": "Beschikbaar (AP): elke request krijgt antwoord, kopieën lopen uiteen.",
        "subs": {
          "east": "likes 1.041",
          "west": "likes 1.038"
        },
        "metrics": [
          {
            "label": "Writes",
            "value": "geaccepteerd"
          },
          {
            "label": "Kopieën",
            "value": "verschillen"
          }
        ],
        "flows": [
          "+1",
          "+1"
        ]
      },
      {
        "title": "De link herstelt: verzoenen",
        "text": [
          "Als de glasvezel gerepareerd is, wisselen beide kanten uit wat ze misten en voegen ze samen. Likes zijn makkelijk samen te voegen: tel beide kanten op. Deze <b>reconciliatie</b> is de prijs van kiezen voor beschikbaarheid."
        ],
        "subs": {
          "east": "likes 1.044",
          "west": "likes 1.044"
        },
        "metrics": [
          {
            "label": "Link",
            "value": "up"
          },
          {
            "label": "Kopieën",
            "value": "weer gelijk"
          }
        ],
        "flows": [
          "+6",
          "+3"
        ]
      },
      {
        "title": "Kies per soort data",
        "text": [
          "<b>CAP</b> (consistentie, beschikbaarheid, partitietolerantie) is niet één schakelaar voor het hele bedrijf. Een saldo dat nooit fout mag zijn kiest consistentie; een teller die even mag afwijken kiest beschikbaarheid.",
          "Vraag: wat doet meer pijn tijdens een split, een fout of een verkeerd getal?"
        ],
        "takeaway": "Tijdens een partitie houd je consistentie of beschikbaarheid, niet allebei."
      }
    ],
    "quiz": [
      {
        "q": "Een partitie splitst je twee regio's. Je service bewaart stoelreserveringen van een luchtvaartmaatschappij. Welke keuze past?",
        "options": [
          "Boekingen aan beide kanten accepteren en later samenvoegen",
          "Boekingen weigeren aan de kant die de andere niet bereikt",
          "Blijven accepteren en dan de nieuwere boeking verwijderen",
          "Replicatie voorgoed uitzetten"
        ],
        "why": "Twee mensen op dezelfde stoel is erger dan een korte fout, dus stoelen kiezen consistentie (CP)."
      },
      {
        "q": "Welke data past het best bij de beschikbare (AP) keuze?",
        "options": [
          "Een bankoverschrijving",
          "De voorraad van het laatste item",
          "Het aantal views van een video",
          "Een unieke gebruikersnaam"
        ],
        "why": "Een viewteller mag even afwijken en is makkelijk samen te voegen door op te tellen; de andere breken als twee kanten het oneens zijn."
      }
    ]
  },
  "strong-vs-eventual": {
    "title": "Strong of eventual consistency?",
    "summary": "Eén reactie, drie kopieën op drie continenten: wacht op allemaal (200 ms) of antwoord meteen (8 ms) en laat ze bijlopen.",
    "nodes": {
      "you": {
        "label": "Jij",
        "sub": "plaatst een reactie"
      },
      "pri": {
        "label": "Primary",
        "sub": "Virginia"
      },
      "fra": {
        "label": "Frankfurt",
        "sub": "replica"
      },
      "tok": {
        "label": "Tokio",
        "sub": "replica"
      },
      "friend": {
        "label": "Vriend",
        "sub": "leest in Tokio"
      }
    },
    "edges": {
      "w": "write",
      "ack": "ack",
      "r1": "kopie",
      "r2": "kopie",
      "rd": "read"
    },
    "steps": [
      {
        "title": "Eén write, drie kopieën",
        "text": [
          "Je plaatst een reactie vanaf je telefoon. De write gaat naar de <b>primary</b> database in Virginia (de leader uit stap 3), die replica's (zijn followers) in Frankfurt en Tokio houdt zodat lezers daar snelle antwoorden krijgen.",
          "Wanneer moet de primary je \"opgeslagen\" zeggen?"
        ],
        "metrics": [
          {
            "label": "Kopieën",
            "value": "3"
          }
        ],
        "flows": [
          "reactie"
        ]
      },
      {
        "title": "Strong: wacht op elke kopie",
        "text": [
          "Met <b>strong consistency</b> stuurt de primary de reactie naar beide replica's en wacht tot elk bevestigt. Pas dan krijg jij een ack.",
          "Twee keer oceanen oversteken is traag: je tik duurt 200 ms."
        ],
        "takeaway": "Strong: ack pas als elke kopie de write heeft.",
        "subs": {
          "fra": "heeft de reactie",
          "tok": "heeft de reactie"
        },
        "metrics": [
          {
            "label": "Ack-tijd",
            "value": "200 ms"
          }
        ],
        "flows": [
          "kopie",
          "kopie",
          "ok",
          null,
          "opgeslagen"
        ]
      },
      {
        "title": "De winst: niemand leest oude data",
        "text": [
          "Je vriend in Tokio opent de post meteen. Tokio heeft de reactie al, want de ack wachtte erop. Elke lezer, waar dan ook, ziet de laatste write."
        ],
        "metrics": [
          {
            "label": "Ack-tijd",
            "value": "200 ms"
          },
          {
            "label": "Verouderde reads",
            "value": "0"
          }
        ],
        "flows": [
          "read",
          "reactie"
        ]
      },
      {
        "title": "Eventual: nu ack, later kopiëren",
        "text": [
          "Met <b>eventual consistency</b> slaat de primary lokaal op en geeft je meteen een ack. De kopieën naar Frankfurt en Tokio reizen daarna, op de achtergrond.",
          "Je tik is in 8 ms terug."
        ],
        "subs": {
          "fra": "loopt bij",
          "tok": "loopt bij"
        },
        "metrics": [
          {
            "label": "Ack-tijd",
            "value": "8 ms"
          }
        ],
        "flows": [
          "opgeslagen",
          "kopie",
          "kopie"
        ]
      },
      {
        "title": "De prijs: een kort venster met oude data",
        "text": [
          "Leest je vriend Tokio in de ~300 ms voordat de kopie aankomt, dan is de reactie er nog niet. Een moment later wel. Kopieën worden het <b>uiteindelijk</b> eens, niet meteen."
        ],
        "takeaway": "Eventual: snelle acks, maar lezers zien misschien even oude data.",
        "metrics": [
          {
            "label": "Ack-tijd",
            "value": "8 ms"
          },
          {
            "label": "Replication lag",
            "value": "~300 ms"
          }
        ],
        "flows": [
          "read",
          "geen reactie"
        ]
      },
      {
        "title": "Middenweg: lees je eigen writes",
        "text": [
          "De verouderde read die mensen het meest ergert is hun eigen: \"Ik heb het geplaatst, waar is het?\" <b>Read-your-writes</b> stuurt je reads een paar seconden na je write naar de primary, zodat je je reactie altijd ziet.",
          "Vrienden lopen misschien nog even achter, en niemand merkt het."
        ],
        "takeaway": "Kies de zwakste garantie die gebruikers niet merken.",
        "labels": {
          "w": "read",
          "ack": "vers"
        },
        "metrics": [
          {
            "label": "Ack-tijd",
            "value": "8 ms"
          },
          {
            "label": "Jouw reads",
            "value": "altijd vers"
          }
        ],
        "flows": [
          "read",
          "jouw reactie"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een webshop toont \"nog 3 op voorraad\" van een eventually consistent replica. Wat is het risico?",
        "options": [
          "Writes worden trager",
          "Het getal kan een paar honderd milliseconden oud zijn",
          "De replica verliest de data",
          "Lezers zien fouten in plaats van een getal"
        ],
        "why": "Eventual consistency ruilt versheid in voor snelheid: reads kunnen even verouderd zijn, maar ze antwoorden wel."
      },
      {
        "q": "Een gebruiker wijzigt zijn profiel, ververst, en ziet de oude naam. Welke garantie lost dit op met de minste kosten?",
        "options": [
          "Strong consistency voor elke read en write",
          "Read-your-writes voor die gebruiker",
          "Replicatie uitzetten",
          "Een langere cache-TTL"
        ],
        "why": "Alleen de schrijver hoeft de wijziging meteen te zien, dus stuur zijn reads naar een actuele kopie en houd de rest snel."
      }
    ]
  },
  "bloom-filter": {
    "title": "Bloom filter: \"zeker niet hier\"",
    "summary": "Een aanmeldformulier checkt of een gebruikersnaam bezet is zonder database-read, met een rij bits en drie hashes.",
    "nodes": {
      "user": {
        "label": "Aanmeldformulier",
        "sub": "is deze naam vrij?"
      },
      "bf": {
        "label": "Bloom filter",
        "sub": "10 bits · 3 hashes"
      },
      "db": {
        "label": "Users-DB",
        "sub": "1 mld namen op schijf"
      },
      "b0": { "label": "0", "tag": "0" },
      "b1": { "label": "0", "tag": "1" },
      "b1on": { "label": "1", "tag": "1" },
      "b2": { "label": "0", "tag": "2" },
      "b2on": { "label": "1", "tag": "2" },
      "b3": { "label": "0", "tag": "3" },
      "b4": { "label": "0", "tag": "4" },
      "b4on": { "label": "1", "tag": "4" },
      "b5": { "label": "0", "tag": "5" },
      "b6": { "label": "0", "tag": "6" },
      "b7": { "label": "0", "tag": "7" },
      "b7on": { "label": "1", "tag": "7" },
      "b8": { "label": "0", "tag": "8" },
      "b8on": { "label": "1", "tag": "8" },
      "b9": { "label": "0", "tag": "9" },
      "rule": {
        "label": "Ergens een 0 → zeker vrij",
        "sub": "alles 1 → misschien bezet: vraag de DB"
      }
    },
    "edges": {
      "u-db": "bezet?",
      "u-bf": "naam",
      "bf-db": "alleen bij misschien"
    },
    "groups": {
      "g-bits": "Bit-array in geheugen"
    },
    "steps": [
      {
        "title": "Elke toetsaanslag raakt de schijf",
        "text": [
          "Een aanmeldformulier checkt \"is deze gebruikersnaam bezet?\" terwijl je typt. Met 1 miljard gebruikers is elke check een database-read op schijf, en de meeste namen die mensen proberen zijn eigenlijk vrij.",
          "Dat zijn veel reads om \"nee\" te leren."
        ],
        "metrics": [
          {
            "label": "Checks / s",
            "value": "20.000"
          },
          {
            "label": "DB-reads / check",
            "value": "1"
          }
        ],
        "flows": [
          "\"zoe\"?",
          "vrij"
        ]
      },
      {
        "title": "Een rij bits en een paar hashes",
        "text": [
          "Zet een <b>Bloom filter</b> vóór de database: een rij bits, allemaal 0 aan het begin, plus 3 hashfuncties. Elke hash maakt van een naam één bitpositie.",
          "Hier is hij piepklein, 10 bits, zodat je kunt meekijken."
        ],
        "metrics": [
          {
            "label": "Bits gezet",
            "value": "0 van 10"
          }
        ],
        "flows": [
          "naam"
        ]
      },
      {
        "title": "\"ana\" toevoegen zet drie bits",
        "text": [
          "Als \"ana\" zich aanmeldt, geven de drie hashes posities 1, 4 en 7. Het filter zet die bits op 1. Het bewaart de naam zelf nooit, alleen de bits."
        ],
        "metrics": [
          {
            "label": "Bits gezet",
            "value": "3 van 10"
          }
        ],
        "flows": [
          "ana",
          null,
          null
        ],
        "callout": "ana → 1, 4, 7"
      },
      {
        "title": "\"bob\" deelt een bit",
        "text": [
          "\"bob\" hasht naar 2, 4 en 8. Bit 4 staat al op 1 door \"ana\", dus namen <b>overlappen</b> in de array. Die overlap houdt het filter klein, en maakt het onzeker."
        ],
        "metrics": [
          {
            "label": "Bits gezet",
            "value": "5 van 10"
          }
        ],
        "flows": [
          "bob",
          null,
          null
        ],
        "callout": "bob → 2, 4, 8"
      },
      {
        "title": "\"zoe\": één 0 betekent zeker vrij",
        "text": [
          "\"zoe\" checken geeft 1, 5 en 8. Bit 5 is nog 0, dus niemand met de naam \"zoe\" is ooit toegevoegd. Het antwoord is <b>zeker niet hier</b>, zonder enige database-read."
        ],
        "takeaway": "Eén enkele 0-bit bewijst dat de naam nooit is toegevoegd.",
        "metrics": [
          {
            "label": "DB-reads",
            "value": "0"
          },
          {
            "label": "Antwoord",
            "value": "vrij"
          }
        ],
        "flows": [
          "zoe",
          null,
          null
        ],
        "callout": "zoe → 1, 5, 8 · bit 5 is 0"
      },
      {
        "title": "\"eve\": alles 1 betekent misschien",
        "text": [
          "\"eve\" hasht naar 1, 2 en 7: allemaal gezet, maar door \"ana\" en \"bob\", niet door \"eve\". Het filter kan alleen \"misschien\" zeggen, dus deze gaat naar de database, die zegt: vrij. Dat is een <b>false positive</b>: een verspilde read, nooit een fout antwoord."
        ],
        "metrics": [
          {
            "label": "DB-reads",
            "value": "1"
          },
          {
            "label": "Antwoord",
            "value": "vrij"
          }
        ],
        "flows": [
          "eve",
          null,
          null,
          "check"
        ],
        "callout": "eve → 1, 2, 7 · alles 1 → misschien"
      },
      {
        "title": "Op echte schaal",
        "text": [
          "Voor 1 miljard namen geven zo'n 9,6 miljard bits (~1,2 GB RAM) en 7 hashes een <b>false-positive rate</b> van 1%. Dus 99 van elke 100 vrije namen worden uit het geheugen beantwoord, en de database ziet alleen de \"misschien\"-gevallen."
        ],
        "takeaway": "Bloom filter: \"nee\" is zeker, \"ja\" is een misschien dat je checkt.",
        "subs": {
          "bf": "1 mld namen · 7 hashes"
        },
        "metrics": [
          {
            "label": "Geheugen",
            "value": "~1,2 GB"
          },
          {
            "label": "False positives",
            "value": "1%"
          },
          {
            "label": "DB-reads bespaard",
            "value": "99%"
          }
        ],
        "flows": [
          "naam",
          "1%"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een Bloom filter zegt dat een URL NIET in de lijst van bekende malwaresites staat. Hoe zeker kun je zijn?",
        "options": [
          "Zo'n 99%, de false-positive rate",
          "Zeker: één 0-bit betekent dat hij nooit is toegevoegd",
          "Helemaal niet tot je de database checkt",
          "Hangt af van hoeveel hashes matchten"
        ],
        "why": "Bloom filters hebben geen false negatives. Een URL toevoegen zet al zijn bits, dus een 0 daartussen bewijst dat hij nooit is toegevoegd."
      },
      {
        "q": "De false-positive rate van je filter is gekropen van 1% naar 20%. Wat is er waarschijnlijk gebeurd?",
        "options": [
          "Een hashfunctie is kapot",
          "Er zijn veel meer items toegevoegd dan waarvoor hij gedimensioneerd was, dus de meeste bits zijn nu 1",
          "Er zijn items uit verwijderd",
          "De database werd trager"
        ],
        "why": "Naarmate de array volloopt met 1'en, vinden meer lookups al hun bits gezet door andere items. Dimensioneer het filter op het verwachte aantal, of bouw het groter opnieuw op."
      }
    ]
  }
});
