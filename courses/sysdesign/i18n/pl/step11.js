// Polski: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-tinyurl": {
    "title": "Zaprojektuj TinyURL",
    "summary": "Zbuduj skracacz linków na 100 mln nowych linków miesięcznie: ID w base62, magazyn klucz-wartość, cache i właściwe przekierowanie.",
    "nodes": {
      "user": {
        "label": "Przeglądarka",
        "sub": "wkleja długi URL"
      },
      "api": {
        "label": "Usługa URL",
        "sub": "bezstanowa, 6 maszyn"
      },
      "est": {
        "label": "Obliczenia na serwetce",
        "sub": "≈ 40 zapisów/s · ≈ 4000 odczytów/s"
      },
      "ids": {
        "label": "Usługa ID",
        "sub": "bloki po 1000 ID"
      },
      "kv": {
        "label": "Magazyn klucz-wartość",
        "sub": "kod → długi URL"
      },
      "cache": {
        "label": "Cache",
        "sub": "gorące kody"
      }
    },
    "edges": {
      "u-a": "długi URL",
      "a-u": "krótki URL",
      "i-a": "zakres ID",
      "a-k": "put",
      "a-c": "get"
    },
    "steps": [
      {
        "title": "Najpierw wymagania i liczby",
        "text": [
          "Użytkownicy wklejają długi URL i dostają krótki; każdy, kto w niego kliknie, zostaje przekierowany. Spodziewaj się 100 mln nowych linków miesięcznie i 100 kliknięć na każdy utworzony link.",
          "To około 40 zapisów i 4000 odczytów na sekundę. System <b>read-heavy</b>: optymalizuj przekierowanie."
        ],
        "metrics": [
          {
            "label": "Nowe linki",
            "value": "100 mln / mies."
          },
          {
            "label": "Odczyt : zapis",
            "value": "100 : 1"
          }
        ],
        "flows": [
          "długi URL"
        ]
      },
      {
        "title": "Krótki kod z licznika",
        "text": [
          "Weź unikalną liczbę i zapisz ją w <b>base62</b> (0–9, a–z, A–Z). Siedem znaków daje 62⁷ ≈ 3,5 biliona kodów, dość na 2900 lat w tym tempie.",
          "Usługa ID daje każdemu serwerowi blok 1000 liczb, więc serwery nigdy się nie zderzają i rzadko pytają."
        ],
        "takeaway": "Licznik + base62: krótko, unikalnie, bez sprawdzania kolizji.",
        "subs": {
          "ids": "następny: 125 000 002 000"
        },
        "metrics": [
          {
            "label": "Przestrzeń kodów",
            "value": "3,5 biliona"
          }
        ],
        "flows": [
          "1000 ID"
        ],
        "callout": "125 000 001 234 → „2crtgwa”"
      },
      {
        "title": "Trzymaj kod → URL w magazynie klucz-wartość",
        "text": [
          "Każdy link to jedno wyszukanie po kluczu, bez joinów. <b>Magazyn klucz-wartość</b>, jak DynamoDB albo Cassandra, pasuje i łatwo shardować go po kodzie.",
          "Przy ~500 bajtach na wiersz rok linków to około 600 GB."
        ],
        "metrics": [
          {
            "label": "Dane / rok",
            "value": "≈ 600 GB"
          }
        ],
        "flows": [
          "2crtgwa",
          "tiny.ly/2crtgwa"
        ]
      },
      {
        "title": "Przekierowanie: 301 czy 302",
        "text": [
          "Kliknięcie wysyła <code>GET /2crtgwa</code>. Usługa wyszukuje URL i odpowiada przekierowaniem.",
          "<b>301</b> (stałe) jest cache'owane przez przeglądarki, co oszczędza obciążenie, ale ukrywa powtórne kliknięcia. <b>302</b> (tymczasowe) sprowadza z powrotem każde kliknięcie, czego chcesz dla analityki kliknięć."
        ],
        "subs": {
          "user": "klika link"
        },
        "labels": {
          "u-a": "klik",
          "a-u": "przekieruj",
          "a-k": "get"
        },
        "metrics": [
          {
            "label": "Odczyty",
            "value": "4000 / s"
          }
        ],
        "flows": [
          "GET /2crtgwa",
          "get",
          "302"
        ]
      },
      {
        "title": "Cache dla gorących linków",
        "text": [
          "Kilka linków dostaje większość kliknięć: viralowy post może zebrać miliony w godzinę. <b>Cache</b>, jak Redis, przed magazynem odpowiada na nie z pamięci.",
          "Najpierw sprawdź cache; przy missie czytaj z magazynu i wypełnij cache."
        ],
        "subs": {
          "cache": "20% kodów, 90% hitów"
        },
        "metrics": [
          {
            "label": "Hit rate cache",
            "value": "90%"
          },
          {
            "label": "Przekierowanie",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "hit",
          "miss"
        ]
      },
      {
        "title": "Cały projekt",
        "text": [
          "ID z licznika w base62, magazyn klucz-wartość, cache na gorące kody i 302 dla analityki. Każdy element skaluje się w poziomie osobno.",
          "Na rozmowie mów liczby na głos: to one uzasadniają każdy wybór."
        ],
        "takeaway": "Najpierw szacuj; system read-heavy żyje albo umiera przez swój cache.",
        "flows": [
          "klik",
          "hit",
          "302"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Marketing chce liczyć każde kliknięcie w każdy krótki link. Jaki status przekierowania powinna zwracać usługa?",
        "options": [
          "301, żeby przeglądarki je cache'owały",
          "302, żeby każde kliknięcie docierało do usługi",
          "200 z treścią strony",
          "404, dopóki link nie zostanie zweryfikowany"
        ],
        "why": "301 przeglądarka zapamiętuje, więc powtórne kliknięcia nigdy do ciebie nie docierają. 302 nie jest tak cache'owane, więc widzisz każde kliknięcie."
      },
      {
        "q": "Po co dawać każdemu serwerowi URL blok ID, zamiast pytać usługę ID przy każdym nowym linku?",
        "options": [
          "Bloki skracają kody",
          "Usuwa to jedno wywołanie sieciowe na link i zachowuje unikalność ID",
          "Pozwala dwóm serwerom bezpiecznie używać tego samego ID",
          "Bloków wymaga base62"
        ],
        "why": "Jedno żądanie kupuje 1000 unikalnych liczb. Serwery pracują lokalnie i nigdy się nie zderzają, nawet jeśli kilka liczb przepadnie przy awarii."
      }
    ]
  },
  "design-chat": {
    "title": "Zaprojektuj aplikację czatu",
    "summary": "Ana wysyła Benowi wiadomość, gdy Ben jest offline: gatewaye, magazyn wiadomości, obecność, powiadomienia push i potwierdzenia.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "telefon, online"
      },
      "gwa": {
        "label": "Gateway A",
        "sub": "socket Any"
      },
      "chat": {
        "label": "Usługa czatu",
        "sub": "porządkuje i zapisuje"
      },
      "store": {
        "label": "Magazyn wiadomości",
        "sub": "wg rozmowy"
      },
      "pres": {
        "label": "Obecność",
        "sub": "użytkownik → gateway"
      },
      "ben": {
        "label": "Ben",
        "sub": "telefon, offline"
      },
      "push": {
        "label": "Usługa push",
        "sub": "APNs / FCM"
      },
      "gwb": {
        "label": "Gateway B",
        "sub": "socket Bena"
      }
    },
    "edges": {
      "a-g": "WebSocket",
      "g-c": "wyślij",
      "c-s": "dopisz",
      "c-p": "gdzie jest Ben?",
      "c-n": "powiadom",
      "n-b": "baner",
      "c-g": "dostarcz",
      "g-b": "WebSocket"
    },
    "steps": [
      {
        "title": "Każdy telefon trzyma otwarty socket",
        "text": [
          "Aplikacja Any otwiera WebSocket do <b>gatewaya</b>, serwera, którego jedynym zadaniem jest trzymanie połączeń. Przy 50 mln użytkowników online i ~50k socketów na maszynę to około 1000 gatewayów.",
          "Ana pisze „Kolacja o 8?” i wysyła."
        ],
        "metrics": [
          {
            "label": "Online",
            "value": "50 mln"
          },
          {
            "label": "Gatewaye",
            "value": "≈ 1000"
          }
        ],
        "flows": [
          "Kolacja o 8?",
          "wiad."
        ]
      },
      {
        "title": "Zapisz ją przed czymkolwiek innym",
        "text": [
          "Usługa czatu nadaje wiadomości <b>numer sekwencyjny</b> w obrębie rozmowy i dopisuje ją do magazynu wiadomości, partycjonowanego po id rozmowy.",
          "Dopiero wtedy Ana widzi jeden ptaszek: wysłano. Wiadomość nie może już zginąć."
        ],
        "subs": {
          "store": "Ana–Ben: seq 812"
        },
        "metrics": [
          {
            "label": "Wiadomości / dzień",
            "value": "20 mld"
          }
        ],
        "flows": [
          "seq 812",
          "✓ wysłano",
          "✓"
        ]
      },
      {
        "title": "Gdzie jest teraz Ben?",
        "text": [
          "Usługa <b>obecności</b> (presence) trzyma mapę od każdego użytkownika do gatewaya z jego socketem, odświeżaną heartbeatami co 30 s.",
          "O Benie mówi: brak socketu, ostatnio widziany 9:41."
        ],
        "subs": {
          "pres": "Ben: nieobecny od 9:41"
        },
        "flows": [
          "Ben?",
          "offline"
        ]
      },
      {
        "title": "Offline: powiadom, nie porzucaj",
        "text": [
          "Wiadomość czeka w magazynie jako niedostarczona. Usługa czatu prosi <b>usługę push</b> Apple'a albo Google'a o pokazanie banera na telefonie Bena.",
          "Push to tylko szturchnięcie; źródłem prawdy jest magazyn."
        ],
        "takeaway": "Najpierw zapis, potem push.",
        "flows": [
          "powiadom",
          "Ana: Kolacja…"
        ]
      },
      {
        "title": "Ben wchodzi online i się synchronizuje",
        "text": [
          "Ben otwiera aplikację. Jego telefon łączy się z gatewayem B i zgłasza ostatni numer sekwencyjny, jaki ma: 811.",
          "Usługa czatu wysyła z magazynu wszystko po 811, a Ana dostaje drugi ptaszek: <b>dostarczono</b>."
        ],
        "subs": {
          "ben": "telefon, online",
          "pres": "Ben: gateway B"
        },
        "flows": [
          "od 811",
          "seq 812",
          "seq 812",
          "✓✓"
        ]
      },
      {
        "title": "Potwierdzenia odczytu wracają",
        "text": [
          "Gdy Ben otwiera rozmowę, jego aplikacja wysyła <b>potwierdzenie odczytu</b>: „przeczytane do 812”. Leci tą samą ścieżką w drugą stronę, a ptaszki Any robią się niebieskie.",
          "Potwierdzenia to też malutkie wiadomości, zapisywane i dostarczane tak samo."
        ],
        "subs": {
          "ana": "widzi ✓✓ przeczytane"
        },
        "flows": [
          "przeczyt. 812",
          "przeczyt.",
          "przeczyt.",
          "przeczyt."
        ]
      },
      {
        "title": "Cały projekt",
        "text": [
          "Gatewaye trzymają sockety, usługa czatu porządkuje i zapisuje, obecność wie, kto gdzie jest, push budzi telefony offline, a numery sekwencyjne pozwalają każdemu urządzeniu nadrobić.",
          "Każda część skaluje się osobno: gatewaye wg połączeń, magazyn wg rozmów."
        ],
        "takeaway": "Trwały magazyn + numery sekwencyjne = nic nie ginie, nic nie jest poza kolejnością.",
        "flows": [
          "wiad.",
          "wiad.",
          "wiad.",
          "wiad."
        ]
      }
    ],
    "quiz": [
      {
        "q": "Telefon Bena był offline przez dzień. Jak dostaje każdą przegapioną wiadomość w kolejności?",
        "options": [
          "Usługa push odtwarza wszystkie powiadomienia",
          "Wysyła swój ostatni numer sekwencyjny i pobiera z magazynu wszystko po nim",
          "Gateway B buforował wiadomości w pamięci",
          "Telefon Any wysyła je ponownie, gdy Ben wejdzie online"
        ],
        "why": "Numery sekwencyjne w obrębie rozmowy zamieniają nadrabianie w „daj mi wszystko po N” z trwałego magazynu."
      },
      {
        "q": "Kiedy Ana powinna zobaczyć pojedynczy ptaszek „wysłano”?",
        "options": [
          "Gdy jej telefon przekaże wiadomość do gatewaya",
          "Po zapisaniu wiadomości w magazynie wiadomości",
          "Gdy telefon Bena ją odbierze",
          "Gdy pokaże się powiadomienie push"
        ],
        "why": "Wysłano znaczy trwale: gdy jest w magazynie, przetrwa awarie i zostanie dostarczona. Dostarczono i przeczytano przychodzą później."
      }
    ]
  },
  "design-news-feed": {
    "title": "Zaprojektuj news feed",
    "summary": "Sara wrzuca zdjęcie, a jej 300 obserwujących widzi je w ciągu sekund: usługa postów, kolejka, workery fan-out, cache feedów i ranking.",
    "nodes": {
      "sara": {
        "label": "Sara",
        "sub": "300 obserwujących"
      },
      "post": {
        "label": "Usługa postów",
        "sub": "zapisuje wiersz posta"
      },
      "blob": {
        "label": "Object storage",
        "sub": "zdjęcie + CDN"
      },
      "queue": {
        "label": "Kolejka",
        "sub": "zdarzenia o postach"
      },
      "work": {
        "label": "Workery fan-out",
        "sub": "szukają obserwujących"
      },
      "cache": {
        "label": "Cache feedów",
        "sub": "id postów na osobę"
      },
      "feed": {
        "label": "Usługa feedu",
        "sub": "czyta, rankuje"
      },
      "leo": {
        "label": "Leo",
        "sub": "obserwujący"
      }
    },
    "edges": {
      "s-p": "zdjęcie",
      "p-b": "upload",
      "p-q": "nowy post",
      "q-w": "zdarzenie",
      "w-c": "wypchnij id",
      "c-f": "id",
      "f-l": "feed"
    },
    "steps": [
      {
        "title": "Sara wrzuca zdjęcie",
        "text": [
          "Sara udostępnia zdjęcie 3 MB z podpisem. Jej 300 obserwujących, wśród nich Leo, powinno zobaczyć je w feedach w ciągu kilku sekund.",
          "<b>Usługa postów</b> zapisuje post: autor, podpis, czas. Zacznij od tego i rozbudowuj projekt kawałek po kawałku."
        ],
        "metrics": [
          {
            "label": "Obserwujący",
            "value": "300"
          },
          {
            "label": "Cel",
            "value": "< 5 s"
          }
        ],
        "flows": [
          "post"
        ]
      },
      {
        "title": "Zdjęcia idą do object storage",
        "text": [
          "Obraz 3 MB nie należy do bazy. Idzie do <b>object storage</b>, jak S3, serwowany przez CDN; wiersz posta trzyma tylko jego URL.",
          "Baza zostaje mała i szybka, a obraz ładuje się z serwera blisko każdego czytelnika."
        ],
        "subs": {
          "post": "podpis + URL zdjęcia"
        },
        "metrics": [
          {
            "label": "Wiersz posta",
            "value": "≈ 1 KB"
          }
        ],
        "flows": [
          "3 MB"
        ]
      },
      {
        "title": "Odpowiedz Sarze teraz, fan-out później",
        "text": [
          "Aktualizacja 300 feedów przed odpowiedzią kazałaby Sarze czekać. Zamiast tego usługa postów wrzuca zdarzenie „nowy post” do <b>kolejki</b> i od razu wraca.",
          "Sara widzi „Opublikowano” po 80 ms; wolna część dzieje się w tle."
        ],
        "takeaway": "W żądaniu rób minimum; resztę wrzuć do kolejki.",
        "metrics": [
          {
            "label": "Sara czeka",
            "value": "80 ms"
          }
        ],
        "flows": [
          "post 9001",
          "Opublikowano"
        ]
      },
      {
        "title": "Workery znajdują obserwujących",
        "text": [
          "<b>Workery fan-out</b> pobierają zdarzenia z kolejki. Dla posta 9001 ładują listę obserwujących Sary z grafu społecznego: 300 id użytkowników.",
          "Dodawaj workery, gdy kolejka rośnie; każde zdarzenie jest niezależne."
        ],
        "subs": {
          "work": "300 id obserwujących"
        },
        "flows": [
          "post 9001"
        ]
      },
      {
        "title": "Wpchnij do każdego feedu",
        "text": [
          "Workery dopisują id posta 9001 na początek listy każdego obserwującego w <b>cache feedów</b>, czyli liście Redis na użytkownika, przyciętej do 800 najnowszych id.",
          "Trzysta małych zapisów zajmuje łącznie około 2 sekund."
        ],
        "subs": {
          "cache": "Leo: [9001, 8996, …]"
        },
        "metrics": [
          {
            "label": "Zapisy",
            "value": "300"
          },
          {
            "label": "We wszystkich feedach",
            "value": "≈ 2 s"
          }
        ],
        "flows": [
          "9001"
        ]
      },
      {
        "title": "Leo otwiera aplikację: odczyt i ranking",
        "text": [
          "<b>Usługa feedu</b> czyta listę id Leo, ładuje te posty i URL-e zdjęć, a potem je rankuje: świeże, bliscy znajomi, duża szansa na interakcję.",
          "Zdjęcie Sary ląduje blisko góry feedu Leo."
        ],
        "subs": {
          "leo": "widzi zdjęcie"
        },
        "metrics": [
          {
            "label": "Ładowanie feedu",
            "value": "≈ 60 ms"
          }
        ],
        "flows": [
          "GET /feed",
          "50 id",
          "posortowane"
        ]
      },
      {
        "title": "Cały projekt",
        "text": [
          "Ścieżka zapisu: usługa postów, object storage, kolejka, workery fan-out, cache feedów. Ścieżka odczytu: cache feedów, usługa feedu, ranking.",
          "Każda ścieżka skaluje się osobno, a celebryci przechodzą na scalanie przy odczycie, jak w lekcji o fan-out."
        ],
        "takeaway": "Podziel feed na ścieżkę zapisu i ścieżkę odczytu; łączy je kolejka.",
        "flows": [
          "zdarzenie",
          "zdarzenie",
          "id",
          "id",
          "feed"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Workery fan-out zostają 10 minut w tyle podczas dużego wydarzenia. Co robisz najpierw?",
        "options": [
          "Każesz usłudze postów samej aktualizować feedy",
          "Dodajesz więcej workerów fan-out czytających kolejkę",
          "Wyrzucasz cache feedów i odpytujesz bazę przy odczycie",
          "Zabraniasz użytkownikom wrzucać zdjęć"
        ],
        "why": "Kolejka wchłania skoki, a zdarzenia są niezależne, więc więcej konsumentów opróżni ją szybciej bez dotykania ścieżki postów."
      },
      {
        "q": "Dlaczego wiersz posta trzyma URL zdjęcia zamiast samego obrazu?",
        "options": [
          "Bazy nie umieją trzymać danych binarnych",
          "Duże bloby rozdymają bazę; object storage z CDN serwuje je taniej i bliżej",
          "URL-e są szyfrowane",
          "Obrazy zepsułyby ranking"
        ],
        "why": "Trzymaj bazę małą i gorącą. Masowe bajty należą do object storage, cache'owane na brzegu przez CDN."
      }
    ]
  },
  "design-typeahead": {
    "title": "Zaprojektuj typeahead",
    "summary": "Wpisanie „sys” musi zwrócić 5 podpowiedzi w mniej niż 50 ms: trie z policzonymi z góry listami top 5, cache i cogodzinna przebudowa z logów zapytań.",
    "nodes": {
      "user": {
        "label": "Pole wyszukiwania",
        "sub": "wpisano „sys”"
      },
      "api": {
        "label": "Usługa podpowiedzi",
        "sub": "≈ 100k req/s"
      },
      "c1": {
        "label": "s"
      },
      "c2": {
        "label": "sy"
      },
      "c3": {
        "label": "sys"
      },
      "cache": {
        "label": "Cache",
        "sub": "gorące prefiksy"
      },
      "logs": {
        "label": "Logi zapytań",
        "sub": "każde wyszukanie"
      },
      "build": {
        "label": "Budowniczy trie",
        "sub": "batch, co godzinę"
      }
    },
    "edges": {
      "u-a": "klawisz",
      "1-2": "y",
      "2-3": "s",
      "a-c": "get „sys”",
      "a-l": "wyszukano",
      "l-b": "liczniki",
      "b-t": "nowe trie"
    },
    "groups": {
      "trie": "trie w pamięci"
    },
    "steps": [
      {
        "title": "Pięć podpowiedzi na naciśnięcie klawisza",
        "text": [
          "Każde naciśnięcie klawisza wysyła bieżący prefiks. Wpisanie „sys” musi pokazać 5 podpowiedzi w mniej niż 50 ms, inaczej czuć lag.",
          "W szczycie to około <b>100k żądań na sekundę</b>, prawie same odczyty. Zapisy (nowe popularne zapytania) mogą spóźniać się o godzinę."
        ],
        "metrics": [
          {
            "label": "Budżet",
            "value": "< 50 ms"
          },
          {
            "label": "Szczyt",
            "value": "100k req/s"
          }
        ],
        "flows": [
          "s",
          "sy",
          "sys"
        ]
      },
      {
        "title": "Trie: jeden węzeł na prefiks",
        "text": [
          "<b>Trie</b> przechowuje napisy według znaków: od korzenia idź po „s”, potem „y”, potem „s”. Każdy węzeł odpowiada jednemu prefiksowi.",
          "Przejście trzech znaków zajmuje trzy kroki, niezależnie od tego, ile milionów zapytań jest przechowywanych."
        ],
        "flows": [
          "s",
          "y",
          "s"
        ]
      },
      {
        "title": "Trzymaj odpowiedź w węźle",
        "text": [
          "Przeszukiwanie całego poddrzewa pod „sys” byłoby wolne. Zamiast tego każdy węzeł trzyma swoje <b>top 5</b> najpopularniejszych dopełnień, policzonych z góry.",
          "Odpowiedź to teraz: dojdź do węzła, zwróć jego listę."
        ],
        "takeaway": "Licz odpowiedź z góry; nie szukaj w czasie żądania.",
        "metrics": [
          {
            "label": "Wyszukanie",
            "value": "≈ 1 ms"
          }
        ],
        "flows": [
          "top 5"
        ],
        "callout": "system design · sysadmin · system of a down · sys32 · systemctl"
      },
      {
        "title": "Cache dla gorących prefiksów",
        "text": [
          "Krótkie prefiksy, jak „s” albo „sys”, wpisują miliony ludzi. <b>Cache</b> z przodu odpowiada na nie bez dotykania trie, a przeglądarki mogą trzymać wynik przez godzinę.",
          "Samo trie jest replikowane na wielu serwerach."
        ],
        "metrics": [
          {
            "label": "Cache hity",
            "value": "85%"
          },
          {
            "label": "p99",
            "value": "20 ms"
          }
        ],
        "flows": [
          "sys"
        ]
      },
      {
        "title": "Loguj, czego ludzie szukają",
        "text": [
          "Każde zakończone wyszukanie jest dopisywane do <b>logów zapytań</b>. Popularność bierze się z tych liczników, nie z naciśnięć klawiszy.",
          "Logowanie jest typu fire-and-forget, więc nigdy nie spowalnia odpowiedzi."
        ],
        "subs": {
          "logs": "2 mld wyszukań / dzień"
        },
        "flows": [
          "system design"
        ]
      },
      {
        "title": "Przebudowuj wsadowo, podmieniaj atomowo",
        "text": [
          "Co godzinę <b>job wsadowy</b> agreguje logi, przebudowuje trie ze świeżymi listami top 5, a serwery w jednym kroku przełączają się na nową kopię.",
          "Aktualizowanie liczników na żywo przy każdym wyszukaniu zamieniłoby strukturę tylko do odczytu w gorący punkt zapisów."
        ],
        "metrics": [
          {
            "label": "Świeżość",
            "value": "≤ 1 h"
          }
        ],
        "flows": [
          "liczniki",
          "trie v2"
        ]
      },
      {
        "title": "Cały projekt",
        "text": [
          "Ścieżka odczytu: cache, potem trie w pamięci, którego węzły trzymają policzone z góry listy top 5. Ścieżka zapisu: logi, cogodzinna agregacja, przebudowa i podmiana.",
          "Szybkie odczyty kupujesz lekko nieaktualnymi podpowiedziami; tutaj to dobra wymiana."
        ],
        "takeaway": "Typeahead = odpowiedzi policzone z góry, serwowane z pamięci, odświeżane wsadowo.",
        "flows": [
          "sys",
          "hit",
          "top 5"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Hasło z pilnych wiadomości zaczyna być na topie. Przy cogodzinnych przebudowach kiedy pojawi się w podpowiedziach?",
        "options": [
          "Przy następnym naciśnięciu klawisza",
          "Po następnej przebudowie, do godziny później",
          "Nigdy, trie nie może się zmieniać",
          "Dopiero po ręcznym wyczyszczeniu cache"
        ],
        "why": "Aktualizacje wsadowe wymieniają świeżość na szybkie, proste odczyty. Zespoły, które potrzebują minut, dodają małą warstwę czasu rzeczywistego dla trendów."
      },
      {
        "q": "Po co trzymać top 5 dopełnień w każdym węźle trie?",
        "options": [
          "Żeby oszczędzić pamięć",
          "Żeby żądanie nigdy nie musiało skanować poddrzewa pod prefiksem",
          "Bo węzeł trie może mieć tylko 5 dzieci",
          "Żeby przebudowy były szybsze"
        ],
        "why": "Skanowanie wszystkich dopełnień krótkiego prefiksu mogłoby dotknąć milionów węzłów. Lista policzona z góry zamienia każde żądanie w krótki spacer plus odczyt."
      }
    ]
  }
});
