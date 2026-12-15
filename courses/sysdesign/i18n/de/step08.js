// Deutsch: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "leader-election": {
    "title": "Leader Election",
    "summary": "Drei Datenbankknoten einigen sich auf einen Leader; stürzt er ab, wird in etwa 300 ms ein neuer gewählt, und der Term geht von 4 auf 5.",
    "nodes": {
      "cl": { "label": "App-Server", "sub": "senden Writes" },
      "a": { "label": "Knoten A", "sub": "LEADER · Term 4" },
      "b": { "label": "Knoten B", "sub": "Follower · Term 4" },
      "c": { "label": "Knoten C", "sub": "Follower · Term 4" }
    },
    "edges": {
      "cl-a": "Write",
      "a-b": "Heartbeat",
      "a-c": "Heartbeat",
      "b-c": "Stimmanfrage",
      "cl-b": "Write",
      "b-a": "Heartbeat"
    },
    "steps": [
      {
        "title": "Genau ein Knoten nimmt Writes",
        "text": [
          "Eine Datenbank läuft auf drei Knoten. Damit nicht zwei Knoten widersprüchliche Writes annehmen, einigen sie sich auf einen einzigen <b>Leader</b>. Nur Knoten A nimmt Writes; B und C kopieren, was er tut.",
          "Jede Amtszeit hat eine Nummer, den Term. Gerade ist es Term 4."
        ],
        "metrics": [
          { "label": "Term", "value": "4" },
          { "label": "Leader", "value": "A" }
        ],
        "flows": [ "Write" ]
      },
      {
        "title": "„Ich bin noch da“, alle 50 ms",
        "text": [
          "Der Leader schickt jedem Follower alle 50 ms einen <b>Heartbeat</b>. Jeder Follower hat einen Timer, zufällig zwischen 150 und 300 ms gesetzt, der bei jedem Heartbeat neu startet. Solange Beats ankommen, startet niemand eine Wahl."
        ],
        "metrics": [
          { "label": "Heartbeat", "value": "alle 50 ms" },
          { "label": "Timeout", "value": "150–300 ms" }
        ],
        "flows": [ "Beat", "Beat" ]
      },
      {
        "title": "Der Leader stürzt ab",
        "text": [
          "Knoten A verliert den Strom. Die Heartbeats bleiben aus. Writes scheitern. Bs zufälliger Timer ist zufällig kürzer, 180 ms, also merkt B es zuerst.",
          "Zufällige Timer sind Absicht: Sie machen es unwahrscheinlich, dass zwei Follower im selben Moment eine Wahl starten."
        ],
        "subs": { "a": "abgestürzt" },
        "metrics": [ { "label": "Leader", "value": "keiner" } ],
        "callout": "180 ms kein Heartbeat. Leader weg?"
      },
      {
        "title": "B bittet um Stimmen in Term 5",
        "text": [
          "B erhöht den Term auf 5, stimmt für sich selbst und bittet C um seine Stimme. C hat in Term 5 noch nicht gestimmt, also sagt er ja. Zwei von drei sind eine <b>Mehrheit</b>, also gewinnt B.",
          "Ein Knoten kann pro Term nur einmal stimmen, also können nie zwei Leader denselben Term gewinnen."
        ],
        "subs": { "b": "Kandidat · Term 5", "c": "stimmte B · Term 5" },
        "metrics": [
          { "label": "Term", "value": "5" },
          { "label": "Stimmen", "value": "2 / 3" }
        ],
        "flows": [ "Stimme? Term 5", "ja" ]
      },
      {
        "title": "Neuer Leader in etwa 300 ms",
        "text": [
          "B ist jetzt Leader von Term 5. Er schickt Heartbeats an C, und die App-Server schicken ihre Writes an B. Vom Absturz bis zum neuen Leader vergingen etwa 300 ms."
        ],
        "takeaway": "Ausbleibende Heartbeats lösen eine Wahl aus; eine Mehrheit bestimmt den neuen Leader.",
        "subs": { "b": "LEADER · Term 5", "c": "Follower · Term 5" },
        "labels": { "b-c": "Heartbeat" },
        "metrics": [
          { "label": "Failover", "value": "~300 ms" },
          { "label": "Leader", "value": "B" }
        ],
        "flows": [ "Beat", "Write" ]
      },
      {
        "title": "Der alte Leader kommt zurück",
        "text": [
          "A startet neu und glaubt noch, er führe Term 4. Seine erste Nachricht von B trägt Term 5. Ein höherer <b>Term</b> gewinnt immer, also tritt A zurück und wird Follower. Kein <b>Split Brain</b> (zwei Knoten, die beide als Leader auftreten und Writes annehmen)."
        ],
        "takeaway": "Terms lassen einen veralteten Leader merken, dass er veraltet ist.",
        "subs": { "a": "Follower · Term 5" },
        "metrics": [
          { "label": "Term", "value": "5" },
          { "label": "Leader", "value": "1" }
        ],
        "flows": [ "Term 5" ],
        "callout": "Term 5 > mein Term 4. Ich trete zurück."
      }
    ],
    "quiz": [
      {
        "q": "Warum hat ein Cluster meist eine ungerade Anzahl Knoten, etwa 3 oder 5?",
        "options": [
          "Ungerade Zahlen hashen besser",
          "Eine Mehrheit braucht mehr als die Hälfte, und ein zusätzlicher gerader Knoten kostet, ohne mehr Ausfälle zu verkraften",
          "Leader müssen in der Mitte stehen",
          "Heartbeats funktionieren nur mit ungeraden Zahlen"
        ],
        "why": "3 Knoten überstehen 1 Ausfall (Mehrheit 2); 4 Knoten überstehen weiter nur 1 (Mehrheit 3). Der 4. Knoten bringt nichts für die Verfügbarkeit."
      },
      {
        "q": "Eine Netzwerkteilung lässt den alten Leader allein auf einer Seite und zwei Follower auf der anderen. Was passiert?",
        "options": [
          "Beide Seiten behalten einen Leader und nehmen Writes an",
          "Die zwei Follower wählen einen neuen Leader mit höherem Term; der einsame alte Leader erreicht keine Mehrheit",
          "Nichts, bis das Netzwerk heilt",
          "Der alte Leader gewinnt, weil er zuerst da war"
        ],
        "why": "Nur eine Seite mit Mehrheit kann einen Leader wählen oder Writes committen. Der isolierte Knoten glaubt vielleicht, er führe, bekommt aber nicht 2 von 3 Stimmen."
      }
    ]
  },
  "fencing-token": {
    "title": "Locks brauchen Fencing Tokens",
    "summary": "Ein Worker, eingefroren durch eine Garbage-Collection-Pause, schreibt weiter, nachdem sein Lock abgelaufen ist; nummerierte Tokens lassen den Speicher den veralteten Write ablehnen.",
    "nodes": {
      "w1": { "label": "Worker 1", "sub": "bearbeitet Rechnung 812" },
      "w2": { "label": "Worker 2", "sub": "wartet auf den Lock" },
      "lock": { "label": "Lock-Service", "sub": "Lock auf Rechnung 812" },
      "st": { "label": "Dateispeicher", "sub": "Rechnung 812" }
    },
    "edges": {
      "w1-l": "anfordern",
      "w2-l": "anfordern",
      "w1-s": "Write",
      "w2-s": "Write"
    },
    "steps": [
      {
        "title": "Immer nur ein Schreiber",
        "text": [
          "Zwei Worker können Rechnung 812 neu erzeugen, aber nur einer darf sie gleichzeitig schreiben. Worker 1 fragt den Lock-Service und bekommt den Lock als <b>Lease</b>: Er gilt 10 s, damit ein abgestürzter Worker ihn nicht ewig hält."
        ],
        "subs": { "lock": "gehalten von W1 · 10 s" },
        "metrics": [ { "label": "Lease", "value": "10 s" } ],
        "flows": [ "anfordern", "deiner, 10 s" ]
      },
      {
        "title": "Worker 1 friert ein",
        "text": [
          "Direkt nach dem Lock gerät Worker 1 in eine 15-sekündige <b>Garbage-Collection-Pause</b>: Der ganze Prozess steht still und merkt nicht, dass Zeit vergeht. Bei 10 s läuft die Lease ab."
        ],
        "subs": { "w1": "GC-Pause · 15 s", "lock": "Lease abgelaufen" },
        "metrics": [
          { "label": "Pause", "value": "15 s" },
          { "label": "Lease", "value": "abgelaufen" }
        ],
        "callout": "Eingefroren. Glaubt, er hält noch den Lock."
      },
      {
        "title": "Worker 2 nimmt den Lock und schreibt",
        "text": [
          "Der Lock ist frei, also bekommt ihn Worker 2, so wie es sein soll. Er schreibt die neue Version der Rechnung in den Speicher. Bis hierhin ist alles korrekt."
        ],
        "subs": { "lock": "gehalten von W2", "st": "Version von W2", "w2": "hält den Lock" },
        "metrics": [ { "label": "Lock-Inhaber", "value": "Worker 2" } ],
        "flows": [ "anfordern", "deiner", "Write" ]
      },
      {
        "title": "Worker 1 wacht auf und überschreibt",
        "text": [
          "Die Pause von Worker 1 endet. Aus seiner Sicht ist keine Zeit vergangen, also beendet er seinen Write. Der Speicher nimmt ihn an und überschreibt die Version von Worker 2: ein <b>Lost Update</b>. Der Lock allein konnte einen Client nicht stoppen, der nicht wusste, dass er ihn verloren hatte."
        ],
        "takeaway": "Eine Lease kann ablaufen, während ihr Inhaber pausiert, und der Inhaber merkt es nicht.",
        "subs": { "w1": "wach, „hat“ noch Lock", "st": "von W1 überschrieben" },
        "metrics": [ { "label": "Daten", "value": "beschädigt" } ],
        "flows": [ "veralteter Write" ]
      },
      {
        "title": "Gib jedem Lock eine Nummer",
        "text": [
          "Die Lösung: Jedes Mal, wenn der Lock-Service den Lock vergibt, gibt er ein <b>Fencing Token</b> aus, eine Zahl, die nur steigt. Worker 1 bekam 33; Worker 2 bekam 34. Jeder Write trägt sein Token, und der Speicher merkt sich das höchste, das er gesehen hat."
        ],
        "subs": {
          "w1": "Token 33",
          "w2": "Token 34",
          "lock": "nächstes Token: 35",
          "st": "höchstes: 34"
        },
        "metrics": [
          { "label": "Worker 1", "value": "#33" },
          { "label": "Worker 2", "value": "#34" }
        ],
        "flows": [ "#34", "Write #34" ]
      },
      {
        "title": "Der veraltete Write prallt ab",
        "text": [
          "Worker 1 wacht auf und schreibt mit Token 33. Der Speicher hat schon 34 gesehen, also ist 33 ein <b>veralteter Token</b>: abgelehnt. Die Version von Worker 2 ist sicher, und Worker 1 erfährt, dass er den Lock verloren hat."
        ],
        "takeaway": "Der Speicher, nicht der Client, setzt den Lock durch: Lehne jedes Token unter dem höchsten gesehenen ab.",
        "metrics": [
          { "label": "Token-Prüfung", "value": "33 < 34" },
          { "label": "Daten", "value": "sicher" }
        ],
        "flows": [ "Write #33", "abgelehnt" ],
        "callout": "33 < 34: abgelehnt"
      }
    ],
    "quiz": [
      {
        "q": "Der Speicher hat zuletzt Fencing Token 51 gesehen. Welchen Write nimmt er an?",
        "options": [
          "Einen verspäteten Write mit Token 50",
          "Einen Write mit Token 52",
          "Jeden Write, solange ein Lock existiert",
          "Einen Write ohne Token vom aktuellen Lock-Inhaber"
        ],
        "why": "Tokens steigen nur. Ein höheres Token stammt aus einer neueren Lock-Vergabe; ein niedrigeres von einem Inhaber, der den Lock inzwischen verloren hat."
      },
      {
        "q": "Warum löst eine längere Lease (etwa 60 s) das Problem des pausierten Clients nicht?",
        "options": [
          "Doch, solange GC-Pausen kurz sind",
          "Eine Pause, ein langsames Netzwerk oder ein Uhrensprung kann jede Lease überdauern",
          "Längere Leases sind nicht erlaubt",
          "Den Workern ginge der Speicher aus"
        ],
        "why": "Es gibt keine Obergrenze dafür, wie lange ein Prozess hängen kann. Nur eine Prüfung auf Seite des Speichers erwischt einen veralteten Inhaber sicher."
      }
    ]
  },
  "gossip": {
    "title": "Gossip verbreitet die Nachricht",
    "summary": "Ohne zentrales Register erzählt jeder Knoten zwei zufälligen Peers pro Sekunde Neuigkeiten; die Nachricht, dass ein Knoten tot ist, erreicht 1.000 Knoten in etwa 10 Runden.",
    "nodes": {
      "n8": { "label": "N8" },
      "n1": { "label": "N1" },
      "n2": { "label": "N2" },
      "n3": { "label": "N3" },
      "n4": { "label": "N4" },
      "n5": { "label": "N5" },
      "n6": { "label": "N6" },
      "n7": { "label": "N7" },
      "rule": { "label": "1.000 Knoten → ~10 Runden", "sub": "jede Runde verdoppelt die Wissenden" }
    },
    "edges": { "n1-n8": "Ping" },
    "steps": [
      {
        "title": "Wer lebt? Niemand hat das Sagen",
        "text": [
          "Ein Speicher-Cluster hat kein zentrales Register seiner Mitglieder. Jeder Knoten führt seine eigene <b>Mitgliederliste</b>: welche Peers leben. Stirbt einer, muss jeder Knoten es erfahren, ohne einen Server, der es allen sagt.",
          "Hier sind es 8 Knoten; echte Cluster haben 1.000."
        ],
        "metrics": [
          { "label": "Knoten", "value": "8" },
          { "label": "Zentraler Server", "value": "keiner" }
        ]
      },
      {
        "title": "N1 bemerkt, dass N8 weg ist",
        "text": [
          "N8 stürzt ab. N1 pingt ihn an, bekommt nach ein paar Versuchen keine Antwort und markiert ihn als tot: das ist <b>Failure Detection</b>. Gerade weiß es nur N1. Die Nachricht selbst an alle 999 anderen Knoten zu schicken, würde N1 in einem großen Cluster zum Engpass machen."
        ],
        "metrics": [ { "label": "Wissen: N8 tot", "value": "1 / 7" } ],
        "flows": [ "Ping" ],
        "callout": "N8: keine Antwort ×3 → tot"
      },
      {
        "title": "Runde 1: zwei zufälligen Peers erzählen",
        "text": [
          "Einmal pro Sekunde wählt jeder Knoten 2 zufällige Peers und teilt seine Neuigkeiten. Das ist <b>Gossip</b>, wie ein Gerücht auf einer Party. N1 wählt zufällig N3 und N6."
        ],
        "metrics": [
          { "label": "Runde", "value": "1" },
          { "label": "Wissen: N8 tot", "value": "3 / 7" }
        ],
        "flows": [ "N8 tot", "N8 tot" ]
      },
      {
        "title": "Runde 2: Das Gerücht verdoppelt sich",
        "text": [
          "Jetzt tratschen drei Knoten gleichzeitig. N1 erzählt es N2, N3 erzählt es N4, N6 erzählt es N7. N3 wählt auch N2, der es schon weiß: eine verschwendete Nachricht, und das ist okay. Die Zahl der Wissenden <b>verdoppelt sich</b> ungefähr jede Runde."
        ],
        "metrics": [
          { "label": "Runde", "value": "2" },
          { "label": "Wissen: N8 tot", "value": "6 / 7" }
        ],
        "flows": [ "N8 tot", null, null, null ]
      },
      {
        "title": "Runde 3: Alle wissen es",
        "text": [
          "In Runde 3 erzählt N4 es N5, dem Letzten. Jeder lebende Knoten hat N8 jetzt als tot markiert und schickt ihm keinen Traffic mehr: der Cluster ist <b>konvergiert</b>. Kein Knoten schickte mehr als 2 Nachrichten pro Runde, und kein Knoten war besonders."
        ],
        "takeaway": "Gossip: kein Koordinator, wenig Traffic pro Knoten, und die Nachricht erreicht trotzdem alle.",
        "metrics": [
          { "label": "Runde", "value": "3" },
          { "label": "Wissen: N8 tot", "value": "7 / 7" }
        ],
        "flows": [ "N8 tot" ]
      },
      {
        "title": "Warum es skaliert: O(log N) Runden",
        "text": [
          "Verdopplung pro Runde heißt, die nötigen Runden wachsen wie <b>log₂ N</b>. Bei 1.000 Knoten sind das etwa 10 Runden, also etwa 10 Sekunden bei einer Runde pro Sekunde. Jeder Knoten schickt weiter nur 2 Nachrichten pro Sekunde, egal wie groß der Cluster ist. Cassandra und Consul verbreiten Mitgliedschaft auf diese Weise."
        ],
        "takeaway": "Gossip erreicht N Knoten in O(log N) Runden bei konstanter Arbeit pro Knoten.",
        "metrics": [
          { "label": "Knoten", "value": "1.000" },
          { "label": "Runden", "value": "~10" },
          { "label": "Nachr. / Knoten / s", "value": "2" }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ein Cluster wächst von 1.000 auf 1.000.000 Knoten. Wie viele Gossip-Runden braucht eine Nachricht jetzt ungefähr?",
        "options": [ "Etwa 10, wie vorher", "Etwa 20", "Etwa 10.000", "Etwa 1.000.000" ],
        "why": "Runden wachsen mit log₂ N: log₂ 1.000 ≈ 10 und log₂ 1.000.000 ≈ 20. Tausendmal mehr Knoten kosten nur doppelt so viele Runden."
      },
      {
        "q": "Was ist der wichtigste Trade-off von Gossip gegenüber einem zentralen Server, der Änderungen verbreitet?",
        "options": [
          "Gossip braucht einen Leader",
          "Nachrichten brauchen ein paar Runden, und manche kommen doppelt an",
          "Gossip funktioniert nicht mit mehr als 100 Knoten",
          "Jeder Knoten muss jede Runde mit jedem anderen reden"
        ],
        "why": "Gossip verzichtet auf sofortige, exakte Zustellung und bekommt dafür keinen Single Point of Failure und eine gleichmäßige, niedrige Last pro Knoten."
      }
    ]
  }
});
