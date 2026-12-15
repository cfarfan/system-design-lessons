// Español: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "token-bucket": {
    "title": "Rate limiting con token bucket",
    "summary": "Un balde de 10 tokens que se rellena a 5 por segundo deja que un cliente haga una pequeña ráfaga y luego lo mantiene en 5 requests por segundo.",
    "nodes": {
      "cl": { "label": "App cliente", "sub": "una API key" },
      "lim": { "label": "Rate limiter", "sub": "en el gateway" },
      "api": { "label": "API de pedidos", "sub": "el trabajo real" },
      "refill": { "label": "Relleno", "sub": "+5 tokens/s" },
      "t0": { "label": "" },
      "t1": { "label": "" },
      "t2": { "label": "" },
      "t3": { "label": "" },
      "t4": { "label": "" },
      "t5": { "label": "" },
      "t6": { "label": "" },
      "t7": { "label": "" },
      "t8": { "label": "" },
      "t9": { "label": "" },
      "rule": { "label": "Ráfaga ≤ 10 · promedio ≤ 5/s", "sub": "tamaño del balde · relleno" }
    },
    "edges": {
      "c-l": "request",
      "l-a": "permitido",
      "take": "toma 1",
      "fill": "agrega"
    },
    "groups": {
      "g-bucket": "Balde · máx. 10"
    },
    "steps": [
      {
        "title": "Un balde por cliente",
        "text": [
          "Una API pública le da a cada cliente un <b>token bucket</b>: hasta 10 tokens, rellenados a 5 por segundo. Empieza lleno.",
          "El limiter revisa el balde antes de que cualquier request llegue a la API real."
        ],
        "metrics": [
          { "label": "Tokens", "value": "10 / 10" },
          { "label": "Relleno", "value": "5/s" }
        ]
      },
      {
        "title": "Cada request gasta un token",
        "text": [
          "Llega un request. El limiter saca un token del balde y lo deja pasar. Quedan nueve tokens.",
          "Sin contador compartido por segundo, sin alinear relojes: solo \"¿hay un token?\""
        ],
        "metrics": [ { "label": "Tokens", "value": "9 / 10" } ],
        "flows": [ "req", "token", "ok" ]
      },
      {
        "title": "Una ráfaga de 20 vacía el balde",
        "text": [
          "Ahora un script con bugs dispara 20 requests en el mismo instante. Los primeros 10 encuentran un token cada uno y pasan. Este es el margen de <b>ráfaga</b>: los picos cortos están bien."
        ],
        "metrics": [
          { "label": "Tokens", "value": "0 / 10" },
          { "label": "Pasaron", "value": "10" }
        ],
        "flows": [ "20 req", null, "10 ok" ]
      },
      {
        "title": "Balde vacío: 429",
        "text": [
          "Los otros 10 requests encuentran el balde vacío. El limiter responde <code>429 Too Many Requests</code> al instante, y la API de pedidos nunca los ve. Al cliente se le dice cuándo reintentar."
        ],
        "takeaway": "Sin token no hay request: se rechaza antes de que cueste algo.",
        "metrics": [
          { "label": "Tokens", "value": "0 / 10" },
          { "label": "Rechazados", "value": "10" }
        ],
        "flows": [ "req", "429" ],
        "callout": "429 · Retry-After: 1"
      },
      {
        "title": "Un segundo después: vuelven 5 tokens",
        "text": [
          "El balde se <b>rellena</b> a un ritmo fijo de 5 tokens por segundo, nunca por encima de 10. Tras un segundo pueden pasar 5 reintentos; tras dos segundos el balde vuelve a estar lleno."
        ],
        "metrics": [
          { "label": "Tokens", "value": "5 / 10" },
          { "label": "Lleno en", "value": "1 s" }
        ],
        "flows": [ "+5" ]
      },
      {
        "title": "Dos números, dos promesas",
        "text": [
          "El tamaño del balde fija qué tan grande puede ser una ráfaga; el ritmo de relleno fija el promedio a largo plazo. Un cliente que se queda en 5 requests por segundo nunca ve un 429. Uno que inunda pasa 10, y después 5 por segundo."
        ],
        "takeaway": "Token bucket: capacidad = ráfaga permitida, relleno = promedio permitido.",
        "metrics": [
          { "label": "Ráfaga", "value": "10" },
          { "label": "Sostenido", "value": "5/s" }
        ],
        "flows": [ "5/s", null, "+5/s" ]
      }
    ],
    "quiz": [
      {
        "q": "Un balde guarda 100 tokens y se rellena a 10 por segundo. Un cliente estuvo inactivo un minuto y luego envía 150 requests de golpe. ¿Cuántos pasan de inmediato?",
        "options": [ "10", "100", "150", "600" ],
        "why": "El balde nunca guarda más que su capacidad, por mucho que el cliente haya esperado. Pasan 100; el resto recibe 429 hasta que se rellenen tokens."
      },
      {
        "q": "Quieres permitir 1,000 requests por minuto en promedio pero evitar que un cliente envíe los 1,000 en el primer segundo. ¿Qué ajustas?",
        "options": [
          "Subir el ritmo de relleno",
          "Achicar la capacidad del balde, mantener el relleno",
          "Quitar el balde y contar por minuto",
          "Sumar más servidores de API"
        ],
        "why": "La capacidad limita la ráfaga; el relleno fija el promedio. Un balde más chico con el mismo relleno mantiene el promedio y limita los picos."
      }
    ]
  },
  "circuit-breaker": {
    "title": "Circuit breaker",
    "summary": "Un proveedor de pagos lento ocupa cada thread del checkout con timeouts de 5 s, hasta que un breaker deja de llamarlo y falla rápido.",
    "nodes": {
      "ck": { "label": "Servicio checkout", "sub": "procesa pedidos" },
      "th": { "label": "Pool de threads", "sub": "15 / 200 ocupados" },
      "br": { "label": "Circuit breaker", "sub": "CLOSED · pasan llamadas" },
      "pv": { "label": "Proveedor de pagos", "sub": "responde en 300 ms" },
      "fb": { "label": "Fallback", "sub": "\"Pago pendiente, te enviaremos un email\"" }
    },
    "edges": {
      "ck-pv": "cobro",
      "ck-br": "cobro",
      "br-pv": "llamada"
    },
    "steps": [
      {
        "title": "Una dependencia sana",
        "text": [
          "El checkout de una tienda online llama a un proveedor externo de pagos por cada pedido. En un día normal responde en 300 ms, y solo 15 de los 200 threads de requests están ocupados a la vez."
        ],
        "metrics": [
          { "label": "Proveedor", "value": "300 ms" },
          { "label": "Threads ocupados", "value": "15 / 200" }
        ],
        "flows": [ "cobro", "ok" ]
      },
      {
        "title": "El proveedor se pone lento y te arrastra",
        "text": [
          "El proveedor tiene un mal día: las llamadas ahora se cuelgan hasta tu timeout de 5 s. Cada llamada en espera ocupa un thread, así que en segundos los 200 están atascados. Hasta las páginas que no tocan pagos dejan de cargar.",
          "Una sola dependencia lenta tumbó toda la tienda: una <b>falla en cascada</b>."
        ],
        "subs": { "pv": "colgado hasta timeout 5 s", "th": "200 / 200 ocupados" },
        "metrics": [
          { "label": "Proveedor", "value": "timeout 5 s" },
          { "label": "Threads ocupados", "value": "200 / 200" }
        ],
        "flows": [ "cobro", "timeout 5 s" ]
      },
      {
        "title": "Pon un breaker en el camino",
        "text": [
          "Envuelve la llamada en un <b>circuit breaker</b>. Cuenta los resultados recientes. Tras 5 fallas seguidas se dispara: el estado pasa de CLOSED a OPEN, como un fusible en tu casa."
        ],
        "takeaway": "El breaker vigila las fallas y se dispara antes de que se acaben los threads.",
        "subs": { "br": "5 fallas → OPEN" },
        "metrics": [ { "label": "Fallas seguidas", "value": "5 / 5" } ],
        "flows": [ "falla" ]
      },
      {
        "title": "Open: falla rápido, ni siquiera llames",
        "text": [
          "Mientras está OPEN, el breaker rechaza las llamadas de pago en 1 ms sin tocar al proveedor. El checkout muestra un <b>fallback</b>: el pedido se guarda como \"pago pendiente\" y se reintenta después. Los threads quedan libres otra vez y el resto de la tienda funciona."
        ],
        "subs": { "br": "OPEN · rechaza en 1 ms", "th": "12 / 200 ocupados" },
        "metrics": [
          { "label": "Respuesta", "value": "1 ms" },
          { "label": "Threads ocupados", "value": "12 / 200" }
        ],
        "flows": [ "cobro", "falla rápido" ]
      },
      {
        "title": "Half-open: envía un request de prueba",
        "text": [
          "Tras 30 s el breaker pasa a <b>HALF-OPEN</b> y deja pasar una sola llamada de prueba. Todos los demás siguen recibiendo la falla rápida. Si la prueba falla, el breaker se abre otros 30 s."
        ],
        "subs": { "br": "HALF-OPEN · 1 prueba", "pv": "responde en 300 ms" },
        "metrics": [ { "label": "Abierto por", "value": "30 s" } ],
        "flows": [ "prueba", "300 ms ok" ],
        "callout": "Espera 30 s y prueba una sola llamada"
      },
      {
        "title": "Sano otra vez: cierra el circuito",
        "text": [
          "La prueba salió bien, así que el breaker se cierra y el tráfico fluye normal. La tienda sobrevivió la caída con errores rápidos en vez de un sitio congelado, y se recuperó sin que nadie tocara un interruptor."
        ],
        "takeaway": "Closed → open con fallas → half-open tras una pausa → closed cuando una prueba funciona.",
        "subs": { "br": "CLOSED · pasan llamadas", "th": "15 / 200 ocupados" },
        "metrics": [
          { "label": "Proveedor", "value": "300 ms" },
          { "label": "Threads ocupados", "value": "15 / 200" }
        ],
        "flows": [ "cobro", null ]
      }
    ],
    "quiz": [
      {
        "q": "Tu servicio de recomendaciones empieza a dar timeouts. Las páginas de producto lo esperan y todo el sitio se pone lento. ¿Qué hace un circuit breaker en esa llamada?",
        "options": [
          "Hace más rápido el servicio de recomendaciones",
          "Reintenta cada llamada 3 veces hasta que funcione",
          "Deja de llamarlo un rato y muestra las páginas sin recomendaciones",
          "Reinicia el servicio de recomendaciones"
        ],
        "why": "Un breaker no puede arreglar la dependencia; limita el daño fallando rápido y dejándote servir un fallback."
      },
      {
        "q": "¿Por qué el breaker deja pasar UN solo request en el estado half-open?",
        "options": [
          "Para probar la recuperación sin inundar un servicio que quizá sigue enfermo",
          "Porque el proveedor solo acepta un request",
          "Para ahorrar dinero en llamadas a la API",
          "Porque half-open significa la mitad del tráfico"
        ],
        "why": "Un servicio que lucha puede volver a caer con una ola completa de tráfico. Una sola sonda te dice si es seguro reabrir las puertas."
      }
    ]
  },
  "idempotency-keys": {
    "title": "Las idempotency keys hacen seguros los reintentos",
    "summary": "Un cobro de $49 sale bien pero la respuesta se pierde; la app reintenta, y una key asegura que la tarjeta se cobre una vez.",
    "nodes": {
      "app": { "label": "App de compras", "sub": "en un tren" },
      "api": { "label": "API de pagos", "sub": "tu servidor" },
      "card": { "label": "Red de tarjetas", "sub": "mueve el dinero" },
      "ks": { "label": "Almacén de keys", "sub": "key → resultado guardado" },
      "rule": { "label": "Misma key → misma respuesta", "sub": "keys guardadas 24 h" }
    },
    "edges": {
      "a-p": "paga $49",
      "p-c": "cobro",
      "p-k": "¿key?"
    },
    "steps": [
      {
        "title": "El cobro funciona, la respuesta se pierde",
        "text": [
          "Tocas \"Pagar $49\" en un tren. El servidor cobra la tarjeta con éxito, pero el tren entra a un túnel y la respuesta nunca llega a tu celular. La app solo ve un <b>timeout</b>.",
          "¿Pagó o no? La app no puede saberlo."
        ],
        "metrics": [ { "label": "Cobrado", "value": "$49" } ],
        "flows": [ "$49", "cobro", "ok", "perdida" ],
        "callout": "El request venció. ¿Reintentar?"
      },
      {
        "title": "Un reintento a ciegas cobra dos veces",
        "text": [
          "La app hace lo sensato y reintenta. El servidor ve lo que parece un pago totalmente nuevo y cobra la tarjeta otra vez. El cliente paga $98 por un pedido y llama a soporte."
        ],
        "takeaway": "Las redes fallan después de hecho el trabajo, así que los reintentos son inevitables.",
        "metrics": [ { "label": "Cobrado", "value": "$98" } ],
        "flows": [ "reintenta $49", "cobro" ]
      },
      {
        "title": "Envía una key con el request",
        "text": [
          "Arréglalo: cuando tocas Pagar, la app crea una <b>idempotency key</b> al azar para esta compra y la envía en cada intento. El servidor busca primero la key. Key nueva: cobra la tarjeta y guarda el resultado bajo esa key."
        ],
        "subs": { "ks": "7f3a → cobrado $49" },
        "metrics": [ { "label": "Cobrado", "value": "$49" } ],
        "flows": [ "key 7f3a", "¿nueva?", "cobro", "guarda" ],
        "callout": "Idempotency-Key: 7f3a…"
      },
      {
        "title": "El reintento encuentra la key",
        "text": [
          "La respuesta se pierde otra vez, así que la app reintenta con la misma key. El servidor encuentra 7f3a en el almacén y devuelve la respuesta guardada. Nunca llama a la red de tarjetas, así que el cliente sigue pagando $49 una sola vez."
        ],
        "takeaway": "Misma key, mismo resultado: un reintento se vuelve una repetición inofensiva.",
        "metrics": [
          { "label": "Cobrado", "value": "$49" },
          { "label": "Llamadas a tarjeta", "value": "1" }
        ],
        "flows": [ "reintenta 7f3a", "busca", "hallada", "pagado $49" ]
      },
      {
        "title": "Reintenta sin miedo",
        "text": [
          "Ahora la app puede reintentar cuantas veces quiera. Las keys viven 24 horas, suficiente para cualquier reintento. Una operación que da el mismo resultado sin importar cuántas veces corra es <b>idempotente</b>."
        ],
        "metrics": [
          { "label": "Reintentos", "value": "3" },
          { "label": "Cobrado", "value": "$49" }
        ],
        "flows": [ "reintenta", "pagado $49" ]
      }
    ],
    "quiz": [
      {
        "q": "¿Dónde se debe crear la idempotency key?",
        "options": [
          "En el servidor, por cada request que recibe",
          "En el cliente, una vez por acción del usuario, reutilizada en cada reintento",
          "En el cliente, una nueva por cada reintento",
          "En la red de tarjetas"
        ],
        "why": "La key debe identificar la intención (\"esta compra\"), así que el cliente la crea una vez y envía la misma en cada reintento."
      },
      {
        "q": "¿Qué request ya es idempotente sin ninguna key?",
        "options": [
          "POST /charge amount=49",
          "PUT /users/42/email = \"a@b.com\"",
          "POST /orders",
          "POST /counter/increment"
        ],
        "why": "Poner un valor en lo mismo dos veces deja el mismo estado. Crear, cobrar o incrementar cambia el estado en cada llamada."
      }
    ]
  }
});
