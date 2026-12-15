// Deutsch: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "db-index": {
    "title": "Ein Index macht aus einem Scan einen Lookup",
    "summary": "Einen Nutzer per E-Mail unter 50 Millionen Zeilen zu finden dauert als Scan 8 Sekunden und mit Index 3 ms, um den Preis etwas langsamerer Writes.",
    "nodes": {
      "app": { "label": "Login-Service", "sub": "finde ana@y.com" },
      "t1": { "label": "#1 · bo@x.com" },
      "t2": { "label": "#2 · ana@y.com" },
      "t3": { "label": "#3 · cy@z.com" },
      "t4": { "label": "… 49.999.996 weitere …" },
      "t5": { "label": "#50M · zoe@q.com" },
      "ix": { "label": "E-Mail-Index", "sub": "sortiert: ana, bo, cy…", "tag": "B-Tree" }
    },
    "edges": {
      "a-t1": "WHERE email = ?",
      "a-ix": "Lookup",
      "ix-t2": "Zeile #2"
    },
    "groups": { "tbl": "Tabelle users · 50 Mio. Zeilen" },
    "steps": [
      {
        "title": "Einen Nutzer unter 50 Millionen finden",
        "text": [
          "Jeder Login führt <code>SELECT * FROM users WHERE email = ?</code> aus. Die Tabelle hat 50 Millionen Zeilen, gespeichert in Anmeldereihenfolge, nicht nach E-Mail.",
          "Die Datenbank hat keine Ahnung, wo <b>ana@y.com</b> steht."
        ],
        "metrics": [
          { "label": "Zeilen", "value": "50 Mio." },
          { "label": "Logins", "value": "300 / s" }
        ],
        "flows": [ "ana@y.com?" ]
      },
      {
        "title": "Ohne Hilfe: jede Zeile lesen",
        "text": [
          "Also liest sie Zeile 1, Zeile 2, Zeile 3… bis zum Ende, denn es könnte einen zweiten Treffer geben. Das ist ein <b>Full Table Scan</b>.",
          "Er dauert etwa 8 Sekunden und hält die Platte für alle anderen beschäftigt."
        ],
        "metrics": [
          { "label": "Gelesene Zeilen", "value": "50 Mio." },
          { "label": "Zeit", "value": "~8 s" }
        ],
        "flows": [ null, null, null, "liest noch" ]
      },
      {
        "title": "Eine sortierte Kopie einer Spalte bauen",
        "text": [
          "Ein <b>Index</b> auf <code>email</code> hält jede E-Mail sortiert, jeweils mit der Nummer ihrer Zeile. Wie das Register hinten in einem Buch.",
          "Sortierte Daten lassen sich durch Halbieren durchsuchen: 50 Mio. Einträge brauchen nur etwa 26 Schritte."
        ],
        "metrics": [ { "label": "Schritte", "value": "~26" } ],
        "flows": [ "ana@y.com?" ],
        "callout": "ana → #2 · bo → #1 · cy → #3 …"
      },
      {
        "title": "Direkt zur Zeile springen",
        "text": [
          "Der Indexeintrag hält einen <b>Zeiger</b> auf Zeile #2. Die Datenbank liest genau diese eine Zeile und sonst nichts.",
          "Gleiche Query, gleiche Daten: 3 ms statt 8 Sekunden."
        ],
        "takeaway": "Ein Index tauscht den Scan jeder Zeile gegen eine kurze Suche plus einen Read.",
        "metrics": [
          { "label": "Gelesene Zeilen", "value": "1" },
          { "label": "Zeit", "value": "~3 ms" }
        ],
        "flows": [ "ana@y.com?", "#2" ]
      },
      {
        "title": "Der Preis: Jeder Write aktualisiert den Index",
        "text": [
          "Wenn sich ein neuer Nutzer anmeldet, schreibt die Datenbank die Zeile und fügt die E-Mail zusätzlich sortiert in den Index ein.",
          "Jeder Index bringt diese <b>Write-Kosten</b> mit und belegt Plattenplatz, also indiziere die Spalten, nach denen du suchst, nicht jede Spalte."
        ],
        "takeaway": "Schnellere Reads, etwas langsamere Writes: Indiziere, was du abfragst.",
        "labels": { "a-t1": "INSERT", "a-ix": "Key einfügen" },
        "metrics": [
          { "label": "Indexgröße", "value": "~1,5 GB" },
          { "label": "Extra pro Write", "value": "+1 Insert" }
        ],
        "flows": [ "neue Zeile", "Key einfügen" ]
      }
    ],
    "quiz": [
      {
        "q": "Bestellungen werden oft nach customer_id gesucht, aber die Tabelle hat keinen Index darauf. Was passiert bei jeder Suche?",
        "options": [
          "Ein Full Table Scan",
          "Ein Index-Lookup",
          "Die Query schlägt fehl",
          "Nur die neuesten Zeilen werden gelesen"
        ],
        "why": "Ohne Index auf der gefilterten Spalte muss die Datenbank jede Zeile prüfen, um alle Treffer zu finden."
      },
      {
        "q": "Eine Tabelle bekommt 50.000 Inserts/s und wird selten gelesen. Jemand schlägt vor, 8 Spalten zu indizieren. Was ist das Hauptrisiko?",
        "options": [
          "Reads werden langsamer",
          "Jeder Insert muss auch 8 Indizes aktualisieren, was Writes bremst und Platte belegt",
          "Die Tabelle lässt sich nicht mehr sortieren"
        ],
        "why": "Indizes beschleunigen Reads, aber jeder ist Mehrarbeit bei jedem Write; bei einer schreiblastigen Tabelle kosten sie mehr, als sie bringen."
      }
    ]
  },
  "leader-follower": {
    "title": "Leader, Follower und Replication Lag",
    "summary": "Writes gehen an einen Leader und Reads an Kopien, die 200 ms hinterherhinken, also kann eine Nutzerin, die gerade ihr Profil geändert hat, das alte lesen.",
    "nodes": {
      "user": { "label": "Maya", "sub": "ändert ihr Profil" },
      "leader": { "label": "Leader", "sub": "nimmt jeden Write" },
      "f1": { "label": "Follower 1", "sub": "Lesekopie" },
      "f2": { "label": "Follower 2", "sub": "Lesekopie" }
    },
    "edges": {
      "u-l": "Write",
      "l-f1": "replizieren",
      "l-f2": "replizieren",
      "u-f1": "Read",
      "u-f2": "Read"
    },
    "steps": [
      {
        "title": "Ein Leader nimmt alle Writes",
        "text": [
          "Eine Social App hält ihre Profile in einer Datenbank, dem <b>Leader</b>. Jede Änderung, etwa Mayas neue Bio, wird dort geschrieben.",
          "Aber 95% des Traffics sind Reads, und eine Maschine kann nicht alle bedienen."
        ],
        "metrics": [
          { "label": "Reads", "value": "95%" },
          { "label": "Writes", "value": "5%" }
        ],
        "flows": [ "neue Bio" ]
      },
      {
        "title": "Follower kopieren den Leader und bedienen Reads",
        "text": [
          "Füge zwei <b>Follower</b> hinzu: Jeder empfängt einen Strom der Änderungen des Leaders und wendet sie auf seine eigene Kopie an.",
          "Reads verteilen sich auf die Follower, also wächst die Lesekapazität mit jeder Kopie."
        ],
        "metrics": [ { "label": "Lesekopien", "value": "2" } ],
        "flows": [ "Änderungen", "Änderungen", "Read", "Read" ]
      },
      {
        "title": "Kopien kommen etwas später an",
        "text": [
          "Kopieren braucht Zeit: Die Änderung durchquert das Netzwerk und wartet in der Schlange. Follower 1 liegt 200 ms hinter dem Leader.",
          "Diese Verzögerung ist der <b>Replication Lag</b>. Meist klein, wächst er, wenn ein Follower beschäftigt oder weit weg ist."
        ],
        "subs": { "f1": "200 ms zurück" },
        "metrics": [ { "label": "Lag", "value": "200 ms" } ],
        "flows": [ "neue Bio" ]
      },
      {
        "title": "Maya liest ihr altes Profil",
        "text": [
          "Maya speichert ihre neue Bio, und die Seite lädt sofort neu. Das Neuladen ist ein Read, geschickt an Follower 1, der die Änderung noch nicht hat.",
          "Sie sieht ihre alte Bio. Das bricht <b>Read-your-writes</b>: Du solltest deine eigenen Änderungen immer sehen."
        ],
        "flows": [ "neue Bio", "Neuladen", "alte Bio", "neue Bio" ],
        "callout": "„Wo ist meine neue Bio hin?“"
      },
      {
        "title": "Lösung: eigene Daten vom Leader lesen",
        "text": [
          "Ein paar Sekunden nach Mayas Write schickt die App ihre eigenen Profil-Reads an den Leader, der immer die neuesten Daten hat.",
          "Alle anderen lesen weiter von Followern. Diese <b>Read-from-Leader</b>-Regel behebt den Bug, während die Follower weiter den Großteil der Last tragen."
        ],
        "takeaway": "Follower skalieren Reads, hinken aber hinterher; schick die frischen eigenen Reads eines Nutzers an den Leader.",
        "labels": { "u-l": "Write + eigene Reads" },
        "metrics": [
          { "label": "Eigene Reads", "value": "Leader" },
          { "label": "Andere Reads", "value": "Follower" }
        ],
        "flows": [ "neue Bio", "Neuladen", "neue Bio", "andere" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Nutzer postet einen Kommentar und lädt neu; der Kommentar fehlt und taucht eine Sekunde später auf. Was ist die wahrscheinlichste Ursache?",
        "options": [
          "Der Write schlug fehl und wurde wiederholt",
          "Das Neuladen las von einem Follower, der noch nicht aufgeholt hatte",
          "Die Cache-TTL ist zu lang",
          "Der Load Balancer hat den Request verworfen"
        ],
        "why": "Replication Lag: Der Read traf einen Follower, bevor die Änderung des Leaders dort ankam."
      },
      {
        "q": "Warum nicht alle Reads an den Leader schicken, um Lag zu vermeiden?",
        "options": [
          "Der Leader kann keine Reads beantworten",
          "Dann brächten die Follower keine Lesekapazität und der Leader wäre überlastet",
          "Reads vom Leader würden nicht committete Writes sehen"
        ],
        "why": "Follower existieren, um die Leselast zu teilen; route nur die Reads an den Leader, die frisch sein müssen."
      }
    ]
  },
  "quorum": {
    "title": "Quorum-Reads und -Writes",
    "summary": "Bei 3 Kopien überschneidet sich Schreiben auf 2 und Lesen von 2 immer mit dem neuesten Write und funktioniert weiter, wenn eine Kopie ausfällt.",
    "nodes": {
      "svc": { "label": "Cart-Service", "sub": "speichert Warenkörbe" },
      "rule": { "label": "Regel: R + W > N", "sub": "N = 3 · W = 2 · R = 2" },
      "r1": { "label": "Replica A", "sub": "Korb v1" },
      "r2": { "label": "Replica B", "sub": "Korb v1" },
      "r3": { "label": "Replica C", "sub": "Korb v1" }
    },
    "edges": { "s-1": "Write", "s-2": "Write", "s-3": "Write" },
    "steps": [
      {
        "title": "Drei Kopien jedes Warenkorbs",
        "text": [
          "Ein Shop hält jeden Warenkorb auf drei Maschinen, damit eine tote Platte nichts verliert. Jede Kopie ist eine <b>Replica</b>; N = 3.",
          "Die Frage: Wie viele Replicas müssen antworten, bevor ein Write oder ein Read zählt?"
        ],
        "metrics": [ { "label": "Kopien (N)", "value": "3" } ],
        "flows": [ "v1", "v1", "v1" ]
      },
      {
        "title": "Write: auf 2 von 3 warten",
        "text": [
          "Die Kundin legt Schuhe in den Korb, das ergibt Korb v2. Der Service schickt ihn an alle drei und meldet Erfolg, sobald zwei bestätigen. W = 2 ist das <b>Write-Quorum</b>.",
          "Replica C ist langsam und verpasst es vorerst."
        ],
        "subs": { "r1": "Korb v2", "r2": "Korb v2", "r3": "Korb v1 (zurück)" },
        "metrics": [ { "label": "Nötige Acks (W)", "value": "2 von 3" } ],
        "flows": [ "v2", "v2", "v2", "ok", "ok" ]
      },
      {
        "title": "Read: 2 von 3 fragen, den neuesten behalten",
        "text": [
          "Um den Korb zu zeigen, liest der Service von zwei Replicas, R = 2: das <b>Read-Quorum</b>. Zufällig fragt er B und C.",
          "B sagt v2, C sagt v1. Jeder Wert trägt eine Versionsnummer, also behält der Service v2."
        ],
        "labels": { "s-1": "Read", "s-2": "Read", "s-3": "Read" },
        "flows": [ "Read", "Read", "v2", "v1" ],
        "callout": "v2 ist neuer als v1: zeige v2"
      },
      {
        "title": "Warum es immer klappt: R + W > N",
        "text": [
          "Welche zwei Replicas du auch liest, mindestens eine war unter den zweien, die den Write bekommen haben, denn 2 + 2 = 4 ist mehr als 3.",
          "Diese garantierte <b>Überschneidung</b> heißt: Jeder Quorum-Read sieht den neuesten Quorum-Write."
        ],
        "takeaway": "Wenn R + W > N, überschneidet sich jeder Read mit dem neuesten Write.",
        "metrics": [
          { "label": "R + W", "value": "4" },
          { "label": "N", "value": "3" }
        ],
        "flows": [ "Read", "Read", "v2", "v1" ]
      },
      {
        "title": "Eine Replica ausgefallen? Trotzdem okay",
        "text": [
          "Die Maschine von Replica C stirbt. Writes bekommen weiter 2 Acks von A und B, und Reads bekommen weiter 2 Antworten.",
          "Das System läuft mit einer fehlenden Kopie weiter: Das ist die <b>Verfügbarkeit</b>, die dir Quoren verschaffen."
        ],
        "subs": { "r1": "Korb v3", "r2": "Korb v3", "r3": "ausgefallen" },
        "labels": { "s-1": "Write", "s-2": "Write", "s-3": "Write" },
        "metrics": [
          { "label": "Replicas aktiv", "value": "2 / 3" },
          { "label": "Reads + Writes", "value": "laufen" }
        ],
        "flows": [ "v3", "v3", "ok", "ok" ]
      },
      {
        "title": "Der Regler: W = 1, R = 1 ist schneller, kann aber veraltet sein",
        "text": [
          "Auf eine Replica zu warten ist schneller. Aber 1 + 1 = 2 ist nicht mehr als 3: Ein Write kann auf A landen und der nächste Read C fragen, die ihn nie gesehen hat.",
          "Quoren sind ein <b>einstellbarer</b> Regler zwischen Geschwindigkeit und Aktualität."
        ],
        "takeaway": "Erhöhe R und W für Aktualität, senke sie für Tempo; R + W > N ist die Grenze.",
        "subs": {
          "r1": "Korb v4",
          "r2": "Korb v3",
          "r3": "Korb v3",
          "rule": "N = 3 · W = 1 · R = 1"
        },
        "labels": { "s-3": "Read" },
        "metrics": [
          { "label": "W + R", "value": "2 ≤ 3" },
          { "label": "Veraltete Reads", "value": "möglich" }
        ],
        "flows": [ "v4", "Read", "v3 (alt)" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Store hält N = 5 Kopien und schreibt mit W = 3. Was ist das kleinste R, das garantiert, dass Reads den neuesten Write sehen?",
        "options": [ "R = 1", "R = 2", "R = 3", "R = 5" ],
        "why": "Du brauchst R + W > N: R + 3 > 5, also muss R mindestens 3 sein."
      },
      {
        "q": "Bei N = 3, W = 2, R = 2 stürzen zwei Replicas gleichzeitig ab. Was passiert?",
        "options": [
          "Alles läuft normal weiter",
          "Writes und Quorum-Reads schlagen fehl, bis eine Replica zurückkommt",
          "Reads funktionieren, liefern aber zufällige Daten"
        ],
        "why": "Es bleibt nur eine Replica, also sind weder 2 Write-Acks noch 2 Read-Antworten möglich; ein Quorum verträgt N − W Ausfälle für Writes."
      }
    ]
  }
});
