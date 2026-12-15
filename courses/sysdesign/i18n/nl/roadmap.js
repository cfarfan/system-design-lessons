// Nederlands: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Het interview",
      "phase": "Kader",
      "intro": [
        "Een system design interview is 45 minuten om te laten zien hoe je denkt, geen toets met één goed antwoord. Een vast **framework** voorkomt dat je te vroeg in details verdrinkt.",
        "• Begin met afspreken wat het probleem is: requirements, ruwe getallen, de API en de data.",
        "• Besteed de meeste tijd aan het ontwerp zelf, een deep dive en de bottlenecks.",
        "• Ruwe rekensommen (requests per seconde, opslag per jaar) bepalen welke bouwstenen je nodig hebt."
      ]
    },
    "step-1": {
      "title": "Caching & CDN",
      "phase": "Bouwstenen",
      "intro": [
        "Lezen uit geheugen is zo'n duizend keer sneller dan lezen van een schijf via het netwerk. Een **cache** houdt veelgebruikte data dichtbij, zodat de database minder werk heeft.",
        "• Cache-aside: kijk in de cache; bij een miss lees je de database en vul je de cache.",
        "• Elke kopie in de cache kan verouderen; TTL's en invalidatie bepalen hoe oud je toestaat.",
        "• Een CDN is een cache voor bestanden, in steden dicht bij je gebruikers."
      ]
    },
    "step-2": {
      "title": "Load balancing",
      "phase": "Bouwstenen",
      "intro": [
        "Eén server heeft vroeg of laat te weinig CPU. Een **load balancer** verdeelt requests over veel identieke servers en stuurt geen verkeer meer naar servers die plat liggen.",
        "• Algoritmes: round-robin, least connections, hashen per gebruiker.",
        "• Health checks en heartbeats vinden dode servers binnen seconden.",
        "• Gateways en reverse proxies regelen auth, rate limits en routing op één plek."
      ]
    },
    "step-3": {
      "title": "Indexen & replicatie",
      "phase": "Data op schaal",
      "intro": [
        "Databases worden op twee manieren traag: ze lezen te veel, of één machine draagt alle load. Een **index** lost het eerste op; **replicatie** spreidt reads en overleeft een dode machine.",
        "• Een index is een gesorteerde kopie van één kolom die naar de rijen wijst.",
        "• Followers kopiëren de writes van de leader, iets achter: die vertraging heet replication lag.",
        "• Quorums (lees R, schrijf W van N kopieën) ruilen snelheid in voor versheid."
      ]
    },
    "step-4": {
      "title": "Sharding",
      "phase": "Data op schaal",
      "intro": [
        "Past de data niet meer op één machine, dan splits je haar: elke **shard** bevat een deel van de keys. Het lastige is kiezen hoe je splitst.",
        "• Range sharding houdt buren bij elkaar, maar kan hot spots geven.",
        "• Hash sharding spreidt keys gelijkmatig; consistent hashing laat de meeste keys op hun plek als je een node toevoegt.",
        "• Eén beroemde key (een celebrity, een flash sale) kan nog steeds één shard overbelasten."
      ]
    },
    "step-5": {
      "title": "Consistentie",
      "phase": "Data op schaal",
      "intro": [
        "Met kopieën op veel machines kan een read oude data zien. **Consistentiemodellen** zeggen wat een lezer mag zien, en CAP zegt wat je verliest als het netwerk splitst.",
        "• Strong consistency: elke read ziet de laatste write, ten koste van latency.",
        "• Eventual consistency: kopieën worden het snel eens, en reads zijn snel.",
        "• Een Bloom filter antwoordt \"zeker niet hier\" met bijna geen geheugen."
      ]
    },
    "step-6": {
      "title": "Queues & streams",
      "phase": "Async",
      "intro": [
        "Niet alles hoeft te gebeuren terwijl de gebruiker wacht. Een **message queue** laat een snelle producer werk doorgeven aan tragere consumers, en vangt pieken op.",
        "• De producer is meteen klaar; workers legen de queue in hun eigen tempo.",
        "• Backpressure zegt producers dat ze moeten afremmen voordat de queue overloopt.",
        "• Batchjobs verwerken de data van gisteren; streams verwerken elk event zodra het binnenkomt."
      ]
    },
    "step-7": {
      "title": "Bescherm het systeem",
      "phase": "Betrouwbaarheid",
      "intro": [
        "Storingen en stormlopen zijn normaal op schaal. Deze patronen voorkomen dat één slechte client of één trage service alles platlegt.",
        "• Rate limiting begrenst hoe vaak een client je mag aanroepen.",
        "• Een circuit breaker stopt met het aanroepen van een service die blijft falen.",
        "• Idempotency keys maken retries veilig, zodat een betaling nooit twee keer wordt afgeschreven."
      ]
    },
    "step-8": {
      "title": "Coördinatie",
      "phase": "Betrouwbaarheid",
      "intro": [
        "Soms moet precies één machine een taak doen: leader zijn, de lock houden, de cron draaien. **Coördinatie** is hoe machines het eens worden over wie dat is, ook als sommige crashen.",
        "• Leader election kiest één node en vervangt die als zijn heartbeats stoppen.",
        "• Een distributed lock heeft een fencing token nodig, anders kan een gepauzeerde client data beschadigen.",
        "• Gossip verspreidt nieuws over leden van node tot node, zonder centrale server."
      ]
    },
    "step-9": {
      "title": "Verlies geen data",
      "phase": "Betrouwbaarheid",
      "intro": [
        "Een crash kan tussen elke twee regels code vallen. Deze patronen zorgen dat een write óf helemaal klaar is, óf veilig ongedaan is gemaakt.",
        "• Een write-ahead log legt de wijziging vast vóór hij wordt toegepast, zodat herstel hem kan herhalen.",
        "• Het outbox-patroon slaat het event op in dezelfde transactie als de data.",
        "• Een saga splitst een grote transactie in stappen, elk met een undo."
      ]
    },
    "step-10": {
      "title": "Push naar clients",
      "phase": "Realtime",
      "intro": [
        "Chats, feeds en live scores vragen dat de server de client vertelt dat er iets nieuws is. Hoe je **pusht** bepaalt latency en kosten.",
        "• Polling vraagt steeds opnieuw; long polling wacht; WebSockets en SSE houden een verbinding open.",
        "• Een feed kun je bouwen als een post geschreven wordt (fan-out on write) of als hij gelezen wordt (fan-out on read).",
        "• Celebrities met miljoenen volgers krijgen meestal het pad bij het lezen."
      ]
    },
    "step-11": {
      "title": "Klassieke ontwerpen",
      "phase": "Alles samen",
      "intro": [
        "Combineer nu de bouwstenen. Elke klassieke vraag is vooral twee of drie patronen goed gebruikt, en in het interview gaat het om de juiste kiezen en zeggen waarom.",
        "• TinyURL: ID-generatie, een key-value store en een cache.",
        "• Chat: WebSockets, een message store en leesbevestigingen.",
        "• Feed en typeahead: fan-out en vooraf berekende resultaten."
      ]
    },
    "step-12": {
      "title": "Lastige ontwerpen",
      "phase": "Alles samen",
      "intro": [
        "Expertvragen hebben een twist: bewegende objecten, een vloed aan kopers, of geld dat nooit zoek mag raken. De patronen zijn dezelfde; de trade-offs worden scherper.",
        "• Ritten matchen: een geo-index van chauffeurs, om de paar seconden bijgewerkt.",
        "• Flash sales: een queue vóór een strikt beperkte voorraad.",
        "• Betalingen: idempotency, een grootboek en reconciliatie."
      ]
    }
  }
});
