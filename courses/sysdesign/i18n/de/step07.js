// Deutsch: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "token-bucket": {
    "title": "Rate Limiting mit Token Bucket",
    "summary": "Ein Eimer mit 10 Tokens, nachgefüllt mit 5 pro Sekunde, erlaubt einem Client eine kleine Spitze und hält ihn dann bei 5 Requests pro Sekunde.",
    "nodes": {
      "cl": { "label": "Client-App", "sub": "ein API-Key" },
      "lim": { "label": "Rate Limiter", "sub": "am Gateway" },
      "api": { "label": "Orders-API", "sub": "die echte Arbeit" },
      "refill": { "label": "Nachfüllen", "sub": "+5 Tokens/s" },
      "t0": { "label": "" },
      "t1": { "label": "" },
      "t2": { "label": "" },
      "t3": { "label": "" },
      "t4": { "label": "" },
      "t5": { "label": "" },
      "t6": { "label": "" },
      "t7": { "label": "" },
      "t8": { "label": "" },
      "t9": { "label": "" },
      "rule": { "label": "Burst ≤ 10 · Schnitt ≤ 5/s", "sub": "Eimergröße · Nachfüllrate" }
    },
    "edges": {
      "c-l": "Request",
      "l-a": "erlaubt",
      "take": "1 nehmen",
      "fill": "auffüllen"
    },
    "groups": { "g-bucket": "Eimer · max. 10" },
    "steps": [
      {
        "title": "Ein Eimer pro Client",
        "text": [
          "Eine öffentliche API gibt jedem Client einen <b>Token Bucket</b>: bis zu 10 Tokens, nachgefüllt mit 5 pro Sekunde. Er startet voll.",
          "Der Limiter prüft den Eimer, bevor ein Request die echte API erreicht."
        ],
        "metrics": [
          { "label": "Tokens", "value": "10 / 10" },
          { "label": "Nachfüllen", "value": "5/s" }
        ]
      },
      {
        "title": "Jeder Request kostet ein Token",
        "text": [
          "Ein Request kommt an. Der Limiter nimmt ein Token aus dem Eimer und lässt den Request durch. Neun Tokens bleiben.",
          "Kein geteilter Zähler pro Sekunde, kein Abgleich von Uhren: nur „ist ein Token da?“"
        ],
        "metrics": [ { "label": "Tokens", "value": "9 / 10" } ],
        "flows": [ "Req", "Token", "ok" ]
      },
      {
        "title": "Ein Burst von 20 leert den Eimer",
        "text": [
          "Jetzt feuert ein fehlerhaftes Skript 20 Requests im selben Augenblick. Die ersten 10 finden je ein Token und kommen durch. Das ist der erlaubte <b>Burst</b>: Kurze Spitzen sind okay."
        ],
        "metrics": [
          { "label": "Tokens", "value": "0 / 10" },
          { "label": "Durch", "value": "10" }
        ],
        "flows": [ "20 Req", null, "10 ok" ]
      },
      {
        "title": "Leerer Eimer: 429",
        "text": [
          "Die anderen 10 Requests finden den Eimer leer. Der Limiter antwortet sofort mit <code>429 Too Many Requests</code>, und die Orders-API sieht sie nie. Der Client erfährt, wann er es erneut versuchen soll."
        ],
        "takeaway": "Kein Token, kein Request: abgelehnt, bevor er etwas kostet.",
        "metrics": [
          { "label": "Tokens", "value": "0 / 10" },
          { "label": "Abgelehnt", "value": "10" }
        ],
        "flows": [ "Req", "429" ],
        "callout": "429 · Retry-After: 1"
      },
      {
        "title": "Eine Sekunde später: 5 Tokens zurück",
        "text": [
          "Der Eimer wird gleichmäßig mit 5 Tokens pro Sekunde <b>nachgefüllt</b>, nie über 10. Nach einer Sekunde können 5 Retries durch; nach zwei Sekunden ist der Eimer wieder voll."
        ],
        "metrics": [
          { "label": "Tokens", "value": "5 / 10" },
          { "label": "Wieder voll in", "value": "1 s" }
        ],
        "flows": [ "+5" ]
      },
      {
        "title": "Zwei Zahlen, zwei Versprechen",
        "text": [
          "Die Eimergröße bestimmt, wie groß ein Burst sein darf; die Nachfüllrate bestimmt den langfristigen Schnitt. Ein Client, der bei 5 Requests pro Sekunde bleibt, sieht nie ein 429. Ein Client, der flutet, bekommt 10 durch, dann 5 pro Sekunde."
        ],
        "takeaway": "Token Bucket: Kapazität = erlaubter Burst, Nachfüllrate = erlaubter Schnitt.",
        "metrics": [
          { "label": "Burst", "value": "10" },
          { "label": "Dauerhaft", "value": "5/s" }
        ],
        "flows": [ "5/s", null, "+5/s" ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Eimer fasst 100 Tokens und füllt 10 pro Sekunde nach. Ein Client war eine Minute untätig und schickt dann 150 Requests auf einmal. Wie viele kommen sofort durch?",
        "options": [ "10", "100", "150", "600" ],
        "why": "Der Eimer hält nie mehr als seine Kapazität, egal wie lange der Client gewartet hat. 100 kommen durch; der Rest bekommt 429, bis Tokens nachgefüllt sind."
      },
      {
        "q": "Du willst im Schnitt 1.000 Requests pro Minute erlauben, aber verhindern, dass ein Client alle 1.000 in der ersten Sekunde schickt. Was stellst du ein?",
        "options": [
          "Die Nachfüllrate erhöhen",
          "Die Eimerkapazität verkleinern, die Nachfüllrate behalten",
          "Den Eimer entfernen und pro Minute zählen",
          "Mehr API-Server hinzufügen"
        ],
        "why": "Die Kapazität begrenzt den Burst; die Nachfüllrate bestimmt den Schnitt. Ein kleinerer Eimer mit gleicher Nachfüllrate behält den Schnitt und begrenzt Spitzen."
      }
    ]
  },
  "circuit-breaker": {
    "title": "Circuit Breaker",
    "summary": "Ein langsamer Zahlungsanbieter blockiert mit 5-s-Timeouts jeden Checkout-Thread, bis ein Breaker ihn nicht mehr aufruft und schnell fehlschlägt.",
    "nodes": {
      "ck": { "label": "Checkout-Service", "sub": "verarbeitet Bestell." },
      "th": { "label": "Thread-Pool", "sub": "15 / 200 belegt" },
      "br": { "label": "Circuit Breaker", "sub": "CLOSED · Calls gehen durch" },
      "pv": { "label": "Zahlungsanbieter", "sub": "antwortet in 300 ms" },
      "fb": { "label": "Fallback", "sub": "„Zahlung ausstehend, wir mailen dir“" }
    },
    "edges": {
      "ck-pv": "belasten",
      "ck-br": "belasten",
      "br-pv": "Call"
    },
    "steps": [
      {
        "title": "Eine gesunde Abhängigkeit",
        "text": [
          "Der Checkout eines Onlineshops ruft für jede Bestellung einen externen Zahlungsanbieter auf. An einem normalen Tag antwortet er in 300 ms, und nur 15 der 200 Request-Threads sind gleichzeitig belegt."
        ],
        "metrics": [
          { "label": "Anbieter", "value": "300 ms" },
          { "label": "Threads belegt", "value": "15 / 200" }
        ],
        "flows": [ "belasten", "ok" ]
      },
      {
        "title": "Der Anbieter wird langsam und zieht dich mit",
        "text": [
          "Der Anbieter hat einen schlechten Tag: Calls hängen jetzt bis zu deinem 5-s-Timeout. Jeder wartende Call hält einen Thread, also stecken binnen Sekunden alle 200 fest. Selbst Seiten, die nichts mit Zahlungen zu tun haben, laden nicht mehr.",
          "Eine langsame Abhängigkeit hat den ganzen Shop lahmgelegt: ein <b>kaskadierender Ausfall</b>."
        ],
        "subs": { "pv": "hängt bis 5-s-Timeout", "th": "200 / 200 belegt" },
        "metrics": [
          { "label": "Anbieter", "value": "5-s-Timeout" },
          { "label": "Threads belegt", "value": "200 / 200" }
        ],
        "flows": [ "belasten", "Timeout 5 s" ]
      },
      {
        "title": "Setz einen Breaker in den Weg",
        "text": [
          "Umhülle den Call mit einem <b>Circuit Breaker</b>. Er zählt die letzten Ergebnisse. Nach 5 Fehlschlägen in Folge löst er aus: Der Zustand wechselt von CLOSED zu OPEN, wie eine Sicherung im Haus."
        ],
        "takeaway": "Der Breaker beobachtet Fehlschläge und löst aus, bevor die Threads ausgehen.",
        "subs": { "br": "5 Fehler → OPEN" },
        "metrics": [ { "label": "Fehler in Folge", "value": "5 / 5" } ],
        "flows": [ "Fehler" ]
      },
      {
        "title": "Open: schnell fehlschlagen, gar nicht erst aufrufen",
        "text": [
          "Im Zustand OPEN lehnt der Breaker Zahlungs-Calls in 1 ms ab, ohne den Anbieter zu berühren. Der Checkout zeigt einen <b>Fallback</b>: Die Bestellung wird als „Zahlung ausstehend“ gespeichert und später erneut versucht. Die Threads sind wieder frei, und der Rest des Shops funktioniert."
        ],
        "subs": { "br": "OPEN · lehnt in 1 ms ab", "th": "12 / 200 belegt" },
        "metrics": [
          { "label": "Antwortzeit", "value": "1 ms" },
          { "label": "Threads belegt", "value": "12 / 200" }
        ],
        "flows": [ "belasten", "schnell Fehler" ]
      },
      {
        "title": "Half-open: einen Test-Request schicken",
        "text": [
          "Nach 30 s geht der Breaker auf <b>HALF-OPEN</b> und lässt einen einzigen Probe-Call durch. Alle anderen bekommen weiter den schnellen Fehler. Scheitert die Probe, öffnet der Breaker für weitere 30 s."
        ],
        "subs": { "br": "HALF-OPEN · 1 Probe", "pv": "antwortet in 300 ms" },
        "metrics": [ { "label": "Offen für", "value": "30 s" } ],
        "flows": [ "Probe", "300 ms ok" ],
        "callout": "30 s warten, dann nur einen Call probieren"
      },
      {
        "title": "Wieder gesund: den Kreis schließen",
        "text": [
          "Die Probe war erfolgreich, also schließt der Breaker, und der Traffic fließt normal. Der Shop hat den Ausfall mit schnellen Fehlern statt einer eingefrorenen Seite überstanden und sich erholt, ohne dass jemand einen Schalter umlegen musste."
        ],
        "takeaway": "Closed → open bei Fehlern → half-open nach einer Pause → closed, wenn eine Probe klappt.",
        "subs": { "br": "CLOSED · Calls gehen durch", "th": "15 / 200 belegt" },
        "metrics": [
          { "label": "Anbieter", "value": "300 ms" },
          { "label": "Threads belegt", "value": "15 / 200" }
        ],
        "flows": [ "belasten", null ]
      }
    ],
    "quiz": [
      {
        "q": "Dein Empfehlungs-Service läuft in Timeouts. Produktseiten warten darauf, und die ganze Seite wird langsam. Was tut ein Circuit Breaker auf diesem Call?",
        "options": [
          "Er macht den Empfehlungs-Service schneller",
          "Er wiederholt jeden Call 3-mal, bis er irgendwann klappt",
          "Er ruft ihn eine Weile nicht mehr auf und zeigt Seiten ohne Empfehlungen",
          "Er startet den Empfehlungs-Service neu"
        ],
        "why": "Ein Breaker kann die Abhängigkeit nicht reparieren; er begrenzt den Schaden, indem er schnell fehlschlägt und dich einen Fallback liefern lässt."
      },
      {
        "q": "Warum lässt der Breaker im Zustand Half-open nur EINEN Request durch?",
        "options": [
          "Um die Erholung zu testen, ohne einen vielleicht noch kranken Service zu fluten",
          "Weil der Anbieter nur einen Request annimmt",
          "Um Geld bei API-Calls zu sparen",
          "Weil Half-open den halben Traffic bedeutet"
        ],
        "why": "Ein angeschlagener Service kann von einer vollen Traffic-Welle wieder umgeworfen werden. Eine Probe sagt dir, ob es sicher ist, die Tore wieder zu öffnen."
      }
    ]
  },
  "idempotency-keys": {
    "title": "Idempotency Keys machen Retries sicher",
    "summary": "Eine Zahlung über 49 $ klappt, aber die Antwort geht verloren; die App wiederholt, und ein Key sorgt dafür, dass die Karte einmal belastet wird.",
    "nodes": {
      "app": { "label": "Shopping-App", "sub": "im Zug" },
      "api": { "label": "Payments-API", "sub": "dein Server" },
      "card": { "label": "Kartennetzwerk", "sub": "bewegt das Geld" },
      "ks": { "label": "Key Store", "sub": "Key → gesp. Ergebnis" },
      "rule": { "label": "Gleicher Key → gleiche Antwort", "sub": "Keys bleiben 24 h" }
    },
    "edges": {
      "a-p": "zahle 49 $",
      "p-c": "belasten",
      "p-k": "Key?"
    },
    "steps": [
      {
        "title": "Die Zahlung klappt, die Antwort geht verloren",
        "text": [
          "Du tippst im Zug auf „49 $ zahlen“. Der Server belastet die Karte erfolgreich, aber der Zug fährt in einen Tunnel, und die Antwort erreicht dein Handy nie. Die App sieht nur einen <b>Timeout</b>.",
          "Wurde bezahlt oder nicht? Die App kann es nicht wissen."
        ],
        "metrics": [ { "label": "Belastet", "value": "49 $" } ],
        "flows": [ "49 $", "belasten", "ok", "verloren" ],
        "callout": "Zeitüberschreitung. Erneut versuchen?"
      },
      {
        "title": "Ein blinder Retry belastet doppelt",
        "text": [
          "Die App tut das Vernünftige und versucht es erneut. Der Server sieht etwas, das wie eine ganz neue Zahlung aussieht, und belastet die Karte noch einmal. Die Kundin zahlt 98 $ für eine Bestellung und ruft den Support an."
        ],
        "takeaway": "Netzwerke versagen auch nach getaner Arbeit, also sind Retries unvermeidlich.",
        "metrics": [ { "label": "Belastet", "value": "98 $" } ],
        "flows": [ "Retry 49 $", "belasten" ]
      },
      {
        "title": "Schick einen Key mit dem Request",
        "text": [
          "Die Lösung: Wenn du auf Zahlen tippst, erzeugt die App für diesen Kauf einen zufälligen <b>Idempotency Key</b> und schickt ihn bei jedem Versuch mit. Der Server schlägt den Key zuerst nach. Neuer Key: Karte belasten und das Ergebnis unter diesem Key speichern."
        ],
        "subs": { "ks": "7f3a → 49 $ belastet" },
        "metrics": [ { "label": "Belastet", "value": "49 $" } ],
        "flows": [ "Key 7f3a", "neu?", "belasten", "speichern" ],
        "callout": "Idempotency-Key: 7f3a…"
      },
      {
        "title": "Der Retry findet den Key",
        "text": [
          "Die Antwort geht wieder verloren, also wiederholt die App mit demselben Key. Der Server findet 7f3a im Store und gibt die gespeicherte Antwort zurück. Er ruft das Kartennetzwerk nie auf, also zahlt die Kundin weiter einmal 49 $."
        ],
        "takeaway": "Gleicher Key, gleiches Ergebnis: Ein Retry wird zur harmlosen Wiederholung.",
        "metrics": [
          { "label": "Belastet", "value": "49 $" },
          { "label": "Karten-Calls", "value": "1" }
        ],
        "flows": [ "Retry 7f3a", "nachschlagen", "gefunden", "49 $ bezahlt" ]
      },
      {
        "title": "Wiederhole nach Belieben",
        "text": [
          "Jetzt kann die App so oft wiederholen, wie sie will. Keys leben 24 Stunden, lang genug für jeden Retry. Eine Operation, die egal wie oft ausgeführt dasselbe Ergebnis liefert, ist <b>idempotent</b>."
        ],
        "metrics": [
          { "label": "Retries", "value": "3" },
          { "label": "Belastet", "value": "49 $" }
        ],
        "flows": [ "Retry", "49 $ bezahlt" ]
      }
    ],
    "quiz": [
      {
        "q": "Wo sollte der Idempotency Key erzeugt werden?",
        "options": [
          "Auf dem Server, für jeden empfangenen Request",
          "Auf dem Client, einmal pro Nutzeraktion, bei jedem Retry wiederverwendet",
          "Auf dem Client, neu für jeden Retry",
          "Vom Kartennetzwerk"
        ],
        "why": "Der Key muss die Absicht („dieser Kauf“) identifizieren, also erzeugt ihn der Client einmal und schickt bei jedem Retry denselben."
      },
      {
        "q": "Welcher Request ist schon ohne Key idempotent?",
        "options": [
          "POST /charge amount=49",
          "PUT /users/42/email = \"a@b.com\"",
          "POST /orders",
          "POST /counter/increment"
        ],
        "why": "Einen Wert zweimal auf dasselbe zu setzen hinterlässt denselben Zustand. Anlegen, Belasten oder Hochzählen ändert den Zustand bei jedem Call."
      }
    ]
  }
});
