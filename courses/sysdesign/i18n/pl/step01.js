// Polski: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cache-aside": {
    "title": "Cache-aside: hit i miss",
    "summary": "Sklep stawia cache obok bazy danych: aplikacja najpierw sprawdza cache i wypełnia go przy missie, więc większość stron produktów nigdy nie dotyka bazy.",
    "nodes": {
      "shop": {
        "label": "Klient",
        "sub": "otwiera produkt 42"
      },
      "app": {
        "label": "Serwer aplikacji",
        "sub": "twój kod"
      },
      "cache": {
        "label": "Cache",
        "sub": "w pamięci · pusty",
        "tag": "redis"
      },
      "db": {
        "label": "Baza danych",
        "sub": "na dysku · 40 ms"
      }
    },
    "edges": {
      "s-a": "GET /product/42",
      "a-c": "get p:42",
      "c-a": "miss",
      "a-d": "SELECT",
      "d-a": "wiersz"
    },
    "steps": [
      {
        "title": "Każde wyświetlenie trafia do bazy",
        "text": [
          "Sklep internetowy pokazuje strony produktów. Każde wyświetlenie uruchamia zapytanie, które trwa w bazie około 40 ms.",
          "Przy 2000 wyświetleń na sekundę baza robi całą pracę, a te same popularne produkty są czytane raz po raz. Te powtarzane dane to <b>gorące dane</b>."
        ],
        "metrics": [
          {
            "label": "Odczyt z bazy",
            "value": "40 ms"
          },
          {
            "label": "Obciążenie bazy",
            "value": "2000 / s"
          }
        ],
        "flows": [
          "GET",
          "zapytanie",
          "wiersz"
        ]
      },
      {
        "title": "Najpierw zapytaj cache",
        "text": [
          "Dodaj cache: szybki magazyn klucz-wartość w pamięci. W <b>cache-aside</b> sama aplikacja sprawdza cache, zanim pójdzie do bazy.",
          "Cache nigdy nie widział produktu 42, więc odpowiedź to miss."
        ],
        "flows": [
          "p:42?",
          "miss"
        ],
        "callout": "p:42 → (nic)"
      },
      {
        "title": "Przy missie: czytaj z bazy, potem wypełnij cache",
        "text": [
          "Po missie aplikacja czyta wiersz z bazy jak wcześniej, a potem zapisuje kopię do cache.",
          "Ten krok <b>wypełnienia</b> sprawia, że następne żądanie jest szybkie."
        ],
        "subs": {
          "cache": "w pamięci · p:42 zapisany"
        },
        "labels": {
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "To żądanie",
            "value": "~42 ms"
          }
        ],
        "flows": [
          "zapytanie",
          "wiersz",
          "set p:42"
        ]
      },
      {
        "title": "Następne wyświetlenie to hit",
        "text": [
          "Inny klient otwiera produkt 42. Cache go ma, więc aplikacja od razu go zwraca: <b>cache hit</b>.",
          "Pamięć odpowiada w około 1 ms. Baza w ogóle nie jest dotykana."
        ],
        "labels": {
          "a-c": "get p:42",
          "c-a": "hit"
        },
        "metrics": [
          {
            "label": "Cache hit",
            "value": "1 ms"
          },
          {
            "label": "Odczyt z bazy",
            "value": "40 ms"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "hit"
        ]
      },
      {
        "title": "Hit rate 90% tnie obciążenie bazy 10×",
        "text": [
          "Popularne produkty zostają w cache, więc 9 na 10 wyświetleń to hity. Ten udział to <b>hit rate</b>.",
          "Do bazy docierają tylko missy, 10%: 200 zapytań na sekundę zamiast 2000."
        ],
        "takeaway": "Sprawdź cache, w razie czego idź do bazy, w drodze powrotnej wypełnij cache.",
        "subs": {
          "db": "na dysku · 200 / s"
        },
        "metrics": [
          {
            "label": "Hit rate",
            "value": "90%"
          },
          {
            "label": "Obciążenie bazy",
            "value": "200 / s"
          }
        ],
        "flows": [
          "90% hitów",
          "10% missów"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Kto przy cache-aside zapisuje wartość do cache po missie?",
        "options": [
          "Baza danych, automatycznie",
          "Kod aplikacji",
          "Przeglądarka użytkownika",
          "Nikt: cache zostaje pusty"
        ],
        "why": "W cache-aside cache jest pasywny: aplikacja przy missie czyta z bazy i sama wkłada wynik do cache."
      },
      {
        "q": "Baza dostaje 5000 odczytów/s. Dodajesz cache z hit rate 80%. Ile odczytów/s wciąż dociera do bazy?",
        "options": [
          "4000",
          "1000",
          "500"
        ],
        "why": "Do bazy docierają tylko missy: 20% z 5000 = 1000 odczytów na sekundę."
      }
    ]
  },
  "cache-invalidation": {
    "title": "Nieaktualne dane i TTL",
    "summary": "Sklep obniża cenę z 20 $ na 15 $, ale kopia w cache wciąż pokazuje 20 $, dopóki nie wygaśnie TTL albo aplikacja nie usunie jej przy zapisie.",
    "nodes": {
      "admin": {
        "label": "Admin sklepu",
        "sub": "zmienia ceny"
      },
      "shop": {
        "label": "Klient",
        "sub": "ogląda produkt 42"
      },
      "app": {
        "label": "Serwer aplikacji",
        "sub": "cache-aside"
      },
      "cache": {
        "label": "Cache",
        "sub": "p:42 = 20 $ · TTL 60 s",
        "tag": "redis"
      },
      "db": {
        "label": "Baza danych",
        "sub": "p:42 = 20 $"
      }
    },
    "edges": {
      "ad-a": "nowa cena",
      "s-a": "GET",
      "a-s": "cena",
      "a-c": "get p:42",
      "c-a": "hit",
      "a-d": "UPDATE",
      "d-a": "wiersz"
    },
    "steps": [
      {
        "title": "Cena w cache z 60-sekundowym TTL",
        "text": [
          "Produkt 42 kosztuje 20 $, a cache trzyma kopię. Każdy klucz w cache ma <b>TTL</b> (time to live): po 60 sekundach cache sam go wyrzuca.",
          "Klienci dostają cenę z pamięci w 1 ms."
        ],
        "metrics": [
          {
            "label": "Cena",
            "value": "20 $"
          },
          {
            "label": "TTL",
            "value": "60 s"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "20 $",
          "20 $"
        ]
      },
      {
        "title": "Admin obniża cenę na 15 $",
        "text": [
          "Startuje wyprzedaż. Admin ustawia cenę na 15 $, a aplikacja zapisuje ją do bazy, czyli <b>źródła prawdy</b>.",
          "Nikt nie powiedział cache. Wciąż trzyma 20 $ przez maksymalnie kolejne 60 sekund."
        ],
        "subs": {
          "db": "p:42 = 15 $"
        },
        "metrics": [
          {
            "label": "Baza danych",
            "value": "15 $"
          },
          {
            "label": "Cache",
            "value": "20 $"
          }
        ],
        "flows": [
          "15 $",
          "UPDATE 15 $"
        ]
      },
      {
        "title": "Klienci wciąż widzą 20 $",
        "text": [
          "Następny klient trafia w cache i dostaje 20 $. Kopia przeżyła zmianę: jest <b>nieaktualna</b> (stale).",
          "Klienci widzą jedną cenę na stronie, a inną przy kasie. Potem przychodzą zgłoszenia do supportu."
        ],
        "metrics": [
          {
            "label": "Nieaktualne przez",
            "value": "do 60 s"
          }
        ],
        "flows": [
          "GET",
          "p:42?",
          "20 $",
          "20 $"
        ],
        "callout": "Strona: 20 $. Kasa: 15 $?"
      },
      {
        "title": "Poprawka 1: TTL się kończy",
        "text": [
          "Po 60 sekundach klucz <b>wygasa</b>. Następny odczyt to miss, aplikacja ładuje 15 $ z bazy i znowu wypełnia cache.",
          "Krótszy TTL to mniej nieaktualności, ale więcej missów. TTL to granica tego, jak nieaktualne dane akceptujesz."
        ],
        "takeaway": "TTL ogranicza, jak długo może żyć nieaktualna kopia.",
        "subs": {
          "cache": "p:42 = 15 $ · TTL 60 s"
        },
        "labels": {
          "c-a": "miss",
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Najgorszy przypadek",
            "value": "60 s stale"
          }
        ],
        "flows": [
          "miss",
          "odczyt",
          "15 $",
          "set 15 $"
        ]
      },
      {
        "title": "Poprawka 2: usuń klucz przy każdym zapisie",
        "text": [
          "Lepiej: gdy aplikacja zapisuje nową cenę, usuwa też klucz z cache. To <b>unieważnianie</b> (invalidation) przy zapisie.",
          "Przy następnej zmianie ceny, na 12 $, stara kopia znika w tym samym żądaniu."
        ],
        "subs": {
          "db": "p:42 = 12 $",
          "cache": "p:42 usunięty"
        },
        "labels": {
          "a-d": "UPDATE",
          "a-c": "DEL p:42"
        },
        "metrics": [
          {
            "label": "Baza danych",
            "value": "12 $"
          },
          {
            "label": "Cache",
            "value": "pusty"
          }
        ],
        "flows": [
          "12 $",
          "UPDATE 12 $",
          "DEL p:42"
        ]
      },
      {
        "title": "Następny odczyt dostaje nową cenę",
        "text": [
          "Następny klient trafia na miss, aplikacja czyta 12 $ i wypełnia cache. Nieaktualność spada z maksymalnie 60 s do prawie <b>zera</b>.",
          "Zostaw też TTL jako siatkę bezpieczeństwa, gdyby kiedyś usunięcie się nie udało."
        ],
        "takeaway": "Usuwaj przy zapisie dla świeżości; TTL zostaw jako zabezpieczenie.",
        "subs": {
          "cache": "p:42 = 12 $ · TTL 60 s"
        },
        "labels": {
          "a-d": "SELECT",
          "a-c": "set p:42"
        },
        "metrics": [
          {
            "label": "Nieaktualne przez",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET",
          "odczyt",
          "12 $",
          "set 12 $",
          "12 $"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Twój cache używa tylko 10-minutowego TTL. Użytkownik zmienia wyświetlaną nazwę. Jaki jest najgorszy przypadek?",
        "options": [
          "Stara nazwa wyświetla się do 10 minut",
          "Nowa nazwa ginie",
          "Cache pada",
          "Baza zachowuje starą nazwę"
        ],
        "why": "Baza ma nową nazwę od razu; kopia w cache może pokazywać starą, dopóki nie wygaśnie jej TTL."
      },
      {
        "q": "Po co trzymać TTL, skoro usuwasz klucze przy każdym zapisie?",
        "options": [
          "Przyspiesza cache hity",
          "Usuwa potrzebę bazy danych",
          "Jeśli usunięcie kiedyś zawiedzie, nieaktualna kopia i tak wygaśnie"
        ],
        "why": "Usunięcia mogą zginąć (awaria, błąd sieci). TTL gwarantuje, że każda nieaktualna kopia w końcu umrze."
      }
    ]
  },
  "cdn-edge": {
    "title": "CDN: serwuj z edge",
    "summary": "Klient w Limie ładuje zdjęcia z serwera w Wirginii; edge CDN w Limie trzyma kopię, więc tylko pierwsze żądanie odbywa długą podróż.",
    "nodes": {
      "user": {
        "label": "Klient",
        "sub": "telefon w Limie"
      },
      "more": {
        "label": "Więcej klientów",
        "sub": "to samo miasto"
      },
      "edge": {
        "label": "Edge CDN",
        "sub": "pusty cache",
        "tag": "edge server"
      },
      "origin": {
        "label": "Origin",
        "sub": "photo.jpg"
      }
    },
    "edges": {
      "u-o": "6000 km",
      "u-e": "GET",
      "e-o": "tylko pierwszy raz",
      "m-e": "GET"
    },
    "groups": {
      "lima": "Lima, Peru",
      "va": "Wirginia, USA"
    },
    "steps": [
      {
        "title": "Każde zdjęcie przemierza kontynent",
        "text": [
          "Sklep internetowy ma serwery w Wirginii. Ten serwer to <b>origin</b>: trzyma prawdziwą kopię każdego zdjęcia produktu.",
          "Klient w Limie ładuje stronę z 30 zdjęciami. Każde żądanie leci około 6000 km i z powrotem."
        ],
        "metrics": [
          {
            "label": "Round trip",
            "value": "180 ms"
          },
          {
            "label": "Zdjęcia / strona",
            "value": "30"
          }
        ],
        "flows": [
          "GET",
          "zdjęcie"
        ]
      },
      {
        "title": "Postaw serwer blisko użytkownika",
        "text": [
          "CDN (content delivery network) ma serwery w setkach miast. Ten najbliższy klientowi to <b>edge server</b>.",
          "Żądania klienta idą teraz do Limy, kilka kilometrów dalej, zamiast do Wirginii."
        ],
        "metrics": [
          {
            "label": "Odległość",
            "value": "~10 km"
          }
        ],
        "flows": [
          "GET"
        ]
      },
      {
        "title": "Pierwsze żądanie idzie do originu",
        "text": [
          "Edge nigdy nie widział <code>photo.jpg</code>, więc pobiera go z Wirginii, zatrzymuje kopię i przekazuje dalej. To CDN typu <b>pull</b>: wypełnia się na żądanie.",
          "Ten pierwszy klient wciąż czeka na długą podróż."
        ],
        "subs": {
          "edge": "photo.jpg w cache"
        },
        "metrics": [
          {
            "label": "Pierwsze żądanie",
            "value": "~195 ms"
          }
        ],
        "flows": [
          "GET",
          "miss",
          "zdjęcie",
          "zdjęcie"
        ]
      },
      {
        "title": "Każde kolejne żądanie zostaje lokalnie",
        "text": [
          "Następnym razem edge już ma zdjęcie i odpowiada od razu: <b>edge hit</b>.",
          "15 ms zamiast 180 ms. Dla strony z 30 zdjęciami to różnica między natychmiast a ślamazarnie."
        ],
        "takeaway": "Odległość to latencja: serwuj pliki z miasta, w którym jest użytkownik.",
        "metrics": [
          {
            "label": "Edge hit",
            "value": "15 ms"
          },
          {
            "label": "Origin",
            "value": "180 ms"
          }
        ],
        "flows": [
          "GET",
          "zdjęcie"
        ]
      },
      {
        "title": "Origin ledwo to zauważa",
        "text": [
          "Tysiące klientów w Limie dostają teraz zdjęcie z edge. Origin wysłał je raz.",
          "To <b>odciążenie</b> (offload) to druga wygrana: origin serwuje każdy plik mniej więcej raz na miasto, a nie raz na odwiedzającego."
        ],
        "takeaway": "CDN to cache na pliki, ustawiony blisko użytkowników: szybsze strony i spokojniejszy origin.",
        "metrics": [
          {
            "label": "Hity na edge",
            "value": "99%"
          },
          {
            "label": "Obciążenie originu",
            "value": "1 na plik"
          }
        ],
        "flows": [
          "GET",
          "GET",
          "zdjęcie",
          "zdjęcie"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Serwis z wideo dodaje CDN. Które żądanie wciąż jest wolne?",
        "options": [
          "Każde żądanie z daleka",
          "Pierwsze żądanie o wideo na każdym edge",
          "Żądania o popularne wideo",
          "Żadne: CDN przyspiesza każde żądanie"
        ],
        "why": "CDN typu pull wypełnia się na żądanie: pierwsze żądanie o plik na danym edge idzie do originu; kolejne są obsługiwane lokalnie."
      },
      {
        "q": "Która treść zyskuje najwięcej na CDN?",
        "options": [
          "Prywatne saldo bankowe użytkownika",
          "Zdjęcia produktów oglądane przez miliony",
          "Jednorazowe hasło"
        ],
        "why": "CDN błyszczy przy plikach, o które prosi wiele osób i które rzadko się zmieniają, jak obrazy, wideo i skrypty."
      }
    ]
  }
});
