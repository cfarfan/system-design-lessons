// Polski: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "lb-algorithms": {
    "title": "Rozkładanie obciążenia",
    "summary": "Load balancer rozkłada żądania na trzy serwery; round-robin działa, dopóki jeden serwer nie utknie z wolnymi raportami, a least connections to naprawia.",
    "nodes": {
      "users": {
        "label": "Użytkownicy",
        "sub": "900 żądań/s"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "jeden adres"
      },
      "s1": {
        "label": "Serwer 1",
        "sub": "bezczynny"
      },
      "s2": {
        "label": "Serwer 2",
        "sub": "bezczynny"
      },
      "s3": {
        "label": "Serwer 3",
        "sub": "bezczynny"
      }
    },
    "edges": {
      "u-l": "żądania"
    },
    "steps": [
      {
        "title": "Trzy serwery za jednym adresem",
        "text": [
          "Jeden serwer już nie nadąża, więc uruchamiasz trzy identyczne kopie. Użytkownicy wciąż wołają jeden adres: <b>load balancer</b>.",
          "Odbiera każde żądanie i wybiera dla niego serwer."
        ],
        "metrics": [
          {
            "label": "Ruch",
            "value": "900 / s"
          },
          {
            "label": "Serwery",
            "value": "3"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          null
        ]
      },
      {
        "title": "Round-robin: po kolei",
        "text": [
          "Najprostsza reguła to <b>round-robin</b>: żądanie 1 do serwera 1, żądanie 2 do serwera 2, żądanie 3 do serwera 3, i od nowa.",
          "Gdy każde żądanie kosztuje mniej więcej tyle samo, każdy serwer dostaje uczciwą jedną trzecią."
        ],
        "subs": {
          "lb": "round-robin",
          "s1": "300/s · CPU 40%",
          "s2": "300/s · CPU 40%",
          "s3": "300/s · CPU 40%"
        },
        "metrics": [
          {
            "label": "Na serwer",
            "value": "300 / s"
          }
        ],
        "flows": [
          "1",
          "2",
          "3"
        ]
      },
      {
        "title": "Nie każde żądanie kosztuje tyle samo",
        "text": [
          "Niektóre żądania budują raport sprzedaży i trwają 5 sekund; większość trwa 20 ms. Kilka raportów piętrzy się na serwerze 2.",
          "Round-robin liczy kolejki, nie <b>pracę</b>, więc dalej daje serwerowi 2 jego trzecią część nowych żądań, choć ten tonie."
        ],
        "subs": {
          "s1": "3 otwarte · CPU 35%",
          "s2": "12 otwartych · CPU 98%",
          "s3": "4 otwarte · CPU 40%"
        },
        "metrics": [
          {
            "label": "p99 (Najwolniejszy 1%)",
            "value": "4 s"
          }
        ],
        "flows": [
          "raport",
          "kolejny",
          null,
          null
        ]
      },
      {
        "title": "Least connections: wybierz najmniej zajęty",
        "text": [
          "Przy <b>least connections</b> load balancer śledzi, ile żądań każdy serwer jeszcze przetwarza, i wysyła następne tam, gdzie jest ich najmniej.",
          "Serwer 2 nie dostaje nic nowego, dopóki nie nadrobi."
        ],
        "takeaway": "Round-robin liczy kolejki; least connections liczy pracę w toku.",
        "subs": {
          "lb": "least connections"
        },
        "metrics": [
          {
            "label": "p99 (Najwolniejszy 1%)",
            "value": "400 ms"
          }
        ],
        "flows": [
          "następne",
          "następne",
          null
        ],
        "callout": "otwarte teraz: s1 3 · s2 12 · s3 4"
      },
      {
        "title": "Serwer 2 nadrabia i wraca",
        "text": [
          "Raporty się kończą, licznik serwera 2 spada i znowu zaczyna dostawać żądania. Reguła <b>dostosowuje się</b> sama.",
          "Używaj round-robin, gdy żądania kosztują tyle samo; least connections, gdy bardzo się różnią."
        ],
        "takeaway": "Wybierz algorytm według tego, jak bardzo różnią się koszty żądań.",
        "subs": {
          "s1": "4 otwarte · CPU 45%",
          "s2": "3 otwarte · CPU 40%",
          "s3": "4 otwarte · CPU 45%"
        },
        "metrics": [
          {
            "label": "p99 (Najwolniejszy 1%)",
            "value": "350 ms"
          },
          {
            "label": "Zajętość",
            "value": "równa"
          }
        ],
        "flows": [
          "następne",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Usługa transkodowania wideo dostaje zadania trwające od 2 sekund do 10 minut. Która reguła load balancingu pasuje najlepiej?",
        "options": [
          "Round-robin",
          "Least connections",
          "Losowo",
          "Zawsze pierwszy serwer"
        ],
        "why": "Gdy koszty zadań bardzo się różnią, wysyłanie pracy do serwera z najmniejszą liczbą zadań w toku nie pozwala spiętrzyć długich zadań na jednej maszynie."
      },
      {
        "q": "Dlaczego round-robin dobrze działa dla prostego API tylko do odczytu, gdzie każde wywołanie trwa ~10 ms?",
        "options": [
          "Bo żądania o równym koszcie rozkładają się równo, gdy serwery po prostu biorą je po kolei",
          "Bo round-robin zna CPU każdego serwera",
          "Bo wysyła każdego użytkownika do tego samego serwera"
        ],
        "why": "Round-robin ignoruje obciążenie; to w porządku, gdy każde żądanie kosztuje mniej więcej tyle samo, bo równe kolejki to równa praca."
      }
    ]
  },
  "health-checks": {
    "title": "Health checki odcinają martwe serwery",
    "summary": "Load balancer pinguje każdy serwer co 5 sekund; serwer, który nie odpowie na 3 sprawdzenia z rzędu, przestaje dostawać ruch, dopóki znów nie będzie zdrowy.",
    "nodes": {
      "users": {
        "label": "Użytkownicy",
        "sub": "stały ruch"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "sprawdza co 5 s"
      },
      "s1": {
        "label": "Serwer 1",
        "sub": "zdrowy"
      },
      "s2": {
        "label": "Serwer 2",
        "sub": "zdrowy"
      },
      "s3": {
        "label": "Serwer 3",
        "sub": "zdrowy"
      },
      "rule": {
        "label": "Reguła",
        "sub": "3 pudła → out · 2 OK → wraca"
      }
    },
    "edges": {
      "u-l": "żądania",
      "h-2": "/health"
    },
    "steps": [
      {
        "title": "A jeśli serwer padnie?",
        "text": [
          "Load balancer rozkłada żądania na trzy serwery. Ale serwery padają, kończy im się pamięć albo się zawieszają.",
          "Load balancer, który nigdy nie sprawdza, jest <b>ślepy</b>: dalej wysyła jedną trzecią użytkowników do martwej maszyny."
        ],
        "metrics": [
          {
            "label": "Zdrowe",
            "value": "3 / 3"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          null
        ]
      },
      {
        "title": "Ping co 5 sekund",
        "text": [
          "Co 5 sekund load balancer woła <code>/health</code> na każdym serwerze. Szybkie „200 OK” znaczy: żyje i jest gotowy.",
          "Ten regularny <b>health check</b> to heartbeat: cisza oznacza kłopoty."
        ],
        "metrics": [
          {
            "label": "Sprawdzaj co",
            "value": "5 s"
          }
        ],
        "flows": [
          "ping",
          "200 OK",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Serwer 2 przestaje odpowiadać",
        "text": [
          "Serwerowi 2 kończy się pamięć. Jego sprawdzenia przekraczają timeout: jedno pudło, dwa, trzy. Jedna wolna odpowiedź to za mało, by działać; trzy z rzędu przekraczają <b>próg</b>.",
          "W międzyczasie jego część żądań użytkowników kończy się błędem."
        ],
        "subs": {
          "s2": "brak odpowiedzi · 3 pudła"
        },
        "metrics": [
          {
            "label": "Czas wykrycia",
            "value": "15 s"
          },
          {
            "label": "Nieudane żądania",
            "value": "1 na 3"
          }
        ],
        "flows": [
          "ping",
          "req"
        ],
        "callout": "timeout, timeout i znowu timeout"
      },
      {
        "title": "Poza rotacją",
        "text": [
          "Load balancer oznacza serwer 2 jako niezdrowy i wyjmuje go <b>z rotacji</b>. Wszystkie nowe żądania idą do serwerów 1 i 3.",
          "W tle dalej pinguje serwer 2, czekając, aż wróci."
        ],
        "takeaway": "Użytkownicy przestają widzieć błędy, gdy martwy serwer wypada z rotacji.",
        "subs": {
          "s2": "poza rotacją"
        },
        "metrics": [
          {
            "label": "Zdrowe",
            "value": "2 / 3"
          },
          {
            "label": "Nieudane żądania",
            "value": "0"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          "ping"
        ]
      },
      {
        "title": "Wraca, gdy jest zdrowy",
        "text": [
          "Serwer 2 się restartuje i przechodzi dwa sprawdzenia z rzędu. Load balancer przywraca go i ruch <b>wraca</b> na trzy serwery, bez budzenia inżyniera o 3 w nocy."
        ],
        "takeaway": "Sprawdzaj często, działaj po kilku pudłach i pozwól zdrowym serwerom wracać same.",
        "subs": {
          "s2": "znowu zdrowy"
        },
        "metrics": [
          {
            "label": "Zdrowe",
            "value": "3 / 3"
          }
        ],
        "flows": [
          "200 OK",
          "req",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sprawdzenia lecą co 10 s, a serwer jest usuwany po 3 pudłach. Jak długo mniej więcej użytkownicy mogą trafiać na martwy serwer?",
        "options": [
          "Około 1 sekundy",
          "Około 30 sekund",
          "Około 10 minut",
          "Nigdy: usunięcie jest natychmiastowe"
        ],
        "why": "Czas wykrycia ≈ interwał sprawdzeń × wymagane pudła: 10 s × 3 = 30 s."
      },
      {
        "q": "Dlaczego nie usuwać serwera po jednym nieudanym sprawdzeniu?",
        "options": [
          "Zużyłoby to za dużo przepustowości",
          "Jedna wolna odpowiedź może być chwilowym zgrzytem; usuwanie po jednym pudle sprawia, że serwery ciągle wypadają i wracają",
          "Load balancery umieją liczyć tylko do trzech"
        ],
        "why": "Próg kilku pudeł odfiltrowuje krótkie czkawki, więc zdrowe serwery nie wylatują przez jedną wolną odpowiedź."
      }
    ]
  },
  "api-gateway": {
    "title": "Jedne drzwi wejściowe: API gateway",
    "summary": "Aplikacja mobilna woła trzy usługi; API gateway sprawdza logowanie, ogranicza nadużycia i routuje każde wywołanie w jednym miejscu, więc usługi zostają proste.",
    "nodes": {
      "app": {
        "label": "Aplikacja mobilna",
        "sub": "jeden z 2 mln telefonów"
      },
      "gw": {
        "label": "API gateway",
        "sub": "api.shop.com",
        "tag": "gateway"
      },
      "users": {
        "label": "Usługa users",
        "sub": "auth · limity · logika"
      },
      "orders": {
        "label": "Usługa orders",
        "sub": "auth · limity · logika"
      },
      "pay": {
        "label": "Usługa payments",
        "sub": "auth · limity · logika"
      }
    },
    "edges": {
      "a-g": "HTTPS",
      "g-u": "/users",
      "g-o": "/orders",
      "g-p": "/payments"
    },
    "steps": [
      {
        "title": "Trzy usługi, trzy drzwi wejściowe",
        "text": [
          "Aplikacja zakupowa rozmawia z trzema usługami backendu. Każda jest wystawiona do internetu, więc każda musi sprawdzać logowanie, blokować nadużycia i logować wywołania.",
          "To ten sam <b>przekrojowy</b> (cross-cutting) kod napisany trzy razy, na trzy nieco inne sposoby."
        ],
        "metrics": [
          {
            "label": "Kopie kodu auth",
            "value": "3"
          },
          {
            "label": "Publiczne adresy",
            "value": "3"
          }
        ],
        "flows": [
          "call",
          "call",
          "call"
        ]
      },
      {
        "title": "Postaw jedne drzwi z przodu",
        "text": [
          "<b>API gateway</b> staje się jedynym publicznym adresem. Każde wywołanie z aplikacji najpierw przez niego przechodzi.",
          "Usługi chowają się za nim, do sieci prywatnej, i zostawiają u siebie tylko własną logikę biznesową."
        ],
        "subs": {
          "users": "tylko logika",
          "orders": "tylko logika",
          "pay": "tylko logika"
        },
        "metrics": [
          {
            "label": "Kopie kodu auth",
            "value": "1"
          },
          {
            "label": "Publiczne adresy",
            "value": "1"
          }
        ],
        "flows": [
          "GET /orders",
          "GET /orders"
        ]
      },
      {
        "title": "Sprawdź logowanie raz",
        "text": [
          "Przychodzi wywołanie z wygasłym tokenem. Gateway je sprawdza i od razu odpowiada „401”: to <b>uwierzytelnianie</b> na brzegu.",
          "Usługa orders nigdy nie widzi złego wywołania i nigdy nie potrzebuje własnego kodu logowania."
        ],
        "flows": [
          "stary token",
          "401"
        ],
        "callout": "401: token wygasł"
      },
      {
        "title": "Ogranicz, jak szybko jeden klient może wołać",
        "text": [
          "Zabugowana wersja aplikacji ponawia w pętli, 500 wywołań na minutę. Gateway pozwala na 100 na minutę na użytkownika, a resztę odrzuca. To <b>rate limit</b>.",
          "Usługi zostają spokojne, cokolwiek robi jeden klient."
        ],
        "metrics": [
          {
            "label": "Limit",
            "value": "100 / min"
          },
          {
            "label": "Zablokowane",
            "value": "400 / min"
          }
        ],
        "flows": [
          "call #101",
          "429",
          "call #7"
        ],
        "callout": "429: ponad 100 wywołań/min"
      },
      {
        "title": "Kieruj każdą ścieżkę do jej usługi",
        "text": [
          "Poprawne wywołania są przekazywane według ścieżki: <code>/users</code>, <code>/orders</code>, <code>/payments</code>. Ta tabela <b>routingu</b> żyje w jednym miejscu, więc możesz podzielić albo przenieść usługę bez zmiany aplikacji."
        ],
        "takeaway": "Jedne drzwi robią auth, limity i routing raz; usługi trzymają tylko swoją logikę.",
        "flows": [
          "calls",
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Twój zespół dodaje czwartą usługę, „reviews”. Z API gateway na miejscu, co musi się zmienić w aplikacji mobilnej?",
        "options": [
          "Potrzebuje adresu nowej usługi i własnego flow logowania",
          "Nic nowego: woła /reviews na tym samym adresie gatewaya",
          "Trzeba ją przepisać, by rozmawiała z czterema serwerami"
        ],
        "why": "Klienci znają tylko gateway; dodanie tam trasy wystawia nową usługę bez nowych adresów i kodu auth w aplikacji."
      },
      {
        "q": "Które zadanie NIE należy do API gateway?",
        "options": [
          "Sprawdzanie tokenów dostępu",
          "Rate limiting na użytkownika",
          "Kierowanie /orders do usługi orders",
          "Liczenie podatku od zamówienia"
        ],
        "why": "Gatewaye zajmują się sprawami przekrojowymi; reguły biznesowe, jak podatek, zostają w usłudze, która jest ich właścicielem."
      }
    ]
  }
});
