// Polski: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "db-index": {
    "title": "Indeks zamienia skan w wyszukanie",
    "summary": "Znalezienie jednego użytkownika po e-mailu wśród 50 milionów wierszy trwa 8 sekund jako skan i 3 ms z indeksem, za cenę nieco wolniejszych zapisów.",
    "nodes": {
      "app": {
        "label": "Usługa logowania",
        "sub": "znajdź ana@y.com"
      },
      "t1": {
        "label": "#1 · bo@x.com"
      },
      "t2": {
        "label": "#2 · ana@y.com"
      },
      "t3": {
        "label": "#3 · cy@z.com"
      },
      "t4": {
        "label": "… jeszcze 49 999 996 …"
      },
      "t5": {
        "label": "#50 mln · zoe@q.com"
      },
      "ix": {
        "label": "Indeks e-mail",
        "sub": "posortowany: ana, bo, cy…",
        "tag": "b-tree"
      }
    },
    "edges": {
      "a-t1": "WHERE email = ?",
      "a-ix": "wyszukaj",
      "ix-t2": "wiersz #2"
    },
    "groups": {
      "tbl": "tabela users · 50 mln wierszy"
    },
    "steps": [
      {
        "title": "Znajdź jednego użytkownika wśród 50 milionów",
        "text": [
          "Każde logowanie uruchamia <code>SELECT * FROM users WHERE email = ?</code>. Tabela ma 50 milionów wierszy, zapisanych w kolejności rejestracji, nie według e-maila.",
          "Baza nie ma pojęcia, gdzie jest <b>ana@y.com</b>."
        ],
        "metrics": [
          {
            "label": "Wiersze",
            "value": "50 mln"
          },
          {
            "label": "Logowania",
            "value": "300 / s"
          }
        ],
        "flows": [
          "ana@y.com?"
        ]
      },
      {
        "title": "Bez pomocy: czytaj każdy wiersz",
        "text": [
          "Więc czyta wiersz 1, wiersz 2, wiersz 3… do końca, bo może być drugie dopasowanie. To <b>full table scan</b>.",
          "Trwa to około 8 sekund i zajmuje dysk wszystkim innym."
        ],
        "metrics": [
          {
            "label": "Przeczytane wiersze",
            "value": "50 mln"
          },
          {
            "label": "Czas",
            "value": "~8 s"
          }
        ],
        "flows": [
          null,
          null,
          null,
          "wciąż czyta"
        ]
      },
      {
        "title": "Zbuduj posortowaną kopię jednej kolumny",
        "text": [
          "<b>Indeks</b> na <code>email</code> trzyma wszystkie e-maile posortowane, każdy z numerem swojego wiersza. Jak indeks na końcu książki.",
          "Posortowane dane można przeszukiwać przez połowienie: 50 mln wpisów wymaga tylko około 26 kroków."
        ],
        "metrics": [
          {
            "label": "Kroki do celu",
            "value": "~26"
          }
        ],
        "flows": [
          "ana@y.com?"
        ],
        "callout": "ana → #2 · bo → #1 · cy → #3 · itd."
      },
      {
        "title": "Skocz prosto do wiersza",
        "text": [
          "Wpis w indeksie trzyma <b>wskaźnik</b> do wiersza #2. Baza czyta ten jeden wiersz i nic więcej.",
          "To samo zapytanie, te same dane: 3 ms zamiast 8 sekund."
        ],
        "takeaway": "Indeks zamienia skan każdego wiersza na krótkie wyszukiwanie plus jeden odczyt.",
        "metrics": [
          {
            "label": "Przeczytane wiersze",
            "value": "1"
          },
          {
            "label": "Czas",
            "value": "~3 ms"
          }
        ],
        "flows": [
          "ana@y.com?",
          "#2"
        ]
      },
      {
        "title": "Cena: każdy zapis aktualizuje indeks",
        "text": [
          "Gdy rejestruje się nowy użytkownik, baza zapisuje wiersz i dodatkowo wstawia e-mail do indeksu we właściwym miejscu.",
          "Każdy indeks dodaje ten <b>koszt zapisu</b> i zajmuje miejsce na dysku, więc indeksuj kolumny, po których szukasz, a nie każdą kolumnę."
        ],
        "takeaway": "Szybsze odczyty, nieco wolniejsze zapisy: indeksuj to, o co pytasz.",
        "labels": {
          "a-t1": "INSERT",
          "a-ix": "dodaj klucz"
        },
        "metrics": [
          {
            "label": "Rozmiar indeksu",
            "value": "~1,5 GB"
          },
          {
            "label": "Dodatkowo na zapis",
            "value": "+1 insert"
          }
        ],
        "flows": [
          "nowy wiersz",
          "wstaw klucz"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Zamówienia są często wyszukiwane po customer_id, ale tabela nie ma na nim indeksu. Co dzieje się przy każdym wyszukaniu?",
        "options": [
          "Full table scan",
          "Wyszukanie w indeksie",
          "Zapytanie się nie udaje",
          "Czytane są tylko najnowsze wiersze"
        ],
        "why": "Bez indeksu na filtrowanej kolumnie baza musi sprawdzić każdy wiersz, żeby znaleźć wszystkie dopasowania."
      },
      {
        "q": "Tabela dostaje 50 000 insertów/s i jest rzadko czytana. Ktoś proponuje indeks na 8 kolumnach. Jakie jest główne ryzyko?",
        "options": [
          "Odczyty zwolnią",
          "Każdy insert musi też zaktualizować 8 indeksów, co spowalnia zapisy i zużywa dysk",
          "Tabeli nie da się już posortować"
        ],
        "why": "Indeksy przyspieszają odczyty, ale każdy to dodatkowa praca przy każdym zapisie; w tabeli z dużą liczbą zapisów kosztują więcej, niż dają."
      }
    ]
  },
  "leader-follower": {
    "title": "Leader, followery i replication lag",
    "summary": "Zapisy idą do jednego leadera, a odczyty do kopii, które są 200 ms w tyle, więc użytkownik, który właśnie edytował profil, może przeczytać stary.",
    "nodes": {
      "user": {
        "label": "Maja",
        "sub": "edytuje swój profil"
      },
      "leader": {
        "label": "Leader",
        "sub": "przyjmuje każdy zapis"
      },
      "f1": {
        "label": "Follower 1",
        "sub": "kopia do odczytu"
      },
      "f2": {
        "label": "Follower 2",
        "sub": "kopia do odczytu"
      }
    },
    "edges": {
      "u-l": "zapis",
      "l-f1": "replikuj",
      "l-f2": "replikuj",
      "u-f1": "odczyt",
      "u-f2": "odczyt"
    },
    "steps": [
      {
        "title": "Jeden leader przyjmuje wszystkie zapisy",
        "text": [
          "Aplikacja społecznościowa trzyma profile w jednej bazie, <b>leaderze</b>. Każda zmiana, jak nowe bio Mai, jest zapisywana tam.",
          "Ale 95% ruchu to odczyty, a jedna maszyna nie obsłuży ich wszystkich."
        ],
        "metrics": [
          {
            "label": "Odczyty",
            "value": "95%"
          },
          {
            "label": "Zapisy",
            "value": "5%"
          }
        ],
        "flows": [
          "nowe bio"
        ]
      },
      {
        "title": "Followery kopiują leadera i obsługują odczyty",
        "text": [
          "Dodaj dwa <b>followery</b>: każdy dostaje strumień zmian leadera i nakłada je na własną kopię.",
          "Odczyty rozkładają się na followery, więc pojemność odczytu rośnie z każdą dodaną kopią."
        ],
        "metrics": [
          {
            "label": "Kopie do odczytu",
            "value": "2"
          }
        ],
        "flows": [
          "zmiany",
          "zmiany",
          "odczyt",
          "odczyt"
        ]
      },
      {
        "title": "Kopie docierają trochę później",
        "text": [
          "Kopiowanie trwa: zmiana przechodzi przez sieć i czeka w kolejce. Follower 1 jest 200 ms za leaderem.",
          "To opóźnienie to <b>replication lag</b>. Zwykle małe, rośnie, gdy follower jest zajęty albo daleko."
        ],
        "subs": {
          "f1": "200 ms w tyle"
        },
        "metrics": [
          {
            "label": "Lag",
            "value": "200 ms"
          }
        ],
        "flows": [
          "nowe bio"
        ]
      },
      {
        "title": "Maja czyta swój stary profil",
        "text": [
          "Maja zapisuje nowe bio i strona od razu się przeładowuje. Przeładowanie to odczyt, wysłany do followera 1, który jeszcze nie dostał zmiany.",
          "Widzi swoje stare bio. To łamie <b>read-your-writes</b>: zawsze powinieneś widzieć własne zmiany."
        ],
        "flows": [
          "nowe bio",
          "odśwież",
          "stare bio",
          "nowe bio"
        ],
        "callout": "„Gdzie się podziało moje nowe bio?”"
      },
      {
        "title": "Poprawka: własne dane czytaj z leadera",
        "text": [
          "Przez kilka sekund po zapisie Mai aplikacja wysyła odczyty jej własnego profilu do leadera, który zawsze ma najnowsze dane.",
          "Wszyscy inni dalej czytają z followerów. Ta reguła <b>read-from-leader</b> naprawia błąd, a followery wciąż niosą większość obciążenia."
        ],
        "takeaway": "Followery skalują odczyty, ale mają lag; świeże odczyty własnych danych kieruj do leadera.",
        "labels": {
          "u-l": "zapis + własne odczyty"
        },
        "metrics": [
          {
            "label": "Własne odczyty",
            "value": "leader"
          },
          {
            "label": "Inne odczyty",
            "value": "followery"
          }
        ],
        "flows": [
          "nowe bio",
          "odśwież",
          "nowe bio",
          "inni"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Użytkownik dodaje komentarz i odświeża; komentarza nie ma, a sekundę później się pojawia. Jaka jest najbardziej prawdopodobna przyczyna?",
        "options": [
          "Zapis się nie udał i został ponowiony",
          "Odświeżenie czytało z followera, który jeszcze nie nadrobił",
          "TTL cache jest za długi",
          "Load balancer zgubił żądanie"
        ],
        "why": "Replication lag: odczyt trafił do followera, zanim dotarła do niego zmiana leadera."
      },
      {
        "q": "Dlaczego nie wysyłać wszystkich odczytów do leadera, żeby uniknąć laga?",
        "options": [
          "Leader nie umie odpowiadać na odczyty",
          "Wtedy followery nie dodałyby pojemności odczytu, a leader byłby przeciążony",
          "Odczyty z leadera widziałyby niezatwierdzone zapisy"
        ],
        "why": "Followery istnieją po to, by dzielić obciążenie odczytów; do leadera kieruj tylko odczyty, które muszą być świeże."
      }
    ]
  },
  "quorum": {
    "title": "Odczyty i zapisy z kworum",
    "summary": "Przy 3 kopiach zapis do 2 i odczyt z 2 zawsze nakładają się na najnowszy zapis, a system działa dalej przy jednej kopii w dół.",
    "nodes": {
      "svc": {
        "label": "Usługa koszyka",
        "sub": "zapisuje koszyki"
      },
      "rule": {
        "label": "Reguła: R + W > N",
        "sub": "N = 3 · W = 2 · R = 2"
      },
      "r1": {
        "label": "Replika A",
        "sub": "koszyk v1"
      },
      "r2": {
        "label": "Replika B",
        "sub": "koszyk v1"
      },
      "r3": {
        "label": "Replika C",
        "sub": "koszyk v1"
      }
    },
    "edges": {
      "s-1": "zapis",
      "s-2": "zapis",
      "s-3": "zapis"
    },
    "steps": [
      {
        "title": "Trzy kopie każdego koszyka",
        "text": [
          "Sklep trzyma każdy koszyk na trzech maszynach, więc martwy dysk niczego nie gubi. Każda kopia to <b>replika</b>; N = 3.",
          "Pytanie: ile replik musi odpowiedzieć, zanim zapis albo odczyt się liczy?"
        ],
        "metrics": [
          {
            "label": "Kopie (N)",
            "value": "3"
          }
        ],
        "flows": [
          "v1",
          "v1",
          "v1"
        ]
      },
      {
        "title": "Zapis: czekaj na 2 z 3",
        "text": [
          "Klient dodaje buty, tworząc koszyk v2. Usługa wysyła go do wszystkich trzech i zgłasza sukces, gdy tylko dwie potwierdzą. W = 2 to <b>kworum zapisu</b>.",
          "Replika C jest wolna i na razie go nie ma."
        ],
        "subs": {
          "r1": "koszyk v2",
          "r2": "koszyk v2",
          "r3": "koszyk v1 (w tyle)"
        },
        "metrics": [
          {
            "label": "Wymagane acki (W)",
            "value": "2 z 3"
          }
        ],
        "flows": [
          "v2",
          "v2",
          "v2",
          "ok",
          "ok"
        ]
      },
      {
        "title": "Odczyt: zapytaj 2 z 3, weź najnowszy",
        "text": [
          "Żeby pokazać koszyk, usługa czyta z dwóch replik, R = 2: to <b>kworum odczytu</b>. Akurat pyta B i C.",
          "B mówi v2, C mówi v1. Każda wartość ma numer wersji, więc usługa bierze v2."
        ],
        "labels": {
          "s-1": "odczyt",
          "s-2": "odczyt",
          "s-3": "odczyt"
        },
        "flows": [
          "odczyt",
          "odczyt",
          "v2",
          "v1"
        ],
        "callout": "v2 jest nowsze niż v1: pokaż v2"
      },
      {
        "title": "Dlaczego to zawsze działa: R + W > N",
        "text": [
          "Jakiekolwiek dwie repliki przeczytasz, co najmniej jedna z nich była wśród dwóch, które przyjęły zapis, bo 2 + 2 = 4 to więcej niż 3.",
          "To gwarantowane <b>nakładanie się</b> oznacza, że każdy odczyt z kworum widzi najnowszy zapis z kworum."
        ],
        "takeaway": "Jeśli R + W > N, każdy odczyt nakłada się na najnowszy zapis.",
        "metrics": [
          {
            "label": "R + W",
            "value": "4"
          },
          {
            "label": "N",
            "value": "3"
          }
        ],
        "flows": [
          "odczyt",
          "odczyt",
          "v2",
          "v1"
        ]
      },
      {
        "title": "Jedna replika leży? Wciąż w porządku",
        "text": [
          "Maszyna repliki C pada. Zapisy wciąż dostają 2 acki od A i B, a odczyty wciąż dostają 2 odpowiedzi.",
          "System działa dalej bez jednej kopii: to <b>dostępność</b>, którą kupuje ci kworum."
        ],
        "subs": {
          "r1": "koszyk v3",
          "r2": "koszyk v3",
          "r3": "leży"
        },
        "labels": {
          "s-1": "zapis",
          "s-2": "zapis",
          "s-3": "zapis"
        },
        "metrics": [
          {
            "label": "Działające repliki",
            "value": "2 / 3"
          },
          {
            "label": "Odczyty + zapisy",
            "value": "działają"
          }
        ],
        "flows": [
          "v3",
          "v3",
          "ok",
          "ok"
        ]
      },
      {
        "title": "Pokrętło: W = 1, R = 1 jest szybsze, ale bywa nieaktualne",
        "text": [
          "Czekanie na jedną replikę jest szybsze. Ale 1 + 1 = 2 to nie więcej niż 3: zapis może trafić do A, a następny odczyt może zapytać C, które go nigdy nie widziało.",
          "Kworum to <b>regulowane</b> pokrętło między szybkością a świeżością."
        ],
        "takeaway": "Podnieś R i W dla świeżości, obniż dla szybkości; R + W > N to granica.",
        "subs": {
          "r1": "koszyk v4",
          "r2": "koszyk v3",
          "r3": "koszyk v3",
          "rule": "N = 3 · W = 1 · R = 1"
        },
        "labels": {
          "s-3": "odczyt"
        },
        "metrics": [
          {
            "label": "W + R",
            "value": "2 ≤ 3"
          },
          {
            "label": "Stare odczyty",
            "value": "możliwe"
          }
        ],
        "flows": [
          "v4",
          "odczyt",
          "v3 (stare)"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Magazyn trzyma N = 5 kopii i zapisuje z W = 3. Jakie najmniejsze R gwarantuje, że odczyty widzą najnowszy zapis?",
        "options": [
          "R = 1",
          "R = 2",
          "R = 3",
          "R = 5"
        ],
        "why": "Potrzebujesz R + W > N: R + 3 > 5, więc R musi wynosić co najmniej 3."
      },
      {
        "q": "Przy N = 3, W = 2, R = 2 padają naraz dwie repliki. Co się dzieje?",
        "options": [
          "Wszystko działa normalnie",
          "Zapisy i odczyty z kworum zawodzą, dopóki replika nie wróci",
          "Odczyty działają, ale zwracają losowe dane"
        ],
        "why": "Zostaje tylko jedna replika, więc nie da się zebrać ani 2 acków zapisu, ani 2 odpowiedzi odczytu; kworum toleruje N − W awarii przy zapisach."
      }
    ]
  }
});
