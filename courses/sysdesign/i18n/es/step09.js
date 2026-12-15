// Español: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "write-ahead-log": {
    "title": "Write-ahead log",
    "summary": "Un corte de luz parte a la mitad una transferencia bancaria de $100, y un log escrito primero la vuelve a armar.",
    "nodes": {
      "app": { "label": "App del banco", "sub": "$100 Ana → Ben" },
      "db": { "label": "Base de datos", "sub": "aplica escrituras" },
      "wal": { "label": "Write-ahead log", "sub": "archivo append-only" },
      "pages": { "label": "Páginas de datos", "sub": "Ana $500 · Ben $200" },
      "power": { "label": "Corte de luz", "sub": "entre dos escrituras" }
    },
    "edges": {
      "a-d": "transferencia",
      "d-p": "escribe",
      "d-w": "append + fsync",
      "w-p": "replay"
    },
    "steps": [
      {
        "title": "Una transferencia, dos escrituras",
        "text": [
          "Ana le envía $100 a Ben. Para la base de datos son dos cambios separados en disco: quitar $100 de la fila de Ana y sumar $100 a la fila de Ben.",
          "Deben pasar ambos, o ninguno. Los discos escriben una página a la vez."
        ],
        "metrics": [ { "label": "Dinero total", "value": "$700" } ],
        "flows": [ "$100", "Ana −100", "Ben +100" ]
      },
      {
        "title": "Se corta la luz a la mitad",
        "text": [
          "La primera escritura llega: Ana ahora tiene $400. Luego se va la luz antes de tocar la fila de Ben.",
          "Tras reiniciar, las páginas dicen Ana $400, Ben $200. <b>Desaparecieron $100</b>, y nada en disco dice qué estaba pasando."
        ],
        "takeaway": "Una caída puede ocurrir entre dos escrituras cualesquiera.",
        "subs": { "pages": "Ana $400 · Ben $200" },
        "metrics": [ { "label": "Dinero total", "value": "$600" } ],
        "flows": [ "Ana −100" ]
      },
      {
        "title": "Escribe primero la intención",
        "text": [
          "Ahora la base de datos primero agrega un registro a un <b>write-ahead log</b>: \"tx 77: Ana −100, Ben +100\". Fuerza ese registro a disco con fsync.",
          "Agregar al final de un archivo es rápido y es una sola escritura pequeña."
        ],
        "subs": { "pages": "Ana $500 · Ben $200", "wal": "tx 77: Ana −100, Ben +100" },
        "metrics": [ { "label": "Append al log", "value": "≈ 0.1 ms" } ],
        "flows": [ "tx 77" ]
      },
      {
        "title": "Commit, y después toca las páginas",
        "text": [
          "Cuando el registro del log está a salvo, la transferencia queda <b>confirmada</b> (commit): la app recibe \"OK\". Las páginas de datos se actualizan después, incluso sin apuro.",
          "Si falla la propia escritura del log, no se prometió nada y nada cambió."
        ],
        "subs": { "pages": "Ana $400 · Ben $200" },
        "metrics": [ { "label": "Confirmada", "value": "tx 77" } ],
        "flows": [ "OK", "Ana −100" ]
      },
      {
        "title": "Otra caída, y luego replay",
        "text": [
          "La luz se corta en el mismo mal momento. Al reiniciar, la base de datos lee el log y <b>reaplica</b> (replay) cada registro confirmado cuyas páginas no estén al día.",
          "Ben recibe sus $100. Las cuentas vuelven a cuadrar."
        ],
        "takeaway": "Primero el log, después aplicar, replay tras una caída.",
        "subs": { "pages": "Ana $400 · Ben $300" },
        "metrics": [
          { "label": "Dinero total", "value": "$700" },
          { "label": "Perdido", "value": "$0" }
        ],
        "flows": [ "Ben +100" ]
      },
      {
        "title": "Todos usan este truco",
        "text": [
          "Postgres, MySQL, Kafka y los sistemas de archivos llevan un write-ahead log. Un <b>checkpoint</b> periódico baja las páginas a disco para poder borrar los registros viejos del log.",
          "El mismo log también se puede enviar a las réplicas: lo reaplican para mantenerse sincronizadas."
        ],
        "takeaway": "La durabilidad viene del log, no de los archivos de datos.",
        "subs": { "wal": "recortado en checkpoints" },
        "flows": [ "tx 78", "flush" ]
      }
    ],
    "quiz": [
      {
        "q": "Una base de datos le confirma \"guardado\" al cliente. ¿Qué debe estar ya en disco para que esa promesa sobreviva a una caída?",
        "options": [
          "Las páginas de datos actualizadas",
          "El registro del log del cambio",
          "Un backup completo de la tabla",
          "Nada, el cambio vive en memoria hasta el checkpoint"
        ],
        "why": "El registro del log es la promesa. Las páginas se pueden reconstruir a partir de él con un replay tras reiniciar."
      },
      {
        "q": "¿Por qué agregar al log es más rápido que actualizar las páginas de datos directamente?",
        "options": [
          "El log se guarda solo en RAM",
          "El log está comprimido",
          "Es una escritura secuencial al final de un archivo en vez de varias escrituras dispersas",
          "El log se salta el fsync"
        ],
        "why": "Los appends secuenciales son baratos en cualquier disco; las actualizaciones dispersas de páginas no. Por eso escribir el log primero cuesta poco."
      }
    ]
  },
  "outbox-pattern": {
    "title": "El patrón outbox",
    "summary": "Un pedido se guarda pero el servicio de email nunca se entera; una tabla outbox en la misma transacción cierra la brecha.",
    "nodes": {
      "svc": { "label": "Servicio de pedidos", "sub": "checkout" },
      "orders": { "label": "tabla orders", "sub": "#1042 · $58" },
      "outbox": { "label": "tabla outbox", "sub": "eventos por enviar" },
      "broker": { "label": "Message broker", "sub": "topic de Kafka" },
      "relay": { "label": "Relay", "sub": "revisa cada 1 s" },
      "email": { "label": "Servicio de email", "sub": "envía recibos" }
    },
    "edges": {
      "s-o": "INSERT pedido",
      "s-b": "publica",
      "b-e": "pedido creado",
      "s-x": "INSERT evento",
      "x-r": "filas sin enviar",
      "r-b": "publica"
    },
    "groups": {
      "tx": "una transacción de DB"
    },
    "steps": [
      {
        "title": "Guarda el pedido y avisa a todos",
        "text": [
          "Una tienda guarda el pedido #1042 en su base de datos y luego publica \"pedido creado\" en un message broker. El servicio de email escucha y envía el recibo.",
          "Son dos escrituras en dos sistemas distintos. Esto se llama <b>dual write</b>."
        ],
        "metrics": [ { "label": "Pedidos / día", "value": "40,000" } ],
        "flows": [ "#1042", "evento", "evento" ]
      },
      {
        "title": "La caída en el medio",
        "text": [
          "La base de datos confirma el #1042. Un momento después el servicio se reinicia durante un deploy, antes de que corra la llamada de publicar.",
          "El pedido existe, pero el servicio de email nunca se entera. Invierte el orden de las escrituras y tienes el bug opuesto: un recibo de un pedido que nunca se guardó."
        ],
        "takeaway": "Ninguna transacción abarca una base de datos y un broker.",
        "metrics": [ { "label": "Eventos perdidos / día", "value": "≈ 12" } ],
        "flows": [ "#1042" ],
        "callout": "Sin recibo para #1042"
      },
      {
        "title": "Escribe el evento junto al pedido",
        "text": [
          "En vez de publicar, el servicio inserta el evento en una <b>tabla outbox</b> en la misma base de datos, dentro de la misma transacción que el pedido.",
          "Ambas filas se confirman juntas o ninguna. Ya no queda brecha donde caerse."
        ],
        "takeaway": "Una base de datos, una transacción, dos filas.",
        "subs": { "outbox": "1042 · sin enviar" },
        "metrics": [ { "label": "Transacciones", "value": "1" } ],
        "flows": [ "#1042", "evento" ]
      },
      {
        "title": "Un relay se encarga de publicar",
        "text": [
          "Un pequeño proceso <b>relay</b> lee las filas sin enviar de la outbox, publica cada una en el broker y la marca como enviada.",
          "Si el broker está caído, las filas simplemente esperan. El email llega unos segundos tarde en vez de nunca."
        ],
        "subs": { "outbox": "1042 · enviado" },
        "metrics": [
          { "label": "Demora", "value": "≈ 1 s" },
          { "label": "Eventos perdidos", "value": "0" }
        ],
        "flows": [ "1042", "evento", "evento" ]
      },
      {
        "title": "A veces, dos veces",
        "text": [
          "Si el relay se cae después de publicar pero antes de marcar la fila como enviada, vuelve a publicar el evento al reiniciar. La entrega es <b>at-least-once</b>.",
          "Así que el servicio de email guarda los ids de eventos que ya procesó y se salta los repetidos."
        ],
        "takeaway": "Outbox + consumidor idempotente = exactamente un email.",
        "flows": [ "1042", "1042 otra vez" ],
        "callout": "Ya vi el 1042, lo salto"
      },
      {
        "title": "El patrón completo",
        "text": [
          "Escribe datos y evento en una sola transacción; deja que un relay saque el evento. Algunos equipos reemplazan el relay por sondeo con <b>change data capture</b>, que lee el log de la base de datos."
        ],
        "takeaway": "Nunca escribas en dos sistemas a la vez; escribe una vez y luego retransmite.",
        "flows": [ "evento", "evento", "evento", "evento" ]
      }
    ],
    "quiz": [
      {
        "q": "Un servicio actualiza el plan de un usuario en Postgres y debe avisar a facturación por RabbitMQ. Con el patrón outbox, ¿qué pasa dentro de la transacción de la base de datos?",
        "options": [
          "Actualizar el plan y publicar en RabbitMQ",
          "Actualizar el plan e insertar una fila \"plan cambiado\" en una tabla outbox",
          "Solo actualizar el plan; facturación revisa la tabla users",
          "Publicar primero y actualizar el plan si la publicación salió bien"
        ],
        "why": "Solo lo que está en la misma base de datos se puede confirmar de forma atómica, así que el evento se guarda como una fila ahí. Un relay lo publica después."
      },
      {
        "q": "El relay puede publicar un evento dos veces. ¿Qué lo vuelve inofensivo?",
        "options": [
          "Los consumidores se saltan los ids de eventos que ya procesaron",
          "El broker borra los duplicados automáticamente",
          "Correr dos relays en vez de uno",
          "Hacer la tabla outbox de solo lectura"
        ],
        "why": "La outbox da entrega at-least-once. Los consumidores idempotentes convierten eso en un efecto que ocurre una vez."
      }
    ]
  },
  "saga": {
    "title": "Sagas: deshacer en vez de rollback",
    "summary": "Reservar un viaje abarca los servicios de vuelo, hotel y auto; cuando falla el auto, la saga cancela el hotel y el vuelo.",
    "nodes": {
      "orch": { "label": "Servicio de viajes", "sub": "reserva todo el viaje" },
      "flight": { "label": "Vuelos", "sub": "su propia base" },
      "hotel": { "label": "Hoteles", "sub": "su propia base" },
      "car": { "label": "Autos", "sub": "su propia base" },
      "log": { "label": "Log de la saga", "sub": "vuelo ✓ hotel ✓ auto ✗ → deshacer" }
    },
    "edges": {
      "o-f": "reserva",
      "o-h": "reserva",
      "o-c": "reserva",
      "o-l": "registra"
    },
    "steps": [
      {
        "title": "Un viaje, tres bases de datos",
        "text": [
          "Un viajero reserva un viaje de $1,240: vuelo, hotel y auto de alquiler. Cada uno es un servicio separado con su propia base de datos.",
          "Una <b>transacción distribuida</b> sobre las tres mantendría locks en cada una mientras se esperan entre sí: lento y frágil."
        ],
        "metrics": [
          { "label": "Viaje", "value": "$1,240" },
          { "label": "Servicios", "value": "3" }
        ]
      },
      {
        "title": "Paso 1: reserva el vuelo",
        "text": [
          "Una <b>saga</b> divide el viaje en pasos locales. Cada paso se confirma de inmediato en su propio servicio.",
          "El servicio de vuelos aparta el asiento 14C y confirma. Esa parte ya es real."
        ],
        "subs": { "flight": "asiento 14C · $620" },
        "flows": [ "reserva", "OK" ]
      },
      {
        "title": "Paso 2: reserva el hotel",
        "text": [
          "Luego, el servicio de hoteles reserva dos noches en su propia <b>transacción local</b> y también confirma.",
          "Dos de tres pasos están hechos, y ambos ya están escritos en sus bases de datos. No queda nada que \"hacer rollback\" en el sentido habitual."
        ],
        "subs": { "hotel": "2 noches · $380" },
        "metrics": [ { "label": "Confirmado", "value": "$1,000" } ],
        "flows": [ "reserva", "OK" ]
      },
      {
        "title": "El paso 3 falla: no quedan autos",
        "text": [
          "El servicio de autos responde: agotado. El viaje no puede hacerse, pero el viajero ya tiene un vuelo y un hotel que no usará. Eso es un <b>fallo parcial</b>."
        ],
        "subs": { "car": "0 autos el 3 de mayo" },
        "metrics": [ { "label": "Confirmado", "value": "$1,000" } ],
        "flows": [ "reserva", "agotado" ],
        "callout": "409: no hay autos disponibles"
      },
      {
        "title": "Deshaz con compensaciones",
        "text": [
          "Cada paso tiene una <b>acción compensatoria</b>: un paso opuesto que cancela su efecto. La saga las corre en orden inverso: cancela el hotel, luego cancela el vuelo.",
          "Los datos nunca hicieron rollback; se deshicieron con escrituras nuevas."
        ],
        "takeaway": "Una saga no hace rollback; compensa.",
        "subs": { "hotel": "cancelado · reembolsado", "flight": "cancelado · reembolsado" },
        "labels": { "o-h": "cancela", "o-f": "cancela" },
        "metrics": [ { "label": "Confirmado", "value": "$0" } ],
        "flows": [ "cancela", "cancela" ]
      },
      {
        "title": "Recuerda dónde vas",
        "text": [
          "El servicio de viajes escribe cada paso en un log de la saga, así si se cae a mitad de camino puede retomar o compensar al reiniciar. Un coordinador central así se llama <b>orquestación</b>.",
          "Las compensaciones deben poder reintentarse sin riesgo, y algunos efectos (un email ya enviado) solo admiten una disculpa."
        ],
        "takeaway": "Cada paso: hazlo, regístralo y sabe cómo deshacerlo.",
        "metrics": [ { "label": "Estado final", "value": "nada reservado" } ],
        "flows": [ "hotel deshecho", "vuelo deshecho" ]
      }
    ],
    "quiz": [
      {
        "q": "Una saga de pedido reservó stock y luego falló el cobro de la tarjeta. ¿Qué debería pasar después?",
        "options": [
          "Hacer rollback de la base de stock al momento antes del pedido",
          "Correr la compensación: liberar el stock reservado",
          "Reintentar el cobro para siempre hasta que funcione",
          "Dejar el stock reservado; un job nocturno lo notará"
        ],
        "why": "Los pasos anteriores ya se confirmaron. Una saga los deshace con acciones compensatorias explícitas, en orden inverso."
      },
      {
        "q": "¿Por qué las sagas necesitan que las compensaciones sean idempotentes?",
        "options": [
          "Para que corran más rápido",
          "Porque el coordinador puede reenviar un cancelar tras una caída o timeout",
          "Porque las bases de datos prohíben borrar filas",
          "Para que dos sagas compartan un log"
        ],
        "why": "Tras una caída, el coordinador no puede saber si su cancelación llegó, así que la envía de nuevo. Correrla dos veces debe tener el mismo efecto que una."
      }
    ]
  }
});
