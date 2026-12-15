// Polski: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "leader-election": {
    "title": "Wybór leadera",
    "summary": "Trzy węzły bazy danych uzgadniają jednego leadera; gdy pada, nowy zostaje wybrany w około 300 ms, a term zmienia się z 4 na 5.",
    "nodes": {
      "cl": {
        "label": "Serwery aplikacji",
        "sub": "wysyłają zapisy"
      },
      "a": {
        "label": "Węzeł A",
        "sub": "LEADER · term 4"
      },
      "b": {
        "label": "Węzeł B",
        "sub": "follower · term 4"
      },
      "c": {
        "label": "Węzeł C",
        "sub": "follower · term 4"
      }
    },
    "edges": {
      "cl-a": "zapis",
      "a-b": "heartbeat",
      "a-c": "heartbeat",
      "b-c": "prośba o głos",
      "cl-b": "zapis",
      "b-a": "heartbeat"
    },
    "steps": [
      {
        "title": "Dokładnie jeden węzeł przyjmuje zapisy",
        "text": [
          "Baza danych działa na trzech węzłach. Żeby dwa węzły nie przyjmowały sprzecznych zapisów, uzgadniają jednego <b>leadera</b>. Tylko węzeł A przyjmuje zapisy; B i C kopiują to, co robi.",
          "Każdy okres przywództwa ma numer, term. Teraz to term 4."
        ],
        "metrics": [
          {
            "label": "Term",
            "value": "4"
          },
          {
            "label": "Leader",
            "value": "A"
          }
        ],
        "flows": [
          "zapis"
        ]
      },
      {
        "title": "„Wciąż tu jestem”, co 50 ms",
        "text": [
          "Leader wysyła <b>heartbeat</b> do każdego followera co 50 ms. Każdy follower ma timer, ustawiony na losową wartość między 150 a 300 ms, który restartuje się przy każdym heartbeacie. Dopóki heartbeaty przychodzą, nikt nie zaczyna wyborów."
        ],
        "metrics": [
          {
            "label": "Heartbeat",
            "value": "co 50 ms"
          },
          {
            "label": "Timeout",
            "value": "150–300 ms"
          }
        ],
        "flows": [
          "beat",
          "beat"
        ]
      },
      {
        "title": "Leader pada",
        "text": [
          "Węzeł A traci zasilanie. Heartbeaty ustają. Zapisy zaczynają się nie udawać. Losowy timer B akurat jest krótszy, 180 ms, więc B zauważa pierwszy.",
          "Losowe timery są celowe: sprawiają, że mało prawdopodobne jest, by dwa followery zaczęły wybory w tej samej chwili."
        ],
        "subs": {
          "a": "padł"
        },
        "metrics": [
          {
            "label": "Leader",
            "value": "brak"
          }
        ],
        "callout": "Brak heartbeatu od 180 ms. Leader zniknął?"
      },
      {
        "title": "B prosi o głosy w termie 5",
        "text": [
          "B podnosi term na 5, głosuje na siebie i prosi C o głos. C jeszcze nie głosował w termie 5, więc mówi tak. Dwa z trzech to <b>większość</b>, więc B wygrywa.",
          "Węzeł może głosować tylko raz na term, więc dwóch leaderów nigdy nie wygra tego samego termu."
        ],
        "subs": {
          "b": "kandydat · term 5",
          "c": "głos na B · term 5"
        },
        "metrics": [
          {
            "label": "Term",
            "value": "5"
          },
          {
            "label": "Głosy",
            "value": "2 / 3"
          }
        ],
        "flows": [
          "głos? term 5",
          "tak"
        ]
      },
      {
        "title": "Nowy leader w około 300 ms",
        "text": [
          "B jest teraz leaderem termu 5. Zaczyna wysyłać heartbeaty do C, a serwery aplikacji wysyłają zapisy do B. Od awarii do nowego leadera minęło około 300 ms."
        ],
        "takeaway": "Brakujące heartbeaty wywołują wybory; większość wybiera nowego leadera.",
        "subs": {
          "b": "LEADER · term 5",
          "c": "follower · term 5"
        },
        "labels": {
          "b-c": "heartbeat"
        },
        "metrics": [
          {
            "label": "Failover",
            "value": "~300 ms"
          },
          {
            "label": "Leader",
            "value": "B"
          }
        ],
        "flows": [
          "beat",
          "zapis"
        ]
      },
      {
        "title": "Stary leader wraca",
        "text": [
          "A się restartuje, wciąż wierząc, że prowadzi term 4. Pierwsza wiadomość od B niesie term 5. Wyższy <b>term</b> zawsze wygrywa, więc A ustępuje i zostaje followerem. Żadnego <b>split brain</b> (dwóch węzłów naraz działających jako leader i przyjmujących zapisy)."
        ],
        "takeaway": "Termy pozwalają nieaktualnemu leaderowi dowiedzieć się, że jest nieaktualny.",
        "subs": {
          "a": "follower · term 5"
        },
        "metrics": [
          {
            "label": "Term",
            "value": "5"
          },
          {
            "label": "Leaderzy",
            "value": "1"
          }
        ],
        "flows": [
          "term 5"
        ],
        "callout": "Term 5 > mój term 4. Ustępuję."
      }
    ],
    "quiz": [
      {
        "q": "Dlaczego klaster zwykle ma nieparzystą liczbę węzłów, jak 3 albo 5?",
        "options": [
          "Liczby nieparzyste lepiej się hashują",
          "Większość wymaga ponad połowy, a dodatkowy parzysty węzeł dodaje koszt bez tolerowania większej liczby awarii",
          "Leaderzy muszą być pośrodku",
          "Heartbeaty działają tylko przy nieparzystych liczbach"
        ],
        "why": "3 węzły przeżyją 1 awarię (większość 2); 4 węzły wciąż przeżyją tylko 1 (większość 3). Czwarty węzeł nic nie dodaje do dostępności."
      },
      {
        "q": "Podział sieci zostawia starego leadera samego po jednej stronie, a dwa followery po drugiej. Co się dzieje?",
        "options": [
          "Obie strony mają leadera i przyjmują zapisy",
          "Dwa followery wybierają nowego leadera z wyższym termem; samotny stary leader nie zbierze większości",
          "Nic, dopóki sieć się nie naprawi",
          "Stary leader wygrywa, bo był pierwszy"
        ],
        "why": "Tylko strona z większością może wybrać leadera albo zatwierdzać zapisy. Odizolowany węzeł może myśleć, że prowadzi, ale nie przekona 2 z 3."
      }
    ]
  },
  "fencing-token": {
    "title": "Locki potrzebują fencing tokenów",
    "summary": "Worker zamrożony przez pauzę garbage collectora dalej pisze po wygaśnięciu locka; numerowane tokeny pozwalają magazynowi odrzucić nieaktualny zapis.",
    "nodes": {
      "w1": {
        "label": "Worker 1",
        "sub": "edytuje fakturę 812"
      },
      "w2": {
        "label": "Worker 2",
        "sub": "czeka na lock"
      },
      "lock": {
        "label": "Usługa locków",
        "sub": "lock na fakturę 812"
      },
      "st": {
        "label": "Magazyn plików",
        "sub": "faktura 812"
      }
    },
    "edges": {
      "w1-l": "przejmij",
      "w2-l": "przejmij",
      "w1-s": "zapis",
      "w2-s": "zapis"
    },
    "steps": [
      {
        "title": "Jeden piszący naraz",
        "text": [
          "Dwa workery mogą wygenerować fakturę 812 od nowa, ale tylko jeden może ją naraz zapisywać. Worker 1 pyta usługę locków i dostaje lock jako <b>lease</b>: jest ważny 10 s, więc padnięty worker nie może trzymać go wiecznie."
        ],
        "subs": {
          "lock": "ma go W1 · 10 s"
        },
        "metrics": [
          {
            "label": "Lease",
            "value": "10 s"
          }
        ],
        "flows": [
          "przejmij",
          "twój, 10 s"
        ]
      },
      {
        "title": "Worker 1 zamarza",
        "text": [
          "Zaraz po dostaniu locka Worker 1 trafia na 15-sekundową <b>pauzę garbage collectora</b>: cały proces staje, nieświadomy upływu czasu. Po 10 s lease wygasa."
        ],
        "subs": {
          "w1": "pauza GC · 15 s",
          "lock": "lease wygasł"
        },
        "metrics": [
          {
            "label": "Pauza",
            "value": "15 s"
          },
          {
            "label": "Lease",
            "value": "wygasł"
          }
        ],
        "callout": "Zamrożony. Wciąż myśli, że ma lock."
      },
      {
        "title": "Worker 2 bierze lock i pisze",
        "text": [
          "Lock jest wolny, więc Worker 2 go dostaje, tak jak powinien. Zapisuje nową wersję faktury do magazynu. Na razie wszystko jest poprawne."
        ],
        "subs": {
          "lock": "ma go W2",
          "st": "wersja od W2",
          "w2": "ma lock"
        },
        "metrics": [
          {
            "label": "Właściciel locka",
            "value": "Worker 2"
          }
        ],
        "flows": [
          "przejmij",
          "twój",
          "zapis"
        ]
      },
      {
        "title": "Worker 1 się budzi i nadpisuje",
        "text": [
          "Pauza Workera 1 się kończy. Z jego perspektywy nie minął żaden czas, więc kończy swój zapis. Magazyn go przyjmuje i nadpisuje wersję Workera 2: to <b>utracona aktualizacja</b>. Sam lock nie mógł zatrzymać klienta, który nie wiedział, że go stracił."
        ],
        "takeaway": "Lease może wygasnąć, gdy jego właściciel jest wstrzymany, a właściciel się o tym nie dowie.",
        "subs": {
          "w1": "obudzony, wciąż „ma” lock",
          "st": "nadpisane przez W1"
        },
        "metrics": [
          {
            "label": "Dane",
            "value": "zepsute"
          }
        ],
        "flows": [
          "stary zapis"
        ]
      },
      {
        "title": "Daj każdemu lockowi numer",
        "text": [
          "Naprawa: za każdym razem, gdy usługa locków przyznaje lock, wydaje <b>fencing token</b>, liczbę, która tylko rośnie. Worker 1 dostał 33; Worker 2 dostał 34. Każdy zapis niesie swój token, a magazyn pamięta najwyższy, jaki widział."
        ],
        "subs": {
          "w1": "token 33",
          "w2": "token 34",
          "lock": "następny token: 35",
          "st": "najwyższy: 34"
        },
        "metrics": [
          {
            "label": "Worker 1",
            "value": "#33"
          },
          {
            "label": "Worker 2",
            "value": "#34"
          }
        ],
        "flows": [
          "#34",
          "zapis #34"
        ]
      },
      {
        "title": "Nieaktualny zapis się odbija",
        "text": [
          "Worker 1 się budzi i pisze z tokenem 33. Magazyn widział już 34, więc 33 to <b>przestarzały token</b>: odrzucony. Wersja Workera 2 jest bezpieczna, a Worker 1 dowiaduje się, że stracił lock."
        ],
        "takeaway": "To magazyn, nie klient, egzekwuje lock: odrzuca każdy token niższy niż najwyższy widziany.",
        "metrics": [
          {
            "label": "Sprawdzenie",
            "value": "33 < 34"
          },
          {
            "label": "Dane",
            "value": "bezpieczne"
          }
        ],
        "flows": [
          "zapis #33",
          "odrzucony"
        ],
        "callout": "33 < 34: odrzucony"
      }
    ],
    "quiz": [
      {
        "q": "Magazyn ostatnio widział fencing token 51. Który zapis przyjmie?",
        "options": [
          "Zapis z tokenem 50, który przyszedł późno",
          "Zapis z tokenem 52",
          "Każdy zapis, dopóki istnieje lock",
          "Zapis bez tokena od obecnego właściciela locka"
        ],
        "why": "Tokeny tylko rosną. Wyższy token pochodzi z nowszego przyznania locka; niższy od właściciela, który w międzyczasie stracił lock."
      },
      {
        "q": "Dlaczego dłuższy lease (np. 60 s) nie rozwiązuje problemu wstrzymanego klienta?",
        "options": [
          "Rozwiązuje, o ile pauzy GC są krótkie",
          "Pauza, wolna sieć albo skok zegara zawsze mogą trwać dłużej niż jakikolwiek lease",
          "Dłuższe lease są zabronione",
          "Workerom skończyłaby się pamięć"
        ],
        "why": "Nie ma górnej granicy tego, jak długo proces może stać. Tylko sprawdzenie po stronie magazynu na pewno złapie nieaktualnego właściciela."
      }
    ]
  },
  "gossip": {
    "title": "Gossip roznosi wieści",
    "summary": "Bez centralnego rejestru każdy węzeł mówi dwóm losowym sąsiadom na sekundę; wieść o martwym węźle dociera do 1000 węzłów w około 10 rundach.",
    "nodes": {
      "n8": {
        "label": "N8"
      },
      "n1": {
        "label": "N1"
      },
      "n2": {
        "label": "N2"
      },
      "n3": {
        "label": "N3"
      },
      "n4": {
        "label": "N4"
      },
      "n5": {
        "label": "N5"
      },
      "n6": {
        "label": "N6"
      },
      "n7": {
        "label": "N7"
      },
      "rule": {
        "label": "1000 węzłów → ~10 rund",
        "sub": "każda runda podwaja wiedzących"
      }
    },
    "edges": {
      "n1-n8": "ping"
    },
    "steps": [
      {
        "title": "Kto żyje? Nikt tu nie rządzi",
        "text": [
          "Klaster magazynu nie ma centralnego rejestru członków. Każdy węzeł trzyma własną <b>listę członków</b>: którzy sąsiedzi żyją. Gdy jeden pada, każdy węzeł musi się o tym dowiedzieć, bez serwera, który mówi wszystkim.",
          "Tu jest 8 węzłów; prawdziwe klastry mają 1000."
        ],
        "metrics": [
          {
            "label": "Węzły",
            "value": "8"
          },
          {
            "label": "Centralny serwer",
            "value": "brak"
          }
        ]
      },
      {
        "title": "N1 zauważa, że N8 zniknął",
        "text": [
          "N8 pada. N1 go pinguje, po kilku próbach nie dostaje odpowiedzi i oznacza go jako martwego: to <b>wykrywanie awarii</b>. Na razie wie tylko N1. Gdyby N1 sam wysłał wieść do wszystkich 999 pozostałych węzłów, w dużym klastrze stałby się wąskim gardłem."
        ],
        "metrics": [
          {
            "label": "Wie, że N8 padł",
            "value": "1 / 7"
          }
        ],
        "flows": [
          "ping"
        ],
        "callout": "N8: brak odpowiedzi ×3 → martwy"
      },
      {
        "title": "Runda 1: powiedz dwóm losowym sąsiadom",
        "text": [
          "Raz na sekundę każdy węzeł wybiera losowo 2 sąsiadów i dzieli się wieściami. To <b>gossip</b>, jak plotka na imprezie. N1 akurat wybiera N3 i N6."
        ],
        "metrics": [
          {
            "label": "Runda",
            "value": "1"
          },
          {
            "label": "Wie, że N8 padł",
            "value": "3 / 7"
          }
        ],
        "flows": [
          "N8 padł",
          "N8 padł"
        ]
      },
      {
        "title": "Runda 2: plotka się podwaja",
        "text": [
          "Teraz plotkują naraz trzy węzły. N1 mówi N2, N3 mówi N4, N6 mówi N7. N3 wybiera też N2, który już słyszał: zmarnowana wiadomość, i to w porządku. Liczba wiedzących mniej więcej się <b>podwaja</b> co rundę."
        ],
        "metrics": [
          {
            "label": "Runda",
            "value": "2"
          },
          {
            "label": "Wie, że N8 padł",
            "value": "6 / 7"
          }
        ],
        "flows": [
          "N8 padł",
          null,
          null,
          null
        ]
      },
      {
        "title": "Runda 3: wszyscy wiedzą",
        "text": [
          "W rundzie 3 N4 mówi N5, ostatniemu. Każdy żywy węzeł ma teraz N8 oznaczonego jako martwy i przestaje wysyłać mu ruch: klaster <b>osiągnął zbieżność</b>. Żaden węzeł nie wysłał więcej niż 2 wiadomości na rundę i żaden nie był wyjątkowy."
        ],
        "takeaway": "Gossip: bez koordynatora, mało ruchu na węzeł, a wieść i tak dociera do wszystkich.",
        "metrics": [
          {
            "label": "Runda",
            "value": "3"
          },
          {
            "label": "Wie, że N8 padł",
            "value": "7 / 7"
          }
        ],
        "flows": [
          "N8 padł"
        ]
      },
      {
        "title": "Dlaczego to się skaluje: O(log N) rund",
        "text": [
          "Podwajanie co rundę znaczy, że liczba potrzebnych rund rośnie jak <b>log₂ N</b>. Dla 1000 węzłów to około 10 rund, czyli około 10 sekund przy jednej rundzie na sekundę. Każdy węzeł wciąż wysyła tylko 2 wiadomości na sekundę, niezależnie od rozmiaru klastra. Cassandra i Consul roznoszą członkostwo właśnie tak."
        ],
        "takeaway": "Gossip dociera do N węzłów w O(log N) rundach przy stałej pracy na węzeł.",
        "metrics": [
          {
            "label": "Węzły",
            "value": "1000"
          },
          {
            "label": "Rundy",
            "value": "~10"
          },
          {
            "label": "Wiad. / węzeł / s",
            "value": "2"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Klaster rośnie z 1000 do 1 000 000 węzłów. Ilu mniej więcej rund gossipu potrzebuje teraz wieść?",
        "options": [
          "Około 10, tyle samo",
          "Około 20",
          "Około 10 000",
          "Około 1 000 000"
        ],
        "why": "Rundy rosną jak log₂ N: log₂ 1000 ≈ 10, a log₂ 1 000 000 ≈ 20. Tysiąc razy więcej węzłów kosztuje tylko dwa razy więcej rund."
      },
      {
        "q": "Jaki jest główny kompromis gossipu w porównaniu z centralnym serwerem, który rozgłasza zmiany?",
        "options": [
          "Gossip potrzebuje leadera",
          "Wieść potrzebuje kilku rund, a część wiadomości to duplikaty",
          "Gossip nie działa przy więcej niż 100 węzłach",
          "Każdy węzeł musi w każdej rundzie rozmawiać z każdym innym"
        ],
        "why": "Gossip rezygnuje z natychmiastowego, dokładnego dostarczenia na rzecz braku pojedynczego punktu awarii i stałego, niskiego obciążenia na węzeł."
      }
    ]
  }
});
