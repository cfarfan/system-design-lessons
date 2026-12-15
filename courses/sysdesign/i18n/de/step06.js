// Deutsch: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "queue-spike": {
    "title": "Eine Queue fängt die Spitze ab",
    "summary": "Am Black Friday treffen 5.000 Bestellungen/s auf Worker, die 1.000/s schaffen; eine Queue macht aus der Überlast eine kurze Wartezeit.",
    "nodes": {
      "shop": { "label": "Kunden", "sub": "Black Friday" },
      "api": { "label": "Checkout-API", "sub": "nimmt Bestellungen" },
      "q": { "label": "Bestell-Queue", "sub": "leer" },
      "wk": { "label": "Worker", "sub": "1.000 Bestell./s" }
    },
    "edges": {
      "s-a": "Checkout",
      "a-w": "aufrufen und warten",
      "a-q": "einreihen",
      "q-w": "abholen"
    },
    "steps": [
      {
        "title": "Die Spitze: 5× mehr Bestellungen, als Worker schaffen",
        "text": [
          "Um Mitternacht am Black Friday schicken Kunden 5.000 Bestellungen pro Sekunde. Die Worker, die Karten belasten und Bestand reservieren, schaffen 1.000/s.",
          "Ruft die API sie direkt auf und wartet, laufen 4 von 5 Requests in den Timeout, und der Kunde sieht einen Fehler."
        ],
        "metrics": [
          { "label": "Eingehend", "value": "5.000/s" },
          { "label": "Kapazität", "value": "1.000/s" },
          { "label": "Fehler", "value": "80%" }
        ],
        "flows": [ "Bestellung", "Bestellung", "Timeout" ]
      },
      {
        "title": "Bestellung in eine Queue legen und sofort antworten",
        "text": [
          "Setz eine <b>Message Queue</b> dazwischen. Die API schreibt die Bestellung in die Queue, was eine Millisekunde dauert, und sagt dem Kunden sofort „Bestellung erhalten“.",
          "Niemand wartet mehr auf den langsamen Teil."
        ],
        "takeaway": "Der Producer antwortet sofort; die Arbeit passiert später.",
        "subs": { "q": "Bestellungen warten" },
        "metrics": [
          { "label": "Antwort", "value": "30 ms" },
          { "label": "Fehler", "value": "0%" }
        ],
        "flows": [ "Bestellung", "Bestellung", "erhalten" ]
      },
      {
        "title": "Worker holen in ihrem eigenen Tempo ab",
        "text": [
          "Die Worker nehmen Bestellungen so schnell aus der Queue, wie sie können, 1.000 pro Sekunde, nicht schneller. Die Spitze sehen sie nie; sie sehen nur eine Queue, die nie leer ist.",
          "Diese Trennung heißt <b>Entkopplung</b>: Jede Seite läuft in ihrem eigenen Tempo."
        ],
        "metrics": [ { "label": "Abbaurate", "value": "1.000/s" } ],
        "flows": [ "Bestellung" ]
      },
      {
        "title": "Währenddessen wächst die Queue",
        "text": [
          "Rein 5.000/s, raus 1.000/s: Die Queue gewinnt jede Sekunde 4.000 Bestellungen. Nach einer 5-minütigen Spitze hält sie 1,2 Millionen Bestellungen. Dieser <b>Rückstau</b> ist die Überlast, sicher gespeichert statt in Fehler verwandelt."
        ],
        "subs": { "q": "1,2 Mio. warten" },
        "metrics": [
          { "label": "Rein", "value": "5.000/s" },
          { "label": "Raus", "value": "1.000/s" },
          { "label": "Rückstau", "value": "1,2 Mio." }
        ],
        "flows": [ "5.000/s", "1.000/s" ]
      },
      {
        "title": "Die Spitze endet, die Queue leert sich",
        "text": [
          "Nach Mitternacht sinkt der Traffic auf 200 Bestellungen/s. Die Worker laufen weiter mit 1.000/s, also schrumpft der Rückstau um 800 pro Sekunde und ist in etwa 25 Minuten weg. Jede Bestellung blieb erhalten; manche Bestätigungsmails kamen nur später."
        ],
        "takeaway": "Eine Queue macht aus einer Spitze eine Verzögerung statt Fehlern. Fängt die Queue die Spitze ab, dimensioniere Worker für den Schnitt.",
        "subs": { "q": "wieder leer" },
        "metrics": [
          { "label": "Rückstau", "value": "0" },
          { "label": "Abgebaut in", "value": "~25 Min" },
          { "label": "Verloren", "value": "0" }
        ],
        "flows": [ "200/s", null, "1.000/s" ]
      }
    ],
    "quiz": [
      {
        "q": "Uploads von Profilvideos steigen jeden Abend auf das 10-Fache. Transcoding dauert je 30 s. Was bringt dir eine Queue vor den Transcodern?",
        "options": [
          "Schnelleres Transcoding jedes Videos",
          "Uploads, die sofort zurückkehren, während das Transcoding etwas später fertig wird",
          "Keine Transcoding-Worker mehr nötig",
          "Eine Garantie, dass der Rückstau nie wächst"
        ],
        "why": "Eine Queue macht die Arbeit nicht schneller; sie entkoppelt das Annehmen vom Erledigen, sodass die Spitze zur Wartezeit wird."
      },
      {
        "q": "Bestellungen kommen den ganzen Tag mit 1.500/s, und Worker schaffen 1.000/s. Was passiert mit einer Queue?",
        "options": [
          "Sie fängt die Differenz für immer ab",
          "Der Rückstau wächst endlos; du brauchst mehr Worker",
          "Die Worker werden schneller, um mitzuhalten",
          "Bestellungen werden in falscher Reihenfolge verarbeitet"
        ],
        "why": "Eine Queue glättet nur Spitzen. Liegt der Eingang im Schnitt über der Abbaurate, wächst der Rückstau, bis etwas bricht."
      }
    ]
  },
  "backpressure": {
    "title": "Backpressure",
    "summary": "Katalog-Importer schieben 3.000 Artikel/s in eine Queue, die 1.000/s abbaut; ein Limit von 100k und ein „429, später erneut“ halten den Broker am Leben.",
    "nodes": {
      "imp": { "label": "Katalog-Importer", "sub": "senden 3.000 Artikel/s" },
      "api": { "label": "Ingest-API", "sub": "nimmt Artikel an" },
      "q": { "label": "Queue-Broker", "sub": "RAM 16 GB" },
      "wk": { "label": "Worker", "sub": "1.000 Artikel/s" },
      "lim": { "label": "Limit: 100.000 Artikel", "sub": "voll → neue Arbeit ablehnen" }
    },
    "edges": {
      "i-a": "Artikel",
      "a-q": "einreihen",
      "q-w": "abholen"
    },
    "steps": [
      {
        "title": "Producer überholen Consumer",
        "text": [
          "Jede Nacht laden Partnershops (die <b>Producer</b>) ihre Kataloge hoch: 3.000 Artikel pro Sekunde. Die Worker, die Fotos skalieren und Artikel indizieren (die <b>Consumer</b>), schaffen 1.000/s.",
          "Die Queue fängt die Differenz ab, jede Sekunde 2.000 Artikel mehr, und sie wächst weiter."
        ],
        "subs": { "q": "2 Mio. warten · wächst" },
        "metrics": [
          { "label": "Rein", "value": "3.000/s" },
          { "label": "Raus", "value": "1.000/s" },
          { "label": "Queue", "value": "+2.000/s" }
        ],
        "flows": [ "3.000/s", null, "1.000/s" ]
      },
      {
        "title": "Eine unbegrenzte Queue verschiebt nur den Absturz",
        "text": [
          "Jeder Artikel belegt 2 KB. Nach etwa einer Stunde füllen 8 Millionen wartende Artikel alle 16 GB Speicher des Brokers, und er stürzt ab und verliert alles, was er hielt.",
          "Eine Queue <b>ohne Limit</b> beseitigt keine Überlast; sie versteckt sie, bis sie explodiert."
        ],
        "takeaway": "Jede Queue braucht ein Größenlimit.",
        "subs": { "q": "Speicher voll · tot" },
        "metrics": [
          { "label": "RAM belegt", "value": "16 / 16 GB" },
          { "label": "Verloren", "value": "8 Mio." }
        ],
        "flows": [ "Artikel" ]
      },
      {
        "title": "Gib der Queue ein Limit",
        "text": [
          "Mach daraus eine <b>Bounded Queue</b>: höchstens 100.000 Artikel, etwa 200 MB. Das sind 100 Sekunden Arbeit für die Worker: genug, um eine Spitze zu glätten, klein genug, um nie den Speicher zu gefährden."
        ],
        "subs": { "q": "max. 100.000 Artikel" },
        "metrics": [
          { "label": "Limit", "value": "100.000" },
          { "label": "Speicher", "value": "~200 MB" }
        ]
      },
      {
        "title": "Voll? Sag „nicht jetzt“",
        "text": [
          "Fünfzig Sekunden nach Beginn des Uploads ist die Queue voll. Statt mehr anzunehmen, antwortet die API mit <code>429 Too Many Requests</code> und dem Hinweis, es später erneut zu versuchen. Dieser Gegendruck auf den Sender heißt <b>Backpressure</b>."
        ],
        "subs": { "q": "voll · 100.000" },
        "metrics": [
          { "label": "Queue", "value": "100k / 100k" },
          { "label": "Abgelehnt", "value": "2.000/s" }
        ],
        "flows": [ "Artikel", "429" ],
        "callout": "429 Too Many Requests, erneut in 5 s"
      },
      {
        "title": "Producer bremsen, nichts bricht",
        "text": [
          "Die Importer machen <b>Backoff</b>: Sie warten 5 Sekunden und versuchen es erneut, also sinkt ihre echte Rate auf das, was die Worker schaffen. Der Upload endet später, aber jeder Artikel kommt an, und der Broker bleibt gesund."
        ],
        "takeaway": "Backpressure schiebt das Warten zurück zu dem, der es sich leisten kann: dem Sender.",
        "subs": { "imp": "gebremst auf 1.000/s", "q": "stabil" },
        "metrics": [
          { "label": "Rein", "value": "1.000/s" },
          { "label": "Raus", "value": "1.000/s" },
          { "label": "Verloren", "value": "0" }
        ],
        "flows": [ "1.000/s", null, "1.000/s" ]
      }
    ],
    "quiz": [
      {
        "q": "Die Queue deiner Log-Pipeline wächst in Stoßzeiten immer weiter, und der Broker ist zweimal abgestürzt. Was behebt die Ursache?",
        "options": [
          "Dem Broker doppelt so viel Speicher geben",
          "Die Queue begrenzen und Producer bremsen oder unwichtige Logs verwerfen lassen, wenn sie voll ist",
          "Den Broker jede Stunde neu starten",
          "Eine zweite unbegrenzte Queue davorsetzen"
        ],
        "why": "Mehr Speicher kauft nur Zeit. Ein Limit plus ein Signal zurück an die Producer hält den Eingang auf dem Niveau, das Consumer verarbeiten können."
      }
    ]
  },
  "batch-vs-stream": {
    "title": "Batch vs. Stream",
    "summary": "Eine Bank erkennt eine gestohlene Karte entweder im Betrugsreport von morgen oder 2 Sekunden nach der verdächtigen Abbuchung.",
    "nodes": {
      "pay": { "label": "Kartenzahlungen", "sub": "40 Mio. am Tag" },
      "lake": { "label": "Data Lake", "sub": "Zahlungen von heute" },
      "job": { "label": "Nachtjob", "sub": "läuft um 02:00" },
      "rep": { "label": "Report", "sub": "fertig 09:00" },
      "st": { "label": "Event Stream", "sub": "ein Event pro Zahlung" },
      "chk": { "label": "Betrugsprüfer", "sub": "bewertet jede Zahlung" },
      "blk": { "label": "Karte sperren", "sub": "SMS gesendet" }
    },
    "edges": {
      "p-l": "anhängen",
      "l-j": "alles lesen",
      "p-s": "publizieren",
      "s-c": "Events"
    },
    "groups": { "g-batch": "Batch · einmal pro Nacht", "g-stream": "Stream · jedes Event" },
    "steps": [
      {
        "title": "Eine gestohlene Karte um 14:02",
        "text": [
          "Eine Bank verarbeitet 40 Millionen Kartenzahlungen am Tag. Um 14:02 wird eine Karte aus Lissabon plötzlich in einem anderen Land mit 900 $ belastet. Jede Zahlung wird an einen Data Lake angehängt.",
          "Wie schnell merkt es die Bank?"
        ],
        "metrics": [ { "label": "Zahlungen / Tag", "value": "40 Mio." } ],
        "flows": [ "900 $", "Zahlung" ],
        "callout": "14:02 · 900 $ · Karte aus Lissabon im Ausland genutzt"
      },
      {
        "title": "Batch: den ganzen Tag auf einmal verarbeiten",
        "text": [
          "Um 02:00 liest ein <b>Batch</b>-Job alle 40 Millionen Zahlungen von gestern in einem Rutsch und sucht nach Mustern. Er ist einfach, günstig und sieht alles zusammen."
        ],
        "metrics": [
          { "label": "Gelesene Zeilen", "value": "40 Mio." },
          { "label": "Laufzeit", "value": "45 Min" }
        ],
        "flows": [ "40 Mio. Zeilen" ]
      },
      {
        "title": "Der Report kommt am nächsten Morgen",
        "text": [
          "Der Betrugsreport ist um 09:00 fertig. Er markiert die Karte korrekt, aber 19 Stunden nach der ersten Zahlung. Bis dahin hat der Dieb 14 weitere Einkäufe gemacht.",
          "Batch-Antworten sind vollständig, aber immer über die Vergangenheit. Die Verzögerung heißt <b>Latenz</b>, und hier kostet sie Geld."
        ],
        "takeaway": "Batch: günstig und gründlich, aber Stunden hinterher.",
        "metrics": [
          { "label": "Erkannt nach", "value": "19 h" },
          { "label": "Betrugszahlungen", "value": "15 · 6.300 $" }
        ],
        "flows": [ "markiert" ]
      },
      {
        "title": "Stream: jede Zahlung sofort publizieren",
        "text": [
          "Jetzt wird jede Zahlung zusätzlich in einen Event Stream publiziert, sobald sie genehmigt ist. Ein Betrugsprüfer liest den Stream fortlaufend, ein Event nach dem anderen. Das ist <b>Stream Processing</b>."
        ],
        "metrics": [ { "label": "Events / s", "value": "~460" } ],
        "flows": [ "Zahlung", "Zahlung" ]
      },
      {
        "title": "2 Sekunden später gesperrt",
        "text": [
          "Der Prüfer vergleicht die 900-$-Zahlung mit der jüngsten Historie der Karte: vor einer Stunde Lissabon, jetzt Ausland. Er stuft sie als Betrug ein und sperrt die Karte innerhalb von 2 Sekunden. Die nächste Zahlung wird abgelehnt."
        ],
        "takeaway": "Stream: auf jedes Event innerhalb von Sekunden reagieren.",
        "metrics": [
          { "label": "Erkannt nach", "value": "2 s" },
          { "label": "Betrugszahlungen", "value": "1 · 900 $" }
        ],
        "flows": [ "900 $", null, "sperren" ]
      },
      {
        "title": "Die meisten Firmen nutzen beides",
        "text": [
          "Streams entscheiden jetzt, mit dem wenigen Kontext, den sie haben. Der nächtliche Batch läuft trotzdem: Er baut Reports neu, findet langsame Muster über Millionen Karten und trainiert das Modell neu, das der Prüfer nutzt."
        ],
        "takeaway": "Stream für Entscheidungen, die nicht warten können, Batch für Antworten, die alles brauchen.",
        "subs": { "rep": "Trends + Modell" },
        "metrics": [
          { "label": "Stream", "value": "Sekunden" },
          { "label": "Batch", "value": "Stunden, volles Bild" }
        ],
        "flows": [ "Event", "ganzer Tag" ]
      }
    ],
    "quiz": [
      {
        "q": "Eine Ride-Sharing-App braucht (a) Surge Pricing, das sofort auf Nachfrage reagiert, und (b) eine monatliche Verdienstabrechnung für Fahrer. Was passt?",
        "options": [
          "Batch für beides",
          "Stream für (a), Batch für (b)",
          "Batch für (a), Stream für (b)",
          "Stream für beides, Batch ist veraltet"
        ],
        "why": "Surge Pricing ist nutzlos, wenn es Stunden zu spät kommt; die Monatsabrechnung braucht alle Fahrten zusammen und kann warten. Wähle das Werkzeug danach, wie frisch die Antwort sein muss."
      }
    ]
  }
});
