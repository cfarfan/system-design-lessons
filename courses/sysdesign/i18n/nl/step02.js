// Nederlands: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "lb-algorithms": {
    "title": "De load verdelen",
    "summary": "Een load balancer verdeelt requests over drie servers; round-robin werkt tot één server vastloopt op trage rapporten, en least connections lost dat op.",
    "nodes": {
      "users": {
        "label": "Gebruikers",
        "sub": "900 requests/s"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "één adres"
      },
      "s1": {
        "label": "Server 1",
        "sub": "idle"
      },
      "s2": {
        "label": "Server 2",
        "sub": "idle"
      },
      "s3": {
        "label": "Server 3",
        "sub": "idle"
      }
    },
    "edges": {
      "u-l": "requests"
    },
    "steps": [
      {
        "title": "Drie servers achter één adres",
        "text": [
          "Eén server kan het niet meer bijhouden, dus draai je drie identieke kopieën. Gebruikers bellen nog steeds één adres: de <b>load balancer</b>.",
          "Die ontvangt elke request en kiest er een server voor."
        ],
        "metrics": [
          {
            "label": "Verkeer",
            "value": "900 / s"
          },
          {
            "label": "Servers",
            "value": "3"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          null
        ]
      },
      {
        "title": "Round-robin: om de beurt",
        "text": [
          "De simpelste regel is <b>round-robin</b>: request 1 naar server 1, request 2 naar server 2, request 3 naar server 3, en dan opnieuw.",
          "Als elke request ongeveer even veel kost, krijgt elke server een eerlijk derde."
        ],
        "subs": {
          "lb": "round-robin",
          "s1": "300/s · CPU 40%",
          "s2": "300/s · CPU 40%",
          "s3": "300/s · CPU 40%"
        },
        "metrics": [
          {
            "label": "Per server",
            "value": "300 / s"
          }
        ],
        "flows": [
          "1",
          "2",
          "3"
        ]
      },
      {
        "title": "Niet elke request kost evenveel",
        "text": [
          "Sommige requests bouwen een verkooprapport en duren 5 seconden; de meeste duren 20 ms. Een paar rapporten stapelen zich op bij server 2.",
          "Round-robin telt beurten, geen <b>werk</b>, dus server 2 blijft zijn derde van de nieuwe requests krijgen terwijl hij verzuipt."
        ],
        "subs": {
          "s1": "3 open · CPU 35%",
          "s2": "12 open · CPU 98%",
          "s3": "4 open · CPU 40%"
        },
        "metrics": [
          {
            "label": "p99 (Traagste 1%)",
            "value": "4 s"
          }
        ],
        "flows": [
          "rapport",
          "volgende",
          null,
          null
        ]
      },
      {
        "title": "Least connections: kies de minst drukke",
        "text": [
          "Met <b>least connections</b> houdt de load balancer bij aan hoeveel requests elke server nog werkt, en stuurt de volgende naar de laagste.",
          "Server 2 krijgt niets nieuws tot hij is bijgebeend."
        ],
        "takeaway": "Round-robin telt beurten; least connections telt lopend werk.",
        "subs": {
          "lb": "least connections"
        },
        "metrics": [
          {
            "label": "p99 (Traagste 1%)",
            "value": "400 ms"
          }
        ],
        "flows": [
          "volgende",
          "volgende",
          null
        ],
        "callout": "nu open: s1 3 · s2 12 · s3 4"
      },
      {
        "title": "Server 2 haalt in en doet weer mee",
        "text": [
          "De rapporten zijn klaar, de teller van server 2 daalt, en hij krijgt weer requests. De regel <b>past zich</b> vanzelf aan.",
          "Gebruik round-robin als requests evenveel kosten; least connections als ze sterk verschillen."
        ],
        "takeaway": "Kies het algoritme op hoeveel de kosten van requests verschillen.",
        "subs": {
          "s1": "4 open · CPU 45%",
          "s2": "3 open · CPU 40%",
          "s3": "4 open · CPU 45%"
        },
        "metrics": [
          {
            "label": "p99 (Traagste 1%)",
            "value": "350 ms"
          },
          {
            "label": "Servers bezet",
            "value": "gelijk"
          }
        ],
        "flows": [
          "volgende",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Een video-transcodingservice krijgt jobs die 2 seconden tot 10 minuten duren. Welke load-balancingregel past het best?",
        "options": [
          "Round-robin",
          "Least connections",
          "Willekeurig",
          "Altijd de eerste server"
        ],
        "why": "Als jobs sterk verschillen in kosten, voorkomt werk naar de server met de minste lopende jobs sturen dat lange jobs zich op één machine opstapelen."
      },
      {
        "q": "Waarom werkt round-robin goed voor een simpele read-only API waar elke call ~10 ms duurt?",
        "options": [
          "Omdat requests met gelijke kosten gelijk verdeeld raken als servers om de beurt gaan",
          "Omdat round-robin de CPU van elke server kent",
          "Omdat het elke gebruiker naar dezelfde server stuurt"
        ],
        "why": "Round-robin negeert de load; dat is prima als elke request ongeveer evenveel kost, want gelijke beurten betekenen gelijk werk."
      }
    ]
  },
  "health-checks": {
    "title": "Health checks schrappen dode servers",
    "summary": "Een load balancer pingt elke server om de 5 seconden; een server die 3 checks op rij mist krijgt geen verkeer meer tot hij weer gezond is.",
    "nodes": {
      "users": {
        "label": "Gebruikers",
        "sub": "constant verkeer"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "checkt elke 5 s"
      },
      "s1": {
        "label": "Server 1",
        "sub": "gezond"
      },
      "s2": {
        "label": "Server 2",
        "sub": "gezond"
      },
      "s3": {
        "label": "Server 3",
        "sub": "gezond"
      },
      "rule": {
        "label": "Regel",
        "sub": "3 missers → eruit · 2 keer OK → terug"
      }
    },
    "edges": {
      "u-l": "requests",
      "h-2": "/health"
    },
    "steps": [
      {
        "title": "Wat als een server sterft?",
        "text": [
          "Een load balancer verdeelt requests over drie servers. Maar servers crashen, raken zonder geheugen of hangen.",
          "Een load balancer die nooit checkt is <b>blind</b>: hij blijft een derde van alle gebruikers naar een dode machine sturen."
        ],
        "metrics": [
          {
            "label": "Gezond",
            "value": "3 / 3"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          null
        ]
      },
      {
        "title": "Ping om de 5 seconden",
        "text": [
          "Om de 5 seconden roept de load balancer <code>/health</code> aan op elke server. Een snelle \"200 OK\" betekent levend en klaar.",
          "Deze regelmatige <b>health check</b> is een hartslag: stilte betekent problemen."
        ],
        "metrics": [
          {
            "label": "Check elke",
            "value": "5 s"
          }
        ],
        "flows": [
          "ping",
          "200 OK",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Server 2 antwoordt niet meer",
        "text": [
          "Server 2 raakt zonder geheugen. Zijn checks lopen in een timeout: één misser, twee, drie. Eén traag antwoord is geen reden om in te grijpen; drie op rij overschrijdt de <b>drempel</b>.",
          "Intussen mislukt zijn deel van de requests."
        ],
        "subs": {
          "s2": "geen antwoord · 3 missers"
        },
        "metrics": [
          {
            "label": "Detectietijd",
            "value": "15 s"
          },
          {
            "label": "Mislukte requests",
            "value": "1 op 3"
          }
        ],
        "flows": [
          "ping",
          "req"
        ],
        "callout": "time-out, time-out, time-out"
      },
      {
        "title": "Uit de rotatie",
        "text": [
          "De load balancer markeert server 2 als ongezond en haalt hem <b>uit de rotatie</b>. Alle nieuwe requests gaan naar server 1 en 3.",
          "Op de achtergrond blijft hij server 2 pingen, wachtend tot die terugkomt."
        ],
        "takeaway": "Gebruikers zien geen fouten meer zodra de dode server uit de rotatie is.",
        "subs": {
          "s2": "uit rotatie"
        },
        "metrics": [
          {
            "label": "Gezond",
            "value": "2 / 3"
          },
          {
            "label": "Mislukte requests",
            "value": "0"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          "ping"
        ]
      },
      {
        "title": "Terug als hij gezond is",
        "text": [
          "Server 2 herstart en slaagt voor twee checks op rij. De load balancer zet hem terug en het verkeer <b>herstelt</b> naar drie servers, zonder dat iemand om 3 uur 's nachts een engineer oppiept."
        ],
        "takeaway": "Check vaak, grijp in na een paar missers, en laat gezonde servers vanzelf terugkomen.",
        "subs": {
          "s2": "weer gezond"
        },
        "metrics": [
          {
            "label": "Gezond",
            "value": "3 / 3"
          }
        ],
        "flows": [
          "200 OK",
          "req",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Checks draaien om de 10 s en een server wordt verwijderd na 3 missers. Hoe lang kunnen gebruikers ongeveer een dode server raken?",
        "options": [
          "Ongeveer 1 seconde",
          "Ongeveer 30 seconden",
          "Ongeveer 10 minuten",
          "Nooit: verwijderen gaat direct"
        ],
        "why": "Detectietijd ≈ check-interval × benodigde missers: 10 s × 3 = 30 s."
      },
      {
        "q": "Waarom een server niet na één gemiste check verwijderen?",
        "options": [
          "Dat zou te veel bandbreedte kosten",
          "Eén traag antwoord kan een hapering zijn; bij één misser verwijderen laat servers in en uit flappen",
          "Load balancers kunnen maar tot drie tellen"
        ],
        "why": "Een drempel van een paar missers filtert korte haperingen, zodat gezonde servers niet door één traag antwoord worden weggestuurd."
      }
    ]
  },
  "api-gateway": {
    "title": "Eén voordeur: de API gateway",
    "summary": "Een mobiele app roept drie services aan; een API gateway checkt logins, beperkt misbruik en routeert elke call op één plek, zodat de services simpel blijven.",
    "nodes": {
      "app": {
        "label": "Mobiele app",
        "sub": "een van 2M telefoons"
      },
      "gw": {
        "label": "API gateway",
        "sub": "api.shop.com",
        "tag": "gateway"
      },
      "users": {
        "label": "Users-service",
        "sub": "auth · limits · logica"
      },
      "orders": {
        "label": "Orders-service",
        "sub": "auth · limits · logica"
      },
      "pay": {
        "label": "Payments-service",
        "sub": "auth · limits · logica"
      }
    },
    "edges": {
      "a-g": "HTTPS",
      "g-u": "/users",
      "g-o": "/orders",
      "g-p": "/payments"
    },
    "steps": [
      {
        "title": "Drie services, drie voordeuren",
        "text": [
          "Een shopping-app praat met drie backendservices. Elke service staat open voor het internet, dus elke moet logins checken, misbruikers blokkeren en calls loggen.",
          "Dat is dezelfde <b>cross-cutting</b> code, drie keer geschreven, op drie net iets andere manieren."
        ],
        "metrics": [
          {
            "label": "Kopieën auth-code",
            "value": "3"
          },
          {
            "label": "Publieke adressen",
            "value": "3"
          }
        ],
        "flows": [
          "call",
          "call",
          "call"
        ]
      },
      {
        "title": "Zet één deur ervoor",
        "text": [
          "Een <b>API gateway</b> wordt het enige publieke adres. Elke call van de app gaat er eerst doorheen.",
          "De services verhuizen erachter, naar het privénetwerk, en houden alleen hun eigen businesslogica."
        ],
        "subs": {
          "users": "alleen logica",
          "orders": "alleen logica",
          "pay": "alleen logica"
        },
        "metrics": [
          {
            "label": "Kopieën auth-code",
            "value": "1"
          },
          {
            "label": "Publieke adressen",
            "value": "1"
          }
        ],
        "flows": [
          "GET /orders",
          "GET /orders"
        ]
      },
      {
        "title": "Check de login één keer",
        "text": [
          "Er komt een call binnen met een verlopen token. De gateway checkt hem en antwoordt meteen \"401\": dit is <b>authenticatie</b> aan de rand.",
          "De orders-service ziet de foute call nooit en heeft geen eigen logincode nodig."
        ],
        "flows": [
          "oud token",
          "401"
        ],
        "callout": "401: token verlopen"
      },
      {
        "title": "Begrens hoe snel één client mag bellen",
        "text": [
          "Een buggy appversie doet retries in een lus, 500 calls per minuut. De gateway staat 100 per minuut per gebruiker toe en weigert de rest. Dat is een <b>rate limit</b>.",
          "De services blijven rustig, wat één client ook doet."
        ],
        "metrics": [
          {
            "label": "Limiet",
            "value": "100 / min"
          },
          {
            "label": "Calls geblokkeerd",
            "value": "400 / min"
          }
        ],
        "flows": [
          "call #101",
          "429",
          "call #7"
        ],
        "callout": "429: meer dan 100 calls/min"
      },
      {
        "title": "Routeer elk pad naar zijn service",
        "text": [
          "Geldige calls worden doorgestuurd op pad: <code>/users</code>, <code>/orders</code>, <code>/payments</code>. Deze <b>routing</b>-tabel staat op één plek, dus je kunt een service splitsen of verhuizen zonder de app te wijzigen."
        ],
        "takeaway": "Eén voordeur doet auth, limits en routing één keer; services houden alleen hun eigen logica.",
        "flows": [
          "calls",
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Je team voegt een vierde service toe, \"reviews\". Met een API gateway, wat moet er veranderen in de mobiele app?",
        "options": [
          "Hij heeft het adres van de nieuwe service en een eigen loginflow nodig",
          "Niets nieuws: hij roept /reviews aan op hetzelfde gateway-adres",
          "Hij moet herschreven worden om met vier servers te praten"
        ],
        "why": "Clients kennen alleen de gateway; een route daar toevoegen ontsluit de nieuwe service zonder nieuwe adressen of auth-code in de app."
      },
      {
        "q": "Welke taak hoort NIET in een API gateway?",
        "options": [
          "Access tokens checken",
          "Rate limiting per gebruiker",
          "/orders routeren naar de orders-service",
          "De btw van een order berekenen"
        ],
        "why": "Gateways regelen cross-cutting zaken; businessregels zoals belasting blijven in de service die ze bezit."
      }
    ]
  }
});
