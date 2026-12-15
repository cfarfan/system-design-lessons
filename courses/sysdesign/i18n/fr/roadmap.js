// Français: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "L'entretien",
      "phase": "Cadrer",
      "intro": [
        "Un entretien de system design, c'est 45 minutes pour montrer comment vous pensez, pas un test de la seule bonne réponse. Un **framework** fixe vous évite de vous noyer trop tôt dans les détails.",
        "• Commencez par vous mettre d'accord sur le problème : exigences, ordres de grandeur, l'API et les données.",
        "• Passez l'essentiel du temps sur le design lui-même, un deep dive et ses goulots d'étranglement.",
        "• Un calcul approximatif (requêtes par seconde, stockage par an) décide des briques dont vous avez besoin."
      ]
    },
    "step-1": {
      "title": "Cache et CDN",
      "phase": "Briques de base",
      "intro": [
        "Lire en mémoire est des dizaines de fois plus rapide qu'une requête à la base de données à travers le réseau. Un **cache** garde les données chaudes à portée de main pour soulager la base de données.",
        "• Cache-aside : on regarde le cache ; en cas de miss, on lit la base et on remplit le cache.",
        "• Toute copie en cache peut devenir périmée ; les TTL et l'invalidation fixent le retard toléré.",
        "• Un CDN est un cache pour les fichiers, placé dans des villes proches de vos utilisateurs."
      ]
    },
    "step-2": {
      "title": "Load balancing",
      "phase": "Briques de base",
      "intro": [
        "Un seul serveur finit par manquer de CPU. Un **load balancer** répartit les requêtes sur de nombreux serveurs identiques et cesse d'envoyer du trafic à ceux qui sont tombés.",
        "• Algorithmes : round-robin, moins de connexions, hachage par utilisateur.",
        "• Les health checks et les heartbeats repèrent les serveurs morts en quelques secondes.",
        "• Les gateways et reverse proxies ajoutent auth, rate limits et routage en un seul endroit."
      ]
    },
    "step-3": {
      "title": "Index et réplication",
      "phase": "Données à grande échelle",
      "intro": [
        "Une base de données ralentit de deux façons : elle lit trop, ou une seule machine prend toute la charge. Un **index** règle le premier problème ; la **réplication** répartit les lectures et survit à une machine morte.",
        "• Un index est une copie triée d'une colonne qui pointe vers les lignes.",
        "• Les followers copient les écritures du leader avec un peu de retard : ce délai, c'est le replication lag.",
        "• Les quorums (lire R, écrire W copies sur N) échangent de la vitesse contre de la fraîcheur."
      ]
    },
    "step-4": {
      "title": "Sharding",
      "phase": "Données à grande échelle",
      "intro": [
        "Quand les données ne tiennent plus sur une machine, vous les découpez : chaque **shard** contient une partie des clés. Le plus dur est de choisir comment découper.",
        "• Le sharding par plages garde les voisins ensemble mais peut créer des points chauds.",
        "• Le sharding par hash répartit les clés uniformément ; le consistent hashing laisse la plupart des clés en place quand on ajoute un nœud.",
        "• Une seule clé célèbre (une star, une vente flash) peut quand même surcharger un shard."
      ]
    },
    "step-5": {
      "title": "Cohérence",
      "phase": "Données à grande échelle",
      "intro": [
        "Avec des copies sur de nombreuses machines, une lecture peut voir des données anciennes. Les **modèles de cohérence** disent ce qu'un lecteur a le droit de voir, et CAP dit ce que vous perdez quand le réseau se coupe.",
        "• Cohérence forte : chaque lecture voit la dernière écriture, au prix de la latence.",
        "• Cohérence à terme : les copies s'accordent bientôt, et les lectures sont rapides.",
        "• Un Bloom filter répond « sûrement pas ici » avec presque pas de mémoire."
      ]
    },
    "step-6": {
      "title": "Files et streams",
      "phase": "Asynchrone",
      "intro": [
        "Tout ne doit pas se passer pendant que l'utilisateur attend. Une **file de messages** permet à un producteur rapide de confier le travail à des consommateurs plus lents, et absorbe les pics.",
        "• Le producteur répond tout de suite ; les workers vident la file à leur rythme.",
        "• La backpressure demande aux producteurs de ralentir avant que la file ne déborde.",
        "• Les jobs batch traitent les données d'hier ; les streams traitent chaque événement à son arrivée."
      ]
    },
    "step-7": {
      "title": "Protéger le système",
      "phase": "Fiabilité",
      "intro": [
        "Pannes et afflux sont normaux à grande échelle. Ces patterns empêchent un mauvais client ou un service lent de tout faire tomber.",
        "• Le rate limiting plafonne la fréquence des appels d'un client.",
        "• Un circuit breaker arrête d'appeler un service qui échoue sans cesse.",
        "• Les clés d'idempotence rendent les retries sûrs : un paiement n'est jamais débité deux fois."
      ]
    },
    "step-8": {
      "title": "Coordination",
      "phase": "Fiabilité",
      "intro": [
        "Parfois, une seule machine doit faire un travail : être le leader, tenir le verrou, lancer le cron. La **coordination**, c'est la façon dont les machines s'accordent sur laquelle, même quand certaines plantent.",
        "• L'élection de leader choisit un nœud et le remplace quand ses heartbeats s'arrêtent.",
        "• Un verrou distribué a besoin d'un fencing token, sinon un client en pause peut corrompre les données.",
        "• Le gossip propage les nouvelles d'appartenance de nœud en nœud, sans serveur central."
      ]
    },
    "step-9": {
      "title": "Ne pas perdre de données",
      "phase": "Fiabilité",
      "intro": [
        "Un crash peut survenir entre deux lignes de code quelconques. Ces patterns garantissent qu'une écriture est soit entièrement faite, soit proprement annulée.",
        "• Un write-ahead log enregistre le changement avant de l'appliquer, pour que la reprise puisse le rejouer.",
        "• Le pattern outbox enregistre l'événement dans la même transaction que les données.",
        "• Une saga découpe une grosse transaction en étapes, chacune avec son annulation."
      ]
    },
    "step-10": {
      "title": "Pousser vers les clients",
      "phase": "Temps réel",
      "intro": [
        "Les chats, les fils et les scores en direct exigent que le serveur prévienne le client quand il se passe quelque chose. Votre façon de **pousser** décide de la latence et du coût.",
        "• Le polling redemande sans cesse ; le long polling attend ; WebSockets et SSE gardent une connexion ouverte.",
        "• Un fil peut se construire à l'écriture d'un post (fan-out on write) ou à sa lecture (fan-out on read).",
        "• Les stars aux millions d'abonnés passent en général par le chemin à la lecture."
      ]
    },
    "step-11": {
      "title": "Designs classiques",
      "phase": "Tout assembler",
      "intro": [
        "Combinez maintenant les briques. Chaque question classique, c'est surtout deux ou trois patterns bien utilisés ; l'entretien consiste à choisir les bons et à dire pourquoi.",
        "• TinyURL : génération d'ID, un key-value store et un cache.",
        "• Chat : WebSockets, un stockage de messages et des accusés de réception.",
        "• Fil et autocomplétion : fan-out et résultats précalculés."
      ]
    },
    "step-12": {
      "title": "Designs difficiles",
      "phase": "Tout assembler",
      "intro": [
        "Les questions expertes ajoutent une difficulté : des objets qui bougent, une ruée d'acheteurs, ou de l'argent qu'on ne doit jamais perdre. Les patterns sont les mêmes ; les compromis deviennent plus tranchants.",
        "• Matching de courses : un index géographique des chauffeurs, mis à jour toutes les quelques secondes.",
        "• Ventes flash : une file devant un stock strictement limité.",
        "• Paiements : idempotence, un ledger et la réconciliation."
      ]
    }
  }
});
