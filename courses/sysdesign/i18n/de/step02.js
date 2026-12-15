// Deutsch: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "lb-algorithms": {
    "title": "Die Last verteilen",
    "summary": "Ein Load Balancer verteilt Requests auf drei Server; Round-Robin klappt, bis ein Server an langsamen Reports hängen bleibt, und Least Connections behebt das.",
    "nodes": {
      "users": { "label": "Nutzer", "sub": "900 Requests/s" },
      "lb": { "label": "Load Balancer", "sub": "eine Adresse" },
      "s1": { "label": "Server 1", "sub": "frei" },
      "s2": { "label": "Server 2", "sub": "frei" },
      "s3": { "label": "Server 3", "sub": "frei" }
    },
    "edges": { "u-l": "Requests" },
    "steps": [
      {
        "title": "Drei Server hinter einer Adresse",
        "text": [
          "Ein Server kommt nicht mehr hinterher, also betreibst du drei gleiche Kopien. Nutzer rufen weiter eine Adresse auf: den <b>Load Balancer</b>.",
          "Er empfängt jeden Request und wählt einen Server dafür."
        ],
        "metrics": [
          { "label": "Traffic", "value": "900 / s" },
          { "label": "Server", "value": "3" }
        ],
        "flows": [ "Req", null, null, null ]
      },
      {
        "title": "Round-Robin: der Reihe nach",
        "text": [
          "Die einfachste Regel ist <b>Round-Robin</b>: Request 1 an Server 1, Request 2 an Server 2, Request 3 an Server 3, dann von vorn.",
          "Wenn jeder Request etwa gleich viel kostet, bekommt jeder Server ein faires Drittel."
        ],
        "subs": {
          "lb": "Round-Robin",
          "s1": "300/s · CPU 40%",
          "s2": "300/s · CPU 40%",
          "s3": "300/s · CPU 40%"
        },
        "metrics": [ { "label": "Pro Server", "value": "300 / s" } ],
        "flows": [ "1", "2", "3" ]
      },
      {
        "title": "Nicht jeder Request kostet gleich viel",
        "text": [
          "Manche Requests bauen einen Verkaufsreport und dauern 5 Sekunden; die meisten dauern 20 ms. Ein paar Reports stauen sich auf Server 2.",
          "Round-Robin zählt Runden, nicht <b>Arbeit</b>, also gibt es Server 2 weiter sein Drittel neuer Requests, während er untergeht."
        ],
        "subs": {
          "s1": "3 offen · CPU 35%",
          "s2": "12 offen · CPU 98%",
          "s3": "4 offen · CPU 40%"
        },
        "metrics": [ { "label": "p99 (Langsamste 1%)", "value": "4 s" } ],
        "flows": [ "Report", "nächste Runde", null, null ]
      },
      {
        "title": "Least Connections: den am wenigsten beschäftigten wählen",
        "text": [
          "Bei <b>Least Connections</b> verfolgt der Load Balancer, an wie vielen Requests jeder Server noch arbeitet, und schickt den nächsten an den mit der kleinsten Zahl.",
          "Server 2 bekommt nichts Neues, bis er aufgeholt hat."
        ],
        "takeaway": "Round-Robin zählt Runden; Least Connections zählt laufende Arbeit.",
        "subs": { "lb": "Least Connections" },
        "metrics": [ { "label": "p99 (Langsamste 1%)", "value": "400 ms" } ],
        "flows": [ "nächster", "nächster", null ],
        "callout": "offen: s1 3 · s2 12 · s3 4"
      },
      {
        "title": "Server 2 holt auf und ist wieder dabei",
        "text": [
          "Die Reports sind fertig, die Zahl von Server 2 sinkt, und er bekommt wieder Requests. Die Regel <b>passt sich</b> von selbst an.",
          "Nimm Round-Robin, wenn Requests gleich viel kosten; nimm Least Connections, wenn sie stark schwanken."
        ],
        "takeaway": "Wähle den Algorithmus danach, wie stark sich die Kosten der Requests unterscheiden.",
        "subs": {
          "s1": "4 offen · CPU 45%",
          "s2": "3 offen · CPU 40%",
          "s3": "4 offen · CPU 45%"
        },
        "metrics": [
          { "label": "p99 (Langsamste 1%)", "value": "350 ms" },
          { "label": "Auslastung", "value": "gleichmäßig" }
        ],
        "flows": [ "nächster", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Video-Transcoding-Service bekommt Jobs, die von 2 Sekunden bis 10 Minuten dauern. Welche Load-Balancing-Regel passt am besten?",
        "options": [ "Round-Robin", "Least Connections", "Zufällig", "Immer der erste Server" ],
        "why": "Wenn die Kosten der Jobs stark schwanken, verhindert das Senden an den Server mit den wenigsten laufenden Jobs, dass sich lange Jobs auf einer Maschine stapeln."
      },
      {
        "q": "Warum funktioniert Round-Robin gut für eine einfache Read-only-API, bei der jeder Call ~10 ms dauert?",
        "options": [
          "Weil sich gleich teure Requests gleichmäßig verteilen, wenn die Server einfach abwechseln",
          "Weil Round-Robin die CPU jedes Servers kennt",
          "Weil es jeden Nutzer an denselben Server schickt"
        ],
        "why": "Round-Robin ignoriert die Last; das ist in Ordnung, wenn jeder Request etwa gleich viel kostet, denn gleiche Runden bedeuten gleiche Arbeit."
      }
    ]
  },
  "health-checks": {
    "title": "Health Checks werfen tote Server raus",
    "summary": "Ein Load Balancer pingt jeden Server alle 5 Sekunden an; ein Server, der 3 Checks hintereinander verpasst, bekommt keinen Traffic mehr, bis er wieder gesund ist.",
    "nodes": {
      "users": { "label": "Nutzer", "sub": "stetiger Traffic" },
      "lb": { "label": "Load Balancer", "sub": "prüft alle 5 s" },
      "s1": { "label": "Server 1", "sub": "gesund" },
      "s2": { "label": "Server 2", "sub": "gesund" },
      "s3": { "label": "Server 3", "sub": "gesund" },
      "rule": { "label": "Regel", "sub": "3 Fehlschläge → raus · 2 OK → wieder rein" }
    },
    "edges": { "u-l": "Requests", "h-2": "/health" },
    "steps": [
      {
        "title": "Was, wenn ein Server stirbt?",
        "text": [
          "Ein Load Balancer verteilt Requests auf drei Server. Aber Server stürzen ab, haben keinen Speicher mehr oder hängen.",
          "Ein Load Balancer, der nie prüft, ist <b>blind</b>: Er schickt weiter ein Drittel aller Nutzer an eine tote Maschine."
        ],
        "metrics": [ { "label": "Gesund", "value": "3 / 3" } ],
        "flows": [ "Req", null, null, null ]
      },
      {
        "title": "Ping alle 5 Sekunden",
        "text": [
          "Alle 5 Sekunden ruft der Load Balancer <code>/health</code> auf jedem Server auf. Ein schnelles „200 OK“ heißt: lebt und ist bereit.",
          "Dieser regelmäßige <b>Health Check</b> ist ein Heartbeat: Stille bedeutet Ärger."
        ],
        "metrics": [ { "label": "Check alle", "value": "5 s" } ],
        "flows": [ "Ping", "200 OK", null, null, null, null ]
      },
      {
        "title": "Server 2 antwortet nicht mehr",
        "text": [
          "Server 2 geht der Speicher aus. Seine Checks laufen in den Timeout: ein Fehlschlag, zwei, drei. Eine langsame Antwort reicht nicht zum Handeln; drei hintereinander überschreiten den <b>Schwellenwert</b>.",
          "Währenddessen scheitert sein Anteil an Nutzer-Requests."
        ],
        "subs": { "s2": "keine Antwort · 3 Fehlschläge" },
        "metrics": [
          { "label": "Zeit bis erkannt", "value": "15 s" },
          { "label": "Fehlgeschlagen", "value": "1 von 3" }
        ],
        "flows": [ "Ping", "Req" ],
        "callout": "Timeout, Timeout, Timeout"
      },
      {
        "title": "Aus der Rotation",
        "text": [
          "Der Load Balancer markiert Server 2 als ungesund und nimmt ihn <b>aus der Rotation</b>. Alle neuen Requests gehen an Server 1 und 3.",
          "Im Hintergrund pingt er Server 2 weiter an und wartet auf seine Rückkehr."
        ],
        "takeaway": "Nutzer sehen keine Fehler mehr, sobald der tote Server aus der Rotation ist.",
        "subs": { "s2": "aus der Rotation" },
        "metrics": [
          { "label": "Gesund", "value": "2 / 3" },
          { "label": "Fehlgeschlagen", "value": "0" }
        ],
        "flows": [ "Req", null, null, "Ping" ]
      },
      {
        "title": "Zurück, wenn gesund",
        "text": [
          "Server 2 startet neu und besteht zwei Checks hintereinander. Der Load Balancer nimmt ihn wieder auf, und der Traffic <b>erholt sich</b> auf drei Server, ohne dass um 3 Uhr nachts jemand geweckt wird."
        ],
        "takeaway": "Prüfe oft, handle nach ein paar Fehlschlägen, und lass gesunde Server von selbst zurückkehren.",
        "subs": { "s2": "wieder gesund" },
        "metrics": [ { "label": "Gesund", "value": "3 / 3" } ],
        "flows": [ "200 OK", "Req", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Checks laufen alle 10 s, und ein Server fliegt nach 3 Fehlschlägen raus. Wie lange können Nutzer ungefähr einen toten Server treffen?",
        "options": [
          "Etwa 1 Sekunde",
          "Etwa 30 Sekunden",
          "Etwa 10 Minuten",
          "Nie: Das Entfernen passiert sofort"
        ],
        "why": "Erkennungszeit ≈ Check-Intervall × nötige Fehlschläge: 10 s × 3 = 30 s."
      },
      {
        "q": "Warum einen Server nicht schon nach einem einzigen verpassten Check entfernen?",
        "options": [
          "Das würde zu viel Bandbreite verbrauchen",
          "Eine langsame Antwort kann ein Ausrutscher sein; bei einem Fehlschlag zu entfernen lässt Server ständig rein und raus springen",
          "Load Balancer können nur bis drei zählen"
        ],
        "why": "Ein Schwellenwert von ein paar Fehlschlägen filtert kurze Aussetzer heraus, damit gesunde Server nicht wegen einer langsamen Antwort rausfliegen."
      }
    ]
  },
  "api-gateway": {
    "title": "Eine Eingangstür: das API Gateway",
    "summary": "Eine mobile App ruft drei Services auf; ein API Gateway prüft Logins, begrenzt Missbrauch und routet jeden Call an einer Stelle, damit die Services einfach bleiben.",
    "nodes": {
      "app": { "label": "Mobile App", "sub": "eins von 2 Mio. Handys" },
      "gw": { "label": "API Gateway", "sub": "api.shop.com", "tag": "Gateway" },
      "users": { "label": "Users-Service", "sub": "Auth · Limits · Logik" },
      "orders": { "label": "Orders-Service", "sub": "Auth · Limits · Logik" },
      "pay": { "label": "Payments-Service", "sub": "Auth · Limits · Logik" }
    },
    "edges": {
      "a-g": "HTTPS",
      "g-u": "/users",
      "g-o": "/orders",
      "g-p": "/payments"
    },
    "steps": [
      {
        "title": "Drei Services, drei Eingangstüren",
        "text": [
          "Eine Shopping-App spricht mit drei Backend-Services. Jeder ist aus dem Internet erreichbar, also muss jeder Logins prüfen, Missbrauch blocken und Calls loggen.",
          "Das ist derselbe <b>querschnittliche</b> Code, dreimal geschrieben, auf drei leicht verschiedene Arten."
        ],
        "metrics": [
          { "label": "Kopien Auth-Code", "value": "3" },
          { "label": "Öffentliche Adressen", "value": "3" }
        ],
        "flows": [ "Call", "Call", "Call" ]
      },
      {
        "title": "Eine Tür davorsetzen",
        "text": [
          "Ein <b>API Gateway</b> wird die einzige öffentliche Adresse. Jeder Call der App geht zuerst hindurch.",
          "Die Services ziehen dahinter ins private Netzwerk und behalten nur ihre eigene Geschäftslogik."
        ],
        "subs": { "users": "nur Logik", "orders": "nur Logik", "pay": "nur Logik" },
        "metrics": [
          { "label": "Kopien Auth-Code", "value": "1" },
          { "label": "Öffentliche Adressen", "value": "1" }
        ],
        "flows": [ "GET /orders", "GET /orders" ]
      },
      {
        "title": "Login einmal prüfen",
        "text": [
          "Ein Call kommt mit abgelaufenem Token. Das Gateway prüft ihn und antwortet sofort mit „401“: Das ist <b>Authentifizierung</b> am Rand.",
          "Der Orders-Service sieht den schlechten Call nie und braucht keinen eigenen Login-Code."
        ],
        "flows": [ "alter Token", "401" ],
        "callout": "401: Token abgelaufen"
      },
      {
        "title": "Begrenzen, wie schnell ein Client rufen darf",
        "text": [
          "Eine fehlerhafte App-Version wiederholt in einer Schleife, 500 Calls pro Minute. Das Gateway erlaubt 100 pro Minute und Nutzer und weist den Rest ab. Das ist ein <b>Rate Limit</b>.",
          "Die Services bleiben ruhig, egal was ein Client tut."
        ],
        "metrics": [
          { "label": "Limit", "value": "100 / min" },
          { "label": "Geblockt", "value": "400 / min" }
        ],
        "flows": [ "Call #101", "429", "Call #7" ],
        "callout": "429: über 100 Calls/min"
      },
      {
        "title": "Jeden Pfad an seinen Service routen",
        "text": [
          "Gültige Calls werden nach Pfad weitergeleitet: <code>/users</code>, <code>/orders</code>, <code>/payments</code>. Diese <b>Routing</b>-Tabelle liegt an einer Stelle, also kannst du einen Service aufteilen oder verschieben, ohne die App zu ändern."
        ],
        "takeaway": "Eine Eingangstür erledigt Auth, Limits und Routing einmal; Services behalten nur ihre eigene Logik.",
        "flows": [ "Calls", null, null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Dein Team fügt einen vierten Service hinzu, „reviews“. Mit einem API Gateway: Was muss sich in der mobilen App ändern?",
        "options": [
          "Sie braucht die Adresse des neuen Service und einen eigenen Login-Flow",
          "Nichts Neues: Sie ruft /reviews unter derselben Gateway-Adresse auf",
          "Sie muss neu geschrieben werden, um mit vier Servern zu sprechen"
        ],
        "why": "Clients kennen nur das Gateway; eine neue Route dort macht den neuen Service erreichbar, ohne neue Adressen oder Auth-Code in der App."
      },
      {
        "q": "Welche Aufgabe gehört NICHT in ein API Gateway?",
        "options": [
          "Access Tokens prüfen",
          "Rate Limiting pro Nutzer",
          "/orders an den Orders-Service routen",
          "Die Steuer einer Bestellung berechnen"
        ],
        "why": "Gateways erledigen querschnittliche Aufgaben; Geschäftsregeln wie Steuern bleiben in dem Service, dem sie gehören."
      }
    ]
  }
});
