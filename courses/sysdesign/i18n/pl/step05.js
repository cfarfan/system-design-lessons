// Polski: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cap-partition": {
    "title": "CAP: gdy sieć się dzieli",
    "summary": "Dwa centra danych tracą łącze między sobą i musisz wybrać: odrzucać zapisy albo przyjmować je po obu stronach i uzgodnić później.",
    "nodes": {
      "rule": {
        "label": "Wybierz wg rodzaju danych",
        "sub": "pieniądze → odrzuć (C) · lajki → przyjmij (A)"
      },
      "east": {
        "label": "Kopia East",
        "sub": "saldo 100 $"
      },
      "west": {
        "label": "Kopia West",
        "sub": "saldo 100 $"
      },
      "ue": {
        "label": "Klienci East",
        "sub": "wysyłają zapisy"
      },
      "uw": {
        "label": "Klienci West",
        "sub": "wysyłają zapisy"
      }
    },
    "edges": {
      "rep": "replikacja",
      "cut": "łącze zerwane",
      "heal": "łącze wraca",
      "ue-e": "zapis",
      "uw-w": "zapis"
    },
    "groups": {
      "g-east": "Centrum danych East",
      "g-west": "Centrum danych West"
    },
    "steps": [
      {
        "title": "Dwie kopie, trzymane w synchronizacji",
        "text": [
          "Bank trzyma kopię każdego konta w dwóch centrach danych. Każdy zapis trafia do najbliższej kopii i jest <b>replikowany</b> do drugiej przez prywatne łącze, więc obie zawsze pokazują 100 $."
        ],
        "metrics": [
          {
            "label": "Kopie",
            "value": "2"
          },
          {
            "label": "Łącze",
            "value": "działa"
          }
        ],
        "flows": [
          "zapis",
          "kopia"
        ]
      },
      {
        "title": "Łącze między nimi zostaje zerwane",
        "text": [
          "Przecięty światłowód dzieli sieć. Oba centra danych wciąż działają i wciąż dostają ruch użytkowników, ale nie mogą ze sobą rozmawiać. To <b>partycja sieci</b> (network partition).",
          "Partycje nie są opcjonalne: w skali po prostu się zdarzają. Jedyne pytanie, co każda strona zrobi dalej."
        ],
        "metrics": [
          {
            "label": "Łącze",
            "value": "nie działa"
          }
        ],
        "callout": "Brak kontaktu z East. Padł czy jest tylko daleko?"
      },
      {
        "title": "Wybór 1: zostań spójny, odrzucaj zapisy",
        "text": [
          "West nie może potwierdzić, co przyjął East, więc odrzuca zapisy, dopóki łącze nie wróci. Użytkownik, który próbuje wypłacić 80 $, dostaje błąd zamiast salda, które mogłoby być złe.",
          "To wybór <b>CP</b>: zawsze poprawnie, czasem niedostępnie."
        ],
        "takeaway": "Spójność (CP): jedna prawdziwa odpowiedź, ale część użytkowników widzi błędy.",
        "subs": {
          "west": "tylko odczyt do naprawy"
        },
        "metrics": [
          {
            "label": "Zapisy West",
            "value": "odrzucone"
          },
          {
            "label": "Saldo",
            "value": "zawsze dobre"
          }
        ],
        "flows": [
          "-80 $",
          "błąd"
        ]
      },
      {
        "title": "Wybór 2: zostań dostępny, przyjmuj po obu stronach",
        "text": [
          "Teraz wyobraź sobie licznik lajków. Obie strony dalej przyjmują lajki, więc nikt nie widzi błędu, ale East i West pokazują teraz różne liczby.",
          "To wybór <b>AP</b>: zawsze odpowiada, czasem nieaktualnie."
        ],
        "takeaway": "Dostępność (AP): każde żądanie dostaje odpowiedź, kopie się rozjeżdżają.",
        "subs": {
          "east": "lajki 1041",
          "west": "lajki 1038"
        },
        "metrics": [
          {
            "label": "Zapisy",
            "value": "przyjęte"
          },
          {
            "label": "Kopie",
            "value": "się różnią"
          }
        ],
        "flows": [
          "+1",
          "+1"
        ]
      },
      {
        "title": "Łącze wraca: uzgodnij",
        "text": [
          "Gdy światłowód zostaje naprawiony, obie strony wymieniają się tym, co przegapiły, i scalają. Lajki łatwo scalić: dodaj obie strony. To <b>uzgadnianie</b> (reconciliation) jest ceną wyboru dostępności."
        ],
        "subs": {
          "east": "lajki 1044",
          "west": "lajki 1044"
        },
        "metrics": [
          {
            "label": "Łącze",
            "value": "działa"
          },
          {
            "label": "Kopie",
            "value": "znów zgodne"
          }
        ],
        "flows": [
          "+6",
          "+3"
        ]
      },
      {
        "title": "Wybieraj wg rodzaju danych",
        "text": [
          "<b>CAP</b> (spójność, dostępność, odporność na partycje) to nie jeden przełącznik dla całej firmy. Saldo, które nigdy nie może być złe, wybiera spójność; licznik, który może chwilę się mylić, wybiera dostępność.",
          "Zapytaj: co boli bardziej podczas podziału, błąd czy zła liczba?"
        ],
        "takeaway": "Podczas partycji zachowujesz spójność albo dostępność, nie obie."
      }
    ],
    "quiz": [
      {
        "q": "Partycja dzieli twoje dwa regiony. Usługa przechowuje rezerwacje miejsc w samolocie. Który wybór pasuje?",
        "options": [
          "Przyjmuj rezerwacje po obu stronach i scal później",
          "Odrzucaj rezerwacje po stronie, która nie widzi drugiej",
          "Przyjmuj dalej, potem usuń nowszą rezerwację",
          "Wyłącz replikację na stałe"
        ],
        "why": "Dwie osoby z tym samym miejscem to gorzej niż krótki błąd, więc miejsca wybierają spójność (CP)."
      },
      {
        "q": "Które dane najlepiej pasują do wyboru dostępności (AP)?",
        "options": [
          "Przelew bankowy",
          "Stan ostatniej sztuki towaru",
          "Liczba wyświetleń wideo",
          "Unikalna nazwa użytkownika"
        ],
        "why": "Liczba wyświetleń może chwilę się mylić i łatwo ją scalić przez dodawanie; reszta się psuje, gdy strony się nie zgadzają."
      }
    ]
  },
  "strong-vs-eventual": {
    "title": "Spójność silna vs ostateczna",
    "summary": "Jeden komentarz, trzy kopie na trzech kontynentach: czekaj na wszystkie (200 ms) albo odpowiedz od razu (8 ms) i pozwól im nadrobić.",
    "nodes": {
      "you": {
        "label": "Ty",
        "sub": "dodajesz komentarz"
      },
      "pri": {
        "label": "Primary",
        "sub": "Wirginia"
      },
      "fra": {
        "label": "Frankfurt",
        "sub": "replika"
      },
      "tok": {
        "label": "Tokio",
        "sub": "replika"
      },
      "friend": {
        "label": "Znajomy",
        "sub": "czyta w Tokio"
      }
    },
    "edges": {
      "w": "zapis",
      "ack": "ack",
      "r1": "kopia",
      "r2": "kopia",
      "rd": "odczyt"
    },
    "steps": [
      {
        "title": "Jeden zapis, trzy kopie",
        "text": [
          "Dodajesz komentarz z telefonu. Zapis idzie do bazy <b>primary</b> w Wirginii (to leader z kroku 3), która trzyma repliki (swoje followery) we Frankfurcie i Tokio, żeby tamtejsi czytelnicy dostawali szybkie odpowiedzi.",
          "Kiedy primary powinien powiedzieć ci „zapisane”?"
        ],
        "metrics": [
          {
            "label": "Kopie",
            "value": "3"
          }
        ],
        "flows": [
          "komentarz"
        ]
      },
      {
        "title": "Silna: czekaj na każdą kopię",
        "text": [
          "Przy <b>silnej spójności</b> primary wysyła komentarz do obu replik i czeka, aż każda potwierdzi. Dopiero wtedy daje ci acka.",
          "Dwa razy przez ocean to wolno: twoje kliknięcie wraca po 200 ms."
        ],
        "takeaway": "Silna: ack dopiero, gdy każda kopia ma zapis.",
        "subs": {
          "fra": "ma komentarz",
          "tok": "ma komentarz"
        },
        "metrics": [
          {
            "label": "Czas acka",
            "value": "200 ms"
          }
        ],
        "flows": [
          "kopia",
          "kopia",
          "ok",
          null,
          "zapisane"
        ]
      },
      {
        "title": "Zysk: nikt nie czyta starych danych",
        "text": [
          "Twój znajomy w Tokio od razu otwiera post. Tokio już ma komentarz, bo ack na niego czekał. Każdy czytelnik, gdziekolwiek, widzi najnowszy zapis."
        ],
        "metrics": [
          {
            "label": "Czas acka",
            "value": "200 ms"
          },
          {
            "label": "Stare odczyty",
            "value": "0"
          }
        ],
        "flows": [
          "odczyt",
          "komentarz"
        ]
      },
      {
        "title": "Ostateczna: ack teraz, kopia później",
        "text": [
          "Przy <b>spójności ostatecznej</b> (eventual) primary zapisuje lokalnie i od razu daje ci acka. Kopie do Frankfurtu i Tokio lecą potem, w tle.",
          "Twoje kliknięcie wraca po 8 ms."
        ],
        "subs": {
          "fra": "nadrabia",
          "tok": "nadrabia"
        },
        "metrics": [
          {
            "label": "Czas acka",
            "value": "8 ms"
          }
        ],
        "flows": [
          "zapisane",
          "kopia",
          "kopia"
        ]
      },
      {
        "title": "Koszt: krótkie okno nieaktualności",
        "text": [
          "Jeśli znajomy czyta w Tokio w ciągu ~300 ms, zanim dotrze kopia, komentarza jeszcze nie ma. Chwilę później już jest. Kopie zgadzają się <b>ostatecznie</b>, nie natychmiast."
        ],
        "takeaway": "Ostateczna: szybkie acki, ale czytelnicy mogą chwilę widzieć stare dane.",
        "metrics": [
          {
            "label": "Czas acka",
            "value": "8 ms"
          },
          {
            "label": "Replication lag",
            "value": "~300 ms"
          }
        ],
        "flows": [
          "odczyt",
          "brak komentarza"
        ]
      },
      {
        "title": "Złoty środek: czytaj własne zapisy",
        "text": [
          "Nieaktualny odczyt, który najbardziej irytuje, to własny: „Dodałem to, gdzie zniknęło?”. <b>Read-your-writes</b> wysyła twoje odczyty do primary przez kilka sekund po zapisie, więc zawsze widzisz swój komentarz.",
          "Znajomi mogą być chwilę w tyle i nikt tego nie zauważa."
        ],
        "takeaway": "Wybierz najsłabszą gwarancję, której użytkownicy nie zauważą.",
        "labels": {
          "w": "odczyt",
          "ack": "świeże"
        },
        "metrics": [
          {
            "label": "Czas acka",
            "value": "8 ms"
          },
          {
            "label": "Twoje odczyty",
            "value": "zawsze świeże"
          }
        ],
        "flows": [
          "odczyt",
          "twój komentarz"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sklep pokazuje „zostały 3 sztuki” z repliki o spójności ostatecznej. Jakie jest ryzyko?",
        "options": [
          "Zapisy zwalniają",
          "Liczba może mieć kilkaset milisekund",
          "Replika zgubi dane",
          "Czytelnicy widzą błędy zamiast liczby"
        ],
        "why": "Spójność ostateczna wymienia świeżość na szybkość: odczyty mogą być chwilę nieaktualne, ale wciąż odpowiadają."
      },
      {
        "q": "Użytkownik edytuje profil, odświeża i widzi starą nazwę. Która gwarancja naprawi to najmniejszym kosztem?",
        "options": [
          "Silna spójność dla każdego odczytu i zapisu",
          "Read-your-writes dla tego użytkownika",
          "Wyłączenie replikacji",
          "Dłuższy TTL cache"
        ],
        "why": "Tylko autor musi od razu zobaczyć zmianę, więc kieruj jego odczyty do aktualnej kopii, a resztę zostaw szybką."
      }
    ]
  },
  "bloom-filter": {
    "title": "Bloom filter: „na pewno tu nie ma”",
    "summary": "Formularz rejestracji sprawdza, czy nazwa użytkownika jest zajęta, bez odczytu z bazy, za pomocą rzędu bitów i trzech hashy.",
    "nodes": {
      "user": {
        "label": "Rejestracja",
        "sub": "czy ta nazwa jest wolna?"
      },
      "bf": {
        "label": "Bloom filter",
        "sub": "10 bitów · 3 hashe"
      },
      "db": {
        "label": "Baza users",
        "sub": "1 mld nazw na dysku"
      },
      "b0": {
        "label": "0",
        "tag": "0"
      },
      "b1": {
        "label": "0",
        "tag": "1"
      },
      "b1on": {
        "label": "1",
        "tag": "1"
      },
      "b2": {
        "label": "0",
        "tag": "2"
      },
      "b2on": {
        "label": "1",
        "tag": "2"
      },
      "b3": {
        "label": "0",
        "tag": "3"
      },
      "b4": {
        "label": "0",
        "tag": "4"
      },
      "b4on": {
        "label": "1",
        "tag": "4"
      },
      "b5": {
        "label": "0",
        "tag": "5"
      },
      "b6": {
        "label": "0",
        "tag": "6"
      },
      "b7": {
        "label": "0",
        "tag": "7"
      },
      "b7on": {
        "label": "1",
        "tag": "7"
      },
      "b8": {
        "label": "0",
        "tag": "8"
      },
      "b8on": {
        "label": "1",
        "tag": "8"
      },
      "b9": {
        "label": "0",
        "tag": "9"
      },
      "rule": {
        "label": "Gdziekolwiek 0 → na pewno wolna",
        "sub": "same 1 → może zajęta: zapytaj bazę"
      }
    },
    "edges": {
      "u-db": "zajęta?",
      "u-bf": "nazwa",
      "bf-db": "tylko gdy może"
    },
    "groups": {
      "g-bits": "Tablica bitów w pamięci"
    },
    "steps": [
      {
        "title": "Każde naciśnięcie klawisza trafia w dysk",
        "text": [
          "Formularz rejestracji sprawdza „czy ta nazwa jest zajęta?” w trakcie pisania. Przy miliardzie użytkowników każde sprawdzenie to odczyt z bazy na dysku, a większość nazw, które ludzie próbują, jest akurat wolna.",
          "To mnóstwo odczytów, żeby usłyszeć „nie”."
        ],
        "metrics": [
          {
            "label": "Sprawdzenia / s",
            "value": "20 000"
          },
          {
            "label": "Odczyty / sprawdzenie",
            "value": "1"
          }
        ],
        "flows": [
          "„zoe”?",
          "wolna"
        ]
      },
      {
        "title": "Rząd bitów i kilka hashy",
        "text": [
          "Postaw <b>Bloom filter</b> przed bazą: rząd bitów, na starcie same 0, plus 3 funkcje hashujące. Każdy hash zamienia nazwę na jedną pozycję bitu.",
          "Tu jest malutki, 10 bitów, więc możesz go obserwować."
        ],
        "metrics": [
          {
            "label": "Ustawione bity",
            "value": "0 z 10"
          }
        ],
        "flows": [
          "nazwa"
        ]
      },
      {
        "title": "Dodanie „ana” ustawia trzy bity",
        "text": [
          "Gdy rejestruje się „ana”, trzy hashe dają pozycje 1, 4 i 7. Filtr przestawia te bity na 1. Nigdy nie przechowuje samej nazwy, tylko bity."
        ],
        "metrics": [
          {
            "label": "Ustawione bity",
            "value": "3 z 10"
          }
        ],
        "flows": [
          "ana",
          null,
          null
        ],
        "callout": "ana → 1, 4, 7"
      },
      {
        "title": "„bob” dzieli bit",
        "text": [
          "„bob” hashuje się na 2, 4 i 8. Bit 4 jest już 1 od „ana”, więc nazwy <b>nakładają się</b> w tablicy. To nakładanie trzyma filtr małym i zarazem czyni go niepewnym."
        ],
        "metrics": [
          {
            "label": "Ustawione bity",
            "value": "5 z 10"
          }
        ],
        "flows": [
          "bob",
          null,
          null
        ],
        "callout": "bob → 2, 4, 8"
      },
      {
        "title": "„zoe”: jedno 0 znaczy na pewno wolna",
        "text": [
          "Sprawdzenie „zoe” daje 1, 5 i 8. Bit 5 wciąż jest 0, więc nikt o nazwie „zoe” nigdy nie został dodany. Odpowiedź to <b>na pewno tu nie ma</b>, bez żadnego odczytu z bazy."
        ],
        "takeaway": "Jeden bit 0 dowodzi, że nazwy nigdy nie dodano.",
        "metrics": [
          {
            "label": "Odczyty z bazy",
            "value": "0"
          },
          {
            "label": "Odpowiedź",
            "value": "wolna"
          }
        ],
        "flows": [
          "zoe",
          null,
          null
        ],
        "callout": "zoe → 1, 5, 8 · bit 5 to 0"
      },
      {
        "title": "„eve”: same 1 znaczą może",
        "text": [
          "„eve” hashuje się na 1, 2 i 7: wszystkie ustawione, ale przez „ana” i „bob”, nie przez „eve”. Filtr może powiedzieć tylko „może”, więc ta idzie do bazy, która mówi: wolna. To <b>false positive</b>: zmarnowany odczyt, nigdy zła odpowiedź."
        ],
        "metrics": [
          {
            "label": "Odczyty z bazy",
            "value": "1"
          },
          {
            "label": "Odpowiedź",
            "value": "wolna"
          }
        ],
        "flows": [
          "eve",
          null,
          null,
          "sprawdź"
        ],
        "callout": "eve → 1, 2, 7 · same 1 → może"
      },
      {
        "title": "W prawdziwej skali",
        "text": [
          "Dla miliarda nazw około 9,6 miliarda bitów (~1,2 GB RAM) i 7 hashy daje <b>współczynnik false positives</b> równy 1%. Więc 99 na 100 wolnych nazw dostaje odpowiedź z pamięci, a baza widzi tylko przypadki „może”."
        ],
        "takeaway": "Bloom filter: „nie” jest pewne, „tak” to „może”, które warto sprawdzić.",
        "subs": {
          "bf": "1 mld nazw · 7 hashy"
        },
        "metrics": [
          {
            "label": "Pamięć",
            "value": "~1,2 GB"
          },
          {
            "label": "False positives",
            "value": "1%"
          },
          {
            "label": "Oszczędzone odczyty",
            "value": "99%"
          }
        ],
        "flows": [
          "nazwa",
          "1%"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bloom filter mówi, że URL NIE jest na liście znanych stron z malware. Jak bardzo możesz być pewny?",
        "options": [
          "Około 99%, zgodnie z odsetkiem false positives",
          "Całkowicie: jeden bit 0 znaczy, że nigdy go nie dodano",
          "Wcale, dopóki nie sprawdzisz bazy",
          "To zależy, ile hashy się zgodziło"
        ],
        "why": "Bloom filtry nie mają false negatives. Dodanie URL ustawia wszystkie jego bity, więc 0 wśród nich dowodzi, że nigdy go nie dodano."
      },
      {
        "q": "Odsetek false positives twojego filtra wzrósł z 1% do 20%. Co najpewniej się stało?",
        "options": [
          "Zepsuła się funkcja hashująca",
          "Dodano dużo więcej elementów, niż przewidywał jego rozmiar, więc większość bitów to teraz 1",
          "Usunięto z niego elementy",
          "Baza zwolniła"
        ],
        "why": "Gdy tablica wypełnia się jedynkami, coraz więcej wyszukań znajduje wszystkie swoje bity ustawione przez inne elementy. Dobierz rozmiar filtra do oczekiwanej liczby albo przebuduj go większym."
      }
    ]
  }
});
