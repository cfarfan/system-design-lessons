// Polski: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "write-ahead-log": {
    "title": "Write-ahead log",
    "summary": "Przelew bankowy na 100 $ zostaje przerwany w połowie przez awarię zasilania, a log zapisany najpierw składa go z powrotem.",
    "nodes": {
      "app": {
        "label": "Aplikacja banku",
        "sub": "100 $ Ana → Ben"
      },
      "db": {
        "label": "Baza danych",
        "sub": "nakłada zapisy"
      },
      "wal": {
        "label": "Write-ahead log",
        "sub": "plik tylko do dopisywania"
      },
      "pages": {
        "label": "Strony danych",
        "sub": "Ana 500 $ · Ben 200 $"
      },
      "power": {
        "label": "Brak prądu",
        "sub": "między dwoma zapisami"
      }
    },
    "edges": {
      "a-d": "przelew",
      "d-p": "zapis",
      "d-w": "dopisz + fsync",
      "w-p": "odtwórz"
    },
    "steps": [
      {
        "title": "Jeden przelew, dwa zapisy",
        "text": [
          "Ana wysyła Benowi 100 $. Dla bazy to dwie osobne zmiany na dysku: zabierz 100 $ z wiersza Any, dodaj 100 $ do wiersza Bena.",
          "Muszą się stać obie albo żadna. Dyski zapisują tylko jedną stronę naraz."
        ],
        "metrics": [
          {
            "label": "Suma pieniędzy",
            "value": "700 $"
          }
        ],
        "flows": [
          "100 $",
          "Ana −100",
          "Ben +100"
        ]
      },
      {
        "title": "Prąd znika w połowie",
        "text": [
          "Pierwszy zapis się udaje: Ana ma teraz 400 $. Potem znika prąd, zanim wiersz Bena zostanie dotknięty.",
          "Po restarcie strony mówią: Ana 400 $, Ben 200 $. <b>100 $ zniknęło</b>, a nic na dysku nie mówi, co się działo."
        ],
        "takeaway": "Awaria może trafić między dowolne dwa zapisy.",
        "subs": {
          "pages": "Ana 400 $ · Ben 200 $"
        },
        "metrics": [
          {
            "label": "Suma pieniędzy",
            "value": "600 $"
          }
        ],
        "flows": [
          "Ana −100"
        ]
      },
      {
        "title": "Najpierw zapisz zamiar",
        "text": [
          "Teraz baza najpierw dopisuje jeden rekord do <b>write-ahead logu</b>: „tx 77: Ana −100, Ben +100”. Wymusza zapis tego rekordu na dysk przez fsync.",
          "Dopisanie na koniec jednego pliku jest szybkie i to jeden mały zapis."
        ],
        "subs": {
          "pages": "Ana 500 $ · Ben 200 $",
          "wal": "tx 77: Ana −100, Ben +100"
        },
        "metrics": [
          {
            "label": "Dopisanie do logu",
            "value": "≈ 0,1 ms"
          }
        ],
        "flows": [
          "tx 77"
        ]
      },
      {
        "title": "Commit, potem ruszaj strony",
        "text": [
          "Gdy rekord logu jest bezpieczny, przelew jest <b>zatwierdzony</b> (committed): aplikacja dostaje „OK”. Strony danych są aktualizowane potem, nawet leniwie.",
          "Jeśli sam zapis do logu się nie uda, nic nie obiecano i nic się nie zmieniło."
        ],
        "subs": {
          "pages": "Ana 400 $ · Ben 200 $"
        },
        "metrics": [
          {
            "label": "Zatwierdzono",
            "value": "tx 77"
          }
        ],
        "flows": [
          "OK",
          "Ana −100"
        ]
      },
      {
        "title": "Znowu awaria, potem odtworzenie",
        "text": [
          "Prąd znika w tym samym złym momencie. Po starcie baza czyta log i <b>odtwarza</b> (replay) każdy zatwierdzony rekord, którego strony nie są aktualne.",
          "Ben dostaje swoje 100 $. Pieniądze znowu się zgadzają."
        ],
        "takeaway": "Najpierw log, potem zastosowanie, po awarii odtworzenie.",
        "subs": {
          "pages": "Ana 400 $ · Ben 300 $"
        },
        "metrics": [
          {
            "label": "Suma pieniędzy",
            "value": "700 $"
          },
          {
            "label": "Stracone",
            "value": "0 $"
          }
        ],
        "flows": [
          "Ben +100"
        ]
      },
      {
        "title": "Wszyscy używają tej sztuczki",
        "text": [
          "Postgres, MySQL, Kafka i systemy plików trzymają write-ahead log. Okresowy <b>checkpoint</b> zrzuca strony na dysk, żeby stare rekordy logu można było usunąć.",
          "Ten sam log można też wysyłać do replik: odtwarzają go, żeby pozostać zsynchronizowane."
        ],
        "takeaway": "Trwałość daje log, nie pliki danych.",
        "subs": {
          "wal": "przycinany na checkpointach"
        },
        "flows": [
          "tx 78",
          "zrzuć"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Baza potwierdza klientowi „zapisane”. Co musi już być na dysku, żeby ta obietnica przetrwała awarię?",
        "options": [
          "Zaktualizowane strony danych",
          "Rekord logu dla tej zmiany",
          "Pełny backup tabeli",
          "Nic, zmiana żyje w pamięci do checkpointu"
        ],
        "why": "Rekord logu jest obietnicą. Strony można z niego odbudować, odtwarzając go po restarcie."
      },
      {
        "q": "Dlaczego dopisanie do logu jest szybsze niż bezpośrednia aktualizacja stron danych?",
        "options": [
          "Log jest trzymany tylko w RAM",
          "Log jest skompresowany",
          "To jeden sekwencyjny zapis na końcu pliku zamiast kilku rozrzuconych zapisów",
          "Log pomija fsync"
        ],
        "why": "Sekwencyjne dopisywanie jest tanie na każdym dysku; rozrzucone aktualizacje stron nie. Dlatego logowanie najpierw kosztuje niewiele."
      }
    ]
  },
  "outbox-pattern": {
    "title": "Wzorzec outbox",
    "summary": "Zamówienie zostaje zapisane, ale usługa e-mail nigdy się o nim nie dowiaduje; tabela outbox w tej samej transakcji zamyka tę lukę.",
    "nodes": {
      "svc": {
        "label": "Usługa zamówień",
        "sub": "checkout"
      },
      "orders": {
        "label": "tabela orders",
        "sub": "#1042 · 58 $"
      },
      "outbox": {
        "label": "tabela outbox",
        "sub": "zdarzenia do wysłania"
      },
      "broker": {
        "label": "Broker wiadomości",
        "sub": "topic Kafki"
      },
      "relay": {
        "label": "Relay",
        "sub": "sprawdza co 1 s"
      },
      "email": {
        "label": "Usługa e-mail",
        "sub": "wysyła paragony"
      }
    },
    "edges": {
      "s-o": "INSERT order",
      "s-b": "publikuj",
      "b-e": "order created",
      "s-x": "INSERT event",
      "x-r": "niewysłane wiersze",
      "r-b": "publikuj"
    },
    "groups": {
      "tx": "jedna transakcja w bazie"
    },
    "steps": [
      {
        "title": "Zapisz zamówienie, potem powiedz wszystkim",
        "text": [
          "Sklep zapisuje zamówienie #1042 w bazie, a potem publikuje „order created” do brokera wiadomości. Usługa e-mail słucha i wysyła paragon.",
          "To dwa zapisy do dwóch różnych systemów. Nazywa się to <b>dual write</b>."
        ],
        "metrics": [
          {
            "label": "Zamówienia / dzień",
            "value": "40 000"
          }
        ],
        "flows": [
          "#1042",
          "zdarzenie",
          "zdarzenie"
        ]
      },
      {
        "title": "Awaria pomiędzy",
        "text": [
          "Baza zatwierdza #1042. Chwilę później usługa restartuje się podczas deployu, zanim wykona się publikacja.",
          "Zamówienie istnieje, ale usługa e-mail nigdy się o nim nie dowie. Zamień kolejność zapisów, a dostaniesz odwrotny błąd: paragon za zamówienie, którego nigdy nie zapisano."
        ],
        "takeaway": "Żadna transakcja nie obejmuje jednocześnie bazy i brokera.",
        "metrics": [
          {
            "label": "Zgubione / dzień",
            "value": "≈ 12"
          }
        ],
        "flows": [
          "#1042"
        ],
        "callout": "Brak paragonu za #1042"
      },
      {
        "title": "Zapisz zdarzenie obok zamówienia",
        "text": [
          "Zamiast publikować, usługa wstawia zdarzenie do <b>tabeli outbox</b> w tej samej bazie, w tej samej transakcji co zamówienie.",
          "Oba wiersze zatwierdzają się razem albo żaden. Nie zostaje żadna luka, w której można paść."
        ],
        "takeaway": "Jedna baza, jedna transakcja, dwa wiersze.",
        "subs": {
          "outbox": "1042 · niewysłane"
        },
        "metrics": [
          {
            "label": "Transakcje",
            "value": "1"
          }
        ],
        "flows": [
          "#1042",
          "zdarzenie"
        ]
      },
      {
        "title": "Publikowaniem zajmuje się relay",
        "text": [
          "Mały proces <b>relay</b> czyta niewysłane wiersze z outboxa, publikuje każdy do brokera, a potem oznacza go jako wysłany.",
          "Jeśli broker leży, wiersze po prostu czekają. E-mail przychodzi kilka sekund później zamiast nigdy."
        ],
        "subs": {
          "outbox": "1042 · wysłane"
        },
        "metrics": [
          {
            "label": "Opóźnienie",
            "value": "≈ 1 s"
          },
          {
            "label": "Zgubione",
            "value": "0"
          }
        ],
        "flows": [
          "1042",
          "zdarzenie",
          "zdarzenie"
        ]
      },
      {
        "title": "Czasem dwa razy",
        "text": [
          "Jeśli relay padnie po publikacji, ale przed oznaczeniem wiersza jako wysłanego, po restarcie opublikuje zdarzenie jeszcze raz. Dostarczenie jest <b>at-least-once</b>.",
          "Więc usługa e-mail trzyma id obsłużonych zdarzeń i pomija powtórki."
        ],
        "takeaway": "Outbox + idempotentny konsument = dokładnie jeden e-mail.",
        "flows": [
          "1042",
          "1042 znowu"
        ],
        "callout": "1042 już było, pomiń"
      },
      {
        "title": "Cały wzorzec",
        "text": [
          "Zapisz dane i zdarzenie w jednej transakcji; niech relay wyniesie zdarzenie na zewnątrz. Niektóre zespoły zastępują odpytujący relay przez <b>change data capture</b>, które zamiast tego śledzi log bazy."
        ],
        "takeaway": "Nigdy nie pisz do dwóch systemów naraz; zapisz raz, potem przekaż dalej.",
        "flows": [
          "zdarzenie",
          "zdarzenie",
          "zdarzenie",
          "zdarzenie"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Usługa aktualizuje plan użytkownika w Postgresie i musi powiadomić billing przez RabbitMQ. Co dzieje się w transakcji bazy przy wzorcu outbox?",
        "options": [
          "Aktualizacja planu i publikacja do RabbitMQ",
          "Aktualizacja planu i wstawienie wiersza „plan changed” do tabeli outbox",
          "Tylko aktualizacja planu; billing odpytuje tabelę users",
          "Najpierw publikacja, potem aktualizacja planu, jeśli publikacja się udała"
        ],
        "why": "Atomowo zatwierdzić można tylko rzeczy w tej samej bazie, więc zdarzenie jest tam zapisane jako wiersz. Relay publikuje je potem."
      },
      {
        "q": "Relay może opublikować zdarzenie dwa razy. Co czyni to nieszkodliwym?",
        "options": [
          "Konsumenci pomijają id zdarzeń, które już przetworzyli",
          "Broker automatycznie usuwa duplikaty",
          "Uruchomienie dwóch relayów zamiast jednego",
          "Ustawienie tabeli outbox tylko do odczytu"
        ],
        "why": "Outbox daje dostarczenie at-least-once. Idempotentni konsumenci zamieniają to w efekt, który dzieje się raz."
      }
    ]
  },
  "saga": {
    "title": "Sagi: cofnij zamiast rollbacku",
    "summary": "Rezerwacja podróży obejmuje usługi lotów, hoteli i aut; gdy auto zawodzi, saga anuluje hotel i lot.",
    "nodes": {
      "orch": {
        "label": "Usługa podróży",
        "sub": "rezerwuje całą podróż"
      },
      "flight": {
        "label": "Usługa lotów",
        "sub": "własna baza"
      },
      "hotel": {
        "label": "Usługa hoteli",
        "sub": "własna baza"
      },
      "car": {
        "label": "Usługa aut",
        "sub": "własna baza"
      },
      "log": {
        "label": "Log sagi",
        "sub": "lot ✓ hotel ✓ auto ✗ → cofnij"
      }
    },
    "edges": {
      "o-f": "rezerwuj",
      "o-h": "rezerwuj",
      "o-c": "rezerwuj",
      "o-l": "zapisz"
    },
    "steps": [
      {
        "title": "Jedna podróż, trzy bazy",
        "text": [
          "Podróżny rezerwuje wycieczkę za 1240 $: lot, hotel i wynajem auta. Każde to osobna usługa z własną bazą.",
          "<b>Transakcja rozproszona</b> na wszystkie trzy trzymałaby locki w każdej, gdy czekają na siebie nawzajem: wolno i krucho."
        ],
        "metrics": [
          {
            "label": "Podróż",
            "value": "1240 $"
          },
          {
            "label": "Usługi",
            "value": "3"
          }
        ]
      },
      {
        "title": "Krok 1: zarezerwuj lot",
        "text": [
          "<b>Saga</b> dzieli podróż na lokalne kroki. Każdy krok od razu zatwierdza się we własnej usłudze.",
          "Usługa lotów rezerwuje miejsce 14C i zatwierdza. Ta część jest już prawdziwa."
        ],
        "subs": {
          "flight": "miejsce 14C · 620 $"
        },
        "flows": [
          "rezerwuj",
          "OK"
        ]
      },
      {
        "title": "Krok 2: zarezerwuj hotel",
        "text": [
          "Dalej usługa hoteli rezerwuje dwie noce we własnej <b>transakcji lokalnej</b> i też zatwierdza.",
          "Dwa z trzech kroków są gotowe i oba są już zapisane w swoich bazach. Nie ma już czego „wycofać” w zwykłym sensie."
        ],
        "subs": {
          "hotel": "2 noce · 380 $"
        },
        "metrics": [
          {
            "label": "Zatwierdzono",
            "value": "1000 $"
          }
        ],
        "flows": [
          "rezerwuj",
          "OK"
        ]
      },
      {
        "title": "Krok 3 zawodzi: brak aut",
        "text": [
          "Usługa aut odpowiada: wyprzedane. Podróż nie dojdzie do skutku, a podróżny już ma lot i hotel, z których nie skorzysta. To <b>częściowa awaria</b>."
        ],
        "subs": {
          "car": "0 aut na 3 maja"
        },
        "metrics": [
          {
            "label": "Zatwierdzono",
            "value": "1000 $"
          }
        ],
        "flows": [
          "rezerwuj",
          "wyprzedane"
        ],
        "callout": "409: brak dostępnych aut"
      },
      {
        "title": "Cofnij kompensacjami",
        "text": [
          "Każdy krok ma <b>akcję kompensującą</b>: przeciwny krok, który znosi jego efekt. Saga uruchamia je w odwrotnej kolejności: anuluj hotel, potem anuluj lot.",
          "Danych nigdy nie wycofano; zostały cofnięte nowymi zapisami."
        ],
        "takeaway": "Saga nie robi rollbacku; kompensuje.",
        "subs": {
          "hotel": "anulowany · zwrot",
          "flight": "anulowany · zwrot"
        },
        "labels": {
          "o-h": "anuluj",
          "o-f": "anuluj"
        },
        "metrics": [
          {
            "label": "Zatwierdzono",
            "value": "0 $"
          }
        ],
        "flows": [
          "anuluj",
          "anuluj"
        ]
      },
      {
        "title": "Pamiętaj, gdzie jesteś",
        "text": [
          "Usługa podróży zapisuje każdy krok do logu sagi, więc jeśli padnie w połowie, po restarcie może kontynuować albo skompensować. Taki centralny koordynator nazywa się <b>orkiestracją</b>.",
          "Kompensacje muszą być bezpieczne do ponowienia, a za niektóre efekty (już wysłany e-mail) można tylko przeprosić."
        ],
        "takeaway": "Każdy krok: wykonaj go, zapisz go, wiedz, jak go cofnąć.",
        "metrics": [
          {
            "label": "Stan końcowy",
            "value": "nic nie zarezerwowane"
          }
        ],
        "flows": [
          "hotel cofnięty",
          "lot cofnięty"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Saga zamówienia zarezerwowała towar, a potem obciążenie karty się nie udało. Co powinno się stać dalej?",
        "options": [
          "Wycofać bazę stanów magazynowych do chwili przed zamówieniem",
          "Uruchomić kompensację: zwolnić zarezerwowany towar",
          "Ponawiać obciążenie w nieskończoność, aż się uda",
          "Zostawić towar zarezerwowany; nocny job to zauważy"
        ],
        "why": "Wcześniejsze kroki już się zatwierdziły. Saga cofa je jawnymi akcjami kompensującymi, w odwrotnej kolejności."
      },
      {
        "q": "Dlaczego sagi potrzebują idempotentnych kompensacji?",
        "options": [
          "Żeby działały szybciej",
          "Bo koordynator może ponownie wysłać anulowanie po awarii albo timeoucie",
          "Bo bazy zabraniają usuwania wierszy",
          "Żeby dwie sagi mogły dzielić jeden log"
        ],
        "why": "Po awarii koordynator nie wie, czy jego anulowanie dotarło, więc wysyła je znowu. Dwukrotne wykonanie musi mieć ten sam efekt co jednokrotne."
      }
    ]
  }
});
