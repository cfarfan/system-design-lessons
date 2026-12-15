// Deutsch: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cap-partition": {
    "title": "CAP: wenn das Netzwerk sich teilt",
    "summary": "Zwei Rechenzentren verlieren die Verbindung zueinander, und du musst wählen: Writes ablehnen oder auf beiden Seiten annehmen und später abgleichen.",
    "nodes": {
      "rule": { "label": "Je nach Datenart wählen", "sub": "Geld → ablehnen (C) · Likes → annehmen (A)" },
      "east": { "label": "Kopie Ost", "sub": "Saldo 100 $" },
      "west": { "label": "Kopie West", "sub": "Saldo 100 $" },
      "ue": { "label": "Nutzer Ost", "sub": "senden Writes" },
      "uw": { "label": "Nutzer West", "sub": "senden Writes" }
    },
    "edges": {
      "rep": "Replikation",
      "cut": "Link getrennt",
      "heal": "Link zurück",
      "ue-e": "Write",
      "uw-w": "Write"
    },
    "groups": { "g-east": "Rechenzentrum Ost", "g-west": "Rechenzentrum West" },
    "steps": [
      {
        "title": "Zwei Kopien, synchron gehalten",
        "text": [
          "Eine Bank hält von jedem Konto eine Kopie in zwei Rechenzentren. Jeder Write landet auf der nächsten Kopie und wird über eine private Leitung zur anderen <b>repliziert</b>, also zeigen beide immer 100 $."
        ],
        "metrics": [
          { "label": "Kopien", "value": "2" },
          { "label": "Link", "value": "aktiv" }
        ],
        "flows": [ "Write", "Kopie" ]
      },
      {
        "title": "Die Verbindung wird gekappt",
        "text": [
          "Ein Glasfaserschnitt teilt das Netzwerk. Beide Rechenzentren laufen weiter und bekommen weiter Nutzer-Traffic, können aber nicht miteinander reden. Das ist eine <b>Netzwerkpartition</b>.",
          "Partitionen sind nicht optional: Im großen Maßstab passieren sie. Die einzige Frage ist, was jede Seite als Nächstes tut."
        ],
        "metrics": [ { "label": "Link", "value": "getrennt" } ],
        "callout": "Ost nicht erreichbar. Ausgefallen oder nur weit weg?"
      },
      {
        "title": "Wahl 1: konsistent bleiben, Writes ablehnen",
        "text": [
          "West kann nicht bestätigen, was Ost angenommen hat, also lehnt es Writes ab, bis die Leitung zurück ist. Wer 80 $ abheben will, bekommt einen Fehler statt eines Saldos, der falsch sein könnte.",
          "Das ist die <b>CP</b>-Wahl: immer korrekt, manchmal nicht verfügbar."
        ],
        "takeaway": "Konsistent (CP): eine wahre Antwort, aber manche Nutzer sehen Fehler.",
        "subs": { "west": "nur lesen bis geheilt" },
        "metrics": [
          { "label": "Writes West", "value": "abgelehnt" },
          { "label": "Saldo", "value": "immer richtig" }
        ],
        "flows": [ "-80 $", "Fehler" ]
      },
      {
        "title": "Wahl 2: verfügbar bleiben, beide Seiten annehmen",
        "text": [
          "Stell dir jetzt einen Like-Zähler vor. Beide Seiten nehmen weiter Likes an, also sieht niemand einen Fehler, aber Ost und West zeigen jetzt verschiedene Zahlen.",
          "Das ist die <b>AP</b>-Wahl: antwortet immer, ist manchmal veraltet."
        ],
        "takeaway": "Verfügbar (AP): Jeder Request bekommt eine Antwort, die Kopien laufen auseinander.",
        "subs": { "east": "Likes 1.041", "west": "Likes 1.038" },
        "metrics": [
          { "label": "Writes", "value": "angenommen" },
          { "label": "Kopien", "value": "uneinig" }
        ],
        "flows": [ "+1", "+1" ]
      },
      {
        "title": "Die Verbindung heilt: abgleichen",
        "text": [
          "Ist die Glasfaser repariert, tauschen beide Seiten aus, was sie verpasst haben, und führen es zusammen. Likes lassen sich leicht zusammenführen: beide Seiten addieren. Dieser <b>Abgleich</b> ist der Preis der Verfügbarkeit."
        ],
        "subs": { "east": "Likes 1.044", "west": "Likes 1.044" },
        "metrics": [
          { "label": "Link", "value": "aktiv" },
          { "label": "Kopien", "value": "wieder einig" }
        ],
        "flows": [ "+6", "+3" ]
      },
      {
        "title": "Je nach Datenart wählen",
        "text": [
          "<b>CAP</b> (Konsistenz, Verfügbarkeit, Partitionstoleranz) ist kein Schalter für die ganze Firma. Ein Saldo, der nie falsch sein darf, wählt Konsistenz; ein Zähler, der kurz danebenliegen darf, wählt Verfügbarkeit.",
          "Frag: Was schmerzt während einer Teilung mehr, ein Fehler oder eine falsche Zahl?"
        ],
        "takeaway": "Während einer Partition behältst du Konsistenz oder Verfügbarkeit, nicht beides."
      }
    ],
    "quiz": [
      {
        "q": "Eine Partition trennt deine zwei Regionen. Dein Service speichert Sitzplatzreservierungen einer Airline. Welche Wahl passt?",
        "options": [
          "Buchungen auf beiden Seiten annehmen und später zusammenführen",
          "Buchungen auf der Seite ablehnen, die die andere nicht erreicht",
          "Weiter annehmen und dann die neuere Buchung löschen",
          "Replikation dauerhaft abschalten"
        ],
        "why": "Zwei Menschen mit demselben Sitzplatz sind schlimmer als ein kurzer Fehler, also wählen Sitzplätze Konsistenz (CP)."
      },
      {
        "q": "Welche Daten passen am besten zur verfügbaren (AP) Wahl?",
        "options": [
          "Eine Banküberweisung",
          "Bestand des letzten verfügbaren Artikels",
          "Aufrufzahlen eines Videos",
          "Ein eindeutiger Nutzername"
        ],
        "why": "Eine Aufrufzahl darf kurz danebenliegen und lässt sich leicht durch Addieren zusammenführen; die anderen brechen, wenn zwei Seiten uneinig sind."
      }
    ]
  },
  "strong-vs-eventual": {
    "title": "Starke vs. Eventual Consistency",
    "summary": "Ein Kommentar, drei Kopien auf drei Kontinenten: auf alle warten (200 ms) oder sofort antworten (8 ms) und sie aufholen lassen.",
    "nodes": {
      "you": { "label": "Du", "sub": "postest Kommentar" },
      "pri": { "label": "Primary", "sub": "Virginia" },
      "fra": { "label": "Frankfurt", "sub": "Replica" },
      "tok": { "label": "Tokio", "sub": "Replica" },
      "friend": { "label": "Freundin", "sub": "liest in Tokio" }
    },
    "edges": {
      "w": "Write",
      "ack": "Ack",
      "r1": "Kopie",
      "r2": "Kopie",
      "rd": "Read"
    },
    "steps": [
      {
        "title": "Ein Write, drei Kopien",
        "text": [
          "Du postest einen Kommentar vom Handy. Der Write geht an die <b>Primary</b>-Datenbank in Virginia (der Leader aus Schritt 3), die Replicas (ihre Follower) in Frankfurt und Tokio hält, damit Leser dort schnelle Antworten bekommen.",
          "Wann sollte die Primary dir „gespeichert“ melden?"
        ],
        "metrics": [ { "label": "Kopien", "value": "3" } ],
        "flows": [ "Kommentar" ]
      },
      {
        "title": "Stark: auf jede Kopie warten",
        "text": [
          "Bei <b>starker Konsistenz</b> schickt die Primary den Kommentar an beide Replicas und wartet, bis jede bestätigt. Erst dann bestätigt sie dir.",
          "Zweimal über Ozeane ist langsam: Dein Tippen braucht 200 ms bis zur Antwort."
        ],
        "takeaway": "Stark: Ack erst, wenn jede Kopie den Write hat.",
        "subs": { "fra": "hat den Kommentar", "tok": "hat den Kommentar" },
        "metrics": [ { "label": "Ack-Zeit", "value": "200 ms" } ],
        "flows": [ "Kopie", "Kopie", "ok", null, "gespeichert" ]
      },
      {
        "title": "Der Gewinn: Niemand liest alte Daten",
        "text": [
          "Deine Freundin in Tokio öffnet den Post sofort. Tokio hat den Kommentar schon, weil der Ack darauf gewartet hat. Jeder Leser, überall, sieht den neuesten Write."
        ],
        "metrics": [
          { "label": "Ack-Zeit", "value": "200 ms" },
          { "label": "Veraltete Reads", "value": "0" }
        ],
        "flows": [ "Read", "Kommentar" ]
      },
      {
        "title": "Eventual: jetzt bestätigen, später kopieren",
        "text": [
          "Bei <b>Eventual Consistency</b> speichert die Primary lokal und bestätigt dir sofort. Die Kopien nach Frankfurt und Tokio reisen danach, im Hintergrund.",
          "Dein Tippen kommt in 8 ms zurück."
        ],
        "subs": { "fra": "holt auf", "tok": "holt auf" },
        "metrics": [ { "label": "Ack-Zeit", "value": "8 ms" } ],
        "flows": [ "gespeichert", "Kopie", "Kopie" ]
      },
      {
        "title": "Der Preis: ein kurzes veraltetes Fenster",
        "text": [
          "Liest deine Freundin Tokio in den ~300 ms, bevor die Kopie ankommt, ist der Kommentar noch nicht da. Einen Moment später ist er da. Kopien stimmen <b>irgendwann</b> überein, nicht sofort."
        ],
        "takeaway": "Eventual: schnelle Acks, aber Leser sehen kurz vielleicht alte Daten.",
        "metrics": [
          { "label": "Ack-Zeit", "value": "8 ms" },
          { "label": "Replication Lag", "value": "~300 ms" }
        ],
        "flows": [ "Read", "kein Kommentar" ]
      },
      {
        "title": "Mittelweg: Read-your-writes",
        "text": [
          "Der veraltete Read, der Menschen am meisten nervt, ist der eigene: „Ich hab’s gepostet, wo ist es hin?“ <b>Read-your-writes</b> schickt deine Reads nach einem Write ein paar Sekunden lang an die Primary, also siehst du deinen Kommentar immer.",
          "Freunde hinken vielleicht noch einen Moment hinterher, und niemand merkt es."
        ],
        "takeaway": "Wähle die schwächste Garantie, die Nutzer nicht bemerken.",
        "labels": { "w": "Read", "ack": "frisch" },
        "metrics": [
          { "label": "Ack-Zeit", "value": "8 ms" },
          { "label": "Deine Reads", "value": "immer frisch" }
        ],
        "flows": [ "Read", "dein Kommentar" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Shop zeigt „noch 3 auf Lager“ von einer Eventual-Consistency-Replica. Was ist das Risiko?",
        "options": [
          "Writes werden langsamer",
          "Die Zahl kann ein paar Hundert Millisekunden alt sein",
          "Die Replica verliert die Daten",
          "Leser sehen Fehler statt einer Zahl"
        ],
        "why": "Eventual Consistency tauscht Aktualität gegen Tempo: Reads können kurz veraltet sein, antworten aber trotzdem."
      },
      {
        "q": "Ein Nutzer ändert sein Profil, lädt neu und sieht den alten Namen. Welche Garantie behebt das am günstigsten?",
        "options": [
          "Starke Konsistenz für jeden Read und Write",
          "Read-your-writes für diesen Nutzer",
          "Replikation abschalten",
          "Eine längere Cache-TTL"
        ],
        "why": "Nur der Schreibende muss die Änderung sofort sehen, also route seine Reads an eine aktuelle Kopie und halte den Rest schnell."
      }
    ]
  },
  "bloom-filter": {
    "title": "Bloom-Filter: „sicher nicht hier“",
    "summary": "Ein Anmeldeformular prüft ohne Datenbank-Read, ob ein Nutzername vergeben ist, mit einer Reihe Bits und drei Hashes.",
    "nodes": {
      "user": { "label": "Anmeldeformular", "sub": "ist der Name frei?" },
      "bf": { "label": "Bloom-Filter", "sub": "10 Bits · 3 Hashes" },
      "db": { "label": "Nutzer-DB", "sub": "1 Mrd. Namen" },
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
      "rule": { "label": "Irgendwo 0 → sicher frei", "sub": "alles 1 → vielleicht vergeben: DB fragen" }
    },
    "edges": {
      "u-db": "vergeben?",
      "u-bf": "Name",
      "bf-db": "nur bei vielleicht"
    },
    "groups": { "g-bits": "Bit-Array im Speicher" },
    "steps": [
      {
        "title": "Jeder Tastendruck trifft die Platte",
        "text": [
          "Ein Anmeldeformular prüft beim Tippen „ist dieser Nutzername vergeben?“. Bei 1 Milliarde Nutzern ist jede Prüfung ein Datenbank-Read auf Platte, und die meisten probierten Namen sind tatsächlich frei.",
          "Das sind viele Reads, um „nein“ zu erfahren."
        ],
        "metrics": [
          { "label": "Prüfungen / s", "value": "20.000" },
          { "label": "DB-Reads / Prüfung", "value": "1" }
        ],
        "flows": [ "„zoe“?", "frei" ]
      },
      {
        "title": "Eine Reihe Bits und ein paar Hashes",
        "text": [
          "Setz einen <b>Bloom-Filter</b> vor die Datenbank: eine Reihe Bits, am Anfang alle 0, plus 3 Hash-Funktionen. Jeder Hash macht aus einem Namen eine Bit-Position.",
          "Hier ist er winzig, 10 Bits, damit du zusehen kannst."
        ],
        "metrics": [ { "label": "Gesetzte Bits", "value": "0 von 10" } ],
        "flows": [ "Name" ]
      },
      {
        "title": "„ana“ hinzufügen setzt drei Bits",
        "text": [
          "Wenn sich „ana“ anmeldet, liefern die drei Hashes die Positionen 1, 4 und 7. Der Filter setzt diese Bits auf 1. Den Namen selbst speichert er nie, nur die Bits."
        ],
        "metrics": [ { "label": "Gesetzte Bits", "value": "3 von 10" } ],
        "flows": [ "ana", null, null ],
        "callout": "ana → 1, 4, 7"
      },
      {
        "title": "„bob“ teilt sich ein Bit",
        "text": [
          "„bob“ hasht auf 2, 4 und 8. Bit 4 ist schon 1 von „ana“, also <b>überlappen</b> Namen im Array. Diese Überlappung hält den Filter klein und macht ihn unsicher."
        ],
        "metrics": [ { "label": "Gesetzte Bits", "value": "5 von 10" } ],
        "flows": [ "bob", null, null ],
        "callout": "bob → 2, 4, 8"
      },
      {
        "title": "„zoe“: eine 0 heißt sicher frei",
        "text": [
          "Die Prüfung von „zoe“ ergibt 1, 5 und 8. Bit 5 ist noch 0, also wurde nie jemand namens „zoe“ hinzugefügt. Die Antwort ist <b>sicher nicht hier</b>, ganz ohne Datenbank-Read."
        ],
        "takeaway": "Ein einziges 0-Bit beweist, dass der Name nie hinzugefügt wurde.",
        "metrics": [
          { "label": "DB-Reads", "value": "0" },
          { "label": "Antwort", "value": "frei" }
        ],
        "flows": [ "zoe", null, null ],
        "callout": "zoe → 1, 5, 8 · Bit 5 ist 0"
      },
      {
        "title": "„eve“: alles 1 heißt vielleicht",
        "text": [
          "„eve“ hasht auf 1, 2 und 7: alle gesetzt, aber von „ana“ und „bob“, nicht von „eve“. Der Filter kann nur „vielleicht“ sagen, also geht diese Prüfung an die Datenbank, die frei meldet. Das ist ein <b>False Positive</b>: ein verschwendeter Read, nie eine falsche Antwort."
        ],
        "metrics": [
          { "label": "DB-Reads", "value": "1" },
          { "label": "Antwort", "value": "frei" }
        ],
        "flows": [ "eve", null, null, "prüfen" ],
        "callout": "eve → 1, 2, 7 · alles 1 → vielleicht"
      },
      {
        "title": "Im echten Maßstab",
        "text": [
          "Für 1 Milliarde Namen ergeben etwa 9,6 Milliarden Bits (~1,2 GB RAM) und 7 Hashes eine <b>False-Positive-Rate</b> von 1%. So werden 99 von 100 freien Namen aus dem Speicher beantwortet, und die Datenbank sieht nur die „vielleicht“-Fälle."
        ],
        "takeaway": "Bloom-Filter: „Nein“ ist sicher, „Ja“ ist ein Vielleicht, das sich zu prüfen lohnt.",
        "subs": { "bf": "1 Mrd. Namen · 7 Hashes" },
        "metrics": [
          { "label": "Speicher", "value": "~1,2 GB" },
          { "label": "False Positives", "value": "1%" },
          { "label": "Gesparte DB-Reads", "value": "99%" }
        ],
        "flows": [ "Name", "1%" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Bloom-Filter sagt, eine URL ist NICHT in der Liste bekannter Malware-Seiten. Wie sicher kannst du sein?",
        "options": [
          "Etwa 99%, die False-Positive-Rate",
          "Ganz sicher: Ein 0-Bit heißt, sie wurde nie hinzugefügt",
          "Gar nicht, bis du die Datenbank prüfst",
          "Kommt darauf an, wie viele Hashes passten"
        ],
        "why": "Bloom-Filter haben keine False Negatives. Eine URL hinzuzufügen setzt alle ihre Bits, also beweist eine 0 darunter, dass sie nie hinzugefügt wurde."
      },
      {
        "q": "Die False-Positive-Rate deines Filters ist von 1% auf 20% gestiegen. Was ist am wahrscheinlichsten passiert?",
        "options": [
          "Eine Hash-Funktion ist kaputt",
          "Es wurden weit mehr Einträge hinzugefügt als geplant, also sind die meisten Bits jetzt 1",
          "Es wurden Einträge daraus gelöscht",
          "Die Datenbank wurde langsamer"
        ],
        "why": "Je mehr 1en das Array füllen, desto mehr Lookups finden alle ihre Bits von anderen Einträgen gesetzt. Dimensioniere den Filter für die erwartete Anzahl oder baue ihn größer neu."
      }
    ]
  }
});
