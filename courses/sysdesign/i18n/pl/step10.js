// Polski: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "polling-vs-push": {
    "title": "Polling, long polling, WebSockety",
    "summary": "Aplikacja czatu musi pokazać wiadomość Bena na telefonie Any; porównaj pytanie co 2 s, czekanie na linii i trzymanie otwartego socketu.",
    "nodes": {
      "ana": {
        "label": "Telefon Any",
        "sub": "czat otwarty"
      },
      "srv": {
        "label": "Serwer czatu",
        "sub": "trzyma nowe wiadomości"
      },
      "ben": {
        "label": "Ben",
        "sub": "pisze „już jadę”"
      },
      "pick": {
        "label": "Co wybrać?",
        "sub": "rzadkie zmiany: poll · feedy: SSE · czat: WebSocket"
      }
    },
    "edges": {
      "b-s": "wyślij",
      "ask": "coś nowego?",
      "ans": "nic",
      "ws": "WebSocket"
    },
    "steps": [
      {
        "title": "Serwer wie, telefon nie",
        "text": [
          "Ben wysyła Ani „już jadę”. Wiadomość dociera do serwera czatu. Telefon Any jeszcze nic nie wie.",
          "Zwykły HTTP pozwala pytać tylko klientowi. Jak więc nowina dostaje się z serwera do klienta? To problem <b>pusha</b>."
        ],
        "metrics": [
          {
            "label": "Użytkownicy online",
            "value": "1 mln"
          }
        ],
        "flows": [
          "wiad."
        ]
      },
      {
        "title": "Polling: pytaj co 2 sekundy",
        "text": [
          "Przy <b>pollingu</b> telefon pyta „coś nowego?” co 2 s. Prawie każda odpowiedź to „nic”.",
          "To 30 żądań na minutę na użytkownika, każde z pełnymi nagłówkami HTTP, a wiadomość i tak czeka do 2 s, zanim ktoś ją zobaczy."
        ],
        "takeaway": "Polling jest prosty i rozrzutny.",
        "metrics": [
          {
            "label": "Żądania / min",
            "value": "30"
          },
          {
            "label": "Puste",
            "value": "29 z 30"
          },
          {
            "label": "Opóźnienie",
            "value": "≤ 2 s"
          }
        ],
        "flows": [
          "GET",
          "pusto"
        ]
      },
      {
        "title": "Long polling: zapytaj i czekaj",
        "text": [
          "Przy <b>long pollingu</b> serwer trzyma żądanie otwarte, aż przyjdzie wiadomość albo minie 30 s. Wiadomość Bena wychodzi od razu, a potem telefon pyta znowu.",
          "Dużo mniej pustych odpowiedzi, ale każda wiadomość wciąż kosztuje nowe żądanie."
        ],
        "labels": {
          "ask": "trzymane ≤ 30 s",
          "ans": "wiad."
        },
        "metrics": [
          {
            "label": "Żądania / min",
            "value": "≈ 2"
          },
          {
            "label": "Opóźnienie",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET (trzymane)",
          "wiad.",
          "wiad."
        ]
      },
      {
        "title": "WebSocket: jedna linia, trzymana otwarta",
        "text": [
          "<b>WebSocket</b> zamienia jedno połączenie HTTP w dwukierunkowy kanał, który zostaje otwarty. Każda strona może w dowolnej chwili wysłać małą ramkę.",
          "Wiadomość Bena trafia do Any w chwili, gdy przychodzi, bez żadnego żądania."
        ],
        "takeaway": "Push oznacza, że połączenie już jest.",
        "metrics": [
          {
            "label": "Żądania / min",
            "value": "0"
          },
          {
            "label": "Połączenia",
            "value": "1"
          },
          {
            "label": "Opóźnienie",
            "value": "< 100 ms"
          }
        ],
        "flows": [
          "wiad.",
          "już jadę"
        ]
      },
      {
        "title": "Koszt przenosi się na otwarte połączenia",
        "text": [
          "Nic nie jest za darmo: 1 mln użytkowników online to 1 mln otwartych socketów. Każdy zajmuje pamięć na serwerze, a te serwery muszą przetrwać deploye i burze ponownych połączeń.",
          "Zespoły utrzymują dedykowane <b>gatewaye połączeń</b>, około 50k socketów na maszynę."
        ],
        "subs": {
          "srv": "1 mln socketów, 20 maszyn"
        },
        "metrics": [
          {
            "label": "Otwarte sockety",
            "value": "1 mln"
          },
          {
            "label": "Maszyny gatewaya",
            "value": "20"
          }
        ],
        "flows": [
          "ping"
        ]
      },
      {
        "title": "Wybieraj wg tego, jak często są nowiny",
        "text": [
          "Zmiany co kilka minut: polling wystarczy. Tylko z serwera do klienta, jak wynik na żywo: <b>Server-Sent Events</b> (SSE) po zwykłym HTTP. Dwukierunkowo i gadatliwie, jak czat albo gry: WebSocket.",
          "Long polling zostaje awaryjnym wyjściem, gdy nic innego nie przechodzi."
        ],
        "takeaway": "Dopasuj kanał do ruchu, nie do mody.",
        "flows": [
          "pisze…",
          "widziane"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Dashboard giełdowy pokazuje ceny, które zmieniają się co sekundę; użytkownicy nigdy nic nie odsyłają. Który kanał pasuje najlepiej?",
        "options": [
          "Polling co 30 s",
          "Server-Sent Events",
          "WebSocket na kartę plus polling jako zapas",
          "Powiadomienia e-mail"
        ],
        "why": "Zmiany płyną w jedną stronę, z serwera do klienta. SSE strumieniuje je po zwykłym HTTP, prościej niż dwukierunkowy socket."
      },
      {
        "q": "100 000 użytkowników robi polling co 2 s. Ile mniej więcej żądań na sekundę trafia w serwery?",
        "options": [
          "2000",
          "50 000",
          "200 000",
          "100 000"
        ],
        "why": "Każdy użytkownik wysyła 0,5 żądania na sekundę, więc 100 000 × 0,5 = 50 000 na sekundę, w większości pustych."
      }
    ]
  },
  "fan-out": {
    "title": "Fan-out przy zapisie vs przy odczycie",
    "summary": "Buduj feed każdego obserwującego przy zapisie posta albo przy odczycie feedu; użytkowniczka z 200 obserwującymi i celebrytka z 30 mln potrzebują różnych odpowiedzi.",
    "nodes": {
      "mia": {
        "label": "Sara",
        "sub": "200 obserwujących"
      },
      "star": {
        "label": "Gwiazda pop",
        "sub": "30 mln obserwujących"
      },
      "post": {
        "label": "Usługa postów",
        "sub": "zapisuje, potem fan-out"
      },
      "feeds": {
        "label": "Cache feedów",
        "sub": "lista na użytkownika"
      },
      "posts": {
        "label": "Tabela postów",
        "sub": "każdy post, raz"
      },
      "leo": {
        "label": "Leo",
        "sub": "obserwuje 300"
      }
    },
    "edges": {
      "m-p": "post",
      "p-f": "wypchnij id",
      "p-d": "zapisz",
      "f-l": "feed",
      "s-p": "post",
      "d-l": "scal przy odczycie"
    },
    "steps": [
      {
        "title": "Feed musi otwierać się szybko",
        "text": [
          "Leo obserwuje 300 kont. Gdy otwiera aplikację, jego feed powinien pojawić się w mniej niż 200 ms, najnowsze posty na górze.",
          "Sara, jedna z osób, które obserwuje, właśnie wrzuciła zdjęcie. Każdy post jest zapisywany raz w tabeli postów."
        ],
        "metrics": [
          {
            "label": "Cel dla feedu",
            "value": "< 200 ms"
          },
          {
            "label": "Leo obserwuje",
            "value": "300"
          }
        ],
        "flows": [
          "zdjęcie",
          "zdjęcie"
        ]
      },
      {
        "title": "Fan-out on write",
        "text": [
          "Przy <b>fan-out on write</b> usługa postów od razu wpycha id nowego posta do listy feedu każdego z 200 obserwujących Sary.",
          "To dodatkowa praca przy zapisie, wykonana raz, w tle."
        ],
        "subs": {
          "feeds": "id Sary w 200 listach"
        },
        "metrics": [
          {
            "label": "Zapisy na post",
            "value": "200"
          }
        ],
        "flows": [
          "zdjęcie",
          "id"
        ]
      },
      {
        "title": "Odczyt to jedno wyszukanie",
        "text": [
          "Gdy Leo otwiera aplikację, jego feed jest już zbudowany. Serwer czyta jedną listę z cache i ją zwraca.",
          "Odczyty zdarzają się dużo częściej niż posty, więc przeniesienie pracy na czas zapisu się opłaca."
        ],
        "takeaway": "Licz z góry to, co jest często czytane.",
        "metrics": [
          {
            "label": "Ładowanie feedu",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "top 50"
        ]
      },
      {
        "title": "Potem postuje celebrytka",
        "text": [
          "Gwiazda pop z 30 mln obserwujących wrzuca post. Fan-out on write oznacza teraz 30 mln aktualizacji list dla jednego posta.",
          "To trwa minuty, zalewa cache, a fani, którzy ją obserwują, widzą post późno. To <b>problem celebryty</b>."
        ],
        "subs": {
          "feeds": "30 mln list do aktualizacji"
        },
        "metrics": [
          {
            "label": "Zapisy na post",
            "value": "30 mln"
          },
          {
            "label": "Ostatni fan widzi",
            "value": "≈ 4 min"
          }
        ],
        "flows": [
          "post",
          "id"
        ]
      },
      {
        "title": "Fan-out on read dla nielicznych",
        "text": [
          "Dla kont powyżej progu, powiedzmy 100k obserwujących, pomiń fan-out. Post jest zapisany raz.",
          "Gdy Leo otwiera feed, serwer pobiera świeże posty od kilku celebrytów, których obserwuje, i je wplata. To <b>fan-out on read</b>."
        ],
        "subs": {
          "feeds": "tylko zwykli użytkownicy"
        },
        "metrics": [
          {
            "label": "Zapisy na post",
            "value": "1"
          },
          {
            "label": "Dodatkowy odczyt",
            "value": "+15 ms"
          }
        ],
        "flows": [
          "post",
          "post",
          "3 gwiazdy"
        ]
      },
      {
        "title": "Hybrydowy feed",
        "text": [
          "Feed Leo to teraz jego wyliczona z góry lista plus małe scalenie postów celebrytów przy odczycie. Zwykli użytkownicy dostają tanie odczyty; celebryci tanie zapisy.",
          "Taka <b>hybryda</b> to to, czego naprawdę używają duże sieci społecznościowe."
        ],
        "takeaway": "Push dla większości, pull dla nielicznych sławnych.",
        "metrics": [
          {
            "label": "Ładowanie feedu",
            "value": "≈ 20 ms"
          }
        ],
        "flows": [
          "lista",
          "gwiazdy"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Firmowy czat: każdy kanał ma najwyżej 50 członków, a wiadomości są czytane wiele razy. Które podejście pasuje?",
        "options": [
          "Fan-out on read dla każdego kanału",
          "Fan-out on write do listy każdego członka",
          "Hybryda z progiem dla celebrytów",
          "Bez feedu: członkowie odpytują bazę"
        ],
        "why": "Małe, ograniczone grona odbiorców sprawiają, że fan-out przy zapisie jest tani, a każdy odczyt to jedno wyszukanie."
      },
      {
        "q": "Dlaczego posty celebrytów używają fan-out on read?",
        "options": [
          "Celebryci postują częściej niż inni",
          "Jeden post wywołałby miliony zapisów do feedów",
          "Ich obserwujący są w większości nieaktywni",
          "Ich posty są większe"
        ],
        "why": "Koszt przy zapisie rośnie z liczbą obserwujących. Powyżej progu taniej jest scalić ich posty, gdy obserwujący czyta."
      }
    ]
  }
});
