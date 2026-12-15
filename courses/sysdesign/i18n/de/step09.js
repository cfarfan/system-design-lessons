// Deutsch: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "write-ahead-log": {
    "title": "Write-Ahead Log",
    "summary": "Eine Überweisung über 100 $ wird durch einen Stromausfall halbiert, und ein zuerst geschriebenes Log setzt sie wieder zusammen.",
    "nodes": {
      "app": { "label": "Bank-App", "sub": "100 $ Ana → Ben" },
      "db": { "label": "Datenbank", "sub": "wendet Writes an" },
      "wal": { "label": "Write-Ahead Log", "sub": "Append-only-Datei" },
      "pages": { "label": "Datenseiten", "sub": "Ana 500 $ · Ben 200 $" },
      "power": { "label": "Stromausfall", "sub": "zwischen zwei Writes" }
    },
    "edges": {
      "a-d": "Überweisung",
      "d-p": "Write",
      "d-w": "Append + fsync",
      "w-p": "Replay"
    },
    "steps": [
      {
        "title": "Eine Überweisung, zwei Writes",
        "text": [
          "Ana schickt Ben 100 $. Für die Datenbank sind das zwei getrennte Änderungen auf Platte: 100 $ von Anas Zeile abziehen, 100 $ zu Bens Zeile addieren.",
          "Beides muss passieren oder keins. Platten schreiben immer nur eine Seite auf einmal."
        ],
        "metrics": [ { "label": "Geld gesamt", "value": "700 $" } ],
        "flows": [ "100 $", "Ana −100", "Ben +100" ]
      },
      {
        "title": "Der Strom fällt mittendrin aus",
        "text": [
          "Der erste Write landet: Ana hat jetzt 400 $. Dann fällt der Strom aus, bevor Bens Zeile berührt wird.",
          "Nach dem Neustart zeigen die Seiten Ana 400 $, Ben 200 $. <b>100 $ sind verschwunden</b>, und nichts auf der Platte sagt, was gerade lief."
        ],
        "takeaway": "Ein Absturz kann zwischen zwei beliebigen Writes passieren.",
        "subs": { "pages": "Ana 400 $ · Ben 200 $" },
        "metrics": [ { "label": "Geld gesamt", "value": "600 $" } ],
        "flows": [ "Ana −100" ]
      },
      {
        "title": "Zuerst die Absicht schreiben",
        "text": [
          "Jetzt hängt die Datenbank zuerst einen Eintrag an ein <b>Write-Ahead Log</b> an: „tx 77: Ana −100, Ben +100“. Mit fsync zwingt sie ihn auf die Platte.",
          "Ans Ende einer Datei anzuhängen ist schnell und ein einziger kleiner Write."
        ],
        "subs": { "pages": "Ana 500 $ · Ben 200 $", "wal": "tx 77: Ana −100, Ben +100" },
        "metrics": [ { "label": "Log-Append", "value": "≈ 0,1 ms" } ],
        "flows": [ "tx 77" ]
      },
      {
        "title": "Committen, dann die Seiten anfassen",
        "text": [
          "Sobald der Log-Eintrag sicher ist, ist die Überweisung <b>committed</b>: Die App bekommt „OK“. Die Datenseiten werden danach aktualisiert, ruhig auch verzögert.",
          "Scheitert schon der Log-Write, wurde nichts versprochen und nichts geändert."
        ],
        "subs": { "pages": "Ana 400 $ · Ben 200 $" },
        "metrics": [ { "label": "Committed", "value": "tx 77" } ],
        "flows": [ "OK", "Ana −100" ]
      },
      {
        "title": "Wieder Absturz, dann Replay",
        "text": [
          "Der Strom fällt im selben schlechten Moment aus. Beim Neustart liest die Datenbank das Log und macht einen <b>Replay</b> jedes committeten Eintrags, dessen Seiten nicht aktuell sind.",
          "Ben bekommt seine 100 $. Die Summe stimmt wieder."
        ],
        "takeaway": "Erst loggen, dann anwenden, nach einem Absturz erneut abspielen.",
        "subs": { "pages": "Ana 400 $ · Ben 300 $" },
        "metrics": [
          { "label": "Geld gesamt", "value": "700 $" },
          { "label": "Verloren", "value": "0 $" }
        ],
        "flows": [ "Ben +100" ]
      },
      {
        "title": "Jeder nutzt diesen Trick",
        "text": [
          "Postgres, MySQL, Kafka und Dateisysteme führen alle ein Write-Ahead Log. Ein regelmäßiger <b>Checkpoint</b> schreibt Seiten auf die Platte, damit alte Log-Einträge gelöscht werden können.",
          "Dasselbe Log lässt sich auch an Replicas schicken: Sie spielen es ab, um synchron zu bleiben."
        ],
        "takeaway": "Dauerhaftigkeit kommt aus dem Log, nicht aus den Datendateien.",
        "subs": { "wal": "an Checkpoints gekürzt" },
        "flows": [ "tx 78", "Flush" ]
      }
    ],
    "quiz": [
      {
        "q": "Eine Datenbank bestätigt dem Client „gespeichert“. Was muss schon auf der Platte sein, damit dieses Versprechen einen Absturz übersteht?",
        "options": [
          "Die aktualisierten Datenseiten",
          "Der Log-Eintrag für die Änderung",
          "Ein vollständiges Backup der Tabelle",
          "Nichts, die Änderung lebt bis zum Checkpoint im Speicher"
        ],
        "why": "Der Log-Eintrag ist das Versprechen. Die Seiten lassen sich nach einem Neustart daraus durch Replay wiederherstellen."
      },
      {
        "q": "Warum ist Anhängen ans Log schneller, als die Datenseiten direkt zu aktualisieren?",
        "options": [
          "Das Log liegt nur im RAM",
          "Das Log ist komprimiert",
          "Es ist ein sequenzieller Write am Dateiende statt mehrerer verstreuter Writes",
          "Das Log überspringt fsync"
        ],
        "why": "Sequenzielle Appends sind auf jeder Platte günstig; verstreute Seiten-Updates nicht. Deshalb kostet erst Loggen wenig."
      }
    ]
  },
  "outbox-pattern": {
    "title": "Das Outbox-Pattern",
    "summary": "Eine Bestellung wird gespeichert, aber der E-Mail-Service erfährt nie davon; eine Outbox-Tabelle in derselben Transaktion schließt die Lücke.",
    "nodes": {
      "svc": { "label": "Order-Service", "sub": "Checkout" },
      "orders": { "label": "Tabelle orders", "sub": "#1042 · 58 $" },
      "outbox": { "label": "Tabelle outbox", "sub": "zu sendende Events" },
      "broker": { "label": "Message Broker", "sub": "Kafka-Topic" },
      "relay": { "label": "Relay", "sub": "pollt jede 1 s" },
      "email": { "label": "E-Mail-Service", "sub": "sendet Belege" }
    },
    "edges": {
      "s-o": "INSERT order",
      "s-b": "publizieren",
      "b-e": "Bestellung erstellt",
      "s-x": "INSERT event",
      "x-r": "ungesendete Zeilen",
      "r-b": "publizieren"
    },
    "groups": { "tx": "eine DB-Transaktion" },
    "steps": [
      {
        "title": "Bestellung speichern, dann allen Bescheid sagen",
        "text": [
          "Ein Shop speichert Bestellung #1042 in seiner Datenbank und publiziert dann „Bestellung erstellt“ an einen Message Broker. Der E-Mail-Service hört zu und schickt den Beleg.",
          "Das sind zwei Writes in zwei verschiedene Systeme. Das nennt man einen <b>Dual Write</b>."
        ],
        "metrics": [ { "label": "Bestellungen / Tag", "value": "40.000" } ],
        "flows": [ "#1042", "Event", "Event" ]
      },
      {
        "title": "Der Absturz dazwischen",
        "text": [
          "Die Datenbank committet #1042. Einen Moment später startet der Service während eines Deploys neu, bevor der Publish-Call läuft.",
          "Die Bestellung existiert, aber der E-Mail-Service erfährt nie davon. Tausch die Reihenfolge der Writes, und du bekommst den umgekehrten Bug: einen Beleg für eine Bestellung, die nie gespeichert wurde."
        ],
        "takeaway": "Keine Transaktion umfasst eine Datenbank und einen Broker.",
        "metrics": [ { "label": "Verlorene Events / Tag", "value": "≈ 12" } ],
        "flows": [ "#1042" ],
        "callout": "Kein Beleg für #1042"
      },
      {
        "title": "Das Event neben die Bestellung schreiben",
        "text": [
          "Statt zu publizieren, fügt der Service das Event in eine <b>Outbox-Tabelle</b> in derselben Datenbank ein, in derselben Transaktion wie die Bestellung.",
          "Beide Zeilen committen zusammen oder keine. Es bleibt keine Lücke für einen Absturz."
        ],
        "takeaway": "Eine Datenbank, eine Transaktion, zwei Zeilen.",
        "subs": { "outbox": "1042 · ungesendet" },
        "metrics": [ { "label": "Transaktionen", "value": "1" } ],
        "flows": [ "#1042", "Event" ]
      },
      {
        "title": "Ein Relay übernimmt das Publizieren",
        "text": [
          "Ein kleiner <b>Relay</b>-Prozess liest ungesendete Zeilen aus der Outbox, publiziert jede an den Broker und markiert sie dann als gesendet.",
          "Ist der Broker down, warten die Zeilen einfach. Die E-Mail kommt ein paar Sekunden zu spät statt nie."
        ],
        "subs": { "outbox": "1042 · gesendet" },
        "metrics": [
          { "label": "Verzögerung", "value": "≈ 1 s" },
          { "label": "Verlorene Events", "value": "0" }
        ],
        "flows": [ "1042", "Event", "Event" ]
      },
      {
        "title": "Manchmal doppelt",
        "text": [
          "Stürzt das Relay nach dem Publizieren ab, aber bevor es die Zeile als gesendet markiert, publiziert es das Event nach dem Neustart erneut. Die Zustellung ist <b>At-least-once</b>.",
          "Also merkt sich der E-Mail-Service die bearbeiteten Event-IDs und überspringt Wiederholungen."
        ],
        "takeaway": "Outbox + idempotenter Consumer = genau eine E-Mail.",
        "flows": [ "1042", "1042 erneut" ],
        "callout": "1042 schon gesehen, überspringen"
      },
      {
        "title": "Das ganze Pattern",
        "text": [
          "Schreib Daten und Event in einer Transaktion; lass ein Relay das Event hinausbringen. Manche Teams ersetzen das pollende Relay durch <b>Change Data Capture</b>, das stattdessen das Datenbank-Log mitliest."
        ],
        "takeaway": "Schreib nie gleichzeitig in zwei Systeme; schreib einmal, dann leite weiter.",
        "flows": [ "Event", "Event", "Event", "Event" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Service ändert den Tarif eines Nutzers in Postgres und muss Billing über RabbitMQ benachrichtigen. Was passiert beim Outbox-Pattern innerhalb der Datenbanktransaktion?",
        "options": [
          "Tarif ändern und an RabbitMQ publizieren",
          "Tarif ändern und eine Zeile „Tarif geändert“ in eine Outbox-Tabelle einfügen",
          "Nur den Tarif ändern; Billing pollt die Users-Tabelle",
          "Erst publizieren, dann den Tarif ändern, wenn das Publizieren geklappt hat"
        ],
        "why": "Nur Dinge in derselben Datenbank können atomar committen, also wird das Event dort als Zeile gespeichert. Ein Relay publiziert es danach."
      },
      {
        "q": "Das Relay publiziert ein Event vielleicht doppelt. Was macht das harmlos?",
        "options": [
          "Consumer überspringen Event-IDs, die sie schon verarbeitet haben",
          "Der Broker löscht Duplikate automatisch",
          "Zwei Relays statt einem betreiben",
          "Die Outbox-Tabelle schreibgeschützt machen"
        ],
        "why": "Outbox liefert At-least-once-Zustellung. Idempotente Consumer machen daraus eine Wirkung, die genau einmal eintritt."
      }
    ]
  },
  "saga": {
    "title": "Sagas: rückgängig machen statt Rollback",
    "summary": "Eine Reisebuchung umfasst Flug-, Hotel- und Mietwagen-Service; scheitert der Mietwagen, storniert die Saga Hotel und Flug.",
    "nodes": {
      "orch": { "label": "Reise-Service", "sub": "bucht die ganze Reise" },
      "flight": { "label": "Flug-Service", "sub": "eigene Datenbank" },
      "hotel": { "label": "Hotel-Service", "sub": "eigene Datenbank" },
      "car": { "label": "Mietwagen-Service", "sub": "eigene Datenbank" },
      "log": { "label": "Saga-Log", "sub": "Flug ✓ Hotel ✓ Auto ✗ → Undo" }
    },
    "edges": {
      "o-f": "buchen",
      "o-h": "buchen",
      "o-c": "buchen",
      "o-l": "festhalten"
    },
    "steps": [
      {
        "title": "Eine Reise, drei Datenbanken",
        "text": [
          "Ein Reisender bucht eine Reise für 1.240 $: Flug, Hotel und Mietwagen. Jedes ist ein eigener Service mit eigener Datenbank.",
          "Eine <b>verteilte Transaktion</b> über alle drei würde in jedem Locks halten, während sie aufeinander warten: langsam und fragil."
        ],
        "metrics": [
          { "label": "Reise", "value": "1.240 $" },
          { "label": "Services", "value": "3" }
        ]
      },
      {
        "title": "Schritt 1: den Flug buchen",
        "text": [
          "Eine <b>Saga</b> teilt die Reise in lokale Schritte. Jeder Schritt committet sofort in seinem eigenen Service.",
          "Der Flug-Service reserviert Platz 14C und committet. Dieser Teil ist jetzt real."
        ],
        "subs": { "flight": "Platz 14C · 620 $" },
        "flows": [ "buchen", "OK" ]
      },
      {
        "title": "Schritt 2: das Hotel buchen",
        "text": [
          "Als Nächstes bucht der Hotel-Service zwei Nächte in seiner eigenen <b>lokalen Transaktion</b> und committet ebenfalls.",
          "Zwei von drei Schritten sind erledigt, und beide stehen schon in ihren Datenbanken. Es bleibt nichts, was man im üblichen Sinn „zurückrollen“ könnte."
        ],
        "subs": { "hotel": "2 Nächte · 380 $" },
        "metrics": [ { "label": "Committed", "value": "1.000 $" } ],
        "flows": [ "buchen", "OK" ]
      },
      {
        "title": "Schritt 3 scheitert: keine Autos mehr",
        "text": [
          "Der Mietwagen-Service antwortet: ausgebucht. Die Reise kann nicht stattfinden, doch der Reisende hält schon einen Flug und ein Hotel, die er nicht nutzen wird. Das ist ein <b>Teilausfall</b>."
        ],
        "subs": { "car": "0 Autos am 3. Mai" },
        "metrics": [ { "label": "Committed", "value": "1.000 $" } ],
        "flows": [ "buchen", "ausgebucht" ],
        "callout": "409: keine Autos verfügbar"
      },
      {
        "title": "Rückgängig machen mit Kompensationen",
        "text": [
          "Jeder Schritt hat eine <b>kompensierende Aktion</b>: einen Gegenschritt, der seine Wirkung aufhebt. Die Saga führt sie in umgekehrter Reihenfolge aus: erst Hotel stornieren, dann Flug stornieren.",
          "Die Daten wurden nie zurückgerollt; sie wurden durch neue Writes rückgängig gemacht."
        ],
        "takeaway": "Eine Saga rollt nicht zurück; sie kompensiert.",
        "subs": { "hotel": "storniert · erstattet", "flight": "storniert · erstattet" },
        "labels": { "o-h": "stornieren", "o-f": "stornieren" },
        "metrics": [ { "label": "Committed", "value": "0 $" } ],
        "flows": [ "stornieren", "stornieren" ]
      },
      {
        "title": "Merk dir, wo du stehst",
        "text": [
          "Der Reise-Service schreibt jeden Schritt in ein Saga-Log, damit er nach einem Absturz mittendrin weitermachen oder kompensieren kann. Ein zentraler Koordinator wie dieser heißt <b>Orchestrierung</b>.",
          "Kompensationen müssen sicher wiederholbar sein, und für manche Wirkungen (eine schon verschickte E-Mail) kann man sich nur entschuldigen."
        ],
        "takeaway": "Jeder Schritt: ausführen, festhalten, wissen, wie man ihn rückgängig macht.",
        "metrics": [ { "label": "Endzustand", "value": "nichts gebucht" } ],
        "flows": [ "Hotel rückgängig", "Flug rückgängig" ]
      }
    ],
    "quiz": [
      {
        "q": "Eine Bestell-Saga hat Bestand reserviert, dann scheiterte die Kartenbelastung. Was sollte als Nächstes passieren?",
        "options": [
          "Die Bestandsdatenbank auf den Moment vor der Bestellung zurückrollen",
          "Die Kompensation ausführen: den reservierten Bestand freigeben",
          "Die Belastung endlos wiederholen, bis sie klappt",
          "Den Bestand reserviert lassen; ein Nachtjob wird es bemerken"
        ],
        "why": "Frühere Schritte sind schon committed. Eine Saga macht sie mit expliziten kompensierenden Aktionen rückgängig, in umgekehrter Reihenfolge."
      },
      {
        "q": "Warum müssen Kompensationen in Sagas idempotent sein?",
        "options": [
          "Damit sie schneller laufen",
          "Weil der Koordinator ein Storno nach einem Absturz oder Timeout erneut senden kann",
          "Weil Datenbanken das Löschen von Zeilen verbieten",
          "Damit zwei Sagas sich ein Log teilen können"
        ],
        "why": "Nach einem Absturz kann der Koordinator nicht wissen, ob sein Storno angekommen ist, also sendet er es erneut. Zweimal ausgeführt muss es dieselbe Wirkung haben wie einmal."
      }
    ]
  }
});
