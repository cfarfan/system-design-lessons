// Deutsch: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cache-aside": {
    "title": "Cache-aside: Hit und Miss",
    "summary": "Ein Shop stellt einen Cache neben seine Datenbank: Die App prüft zuerst den Cache und füllt ihn bei einem Miss, sodass die meisten Produktseiten die Datenbank nie berühren.",
    "nodes": {
      "shop": { "label": "Kunde", "sub": "öffnet Produkt 42" },
      "app": { "label": "App-Server", "sub": "dein Code" },
      "cache": { "label": "Cache", "sub": "im Speicher · leer", "tag": "redis" },
      "db": { "label": "Datenbank", "sub": "auf Platte · 40 ms" }
    },
    "edges": {
      "s-a": "GET /product/42",
      "a-c": "get p:42",
      "c-a": "Miss",
      "a-d": "SELECT",
      "d-a": "Zeile"
    },
    "steps": [
      {
        "title": "Jeder Seitenaufruf trifft die Datenbank",
        "text": [
          "Ein Onlineshop zeigt Produktseiten. Jeder Aufruf führt eine Query aus, die auf der Datenbank etwa 40 ms dauert.",
          "Bei 2.000 Aufrufen pro Sekunde macht die Datenbank die ganze Arbeit, und dieselben beliebten Produkte werden immer wieder gelesen. Diese wiederholten Daten sind <b>heiße Daten</b>."
        ],
        "metrics": [
          { "label": "DB-Read", "value": "40 ms" },
          { "label": "DB-Last", "value": "2.000 / s" }
        ],
        "flows": [ "GET", "Query", "Zeile" ]
      },
      {
        "title": "Frag zuerst den Cache",
        "text": [
          "Füge einen Cache hinzu: einen schnellen Key-Value Store im Speicher. Bei <b>Cache-aside</b> prüft die App selbst den Cache, bevor sie zur Datenbank geht.",
          "Der Cache hat Produkt 42 noch nie gesehen, also lautet die Antwort Miss."
        ],
        "flows": [ "p:42?", "Miss" ],
        "callout": "p:42 → (nichts)"
      },
      {
        "title": "Bei einem Miss: DB lesen, dann Cache füllen",
        "text": [
          "Nach einem Miss liest die App die Zeile wie bisher aus der Datenbank und schreibt dann eine Kopie in den Cache.",
          "Dieser <b>Fill</b>-Schritt macht den nächsten Request schnell."
        ],
        "subs": { "cache": "im Speicher · p:42 da" },
        "labels": { "a-c": "set p:42" },
        "metrics": [ { "label": "Dieser Request", "value": "~42 ms" } ],
        "flows": [ "Query", "Zeile", "set p:42" ]
      },
      {
        "title": "Der nächste Aufruf ist ein Hit",
        "text": [
          "Ein anderer Kunde öffnet Produkt 42. Der Cache hat es, also liefert die App es sofort: ein <b>Cache Hit</b>.",
          "Der Speicher antwortet in etwa 1 ms. Die Datenbank wird gar nicht berührt."
        ],
        "labels": { "a-c": "get p:42", "c-a": "Hit" },
        "metrics": [
          { "label": "Cache Hit", "value": "1 ms" },
          { "label": "DB-Read", "value": "40 ms" }
        ],
        "flows": [ "GET", "p:42?", "Hit" ]
      },
      {
        "title": "90% Hit Rate senkt die DB-Last 10×",
        "text": [
          "Beliebte Produkte bleiben im Cache, also sind 9 von 10 Aufrufen Hits. Dieser Anteil ist die <b>Hit Rate</b>.",
          "Nur die 10% Misses erreichen die Datenbank: 200 Queries pro Sekunde statt 2.000."
        ],
        "takeaway": "Prüfe den Cache, falle auf die Datenbank zurück, fülle den Cache auf dem Rückweg.",
        "subs": { "db": "auf Platte · 200 / s" },
        "metrics": [
          { "label": "Hit Rate", "value": "90%" },
          { "label": "DB-Last", "value": "200 / s" }
        ],
        "flows": [ "90% Hits", "10% Misses" ]
      }
    ],
    "quiz": [
      {
        "q": "Wer schreibt bei Cache-aside nach einem Miss einen Wert in den Cache?",
        "options": [
          "Die Datenbank, automatisch",
          "Der Anwendungscode",
          "Der Browser des Nutzers",
          "Niemand: Der Cache bleibt leer"
        ],
        "why": "Bei Cache-aside ist der Cache passiv: Die App liest bei einem Miss die Datenbank und legt das Ergebnis selbst in den Cache."
      },
      {
        "q": "Eine Datenbank bekommt 5.000 Reads/s. Du fügst einen Cache mit 80% Hit Rate hinzu. Wie viele Reads/s erreichen noch die Datenbank?",
        "options": [ "4.000", "1.000", "500" ],
        "why": "Nur Misses erreichen die Datenbank: 20% von 5.000 = 1.000 Reads pro Sekunde."
      }
    ]
  },
  "cache-invalidation": {
    "title": "Veraltete Daten und TTLs",
    "summary": "Ein Shop senkt einen Preis von 20 $ auf 15 $, aber die gecachte Kopie zeigt weiter 20 $, bis eine TTL abläuft oder die App sie beim Schreiben löscht.",
    "nodes": {
      "admin": { "label": "Shop-Admin", "sub": "ändert Preise" },
      "shop": { "label": "Kunde", "sub": "sieht Produkt 42" },
      "app": { "label": "App-Server", "sub": "Cache-aside" },
      "cache": { "label": "Cache", "sub": "p:42 = 20 $ · TTL 60 s", "tag": "redis" },
      "db": { "label": "Datenbank", "sub": "p:42 = 20 $" }
    },
    "edges": {
      "ad-a": "neuer Preis",
      "s-a": "GET",
      "a-s": "Preis",
      "a-c": "get p:42",
      "c-a": "Hit",
      "a-d": "UPDATE",
      "d-a": "Zeile"
    },
    "steps": [
      {
        "title": "Ein gecachter Preis mit 60 Sekunden TTL",
        "text": [
          "Produkt 42 kostet 20 $, und der Cache hält eine Kopie. Jeder gecachte Key hat eine <b>TTL</b> (Time to Live): Nach 60 Sekunden verwirft der Cache ihn von selbst.",
          "Kunden bekommen den Preis in 1 ms aus dem Speicher."
        ],
        "metrics": [
          { "label": "Preis", "value": "20 $" },
          { "label": "TTL", "value": "60 s" }
        ],
        "flows": [ "GET", "p:42?", "20 $", "20 $" ]
      },
      {
        "title": "Der Admin senkt den Preis auf 15 $",
        "text": [
          "Ein Sale beginnt. Der Admin setzt den Preis auf 15 $, und die App schreibt ihn in die Datenbank, die <b>Source of Truth</b>.",
          "Niemand hat es dem Cache gesagt. Er hält bis zu 60 weitere Sekunden 20 $."
        ],
        "subs": { "db": "p:42 = 15 $" },
        "metrics": [
          { "label": "Datenbank", "value": "15 $" },
          { "label": "Cache", "value": "20 $" }
        ],
        "flows": [ "15 $", "UPDATE 15 $" ]
      },
      {
        "title": "Kunden sehen weiter 20 $",
        "text": [
          "Der nächste Kunde trifft den Cache und bekommt 20 $. Die Kopie hat die Änderung überlebt: Sie ist <b>veraltet</b> (stale).",
          "Kunden sehen auf der Seite einen Preis und an der Kasse einen anderen. Support-Tickets folgen."
        ],
        "metrics": [ { "label": "Veraltet für", "value": "bis 60 s" } ],
        "flows": [ "GET", "p:42?", "20 $", "20 $" ],
        "callout": "Seite: 20 $. Kasse: 15 $?"
      },
      {
        "title": "Lösung 1: Die TTL läuft ab",
        "text": [
          "Nach 60 Sekunden ist der Key <b>abgelaufen</b>. Der nächste Read ist ein Miss, die App lädt 15 $ aus der Datenbank und füllt den Cache neu.",
          "Eine kürzere TTL heißt weniger Veralten, aber mehr Misses. Die TTL ist, wie veraltet du sein willst."
        ],
        "takeaway": "Eine TTL begrenzt, wie lange eine veraltete Kopie leben kann.",
        "subs": { "cache": "p:42 = 15 $ · TTL 60 s" },
        "labels": { "c-a": "Miss", "a-d": "SELECT", "a-c": "set p:42" },
        "metrics": [ { "label": "Schlimmstenfalls", "value": "60 s alt" } ],
        "flows": [ "Miss", "lesen", "15 $", "set 15 $" ]
      },
      {
        "title": "Lösung 2: Key bei jedem Write löschen",
        "text": [
          "Besser: Wenn die App einen neuen Preis schreibt, löscht sie auch den gecachten Key. Das ist <b>Invalidierung</b> beim Schreiben.",
          "Ändert sich der Preis das nächste Mal, auf 12 $, verschwindet die alte Kopie im selben Request."
        ],
        "subs": { "db": "p:42 = 12 $", "cache": "p:42 gelöscht" },
        "labels": { "a-d": "UPDATE", "a-c": "DEL p:42" },
        "metrics": [
          { "label": "Datenbank", "value": "12 $" },
          { "label": "Cache", "value": "leer" }
        ],
        "flows": [ "12 $", "UPDATE 12 $", "DEL p:42" ]
      },
      {
        "title": "Der nächste Read bekommt den neuen Preis",
        "text": [
          "Der nächste Kunde hat einen Miss, die App liest 12 $ und füllt den Cache. Das Veralten sinkt von bis zu 60 s auf fast <b>null</b>.",
          "Behalte die TTL trotzdem, als Sicherheitsnetz, falls ein Löschen mal fehlschlägt."
        ],
        "takeaway": "Beim Schreiben löschen für Aktualität; eine TTL als Absicherung behalten.",
        "subs": { "cache": "p:42 = 12 $ · TTL 60 s" },
        "labels": { "a-d": "SELECT", "a-c": "set p:42" },
        "metrics": [ { "label": "Veraltet für", "value": "≈ 0 s" } ],
        "flows": [ "GET", "lesen", "12 $", "set 12 $", "12 $" ]
      }
    ],
    "quiz": [
      {
        "q": "Dein Cache nutzt nur eine TTL von 10 Minuten. Ein Nutzer ändert seinen Anzeigenamen. Was ist der schlimmste Fall?",
        "options": [
          "Der alte Name erscheint bis zu 10 Minuten lang",
          "Der neue Name geht verloren",
          "Der Cache stürzt ab",
          "Die Datenbank behält den alten Namen"
        ],
        "why": "Die Datenbank hat den neuen Namen sofort; eine gecachte Kopie kann den alten weiter zeigen, bis ihre TTL abläuft."
      },
      {
        "q": "Warum eine TTL behalten, obwohl du Keys bei jedem Write löschst?",
        "options": [
          "Sie macht Cache Hits schneller",
          "Sie macht eine Datenbank überflüssig",
          "Falls ein Löschen fehlschlägt, läuft die veraltete Kopie trotzdem ab"
        ],
        "why": "Löschvorgänge können verloren gehen (ein Absturz, ein Netzwerkfehler). Eine TTL garantiert, dass jede veraltete Kopie irgendwann stirbt."
      }
    ]
  },
  "cdn-edge": {
    "title": "CDN: vom Edge ausliefern",
    "summary": "Eine Kundin in Lima lädt Fotos von einem Server in Virginia; ein CDN-Edge in Lima hält eine Kopie, also macht nur der erste Request die lange Reise.",
    "nodes": {
      "user": { "label": "Kundin", "sub": "Handy in Lima" },
      "more": { "label": "Weitere Kunden", "sub": "gleiche Stadt" },
      "edge": { "label": "CDN-Edge", "sub": "leerer Cache", "tag": "Edge-Server" },
      "origin": { "label": "Origin", "sub": "photo.jpg" }
    },
    "edges": {
      "u-o": "6.000 km",
      "u-e": "GET",
      "e-o": "nur beim ersten Mal",
      "m-e": "GET"
    },
    "groups": {
      "lima": "Lima, Peru",
      "va": "Virginia, USA"
    },
    "steps": [
      {
        "title": "Jedes Foto überquert einen Kontinent",
        "text": [
          "Ein Onlineshop betreibt seine Server in Virginia. Dieser Server ist der <b>Origin</b>: Er hält die echte Kopie jedes Produktfotos.",
          "Eine Kundin in Lima lädt eine Seite mit 30 Fotos. Jeder Request reist etwa 6.000 km hin und zurück."
        ],
        "metrics": [
          { "label": "Round Trip", "value": "180 ms" },
          { "label": "Fotos / Seite", "value": "30" }
        ],
        "flows": [ "GET", "Foto" ]
      },
      {
        "title": "Stell einen Server nahe an den Nutzer",
        "text": [
          "Ein CDN (Content Delivery Network) betreibt Server in Hunderten Städten. Der der Kundin nächste ist der <b>Edge-Server</b>.",
          "Ihre Requests gehen jetzt nach Lima, ein paar Kilometer entfernt, statt nach Virginia."
        ],
        "metrics": [ { "label": "Entfernung", "value": "~10 km" } ],
        "flows": [ "GET" ]
      },
      {
        "title": "Der erste Request geht zum Origin",
        "text": [
          "Der Edge hat <code>photo.jpg</code> noch nie gesehen, also holt er es aus Virginia, behält eine Kopie und reicht es weiter. Das ist ein <b>Pull</b>-CDN: Es füllt sich bei Bedarf.",
          "Diese erste Kundin wartet noch die lange Reise ab."
        ],
        "subs": { "edge": "photo.jpg gecacht" },
        "metrics": [ { "label": "Erster Request", "value": "~195 ms" } ],
        "flows": [ "GET", "Miss", "Foto", "Foto" ]
      },
      {
        "title": "Jeder spätere Request bleibt lokal",
        "text": [
          "Beim nächsten Mal hat der Edge das Foto schon und antwortet sofort: ein <b>Edge Hit</b>.",
          "15 ms statt 180 ms. Bei einer Seite mit 30 Fotos ist das der Unterschied zwischen sofort und zäh."
        ],
        "takeaway": "Entfernung ist Latenz: Liefere Dateien aus der Stadt, in der der Nutzer ist.",
        "metrics": [
          { "label": "Edge Hit", "value": "15 ms" },
          { "label": "Origin", "value": "180 ms" }
        ],
        "flows": [ "GET", "Foto" ]
      },
      {
        "title": "Der Origin merkt kaum etwas",
        "text": [
          "Tausende Kunden in Lima bekommen das Foto jetzt vom Edge. Der Origin hat es einmal geschickt.",
          "Diese <b>Entlastung</b> ist der zweite Gewinn: Der Origin liefert jede Datei etwa einmal pro Stadt, nicht einmal pro Besucher."
        ],
        "takeaway": "Ein CDN ist ein Cache für Dateien nahe den Nutzern: schnellere Seiten und ein ruhigerer Origin.",
        "metrics": [
          { "label": "Hits am Edge", "value": "99%" },
          { "label": "Origin-Last", "value": "1 pro Datei" }
        ],
        "flows": [ "GET", "GET", "Foto", "Foto" ]
      }
    ],
    "quiz": [
      {
        "q": "Eine Videoseite führt ein CDN ein. Welcher Request ist immer noch langsam?",
        "options": [
          "Jeder Request von weit weg",
          "Der erste Request für ein Video an jedem Edge",
          "Requests für beliebte Videos",
          "Keiner: Das CDN macht jeden Request schnell"
        ],
        "why": "Ein Pull-CDN füllt sich bei Bedarf: Der erste Request für eine Datei an einem Edge geht zum Origin; spätere werden lokal bedient."
      },
      {
        "q": "Welche Inhalte profitieren am meisten von einem CDN?",
        "options": [
          "Der private Kontostand eines Nutzers",
          "Produktbilder, die Millionen sehen",
          "Ein Einmalpasswort"
        ],
        "why": "CDNs glänzen bei Dateien, die viele Menschen anfragen und die sich selten ändern, etwa Bilder, Video und Skripte."
      }
    ]
  }
});
