// Polski: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "queue-spike": {
    "title": "Kolejka wchłania skok",
    "summary": "W Black Friday 5000 zamówień/s uderza w workery, które obsługują 1000/s; kolejka zamienia przeciążenie w krótkie czekanie.",
    "nodes": {
      "shop": {
        "label": "Klienci",
        "sub": "Black Friday"
      },
      "api": {
        "label": "API checkoutu",
        "sub": "przyjmuje zamówienia"
      },
      "q": {
        "label": "Kolejka zamówień",
        "sub": "pusta"
      },
      "wk": {
        "label": "Workery",
        "sub": "1000 zamówień/s"
      }
    },
    "edges": {
      "s-a": "checkout",
      "a-w": "wołaj i czekaj",
      "a-q": "do kolejki",
      "q-w": "pobierz"
    },
    "steps": [
      {
        "title": "Skok: 5× więcej zamówień, niż workery przyjmą",
        "text": [
          "O północy w Black Friday klienci wysyłają 5000 zamówień na sekundę. Workery, które obciążają karty i rezerwują towar, obsługują 1000/s.",
          "Jeśli API woła je bezpośrednio i czeka, 4 na 5 żądań kończą się timeoutem, a klient widzi błąd."
        ],
        "metrics": [
          {
            "label": "Przychodzi",
            "value": "5000/s"
          },
          {
            "label": "Wydajność",
            "value": "1000/s"
          },
          {
            "label": "Błędy",
            "value": "80%"
          }
        ],
        "flows": [
          "zamówienie",
          "zamówienie",
          "timeout"
        ]
      },
      {
        "title": "Wrzuć zamówienie do kolejki i odpowiedz od razu",
        "text": [
          "Postaw między nimi <b>kolejkę wiadomości</b>. API zapisuje zamówienie do kolejki, co trwa milisekundę, i od razu mówi klientowi „zamówienie przyjęte”.",
          "Nikt już nie czeka na wolną część."
        ],
        "takeaway": "Producent od razu wraca; praca dzieje się później.",
        "subs": {
          "q": "zamówienia czekają"
        },
        "metrics": [
          {
            "label": "Odpowiedź",
            "value": "30 ms"
          },
          {
            "label": "Błędy",
            "value": "0%"
          }
        ],
        "flows": [
          "zamówienie",
          "zamówienie",
          "przyjęte"
        ]
      },
      {
        "title": "Workery pobierają we własnym tempie",
        "text": [
          "Workery zdejmują zamówienia z kolejki tak szybko, jak mogą, 1000 na sekundę, nie szybciej. Nigdy nie widzą skoku; widzą tylko kolejkę, która nigdy nie jest pusta.",
          "Ten podział to <b>decoupling</b>: każda strona działa we własnym tempie."
        ],
        "metrics": [
          {
            "label": "Tempo opróżniania",
            "value": "1000/s"
          }
        ],
        "flows": [
          "zamówienie"
        ]
      },
      {
        "title": "W tym czasie kolejka rośnie",
        "text": [
          "Wchodzi 5000/s, wychodzi 1000/s: kolejka zyskuje 4000 zamówień co sekundę. Po 5-minutowym skoku trzyma 1,2 mln zamówień. Ten <b>backlog</b> to przeciążenie, bezpiecznie przechowane zamiast zamienione w błędy."
        ],
        "subs": {
          "q": "1,2 mln czeka"
        },
        "metrics": [
          {
            "label": "Wchodzi",
            "value": "5000/s"
          },
          {
            "label": "Wychodzi",
            "value": "1000/s"
          },
          {
            "label": "Backlog",
            "value": "1,2 mln"
          }
        ],
        "flows": [
          "5000/s",
          "1000/s"
        ]
      },
      {
        "title": "Skok się kończy, kolejka się opróżnia",
        "text": [
          "Po północy ruch spada do 200 zamówień/s. Workery dalej idą 1000/s, więc backlog maleje o 800 na sekundę i znika w około 25 minut. Każde zamówienie zostało zachowane; tylko część maili z potwierdzeniem przyszła później."
        ],
        "takeaway": "Kolejka zamienia skok w opóźnienie zamiast w błędy. Gdy kolejka przejmuje szczyt, wymiaruj workery na średnią.",
        "subs": {
          "q": "znowu pusta"
        },
        "metrics": [
          {
            "label": "Backlog",
            "value": "0"
          },
          {
            "label": "Opróżniona w",
            "value": "~25 min"
          },
          {
            "label": "Zgubione",
            "value": "0"
          }
        ],
        "flows": [
          "200/s",
          null,
          "1000/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Uploady filmów profilowych skaczą co wieczór do 10× normy. Transkodowanie każdego trwa 30 s. Co daje ci kolejka przed transkoderami?",
        "options": [
          "Szybsze transkodowanie każdego wideo",
          "Uploady, które wracają od razu, a transkodowanie kończy się trochę później",
          "Brak potrzeby jakichkolwiek workerów transkodujących",
          "Gwarancję, że backlog nigdy nie urośnie"
        ],
        "why": "Kolejka nie przyspiesza pracy; oddziela przyjmowanie pracy od jej wykonywania, więc skok zamienia się w czekanie."
      },
      {
        "q": "Zamówienia przychodzą przez cały dzień w tempie 1500/s, a workery obsługują 1000/s. Co się dzieje z kolejką?",
        "options": [
          "Wchłania różnicę w nieskończoność",
          "Backlog rośnie bez końca; potrzebujesz więcej workerów",
          "Workery przyspieszają, żeby nadążyć",
          "Zamówienia są przetwarzane w złej kolejności"
        ],
        "why": "Kolejka tylko wygładza skoki. Jeśli średni napływ przekracza tempo opróżniania, backlog rośnie, aż coś pęknie."
      }
    ]
  },
  "backpressure": {
    "title": "Backpressure",
    "summary": "Importery katalogów wpychają 3000 pozycji/s do kolejki opróżnianej w tempie 1000/s; limit 100k i „429, spróbuj później” utrzymują broker przy życiu.",
    "nodes": {
      "imp": {
        "label": "Importery katalogów",
        "sub": "wysyłają 3000 pozycji/s"
      },
      "api": {
        "label": "API ingestu",
        "sub": "przyjmuje pozycje"
      },
      "q": {
        "label": "Broker kolejki",
        "sub": "RAM 16 GB"
      },
      "wk": {
        "label": "Workery",
        "sub": "1000 pozycji/s"
      },
      "lim": {
        "label": "Limit: 100 000 pozycji",
        "sub": "pełna → odrzuć nową pracę"
      }
    },
    "edges": {
      "i-a": "pozycje",
      "a-q": "do kolejki",
      "q-w": "pobierz"
    },
    "steps": [
      {
        "title": "Producenci wyprzedzają konsumentów",
        "text": [
          "Co noc sklepy partnerskie (<b>producenci</b>) wgrywają swoje katalogi: 3000 pozycji na sekundę. Workery, które skalują zdjęcia i indeksują pozycje (<b>konsumenci</b>), dają radę 1000/s.",
          "Kolejka wchłania różnicę, 2000 pozycji więcej co sekundę, i dalej rośnie."
        ],
        "subs": {
          "q": "2 mln czeka · rośnie"
        },
        "metrics": [
          {
            "label": "Wchodzi",
            "value": "3000/s"
          },
          {
            "label": "Wychodzi",
            "value": "1000/s"
          },
          {
            "label": "Kolejka",
            "value": "+2000/s"
          }
        ],
        "flows": [
          "3000/s",
          null,
          "1000/s"
        ]
      },
      {
        "title": "Nieograniczona kolejka tylko opóźnia awarię",
        "text": [
          "Każda pozycja zajmuje 2 KB. Po około godzinie 8 milionów czekających pozycji zapełnia całe 16 GB pamięci brokera i broker pada, tracąc wszystko, co trzymał.",
          "Kolejka <b>bez limitu</b> nie usuwa przeciążenia; ukrywa je, aż wybuchnie."
        ],
        "takeaway": "Każda kolejka potrzebuje limitu rozmiaru.",
        "subs": {
          "q": "brak pamięci · leży"
        },
        "metrics": [
          {
            "label": "Zajęty RAM",
            "value": "16 / 16 GB"
          },
          {
            "label": "Zgubione",
            "value": "8 mln"
          }
        ],
        "flows": [
          "pozycja"
        ]
      },
      {
        "title": "Daj kolejce limit",
        "text": [
          "Zrób z niej <b>kolejkę ograniczoną</b>: najwyżej 100 000 pozycji, około 200 MB. To 100 sekund pracy dla workerów: dość, by wygładzić skok, i na tyle mało, by nigdy nie zagrozić pamięci."
        ],
        "subs": {
          "q": "max 100 000 pozycji"
        },
        "metrics": [
          {
            "label": "Limit",
            "value": "100 000"
          },
          {
            "label": "Pamięć",
            "value": "~200 MB"
          }
        ]
      },
      {
        "title": "Pełna? Powiedz „nie teraz”",
        "text": [
          "Po pięćdziesięciu sekundach uploadu kolejka jest pełna. Zamiast przyjmować więcej, API odpowiada <code>429 Too Many Requests</code> ze wskazówką, by spróbować później. To odpychanie w stronę nadawcy nazywa się <b>backpressure</b>."
        ],
        "subs": {
          "q": "pełna · 100 000"
        },
        "metrics": [
          {
            "label": "Kolejka",
            "value": "100k / 100k"
          },
          {
            "label": "Odrzucone",
            "value": "2000/s"
          }
        ],
        "flows": [
          "pozycja",
          "429"
        ],
        "callout": "429 Too Many Requests, ponów za 5 s"
      },
      {
        "title": "Producenci zwalniają, nic się nie psuje",
        "text": [
          "Importery robią <b>back-off</b>: czekają 5 sekund i ponawiają, więc ich realne tempo spada do tego, co workery przyjmą. Upload kończy się później, ale każda pozycja dociera, a broker zostaje zdrowy."
        ],
        "takeaway": "Backpressure przenosi czekanie na tego, kto może sobie na nie pozwolić: nadawcę.",
        "subs": {
          "imp": "zwolnione do 1000/s",
          "q": "stabilna"
        },
        "metrics": [
          {
            "label": "Wchodzi",
            "value": "1000/s"
          },
          {
            "label": "Wychodzi",
            "value": "1000/s"
          },
          {
            "label": "Zgubione",
            "value": "0"
          }
        ],
        "flows": [
          "1000/s",
          null,
          "1000/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Kolejka w twoim pipeline logów rośnie w godzinach szczytu, a broker padł już dwa razy. Co naprawia przyczynę?",
        "options": [
          "Dać brokerowi dwa razy więcej pamięci",
          "Ograniczyć kolejkę i sprawić, by producenci zwalniali albo porzucali mało ważne logi, gdy jest pełna",
          "Restartować broker co godzinę",
          "Dodać z przodu drugą nieograniczoną kolejkę"
        ],
        "why": "Więcej pamięci tylko kupuje czas. Limit plus sygnał zwrotny do producentów dopasowuje napływ do tego, co konsumenci przetworzą."
      }
    ]
  },
  "batch-vs-stream": {
    "title": "Batch vs stream",
    "summary": "Bank łapie skradzioną kartę albo w jutrzejszym raporcie o oszustwach, albo 2 sekundy po podejrzanej transakcji.",
    "nodes": {
      "pay": {
        "label": "Płatności kartą",
        "sub": "40 mln transakcji dziennie"
      },
      "lake": {
        "label": "Data lake",
        "sub": "dzisiejsze transakcje"
      },
      "job": {
        "label": "Nocny job",
        "sub": "startuje o 02:00"
      },
      "rep": {
        "label": "Raport",
        "sub": "gotowy o 09:00"
      },
      "st": {
        "label": "Strumień zdarzeń",
        "sub": "zdarzenie na transakcję"
      },
      "chk": {
        "label": "Detektor oszustw",
        "sub": "ocenia każdą transakcję"
      },
      "blk": {
        "label": "Blokada karty",
        "sub": "SMS wysłany"
      }
    },
    "edges": {
      "p-l": "dopisz",
      "l-j": "czytaj wszystko",
      "p-s": "publikuj",
      "s-c": "zdarzenia"
    },
    "groups": {
      "g-batch": "Batch · raz na noc",
      "g-stream": "Stream · każde zdarzenie"
    },
    "steps": [
      {
        "title": "Skradziona karta o 14:02",
        "text": [
          "Bank obsługuje 40 milionów transakcji kartą dziennie. O 14:02 karta z Lizbony zostaje nagle obciążona na 900 $ w innym kraju. Każda transakcja jest dopisywana do data lake.",
          "Jak szybko bank to zauważy?"
        ],
        "metrics": [
          {
            "label": "Transakcje / dzień",
            "value": "40 mln"
          }
        ],
        "flows": [
          "900 $",
          "transakcja"
        ],
        "callout": "14:02 · 900 $ · karta z Lizbony użyta za granicą"
      },
      {
        "title": "Batch: przetwórz cały dzień naraz",
        "text": [
          "O 02:00 job <b>wsadowy</b> (batch) czyta wszystkie wczorajsze 40 milionów transakcji za jednym razem i szuka wzorców. Jest prosty, tani i widzi wszystko razem."
        ],
        "metrics": [
          {
            "label": "Przeczytane wiersze",
            "value": "40 mln"
          },
          {
            "label": "Czas joba",
            "value": "45 min"
          }
        ],
        "flows": [
          "40 mln wierszy"
        ]
      },
      {
        "title": "Raport przychodzi następnego ranka",
        "text": [
          "Raport o oszustwach jest gotowy o 09:00. Poprawnie oznacza kartę, ale 19 godzin po pierwszej transakcji. Do tego czasu złodziej zrobił 14 kolejnych zakupów.",
          "Odpowiedzi z batcha są kompletne, ale zawsze o przeszłości. To opóźnienie to <b>latencja</b>, a tutaj kosztuje pieniądze."
        ],
        "takeaway": "Batch: tani i dokładny, ale godziny w tyle.",
        "metrics": [
          {
            "label": "Wykryte po",
            "value": "19 h"
          },
          {
            "label": "Oszustwa",
            "value": "15 · 6300 $"
          }
        ],
        "flows": [
          "oznaczona"
        ]
      },
      {
        "title": "Stream: publikuj każdą transakcję, gdy się dzieje",
        "text": [
          "Teraz każda transakcja jest też publikowana do strumienia zdarzeń w chwili zatwierdzenia. Detektor oszustw czyta strumień bez przerwy, jedno zdarzenie naraz. To <b>przetwarzanie strumieniowe</b>."
        ],
        "metrics": [
          {
            "label": "Zdarzenia / s",
            "value": "~460"
          }
        ],
        "flows": [
          "transakcja",
          "transakcja"
        ]
      },
      {
        "title": "Zablokowana 2 sekundy później",
        "text": [
          "Detektor porównuje transakcję na 900 $ z niedawną historią karty: godzinę temu Lizbona, teraz za granicą. Ocenia ją jako oszustwo i blokuje kartę w ciągu 2 sekund. Następna transakcja zostaje odrzucona."
        ],
        "takeaway": "Stream: reaguj na każde zdarzenie w ciągu sekund.",
        "metrics": [
          {
            "label": "Wykryte po",
            "value": "2 s"
          },
          {
            "label": "Oszustwa",
            "value": "1 · 900 $"
          }
        ],
        "flows": [
          "900 $",
          null,
          "blokuj"
        ]
      },
      {
        "title": "Większość firm używa obu",
        "text": [
          "Strumienie decydują teraz, z tym niewielkim kontekstem, który mają. Nocny batch dalej działa: przebudowuje raporty, znajduje powolne wzorce w milionach kart i trenuje na nowo model, którego używa detektor."
        ],
        "takeaway": "Stream dla decyzji, które nie mogą czekać, batch dla odpowiedzi, które potrzebują wszystkiego.",
        "subs": {
          "rep": "trendy + model"
        },
        "metrics": [
          {
            "label": "Stream",
            "value": "sekundy"
          },
          {
            "label": "Batch",
            "value": "godziny, pełny obraz"
          }
        ],
        "flows": [
          "zdarzenie",
          "cały dzień"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Aplikacja do przejazdów potrzebuje (a) surge pricing, który reaguje na popyt teraz, i (b) miesięcznego zestawienia zarobków kierowcy. Co pasuje?",
        "options": [
          "Batch do obu",
          "Stream do (a), batch do (b)",
          "Batch do (a), stream do (b)",
          "Stream do obu, batch jest przestarzały"
        ],
        "why": "Surge pricing jest bezużyteczny, jeśli spóźnia się o godziny; miesięczne zestawienie potrzebuje wszystkich przejazdów razem i może poczekać. Dopasuj narzędzie do tego, jak świeża musi być odpowiedź."
      }
    ]
  }
});
