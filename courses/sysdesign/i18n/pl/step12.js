// Polski: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-ride-matching": {
    "title": "Zaprojektuj dopasowanie przejazdów",
    "summary": "Kierowcy co 4 s zgłaszają lokalizację do indeksu geohash; pasażerka w centrum zostaje dopasowana do jednego z 3 kierowców w promieniu 1 km.",
    "nodes": {
      "drv": {
        "label": "Kierowcy",
        "sub": "GPS co 4 s"
      },
      "loc": {
        "label": "Usługa lokalizacji",
        "sub": "lat/long → komórka"
      },
      "cw": {
        "label": "9q8yv",
        "sub": "0 kierowców"
      },
      "cc": {
        "label": "9q8yy",
        "sub": "2 kierowców"
      },
      "ce": {
        "label": "9q8yz",
        "sub": "1 kierowca"
      },
      "rider": {
        "label": "Pasażerka",
        "sub": "centrum, 18:05"
      },
      "match": {
        "label": "Usługa dopasowań",
        "sub": "szuka, rankuje, oferuje"
      }
    },
    "edges": {
      "d-l": "lokalizacja",
      "l-c": "aktualizuj",
      "l-e": "przeniesiony",
      "r-m": "zamówienie",
      "m-c": "ktoś blisko?",
      "m-e": "sąsiedzi",
      "m-d": "oferta"
    },
    "groups": {
      "geo": "geo-indeks"
    },
    "steps": [
      {
        "title": "Zalew malutkich aktualizacji",
        "text": [
          "Aplikacja przejazdów w skali miasta ma 1 mln aktywnych kierowców. Każdy telefon wysyła swoją pozycję co 4 sekundy.",
          "To <b>250k zapisów lokalizacji na sekundę</b>, a każdy ma znaczenie tylko przez kilka sekund. Zwykła tabela w bazie z indeksem na lat/long by się stopiła."
        ],
        "metrics": [
          {
            "label": "Kierowcy",
            "value": "1 mln"
          },
          {
            "label": "Aktualizacje",
            "value": "250k / s"
          }
        ],
        "flows": [
          "lat, long"
        ]
      },
      {
        "title": "Potnij mapę na komórki",
        "text": [
          "<b>Geohash</b> zamienia lat/long na krótki napis; pobliskie punkty mają wspólny prefiks. Sześć znaków nazywa komórkę o wymiarach około 1,2 km × 0,6 km.",
          "Usługa lokalizacji wkłada każdego kierowcę do zbioru jego komórki, trzymanego w pamięci (na przykład w Redisie)."
        ],
        "takeaway": "Szukanie w pobliżu staje się „zajrzyj do tych kilku komórek”.",
        "subs": {
          "cc": "3 kierowców"
        },
        "flows": [
          "kierowca 42"
        ],
        "callout": "37.7793, −122.4193 → 9q8yy"
      },
      {
        "title": "Komórki ciągle się zmieniają",
        "text": [
          "Kierowca 42 przejeżdża przez ulicę do następnej komórki: usuń z 9q8yy, dodaj do 9q8yz. Każdy wpis ma też <b>time to live</b> 10 s, więc telefon, który milknie, sam wypada.",
          "Tu nie trzyma się historii; przejazdy są logowane gdzie indziej."
        ],
        "subs": {
          "cc": "2 kierowców",
          "ce": "1 kierowca"
        },
        "metrics": [
          {
            "label": "TTL wpisu",
            "value": "10 s"
          }
        ],
        "flows": [
          "kierowca 42"
        ]
      },
      {
        "title": "Pasażerka prosi o auto",
        "text": [
          "Pasażerka w centrum klika „Zamów”. <b>Usługa dopasowań</b> dostaje jej pozycję i liczy jej komórkę: 9q8yy, jedną z najbardziej zatłoczonych w mieście o 18:00."
        ],
        "metrics": [
          {
            "label": "Zamówienia",
            "value": "≈ 2k / s"
          }
        ],
        "flows": [
          "9q8yy"
        ]
      },
      {
        "title": "Przeszukaj komórkę i jej sąsiadów",
        "text": [
          "Pasażerka może stać blisko krawędzi komórki, więc usługa czyta jej komórkę i 8 <b>sąsiednich komórek</b> wokół niej.",
          "To daje 3 kierowców w promieniu 1 km. Usługa rankuje ich po realnym czasie dojazdu, nie po odległości w linii prostej."
        ],
        "metrics": [
          {
            "label": "Kandydaci",
            "value": "3 w promieniu 1 km"
          },
          {
            "label": "Najlepszy ETA",
            "value": "3 min"
          }
        ],
        "flows": [
          "odczyt",
          "odczyt",
          "2",
          "1"
        ]
      },
      {
        "title": "Oferuj jednemu kierowcy naraz",
        "text": [
          "Najlepszy kierowca dostaje <b>ofertę</b> z 15 sekundami na akceptację i jest blokowany, więc żadna inna pasażerka nie dostanie tego samego auta. Przy odmowie albo timeoucie dostaje ją następny kierowca.",
          "Kierowca 42 akceptuje; pasażerka widzi auto na mapie."
        ],
        "metrics": [
          {
            "label": "Okno akceptacji",
            "value": "15 s"
          },
          {
            "label": "Czas dopasowania",
            "value": "≈ 4 s"
          }
        ],
        "flows": [
          "oferta",
          "akceptuję",
          "auto za 3 min"
        ]
      },
      {
        "title": "Cały projekt",
        "text": [
          "Ścieżka zapisu: kierowcy strumieniują lokalizacje do indeksu geohash w pamięci, z krótkimi TTL. Ścieżka odczytu: komórka pasażerki plus sąsiedzi, ranking po ETA, oferta z blokadą.",
          "Sharduj indeks po mieście albo regionie; zatłoczone centrum można podzielić na mniejsze komórki."
        ],
        "takeaway": "Zamień „kto jest blisko mnie?” w wyszukanie w kilku znanych komórkach.",
        "flows": [
          "gps",
          "aktualizuj",
          "zamówienie",
          "odczyt"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Dlaczego usługa dopasowań czyta 8 sąsiednich komórek, a nie tylko komórkę pasażerki?",
        "options": [
          "Żeby rozłożyć obciążenie na serwery",
          "Kierowca 50 m dalej może być w następnej komórce, gdy pasażerka stoi blisko krawędzi",
          "Sąsiednie komórki trzymają historię kierowców",
          "Geohash wymaga czytania 9 komórek"
        ],
        "why": "Granice komórek są arbitralne. Sprawdzenie otaczającego pierścienia łapie bliskich kierowców po drugiej stronie granicy."
      },
      {
        "q": "Komórka w centrum ma w godzinach szczytu 400 kierowców i wyszukiwania zwalniają. Jaka jest rozsądna poprawka?",
        "options": [
          "Używać dłuższych geohashy (mniejszych komórek) w gęstych obszarach",
          "Poprosić kierowców o aktualizacje co 60 s",
          "Przenieść indeks do relacyjnej bazy",
          "Zwracać pierwszego znalezionego kierowcę"
        ],
        "why": "Rozmiar komórki powinien zależeć od gęstości. Mniejsze komórki w centrum trzymają każde wyszukanie małym; spokojne przedmieścia mogą mieć większe."
      }
    ]
  },
  "design-flash-sale": {
    "title": "Zaprojektuj flash sale biletów",
    "summary": "1 mln fanów chce 50 tys. miejsc o 10:00: poczekalnia, atomowy licznik i 10-minutowe rezerwacje utrzymują sprzedaż uczciwą i nigdy nie sprzedają za dużo.",
    "nodes": {
      "fans": {
        "label": "Fani",
        "sub": "1 mln o 10:00"
      },
      "room": {
        "label": "Poczekalnia",
        "sub": "wpuszcza 2000/s"
      },
      "api": {
        "label": "Usługa rezerwacji",
        "sub": "sprzedaje miejsca"
      },
      "stock": {
        "label": "Licznik miejsc",
        "sub": "zostało 50 000"
      },
      "holds": {
        "label": "Rezerwacje",
        "sub": "wygasają po 10 min"
      },
      "pay": {
        "label": "Płatność",
        "sub": "90 $ za miejsce"
      }
    },
    "edges": {
      "f-a": "Kupuję!",
      "f-r": "dołącz",
      "r-a": "twoja kolej",
      "a-s": "DECR",
      "a-h": "zarezerwuj",
      "h-p": "zapłać"
    },
    "steps": [
      {
        "title": "1 mln osób, jeden przycisk, 50 tys. miejsc",
        "text": [
          "Trasa stadionowa wchodzi do sprzedaży o 10:00. Milion fanów klika „Kup” w ciągu tych samych dwóch sekund, a miejsc jest 50 000.",
          "Wysłane prosto do usługi rezerwacji to <b>thundering herd</b>: 500k żądań na sekundę, timeouty i wściekli fani, którzy ponawiają."
        ],
        "metrics": [
          {
            "label": "Fani",
            "value": "1 mln"
          },
          {
            "label": "Miejsca",
            "value": "50 000"
          },
          {
            "label": "Szczyt",
            "value": "500k req/s"
          }
        ],
        "flows": [
          "kup"
        ]
      },
      {
        "title": "Wirtualna poczekalnia",
        "text": [
          "Postaw z przodu <b>poczekalnię</b>. Każdy fan dostaje miejsce w kolejce i stronę z jego pozycją; poczekalnia wpuszcza 2000 osób na sekundę.",
          "Usługa rezerwacji widzi tylko obciążenie, które da radę obsłużyć, a kolejka jest uczciwa: kto pierwszy, ten lepszy."
        ],
        "takeaway": "Zamień skok w równą kolejkę.",
        "metrics": [
          {
            "label": "Obciążenie rezerwacji",
            "value": "2000 / s"
          }
        ],
        "flows": [
          "dołącz",
          "następny"
        ],
        "callout": "Jesteś #412 881. Około 3 min."
      },
      {
        "title": "Nigdy nie sprzedawaj za dużo: jeden atomowy licznik",
        "text": [
          "Stan żyje w jednym liczniku, na przykład w Redisie. Każdy kupujący robi <b>atomowy dekrement</b>: wynik ≥ 0, masz miejsce; poniżej 0, wyprzedane.",
          "Dwóch kupujących nigdy nie dostanie tego samego ostatniego miejsca i żaden lock nie jest trzymany."
        ],
        "subs": {
          "stock": "zostało 49 999"
        },
        "metrics": [
          {
            "label": "Sprzedane za dużo",
            "value": "0"
          }
        ],
        "flows": [
          "DECR",
          "49 999"
        ]
      },
      {
        "title": "Zarezerwuj miejsce, włącz timer",
        "text": [
          "Kupujący ma teraz <b>rezerwację</b> (hold): zarezerwowane miejsce, które wygasa za 10 minut. Nikt inny nie może go wziąć, dopóki trwa.",
          "Fan widzi odliczanie i idzie do kasy."
        ],
        "flows": [
          "hold A17"
        ],
        "callout": "Miejsce A17 · wygasa 10:14"
      },
      {
        "title": "Zapłać, zanim skończy się timer",
        "text": [
          "Kasa pobiera 90 $. Gdy płatność się uda, rezerwacja na stałe staje się biletem.",
          "Płatność może trwać minutę i może się nie udać; rezerwacja czyni to bezpiecznym, bo miejsce ani nie zostanie sprzedane dwa razy, ani nie przepadnie."
        ],
        "subs": {
          "holds": "A17 → bilet"
        },
        "flows": [
          "90 $",
          "zapłacono"
        ]
      },
      {
        "title": "Wygasłe rezerwacje wracają do sprzedaży",
        "text": [
          "Mniej więcej 1 na 5 fanów nigdy nie płaci. Gdy rezerwacja wygasa, usługa znowu zwiększa licznik, a miejsce wraca do osób wciąż czekających w kolejce.",
          "Dlatego rezerwacje muszą być <b>krótkie</b>: długie zamykają miejsca przed prawdziwymi kupującymi."
        ],
        "subs": {
          "stock": "+1 z powrotem w sprzedaży",
          "holds": "10 000 wygasło"
        },
        "labels": {
          "a-s": "INCR"
        },
        "metrics": [
          {
            "label": "Porzucone",
            "value": "≈ 20%"
          },
          {
            "label": "Sprzedane ponownie",
            "value": "10 000"
          }
        ],
        "flows": [
          "wygasło",
          "INCR"
        ]
      },
      {
        "title": "Cały projekt",
        "text": [
          "Poczekalnia kształtuje skok, atomowy licznik pilnuje poprawności, krótkie rezerwacje z wygasaniem sprawiają, że stan nigdy nie utyka, a płatność jest na końcu.",
          "Wyprzedane w 25 minut; zero miejsc sprzedanych dwa razy."
        ],
        "takeaway": "Ustaw tłum w kolejce, zmniejszaj atomowo, rezerwuj krótko.",
        "subs": {
          "stock": "zostało 0",
          "holds": "50 000 biletów"
        },
        "labels": {
          "a-s": "DECR"
        },
        "metrics": [
          {
            "label": "Wyprzedane",
            "value": "25 min"
          },
          {
            "label": "Sprzedane za dużo",
            "value": "0"
          }
        ],
        "flows": [
          "dołącz",
          "następny",
          "DECR",
          "hold",
          "zapłać"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Dwóch kupujących w tej samej chwili czyta z bazy „zostało 1 miejsce” i obaj zapisują „zostało 0”. Co poszło źle?",
        "options": [
          "Poczekalnia wpuściła za dużo osób",
          "Odczyt-potem-zapis nie jest atomowy; jeden atomowy dekrement dałby miejsce tylko jednemu",
          "Czas rezerwacji był za krótki",
          "Płatność ruszyła przed rezerwacją"
        ],
        "why": "Osobny odczyt i zapis pozwalają dwóm żądaniom się przeplatać. Atomowy dekrement (albo warunkowa aktualizacja) robi ze sprawdzenia i zmiany jeden krok."
      },
      {
        "q": "Dlaczego rezerwacje miejsc wygasają po 10 minutach, a nie po 24 godzinach?",
        "options": [
          "Redis nie umie trzymać kluczy dłużej",
          "Porzucone rezerwacje blokowałyby miejsca przed fanami gotowymi zapłacić",
          "Płatności trwają dokładnie 10 minut",
          "Żeby zmniejszyć zużycie miejsca"
        ],
        "why": "Rezerwacja to tymczasowy lock na rzadki towar. Krótkie wygasanie zwraca nieopłacone miejsca do kolejki, póki popyt wciąż jest."
      }
    ]
  },
  "design-payments": {
    "title": "Zaprojektuj system płatności",
    "summary": "Zamówienie na 30 $ jest obciążane dokładnie raz: klucz idempotencji, wywołanie dostawcy płatności, webhook, księga podwójnego zapisu i nocne uzgadnianie.",
    "nodes": {
      "shop": {
        "label": "Checkout",
        "sub": "zamówienie #5521 · 30 $"
      },
      "pay": {
        "label": "Usługa płatności",
        "sub": "zarządza stanem płatności"
      },
      "idem": {
        "label": "Klucze idempotencji",
        "sub": "klucz → wynik"
      },
      "psp": {
        "label": "Dostawca kart",
        "sub": "PSP, np. Stripe"
      },
      "ledger": {
        "label": "Księga",
        "sub": "tylko dopisywanie"
      },
      "recon": {
        "label": "Uzgadnianie",
        "sub": "nocny job"
      }
    },
    "edges": {
      "s-p": "zapłać 30 $",
      "p-i": "znany klucz?",
      "p-x": "obciąż",
      "x-p": "webhook",
      "p-l": "2 wpisy",
      "l-r": "nasze zapisy",
      "x-r": "plik rozliczeń"
    },
    "steps": [
      {
        "title": "Ponowienie, które obciąża dwa razy",
        "text": [
          "Klient płaci 30 $ za zamówienie #5521. Żądanie łapie timeout w kiepskiej sieci komórkowej, więc aplikacja ponawia.",
          "Jeśli pierwsza próba jednak przeszła, naiwna usługa obciąży kartę <b>dwa razy</b>. W płatnościach „at least once” to bug."
        ],
        "metrics": [
          {
            "label": "Zamówienie",
            "value": "30 $"
          },
          {
            "label": "Obciążono",
            "value": "60 $"
          }
        ],
        "flows": [
          "zapłać 30 $",
          "ponów 30 $"
        ]
      },
      {
        "title": "Jeden klucz na intencję",
        "text": [
          "Checkout tworzy <b>klucz idempotencji</b> raz na zamówienie i wysyła go przy każdej próbie. Usługa zapisuje każdy klucz z jego wynikiem.",
          "Ponowienie z tym samym kluczem dostaje zapisaną odpowiedź; drugie obciążenie nie następuje."
        ],
        "takeaway": "Ten sam klucz, ten sam wynik, jedno obciążenie.",
        "subs": {
          "idem": "k-5521 → obciążono"
        },
        "metrics": [
          {
            "label": "Obciążono",
            "value": "30 $"
          }
        ],
        "flows": [
          "klucz k-5521",
          "k-5521?",
          "już zrobione"
        ]
      },
      {
        "title": "Wywołaj dostawcę płatności",
        "text": [
          "Usługa zapisuje płatność jako <b>pending</b>, a potem prosi dostawcę kart (dostawcę usług płatniczych, czyli PSP) o obciążenie 30 $, przekazując ten sam klucz, żeby dostawca też deduplikował.",
          "Dostawca rozmawia z sieciami kartowymi i bankiem; to może trwać sekundy."
        ],
        "subs": {
          "pay": "płatność: pending"
        },
        "metrics": [
          {
            "label": "Wywołanie dostawcy",
            "value": "≈ 1,5 s"
          }
        ],
        "flows": [
          "obciąż 30 $"
        ]
      },
      {
        "title": "Webhook potwierdza",
        "text": [
          "Ostateczna odpowiedź przychodzi jako podpisany <b>webhook</b>: „płatność udana”. Webhooki mogą przyjść późno, dwa razy albo w złej kolejności, więc usługa obsługuje każde id zdarzenia tylko raz.",
          "Dopiero teraz płatność zostaje oznaczona jako udana."
        ],
        "subs": {
          "pay": "płatność: udana"
        },
        "flows": [
          "udana"
        ],
        "callout": "evt_88f · payment.succeeded · 30,00 $"
      },
      {
        "title": "Zapisz obie strony w księdze",
        "text": [
          "Pieniądze są zapisywane w <b>księdze podwójnego zapisu</b>: każdy ruch to dwa wiersze, które się znoszą. Obciąż klienta 30 $, uznaj sprzedawcę 30 $.",
          "Wierszy nigdy się nie edytuje; zwrot to dwa nowe wiersze. Suma wszystkich wierszy zawsze wynosi zero."
        ],
        "takeaway": "Jeśli suma nie wynosi zera, coś jest nie tak.",
        "subs": {
          "ledger": "suma wpisów = 0 $"
        },
        "metrics": [
          {
            "label": "Debety",
            "value": "30 $"
          },
          {
            "label": "Kredyty",
            "value": "30 $"
          },
          {
            "label": "Saldo",
            "value": "0 $"
          }
        ],
        "flows": [
          "−30 $ klient",
          "+30 $ sprzedawca"
        ]
      },
      {
        "title": "Co noc sprawdzaj z dostawcą",
        "text": [
          "Co noc job <b>uzgadniania</b> (reconciliation) porównuje księgę z plikiem rozliczeń dostawcy, linia po linii.",
          "Przez większość nocy wszystko się zgadza. Każda różnica, jak obciążenie, które ma dostawca, a którego brakuje w księdze, jest oznaczana dla człowieka."
        ],
        "subs": {
          "recon": "1 niezgodność oznaczona"
        },
        "metrics": [
          {
            "label": "Zgodne",
            "value": "120 000"
          },
          {
            "label": "Do przejrzenia",
            "value": "1"
          }
        ],
        "flows": [
          "120 000 wierszy",
          "120 001 wierszy"
        ]
      },
      {
        "title": "Cały projekt",
        "text": [
          "Klucze idempotencji powstrzymują podwójne obciążenia, dostawca przesyła pieniądze, webhooki to potwierdzają, księga podwójnego zapisu to rejestruje, a uzgadnianie tego dowodzi.",
          "Poprawność wygrywa tu z szybkością: każdy krok można bezpiecznie ponowić."
        ],
        "takeaway": "Pieniądze dokładnie raz = idempotencja + księga + uzgadnianie.",
        "subs": {
          "recon": "wszystko zgodne"
        },
        "flows": [
          "zapłać",
          "obciąż",
          "ok",
          "wpisy"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Klient ponawia płatność za każdym razem z NOWYM kluczem idempotencji. Co się dzieje?",
        "options": [
          "Usługa i tak wykrywa duplikat",
          "Każde ponowienie wygląda jak nowa płatność i może znowu obciążyć",
          "Dostawca odrzuca je wszystkie",
          "Księga sama to poprawia"
        ],
        "why": "Klucz identyfikuje intencję. Musi powstać raz na zamówienie i być używany przy każdym ponowieniu, inaczej deduplikacja nie zadziała."
      },
      {
        "q": "Wystawiono zwrot 30 $. Jak zapisuje go księga podwójnego zapisu?",
        "options": [
          "Usuwa dwa oryginalne wiersze",
          "Zmienia wiersz klienta na 0 $",
          "Dodaje dwa nowe wiersze: uznaje klienta 30 $, obciąża sprzedawcę 30 $",
          "Dodaje jeden wiersz: −30 $"
        ],
        "why": "Księgi są tylko do dopisywania i zbilansowane. Korekty to nowe pary wpisów, więc historia zostaje kompletna i wciąż sumuje się do zera."
      }
    ]
  }
});
