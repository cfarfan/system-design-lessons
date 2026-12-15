// Español: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "La entrevista",
      "phase": "Enfoque",
      "intro": [
        "Una entrevista de system design son 45 minutos para mostrar cómo piensas, no un examen con una única respuesta correcta. Un **framework** fijo evita que te ahogues en detalles demasiado pronto.",
        "• Dedica la primera parte a acordar el problema: requisitos, números aproximados, la API y los datos.",
        "• Dedica la mayor parte del tiempo al diseño en sí, a una inmersión profunda y a sus cuellos de botella.",
        "• Las cuentas rápidas (requests por segundo, almacenamiento por año) deciden qué piezas necesitas."
      ]
    },
    "step-1": {
      "title": "Caché y CDN",
      "phase": "Piezas base",
      "intro": [
        "Leer de memoria es decenas de veces más rápido que una consulta a la base de datos a través de la red. Una **cache** mantiene cerca los datos más usados para que la base de datos trabaje menos.",
        "• Cache-aside: mira en la cache; si falla, lee la base de datos y llena la cache.",
        "• Toda copia en cache puede quedar vieja; los TTL y la invalidación deciden cuánto lo permites.",
        "• Una CDN es una cache de archivos, ubicada en ciudades cerca de tus usuarios."
      ]
    },
    "step-2": {
      "title": "Load balancing",
      "phase": "Piezas base",
      "intro": [
        "Un solo servidor tarde o temprano se queda sin CPU. Un **load balancer** reparte los requests entre muchos servidores idénticos y deja de enviar tráfico a los que están caídos.",
        "• Algoritmos: round-robin, menos conexiones, hash por usuario.",
        "• Los health checks y heartbeats detectan servidores muertos en segundos.",
        "• Los gateways y reverse proxies suman auth, rate limits y ruteo en un solo lugar."
      ]
    },
    "step-3": {
      "title": "Índices y replicación",
      "phase": "Datos a escala",
      "intro": [
        "Las bases de datos se vuelven lentas de dos maneras: leen demasiado, o una sola máquina carga con todo. Un **índice** arregla lo primero; la **replicación** reparte las lecturas y sobrevive a una máquina muerta.",
        "• Un índice es una copia ordenada de una columna que apunta a las filas.",
        "• Los followers copian las escrituras del leader con algo de atraso: ese retraso es el replication lag.",
        "• Los quórums (leer R, escribir W de N copias) cambian velocidad por frescura."
      ]
    },
    "step-4": {
      "title": "Sharding",
      "phase": "Datos a escala",
      "intro": [
        "Cuando los datos ya no caben en una máquina, los divides: cada **shard** guarda parte de las claves. Lo difícil es elegir cómo dividir.",
        "• El sharding por rango mantiene juntos a los vecinos, pero puede crear hot spots.",
        "• El sharding por hash reparte las claves de forma pareja; el consistent hashing deja casi todas en su lugar al sumar un nodo.",
        "• Una clave famosa (una celebridad, una venta relámpago) igual puede saturar un shard."
      ]
    },
    "step-5": {
      "title": "Consistencia",
      "phase": "Datos a escala",
      "intro": [
        "Con copias en muchas máquinas, una lectura puede ver datos viejos. Los **modelos de consistencia** dicen qué puede ver un lector, y CAP dice qué pierdes cuando la red se parte.",
        "• Consistencia fuerte: cada lectura ve la última escritura, a costa de latencia.",
        "• Consistencia eventual: las copias coinciden pronto y las lecturas son rápidas.",
        "• Un Bloom filter responde \"seguro que no está\" casi sin usar memoria."
      ]
    },
    "step-6": {
      "title": "Colas y streams",
      "phase": "Asíncrono",
      "intro": [
        "No todo tiene que pasar mientras el usuario espera. Una **cola de mensajes** deja que un productor rápido pase trabajo a consumidores más lentos, y absorbe los picos.",
        "• El productor responde de inmediato; los workers vacían la cola a su propio ritmo.",
        "• El backpressure pide a los productores que frenen antes de que la cola se desborde.",
        "• Los batch jobs procesan los datos de ayer; los streams procesan cada evento al llegar."
      ]
    },
    "step-7": {
      "title": "Protege el sistema",
      "phase": "Confiabilidad",
      "intro": [
        "A escala, las fallas y las avalanchas son normales. Estos patrones evitan que un mal cliente o un servicio lento lo tumben todo.",
        "• El rate limiting pone un tope a cuántas veces puede llamarte un cliente.",
        "• Un circuit breaker deja de llamar a un servicio que sigue fallando.",
        "• Las idempotency keys hacen seguros los reintentos: un pago nunca se cobra dos veces."
      ]
    },
    "step-8": {
      "title": "Coordinación",
      "phase": "Confiabilidad",
      "intro": [
        "A veces exactamente una máquina debe hacer un trabajo: ser el leader, tener el lock, correr el cron. La **coordinación** es cómo las máquinas acuerdan cuál es, aunque algunas se caigan.",
        "• La elección de leader escoge un nodo y lo reemplaza cuando sus heartbeats se detienen.",
        "• Un lock distribuido necesita un fencing token, o un cliente pausado puede corromper datos.",
        "• El gossip difunde noticias de membresía de nodo en nodo sin un servidor central."
      ]
    },
    "step-9": {
      "title": "No pierdas datos",
      "phase": "Confiabilidad",
      "intro": [
        "Una caída puede ocurrir entre dos líneas de código cualesquiera. Estos patrones aseguran que una escritura quede completa o se deshaga sin riesgo.",
        "• Un write-ahead log registra el cambio antes de aplicarlo, para que la recuperación lo pueda repetir.",
        "• El patrón outbox guarda el evento en la misma transacción que los datos.",
        "• Una saga divide una transacción grande en pasos, cada uno con su deshacer."
      ]
    },
    "step-10": {
      "title": "Push a clientes",
      "phase": "Tiempo real",
      "intro": [
        "Chats, feeds y marcadores en vivo necesitan que el servidor avise al cliente de algo nuevo. Cómo haces **push** decide latencia y costo.",
        "• Polling pregunta una y otra vez; long polling espera; WebSockets y SSE mantienen una conexión abierta.",
        "• Un feed se puede armar cuando se escribe un post (fan-out on write) o cuando se lee (fan-out on read).",
        "• Las celebridades con millones de seguidores suelen ir por el camino de lectura."
      ]
    },
    "step-11": {
      "title": "Diseños clásicos",
      "phase": "Júntalo todo",
      "intro": [
        "Ahora combina las piezas. Cada pregunta clásica es sobre todo dos o tres patrones bien usados, y la entrevista trata de elegir los correctos y decir por qué.",
        "• TinyURL: generación de IDs, un key-value store y una cache.",
        "• Chat: WebSockets, un almacén de mensajes y confirmaciones de entrega.",
        "• Feed y typeahead: fan-out y resultados precalculados."
      ]
    },
    "step-12": {
      "title": "Diseños difíciles",
      "phase": "Júntalo todo",
      "intro": [
        "Las preguntas expertas suman un giro: objetos en movimiento, una avalancha de compradores o dinero que nunca se puede perder. Los patrones son los mismos; los trade-offs se afilan.",
        "• Asignar viajes: un índice geográfico de conductores, actualizado cada pocos segundos.",
        "• Ventas relámpago: una cola delante de un stock estrictamente limitado.",
        "• Pagos: idempotencia, un libro contable (ledger) y conciliación."
      ]
    }
  }
}
);
