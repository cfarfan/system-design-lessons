// Polski: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "range-vs-hash": {
    "title": "Sharding po zakresie vs po hashu",
    "summary": "Podział użytkowników po zakresach id trzyma sąsiadów razem, ale wysyła każdą nową rejestrację do ostatniego shardu; hashowanie id rozkłada je równo.",
    "nodes": {
      "app": {
        "label": "Aplikacja",
        "sub": "100 mln użytkowników"
      },
      "router": {
        "label": "Router shardów",
        "sub": "podział po zakresie id"
      },
      "s1": {
        "label": "Shard 1",
        "sub": "id 0–25 mln"
      },
      "s2": {
        "label": "Shard 2",
        "sub": "id 25–50 mln"
      },
      "s3": {
        "label": "Shard 3",
        "sub": "id 50–75 mln"
      },
      "s4": {
        "label": "Shard 4",
        "sub": "id 75 mln+ (najnowsze)"
      }
    },
    "edges": {
      "a-r": "po id"
    },
    "steps": [
      {
        "title": "Za duże na jedną maszynę",
        "text": [
          "Aplikacja społecznościowa ma 100 milionów użytkowników, więcej niż jedna baza może przechować i obsłużyć. Więc dzielisz tabelę na cztery części, każdą na osobnej maszynie.",
          "Każda część to <b>shard</b>. Mały router decyduje, który shard trzyma którego użytkownika."
        ],
        "metrics": [
          {
            "label": "Użytkownicy",
            "value": "100 mln"
          },
          {
            "label": "Shardy",
            "value": "4"
          }
        ],
        "flows": [
          "user 42",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Sharding po zakresie: sąsiedzi zostają razem",
        "text": [
          "Pierwszy pomysł: daj każdemu shardowi wycinek id, 0–25 mln, 25–50 mln i tak dalej. To <b>range sharding</b>.",
          "Zapytanie o „użytkowników od 1000 do 2000” dotyka tylko jednego shardu, co jest świetne dla skanów i raportów."
        ],
        "metrics": [
          {
            "label": "Pytane shardy",
            "value": "1"
          }
        ],
        "flows": [
          "id 1k–2k",
          "id 1k–2k"
        ]
      },
      {
        "title": "Pułapka: każdy nowy użytkownik ląduje na ostatnim shardzie",
        "text": [
          "Id rosną z czasem rejestracji, więc każdy nowy użytkownik dostaje id powyżej 75 mln. Wszystkie rejestracje, i stojące za nimi aktywne nowe konta, trafiają w shard 4.",
          "Jeden shard płonie, a trzy stoją bezczynnie: to <b>hot spot</b>."
        ],
        "subs": {
          "s1": "id 0–25 mln · cisza",
          "s2": "id 25–50 mln · cisza",
          "s3": "id 50–75 mln · cisza",
          "s4": "wszystkie nowe konta"
        },
        "metrics": [
          {
            "label": "Zapisy na shard 4",
            "value": "100%"
          }
        ],
        "flows": [
          "rejestracje",
          "nowe id"
        ]
      },
      {
        "title": "Sharding po hashu: wymieszaj, potem podziel",
        "text": [
          "Zamiast tego router przepuszcza id przez funkcję hashującą i bierze wynik mod 4. Id 100 mln i 100 mln+1 lądują na niezwiązanych shardach.",
          "Ten <b>hash sharding</b> rozkłada nowe rejestracje równo, więc żaden shard się nie przegrzewa."
        ],
        "takeaway": "Hashowanie zrywa związek między kolejnością kluczy a shardem, więc obciążenie rozkłada się równo.",
        "subs": {
          "router": "hash(id) mod 4",
          "s1": "≈ 25% użytkowników",
          "s2": "≈ 25% użytkowników",
          "s3": "≈ 25% użytkowników",
          "s4": "≈ 25% użytkowników"
        },
        "metrics": [
          {
            "label": "Zapisy na shard",
            "value": "≈ 25%"
          }
        ],
        "flows": [
          "rejestracje",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Cena: zapytania o zakres pytają wszystkich",
        "text": [
          "Teraz „użytkownicy od 1000 do 2000” są rozrzuceni po wszystkich czterech shardach. Router musi zapytać każdy i scalić odpowiedzi: to zapytanie <b>scatter-gather</b>.",
          "Wybierz zakresy, gdy często skanujesz zakresy; hash, gdy najważniejsze jest równe obciążenie."
        ],
        "takeaway": "Zakres trzyma sąsiadów razem; hash trzyma równe obciążenie. Rzadko masz jedno i drugie.",
        "metrics": [
          {
            "label": "Pytane shardy",
            "value": "4"
          }
        ],
        "flows": [
          "id 1k–2k",
          null,
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Aplikacja dzieli na shardy odczyty czujników po zakresie timestampów. Co najpewniej pójdzie źle?",
        "options": [
          "Stare odczyty zginą",
          "Wszystkie bieżące zapisy idą do shardu z „teraz”, robiąc z niego hot spot",
          "Zapytania o jeden dzień będą potrzebować każdego shardu",
          "Hashowanie będzie za wolne"
        ],
        "why": "Czas płynie tylko do przodu, więc przy range sharding każdy nowy odczyt ląduje w najnowszym zakresie na jednym shardzie."
      },
      {
        "q": "Shardujesz zamówienia po hashu order_id. Które zapytanie staje się drogie?",
        "options": [
          "Pobierz zamówienie #8812",
          "Wszystkie zamówienia z id między 5000 a 6000",
          "Wstaw nowe zamówienie"
        ],
        "why": "Hashowanie rozrzuca sąsiednie id po shardach, więc zapytanie o zakres musi zapytać każdy shard i scalić wyniki."
      }
    ]
  },
  "consistent-hashing": {
    "title": "Consistent hashing",
    "summary": "Rozbudowa klastra cache z 4 do 5 węzłów przenosi około 80% kluczy przy hash mod N, ale tylko około 20%, gdy klucze i węzły siedzą na pierścieniu.",
    "nodes": {
      "keys": {
        "label": "Klucze",
        "sub": "100 mln elementów w cache"
      },
      "how": {
        "label": "Reguła pierścienia",
        "sub": "zahashuj klucz na punkt, idź zgodnie z zegarem do węzła"
      },
      "router": {
        "label": "Router",
        "sub": "hash(key) mod 4",
        "tag": "router"
      },
      "A": {
        "label": "Węzeł A",
        "sub": "25% kluczy"
      },
      "B": {
        "label": "Węzeł B",
        "sub": "25% kluczy"
      },
      "C": {
        "label": "Węzeł C",
        "sub": "25% kluczy"
      },
      "D": {
        "label": "Węzeł D",
        "sub": "25% kluczy"
      },
      "E": {
        "label": "Węzeł E",
        "sub": "nowy"
      },
      "E2": {
        "label": "Węzeł E",
        "sub": "nowy"
      },
      "cmp": {
        "label": "Dodanie 5. węzła",
        "sub": "mod N: ~80% · pierścień: ~20%"
      }
    },
    "edges": {
      "k-r": "klucz 7"
    },
    "steps": [
      {
        "title": "Oczywisty sposób: hash mod N",
        "text": [
          "Klaster cache ma 4 węzły. Żeby znaleźć węzeł klucza, zahashuj klucz i weź resztę z dzielenia: <b>hash mod N</b>.",
          "Klucz 7 → 7 mod 4 = 3 → węzeł D. Prosto, szybko i równo."
        ],
        "metrics": [
          {
            "label": "Węzły",
            "value": "4"
          }
        ],
        "flows": [
          "klucz 7",
          "klucz 7"
        ]
      },
      {
        "title": "Dodaj jeden węzeł, a prawie wszystko się przenosi",
        "text": [
          "Ruch rośnie, więc dodajesz węzeł E. Teraz jest mod 5, a klucz 7 → 7 mod 5 = 2 → inny węzeł. To samo dzieje się z większością kluczy.",
          "Około 80% kluczy <b>przetasowuje się</b> naraz: cache nagle jest prawie pusty, a cios bierze baza danych."
        ],
        "subs": {
          "router": "hash(key) mod 5"
        },
        "metrics": [
          {
            "label": "Przeniesione klucze",
            "value": "~80%"
          },
          {
            "label": "Hit rate cache",
            "value": "się wali"
          }
        ],
        "flows": [
          "przeniesione",
          null,
          null,
          null,
          null
        ],
        "callout": "klucz 7: mod 4 → D, mod 5 → C"
      },
      {
        "title": "Połóż klucze i węzły na pierścieniu",
        "text": [
          "Zacznij od nowa z 4 węzłami. Zahashuj każdy węzeł na punkt na okręgu i zahashuj każdy klucz na ten sam okrąg.",
          "Klucz należy do pierwszego węzła zgodnie z ruchem zegara od swojego punktu. Ten okrąg to <b>hash ring</b>; każdy węzeł posiada łuk tuż przed sobą."
        ],
        "subs": {
          "A": "ma łuk D→A",
          "B": "ma łuk A→B",
          "C": "ma łuk B→C",
          "D": "ma łuk C→D"
        },
        "metrics": [
          {
            "label": "Węzły",
            "value": "4"
          }
        ],
        "flows": [
          "klucz 7",
          "klucz 12"
        ]
      },
      {
        "title": "Dodaj węzeł E: tylko jeden łuk zmienia właściciela",
        "text": [
          "Węzeł E ląduje między A i B. Klucze na łuku od A do E zatrzymują się teraz na E, zamiast iść dalej do B.",
          "Każdy inny klucz zostaje, gdzie był. Przenosi się tylko około 1/N kluczy, wszystkie od jednego <b>sąsiada</b>."
        ],
        "takeaway": "Na pierścieniu dodanie węzła przenosi tylko klucze jednego łuku.",
        "subs": {
          "E2": "przejął łuk A→E",
          "B": "ma łuk E→B"
        },
        "metrics": [
          {
            "label": "Przeniesione klucze",
            "value": "~20%"
          },
          {
            "label": "Dotknięte węzły",
            "value": "2 z 5"
          }
        ],
        "flows": [
          "klucz 12",
          "inne"
        ]
      },
      {
        "title": "Wygładzanie pierścienia wirtualnymi węzłami",
        "text": [
          "Przy niewielu węzłach łuki mogą być nierówne. Prawdziwe systemy stawiają każdą maszynę w 100+ punktach pierścienia, zwanych <b>wirtualnymi węzłami</b>, więc każda maszyna dostaje uczciwą, równo rozłożoną część.",
          "Cache, jak klienty Memcached, i bazy, jak Cassandra i DynamoDB, używają tego pierścienia."
        ],
        "takeaway": "Consistent hashing pozwala klastrowi rosnąć albo maleć, a większość kluczy zostaje na miejscu.",
        "subs": {
          "A": "~20% kluczy",
          "B": "~20% kluczy",
          "C": "~20% kluczy",
          "D": "~20% kluczy",
          "E2": "~20% kluczy"
        },
        "metrics": [
          {
            "label": "mod N",
            "value": "~80% się rusza"
          },
          {
            "label": "Pierścień",
            "value": "~20% się rusza"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Pierścień ma 10 węzłów, a ty dodajesz 11. Jaka mniej więcej część kluczy się przenosi?",
        "options": [
          "Około 9%",
          "Około 50%",
          "Około 90%",
          "Żadna"
        ],
        "why": "Przenoszą się tylko klucze z łuku nowego węzła, około 1/11 wszystkich kluczy (≈ 9%)."
      },
      {
        "q": "Dlaczego hash mod N to kiepski wybór dla klastra cache, który często rośnie?",
        "options": [
          "Hashowanie jest za wolne dla cache",
          "Zmiana N przemapowuje większość kluczy, więc cache naraz nie trafia prawie w nic",
          "Nie obsługuje więcej niż 4 węzłów"
        ],
        "why": "Przy mod N klucz zachowuje węzeł po zmianie N tylko przypadkiem; masowe missy zalewają wtedy bazę danych."
      }
    ]
  },
  "hot-keys": {
    "title": "Gorące klucze",
    "summary": "Post celebryty ściąga 50 000 odczytów na sekundę na jeden shard, który daje radę 10 000; cache klucza albo podział na pod-klucze rozkłada ciepło.",
    "nodes": {
      "fans": {
        "label": "Fani",
        "sub": "50k odczytów/s"
      },
      "app": {
        "label": "Serwery aplikacji",
        "sub": "hash(key) → shard"
      },
      "cache": {
        "label": "Cache",
        "sub": "post:777 w pamięci"
      },
      "more": {
        "label": "+ shardy 4–10",
        "sub": "to samo"
      },
      "s1": {
        "label": "Shard 1",
        "sub": "2k odczytów/s"
      },
      "s2": {
        "label": "Shard 2",
        "sub": "trzyma post:777"
      },
      "s3": {
        "label": "Shard 3",
        "sub": "2k odczytów/s"
      }
    },
    "edges": {
      "f-a": "GET"
    },
    "steps": [
      {
        "title": "Jeden post, jeden shard, 50 000 czytelników",
        "text": [
          "Gwiazda pop wrzuca zdjęcie. Aplikacja każdego fana prosi o <code>post:777</code>, 50 000 razy na sekundę.",
          "Hashowanie wysyła ten jeden klucz do jednego shardu, który wyrabia maksymalnie 10 000 odczytów na sekundę. Jeden tak popularny klucz to <b>hot key</b>."
        ],
        "metrics": [
          {
            "label": "Odczyty na shard 2",
            "value": "50k / s"
          },
          {
            "label": "Limit shardu",
            "value": "10k / s"
          }
        ],
        "flows": [
          "post:777",
          "50k/s"
        ]
      },
      {
        "title": "Więcej shardów nie pomoże",
        "text": [
          "Shardy 1 i 3 prawie nic nie robią przy 2000 odczytów na sekundę. Średnio obciążenie jest w porządku; po prostu piętrzy się na jednym kluczu.",
          "Ta <b>nierównowaga</b> (skew) to powód, dla którego dodawanie shardów nie pomaga: ten sam klucz wciąż hashuje się w jedno miejsce."
        ],
        "subs": {
          "s2": "post:777 · 50k odczytów/s"
        },
        "metrics": [
          {
            "label": "Shard 2",
            "value": "500%"
          },
          {
            "label": "Shardy 1, 3",
            "value": "20%"
          }
        ],
        "flows": [
          "post:777",
          null,
          null
        ]
      },
      {
        "title": "Poprawka 1: cache gorącego klucza",
        "text": [
          "Trzymaj <code>post:777</code> w cache w pamięci obok serwerów aplikacji. Prawie każdy odczyt dostaje tam odpowiedź i nigdy nie dociera do shardu.",
          "Dla gorącego klucza z przewagą odczytów <b>cache</b> to pierwsza i najtańsza poprawka."
        ],
        "takeaway": "Wchłoń gorący odczyt w cache, zanim dotrze do bazy.",
        "subs": {
          "s2": "post:777 · 500 odczytów/s"
        },
        "metrics": [
          {
            "label": "Cache hity",
            "value": "99%"
          },
          {
            "label": "Shard 2",
            "value": "500 / s"
          }
        ],
        "flows": [
          "99% hitów",
          "missy"
        ]
      },
      {
        "title": "Poprawka 2: podziel klucz na pod-klucze",
        "text": [
          "Albo trzymaj dziesięć kopii: od <code>post:777#0</code> do <code>post:777#9</code>. Hashowanie rozkłada je na dziesięć shardów, a każdy odczyt wybiera losową kopię.",
          "Przy takim <b>podziale klucza</b> każdy shard obsługuje około 5000 odczytów na sekundę. Zapisy muszą teraz aktualizować wszystkie dziesięć kopii."
        ],
        "subs": {
          "s1": "post:777#3 · 5k/s",
          "s2": "post:777#0 · 5k/s",
          "s3": "post:777#7 · 5k/s"
        },
        "metrics": [
          {
            "label": "Na shard",
            "value": "5k / s"
          },
          {
            "label": "Kopie",
            "value": "10"
          }
        ],
        "flows": [
          "#3",
          "#0",
          "#7"
        ]
      },
      {
        "title": "Podział naprawia też gorące zapisy",
        "text": [
          "Lajki pod postem przychodzą z prędkością 30 000 na sekundę; cache nie wchłonie zapisów. Podziel licznik na dziesięć pod-liczników, dodawaj każdy lajk do losowego i sumuj je przy odczycie.",
          "Używaj cache na gorące odczyty i <b>pod-kluczy</b> na gorące zapisy."
        ],
        "takeaway": "Jeden słynny klucz pokona każdą funkcję hashującą; daj go do cache albo podziel.",
        "subs": {
          "fans": "30k lajków/s",
          "s1": "likes#3 · 3k/s",
          "s2": "likes#0 · 3k/s",
          "s3": "likes#7 · 3k/s"
        },
        "labels": {
          "f-a": "lajki"
        },
        "metrics": [
          {
            "label": "Zapisy na shard",
            "value": "3k / s"
          }
        ],
        "flows": [
          "+1 lajk",
          "+1",
          "+1",
          "+1"
        ],
        "callout": "lajki = suma 10 pod-liczników"
      }
    ],
    "quiz": [
      {
        "q": "Flash sale wysyła 80 000 odczytów/s na jeden klucz produktu w shardowanej bazie. Co spróbujesz najpierw?",
        "options": [
          "Dodać więcej shardów",
          "Wrzucić produkt do cache w pamięci przed bazą",
          "Przejść z hash na range sharding",
          "Powiększyć dysk shardu"
        ],
        "why": "Więcej shardów nie pomoże jednemu kluczowi; cache tanio wchłania powtarzane odczyty tej samej wartości."
      },
      {
        "q": "Licznik wyświetleń jednego viralowego wideo dostaje 40 000 inkrementacji na sekundę. Dlaczego cache tego nie naprawi?",
        "options": [
          "Cache nie umie trzymać liczb",
          "Obciążenie to zapisy; każda inkrementacja i tak musi zostać zapisana, więc podziel licznik na pod-klucze",
          "Wideo jest za duże na cache"
        ],
        "why": "Cache pomaga odczytom. Gorące zapisy trzeba rozłożyć, na przykład na pod-liczniki sumowane przy odczycie."
      }
    ]
  }
});
