// Deutsch: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-ride-matching": {
    "title": "Ride Matching entwerfen",
    "summary": "Fahrer melden ihre Position alle 4 s an einen Geohash-Index; eine Fahrgästin in der Innenstadt wird mit einem von 3 Fahrern im Umkreis von 1 km verbunden.",
    "nodes": {
      "drv": { "label": "Fahrer", "sub": "GPS alle 4 s" },
      "loc": { "label": "Location-Service", "sub": "Lat/Long → Zelle" },
      "cw": { "label": "9q8yv", "sub": "0 Fahrer" },
      "cc": { "label": "9q8yy", "sub": "2 Fahrer" },
      "ce": { "label": "9q8yz", "sub": "1 Fahrer" },
      "rider": { "label": "Fahrgästin", "sub": "Innenstadt, 18:05" },
      "match": { "label": "Matching-Service", "sub": "sucht, rankt, bietet an" }
    },
    "edges": {
      "d-l": "Position",
      "l-c": "Update",
      "l-e": "umgezogen",
      "r-m": "Anfrage",
      "m-c": "in der Nähe?",
      "m-e": "Nachbarn",
      "m-d": "Angebot"
    },
    "groups": { "geo": "Geo-Index" },
    "steps": [
      {
        "title": "Eine Flut winziger Updates",
        "text": [
          "Eine Ride-App im Stadtmaßstab hat 1 Mio. aktive Fahrer. Jedes Handy sendet alle 4 Sekunden seine Position.",
          "Das sind <b>250k Positions-Writes pro Sekunde</b>, und jeder zählt nur ein paar Sekunden. Eine normale Datenbanktabelle mit Index auf Lat/Long würde schmelzen."
        ],
        "metrics": [
          { "label": "Fahrer", "value": "1 Mio." },
          { "label": "Updates", "value": "250k / s" }
        ],
        "flows": [ "Lat, Long" ]
      },
      {
        "title": "Die Karte in Zellen schneiden",
        "text": [
          "Ein <b>Geohash</b> macht aus Lat/Long einen kurzen String; nahe Punkte teilen ein Präfix. Sechs Zeichen benennen eine Zelle von etwa 1,2 km × 0,6 km.",
          "Der Location-Service legt jeden Fahrer in die Menge seiner Zelle, im Speicher gehalten (zum Beispiel Redis)."
        ],
        "takeaway": "Umkreissuche wird zu „schau in diese paar Zellen“.",
        "subs": { "cc": "3 Fahrer" },
        "flows": [ "Fahrer 42" ],
        "callout": "37.7793, −122.4193 → Zelle 9q8yy"
      },
      {
        "title": "Zellen ändern sich ständig",
        "text": [
          "Fahrer 42 überquert eine Straße in die nächste Zelle: aus 9q8yy entfernen, zu 9q8yz hinzufügen. Jeder Eintrag hat auch eine <b>Time to Live</b> von 10 s, also fällt ein verstummtes Handy von selbst heraus.",
          "Hier wird keine Historie gespeichert; Fahrten werden anderswo geloggt."
        ],
        "subs": { "cc": "2 Fahrer", "ce": "1 Fahrer" },
        "metrics": [ { "label": "Eintrags-TTL", "value": "10 s" } ],
        "flows": [ "Fahrer 42" ]
      },
      {
        "title": "Eine Fahrgästin bestellt ein Auto",
        "text": [
          "Eine Fahrgästin in der Innenstadt tippt auf „Anfordern“. Der <b>Matching-Service</b> bekommt ihre Position und berechnet ihre Zelle: 9q8yy, um 18 Uhr eine der belebtesten der Stadt."
        ],
        "metrics": [ { "label": "Anfragen", "value": "≈ 2k / s" } ],
        "flows": [ "9q8yy" ]
      },
      {
        "title": "Die Zelle und ihre Nachbarn durchsuchen",
        "text": [
          "Die Fahrgästin steht vielleicht nahe einem Zellrand, also liest der Service ihre Zelle und die 8 <b>Nachbarzellen</b> drumherum.",
          "Das ergibt 3 Fahrer im Umkreis von 1 km. Er rankt sie nach echter Fahrzeit, nicht nach Luftlinie."
        ],
        "metrics": [
          { "label": "Kandidaten", "value": "3 in 1 km" },
          { "label": "Beste ETA", "value": "3 Min" }
        ],
        "flows": [ "lesen", "lesen", "2", "1" ]
      },
      {
        "title": "Immer nur einem Fahrer anbieten",
        "text": [
          "Der beste Fahrer bekommt ein <b>Angebot</b> mit 15 Sekunden zum Annehmen und wird gesperrt, damit niemand sonst dasselbe Auto angeboten bekommt. Bei Ablehnung oder Timeout bekommt es der nächste.",
          "Fahrer 42 nimmt an; die Fahrgästin sieht das Auto auf der Karte."
        ],
        "metrics": [
          { "label": "Annahmefenster", "value": "15 s" },
          { "label": "Matching-Zeit", "value": "≈ 4 s" }
        ],
        "flows": [ "Angebot", "annehmen", "Auto in 3 Min" ]
      },
      {
        "title": "Das ganze Design",
        "text": [
          "Schreibpfad: Fahrer streamen Positionen in einen Geohash-Index im Speicher, mit kurzen TTLs. Lesepfad: Zelle der Fahrgästin plus Nachbarn, nach ETA ranken, mit Sperre anbieten.",
          "Sharde den Index nach Stadt oder Region; eine belebte Innenstadt lässt sich in kleinere Zellen teilen."
        ],
        "takeaway": "Mach aus „wer ist in meiner Nähe?“ einen Lookup weniger bekannter Zellen.",
        "flows": [ "GPS", "Update", "Anfrage", "lesen" ]
      }
    ],
    "quiz": [
      {
        "q": "Warum liest der Matching-Service neben der Zelle der Fahrgästin auch die 8 Nachbarzellen?",
        "options": [
          "Um die Last auf Server zu verteilen",
          "Ein Fahrer 50 m entfernt kann in der Nachbarzelle sein, wenn die Fahrgästin nahe am Rand steht",
          "Nachbarzellen halten die Historie der Fahrer",
          "Geohash verlangt, 9 Zellen zu lesen"
        ],
        "why": "Zellgrenzen sind willkürlich. Den umgebenden Ring zu prüfen, erwischt nahe Fahrer auf der anderen Seite einer Grenze."
      },
      {
        "q": "Eine Innenstadtzelle hält zur Rushhour 400 Fahrer, und Suchen werden langsam. Was ist eine sinnvolle Lösung?",
        "options": [
          "Längere Geohashes (kleinere Zellen) in dichten Gebieten nutzen",
          "Fahrer bitten, nur alle 60 s zu aktualisieren",
          "Den Index in eine relationale Datenbank verlegen",
          "Den ersten gefundenen Fahrer zurückgeben"
        ],
        "why": "Die Zellgröße sollte der Dichte folgen. Kleinere Zellen in der Innenstadt halten jeden Lookup klein; ruhige Vororte können größere Zellen nutzen."
      }
    ]
  },
  "design-flash-sale": {
    "title": "Einen Ticket-Flash-Sale entwerfen",
    "summary": "1 Mio. Fans wollen um 10:00 50k Plätze: ein Warteraum, ein atomarer Bestandszähler und 10-minütige Holds halten den Verkauf fair und nie überbucht.",
    "nodes": {
      "fans": { "label": "Fans", "sub": "1 Mio. um 10:00" },
      "room": { "label": "Warteraum", "sub": "lässt 2.000/s rein" },
      "api": { "label": "Buchungs-Service", "sub": "verkauft Plätze" },
      "stock": { "label": "Platzzähler", "sub": "50.000 übrig" },
      "holds": { "label": "Holds", "sub": "laufen in 10 Min ab" },
      "pay": { "label": "Zahlung", "sub": "90 $ pro Platz" }
    },
    "edges": {
      "f-a": "Kaufen!",
      "f-r": "anstellen",
      "r-a": "du bist dran",
      "a-s": "DECR",
      "a-h": "Platz halten",
      "h-p": "zahlen"
    },
    "steps": [
      {
        "title": "1 Mio. Menschen, ein Button, 50k Plätze",
        "text": [
          "Eine Stadiontour geht um 10:00 in den Verkauf. Eine Million Fans drücken innerhalb derselben zwei Sekunden auf „Kaufen“, für 50.000 Plätze.",
          "Direkt an den Buchungs-Service geschickt, ist das eine <b>Thundering Herd</b>: 500k Requests pro Sekunde, Timeouts und wütende Fans, die es erneut versuchen."
        ],
        "metrics": [
          { "label": "Fans", "value": "1 Mio." },
          { "label": "Plätze", "value": "50.000" },
          { "label": "Spitze", "value": "500k Req/s" }
        ],
        "flows": [ "kaufen" ]
      },
      {
        "title": "Ein virtueller Warteraum",
        "text": [
          "Setz einen <b>Warteraum</b> davor. Jeder Fan bekommt einen Platz in der Schlange und eine Seite, die seine Position zeigt; der Raum lässt 2.000 Menschen pro Sekunde herein.",
          "Der Buchungs-Service sieht nur eine Last, die er schafft, und die Schlange ist fair: Wer zuerst kommt, mahlt zuerst."
        ],
        "takeaway": "Mach aus einer Spitze eine stetige Schlange.",
        "metrics": [ { "label": "Buchungslast", "value": "2.000 / s" } ],
        "flows": [ "anstellen", "nächster" ],
        "callout": "Du bist #412.881. Etwa 3 Min."
      },
      {
        "title": "Nie überbuchen: ein atomarer Zähler",
        "text": [
          "Der Bestand liegt in einem Zähler, zum Beispiel in Redis. Jeder Käufer führt ein <b>atomares Dekrement</b> aus: Ergebnis ≥ 0, du hast einen Platz; unter 0, ausverkauft.",
          "Zwei Käufer können nie denselben letzten Platz bekommen, und es wird kein Lock gehalten."
        ],
        "subs": { "stock": "49.999 übrig" },
        "metrics": [ { "label": "Überbucht", "value": "0" } ],
        "flows": [ "DECR", "49.999" ]
      },
      {
        "title": "Den Platz halten, einen Timer starten",
        "text": [
          "Der Käufer hat jetzt einen <b>Hold</b>: einen reservierten Platz, der in 10 Minuten abläuft. Solange er gilt, kann ihn niemand sonst nehmen.",
          "Der Fan sieht einen Countdown und geht zur Kasse."
        ],
        "flows": [ "Hold A17" ],
        "callout": "Platz A17 · läuft 10:14 ab"
      },
      {
        "title": "Zahlen, bevor der Timer abläuft",
        "text": [
          "Die Kasse belastet 90 $. Klappt die Zahlung, wird der Hold endgültig zum Ticket.",
          "Die Zahlung kann eine Minute dauern und scheitern; der Hold macht das sicher, denn der Platz wird weder doppelt verkauft noch verloren."
        ],
        "subs": { "holds": "A17 → Ticket" },
        "flows": [ "90 $", "bezahlt" ]
      },
      {
        "title": "Abgelaufene Holds gehen zurück in den Verkauf",
        "text": [
          "Etwa jeder 5. Fan zahlt nie. Läuft ein Hold ab, erhöht der Service den Zähler wieder, und der Platz geht zurück an die, die noch anstehen.",
          "Deshalb müssen Holds <b>kurz</b> sein: Lange Holds halten Plätze von echten Käufern fern."
        ],
        "subs": { "stock": "+1 wieder im Verkauf", "holds": "10.000 abgelaufen" },
        "labels": { "a-s": "INCR" },
        "metrics": [
          { "label": "Abgebrochen", "value": "≈ 20%" },
          { "label": "Weiterverkauft", "value": "10.000" }
        ],
        "flows": [ "abgelaufen", "INCR" ]
      },
      {
        "title": "Das ganze Design",
        "text": [
          "Ein Warteraum, der die Spitze formt, ein atomarer Zähler für Korrektheit, kurze Holds mit Ablauf, damit kein Bestand festhängt, und die Zahlung zuletzt.",
          "Ausverkauft in 25 Minuten; null Plätze doppelt verkauft."
        ],
        "takeaway": "Die Menge einreihen, atomar dekrementieren, kurz halten.",
        "subs": { "stock": "0 übrig", "holds": "50.000 Tickets" },
        "labels": { "a-s": "DECR" },
        "metrics": [
          { "label": "Ausverkauft", "value": "25 Min" },
          { "label": "Überbucht", "value": "0" }
        ],
        "flows": [ "anstellen", "nächster", "DECR", "Hold", "zahlen" ]
      }
    ],
    "quiz": [
      {
        "q": "Zwei Käufer lesen im selben Moment „1 Platz übrig“ aus der Datenbank und schreiben beide „0 übrig“. Was ist schiefgelaufen?",
        "options": [
          "Der Warteraum hat zu viele Menschen hereingelassen",
          "Erst lesen, dann schreiben ist nicht atomar; ein einziges atomares Dekrement gäbe den Platz nur einem",
          "Die Hold-Zeit war zu kurz",
          "Die Zahlung lief vor dem Hold"
        ],
        "why": "Getrenntes Lesen und Schreiben lässt zwei Requests sich verschränken. Ein atomares Dekrement (oder ein bedingtes Update) macht Prüfung und Änderung zu einem Schritt."
      },
      {
        "q": "Warum laufen Platz-Holds nach 10 Minuten ab statt nach 24 Stunden?",
        "options": [
          "Redis kann Keys nicht länger speichern",
          "Abgebrochene Holds würden Plätze von Fans fernhalten, die zahlen wollen",
          "Zahlungen dauern genau 10 Minuten",
          "Um Speicher zu sparen"
        ],
        "why": "Ein Hold ist ein temporärer Lock auf knappen Bestand. Ein kurzer Ablauf gibt unbezahlte Plätze an die Schlange zurück, solange die Nachfrage noch da ist."
      }
    ]
  },
  "design-payments": {
    "title": "Ein Zahlungssystem entwerfen",
    "summary": "Eine Bestellung über 30 $ wird genau einmal belastet: ein Idempotency Key, ein Call an den Zahlungsanbieter, ein Webhook, ein doppelt geführtes Ledger und nächtlicher Abgleich.",
    "nodes": {
      "shop": { "label": "Checkout", "sub": "Bestellung #5521 · 30 $" },
      "pay": { "label": "Payment-Service", "sub": "besitzt Zahlungsstatus" },
      "idem": { "label": "Idempotency Keys", "sub": "Key → Ergebnis" },
      "psp": { "label": "Kartenanbieter", "sub": "PSP, z. B. Stripe" },
      "ledger": { "label": "Ledger", "sub": "append-only" },
      "recon": { "label": "Abgleich", "sub": "nächtlicher Job" }
    },
    "edges": {
      "s-p": "zahle 30 $",
      "p-i": "Key gesehen?",
      "p-x": "belasten",
      "x-p": "Webhook",
      "p-l": "2 Buchungen",
      "l-r": "unsere Daten",
      "x-r": "Abrechnungsdatei"
    },
    "steps": [
      {
        "title": "Der Retry, der doppelt belastet",
        "text": [
          "Ein Kunde zahlt 30 $ für Bestellung #5521. Der Request läuft in einem wackligen Mobilfunknetz in den Timeout, also versucht es die App erneut.",
          "Ist der erste Versuch tatsächlich durchgegangen, belastet ein naiver Service die Karte <b>zweimal</b>. Bei Zahlungen ist „mindestens einmal“ ein Bug."
        ],
        "metrics": [
          { "label": "Bestellung", "value": "30 $" },
          { "label": "Belastet", "value": "60 $" }
        ],
        "flows": [ "zahle 30 $", "Retry 30 $" ]
      },
      {
        "title": "Ein Key pro Absicht",
        "text": [
          "Der Checkout erzeugt einmal pro Bestellung einen <b>Idempotency Key</b> und schickt ihn bei jedem Versuch mit. Der Service speichert jeden Key mit seinem Ergebnis.",
          "Ein Retry mit demselben Key bekommt die gespeicherte Antwort zurück; es gibt keine zweite Belastung."
        ],
        "takeaway": "Gleicher Key, gleiches Ergebnis, eine Belastung.",
        "subs": { "idem": "k-5521 → belastet" },
        "metrics": [ { "label": "Belastet", "value": "30 $" } ],
        "flows": [ "Key k-5521", "k-5521?", "schon erledigt" ]
      },
      {
        "title": "Den Zahlungsanbieter aufrufen",
        "text": [
          "Der Service hält die Zahlung als <b>ausstehend</b> fest und bittet dann den Kartenanbieter (Payment Service Provider, kurz PSP), 30 $ zu belasten, wobei er denselben Key mitgibt, damit auch der Anbieter dedupliziert.",
          "Der Anbieter spricht mit den Kartennetzwerken und der Bank; das kann Sekunden dauern."
        ],
        "subs": { "pay": "Zahlung: ausstehend" },
        "metrics": [ { "label": "Anbieter-Call", "value": "≈ 1,5 s" } ],
        "flows": [ "belaste 30 $" ]
      },
      {
        "title": "Der Webhook bestätigt",
        "text": [
          "Die endgültige Antwort kommt als signierter <b>Webhook</b>: „Zahlung erfolgreich“. Webhooks können spät, doppelt oder in falscher Reihenfolge ankommen, also verarbeitet der Service jede Event-ID nur einmal.",
          "Erst jetzt wird die Zahlung als erfolgreich markiert."
        ],
        "subs": { "pay": "Zahlung: erfolgreich" },
        "flows": [ "erfolgreich" ],
        "callout": "evt_88f · payment.succeeded · 30,00 $"
      },
      {
        "title": "Beide Seiten ins Ledger schreiben",
        "text": [
          "Geld wird in einem <b>doppelt geführten Ledger</b> erfasst: Jede Bewegung sind zwei Zeilen, die sich aufheben. Kunde mit 30 $ belasten, Händler 30 $ gutschreiben.",
          "Zeilen werden nie geändert; eine Erstattung sind zwei neue Zeilen. Die Summe aller Zeilen ist immer null."
        ],
        "takeaway": "Ergibt die Summe nicht null, stimmt etwas nicht.",
        "subs": { "ledger": "Summe der Buchungen = 0 $" },
        "metrics": [
          { "label": "Soll", "value": "30 $" },
          { "label": "Haben", "value": "30 $" },
          { "label": "Saldo", "value": "0 $" }
        ],
        "flows": [ "−30 $ Kunde", "+30 $ Händler" ]
      },
      {
        "title": "Jede Nacht mit dem Anbieter abgleichen",
        "text": [
          "Jede Nacht vergleicht ein <b>Abgleich</b>-Job das Ledger Zeile für Zeile mit der Abrechnungsdatei des Anbieters.",
          "Meistens stimmt alles. Jede Abweichung, etwa eine Belastung, die der Anbieter hat, aber das Ledger nicht, wird für einen Menschen markiert."
        ],
        "subs": { "recon": "1 Abweichung markiert" },
        "metrics": [
          { "label": "Abgeglichen", "value": "120.000" },
          { "label": "Zu prüfen", "value": "1" }
        ],
        "flows": [ "120.000 Zeilen", "120.001 Zeilen" ]
      },
      {
        "title": "Das ganze Design",
        "text": [
          "Idempotency Keys verhindern doppelte Belastungen, der Anbieter bewegt das Geld, Webhooks bestätigen es, das doppelt geführte Ledger erfasst es, und der Abgleich beweist es.",
          "Korrektheit schlägt hier Tempo: Jeder Schritt ist sicher wiederholbar."
        ],
        "takeaway": "Geld genau einmal = Idempotenz + Ledger + Abgleich.",
        "subs": { "recon": "alles abgeglichen" },
        "flows": [ "zahlen", "belasten", "ok", "Buchungen" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Client wiederholt eine Zahlung jedes Mal mit einem NEUEN Idempotency Key. Was passiert?",
        "options": [
          "Der Service erkennt das Duplikat trotzdem",
          "Jeder Retry sieht wie eine neue Zahlung aus und kann erneut belasten",
          "Der Anbieter lehnt alle ab",
          "Das Ledger korrigiert es automatisch"
        ],
        "why": "Der Key identifiziert die Absicht. Er muss einmal pro Bestellung erzeugt und für jeden Retry wiederverwendet werden, sonst kann Deduplizierung nicht funktionieren."
      },
      {
        "q": "Eine Erstattung über 30 $ wird ausgelöst. Wie erfasst ein doppelt geführtes Ledger sie?",
        "options": [
          "Die ursprünglichen zwei Zeilen löschen",
          "Die Kundenzeile auf 0 $ ändern",
          "Zwei neue Zeilen hinzufügen: Kunde 30 $ gutschreiben, Händler mit 30 $ belasten",
          "Eine Zeile hinzufügen: −30 $"
        ],
        "why": "Ledger sind append-only und ausgeglichen. Korrekturen sind neue Buchungspaare, also bleibt die Historie vollständig und summiert weiter auf null."
      }
    ]
  }
});
