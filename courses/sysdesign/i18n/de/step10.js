// Deutsch: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "polling-vs-push": {
    "title": "Polling, Long Polling, WebSockets",
    "summary": "Eine Chat-App muss Bens Nachricht auf Anas Handy zeigen; vergleiche: alle 2 s fragen, in der Leitung warten und einen Socket offen halten.",
    "nodes": {
      "ana": { "label": "Anas Handy", "sub": "Chat offen" },
      "srv": { "label": "Chat-Server", "sub": "hält neue Nachrichten" },
      "ben": { "label": "Ben", "sub": "schreibt „bin unterwegs“" },
      "pick": { "label": "Welches?", "sub": "selten: Polling · Feeds: SSE · Chat: WebSocket" }
    },
    "edges": {
      "b-s": "senden",
      "ask": "was Neues?",
      "ans": "nichts",
      "ws": "WebSocket"
    },
    "steps": [
      {
        "title": "Der Server weiß es, das Handy nicht",
        "text": [
          "Ben schickt Ana „bin unterwegs“. Die Nachricht erreicht den Chat-Server. Anas Handy ahnt noch nichts.",
          "Reines HTTP lässt nur den Client fragen. Wie kommen Neuigkeiten also vom Server zum Client? Das ist das <b>Push</b>-Problem."
        ],
        "metrics": [ { "label": "Nutzer online", "value": "1 Mio." } ],
        "flows": [ "Nachr." ]
      },
      {
        "title": "Polling: alle 2 Sekunden fragen",
        "text": [
          "Beim <b>Polling</b> fragt das Handy alle 2 s „gibt’s was Neues?“. Fast jede Antwort lautet „nichts“.",
          "Das sind 30 Requests pro Minute und Nutzer, jeder mit vollen HTTP-Headern, und eine Nachricht wartet trotzdem bis zu 2 s, bis sie gesehen wird."
        ],
        "takeaway": "Polling ist einfach und verschwenderisch.",
        "metrics": [
          { "label": "Requests / min", "value": "30" },
          { "label": "Leer", "value": "29 von 30" },
          { "label": "Verzögerung", "value": "≤ 2 s" }
        ],
        "flows": [ "GET", "leer" ]
      },
      {
        "title": "Long Polling: fragen, dann warten",
        "text": [
          "Beim <b>Long Polling</b> hält der Server den Request offen, bis eine Nachricht kommt oder 30 s vergehen. Bens Nachricht geht sofort raus, dann fragt das Handy erneut.",
          "Viel weniger leere Antworten, aber jede Nachricht kostet weiter einen neuen Request."
        ],
        "labels": { "ask": "gehalten ≤ 30 s", "ans": "Nachr." },
        "metrics": [
          { "label": "Requests / min", "value": "≈ 2" },
          { "label": "Verzögerung", "value": "≈ 0 s" }
        ],
        "flows": [ "GET (gehalten)", "Nachr.", "Nachr." ]
      },
      {
        "title": "WebSocket: eine Leitung, offen gehalten",
        "text": [
          "Ein <b>WebSocket</b> macht aus einer HTTP-Verbindung einen Zwei-Wege-Kanal, der offen bleibt. Jede Seite kann jederzeit einen kleinen Frame senden.",
          "Bens Nachricht wird an Ana gepusht, sobald sie ankommt, ganz ohne Request."
        ],
        "takeaway": "Push heißt: Die Verbindung ist schon da.",
        "metrics": [
          { "label": "Requests / min", "value": "0" },
          { "label": "Verbindungen", "value": "1" },
          { "label": "Verzögerung", "value": "< 100 ms" }
        ],
        "flows": [ "Nachr.", "bin unterwegs" ]
      },
      {
        "title": "Die Kosten wandern zu offenen Verbindungen",
        "text": [
          "Nichts ist gratis: 1 Mio. Nutzer online heißt 1 Mio. offene Sockets. Jeder belegt Speicher auf einem Server, und diese Server müssen Deploys und Reconnect-Stürme überstehen.",
          "Teams betreiben eigene <b>Connection Gateways</b>, etwa 50k Sockets pro Maschine."
        ],
        "subs": { "srv": "1 Mio. Sockets, 20 Maschinen" },
        "metrics": [
          { "label": "Offene Sockets", "value": "1 Mio." },
          { "label": "Gateway-Maschinen", "value": "20" }
        ],
        "flows": [ "Ping" ]
      },
      {
        "title": "Wähle danach, wie oft etwas passiert",
        "text": [
          "Updates alle paar Minuten: Polling reicht. Nur Server zu Client, etwa ein Live-Ergebnis: <b>Server-Sent Events</b> (SSE) über einfaches HTTP. Zwei-Wege und gesprächig, etwa Chat oder Spiele: WebSocket.",
          "Long Polling bleibt der Fallback, wenn nichts anderes durchkommt."
        ],
        "takeaway": "Wähle den Kanal nach dem Traffic, nicht nach der Mode.",
        "flows": [ "tippt…", "gesehen" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Aktien-Dashboard zeigt Kurse, die sich jede Sekunde ändern; Nutzer senden nie etwas zurück. Welcher Kanal passt am besten?",
        "options": [
          "Polling alle 30 s",
          "Server-Sent Events",
          "Ein WebSocket pro Tab plus Polling als Backup",
          "E-Mail-Benachrichtigungen"
        ],
        "why": "Updates fließen in eine Richtung, vom Server zum Client. SSE streamt sie über einfaches HTTP, einfacher als ein Zwei-Wege-Socket."
      },
      {
        "q": "100.000 Nutzer pollen alle 2 s. Wie viele Requests pro Sekunde treffen ungefähr die Server?",
        "options": [ "2.000", "50.000", "200.000", "100.000" ],
        "why": "Jeder Nutzer sendet 0,5 Requests pro Sekunde, also 100.000 × 0,5 = 50.000 pro Sekunde, die meisten davon leer."
      }
    ]
  },
  "fan-out": {
    "title": "Fan-out on Write vs. on Read",
    "summary": "Bau den Feed jedes Followers beim Schreiben eines Posts oder beim Lesen des Feeds; eine Nutzerin mit 200 Followern und ein Promi mit 30 Mio. brauchen verschiedene Antworten.",
    "nodes": {
      "mia": { "label": "Sara", "sub": "200 Follower" },
      "star": { "label": "Popstar", "sub": "30 Mio. Follower" },
      "post": { "label": "Post-Service", "sub": "speichert, dann Fan-out" },
      "feeds": { "label": "Feed-Cache", "sub": "eine Liste pro Nutzer" },
      "posts": { "label": "Posts-Tabelle", "sub": "jeder Post, einmal" },
      "leo": { "label": "Leo", "sub": "folgt 300" }
    },
    "edges": {
      "m-p": "Post",
      "p-f": "ID pushen",
      "p-d": "speichern",
      "f-l": "Feed",
      "s-p": "Post",
      "d-l": "beim Lesen mischen"
    },
    "steps": [
      {
        "title": "Ein Feed muss schnell öffnen",
        "text": [
          "Leo folgt 300 Accounts. Öffnet er die App, sollte sein Feed in unter 200 ms erscheinen, neueste Posts zuerst.",
          "Sara, eine der Personen, denen er folgt, hat gerade ein Foto gepostet. Jeder Post wird einmal in der Posts-Tabelle gespeichert."
        ],
        "metrics": [
          { "label": "Feed-Ziel", "value": "< 200 ms" },
          { "label": "Leo folgt", "value": "300" }
        ],
        "flows": [ "Foto", "Foto" ]
      },
      {
        "title": "Fan-out on Write",
        "text": [
          "Bei <b>Fan-out on Write</b> schiebt der Post-Service die ID des neuen Posts sofort in die Feed-Liste jedes von Saras 200 Followern.",
          "Das ist Mehrarbeit beim Schreiben, einmal erledigt, im Hintergrund."
        ],
        "subs": { "feeds": "Saras ID in 200 Listen" },
        "metrics": [ { "label": "Writes pro Post", "value": "200" } ],
        "flows": [ "Foto", "ID" ]
      },
      {
        "title": "Lesen ist ein einziger Lookup",
        "text": [
          "Wenn Leo die App öffnet, ist sein Feed schon gebaut. Der Server liest eine Liste aus dem Cache und gibt sie zurück.",
          "Gelesen wird viel öfter als gepostet, also lohnt es sich, die Arbeit auf den Schreibzeitpunkt zu verlegen."
        ],
        "takeaway": "Berechne vorab, was oft gelesen wird.",
        "metrics": [ { "label": "Feed laden", "value": "≈ 5 ms" } ],
        "flows": [ "Top 50" ]
      },
      {
        "title": "Dann postet ein Promi",
        "text": [
          "Ein Popstar mit 30 Mio. Followern postet. Fan-out on Write heißt jetzt 30 Mio. Listen-Updates für einen Post.",
          "Das dauert Minuten, flutet den Cache, und Fans sehen es spät. Das ist das <b>Promi-Problem</b>."
        ],
        "subs": { "feeds": "30 Mio. Listen zu aktualisieren" },
        "metrics": [
          { "label": "Writes pro Post", "value": "30 Mio." },
          { "label": "Letzter Fan sieht es", "value": "≈ 4 Min" }
        ],
        "flows": [ "Post", "ID" ]
      },
      {
        "title": "Fan-out on Read für die wenigen",
        "text": [
          "Für Accounts über einem Schwellenwert, etwa 100k Follower, entfällt das Fan-out. Der Post wird einmal gespeichert.",
          "Öffnet Leo seinen Feed, holt der Server die neuesten Posts der wenigen Promis, denen er folgt, und mischt sie ein. Das ist <b>Fan-out on Read</b>."
        ],
        "subs": { "feeds": "nur normale Nutzer" },
        "metrics": [
          { "label": "Writes pro Post", "value": "1" },
          { "label": "Extra-Read", "value": "+15 ms" }
        ],
        "flows": [ "Post", "Post", "3 Stars" ]
      },
      {
        "title": "Der hybride Feed",
        "text": [
          "Leos Feed ist jetzt seine vorberechnete Liste plus ein kleines Einmischen von Promi-Posts beim Lesen. Normale Nutzer bekommen günstige Reads; Promis günstige Writes.",
          "Dieses <b>Hybridmodell</b> betreiben große soziale Netzwerke tatsächlich."
        ],
        "takeaway": "Push für die meisten, Pull für die wenigen Berühmten.",
        "metrics": [ { "label": "Feed laden", "value": "≈ 20 ms" } ],
        "flows": [ "Liste", "Stars" ]
      }
    ],
    "quiz": [
      {
        "q": "Eine Team-Chat-App: Jeder Channel hat höchstens 50 Mitglieder, und Nachrichten werden oft gelesen. Welcher Ansatz passt?",
        "options": [
          "Fan-out on Read für jeden Channel",
          "Fan-out on Write in die Liste jedes Mitglieds",
          "Hybrid mit Promi-Schwellenwert",
          "Kein Feed: Mitglieder pollen die Datenbank"
        ],
        "why": "Kleine, begrenzte Zielgruppen machen Fan-out beim Schreiben günstig, und jeder Read wird ein einziger Lookup."
      },
      {
        "q": "Warum nutzen Promi-Posts Fan-out on Read?",
        "options": [
          "Promis posten öfter als andere",
          "Ein Post würde Millionen Feed-Writes auslösen",
          "Ihre Follower sind meist inaktiv",
          "Ihre Posts sind größer"
        ],
        "why": "Die Kosten beim Schreiben wachsen mit der Followerzahl. Über einem Schwellenwert ist es günstiger, ihre Posts beim Lesen eines Followers einzumischen."
      }
    ]
  }
});
