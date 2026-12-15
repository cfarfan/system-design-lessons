// Polski: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Rozmowa",
      "phase": "Ramy",
      "intro": [
        "Rozmowa o system design to 45 minut na pokazanie, jak myślisz, a nie test jednej poprawnej odpowiedzi. Stały **framework** chroni cię przed utonięciem w szczegółach za wcześnie.",
        "• Na początku uzgodnij problem: wymagania, przybliżone liczby, API i dane.",
        "• Większość czasu poświęć na sam projekt, deep dive i jego wąskie gardła.",
        "• Szybka matematyka (żądania na sekundę, dane na rok) decyduje, jakich klocków potrzebujesz."
      ]
    },
    "step-1": {
      "title": "Cache i CDN",
      "phase": "Klocki",
      "intro": [
        "Odczyt z pamięci jest kilkadziesiąt razy szybszy niż zapytanie do bazy danych przez sieć. **Cache** trzyma gorące dane blisko, więc baza danych ma mniej pracy.",
        "• Cache-aside: sprawdź cache, przy missie czytaj z bazy i wypełnij cache.",
        "• Każda kopia w cache może się zestarzeć; TTL i unieważnianie decydują, na ile pozwalasz.",
        "• CDN to cache na pliki, ustawiony w miastach blisko twoich użytkowników."
      ]
    },
    "step-2": {
      "title": "Load balancing",
      "phase": "Klocki",
      "intro": [
        "Jednemu serwerowi w końcu brakuje CPU. **Load balancer** rozkłada żądania na wiele identycznych serwerów i przestaje wysyłać ruch do tych, które leżą.",
        "• Algorytmy: round-robin, najmniej połączeń, hashowanie po użytkowniku.",
        "• Health checki i heartbeaty znajdują martwe serwery w kilka sekund.",
        "• Gatewaye i reverse proxy dodają auth, limity i routing w jednym miejscu."
      ]
    },
    "step-3": {
      "title": "Indeksy i replikacja",
      "phase": "Dane w skali",
      "intro": [
        "Bazy danych zwalniają na dwa sposoby: czytają za dużo albo jedna maszyna bierze całe obciążenie. **Indeks** naprawia pierwsze; **replikacja** rozkłada odczyty i przeżywa martwą maszynę.",
        "• Indeks to posortowana kopia jednej kolumny, która wskazuje na wiersze.",
        "• Followery kopiują zapisy leadera z lekkim opóźnieniem: to replication lag.",
        "• Kworum (czytaj R, zapisz W z N kopii) wymienia szybkość na świeżość."
      ]
    },
    "step-4": {
      "title": "Sharding",
      "phase": "Dane w skali",
      "intro": [
        "Gdy dane nie mieszczą się już na jednej maszynie, dzielisz je: każdy **shard** trzyma część kluczy. Trudne jest wybranie, jak dzielić.",
        "• Sharding po zakresach trzyma sąsiadów razem, ale może tworzyć gorące punkty.",
        "• Sharding po hashu rozkłada klucze równo; consistent hashing zostawia większość kluczy na miejscu, gdy dodasz węzeł.",
        "• Jeden słynny klucz (celebryta, flash sale) wciąż może przeciążyć jeden shard."
      ]
    },
    "step-5": {
      "title": "Spójność",
      "phase": "Dane w skali",
      "intro": [
        "Gdy kopie są na wielu maszynach, odczyt może zobaczyć stare dane. **Modele spójności** mówią, co czytający może zobaczyć, a CAP mówi, co tracisz, gdy sieć się podzieli.",
        "• Silna spójność: każdy odczyt widzi ostatni zapis, kosztem latencji.",
        "• Spójność ostateczna: kopie wkrótce się zgadzają, a odczyty są szybkie.",
        "• Bloom filter odpowiada „na pewno tu nie ma” prawie bez pamięci."
      ]
    },
    "step-6": {
      "title": "Kolejki i strumienie",
      "phase": "Async",
      "intro": [
        "Nie wszystko musi się stać, gdy użytkownik czeka. **Kolejka wiadomości** pozwala szybkiemu producentowi oddać pracę wolniejszym konsumentom i amortyzuje skoki ruchu.",
        "• Producent od razu wraca; workery opróżniają kolejkę we własnym tempie.",
        "• Backpressure każe producentom zwolnić, zanim kolejka się przepełni.",
        "• Zadania wsadowe przetwarzają wczorajsze dane; strumienie przetwarzają każde zdarzenie, gdy przychodzi."
      ]
    },
    "step-7": {
      "title": "Chroń system",
      "phase": "Niezawodność",
      "intro": [
        "Awarie i zalewy ruchu są w skali normalne. Te wzorce nie pozwalają, by jeden zły klient albo jedna wolna usługa położyły wszystko.",
        "• Rate limiting ogranicza, jak często klient może cię wołać.",
        "• Circuit breaker przestaje wołać usługę, która ciągle pada.",
        "• Klucze idempotencji sprawiają, że ponowienia są bezpieczne, więc płatność nigdy nie zejdzie dwa razy."
      ]
    },
    "step-8": {
      "title": "Koordynacja",
      "phase": "Niezawodność",
      "intro": [
        "Czasem dokładnie jedna maszyna musi wykonać zadanie: być leaderem, trzymać lock, odpalić crona. **Koordynacja** to sposób, w jaki maszyny uzgadniają, która to, nawet gdy niektóre padają.",
        "• Wybór leadera wskazuje jeden węzeł i zastępuje go, gdy ustają jego heartbeaty.",
        "• Rozproszony lock potrzebuje fencing tokena, inaczej wstrzymany klient może zepsuć dane.",
        "• Gossip roznosi wieści o członkostwie od węzła do węzła bez centralnego serwera."
      ]
    },
    "step-9": {
      "title": "Nie trać danych",
      "phase": "Niezawodność",
      "intro": [
        "Awaria może trafić między dowolne dwie linie kodu. Te wzorce dbają o to, by zapis był albo w pełni wykonany, albo bezpiecznie cofnięty.",
        "• Write-ahead log zapisuje zmianę przed jej zastosowaniem, więc odzyskiwanie może ją odtworzyć.",
        "• Wzorzec outbox zapisuje zdarzenie w tej samej transakcji co dane.",
        "• Saga dzieli dużą transakcję na kroki, każdy z własnym cofnięciem."
      ]
    },
    "step-10": {
      "title": "Push do klientów",
      "phase": "Czas rzeczywisty",
      "intro": [
        "Czaty, feedy i wyniki na żywo wymagają, by serwer powiedział klientowi, że stało się coś nowego. To, jak robisz **push**, decyduje o latencji i koszcie.",
        "• Polling pyta raz po raz; long polling czeka; WebSockety i SSE trzymają otwarte połączenie.",
        "• Feed można zbudować przy zapisie posta (fan-out on write) albo przy odczycie (fan-out on read).",
        "• Celebryci z milionami obserwujących zwykle dostają ścieżkę przy odczycie."
      ]
    },
    "step-11": {
      "title": "Klasyczne projekty",
      "phase": "Złóż to razem",
      "intro": [
        "Teraz połącz klocki. Każde klasyczne pytanie to głównie dwa, trzy wzorce dobrze użyte, a rozmowa polega na wyborze właściwych i powiedzeniu dlaczego.",
        "• TinyURL: generowanie ID, magazyn klucz-wartość i cache.",
        "• Czat: WebSockety, magazyn wiadomości i potwierdzenia dostarczenia.",
        "• Feed i typeahead: fan-out i wyniki liczone z góry."
      ]
    },
    "step-12": {
      "title": "Trudne projekty",
      "phase": "Złóż to razem",
      "intro": [
        "Pytania eksperckie dodają haczyk: obiekty w ruchu, zalew kupujących albo pieniądze, których nie wolno stracić. Wzorce są te same; kompromisy są ostrzejsze.",
        "• Dopasowanie przejazdów: geo-indeks kierowców, aktualizowany co kilka sekund.",
        "• Flash sale: kolejka przed ściśle ograniczonym stanem magazynu.",
        "• Płatności: idempotencja, księga i uzgadnianie."
      ]
    }
  }
});
