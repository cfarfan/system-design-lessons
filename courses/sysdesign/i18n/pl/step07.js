// Polski: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "token-bucket": {
    "title": "Rate limiting z token bucket",
    "summary": "Wiadro na 10 tokenów, uzupełniane po 5 na sekundę, pozwala klientowi na mały skok, a potem trzyma go na 5 żądaniach na sekundę.",
    "nodes": {
      "cl": {
        "label": "Aplikacja klienta",
        "sub": "jeden klucz API"
      },
      "lim": {
        "label": "Rate limiter",
        "sub": "na gatewayu"
      },
      "api": {
        "label": "API zamówień",
        "sub": "prawdziwa praca"
      },
      "refill": {
        "label": "Uzupełnianie",
        "sub": "+5 tokenów/s"
      },
      "t0": {
        "label": ""
      },
      "t1": {
        "label": ""
      },
      "t2": {
        "label": ""
      },
      "t3": {
        "label": ""
      },
      "t4": {
        "label": ""
      },
      "t5": {
        "label": ""
      },
      "t6": {
        "label": ""
      },
      "t7": {
        "label": ""
      },
      "t8": {
        "label": ""
      },
      "t9": {
        "label": ""
      },
      "rule": {
        "label": "Skok ≤ 10 · średnio ≤ 5/s",
        "sub": "rozmiar wiadra · tempo uzupełniania"
      }
    },
    "edges": {
      "c-l": "żądanie",
      "l-a": "przepuszczone",
      "take": "weź 1",
      "fill": "dodaj"
    },
    "groups": {
      "g-bucket": "Wiadro · max 10"
    },
    "steps": [
      {
        "title": "Jedno wiadro na klienta",
        "text": [
          "Publiczne API daje każdemu klientowi <b>token bucket</b>: do 10 tokenów, uzupełnianych po 5 na sekundę. Na starcie jest pełne.",
          "Limiter sprawdza wiadro, zanim jakiekolwiek żądanie dotrze do prawdziwego API."
        ],
        "metrics": [
          {
            "label": "Tokeny",
            "value": "10 / 10"
          },
          {
            "label": "Uzupełnianie",
            "value": "5/s"
          }
        ]
      },
      {
        "title": "Każde żądanie zużywa jeden token",
        "text": [
          "Przychodzi żądanie. Limiter bierze z wiadra jeden token i przepuszcza żądanie. Zostaje dziewięć tokenów.",
          "Bez wspólnego licznika na sekundę, bez wyrównywania zegarów: tylko „czy jest token?”"
        ],
        "metrics": [
          {
            "label": "Tokeny",
            "value": "9 / 10"
          }
        ],
        "flows": [
          "req",
          "token",
          "ok"
        ]
      },
      {
        "title": "Skok 20 żądań opróżnia wiadro",
        "text": [
          "Teraz zabugowany skrypt odpala 20 żądań w tej samej chwili. Pierwsze 10 znajduje po tokenie i przechodzi. To limit na <b>skok</b> (burst): krótkie skoki są w porządku."
        ],
        "metrics": [
          {
            "label": "Tokeny",
            "value": "0 / 10"
          },
          {
            "label": "Przeszło",
            "value": "10"
          }
        ],
        "flows": [
          "20 req",
          null,
          "10 ok"
        ]
      },
      {
        "title": "Puste wiadro: 429",
        "text": [
          "Pozostałe 10 żądań zastaje puste wiadro. Limiter od razu odpowiada <code>429 Too Many Requests</code>, a API zamówień nigdy ich nie widzi. Klient dostaje informację, kiedy spróbować ponownie."
        ],
        "takeaway": "Nie ma tokena, nie ma żądania: odrzucone, zanim cokolwiek kosztuje.",
        "metrics": [
          {
            "label": "Tokeny",
            "value": "0 / 10"
          },
          {
            "label": "Odrzucone",
            "value": "10"
          }
        ],
        "flows": [
          "req",
          "429"
        ],
        "callout": "429 · Retry-After: 1"
      },
      {
        "title": "Sekundę później: 5 tokenów wraca",
        "text": [
          "Wiadro <b>uzupełnia się</b> w stałym tempie 5 tokenów na sekundę, nigdy powyżej 10. Po sekundzie może przejść 5 ponowień; po dwóch sekundach wiadro znowu jest pełne."
        ],
        "metrics": [
          {
            "label": "Tokeny",
            "value": "5 / 10"
          },
          {
            "label": "Pełne znowu za",
            "value": "1 s"
          }
        ],
        "flows": [
          "+5"
        ]
      },
      {
        "title": "Dwie liczby, dwie obietnice",
        "text": [
          "Rozmiar wiadra ustala, jak duży może być skok; tempo uzupełniania ustala średnią w długim okresie. Klient, który trzyma się 5 żądań na sekundę, nigdy nie zobaczy 429. Klient, który zalewa, przepchnie 10, a potem 5 na sekundę."
        ],
        "takeaway": "Token bucket: pojemność = dozwolony skok, tempo uzupełniania = dozwolona średnia.",
        "metrics": [
          {
            "label": "Skok",
            "value": "10"
          },
          {
            "label": "Stale",
            "value": "5/s"
          }
        ],
        "flows": [
          "5/s",
          null,
          "+5/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Wiadro mieści 100 tokenów i uzupełnia 10 na sekundę. Klient był bezczynny przez minutę, a potem wysyła 150 żądań naraz. Ile przechodzi od razu?",
        "options": [
          "10",
          "100",
          "150",
          "600"
        ],
        "why": "Wiadro nigdy nie trzyma więcej niż swoja pojemność, niezależnie od tego, jak długo klient czekał. Przechodzi 100; reszta dostaje 429, dopóki tokeny się nie uzupełnią."
      },
      {
        "q": "Chcesz pozwolić średnio na 1000 żądań na minutę, ale nie pozwolić klientowi wysłać wszystkich 1000 w pierwszej sekundzie. Co regulujesz?",
        "options": [
          "Podnosisz tempo uzupełniania",
          "Zmniejszasz pojemność wiadra, tempo uzupełniania zostaje",
          "Usuwasz wiadro i liczysz na minutę",
          "Dodajesz więcej serwerów API"
        ],
        "why": "Pojemność ogranicza skok; tempo uzupełniania ustala średnią. Mniejsze wiadro z tym samym uzupełnianiem zachowuje średnią i ogranicza skoki."
      }
    ]
  },
  "circuit-breaker": {
    "title": "Circuit breaker",
    "summary": "Wolny dostawca płatności blokuje każdy wątek checkoutu 5-sekundowymi timeoutami, dopóki breaker nie przestanie go wołać i nie zacznie szybko odmawiać.",
    "nodes": {
      "ck": {
        "label": "Usługa checkoutu",
        "sub": "obsługuje zamówienia"
      },
      "th": {
        "label": "Pula wątków",
        "sub": "15 / 200 zajętych"
      },
      "br": {
        "label": "Circuit breaker",
        "sub": "CLOSED · wywołania idą"
      },
      "pv": {
        "label": "Dostawca płatności",
        "sub": "odpowiada w 300 ms"
      },
      "fb": {
        "label": "Fallback",
        "sub": "„Płatność w toku, damy znać mailem”"
      }
    },
    "edges": {
      "ck-pv": "obciąż",
      "ck-br": "obciąż",
      "br-pv": "wywołanie"
    },
    "steps": [
      {
        "title": "Zdrowa zależność",
        "text": [
          "Checkout sklepu internetowego woła zewnętrznego dostawcę płatności przy każdym zamówieniu. W normalny dzień odpowiada w 300 ms, a naraz zajętych jest tylko 15 z 200 wątków obsługi żądań."
        ],
        "metrics": [
          {
            "label": "Dostawca",
            "value": "300 ms"
          },
          {
            "label": "Zajęte wątki",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "obciąż",
          "ok"
        ]
      },
      {
        "title": "Dostawca zwalnia i ciągnie cię za sobą",
        "text": [
          "Dostawca ma zły dzień: wywołania wiszą teraz aż do twojego 5-sekundowego timeoutu. Każde czekające wywołanie trzyma wątek, więc w kilka sekund wszystkie 200 utknęło. Nawet strony, które nie dotykają płatności, przestają się ładować.",
          "Jedna wolna zależność położyła cały sklep: to <b>awaria kaskadowa</b>."
        ],
        "subs": {
          "pv": "wisi do timeoutu 5 s",
          "th": "200 / 200 zajętych"
        },
        "metrics": [
          {
            "label": "Dostawca",
            "value": "timeout 5 s"
          },
          {
            "label": "Zajęte wątki",
            "value": "200 / 200"
          }
        ],
        "flows": [
          "obciąż",
          "timeout 5 s"
        ]
      },
      {
        "title": "Wstaw breaker na ścieżkę",
        "text": [
          "Opakuj wywołanie w <b>circuit breaker</b>. Liczy on ostatnie wyniki. Po 5 porażkach z rzędu wyskakuje: stan zmienia się z CLOSED na OPEN, jak bezpiecznik w domu."
        ],
        "takeaway": "Breaker obserwuje porażki i wyskakuje, zanim skończą się wątki.",
        "subs": {
          "br": "5 porażek → OPEN"
        },
        "metrics": [
          {
            "label": "Porażki z rzędu",
            "value": "5 / 5"
          }
        ],
        "flows": [
          "błąd"
        ]
      },
      {
        "title": "Open: odmawiaj szybko, nawet nie wołaj",
        "text": [
          "W stanie OPEN breaker odrzuca wywołania płatności w 1 ms, nie dotykając dostawcy. Checkout pokazuje <b>fallback</b>: zamówienie zostaje zapisane jako „płatność w toku” i ponowione później. Wątki znów są wolne, a reszta sklepu działa."
        ],
        "subs": {
          "br": "OPEN · odrzuca w 1 ms",
          "th": "12 / 200 zajętych"
        },
        "metrics": [
          {
            "label": "Czas odpowiedzi",
            "value": "1 ms"
          },
          {
            "label": "Zajęte wątki",
            "value": "12 / 200"
          }
        ],
        "flows": [
          "obciąż",
          "szybki błąd"
        ]
      },
      {
        "title": "Half-open: wyślij jedno żądanie testowe",
        "text": [
          "Po 30 s breaker przechodzi w <b>HALF-OPEN</b> i przepuszcza jedno próbne wywołanie. Wszyscy inni wciąż dostają szybki błąd. Jeśli próba się nie uda, breaker otwiera się na kolejne 30 s."
        ],
        "subs": {
          "br": "HALF-OPEN · 1 próba",
          "pv": "odpowiada w 300 ms"
        },
        "metrics": [
          {
            "label": "Otwarty przez",
            "value": "30 s"
          }
        ],
        "flows": [
          "próba",
          "300 ms ok"
        ],
        "callout": "Odczekaj 30 s, potem spróbuj tylko jednego wywołania"
      },
      {
        "title": "Znowu zdrowy: zamknij obwód",
        "text": [
          "Próba się udała, więc breaker się zamyka i ruch płynie normalnie. Sklep przetrwał awarię z szybkimi błędami zamiast zamrożonej strony i wrócił do siebie bez przełączania czegokolwiek ręcznie."
        ],
        "takeaway": "Closed → open po porażkach → half-open po przerwie → closed, gdy próba działa.",
        "subs": {
          "br": "CLOSED · wywołania idą",
          "th": "15 / 200 zajętych"
        },
        "metrics": [
          {
            "label": "Dostawca",
            "value": "300 ms"
          },
          {
            "label": "Zajęte wątki",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "obciąż",
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Twoja usługa rekomendacji zaczyna łapać timeouty. Strony produktów na nią czekają i cała witryna zwalnia. Co robi circuit breaker na tym wywołaniu?",
        "options": [
          "Przyspiesza usługę rekomendacji",
          "Ponawia każde wywołanie 3 razy, aż w końcu się uda",
          "Przestaje ją wołać na jakiś czas i pokazuje strony bez rekomendacji",
          "Restartuje usługę rekomendacji"
        ],
        "why": "Breaker nie naprawi zależności; ogranicza szkody, szybko odmawiając i pozwalając ci podać fallback."
      },
      {
        "q": "Dlaczego breaker w stanie half-open przepuszcza tylko JEDNO żądanie?",
        "options": [
          "Żeby sprawdzić powrót do zdrowia bez zalewania usługi, która może wciąż być chora",
          "Bo dostawca przyjmuje tylko jedno żądanie",
          "Żeby zaoszczędzić na wywołaniach API",
          "Bo half-open znaczy połowę ruchu"
        ],
        "why": "Usługę, która ledwo zipie, może znowu przewrócić pełna fala ruchu. Jedna próba mówi ci, czy można bezpiecznie otworzyć bramy."
      }
    ]
  },
  "idempotency-keys": {
    "title": "Klucze idempotencji czynią ponowienia bezpiecznymi",
    "summary": "Obciążenie na 49 $ się udaje, ale odpowiedź ginie; aplikacja ponawia, a klucz dba o to, by karta została obciążona raz.",
    "nodes": {
      "app": {
        "label": "Aplikacja sklepu",
        "sub": "w pociągu"
      },
      "api": {
        "label": "API płatności",
        "sub": "twój serwer"
      },
      "card": {
        "label": "Sieć kartowa",
        "sub": "przesyła pieniądze"
      },
      "ks": {
        "label": "Magazyn kluczy",
        "sub": "klucz → zapisany wynik"
      },
      "rule": {
        "label": "Ten sam klucz → ta sama odp.",
        "sub": "klucze trzymane 24 h"
      }
    },
    "edges": {
      "a-p": "zapłać 49 $",
      "p-c": "obciąż",
      "p-k": "klucz?"
    },
    "steps": [
      {
        "title": "Obciążenie działa, odpowiedź ginie",
        "text": [
          "Klikasz „Zapłać 49 $” w pociągu. Serwer poprawnie obciąża kartę, ale pociąg wjeżdża do tunelu i odpowiedź nigdy nie dociera do telefonu. Aplikacja widzi tylko <b>timeout</b>.",
          "Zapłaciło się czy nie? Aplikacja nie wie."
        ],
        "metrics": [
          {
            "label": "Obciążono",
            "value": "49 $"
          }
        ],
        "flows": [
          "49 $",
          "obciąż",
          "ok",
          "zgubione"
        ],
        "callout": "Przekroczono czas żądania. Spróbować ponownie?"
      },
      {
        "title": "Ślepe ponowienie obciąża dwa razy",
        "text": [
          "Aplikacja robi rozsądną rzecz i ponawia. Serwer widzi coś, co wygląda na zupełnie nową płatność, i znów obciąża kartę. Klient płaci 98 $ za jedno zamówienie i dzwoni do supportu."
        ],
        "takeaway": "Sieci zawodzą już po wykonaniu pracy, więc ponowień nie da się uniknąć.",
        "metrics": [
          {
            "label": "Obciążono",
            "value": "98 $"
          }
        ],
        "flows": [
          "ponów 49 $",
          "obciąż"
        ]
      },
      {
        "title": "Wyślij klucz z żądaniem",
        "text": [
          "Naprawa: gdy klikasz Zapłać, aplikacja tworzy jeden losowy <b>klucz idempotencji</b> dla tego zakupu i wysyła go przy każdej próbie. Serwer najpierw sprawdza klucz. Nowy klucz: obciąż kartę i zapisz wynik pod tym kluczem."
        ],
        "subs": {
          "ks": "7f3a → obciążono 49 $"
        },
        "metrics": [
          {
            "label": "Obciążono",
            "value": "49 $"
          }
        ],
        "flows": [
          "klucz 7f3a",
          "nowy?",
          "obciąż",
          "zapisz"
        ],
        "callout": "Idempotency-Key: 7f3a…"
      },
      {
        "title": "Ponowienie znajduje klucz",
        "text": [
          "Odpowiedź znowu ginie, więc aplikacja ponawia z tym samym kluczem. Serwer znajduje 7f3a w magazynie i zwraca zapisaną odpowiedź. Nigdy nie woła sieci kartowej, więc klient wciąż płaci 49 $ raz."
        ],
        "takeaway": "Ten sam klucz, ten sam wynik: ponowienie staje się nieszkodliwym powtórzeniem.",
        "metrics": [
          {
            "label": "Obciążono",
            "value": "49 $"
          },
          {
            "label": "Wywołania karty",
            "value": "1"
          }
        ],
        "flows": [
          "ponów 7f3a",
          "sprawdź",
          "jest",
          "zapłacono 49 $"
        ]
      },
      {
        "title": "Ponawiaj śmiało",
        "text": [
          "Teraz aplikacja może ponawiać, ile chce. Klucze żyją 24 godziny, dość długo na każde ponowienie. Operacja, która daje ten sam wynik bez względu na to, ile razy się wykona, jest <b>idempotentna</b>."
        ],
        "metrics": [
          {
            "label": "Ponowienia",
            "value": "3"
          },
          {
            "label": "Obciążono",
            "value": "49 $"
          }
        ],
        "flows": [
          "ponów",
          "zapłacono 49 $"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Gdzie powinien powstawać klucz idempotencji?",
        "options": [
          "Na serwerze, dla każdego otrzymanego żądania",
          "Na kliencie, raz na akcję użytkownika, używany przy każdym ponowieniu",
          "Na kliencie, nowy przy każdym ponowieniu",
          "W sieci kartowej"
        ],
        "why": "Klucz musi identyfikować intencję („ten zakup”), więc klient tworzy go raz i wysyła ten sam przy każdym ponowieniu."
      },
      {
        "q": "Które żądanie jest idempotentne już bez żadnego klucza?",
        "options": [
          "POST /charge amount=49",
          "PUT /users/42/email = \"a@b.com\"",
          "POST /orders",
          "POST /counter/increment"
        ],
        "why": "Dwukrotne ustawienie wartości na to samo zostawia ten sam stan. Tworzenie, obciążanie czy inkrementacja zmieniają stan przy każdym wywołaniu."
      }
    ]
  }
});
