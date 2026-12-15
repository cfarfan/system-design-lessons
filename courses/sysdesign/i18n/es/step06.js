// Español: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "queue-spike": {
    "title": "Una cola absorbe el pico",
    "summary": "En Black Friday llegan 5,000 pedidos/s a workers que procesan 1,000/s; una cola convierte la sobrecarga en una breve espera.",
    "nodes": {
      "shop": { "label": "Clientes", "sub": "Black Friday" },
      "api": { "label": "API de checkout", "sub": "recibe pedidos" },
      "q": { "label": "Cola de pedidos", "sub": "vacía" },
      "wk": { "label": "Workers", "sub": "1,000 pedidos/s" }
    },
    "edges": {
      "s-a": "checkout",
      "a-w": "llama y espera",
      "a-q": "encola",
      "q-w": "toma"
    },
    "steps": [
      {
        "title": "El pico: 5× más pedidos de los que aguantan los workers",
        "text": [
          "A la medianoche de Black Friday, los clientes envían 5,000 pedidos por segundo. Los workers que cobran tarjetas y reservan stock procesan 1,000/s.",
          "Si la API los llama directo y espera, 4 de cada 5 requests vencen y el cliente ve un error."
        ],
        "metrics": [
          { "label": "Entrantes", "value": "5,000/s" },
          { "label": "Capacidad", "value": "1,000/s" },
          { "label": "Errores", "value": "80%" }
        ],
        "flows": [ "pedido", "pedido", "timeout" ]
      },
      {
        "title": "Deja el pedido en una cola y responde al instante",
        "text": [
          "Pon una <b>cola de mensajes</b> entre ellos. La API escribe el pedido en la cola, lo que toma un milisegundo, y le dice de inmediato al cliente \"pedido recibido\".",
          "Ya nadie espera la parte lenta."
        ],
        "takeaway": "El productor responde de inmediato; el trabajo ocurre después.",
        "subs": { "q": "pedidos en espera" },
        "metrics": [
          { "label": "Respuesta", "value": "30 ms" },
          { "label": "Errores", "value": "0%" }
        ],
        "flows": [ "pedido", "pedido", "recibido" ]
      },
      {
        "title": "Los workers toman a su ritmo",
        "text": [
          "Los workers sacan pedidos de la cola tan rápido como pueden, 1,000 por segundo, no más. Nunca ven el pico; solo ven una cola que nunca está vacía.",
          "Esta separación se llama <b>desacoplamiento</b>: cada lado corre a su propia velocidad."
        ],
        "metrics": [ { "label": "Ritmo de vaciado", "value": "1,000/s" } ],
        "flows": [ "pedido" ]
      },
      {
        "title": "Mientras tanto, la cola crece",
        "text": [
          "Entran 5,000/s, salen 1,000/s: la cola gana 4,000 pedidos por segundo. Tras un pico de 5 minutos tiene 1.2 millones de pedidos. Ese <b>backlog</b> es la sobrecarga, guardada a salvo en vez de convertida en errores."
        ],
        "subs": { "q": "1.2M en espera" },
        "metrics": [
          { "label": "Entra", "value": "5,000/s" },
          { "label": "Sale", "value": "1,000/s" },
          { "label": "Backlog", "value": "1.2M" }
        ],
        "flows": [ "5,000/s", "1,000/s" ]
      },
      {
        "title": "El pico termina, la cola se vacía",
        "text": [
          "Pasada la medianoche, el tráfico baja a 200 pedidos/s. Los workers siguen a 1,000/s, así que el backlog baja 800 por segundo y desaparece en unos 25 minutos. Se conservó cada pedido; solo algunos emails de confirmación llegaron más tarde."
        ],
        "takeaway": "Una cola convierte un pico en demora en vez de errores. Con la cola absorbiendo el pico, dimensiona los workers para el promedio.",
        "subs": { "q": "vacía otra vez" },
        "metrics": [
          { "label": "Backlog", "value": "0" },
          { "label": "Vaciada en", "value": "~25 min" },
          { "label": "Pedidos perdidos", "value": "0" }
        ],
        "flows": [ "200/s", null, "1,000/s" ]
      }
    ],
    "quiz": [
      {
        "q": "Las subidas de videos de perfil suben a 10× lo normal cada noche. Transcodificar cada uno tarda 30 s. ¿Qué te da una cola delante de los transcodificadores?",
        "options": [
          "Transcodificar más rápido cada video",
          "Subidas que responden al instante, con la transcodificación terminando un poco después",
          "No necesitar ningún worker de transcodificación",
          "La garantía de que el backlog nunca crece"
        ],
        "why": "Una cola no acelera el trabajo; desacopla aceptar el trabajo de hacerlo, así el pico se vuelve una espera."
      },
      {
        "q": "Los pedidos llegan a 1,500/s todo el día y los workers procesan 1,000/s. ¿Qué pasa con una cola?",
        "options": [
          "Absorbe la diferencia para siempre",
          "El backlog crece sin fin; necesitas más workers",
          "Los workers aceleran para igualar",
          "Los pedidos se procesan desordenados"
        ],
        "why": "Una cola solo suaviza ráfagas. Si la entrada promedio supera el ritmo de vaciado, el backlog crece hasta que algo se rompe."
      }
    ]
  },
  "backpressure": {
    "title": "Backpressure",
    "summary": "Los importadores de catálogo empujan 3,000 ítems/s a una cola que se vacía a 1,000/s; un límite de 100k y un \"429 reintenta luego\" mantienen vivo al broker.",
    "nodes": {
      "imp": { "label": "Importadores", "sub": "envían 3,000 ítems/s" },
      "api": { "label": "API de ingesta", "sub": "acepta ítems" },
      "q": { "label": "Broker de cola", "sub": "RAM 16 GB" },
      "wk": { "label": "Workers", "sub": "1,000 ítems/s" },
      "lim": { "label": "Límite: 100,000 ítems", "sub": "llena → rechaza trabajo" }
    },
    "edges": {
      "i-a": "ítems",
      "a-q": "encola",
      "q-w": "toma"
    },
    "steps": [
      {
        "title": "Los productores le ganan a los consumidores",
        "text": [
          "Cada noche, las tiendas asociadas (los <b>productores</b>) suben sus catálogos: 3,000 ítems por segundo. Los workers que redimensionan fotos e indexan ítems (los <b>consumidores</b>) procesan 1,000/s.",
          "La cola absorbe la diferencia, 2,000 ítems más por segundo, y no para de crecer."
        ],
        "subs": { "q": "2M en espera · crece" },
        "metrics": [
          { "label": "Entra", "value": "3,000/s" },
          { "label": "Sale", "value": "1,000/s" },
          { "label": "Cola", "value": "+2,000/s" }
        ],
        "flows": [ "3,000/s", null, "1,000/s" ]
      },
      {
        "title": "Una cola sin límite solo retrasa la caída",
        "text": [
          "Cada ítem ocupa 2 KB. Tras una hora, 8 millones de ítems en espera llenan los 16 GB de memoria del broker y este se cae, perdiendo todo lo que tenía.",
          "Una cola <b>sin límite</b> no elimina la sobrecarga; la esconde hasta que explota."
        ],
        "takeaway": "Toda cola necesita un límite de tamaño.",
        "subs": { "q": "sin memoria · caído" },
        "metrics": [
          { "label": "RAM usada", "value": "16 / 16 GB" },
          { "label": "Ítems perdidos", "value": "8M" }
        ],
        "flows": [ "ítem" ]
      },
      {
        "title": "Ponle un límite a la cola",
        "text": [
          "Haz que sea una <b>cola acotada</b>: como máximo 100,000 ítems, unos 200 MB. Son 100 segundos de trabajo para los workers: suficiente para suavizar una ráfaga, poco como para amenazar la memoria."
        ],
        "subs": { "q": "máx. 100,000 ítems" },
        "metrics": [
          { "label": "Límite", "value": "100,000" },
          { "label": "Memoria", "value": "~200 MB" }
        ]
      },
      {
        "title": "¿Llena? Di \"ahora no\"",
        "text": [
          "A los cincuenta segundos de la subida, la cola está llena. En vez de aceptar más, la API responde <code>429 Too Many Requests</code> con una pista para reintentar luego. Ese empujón de vuelta hacia quien envía se llama <b>backpressure</b>."
        ],
        "subs": { "q": "llena · 100,000" },
        "metrics": [
          { "label": "Cola", "value": "100k / 100k" },
          { "label": "Rechazados", "value": "2,000/s" }
        ],
        "flows": [ "ítem", "429" ],
        "callout": "429 Too Many Requests, reintenta en 5 s"
      },
      {
        "title": "Los productores frenan, nada se rompe",
        "text": [
          "Los importadores aplican <b>backoff</b>: esperan 5 segundos y reintentan, así su ritmo real baja a lo que pueden tomar los workers. La subida termina más tarde, pero llega cada ítem y el broker sigue sano."
        ],
        "takeaway": "El backpressure devuelve la espera a quien puede permitírsela: el que envía.",
        "subs": { "imp": "frenados a 1,000/s", "q": "estable" },
        "metrics": [
          { "label": "Entra", "value": "1,000/s" },
          { "label": "Sale", "value": "1,000/s" },
          { "label": "Ítems perdidos", "value": "0" }
        ],
        "flows": [ "1,000/s", null, "1,000/s" ]
      }
    ],
    "quiz": [
      {
        "q": "La cola de tu pipeline de logs crece en horas pico y el broker se cayó dos veces. ¿Qué arregla la causa raíz?",
        "options": [
          "Darle al broker el doble de memoria",
          "Limitar la cola y hacer que los productores frenen o descarten logs de poco valor cuando esté llena",
          "Reiniciar el broker cada hora",
          "Poner delante una segunda cola sin límite"
        ],
        "why": "Más memoria solo compra tiempo. Un límite más una señal de vuelta a los productores mantiene la entrada al nivel de lo que pueden procesar los consumidores."
      }
    ]
  },
  "batch-vs-stream": {
    "title": "Batch vs stream",
    "summary": "Un banco detecta una tarjeta robada en el reporte antifraude de mañana o 2 segundos después del cobro sospechoso.",
    "nodes": {
      "pay": { "label": "Pagos con tarjeta", "sub": "40M cobros al día" },
      "lake": { "label": "Data lake", "sub": "cobros de hoy" },
      "job": { "label": "Job nocturno", "sub": "corre a las 02:00" },
      "rep": { "label": "Reporte", "sub": "listo 09:00" },
      "st": { "label": "Event stream", "sub": "un evento por cobro" },
      "chk": { "label": "Antifraude", "sub": "puntúa cada cobro" },
      "blk": { "label": "Bloquea tarjeta", "sub": "SMS enviado" }
    },
    "edges": {
      "p-l": "agrega",
      "l-j": "lee todo",
      "p-s": "publica",
      "s-c": "eventos"
    },
    "groups": {
      "g-batch": "Batch · una vez por noche",
      "g-stream": "Stream · cada evento"
    },
    "steps": [
      {
        "title": "Una tarjeta robada a las 14:02",
        "text": [
          "Un banco procesa 40 millones de cobros con tarjeta al día. A las 14:02, a una tarjeta de Lisboa le cobran de pronto $900 en otro país. Cada cobro se agrega a un data lake.",
          "¿Qué tan rápido se da cuenta el banco?"
        ],
        "metrics": [ { "label": "Cobros / día", "value": "40M" } ],
        "flows": [ "$900", "cobro" ],
        "callout": "14:02 · $900 · tarjeta de Lisboa usada afuera"
      },
      {
        "title": "Batch: procesa el día entero de una vez",
        "text": [
          "A las 02:00, un job <b>batch</b> lee de una sola pasada los 40 millones de cobros de ayer y busca patrones. Es simple, barato y ve todo junto."
        ],
        "metrics": [
          { "label": "Filas leídas", "value": "40M" },
          { "label": "Duración", "value": "45 min" }
        ],
        "flows": [ "40M filas" ]
      },
      {
        "title": "El reporte llega a la mañana siguiente",
        "text": [
          "El reporte antifraude está listo a las 09:00. Marca la tarjeta correctamente, pero 19 horas después del primer cobro. Para entonces el ladrón hizo 14 compras más.",
          "Las respuestas batch son completas, pero siempre sobre el pasado. La demora se llama <b>latencia</b>, y aquí cuesta dinero."
        ],
        "takeaway": "Batch: barato y completo, pero horas atrasado.",
        "metrics": [
          { "label": "Detectado tras", "value": "19 h" },
          { "label": "Cobros fraude", "value": "15 · $6,300" }
        ],
        "flows": [ "marcada" ]
      },
      {
        "title": "Stream: publica cada cobro al ocurrir",
        "text": [
          "Ahora cada cobro también se publica en un event stream en cuanto se aprueba. Un detector de fraude lee el stream sin parar, un evento a la vez. Esto es <b>stream processing</b>."
        ],
        "metrics": [ { "label": "Eventos / s", "value": "~460" } ],
        "flows": [ "cobro", "cobro" ]
      },
      {
        "title": "Bloqueada 2 segundos después",
        "text": [
          "El detector compara el cobro de $900 con el historial reciente de la tarjeta: Lisboa hace una hora, afuera ahora. Lo puntúa como fraude y bloquea la tarjeta en 2 segundos. El siguiente cobro se rechaza."
        ],
        "takeaway": "Stream: actúa sobre cada evento en segundos.",
        "metrics": [
          { "label": "Detectado tras", "value": "2 s" },
          { "label": "Cobros fraude", "value": "1 · $900" }
        ],
        "flows": [ "$900", null, "bloquea" ]
      },
      {
        "title": "La mayoría de las empresas usa ambos",
        "text": [
          "Los streams deciden ya con el poco contexto que tienen. El batch nocturno sigue corriendo: rehace reportes, halla patrones lentos entre millones de tarjetas y reentrena el modelo que usa el detector."
        ],
        "takeaway": "Stream para decisiones que no pueden esperar, batch para respuestas que necesitan todo.",
        "subs": { "rep": "tendencias + modelo" },
        "metrics": [
          { "label": "Stream", "value": "segundos" },
          { "label": "Batch", "value": "horas, todo el cuadro" }
        ],
        "flows": [ "evento", "todo el día" ]
      }
    ],
    "quiz": [
      {
        "q": "Una app de viajes compartidos necesita (a) tarifa dinámica que reaccione a la demanda ya mismo y (b) un estado mensual de ganancias de conductores. ¿Qué encaja?",
        "options": [
          "Batch para ambos",
          "Stream para (a), batch para (b)",
          "Batch para (a), stream para (b)",
          "Stream para ambos, el batch está obsoleto"
        ],
        "why": "La tarifa dinámica no sirve si llega horas tarde; el estado mensual necesita todos los viajes juntos y puede esperar. Elige la herramienta según qué tan fresca debe ser la respuesta."
      }
    ]
  }
});
