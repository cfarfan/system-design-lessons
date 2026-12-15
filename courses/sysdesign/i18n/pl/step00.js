// Polski: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "interview-framework": {
    "title": "Plan na 45 minut",
    "summary": "Kandydat dostaje „zaprojektuj aplikację do dzielenia się zdjęciami” i wykorzystuje 45 minut w siedmiu stałych krokach, zamiast rysować pudełka na chybił trafił.",
    "nodes": {
      "ask": {
        "label": "„Zaprojektuj app ze zdjęciami”",
        "sub": "całe zadanie"
      },
      "req": {
        "label": "Wymagania",
        "sub": "~5 min · funkcje, skala",
        "tag": "krok 1"
      },
      "est": {
        "label": "Szacowanie",
        "sub": "~5 min · z grubsza",
        "tag": "krok 2"
      },
      "api": {
        "label": "API",
        "sub": "~4 min · wywołania",
        "tag": "krok 3"
      },
      "data": {
        "label": "Model danych",
        "sub": "~3 min · tabele",
        "tag": "krok 4"
      },
      "hld": {
        "label": "Projekt ogólny",
        "sub": "~10 min · pudełka, strzałki",
        "tag": "krok 5"
      },
      "deep": {
        "label": "Deep dive",
        "sub": "~13 min · jedna trudna część",
        "tag": "krok 6"
      },
      "bott": {
        "label": "Wąskie gardła",
        "sub": "~5 min · co pęka",
        "tag": "krok 7"
      }
    },
    "edges": {},
    "groups": {
      "agree": "Część 1 · Uzgodnij problem · ~17 min",
      "design": "Część 2 · Zaprojektuj i obroń · ~28 min"
    },
    "steps": [
      {
        "title": "Jedno mgliste zadanie, 45 minut",
        "text": [
          "Rekruter mówi jedno zdanie: „Zaprojektuj aplikację do dzielenia się zdjęciami”. I zegar rusza.",
          "Typowy błąd to rysowanie serwerów już w pierwszej minucie. Stały <b>framework</b> siedmiu kroków mówi ci, co robić dalej, więc nigdy nie zamierasz i nie błądzisz."
        ],
        "takeaway": "Rozmowa sprawdza, jak myślisz, a nie jedną poprawną odpowiedź.",
        "metrics": [
          {
            "label": "Zegar",
            "value": "0 / 45 min"
          }
        ]
      },
      {
        "title": "Krok 1: co dokładnie budujemy?",
        "text": [
          "Pytaj, zanim zaczniesz projektować. Które funkcje są ważne: upload, feed, obserwowanie? Ilu użytkowników? Czy to w porządku, jeśli nowe zdjęcie pojawi się kilka sekund później?",
          "Te odpowiedzi to <b>wymagania</b>: co aplikacja robi oraz jak szybka i niezawodna musi być."
        ],
        "metrics": [
          {
            "label": "Zegar",
            "value": "5 / 45 min"
          }
        ],
        "flows": [
          "pytania"
        ],
        "callout": "Odpowiedzi: upload, feed, obserwowanie. 10 mln użytkowników dziennie."
      },
      {
        "title": "Krok 2: przybliżone liczby",
        "text": [
          "Zamień liczbę użytkowników na żądania na sekundę i dane na rok. To <b>szacowanie</b> zajmuje kilka minut na okrągłych liczbach.",
          "Mówi ci, czy wystarczy jedna baza danych, czy potrzebujesz cache i wielu serwerów."
        ],
        "subs": {
          "est": "~2300 odczytów/s, 730 TB/rok"
        },
        "metrics": [
          {
            "label": "Zegar",
            "value": "10 / 45 min"
          }
        ],
        "flows": [
          "10 mln osób"
        ]
      },
      {
        "title": "Kroki 3–4: wywołania i tabele",
        "text": [
          "Zapisz kilka wywołań <b>API</b>, których aplikacja potrzebuje, jak <code>uploadPhoto</code> i <code>getFeed</code>, a potem tabele za nimi: users, photos, follows.",
          "Teraz ty i rekruter zgadzacie się co do problemu. Minęło około 17 minut i to jest w porządku."
        ],
        "takeaway": "Część 1 kończy się, gdy oboje zgadzacie się, co budujecie.",
        "metrics": [
          {
            "label": "Zegar",
            "value": "17 / 45 min"
          }
        ],
        "flows": [
          "zakres",
          "wywołania"
        ]
      },
      {
        "title": "Krok 5: duży obraz",
        "text": [
          "Narysuj <b>projekt ogólny</b>: klienci, load balancer, serwery aplikacji, baza danych, magazyn zdjęć, cache. Przeprowadź przez niego jeden upload i jedno żądanie feedu.",
          "Trzymaj to prosto. Każde pudełko powinno odpowiadać na wymaganie z kroku 1."
        ],
        "metrics": [
          {
            "label": "Zegar",
            "value": "27 / 45 min"
          }
        ],
        "flows": [
          "tabele"
        ]
      },
      {
        "title": "Krok 6: zejdź głęboko w jedną trudną część",
        "text": [
          "Wybierz część najtrudniejszą dla tej aplikacji, często tę, o którą pyta rekruter. Przy zdjęciach to szybkie budowanie feedu.",
          "W tym <b>deep dive</b> porównujesz opcje i wyjaśniasz kompromis, który wybierasz."
        ],
        "metrics": [
          {
            "label": "Zegar",
            "value": "40 / 45 min"
          }
        ],
        "flows": [
          "feed"
        ],
        "callout": "Budować feedy przy zapisie czy przy odczycie?"
      },
      {
        "title": "Krok 7: co pęknie pierwsze?",
        "text": [
          "Zakończ, nazywając <b>wąskie gardła</b>: jedna baza danych, gorące konto celebryty, wolny region. Powiedz, jak naprawisz każde.",
          "Siedem kroków, 45 minut, a rekruter widział każdą twoją decyzję."
        ],
        "takeaway": "Uzgodnij problem (~17 min), potem zaprojektuj go i obroń (~28 min).",
        "metrics": [
          {
            "label": "Zegar",
            "value": "45 / 45 min"
          }
        ],
        "flows": [
          "ryzyka"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Masz „zaprojektować aplikację czatu”. Co robisz w pierwszych pięciu minutach?",
        "options": [
          "Rysujesz serwery i bazę, których używałeś w ostatniej pracy",
          "Pytasz, które funkcje są ważne i ilu użytkowników się spodziewać",
          "Szczegółowo tłumaczysz, jak działają WebSockety",
          "Od razu liczysz dane na rok"
        ],
        "why": "Wymagania idą pierwsze: każda późniejsza liczba i każde pudełko zależą od tego, co budujesz i dla ilu osób."
      },
      {
        "q": "Jest 30. minuta i rekruter pyta, jak działa dostarczanie wiadomości offline. Który to krok?",
        "options": [
          "Wymagania",
          "Model danych",
          "Deep dive"
        ],
        "why": "Deep dive bierze jedną trudną część projektu i szczegółowo bada jej opcje i kompromisy."
      }
    ]
  },
  "back-of-envelope": {
    "title": "Obliczenia na serwetce",
    "summary": "Zamień „10 milionów użytkowników dziennie” na odczyty na sekundę i terabajty na rok, a te dwie liczby niech wybiorą klocki.",
    "nodes": {
      "users": {
        "label": "Użytkownicy dziennie",
        "sub": "10 mln, po 20 wyświetleń"
      },
      "avg": {
        "label": "Średnie odczyty",
        "sub": "?"
      },
      "peak": {
        "label": "Odczyty w szczycie",
        "sub": "?"
      },
      "cache": {
        "label": "Cache + repliki",
        "sub": "obsługują odczyty"
      },
      "ups": {
        "label": "Uploady",
        "sub": "1 mln zdjęć dziennie"
      },
      "day": {
        "label": "Na dzień",
        "sub": "?"
      },
      "year": {
        "label": "Na rok",
        "sub": "?"
      },
      "obj": {
        "label": "Object storage",
        "sub": "trzyma zdjęcia"
      }
    },
    "edges": {
      "u-a": "÷ 86 400 s",
      "a-p": "× 5",
      "u-d": "× 2 MB",
      "d-y": "× 365"
    },
    "steps": [
      {
        "title": "Dwie liczby z wymagań",
        "text": [
          "Rekruter mówi: 10 milionów osób używa aplikacji każdego dnia, każda ogląda około 20 zdjęć, a razem wrzucają 1 milion zdjęć.",
          "Szybka, zaokrąglona matematyka na tych liczbach to szacowanie <b>na serwetce</b> (back-of-the-envelope). Chcesz właściwego rzędu wielkości, nie dokładnych liczb."
        ],
        "metrics": [
          {
            "label": "Użytkownicy dziennie",
            "value": "10 mln"
          },
          {
            "label": "Uploady / dzień",
            "value": "1 mln"
          }
        ]
      },
      {
        "title": "Na dzień → na sekundę",
        "text": [
          "10 mln użytkowników × 20 wyświetleń = 200 mln odczytów dziennie. Doba ma 86 400 sekund; zaokrąglij do <b>~100 000</b>, żeby liczyć w głowie.",
          "200 mln ÷ 86 400 ≈ 2300 odczytów co sekundę, średnio."
        ],
        "subs": {
          "avg": "≈ 2300 / s"
        },
        "metrics": [
          {
            "label": "Średnie odczyty",
            "value": "≈ 2300 / s"
          }
        ],
        "flows": [
          "200 mln/dzień"
        ]
      },
      {
        "title": "Planuj na godzinę szczytu",
        "text": [
          "Ruch nie jest płaski: wieczory i duże wydarzenia przynoszą skoki. <b>Współczynnik szczytu</b> około 5× to bezpieczne założenie, gdy nikt go nie poda.",
          "Więc system musi obsłużyć około 12 000 odczytów na sekundę."
        ],
        "takeaway": "Wymiaruj na szczyt, nie na średnią.",
        "subs": {
          "peak": "≈ 12 000 / s"
        },
        "metrics": [
          {
            "label": "Średnio",
            "value": "2300 / s"
          },
          {
            "label": "Szczyt",
            "value": "≈ 12 000 / s"
          }
        ],
        "flows": [
          "2300/s"
        ]
      },
      {
        "title": "Dane na rok",
        "text": [
          "Każde zdjęcie ma około 2 MB. 1 mln zdjęć × 2 MB = 2 TB nowych danych każdego dnia.",
          "Razy 365 dni daje około 730 TB rocznie. Taki <b>przyrost danych</b> to dużo więcej, niż pomieści dysk jednej bazy danych."
        ],
        "subs": {
          "day": "2 TB",
          "year": "≈ 730 TB"
        },
        "metrics": [
          {
            "label": "Nowe dane / dzień",
            "value": "2 TB"
          },
          {
            "label": "Na rok",
            "value": "≈ 730 TB"
          }
        ],
        "flows": [
          "1 mln zdjęć",
          "2 TB"
        ]
      },
      {
        "title": "Liczby wybierają części",
        "text": [
          "12 000 odczytów/s to za dużo dla jednej bazy, więc dodajesz cache i repliki do odczytu. 730 TB plików rocznie należy do object storage, nie do wierszy bazy.",
          "Przychodzi tylko 12 uploadów na sekundę, więc aplikacja jest <b>read-heavy</b>: około 200 odczytów na każdy zapis."
        ],
        "takeaway": "Przybliżone liczby zamieniają mgliste zadanie w konkretne klocki.",
        "metrics": [
          {
            "label": "Odczyty : zapisy",
            "value": "≈ 200 : 1"
          }
        ],
        "flows": [
          "12k/s",
          "730 TB"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Usługa dostaje 50 mln żądań dziennie. Ile to mniej więcej na sekundę, średnio?",
        "options": [
          "≈ 50 / s",
          "≈ 580 / s",
          "≈ 5800 / s",
          "≈ 50 000 / s"
        ],
        "why": "Podziel przez ~86 400 sekund w dobie (≈ 100 000 do liczenia w głowie): 50 mln ÷ 86 400 ≈ 580 na sekundę."
      },
      {
        "q": "Twoje szacowanie pokazuje 300 TB nowego wideo rocznie i 5000 odczytów/s. Co najpierw mówi ci liczba danych?",
        "options": [
          "Trzymaj pliki w object storage, nie w bazie danych",
          "Dodaj więcej serwerów aplikacji",
          "Użyj szybszego języka programowania"
        ],
        "why": "Setki terabajtów dużych plików należą do taniego, skalowalnego object storage; baza trzyma tylko metadane."
      }
    ]
  }
});
