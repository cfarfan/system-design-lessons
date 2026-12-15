// Deutsch: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "range-vs-hash": {
    "title": "Range- vs. Hash-Sharding",
    "summary": "Nutzer nach ID-Bereichen aufzuteilen hält Nachbarn zusammen, schickt aber jede neue Anmeldung an den letzten Shard; die ID zu hashen verteilt sie gleichmäßig.",
    "nodes": {
      "app": { "label": "App", "sub": "100 Mio. Nutzer" },
      "router": { "label": "Shard-Router", "sub": "nach ID-Bereich" },
      "s1": { "label": "Shard 1", "sub": "IDs 0–25M" },
      "s2": { "label": "Shard 2", "sub": "IDs 25M–50M" },
      "s3": { "label": "Shard 3", "sub": "IDs 50M–75M" },
      "s4": { "label": "Shard 4", "sub": "IDs 75M+ (neueste)" }
    },
    "edges": { "a-r": "nach Nutzer-ID" },
    "steps": [
      {
        "title": "Zu groß für eine Maschine",
        "text": [
          "Eine Social App hat 100 Millionen Nutzer, mehr als eine Datenbank speichern und bedienen kann. Also teilst du die Tabelle in vier Teile, jeder auf seiner eigenen Maschine.",
          "Jeder Teil ist ein <b>Shard</b>. Ein kleiner Router entscheidet, welcher Shard welchen Nutzer hält."
        ],
        "metrics": [
          { "label": "Nutzer", "value": "100 Mio." },
          { "label": "Shards", "value": "4" }
        ],
        "flows": [ "Nutzer 42", null, null, null, null ]
      },
      {
        "title": "Range-Sharding: Nachbarn bleiben zusammen",
        "text": [
          "Die erste Idee: Gib jedem Shard einen ID-Abschnitt, 0–25M, 25M–50M und so weiter. Das ist <b>Range-Sharding</b>.",
          "Eine Query nach „Nutzer 1.000 bis 2.000“ trifft nur einen Shard, prima für Scans und Reports."
        ],
        "metrics": [ { "label": "Gefragte Shards", "value": "1" } ],
        "flows": [ "IDs 1k–2k", "IDs 1k–2k" ]
      },
      {
        "title": "Die Falle: Jeder neue Nutzer landet auf dem letzten Shard",
        "text": [
          "IDs wachsen mit der Anmeldezeit, also bekommt jeder neue Nutzer eine ID über 75M. Alle Anmeldungen und die aktiven neuen Accounts dahinter treffen Shard 4.",
          "Ein Shard brennt, während drei Däumchen drehen: ein <b>Hot Spot</b>."
        ],
        "subs": {
          "s1": "IDs 0–25M · ruhig",
          "s2": "IDs 25M–50M · ruhig",
          "s3": "IDs 50M–75M · ruhig",
          "s4": "alle Neuanmeldungen"
        },
        "metrics": [ { "label": "Writes auf Shard 4", "value": "100%" } ],
        "flows": [ "Anmeldungen", "neue IDs" ]
      },
      {
        "title": "Hash-Sharding: erst mischen, dann teilen",
        "text": [
          "Stattdessen jagt der Router die ID durch eine Hash-Funktion und nimmt das Ergebnis mod 4. IDs 100M und 100M+1 landen auf völlig verschiedenen Shards.",
          "Dieses <b>Hash-Sharding</b> verteilt neue Anmeldungen gleichmäßig, also läuft kein Shard heiß."
        ],
        "takeaway": "Hashing trennt Key-Reihenfolge und Shard, also verteilt sich die Last gleichmäßig.",
        "subs": {
          "router": "hash(id) mod 4",
          "s1": "≈ 25% der Nutzer",
          "s2": "≈ 25% der Nutzer",
          "s3": "≈ 25% der Nutzer",
          "s4": "≈ 25% der Nutzer"
        },
        "metrics": [ { "label": "Writes pro Shard", "value": "≈ 25%" } ],
        "flows": [ "Anmeldungen", null, null, null, null ]
      },
      {
        "title": "Der Preis: Range-Queries fragen alle",
        "text": [
          "Jetzt sind „Nutzer 1.000 bis 2.000“ über alle vier Shards verstreut. Der Router muss jeden fragen und die Antworten zusammenführen: eine <b>Scatter-Gather</b>-Query.",
          "Wähle Range, wenn du oft Bereiche scannst; wähle Hash, wenn gleichmäßige Last am wichtigsten ist."
        ],
        "takeaway": "Range hält Nachbarn zusammen; Hash hält die Last gleichmäßig. Beides bekommst du selten.",
        "metrics": [ { "label": "Gefragte Shards", "value": "4" } ],
        "flows": [ "IDs 1k–2k", null, null, null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Eine App shardet Sensorwerte nach Zeitstempel-Bereich. Was geht am wahrscheinlichsten schief?",
        "options": [
          "Alte Werte gehen verloren",
          "Alle aktuellen Writes gehen an den Shard mit „jetzt“ und machen ihn zum Hot Spot",
          "Queries für einen Tag brauchen jeden Shard",
          "Hashing wird zu langsam"
        ],
        "why": "Zeit läuft nur vorwärts, also landet bei Range-Sharding jeder neue Wert im neuesten Bereich auf einem Shard."
      },
      {
        "q": "Du hash-shardest Bestellungen nach order_id. Welche Query wird teuer?",
        "options": [
          "Bestellung #8812 holen",
          "Alle Bestellungen mit IDs zwischen 5.000 und 6.000",
          "Eine neue Bestellung einfügen"
        ],
        "why": "Hashing verstreut benachbarte IDs über die Shards, also muss eine Range-Query jeden Shard fragen und zusammenführen."
      }
    ]
  },
  "consistent-hashing": {
    "title": "Consistent Hashing",
    "summary": "Wächst ein Cache-Cluster von 4 auf 5 Knoten, verschiebt Hash-mod-N etwa 80% der Keys, aber nur etwa 20%, wenn Keys und Knoten auf einem Ring liegen.",
    "nodes": {
      "keys": { "label": "Keys", "sub": "100 Mio. Einträge" },
      "how": { "label": "Ring-Regel", "sub": "Key auf einen Punkt hashen, im Uhrzeigersinn zum nächsten Knoten" },
      "router": { "label": "Router", "sub": "hash(key) mod 4", "tag": "Router" },
      "A": { "label": "Knoten A", "sub": "25% der Keys" },
      "B": { "label": "Knoten B", "sub": "25% der Keys" },
      "C": { "label": "Knoten C", "sub": "25% der Keys" },
      "D": { "label": "Knoten D", "sub": "25% der Keys" },
      "E": { "label": "Knoten E", "sub": "neu" },
      "E2": { "label": "Knoten E", "sub": "neu" },
      "cmp": { "label": "Ein 5. Knoten", "sub": "mod N: ~80% ziehen um · Ring: ~20%" }
    },
    "edges": { "k-r": "Key 7" },
    "steps": [
      {
        "title": "Der naheliegende Weg: Hash mod N",
        "text": [
          "Ein Cache-Cluster hat 4 Knoten. Um den Knoten eines Keys zu finden, hashe den Key und nimm den Rest: <b>Hash mod N</b>.",
          "Key 7 → 7 mod 4 = 3 → Knoten D. Einfach, schnell und gleichmäßig."
        ],
        "metrics": [ { "label": "Knoten", "value": "4" } ],
        "flows": [ "Key 7", "Key 7" ]
      },
      {
        "title": "Ein Knoten mehr und fast alles zieht um",
        "text": [
          "Der Traffic wächst, also fügst du Knoten E hinzu. Jetzt ist es mod 5, und Key 7 → 7 mod 5 = 2 → ein anderer Knoten. Bei den meisten Keys passiert dasselbe.",
          "Etwa 80% der Keys <b>werden neu verteilt</b>, alle auf einmal: Der Cache ist plötzlich fast leer und die Datenbank kassiert den Schlag."
        ],
        "subs": { "router": "hash(key) mod 5" },
        "metrics": [
          { "label": "Verschobene Keys", "value": "~80%" },
          { "label": "Cache-Hit-Rate", "value": "bricht ein" }
        ],
        "flows": [ "verschoben", null, null, null, null ],
        "callout": "Key 7: mod 4 → D, mod 5 → C"
      },
      {
        "title": "Keys und Knoten auf einen Ring legen",
        "text": [
          "Fang neu an mit 4 Knoten. Hashe jeden Knoten auf einen Punkt eines Kreises, und hashe jeden Key auf denselben Kreis.",
          "Ein Key gehört dem ersten Knoten im Uhrzeigersinn ab seinem Punkt. Dieser Kreis ist der <b>Hash-Ring</b>; jeder Knoten besitzt den Bogen direkt vor ihm."
        ],
        "subs": {
          "A": "besitzt Bogen D→A",
          "B": "besitzt Bogen A→B",
          "C": "besitzt Bogen B→C",
          "D": "besitzt Bogen C→D"
        },
        "metrics": [ { "label": "Knoten", "value": "4" } ],
        "flows": [ "Key 7", "Key 12" ]
      },
      {
        "title": "Knoten E dazu: Nur ein Bogen wechselt den Besitzer",
        "text": [
          "Knoten E landet zwischen A und B. Keys auf dem Bogen von A bis E halten jetzt bei E, statt bis B weiterzulaufen.",
          "Jeder andere Key bleibt, wo er war. Nur etwa 1/N der Keys zieht um, alle von einem einzigen <b>Nachbarn</b>."
        ],
        "takeaway": "Auf einem Ring verschiebt ein neuer Knoten nur die Keys eines Bogens.",
        "subs": { "E2": "nahm Bogen A→E", "B": "besitzt Bogen E→B" },
        "metrics": [
          { "label": "Verschobene Keys", "value": "~20%" },
          { "label": "Betroffene Knoten", "value": "2 von 5" }
        ],
        "flows": [ "Key 12", "andere" ]
      },
      {
        "title": "Den Ring glätten mit virtuellen Knoten",
        "text": [
          "Bei wenigen Knoten können die Bögen ungleich sein. Echte Systeme setzen jede Maschine an 100+ Punkte auf dem Ring, sogenannte <b>virtuelle Knoten</b>, damit jede einen fairen, gleichmäßig verteilten Anteil bekommt.",
          "Caches wie Memcached-Clients und Datenbanken wie Cassandra und DynamoDB nutzen diesen Ring."
        ],
        "takeaway": "Consistent Hashing lässt einen Cluster wachsen oder schrumpfen, während die meisten Keys bleiben.",
        "subs": {
          "A": "~20% der Keys",
          "B": "~20% der Keys",
          "C": "~20% der Keys",
          "D": "~20% der Keys",
          "E2": "~20% der Keys"
        },
        "metrics": [
          { "label": "mod N", "value": "~80% ziehen um" },
          { "label": "Ring", "value": "~20% ziehen um" }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Ring hat 10 Knoten, und du fügst einen 11. hinzu. Welcher Anteil der Keys zieht ungefähr um?",
        "options": [ "Etwa 9%", "Etwa 50%", "Etwa 90%", "Keiner" ],
        "why": "Nur die Keys auf dem Bogen des neuen Knotens ziehen um, etwa 1/11 aller Keys (≈ 9%)."
      },
      {
        "q": "Warum ist Hash mod N eine schlechte Wahl für einen Cache-Cluster, der oft wächst?",
        "options": [
          "Hashing ist für Caches zu langsam",
          "Ein neues N ordnet die meisten Keys neu zu, also verfehlt der Cache fast alles auf einmal",
          "Es kann nicht mehr als 4 Knoten verwalten"
        ],
        "why": "Mit mod N behält ein Key nach einer Änderung von N seinen Knoten nur zufällig; massenhafte Misses fluten dann die Datenbank."
      }
    ]
  },
  "hot-keys": {
    "title": "Hot Keys",
    "summary": "Ein Promi-Post zieht 50.000 Reads pro Sekunde auf einen Shard, der 10.000 schafft; den Key zu cachen oder in Sub-Keys aufzuteilen verteilt die Hitze.",
    "nodes": {
      "fans": { "label": "Fans", "sub": "50k Reads/s" },
      "app": { "label": "App-Server", "sub": "hash(key) → Shard" },
      "cache": { "label": "Cache", "sub": "post:777 im Speicher" },
      "more": { "label": "+ Shards 4–10", "sub": "dasselbe Bild" },
      "s1": { "label": "Shard 1", "sub": "2k Reads/s" },
      "s2": { "label": "Shard 2", "sub": "hält post:777" },
      "s3": { "label": "Shard 3", "sub": "2k Reads/s" }
    },
    "edges": { "f-a": "GET" },
    "steps": [
      {
        "title": "Ein Post, ein Shard, 50.000 Leser",
        "text": [
          "Ein Popstar postet ein Foto. Die App jedes Fans fragt nach <code>post:777</code>, 50.000-mal pro Sekunde.",
          "Hashing schickt diesen einen Key an einen Shard, der bei 10.000 Reads pro Sekunde am Limit ist. Ein einzelner so beliebter Key ist ein <b>Hot Key</b>."
        ],
        "metrics": [
          { "label": "Reads auf Shard 2", "value": "50k / s" },
          { "label": "Shard-Limit", "value": "10k / s" }
        ],
        "flows": [ "post:777", "50k/s" ]
      },
      {
        "title": "Mehr Shards würden nicht helfen",
        "text": [
          "Shards 1 und 3 sind mit 2.000 Reads pro Sekunde fast untätig. Im Schnitt ist die Last okay; sie türmt sich nur auf einem Key.",
          "Diese <b>Schieflage</b> (Skew) ist der Grund, warum mehr Shards nicht helfen: Derselbe Key hasht weiter auf einen Ort."
        ],
        "subs": { "s2": "post:777 · 50k Reads/s" },
        "metrics": [
          { "label": "Shard 2", "value": "500%" },
          { "label": "Shards 1, 3", "value": "20%" }
        ],
        "flows": [ "post:777", null, null ]
      },
      {
        "title": "Lösung 1: den Hot Key cachen",
        "text": [
          "Halte <code>post:777</code> in einem In-Memory-Cache neben den App-Servern. Fast jeder Read wird dort beantwortet und erreicht den Shard nie.",
          "Bei einem leselastigen Hot Key ist <b>Caching</b> die erste und günstigste Lösung."
        ],
        "takeaway": "Fang einen heißen Read im Cache ab, bevor er die Datenbank erreicht.",
        "subs": { "s2": "post:777 · 500 Reads/s" },
        "metrics": [
          { "label": "Cache Hits", "value": "99%" },
          { "label": "Shard 2", "value": "500 / s" }
        ],
        "flows": [ "99% Hits", "Misses" ]
      },
      {
        "title": "Lösung 2: den Key in Sub-Keys aufteilen",
        "text": [
          "Oder speichere zehn Kopien: <code>post:777#0</code> bis <code>post:777#9</code>. Hashing verteilt sie über zehn Shards, und jeder Read wählt eine zufällige Kopie.",
          "Mit diesem <b>Key Splitting</b> bedient jeder Shard etwa 5.000 Reads pro Sekunde. Writes müssen jetzt alle zehn Kopien aktualisieren."
        ],
        "subs": {
          "s1": "post:777#3 · 5k/s",
          "s2": "post:777#0 · 5k/s",
          "s3": "post:777#7 · 5k/s"
        },
        "metrics": [
          { "label": "Pro Shard", "value": "5k / s" },
          { "label": "Kopien", "value": "10" }
        ],
        "flows": [ "#3", "#0", "#7" ]
      },
      {
        "title": "Aufteilen hilft auch bei heißen Writes",
        "text": [
          "Likes auf den Post kommen mit 30.000 pro Sekunde; ein Cache kann Writes nicht abfangen. Teile den Zähler in zehn Sub-Zähler, addiere jedes Like zu einem zufälligen und summiere beim Lesen.",
          "Nutze einen Cache für heiße Reads und <b>Sub-Keys</b> für heiße Writes."
        ],
        "takeaway": "Ein berühmter Key schlägt jede Hash-Funktion; cache ihn oder teile ihn auf.",
        "subs": {
          "fans": "30k Likes/s",
          "s1": "likes#3 · 3k/s",
          "s2": "likes#0 · 3k/s",
          "s3": "likes#7 · 3k/s"
        },
        "labels": { "f-a": "Likes" },
        "metrics": [ { "label": "Writes pro Shard", "value": "3k / s" } ],
        "flows": [ "+1 Like", "+1", "+1", "+1" ],
        "callout": "Likes = Summe von 10 Sub-Zählern"
      }
    ],
    "quiz": [
      {
        "q": "Ein Flash Sale schickt 80.000 Reads/s an einen Produkt-Key in einer geshardeten Datenbank. Was probierst du zuerst?",
        "options": [
          "Mehr Shards hinzufügen",
          "Das Produkt im Speicher vor der Datenbank cachen",
          "Von Hash- auf Range-Sharding wechseln",
          "Die Platte des Shards vergrößern"
        ],
        "why": "Mehr Shards helfen einem einzelnen Key nicht; ein Cache fängt wiederholte Reads desselben Werts günstig ab."
      },
      {
        "q": "Ein Aufrufzähler auf einem viralen Video bekommt 40.000 Inkremente pro Sekunde. Warum löst ein Cache das nicht?",
        "options": [
          "Caches können keine Zahlen speichern",
          "Die Last sind Writes; jedes Inkrement muss trotzdem erfasst werden, also teile den Zähler in Sub-Keys",
          "Das Video ist zu groß zum Cachen"
        ],
        "why": "Caches helfen bei Reads. Heiße Writes müssen verteilt werden, zum Beispiel auf Sub-Zähler, die beim Lesen summiert werden."
      }
    ]
  }
});
