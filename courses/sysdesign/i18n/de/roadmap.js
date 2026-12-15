// Deutsch: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Das Interview",
      "phase": "Rahmen",
      "intro": [
        "Ein System-Design-Interview gibt dir 45 Minuten, um zu zeigen, wie du denkst; es ist kein Test auf die eine richtige Antwort. Ein festes **Framework** verhindert, dass du zu früh in Details versinkst.",
        "• Einigt euch zuerst auf das Problem: Anforderungen, grobe Zahlen, die API und die Daten.",
        "• Die meiste Zeit gehört dem Design selbst, einem Deep Dive und seinen Engpässen.",
        "• Überschlagsrechnung (Requests pro Sekunde, Speicher pro Jahr) entscheidet, welche Bausteine du brauchst."
      ]
    },
    "step-1": {
      "title": "Caching & CDN",
      "phase": "Bausteine",
      "intro": [
        "Aus dem Speicher zu lesen ist etwa tausendmal schneller als von einer Platte über das Netzwerk. Ein **Cache** hält heiße Daten in der Nähe, damit die Datenbank weniger arbeitet.",
        "• Cache-aside: Prüfe den Cache, lies bei einem Miss die Datenbank und fülle den Cache.",
        "• Jede gecachte Kopie kann veralten; TTLs und Invalidierung bestimmen, wie alt sie sein darf.",
        "• Ein CDN ist ein Cache für Dateien, verteilt auf Städte nahe deinen Nutzern."
      ]
    },
    "step-2": {
      "title": "Load Balancing",
      "phase": "Bausteine",
      "intro": [
        "Ein einzelner Server hat irgendwann keine CPU mehr frei. Ein **Load Balancer** verteilt Requests auf viele gleiche Server und schickt keinen Traffic mehr an die, die ausgefallen sind.",
        "• Algorithmen: Round-Robin, Least Connections, Hashing nach Nutzer.",
        "• Health Checks und Heartbeats finden tote Server in Sekunden.",
        "• Gateways und Reverse Proxies bündeln Auth, Rate Limits und Routing an einer Stelle."
      ]
    },
    "step-3": {
      "title": "Indizes & Replikation",
      "phase": "Daten im großen Maßstab",
      "intro": [
        "Datenbanken werden auf zwei Arten langsam: Sie lesen zu viel, oder eine Maschine trägt die ganze Last. Ein **Index** löst das Erste; **Replikation** verteilt Lesezugriffe und übersteht eine tote Maschine.",
        "• Ein Index ist eine sortierte Kopie einer Spalte, die auf die Zeilen zeigt.",
        "• Follower kopieren die Writes des Leaders mit etwas Verzögerung: das ist der Replication Lag.",
        "• Quoren (lies R, schreibe W von N Kopien) tauschen Geschwindigkeit gegen Aktualität."
      ]
    },
    "step-4": {
      "title": "Sharding",
      "phase": "Daten im großen Maßstab",
      "intro": [
        "Wenn die Daten nicht mehr auf eine Maschine passen, teilst du sie: Jeder **Shard** hält einen Teil der Keys. Schwierig ist die Wahl, wie du teilst.",
        "• Range-Sharding hält Nachbarn zusammen, kann aber Hot Spots erzeugen.",
        "• Hash-Sharding verteilt Keys gleichmäßig; Consistent Hashing lässt die meisten Keys an ihrem Platz, wenn ein Knoten dazukommt.",
        "• Ein berühmter Key (ein Promi, ein Flash Sale) kann trotzdem einen Shard überlasten."
      ]
    },
    "step-5": {
      "title": "Konsistenz",
      "phase": "Daten im großen Maßstab",
      "intro": [
        "Mit Kopien auf vielen Maschinen kann ein Read alte Daten sehen. **Konsistenzmodelle** legen fest, was ein Leser sehen darf, und CAP sagt, was du verlierst, wenn das Netzwerk sich teilt.",
        "• Starke Konsistenz: Jeder Read sieht den neuesten Write, auf Kosten der Latenz.",
        "• Eventual Consistency: Die Kopien stimmen bald überein, und Reads sind schnell.",
        "• Ein Bloom-Filter antwortet mit „sicher nicht hier“ und braucht fast keinen Speicher."
      ]
    },
    "step-6": {
      "title": "Queues & Streams",
      "phase": "Asynchron",
      "intro": [
        "Nicht alles muss passieren, während der Nutzer wartet. Eine **Message Queue** lässt einen schnellen Producer Arbeit an langsamere Consumer abgeben und fängt Spitzen ab.",
        "• Der Producer antwortet sofort; Worker leeren die Queue in ihrem eigenen Tempo.",
        "• Backpressure bremst Producer, bevor die Queue überläuft.",
        "• Batch-Jobs verarbeiten die Daten von gestern; Streams verarbeiten jedes Event, sobald es ankommt."
      ]
    },
    "step-7": {
      "title": "Das System schützen",
      "phase": "Zuverlässigkeit",
      "intro": [
        "Ausfälle und Lastwellen sind bei großem Maßstab normal. Diese Patterns verhindern, dass ein schlechter Client oder ein langsamer Service alles mitreißt.",
        "• Rate Limiting begrenzt, wie oft ein Client dich aufrufen darf.",
        "• Ein Circuit Breaker ruft einen Service, der ständig fehlschlägt, nicht mehr auf.",
        "• Idempotency Keys machen Retries sicher, damit eine Zahlung nie doppelt abgebucht wird."
      ]
    },
    "step-8": {
      "title": "Koordination",
      "phase": "Zuverlässigkeit",
      "intro": [
        "Manchmal muss genau eine Maschine eine Aufgabe erledigen: Leader sein, den Lock halten, den Cron ausführen. **Koordination** ist, wie Maschinen sich darauf einigen, wer das ist, auch wenn einige abstürzen.",
        "• Leader Election wählt einen Knoten und ersetzt ihn, wenn seine Heartbeats ausbleiben.",
        "• Ein verteilter Lock braucht ein Fencing Token, sonst kann ein pausierter Client Daten zerstören.",
        "• Gossip verbreitet Neuigkeiten zur Mitgliedschaft von Knoten zu Knoten, ohne zentralen Server."
      ]
    },
    "step-9": {
      "title": "Keine Daten verlieren",
      "phase": "Zuverlässigkeit",
      "intro": [
        "Ein Absturz kann zwischen zwei beliebigen Codezeilen passieren. Diese Patterns sorgen dafür, dass ein Write entweder ganz erledigt oder sauber rückgängig gemacht ist.",
        "• Ein Write-Ahead Log hält die Änderung fest, bevor sie angewendet wird, damit die Recovery sie wiederholen kann.",
        "• Das Outbox-Pattern speichert das Event in derselben Transaktion wie die Daten.",
        "• Eine Saga teilt eine große Transaktion in Schritte, jeder mit einem Undo."
      ]
    },
    "step-10": {
      "title": "Push zum Client",
      "phase": "Echtzeit",
      "intro": [
        "Chats, Feeds und Live-Ergebnisse brauchen einen Server, der dem Client sagt, dass etwas Neues passiert ist. Wie du **pushst**, bestimmt Latenz und Kosten.",
        "• Polling fragt immer wieder; Long Polling wartet; WebSockets und SSE halten eine Verbindung offen.",
        "• Ein Feed kann beim Schreiben eines Posts (Fan-out on Write) oder beim Lesen (Fan-out on Read) gebaut werden.",
        "• Promis mit Millionen Followern bekommen meist den Weg beim Lesen."
      ]
    },
    "step-11": {
      "title": "Klassische Designs",
      "phase": "Alles zusammen",
      "intro": [
        "Jetzt kombinierst du die Bausteine. Jede klassische Frage besteht meist aus zwei oder drei gut eingesetzten Patterns; im Interview geht es darum, die richtigen zu wählen und zu sagen, warum.",
        "• TinyURL: ID-Generierung, ein Key-Value Store und ein Cache.",
        "• Chat: WebSockets, ein Message Store und Zustellbestätigungen.",
        "• Feed und Typeahead: Fan-out und vorberechnete Ergebnisse."
      ]
    },
    "step-12": {
      "title": "Schwere Designs",
      "phase": "Alles zusammen",
      "intro": [
        "Expertenfragen bringen einen Twist: bewegte Objekte, eine Flut von Käufern oder Geld, das nie verloren gehen darf. Die Patterns sind dieselben; die Trade-offs werden schärfer.",
        "• Ride Matching: ein Geo-Index der Fahrer, alle paar Sekunden aktualisiert.",
        "• Flash Sales: eine Queue vor einem streng begrenzten Bestand.",
        "• Zahlungen: Idempotenz, ein Ledger und Abgleich."
      ]
    }
  }
});
