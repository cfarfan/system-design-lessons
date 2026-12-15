// Deutsch: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-tinyurl": {
    "title": "TinyURL entwerfen",
    "summary": "Baue einen Link-Kürzer für 100 Mio. neue Links pro Monat: Base62-IDs, ein Key-Value Store, ein Cache und der richtige Redirect.",
    "nodes": {
      "user": { "label": "Browser", "sub": "fügt lange URL ein" },
      "api": { "label": "URL-Service", "sub": "stateless, 6 Maschinen" },
      "est": { "label": "Überschlag", "sub": "≈ 40 Writes/s · ≈ 4.000 Reads/s" },
      "ids": { "label": "ID-Service", "sub": "Blöcke à 1.000 IDs" },
      "kv": { "label": "Key-Value Store", "sub": "Code → lange URL" },
      "cache": { "label": "Cache", "sub": "heiße Codes" }
    },
    "edges": {
      "u-a": "lange URL",
      "a-u": "kurze URL",
      "i-a": "ID-Bereich",
      "a-k": "put",
      "a-c": "get"
    },
    "steps": [
      {
        "title": "Erst Anforderungen und Zahlen",
        "text": [
          "Nutzer fügen eine lange URL ein und bekommen eine kurze; wer darauf klickt, wird weitergeleitet. Rechne mit 100 Mio. neuen Links pro Monat und 100 Klicks pro erstelltem Link.",
          "Das sind etwa 40 Writes und 4.000 Reads pro Sekunde. Ein <b>leselastiges</b> System: Optimiere den Redirect."
        ],
        "metrics": [
          { "label": "Neue Links", "value": "100 Mio. / Monat" },
          { "label": "Read : Write", "value": "100 : 1" }
        ],
        "flows": [ "lange URL" ]
      },
      {
        "title": "Ein kurzer Code aus einem Zähler",
        "text": [
          "Nimm eine eindeutige Zahl und schreib sie in <b>Base62</b> (0–9, a–z, A–Z). Sieben Zeichen ergeben 62⁷ ≈ 3,5 Billionen Codes, genug für 2.900 Jahre bei diesem Tempo.",
          "Ein ID-Service gibt jedem Server einen Block von 1.000 Zahlen, also kollidieren Server nie und fragen selten."
        ],
        "takeaway": "Zähler + Base62: kurz, eindeutig, keine Kollisionsprüfung.",
        "subs": { "ids": "nächste: 125.000.002.000" },
        "metrics": [ { "label": "Code-Raum", "value": "3,5 Billionen" } ],
        "flows": [ "1.000 IDs" ],
        "callout": "125.000.001.234 → \"2crtgwa\""
      },
      {
        "title": "Code → URL in einem Key-Value Store speichern",
        "text": [
          "Jeder Link ist ein Lookup per Key, ohne Joins. Ein <b>Key-Value Store</b> wie DynamoDB oder Cassandra passt und lässt sich leicht nach Code sharden.",
          "Bei ~500 Bytes pro Zeile ist ein Jahr Links etwa 600 GB groß."
        ],
        "metrics": [ { "label": "Speicher / Jahr", "value": "≈ 600 GB" } ],
        "flows": [ "2crtgwa", "tiny.ly/2crtgwa" ]
      },
      {
        "title": "Der Redirect: 301 oder 302",
        "text": [
          "Ein Klick sendet <code>GET /2crtgwa</code>. Der Service schlägt die URL nach und antwortet mit einem Redirect.",
          "Ein <b>301</b> (permanent) wird von Browsern gecacht, spart Last, verbirgt aber wiederholte Klicks. Ein <b>302</b> (temporär) holt jeden Klick zurück, was du für Klick-Analytics willst."
        ],
        "subs": { "user": "klickt den Link" },
        "labels": { "u-a": "Klick", "a-u": "Redirect", "a-k": "get" },
        "metrics": [ { "label": "Reads", "value": "4.000 / s" } ],
        "flows": [ "GET /2crtgwa", "get", "302" ]
      },
      {
        "title": "Heiße Links cachen",
        "text": [
          "Wenige Links bekommen die meisten Klicks: Ein viraler Post kann Millionen in einer Stunde bekommen. Ein <b>Cache</b> wie Redis vor dem Store beantwortet sie aus dem Speicher.",
          "Prüf zuerst den Cache; bei einem Miss lies den Store und fülle den Cache."
        ],
        "subs": { "cache": "20% Codes, 90% Hits" },
        "metrics": [
          { "label": "Cache-Hit-Rate", "value": "90%" },
          { "label": "Redirect", "value": "≈ 5 ms" }
        ],
        "flows": [ "Hit", "Miss" ]
      },
      {
        "title": "Das ganze Design",
        "text": [
          "Zähler-IDs in Base62, ein Key-Value Store, ein Cache für heiße Codes und ein 302 für Analytics. Jedes Teil skaliert für sich.",
          "Sprich im Interview die Zahlen laut aus: Sie begründen jede Wahl."
        ],
        "takeaway": "Erst schätzen; ein leselastiges System steht und fällt mit seinem Cache.",
        "flows": [ "Klick", "Hit", "302" ]
      }
    ],
    "quiz": [
      {
        "q": "Das Marketing will jeden Klick auf jeden Kurzlink zählen. Welchen Redirect-Status sollte der Service liefern?",
        "options": [
          "301, damit Browser ihn cachen",
          "302, damit jeder Klick den Service erreicht",
          "200 mit dem Seiteninhalt",
          "404, bis der Link verifiziert ist"
        ],
        "why": "Ein 301 merkt sich der Browser, also erreichen dich wiederholte Klicks nie. Ein 302 wird so nicht gecacht, also siehst du jeden Klick."
      },
      {
        "q": "Warum bekommt jeder URL-Server einen Block von IDs, statt für jeden neuen Link den ID-Service zu fragen?",
        "options": [
          "Blöcke machen Codes kürzer",
          "Es spart einen Netzwerk-Call pro Link und hält IDs eindeutig",
          "Es lässt zwei Server dieselbe ID sicher wiederverwenden",
          "Blöcke sind für Base62 vorgeschrieben"
        ],
        "why": "Ein Request kauft 1.000 eindeutige Zahlen. Server arbeiten lokal und kollidieren nie, selbst wenn bei einem Absturz ein paar Zahlen verloren gehen."
      }
    ]
  },
  "design-chat": {
    "title": "Eine Chat-App entwerfen",
    "summary": "Ana schickt Ben eine Nachricht, während Ben offline ist: Gateways, ein Message Store, Presence, Push-Benachrichtigungen und Bestätigungen.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "Handy, online" },
      "gwa": { "label": "Gateway A", "sub": "Anas Socket" },
      "chat": { "label": "Chat-Service", "sub": "ordnet und speichert" },
      "store": { "label": "Message Store", "sub": "nach Unterhaltung" },
      "pres": { "label": "Presence", "sub": "Nutzer → Gateway" },
      "ben": { "label": "Ben", "sub": "Handy, offline" },
      "push": { "label": "Push-Service", "sub": "APNs / FCM" },
      "gwb": { "label": "Gateway B", "sub": "Bens Socket" }
    },
    "edges": {
      "a-g": "WebSocket",
      "g-c": "senden",
      "c-s": "anhängen",
      "c-p": "wo ist Ben?",
      "c-n": "benachrichtigen",
      "n-b": "Banner",
      "c-g": "zustellen",
      "g-b": "WebSocket"
    },
    "steps": [
      {
        "title": "Jedes Handy hält einen Socket offen",
        "text": [
          "Anas App öffnet einen WebSocket zu einem <b>Gateway</b>, einem Server, dessen einzige Aufgabe es ist, Verbindungen zu halten. Bei 50 Mio. Nutzern online und ~50k Sockets pro Maschine sind das etwa 1.000 Gateways.",
          "Ana tippt „Essen um 8?“ und drückt auf Senden."
        ],
        "metrics": [
          { "label": "Online", "value": "50 Mio." },
          { "label": "Gateways", "value": "≈ 1.000" }
        ],
        "flows": [ "Essen um 8?", "Nachr." ]
      },
      {
        "title": "Zuerst speichern, vor allem anderen",
        "text": [
          "Der Chat-Service gibt der Nachricht eine <b>Sequenznummer</b> innerhalb der Unterhaltung und hängt sie an den Message Store an, partitioniert nach Unterhaltungs-ID.",
          "Erst dann sieht Ana einen Haken: gesendet. Die Nachricht kann nicht mehr verloren gehen."
        ],
        "subs": { "store": "Ana–Ben: seq 812" },
        "metrics": [ { "label": "Nachrichten / Tag", "value": "20 Mrd." } ],
        "flows": [ "seq 812", "✓ gesendet", "✓" ]
      },
      {
        "title": "Wo ist Ben gerade?",
        "text": [
          "Der <b>Presence</b>-Service hält eine Zuordnung von jedem Nutzer zum Gateway mit seinem Socket, aufgefrischt durch Heartbeats alle 30 s.",
          "Für Ben sagt er: kein Socket, zuletzt gesehen 9:41."
        ],
        "subs": { "pres": "Ben: weg seit 9:41" },
        "flows": [ "Ben?", "offline" ]
      },
      {
        "title": "Offline: benachrichtigen, nicht verwerfen",
        "text": [
          "Die Nachricht wartet im Store als nicht zugestellt. Der Chat-Service bittet den <b>Push-Service</b> von Apple oder Google, ein Banner auf Bens Handy zu zeigen.",
          "Der Push ist nur ein Anstupser; der Store ist die Source of Truth."
        ],
        "takeaway": "Erst speichern, dann pushen.",
        "flows": [ "benachrichtigen", "Ana: Essen…" ]
      },
      {
        "title": "Ben kommt online und synchronisiert",
        "text": [
          "Ben öffnet die App. Sein Handy verbindet sich mit Gateway B und meldet die letzte Sequenznummer, die es hat: 811.",
          "Der Chat-Service schickt alles nach 811 aus dem Store, und Ana bekommt einen zweiten Haken: <b>zugestellt</b>."
        ],
        "subs": { "ben": "Handy, online", "pres": "Ben: Gateway B" },
        "flows": [ "seit 811", "seq 812", "seq 812", "✓✓" ]
      },
      {
        "title": "Lesebestätigungen fließen zurück",
        "text": [
          "Öffnet Ben die Unterhaltung, sendet seine App eine <b>Lesebestätigung</b>: „gelesen bis 812“. Sie nimmt denselben Weg rückwärts, und Anas Haken werden blau.",
          "Bestätigungen sind auch winzige Nachrichten, auf dieselbe Weise gespeichert und zugestellt."
        ],
        "subs": { "ana": "sieht ✓✓ gelesen" },
        "flows": [ "gelesen 812", "gelesen", "gelesen", "gelesen" ]
      },
      {
        "title": "Das ganze Design",
        "text": [
          "Gateways halten Sockets, der Chat-Service ordnet und speichert, Presence weiß, wer wo ist, Push weckt Offline-Handys, und Sequenznummern lassen jedes Gerät aufholen.",
          "Jedes Teil skaliert für sich: Gateways nach Verbindungen, der Store nach Unterhaltungen."
        ],
        "takeaway": "Dauerhafter Store + Sequenznummern = nichts verloren, nichts in falscher Reihenfolge.",
        "flows": [ "Nachr.", "Nachr.", "Nachr.", "Nachr." ]
      }
    ],
    "quiz": [
      {
        "q": "Bens Handy war einen Tag offline. Wie bekommt es jede verpasste Nachricht in der richtigen Reihenfolge?",
        "options": [
          "Der Push-Service spielt alle Benachrichtigungen erneut ab",
          "Es schickt seine letzte Sequenznummer und holt alles danach aus dem Store",
          "Gateway B hat die Nachrichten im Speicher gepuffert",
          "Anas Handy schickt sie erneut, wenn Ben online kommt"
        ],
        "why": "Sequenznummern pro Unterhaltung machen das Aufholen zu „gib mir alles nach N“ aus dem dauerhaften Store."
      },
      {
        "q": "Wann sollte Ana den einzelnen Haken „gesendet“ sehen?",
        "options": [
          "Wenn ihr Handy die Nachricht an das Gateway übergibt",
          "Nachdem die Nachricht in den Message Store geschrieben ist",
          "Wenn Bens Handy sie empfängt",
          "Wenn die Push-Benachrichtigung angezeigt wird"
        ],
        "why": "Gesendet heißt dauerhaft: Ist sie im Store, übersteht sie Abstürze und wird zugestellt. Zugestellt und gelesen kommen später."
      }
    ]
  },
  "design-news-feed": {
    "title": "Einen News Feed entwerfen",
    "summary": "Sara postet ein Foto, und ihre 300 Follower sehen es binnen Sekunden: Post-Service, Queue, Fan-out-Worker, Feed-Cache und Ranking.",
    "nodes": {
      "sara": { "label": "Sara", "sub": "300 Follower" },
      "post": { "label": "Post-Service", "sub": "speichert die Zeile" },
      "blob": { "label": "Object Storage", "sub": "Foto + CDN" },
      "queue": { "label": "Queue", "sub": "Neuer-Post-Events" },
      "work": { "label": "Fan-out-Worker", "sub": "suchen Follower" },
      "cache": { "label": "Feed-Cache", "sub": "Post-IDs pro Nutzer" },
      "feed": { "label": "Feed-Service", "sub": "liest, rankt" },
      "leo": { "label": "Leo", "sub": "ein Follower" }
    },
    "edges": {
      "s-p": "Foto",
      "p-b": "Upload",
      "p-q": "neuer Post",
      "q-w": "Event",
      "w-c": "ID pushen",
      "c-f": "IDs",
      "f-l": "Feed"
    },
    "steps": [
      {
        "title": "Sara postet ein Foto",
        "text": [
          "Sara teilt ein 3-MB-Foto mit Bildunterschrift. Ihre 300 Follower, darunter Leo, sollten es binnen weniger Sekunden in ihren Feeds sehen.",
          "Der <b>Post-Service</b> speichert den Post: Autorin, Bildunterschrift, Zeit. Fang dort an und erweitere das Design Stück für Stück."
        ],
        "metrics": [
          { "label": "Follower", "value": "300" },
          { "label": "Ziel", "value": "< 5 s" }
        ],
        "flows": [ "Post" ]
      },
      {
        "title": "Fotos kommen in Object Storage",
        "text": [
          "Das 3-MB-Bild gehört nicht in die Datenbank. Es geht in <b>Object Storage</b> wie S3, ausgeliefert über ein CDN; die Post-Zeile behält nur seine URL.",
          "Die Datenbank bleibt klein und schnell, und das Bild lädt von einem Server nahe jedem Leser."
        ],
        "subs": { "post": "Text + Foto-URL" },
        "metrics": [ { "label": "Post-Zeile", "value": "≈ 1 KB" } ],
        "flows": [ "3 MB" ]
      },
      {
        "title": "Sara jetzt antworten, später verteilen",
        "text": [
          "300 Feeds vor der Antwort zu aktualisieren, würde Sara warten lassen. Stattdessen legt der Post-Service ein Event „neuer Post“ in eine <b>Queue</b> und antwortet sofort.",
          "Sara sieht „Gepostet“ in 80 ms; der langsame Teil passiert im Hintergrund."
        ],
        "takeaway": "Tu im Request das Minimum; reih den Rest ein.",
        "metrics": [ { "label": "Sara wartet", "value": "80 ms" } ],
        "flows": [ "Post 9001", "Gepostet" ]
      },
      {
        "title": "Worker finden die Follower",
        "text": [
          "<b>Fan-out-Worker</b> holen Events aus der Queue. Für Post 9001 laden sie Saras Followerliste aus dem Social Graph: 300 Nutzer-IDs.",
          "Wächst die Queue, füge Worker hinzu; jedes Event ist unabhängig."
        ],
        "subs": { "work": "300 Follower-IDs" },
        "flows": [ "Post 9001" ]
      },
      {
        "title": "In jeden Feed pushen",
        "text": [
          "Die Worker stellen Post-ID 9001 an den Anfang der Liste jedes Followers im <b>Feed-Cache</b>, einer Redis-Liste pro Nutzer, begrenzt auf die neuesten 800 IDs.",
          "Dreihundert kleine Writes dauern insgesamt etwa 2 Sekunden."
        ],
        "subs": { "cache": "Leo: [9001, 8996, …]" },
        "metrics": [
          { "label": "Writes", "value": "300" },
          { "label": "In allen Feeds", "value": "≈ 2 s" }
        ],
        "flows": [ "9001" ]
      },
      {
        "title": "Leo öffnet die App: lesen und ranken",
        "text": [
          "Der <b>Feed-Service</b> liest Leos ID-Liste, lädt diese Posts und Foto-URLs und rankt sie dann: aktuell, enge Freunde, wahrscheinliche Interaktion.",
          "Saras Foto landet weit oben in Leos Feed."
        ],
        "subs": { "leo": "sieht das Foto" },
        "metrics": [ { "label": "Feed laden", "value": "≈ 60 ms" } ],
        "flows": [ "GET /feed", "50 IDs", "gerankt" ]
      },
      {
        "title": "Das ganze Design",
        "text": [
          "Schreibpfad: Post-Service, Object Storage, Queue, Fan-out-Worker, Feed-Cache. Lesepfad: Feed-Cache, Feed-Service, Ranking.",
          "Jeder Pfad skaliert für sich, und Promis wechseln zum Einmischen beim Lesen wie in der Fan-out-Lektion."
        ],
        "takeaway": "Teile den Feed in einen Schreib- und einen Lesepfad; eine Queue verbindet sie.",
        "flows": [ "Event", "Event", "ID", "IDs", "Feed" ]
      }
    ],
    "quiz": [
      {
        "q": "Fan-out-Worker fallen bei einem großen Event 10 Minuten zurück. Was tust du zuerst?",
        "options": [
          "Den Post-Service die Feeds selbst aktualisieren lassen",
          "Mehr Fan-out-Worker hinzufügen, die die Queue lesen",
          "Den Feed-Cache abschaffen und beim Lesen die Datenbank abfragen",
          "Nutzern das Posten von Fotos verbieten"
        ],
        "why": "Die Queue fängt Spitzen ab, und Events sind unabhängig, also leeren mehr Consumer sie schneller, ohne den Post-Pfad anzufassen."
      },
      {
        "q": "Warum speichert die Post-Zeile eine Foto-URL statt des Bildes?",
        "options": [
          "Datenbanken können keine Binärdaten speichern",
          "Große Blobs blähen die Datenbank auf; Object Storage plus CDN liefert sie günstiger und näher",
          "URLs sind verschlüsselt",
          "Bilder würden das Ranking stören"
        ],
        "why": "Halte die Datenbank klein und heiß. Massenhaft Bytes gehören in Object Storage, am Rand von einem CDN gecacht."
      }
    ]
  },
  "design-typeahead": {
    "title": "Typeahead entwerfen",
    "summary": "Tippt man „sys“, müssen in unter 50 ms 5 Vorschläge kommen: ein Trie mit vorberechneten Top-5-Listen, ein Cache und stündliche Neubauten aus Query-Logs.",
    "nodes": {
      "user": { "label": "Suchfeld", "sub": "„sys“ getippt" },
      "api": { "label": "Suggest-Service", "sub": "≈ 100k Req/s" },
      "c1": { "label": "s" },
      "c2": { "label": "sy" },
      "c3": { "label": "sys" },
      "cache": { "label": "Cache", "sub": "heiße Präfixe" },
      "logs": { "label": "Query-Logs", "sub": "jede Suche" },
      "build": { "label": "Trie-Builder", "sub": "Batch, stündlich" }
    },
    "edges": {
      "u-a": "Tastendruck",
      "1-2": "y",
      "2-3": "s",
      "a-c": "get \"sys\"",
      "a-l": "gesucht",
      "l-b": "Zählungen",
      "b-t": "neuer Trie"
    },
    "groups": { "trie": "Trie im Speicher" },
    "steps": [
      {
        "title": "Fünf Vorschläge pro Tastendruck",
        "text": [
          "Jeder Tastendruck sendet das aktuelle Präfix. Tippt man „sys“, müssen in unter 50 ms 5 Vorschläge erscheinen, sonst fühlt es sich träge an.",
          "In der Spitze sind das etwa <b>100k Requests pro Sekunde</b>, fast nur Reads. Writes (neue beliebte Suchen) dürfen eine Stunde hinterherhinken."
        ],
        "metrics": [
          { "label": "Budget", "value": "< 50 ms" },
          { "label": "Spitze", "value": "100k Req/s" }
        ],
        "flows": [ "s", "sy", "sys" ]
      },
      {
        "title": "Ein Trie: ein Knoten pro Präfix",
        "text": [
          "Ein <b>Trie</b> speichert Strings nach ihren Zeichen: Von der Wurzel folgst du „s“, dann „y“, dann „s“. Jeder Knoten steht für ein Präfix.",
          "Drei Zeichen zu gehen braucht drei Schritte, egal wie viele Millionen Suchen gespeichert sind."
        ],
        "flows": [ "s", "y", "s" ]
      },
      {
        "title": "Die Antwort im Knoten speichern",
        "text": [
          "Den ganzen Teilbaum unter „sys“ zu durchsuchen wäre langsam. Stattdessen hält jeder Knoten seine <b>Top 5</b> beliebtesten Vervollständigungen, vorab berechnet.",
          "Antworten heißt jetzt: zum Knoten gehen, seine Liste zurückgeben."
        ],
        "takeaway": "Berechne die Antwort vorab; such nicht zur Request-Zeit.",
        "metrics": [ { "label": "Lookup", "value": "≈ 1 ms" } ],
        "flows": [ "Top 5" ],
        "callout": "system design · sysadmin · system of a down · sys32 · systemctl"
      },
      {
        "title": "Heiße Präfixe cachen",
        "text": [
          "Kurze Präfixe wie „s“ oder „sys“ tippen Millionen Menschen. Ein <b>Cache</b> davor beantwortet sie, ohne den Trie zu berühren, und Browser können ein Ergebnis eine Stunde lang behalten.",
          "Der Trie selbst ist auf viele Server repliziert."
        ],
        "metrics": [
          { "label": "Cache Hits", "value": "85%" },
          { "label": "p99", "value": "20 ms" }
        ],
        "flows": [ "sys" ]
      },
      {
        "title": "Loggen, was Menschen suchen",
        "text": [
          "Jede abgeschlossene Suche wird an die <b>Query-Logs</b> angehängt. Beliebtheit kommt aus diesen Zählungen, nicht aus den Tastendrücken.",
          "Logging ist Fire-and-forget, damit es die Antwort nie bremst."
        ],
        "subs": { "logs": "2 Mrd. Suchen / Tag" },
        "flows": [ "system design" ]
      },
      {
        "title": "In Batches neu bauen, atomar tauschen",
        "text": [
          "Jede Stunde aggregiert ein <b>Batch-Job</b> die Logs, baut den Trie mit frischen Top-5-Listen neu, und die Server wechseln in einem Schritt zur neuen Kopie.",
          "Zählungen live bei jeder Suche zu aktualisieren, würde eine reine Lesestruktur zum Write-Hotspot machen."
        ],
        "metrics": [ { "label": "Aktualität", "value": "≤ 1 h" } ],
        "flows": [ "Zählungen", "Trie v2" ]
      },
      {
        "title": "Das ganze Design",
        "text": [
          "Lesepfad: Cache, dann ein In-Memory-Trie, dessen Knoten vorberechnete Top-5-Listen halten. Schreibpfad: Logs, stündliche Aggregation, Neubau und Tausch.",
          "Schnelle Reads werden mit leicht veralteten Vorschlägen bezahlt, hier ein guter Tausch."
        ],
        "takeaway": "Typeahead = vorberechnete Antworten, aus dem Speicher geliefert, in Batches aufgefrischt.",
        "flows": [ "sys", "Hit", "Top 5" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Begriff aus Eilmeldungen trendet. Wann erscheint er bei stündlichen Neubauten in den Vorschlägen?",
        "options": [
          "Beim nächsten Tastendruck",
          "Nach dem nächsten Neubau, bis zu einer Stunde später",
          "Nie, Tries können sich nicht ändern",
          "Erst nachdem der Cache von Hand geleert wurde"
        ],
        "why": "Batch-Updates tauschen Aktualität gegen schnelle, einfache Reads. Teams, die Minuten brauchen, ergänzen eine kleine Echtzeit-Schicht für Trend-Begriffe."
      },
      {
        "q": "Warum die Top 5 Vervollständigungen an jedem Trie-Knoten speichern?",
        "options": [
          "Um Speicher zu sparen",
          "Damit ein Request nie den Teilbaum unter dem Präfix scannen muss",
          "Weil Tries nur 5 Kinder haben können",
          "Um Neubauten schneller zu machen"
        ],
        "why": "Alle Vervollständigungen eines kurzen Präfixes zu scannen, könnte Millionen Knoten berühren. Eine vorberechnete Liste macht jeden Request zu einem kurzen Weg plus einem Read."
      }
    ]
  }
});
