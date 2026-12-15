// Español: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-ride-matching": {
    "title": "Diseña la asignación de viajes",
    "summary": "Los conductores reportan su ubicación cada 4 s a un índice geohash; una pasajera en el centro se asigna a uno de 3 conductores a menos de 1 km.",
    "nodes": {
      "drv": { "label": "Conductores", "sub": "GPS cada 4 s" },
      "loc": { "label": "Ubicaciones", "sub": "lat/long → celda" },
      "cw": { "label": "9q8yv", "sub": "0 conductores" },
      "cc": { "label": "9q8yy", "sub": "2 conductores" },
      "ce": { "label": "9q8yz", "sub": "1 conductor" },
      "rider": { "label": "Pasajera", "sub": "centro, 6:05 pm" },
      "match": { "label": "Servicio de match", "sub": "busca, rankea, ofrece" }
    },
    "edges": {
      "d-l": "ubicación",
      "l-c": "actualiza",
      "l-e": "se movió",
      "r-m": "pide",
      "m-c": "¿cerca?",
      "m-e": "vecinas",
      "m-d": "oferta"
    },
    "groups": {
      "geo": "índice geo"
    },
    "steps": [
      {
        "title": "Una avalancha de actualizaciones diminutas",
        "text": [
          "Una app de viajes a escala de ciudad tiene 1M de conductores activos. Cada celular envía su posición cada 4 segundos.",
          "Son <b>250k escrituras de ubicación por segundo</b>, y cada una importa solo unos segundos. Una tabla normal con un índice sobre lat/long se derretiría."
        ],
        "metrics": [
          { "label": "Conductores", "value": "1M" },
          { "label": "Actualizaciones", "value": "250k / s" }
        ],
        "flows": [ "lat, long" ]
      },
      {
        "title": "Corta el mapa en celdas",
        "text": [
          "Un <b>geohash</b> convierte un lat/long en un string corto; los puntos cercanos comparten prefijo. Seis caracteres nombran una celda de unos 1.2 km × 0.6 km.",
          "El servicio de ubicaciones pone a cada conductor en el conjunto de su celda, guardado en memoria (por ejemplo, Redis)."
        ],
        "takeaway": "Buscar cerca se vuelve \"mira en estas pocas celdas\".",
        "subs": { "cc": "3 conductores" },
        "flows": [ "conductor 42" ],
        "callout": "37.7793, −122.4193 → celda 9q8yy"
      },
      {
        "title": "Las celdas cambian todo el tiempo",
        "text": [
          "El conductor 42 cruza una calle hacia la celda siguiente: se quita de 9q8yy y se agrega a 9q8yz. Cada entrada además tiene un <b>time to live</b> de 10 s, así un celular que se calla sale solo.",
          "Aquí no se guarda historial; los viajes se registran en otro lado."
        ],
        "subs": { "cc": "2 conductores", "ce": "1 conductor" },
        "metrics": [ { "label": "TTL de entrada", "value": "10 s" } ],
        "flows": [ "conductor 42" ]
      },
      {
        "title": "Una pasajera pide un auto",
        "text": [
          "Una pasajera en el centro toca \"Pedir\". El <b>servicio de match</b> recibe su posición y calcula su celda: 9q8yy, una de las más concurridas de la ciudad a las 6 pm."
        ],
        "metrics": [ { "label": "Pedidos", "value": "≈ 2k / s" } ],
        "flows": [ "9q8yy" ]
      },
      {
        "title": "Busca en la celda y sus vecinas",
        "text": [
          "La pasajera puede estar cerca del borde de una celda, así que el servicio lee su celda y las 8 <b>celdas vecinas</b> que la rodean.",
          "Eso da 3 conductores a menos de 1 km. Los rankea por tiempo real de manejo, no por distancia en línea recta."
        ],
        "metrics": [
          { "label": "Candidatos", "value": "3 a < 1 km" },
          { "label": "Mejor ETA", "value": "3 min" }
        ],
        "flows": [ "lee", "lee", "2", "1" ]
      },
      {
        "title": "Ofrece a un conductor a la vez",
        "text": [
          "El mejor conductor recibe una <b>oferta</b> con 15 segundos para aceptar, y queda bloqueado para que a ningún otro pasajero se le ofrezca el mismo auto. Si rechaza o se vence, pasa al siguiente.",
          "El conductor 42 acepta; la pasajera ve el auto en el mapa."
        ],
        "metrics": [
          { "label": "Para aceptar", "value": "15 s" },
          { "label": "Tiempo de match", "value": "≈ 4 s" }
        ],
        "flows": [ "oferta", "acepta", "auto en 3 min" ]
      },
      {
        "title": "El diseño completo",
        "text": [
          "Camino de escritura: los conductores envían ubicaciones a un índice geohash en memoria, con TTL cortos. Camino de lectura: celda de la pasajera más vecinas, rankear por ETA, ofrecer con un bloqueo.",
          "Divide el índice en shards por ciudad o región; un centro muy concurrido se puede partir en celdas más chicas."
        ],
        "takeaway": "Convierte \"¿quién está cerca de mí?\" en una búsqueda en unas pocas celdas conocidas.",
        "flows": [ "gps", "actualiza", "pide", "lee" ]
      }
    ],
    "quiz": [
      {
        "q": "¿Por qué el servicio de match lee las 8 celdas vecinas además de la celda de la pasajera?",
        "options": [
          "Para repartir la carga entre servidores",
          "Un conductor a 50 m puede estar en la celda de al lado si la pasajera está cerca de un borde",
          "Las celdas vecinas guardan el historial de los conductores",
          "Geohash exige leer 9 celdas"
        ],
        "why": "Los bordes de las celdas son arbitrarios. Revisar el anillo alrededor atrapa conductores cercanos al otro lado de un borde."
      },
      {
        "q": "Una celda del centro tiene 400 conductores en hora pico y las búsquedas se ponen lentas. ¿Qué arreglo tiene sentido?",
        "options": [
          "Usar geohashes más largos (celdas más chicas) en zonas densas",
          "Pedir a los conductores que actualicen cada 60 s",
          "Mover el índice a una base de datos relacional",
          "Devolver el primer conductor que encuentres"
        ],
        "why": "El tamaño de celda debe seguir a la densidad. Celdas más chicas en el centro mantienen chica cada búsqueda; los suburbios tranquilos pueden usar celdas más grandes."
      }
    ]
  },
  "design-flash-sale": {
    "title": "Diseña una venta relámpago de entradas",
    "summary": "1M de fans quieren 50k asientos a las 10:00: una sala de espera, un contador de stock atómico y reservas de 10 minutos mantienen la venta justa y sin sobreventa.",
    "nodes": {
      "fans": { "label": "Fans", "sub": "1M a las 10:00" },
      "room": { "label": "Sala de espera", "sub": "deja pasar 2,000/s" },
      "api": { "label": "Servicio de reservas", "sub": "vende asientos" },
      "stock": { "label": "Contador", "sub": "quedan 50,000" },
      "holds": { "label": "Reservas", "sub": "vencen en 10 min" },
      "pay": { "label": "Pago", "sub": "$90 por asiento" }
    },
    "edges": {
      "f-a": "¡Comprar!",
      "f-r": "entra",
      "r-a": "tu turno",
      "a-s": "DECR",
      "a-h": "reserva",
      "h-p": "paga"
    },
    "steps": [
      {
        "title": "1M de personas, un botón, 50k asientos",
        "text": [
          "Una gira de estadios sale a la venta a las 10:00. Un millón de fans tocan \"Comprar\" en los mismos dos segundos por 50,000 asientos.",
          "Enviado directo al servicio de reservas, eso es una <b>thundering herd</b>: 500k requests por segundo, timeouts y fans enojados reintentando."
        ],
        "metrics": [
          { "label": "Fans", "value": "1M" },
          { "label": "Asientos", "value": "50,000" },
          { "label": "Pico", "value": "500k req/s" }
        ],
        "flows": [ "comprar" ]
      },
      {
        "title": "Una sala de espera virtual",
        "text": [
          "Pon una <b>sala de espera</b> delante. Cada fan recibe un lugar en la fila y una página que muestra su posición; la sala deja pasar a 2,000 personas por segundo.",
          "El servicio de reservas solo ve una carga que puede manejar, y la fila es justa: el primero que llega, primero se atiende."
        ],
        "takeaway": "Convierte un pico en una fila constante.",
        "metrics": [ { "label": "Carga de reservas", "value": "2,000 / s" } ],
        "flows": [ "entra", "siguiente" ],
        "callout": "Eres el #412,881. Unos 3 min."
      },
      {
        "title": "Nunca sobrevendas: un contador atómico",
        "text": [
          "El stock vive en un contador, por ejemplo en Redis. Cada comprador corre un <b>decremento atómico</b>: si el resultado es ≥ 0, tienes asiento; si es menor que 0, agotado.",
          "Dos compradores nunca pueden obtener el mismo último asiento, y no se mantiene ningún lock."
        ],
        "subs": { "stock": "quedan 49,999" },
        "metrics": [ { "label": "Sobreventa", "value": "0" } ],
        "flows": [ "DECR", "49,999" ]
      },
      {
        "title": "Reserva el asiento, inicia un temporizador",
        "text": [
          "El comprador ahora tiene una <b>reserva</b>: un asiento apartado que vence en 10 minutos. Nadie más puede tomarlo mientras dure.",
          "El fan ve una cuenta regresiva y va al checkout."
        ],
        "flows": [ "reserva A17" ],
        "callout": "Asiento A17 · vence 10:14"
      },
      {
        "title": "Paga antes de que termine el tiempo",
        "text": [
          "El checkout cobra $90. Cuando el pago sale bien, la reserva se vuelve una entrada definitiva.",
          "El pago puede tardar un minuto y puede fallar; la reserva lo hace seguro, porque el asiento no se vende dos veces ni se pierde."
        ],
        "subs": { "holds": "A17 → entrada" },
        "flows": [ "$90", "pagado" ]
      },
      {
        "title": "Las reservas vencidas vuelven a la venta",
        "text": [
          "Cerca de 1 de cada 5 fans nunca paga. Cuando una reserva vence, el servicio vuelve a incrementar el contador y el asiento regresa a la gente que sigue en la fila.",
          "Por eso las reservas deben ser <b>cortas</b>: las reservas largas le quitan asientos a los compradores reales."
        ],
        "subs": { "stock": "+1 de vuelta a la venta", "holds": "10,000 vencidas" },
        "labels": { "a-s": "INCR" },
        "metrics": [
          { "label": "Abandonadas", "value": "≈ 20%" },
          { "label": "Revendidas", "value": "10,000" }
        ],
        "flows": [ "vencida", "INCR" ]
      },
      {
        "title": "El diseño completo",
        "text": [
          "Sala de espera para dar forma al pico, contador atómico para la corrección, reservas cortas con vencimiento para que el stock nunca quede trabado, y el pago al final.",
          "Agotado en 25 minutos; cero asientos vendidos dos veces."
        ],
        "takeaway": "Pon a la multitud en fila, decrementa de forma atómica, reserva por poco tiempo.",
        "subs": { "stock": "quedan 0", "holds": "50,000 entradas" },
        "labels": { "a-s": "DECR" },
        "metrics": [
          { "label": "Agotado en", "value": "25 min" },
          { "label": "Sobreventa", "value": "0" }
        ],
        "flows": [ "entra", "siguiente", "DECR", "reserva", "paga" ]
      }
    ],
    "quiz": [
      {
        "q": "Dos compradores leen \"queda 1 asiento\" de la base de datos en el mismo momento y ambos escriben \"quedan 0\". ¿Qué salió mal?",
        "options": [
          "La sala de espera dejó pasar a demasiada gente",
          "Leer y luego escribir no es atómico; un solo decremento atómico le daría el asiento a uno solo",
          "El tiempo de reserva era demasiado corto",
          "El pago corrió antes de la reserva"
        ],
        "why": "Una lectura y una escritura separadas dejan que dos requests se intercalen. Un decremento atómico (o un update condicional) hace del chequeo y el cambio un solo paso."
      },
      {
        "q": "¿Por qué las reservas de asientos vencen a los 10 minutos y no a las 24 horas?",
        "options": [
          "Redis no puede guardar claves por más tiempo",
          "Las reservas abandonadas les quitarían asientos a fans listos para pagar",
          "Los pagos tardan exactamente 10 minutos",
          "Para ahorrar almacenamiento"
        ],
        "why": "Una reserva es un lock temporal sobre un stock escaso. Un vencimiento corto devuelve los asientos no pagados a la fila mientras la demanda sigue ahí."
      }
    ]
  },
  "design-payments": {
    "title": "Diseña un sistema de pagos",
    "summary": "Un pedido de $30 se cobra exactamente una vez: una idempotency key, una llamada al proveedor de pagos, un webhook, un ledger de partida doble y conciliación nocturna.",
    "nodes": {
      "shop": { "label": "Checkout", "sub": "pedido #5521 · $30" },
      "pay": { "label": "Servicio de pagos", "sub": "dueño del estado del pago" },
      "idem": { "label": "Idempotency keys", "sub": "key → resultado" },
      "psp": { "label": "Proveedor de tarjetas", "sub": "PSP, p. ej. Stripe" },
      "ledger": { "label": "Ledger", "sub": "append-only" },
      "recon": { "label": "Conciliación", "sub": "job nocturno" }
    },
    "edges": {
      "s-p": "paga $30",
      "p-i": "¿key vista?",
      "p-x": "cobro",
      "x-p": "webhook",
      "p-l": "2 asientos",
      "l-r": "nuestros registros",
      "x-r": "archivo de liquidación"
    },
    "steps": [
      {
        "title": "El reintento que cobra dos veces",
        "text": [
          "Un cliente paga $30 por el pedido #5521. El request vence en una red móvil inestable, así que la app reintenta.",
          "Si el primer intento sí pasó, un servicio ingenuo cobra la tarjeta <b>dos veces</b>. En pagos, \"at least once\" es un bug."
        ],
        "metrics": [
          { "label": "Pedido", "value": "$30" },
          { "label": "Cobrado", "value": "$60" }
        ],
        "flows": [ "paga $30", "reintenta $30" ]
      },
      {
        "title": "Una key por intención",
        "text": [
          "El checkout crea una <b>idempotency key</b> una vez por pedido y la envía en cada intento. El servicio guarda cada key con su resultado.",
          "Un reintento con la misma key recibe la respuesta guardada; no se hace un segundo cobro."
        ],
        "takeaway": "Misma key, mismo resultado, un cobro.",
        "subs": { "idem": "k-5521 → cobrado" },
        "metrics": [ { "label": "Cobrado", "value": "$30" } ],
        "flows": [ "key k-5521", "¿k-5521?", "ya hecho" ]
      },
      {
        "title": "Llama al proveedor de pagos",
        "text": [
          "El servicio registra el pago como <b>pendiente</b> y luego le pide al proveedor de tarjetas (proveedor de servicios de pago, o PSP) que cobre $30, pasándole la misma key para que el proveedor también deduplique.",
          "El proveedor habla con las redes de tarjetas y el banco; eso puede tardar segundos."
        ],
        "subs": { "pay": "pago: pendiente" },
        "metrics": [ { "label": "Llamada al PSP", "value": "≈ 1.5 s" } ],
        "flows": [ "cobra $30" ]
      },
      {
        "title": "El webhook confirma",
        "text": [
          "La respuesta final llega como un <b>webhook</b> firmado: \"pago exitoso\". Los webhooks pueden llegar tarde, dos veces o desordenados, así que el servicio procesa cada id de evento una sola vez.",
          "Recién ahora el pago se marca como exitoso."
        ],
        "subs": { "pay": "pago: exitoso" },
        "flows": [ "exitoso" ],
        "callout": "evt_88f · payment.succeeded · $30.00 recibido"
      },
      {
        "title": "Escribe ambos lados en el ledger",
        "text": [
          "El dinero se registra en un <b>ledger de partida doble</b>: cada movimiento son dos filas que se compensan. Débito al cliente por $30, crédito al comercio por $30.",
          "Las filas nunca se editan; un reembolso son dos filas nuevas. La suma de todas las filas siempre es cero."
        ],
        "takeaway": "Si no suma cero, algo está mal.",
        "subs": { "ledger": "suma de asientos = $0" },
        "metrics": [
          { "label": "Débitos", "value": "$30" },
          { "label": "Créditos", "value": "$30" },
          { "label": "Saldo", "value": "$0" }
        ],
        "flows": [ "−$30 cliente", "+$30 comercio" ]
      },
      {
        "title": "Compara con el proveedor cada noche",
        "text": [
          "Cada noche un job de <b>conciliación</b> compara el ledger con el archivo de liquidación del proveedor, línea por línea.",
          "Casi todas las noches todo coincide. Cualquier diferencia, como un cobro que tiene el proveedor pero falta en el ledger, se marca para que la revise una persona."
        ],
        "subs": { "recon": "1 diferencia marcada" },
        "metrics": [
          { "label": "Coinciden", "value": "120,000" },
          { "label": "Por revisar", "value": "1" }
        ],
        "flows": [ "120,000 filas", "120,001 filas" ]
      },
      {
        "title": "El diseño completo",
        "text": [
          "Las idempotency keys frenan los cobros dobles, el proveedor mueve el dinero, los webhooks lo confirman, el ledger de partida doble lo registra y la conciliación lo demuestra.",
          "Aquí la corrección le gana a la velocidad: cada paso se puede reintentar sin riesgo."
        ],
        "takeaway": "Dinero exactly-once = idempotencia + ledger + conciliación.",
        "subs": { "recon": "todo coincide" },
        "flows": [ "paga", "cobro", "ok", "asientos" ]
      }
    ],
    "quiz": [
      {
        "q": "Un cliente reintenta un pago con una idempotency key NUEVA cada vez. ¿Qué pasa?",
        "options": [
          "El servicio igual detecta el duplicado",
          "Cada reintento parece un pago nuevo y puede cobrar otra vez",
          "El proveedor los rechaza todos",
          "El ledger lo corrige automáticamente"
        ],
        "why": "La key identifica la intención. Debe crearse una vez por pedido y reutilizarse en cada reintento, o la deduplicación no puede funcionar."
      },
      {
        "q": "Se emite un reembolso de $30. ¿Cómo lo registra un ledger de partida doble?",
        "options": [
          "Borra las dos filas originales",
          "Edita la fila del cliente a $0",
          "Agrega dos filas nuevas: crédito al cliente por $30, débito al comercio por $30",
          "Agrega una fila: −$30"
        ],
        "why": "Los ledgers son append-only y balanceados. Las correcciones son nuevos pares de asientos, así el historial queda completo y sigue sumando cero."
      }
    ]
  }
});
