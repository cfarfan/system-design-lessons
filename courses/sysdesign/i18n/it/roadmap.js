// Italiano: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Il colloquio",
      "phase": "Impostare",
      "intro": [
        "Un colloquio di system design sono 45 minuti per mostrare come ragioni, non un test sull'unica risposta giusta. Un **framework** fisso ti evita di affogare nei dettagli troppo presto.",
        "• Usa la prima parte per concordare il problema: requisiti, numeri approssimativi, l'API e i dati.",
        "• Passa la maggior parte del tempo sul design vero e proprio, un approfondimento e i suoi colli di bottiglia.",
        "• I conti a spanne (richieste al secondo, storage all'anno) decidono quali building block ti servono."
      ]
    },
    "step-1": {
      "title": "Caching e CDN",
      "phase": "Building block",
      "intro": [
        "Leggere dalla memoria è decine di volte più veloce di una query al database attraverso la rete. Una **cache** tiene vicini i dati caldi, così il database lavora meno.",
        "• Cache-aside: controlla la cache, se manca leggi dal database e riempi la cache.",
        "• Ogni copia in cache può diventare vecchia; TTL e invalidazione decidono quanto vecchia la accetti.",
        "• Una CDN è una cache per file, piazzata in città vicine ai tuoi utenti."
      ]
    },
    "step-2": {
      "title": "Load balancing",
      "phase": "Building block",
      "intro": [
        "Prima o poi un server finisce la CPU. Un **load balancer** distribuisce le richieste su tanti server identici e smette di mandare traffico a quelli giù.",
        "• Algoritmi: round-robin, meno connessioni, hash per utente.",
        "• Health check e heartbeat trovano i server morti in pochi secondi.",
        "• Gateway e reverse proxy aggiungono auth, rate limit e routing in un solo punto."
      ]
    },
    "step-3": {
      "title": "Indici e replica",
      "phase": "Dati su larga scala",
      "intro": [
        "I database rallentano in due modi: leggono troppo, oppure una macchina si prende tutto il carico. Un **indice** risolve il primo; la **replica** distribuisce le letture e sopravvive a una macchina morta.",
        "• Un indice è una copia ordinata di una colonna che punta alle righe.",
        "• I follower copiano le scritture del leader, con un po' di ritardo: quel ritardo è il replication lag.",
        "• I quorum (leggi R, scrivi W di N copie) scambiano velocità con freschezza."
      ]
    },
    "step-4": {
      "title": "Sharding",
      "phase": "Dati su larga scala",
      "intro": [
        "Quando i dati non stanno più su una macchina, li dividi: ogni **shard** contiene una parte delle chiavi. La parte difficile è scegliere come dividere.",
        "• Lo sharding per range tiene vicine le chiavi adiacenti ma può creare hot spot.",
        "• Lo sharding per hash distribuisce le chiavi in modo uniforme; il consistent hashing lascia ferme quasi tutte le chiavi quando aggiungi un nodo.",
        "• Una chiave famosa (una celebrità, una flash sale) può comunque sovraccaricare uno shard."
      ]
    },
    "step-5": {
      "title": "Consistenza",
      "phase": "Dati su larga scala",
      "intro": [
        "Con copie su tante macchine, una lettura può vedere dati vecchi. I **modelli di consistenza** dicono cosa può vedere chi legge, e CAP dice cosa perdi quando la rete si spezza.",
        "• Consistenza forte: ogni lettura vede l'ultima scrittura, al prezzo della latenza.",
        "• Consistenza eventuale: le copie si allineano presto, e le letture sono veloci.",
        "• Un Bloom filter risponde \"di sicuro non c'è\" con pochissima memoria."
      ]
    },
    "step-6": {
      "title": "Code e stream",
      "phase": "Asincrono",
      "intro": [
        "Non tutto deve succedere mentre l'utente aspetta. Una **coda di messaggi** permette a un producer veloce di passare lavoro a consumer più lenti, e assorbe i picchi.",
        "• Il producer risponde subito; i worker svuotano la coda al loro ritmo.",
        "• La backpressure dice ai producer di rallentare prima che la coda trabocchi.",
        "• I job batch elaborano i dati di ieri; gli stream elaborano ogni evento appena arriva."
      ]
    },
    "step-7": {
      "title": "Proteggi il sistema",
      "phase": "Affidabilità",
      "intro": [
        "Guasti e ondate di traffico sono normali su larga scala. Questi pattern evitano che un client sbagliato o un servizio lento butti giù tutto.",
        "• Il rate limiting limita quanto spesso un client può chiamarti.",
        "• Un circuit breaker smette di chiamare un servizio che continua a fallire.",
        "• Le chiavi di idempotenza rendono sicuri i retry, così un pagamento non viene mai addebitato due volte."
      ]
    },
    "step-8": {
      "title": "Coordinamento",
      "phase": "Affidabilità",
      "intro": [
        "A volte esattamente una macchina deve fare un lavoro: essere il leader, tenere il lock, lanciare il cron. Il **coordinamento** è il modo in cui le macchine si mettono d'accordo su chi è, anche quando alcune vanno in crash.",
        "• La leader election sceglie un nodo e lo sostituisce quando i suoi heartbeat si fermano.",
        "• Un lock distribuito ha bisogno di un fencing token, o un client in pausa può corrompere i dati.",
        "• Il gossip diffonde le notizie sui membri da nodo a nodo senza un server centrale."
      ]
    },
    "step-9": {
      "title": "Non perdere dati",
      "phase": "Affidabilità",
      "intro": [
        "Un crash può arrivare tra due righe di codice qualsiasi. Questi pattern assicurano che una scrittura sia completata del tutto o annullata in modo sicuro.",
        "• Un write-ahead log registra la modifica prima di applicarla, così il recovery può rieseguirla.",
        "• Il pattern outbox salva l'evento nella stessa transazione dei dati.",
        "• Una saga divide una grande transazione in passi, ognuno con il suo annullamento."
      ]
    },
    "step-10": {
      "title": "Push ai client",
      "phase": "Tempo reale",
      "intro": [
        "Chat, feed e risultati live hanno bisogno che il server dica al client che è successo qualcosa di nuovo. Come fai il **push** decide latenza e costi.",
        "• Il polling chiede ancora e ancora; il long polling aspetta; WebSocket e SSE tengono aperta una connessione.",
        "• Un feed si può costruire quando un post viene scritto (fan-out on write) o quando viene letto (fan-out on read).",
        "• Le celebrità con milioni di follower di solito passano dalla strada in lettura."
      ]
    },
    "step-11": {
      "title": "Design classici",
      "phase": "Mettere insieme",
      "intro": [
        "Ora combina i blocchi. Ogni domanda classica è per lo più due o tre pattern usati bene, e il colloquio sta nello scegliere quelli giusti e dire perché.",
        "• TinyURL: generazione di ID, un key-value store e una cache.",
        "• Chat: WebSocket, un archivio di messaggi e ricevute di consegna.",
        "• Feed e typeahead: fan-out e risultati precalcolati."
      ]
    },
    "step-12": {
      "title": "Design difficili",
      "phase": "Mettere insieme",
      "intro": [
        "Le domande da esperti aggiungono una complicazione: oggetti in movimento, un'ondata di acquirenti, o soldi che non si devono mai perdere. I pattern sono gli stessi; i trade-off diventano più netti.",
        "• Ride matching: un indice geografico dei driver, aggiornato ogni pochi secondi.",
        "• Flash sale: una coda davanti a uno stock strettamente limitato.",
        "• Pagamenti: idempotenza, un ledger e la riconciliazione."
      ]
    }
  }
}
);
