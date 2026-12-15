// Deutsch: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "interview-framework": {
    "title": "Der 45-Minuten-Plan",
    "summary": "Eine Kandidatin bekommt „Entwirf eine Foto-App“ und nutzt die 45 Minuten in sieben festen Schritten, statt wahllos Kästen zu zeichnen.",
    "nodes": {
      "ask": { "label": "„Entwirf eine Foto-App“", "sub": "die ganze Aufgabe" },
      "req": { "label": "Anforderungen", "sub": "~5 Min · Features, Last", "tag": "Schritt 1" },
      "est": { "label": "Schätzung", "sub": "~5 Min · grobe Zahlen", "tag": "Schritt 2" },
      "api": { "label": "API", "sub": "~4 Min · die Calls", "tag": "Schritt 3" },
      "data": { "label": "Datenmodell", "sub": "~3 Min · die Tabellen", "tag": "Schritt 4" },
      "hld": { "label": "High-Level-Design", "sub": "~10 Min · Kästen, Pfeile", "tag": "Schritt 5" },
      "deep": { "label": "Deep Dive", "sub": "~13 Min · ein harter Teil", "tag": "Schritt 6" },
      "bott": { "label": "Engpässe", "sub": "~5 Min · was bricht", "tag": "Schritt 7" }
    },
    "edges": {},
    "groups": {
      "agree": "Teil 1 · Problem klären · ~17 Min",
      "design": "Teil 2 · Entwerfen und verteidigen · ~28 Min"
    },
    "steps": [
      {
        "title": "Eine vage Aufgabe, 45 Minuten",
        "text": [
          "Die Interviewerin sagt einen Satz: „Entwirf eine Foto-App.“ Dann läuft die Uhr.",
          "Der typische Fehler: schon in Minute eins Server zeichnen. Ein festes <b>Framework</b> aus sieben Schritten sagt dir, was als Nächstes kommt, damit du nie erstarrst und nie abschweifst."
        ],
        "takeaway": "Das Interview prüft, wie du denkst, nicht die eine richtige Antwort.",
        "metrics": [ { "label": "Uhr", "value": "0 / 45 Min" } ]
      },
      {
        "title": "Schritt 1: Was genau bauen wir?",
        "text": [
          "Frag, bevor du entwirfst. Welche Features zählen: Upload, Feed, Folgen? Wie viele Nutzer? Ist es okay, wenn ein neues Foto ein paar Sekunden später erscheint?",
          "Diese Antworten sind die <b>Anforderungen</b>: was die App tut und wie schnell und zuverlässig sie sein muss."
        ],
        "metrics": [ { "label": "Uhr", "value": "5 / 45 Min" } ],
        "flows": [ "Fragen" ],
        "callout": "Antworten: Upload, Feed, Folgen. 10 Mio. Nutzer täglich."
      },
      {
        "title": "Schritt 2: grobe Zahlen",
        "text": [
          "Rechne die Nutzerzahl in Requests pro Sekunde und Speicher pro Jahr um. Diese <b>Schätzung</b> dauert mit runden Zahlen ein paar Minuten.",
          "Sie zeigt dir, ob eine Datenbank reicht oder ob du Caches und viele Server brauchst."
        ],
        "subs": { "est": "~2.300 Reads/s, 730 TB/J" },
        "metrics": [ { "label": "Uhr", "value": "10 / 45 Min" } ],
        "flows": [ "10 Mio. Nutzer" ]
      },
      {
        "title": "Schritte 3–4: die Calls und die Tabellen",
        "text": [
          "Schreib die wenigen <b>API</b>-Calls auf, die die App braucht, etwa <code>uploadPhoto</code> und <code>getFeed</code>, dann die Tabellen dahinter: Nutzer, Fotos, Follows.",
          "Jetzt seid ihr euch über das Problem einig. Rund 17 Minuten sind weg, und das ist in Ordnung."
        ],
        "takeaway": "Teil 1 endet, wenn ihr euch einig seid, was gebaut wird.",
        "metrics": [ { "label": "Uhr", "value": "17 / 45 Min" } ],
        "flows": [ "Umfang", "Calls" ]
      },
      {
        "title": "Schritt 5: das große Bild",
        "text": [
          "Zeichne das <b>High-Level-Design</b>: Clients, Load Balancer, App-Server, Datenbank, Foto-Speicher, Cache. Führe einen Upload und einen Feed-Request durch.",
          "Halte es einfach. Jeder Kasten sollte eine Anforderung aus Schritt 1 erfüllen."
        ],
        "metrics": [ { "label": "Uhr", "value": "27 / 45 Min" } ],
        "flows": [ "Tabellen" ]
      },
      {
        "title": "Schritt 6: geh bei einem harten Teil in die Tiefe",
        "text": [
          "Wähle den schwierigsten Teil dieser App, oft den, nach dem die Interviewerin fragt. Bei Fotos ist es, den Feed schnell zu bauen.",
          "In diesem <b>Deep Dive</b> vergleichst du Optionen und erklärst den Trade-off, den du wählst."
        ],
        "metrics": [ { "label": "Uhr", "value": "40 / 45 Min" } ],
        "flows": [ "Feed" ],
        "callout": "Feeds beim Schreiben oder beim Lesen bauen?"
      },
      {
        "title": "Schritt 7: Was bricht zuerst?",
        "text": [
          "Nenne zum Schluss die <b>Engpässe</b>: eine einzelne Datenbank, ein heißer Promi-Account, eine langsame Region. Sag, wie du jeden behebst.",
          "Sieben Schritte, 45 Minuten, und die Interviewerin hat jede deiner Entscheidungen gesehen."
        ],
        "takeaway": "Kläre das Problem (~17 Min), dann entwirf und verteidige es (~28 Min).",
        "metrics": [ { "label": "Uhr", "value": "45 / 45 Min" } ],
        "flows": [ "Risiken" ]
      }
    ],
    "quiz": [
      {
        "q": "Du sollst „eine Chat-App entwerfen“. Was tust du in den ersten fünf Minuten?",
        "options": [
          "Die Server und die Datenbank aus deinem letzten Job zeichnen",
          "Fragen, welche Features zählen und wie viele Nutzer zu erwarten sind",
          "Ausführlich erklären, wie WebSockets funktionieren",
          "Sofort den Speicher pro Jahr berechnen"
        ],
        "why": "Anforderungen kommen zuerst: Jede spätere Zahl und jeder Kasten hängt davon ab, was du baust und für wie viele Menschen."
      },
      {
        "q": "Es ist Minute 30, und die Interviewerin fragt, wie die Zustellung offline funktioniert. Welcher Schritt ist das?",
        "options": [ "Anforderungen", "Datenmodell", "Deep Dive" ],
        "why": "Der Deep Dive nimmt einen harten Teil des Designs und untersucht seine Optionen und Trade-offs im Detail."
      }
    ]
  },
  "back-of-envelope": {
    "title": "Überschlagsrechnung",
    "summary": "Mach aus „10 Millionen Nutzern pro Tag“ Reads pro Sekunde und Terabytes pro Jahr, und lass diese zwei Zahlen die Bausteine wählen.",
    "nodes": {
      "users": { "label": "Tägliche Nutzer", "sub": "10 Mio., je 20 Aufrufe" },
      "avg": { "label": "Reads im Schnitt", "sub": "?" },
      "peak": { "label": "Reads in Spitze", "sub": "?" },
      "cache": { "label": "Cache + Replicas", "sub": "bedienen die Reads" },
      "ups": { "label": "Uploads", "sub": "1 Mio. Fotos am Tag" },
      "day": { "label": "Pro Tag", "sub": "?" },
      "year": { "label": "Pro Jahr", "sub": "?" },
      "obj": { "label": "Object Storage", "sub": "hält die Fotos" }
    },
    "edges": {
      "u-a": "÷ 86.400 s",
      "a-p": "× 5",
      "u-d": "× 2 MB",
      "d-y": "× 365"
    },
    "steps": [
      {
        "title": "Zwei Zahlen aus den Anforderungen",
        "text": [
          "Die Interviewerin sagt: 10 Millionen Menschen nutzen die App täglich, jeder sieht etwa 20 Fotos, und zusammen laden sie 1 Million Fotos hoch.",
          "Schnelles, gerundetes Rechnen damit heißt <b>Back-of-the-Envelope</b>-Schätzung. Du willst die richtige Größenordnung, keine exakten Werte."
        ],
        "metrics": [
          { "label": "Tägliche Nutzer", "value": "10 Mio." },
          { "label": "Uploads / Tag", "value": "1 Mio." }
        ]
      },
      {
        "title": "Pro Tag → pro Sekunde",
        "text": [
          "10 Mio. Nutzer × 20 Aufrufe = 200 Mio. Reads am Tag. Ein Tag hat 86.400 Sekunden; runde auf <b>~100.000</b>, um im Kopf zu rechnen.",
          "200 Mio. ÷ 86.400 ≈ 2.300 Reads pro Sekunde, im Schnitt."
        ],
        "subs": { "avg": "≈ 2.300 / s" },
        "metrics": [ { "label": "Reads im Schnitt", "value": "≈ 2.300 / s" } ],
        "flows": [ "200 Mio./Tag" ]
      },
      {
        "title": "Plane für die Stoßzeit",
        "text": [
          "Traffic ist nicht gleichmäßig: Abende und große Events bringen Spitzen. Ein <b>Peak-Faktor</b> von etwa 5× ist eine sichere Annahme, wenn dir keiner einen nennt.",
          "Das System muss also rund 12.000 Reads pro Sekunde schaffen."
        ],
        "takeaway": "Dimensioniere für die Spitze, nicht für den Schnitt.",
        "subs": { "peak": "≈ 12.000 / s" },
        "metrics": [
          { "label": "Schnitt", "value": "2.300 / s" },
          { "label": "Spitze", "value": "≈ 12.000 / s" }
        ],
        "flows": [ "2.300/s" ]
      },
      {
        "title": "Speicher pro Jahr",
        "text": [
          "Jedes Foto hat etwa 2 MB. 1 Mio. Fotos × 2 MB = 2 TB neue Daten jeden Tag.",
          "Mal 365 Tage ergibt rund 730 TB pro Jahr. Dieses <b>Speicherwachstum</b> ist weit mehr, als eine Datenbankplatte fassen kann."
        ],
        "subs": { "day": "2 TB", "year": "≈ 730 TB" },
        "metrics": [
          { "label": "Neue Daten / Tag", "value": "2 TB" },
          { "label": "Pro Jahr", "value": "≈ 730 TB" }
        ],
        "flows": [ "1 Mio. Fotos", "2 TB" ]
      },
      {
        "title": "Die Zahlen wählen die Teile",
        "text": [
          "12.000 Reads/s sind zu viel für eine Datenbank, also kommen ein Cache und Read Replicas dazu. 730 TB Dateien pro Jahr gehören in Object Storage, nicht in Datenbankzeilen.",
          "Es kommen nur 12 Uploads pro Sekunde an, die App ist also <b>read-heavy</b>: etwa 200 Reads auf jeden Write."
        ],
        "takeaway": "Grobe Zahlen machen aus einer vagen Aufgabe konkrete Bausteine.",
        "metrics": [ { "label": "Reads : Writes", "value": "≈ 200 : 1" } ],
        "flows": [ "12k/s", "730 TB" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Service bekommt 50 Mio. Requests am Tag. Wie viele sind das ungefähr pro Sekunde im Schnitt?",
        "options": [ "≈ 50 / s", "≈ 580 / s", "≈ 5.800 / s", "≈ 50.000 / s" ],
        "why": "Teile durch ~86.400 Sekunden pro Tag (≈ 100.000 zum Kopfrechnen): 50 Mio. ÷ 86.400 ≈ 580 pro Sekunde."
      },
      {
        "q": "Deine Schätzung ergibt 300 TB neues Video pro Jahr und 5.000 Reads/s. Was sagt dir die Speicherzahl zuerst?",
        "options": [
          "Speichere die Dateien in Object Storage, nicht in der Datenbank",
          "Mehr App-Server hinzufügen",
          "Eine schnellere Programmiersprache nutzen"
        ],
        "why": "Hunderte Terabytes großer Dateien gehören in günstigen, skalierbaren Object Storage; die Datenbank hält nur die Metadaten."
      }
    ]
  }
});
