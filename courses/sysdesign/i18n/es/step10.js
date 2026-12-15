// Español: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "polling-vs-push": {
    "title": "Polling, long polling y WebSockets",
    "summary": "Una app de chat debe mostrar el mensaje de Ben en el celular de Ana; compara preguntar cada 2 s, esperar en la línea y mantener un socket abierto.",
    "nodes": {
      "ana": { "label": "Celular de Ana", "sub": "chat abierto" },
      "srv": { "label": "Servidor de chat", "sub": "guarda mensajes nuevos" },
      "ben": { "label": "Ben", "sub": "escribe \"voy en camino\"" },
      "pick": { "label": "¿Cuál?", "sub": "pocos cambios: poll · feeds: SSE · chat: WebSocket" }
    },
    "edges": {
      "b-s": "envía",
      "ask": "¿algo nuevo?",
      "ans": "nada",
      "ws": "WebSocket"
    },
    "steps": [
      {
        "title": "El servidor sabe, el celular no",
        "text": [
          "Ben le envía a Ana \"voy en camino\". El mensaje llega al servidor de chat. El celular de Ana todavía no tiene idea.",
          "HTTP simple solo deja preguntar al cliente. Entonces, ¿cómo viaja una novedad del servidor al cliente? Ese es el problema del <b>push</b>."
        ],
        "metrics": [ { "label": "Usuarios en línea", "value": "1M" } ],
        "flows": [ "msg" ]
      },
      {
        "title": "Polling: pregunta cada 2 segundos",
        "text": [
          "Con <b>polling</b>, el celular pregunta \"¿algo nuevo?\" cada 2 s. Casi todas las respuestas son \"nada\".",
          "Son 30 requests por minuto por usuario, cada uno con todos sus headers HTTP, y un mensaje igual espera hasta 2 s para verse."
        ],
        "takeaway": "El polling es simple y derrochador.",
        "metrics": [
          { "label": "Requests / min", "value": "30" },
          { "label": "Vacías", "value": "29 de 30" },
          { "label": "Demora", "value": "≤ 2 s" }
        ],
        "flows": [ "GET", "vacío" ]
      },
      {
        "title": "Long polling: pregunta y espera",
        "text": [
          "Con <b>long polling</b>, el servidor mantiene abierto el request hasta que llega un mensaje o pasan 30 s. El mensaje de Ben sale al instante, y luego el celular vuelve a preguntar.",
          "Muchas menos respuestas vacías, pero cada mensaje igual cuesta un request nuevo."
        ],
        "labels": { "ask": "retenido ≤ 30 s", "ans": "msg" },
        "metrics": [
          { "label": "Requests / min", "value": "≈ 2" },
          { "label": "Demora", "value": "≈ 0 s" }
        ],
        "flows": [ "GET (retenido)", "msg", "msg" ]
      },
      {
        "title": "WebSocket: una línea, siempre abierta",
        "text": [
          "Un <b>WebSocket</b> convierte una conexión HTTP en un canal de dos vías que se queda abierto. Cualquiera de los lados puede enviar un frame pequeño en cualquier momento.",
          "El mensaje de Ben le llega a Ana en cuanto arriba, sin ningún request."
        ],
        "takeaway": "Push significa que la conexión ya está ahí.",
        "metrics": [
          { "label": "Requests / min", "value": "0" },
          { "label": "Conexiones", "value": "1" },
          { "label": "Demora", "value": "< 100 ms" }
        ],
        "flows": [ "msg", "voy en camino" ]
      },
      {
        "title": "El costo pasa a las conexiones abiertas",
        "text": [
          "Nada es gratis: 1M de usuarios en línea son 1M de sockets abiertos. Cada uno ocupa memoria en un servidor, y esos servidores deben sobrevivir deploys y tormentas de reconexión.",
          "Los equipos corren <b>gateways de conexión</b> dedicados, unos 50k sockets por máquina."
        ],
        "subs": { "srv": "1M sockets, 20 máquinas" },
        "metrics": [
          { "label": "Sockets abiertos", "value": "1M" },
          { "label": "Gateways", "value": "20" }
        ],
        "flows": [ "ping" ]
      },
      {
        "title": "Elige según qué tan seguido hay novedades",
        "text": [
          "Cambios cada pocos minutos: el polling está bien. Solo de servidor a cliente, como un marcador en vivo: <b>Server-Sent Events</b> (SSE) sobre HTTP simple. De dos vías y conversador, como chat o juegos: WebSocket.",
          "El long polling queda como respaldo cuando nada más pasa."
        ],
        "takeaway": "Elige el canal según el tráfico, no según la moda.",
        "flows": [ "escribiendo…", "visto" ]
      }
    ],
    "quiz": [
      {
        "q": "Un dashboard de acciones muestra precios que cambian cada segundo; los usuarios nunca envían nada de vuelta. ¿Qué canal encaja mejor?",
        "options": [
          "Polling cada 30 s",
          "Server-Sent Events",
          "Un WebSocket por pestaña más polling de respaldo",
          "Notificaciones por email"
        ],
        "why": "Los cambios fluyen en una sola dirección, del servidor al cliente. SSE los transmite sobre HTTP simple, más fácil que un socket de dos vías."
      },
      {
        "q": "100,000 usuarios hacen polling cada 2 s. ¿Más o menos cuántos requests por segundo llegan a los servidores?",
        "options": [ "2,000", "50,000", "200,000", "100,000" ],
        "why": "Cada usuario envía 0.5 requests por segundo, así que 100,000 × 0.5 = 50,000 por segundo, casi todos vacíos."
      }
    ]
  },
  "fan-out": {
    "title": "Fan-out al escribir vs al leer",
    "summary": "Arma el feed de cada seguidor cuando se escribe un post, o cuando se lee el feed; un usuario con 200 seguidores y una celebridad con 30M necesitan respuestas distintas.",
    "nodes": {
      "mia": { "label": "Sara", "sub": "200 seguidores" },
      "star": { "label": "Estrella pop", "sub": "30M seguidores" },
      "post": { "label": "Servicio de posts", "sub": "guarda y hace fan-out" },
      "feeds": { "label": "Cache de feeds", "sub": "una lista por usuario" },
      "posts": { "label": "Tabla de posts", "sub": "cada post, una vez" },
      "leo": { "label": "Leo", "sub": "sigue a 300" }
    },
    "edges": {
      "m-p": "post",
      "p-f": "empuja id",
      "p-d": "guarda",
      "f-l": "feed",
      "s-p": "post",
      "d-l": "une al leer"
    },
    "steps": [
      {
        "title": "Un feed debe abrir rápido",
        "text": [
          "Leo sigue a 300 cuentas. Cuando abre la app, su feed debería aparecer en menos de 200 ms, con los posts más nuevos primero.",
          "Sara, una de las personas que sigue, acaba de publicar una foto. Cada post se guarda una vez en la tabla de posts."
        ],
        "metrics": [
          { "label": "Meta del feed", "value": "< 200 ms" },
          { "label": "Leo sigue a", "value": "300" }
        ],
        "flows": [ "foto", "foto" ]
      },
      {
        "title": "Fan-out on write",
        "text": [
          "Con <b>fan-out on write</b>, el servicio de posts empuja el id del post nuevo a la lista de feed de cada uno de los 200 seguidores de Sara, en ese momento.",
          "Es trabajo extra al escribir, hecho una vez, en segundo plano."
        ],
        "subs": { "feeds": "id de Sara en 200 listas" },
        "metrics": [ { "label": "Escrituras por post", "value": "200" } ],
        "flows": [ "foto", "id" ]
      },
      {
        "title": "Leer es una sola búsqueda",
        "text": [
          "Cuando Leo abre la app, su feed ya está armado. El servidor lee una lista de la cache y la devuelve.",
          "Las lecturas ocurren mucho más seguido que los posts, así que mover el trabajo al momento de escribir vale la pena."
        ],
        "takeaway": "Precalcula lo que se lee seguido.",
        "metrics": [ { "label": "Carga del feed", "value": "≈ 5 ms" } ],
        "flows": [ "top 50" ]
      },
      {
        "title": "Entonces publica una celebridad",
        "text": [
          "Una estrella pop con 30M de seguidores publica. Fan-out on write ahora significa 30M de actualizaciones de listas por un solo post.",
          "Eso tarda minutos, inunda la cache, y los fans que la siguen lo ven tarde. Este es el <b>problema de la celebridad</b>."
        ],
        "subs": { "feeds": "30M listas por actualizar" },
        "metrics": [
          { "label": "Escrituras por post", "value": "30M" },
          { "label": "Último fan lo ve", "value": "≈ 4 min" }
        ],
        "flows": [ "post", "id" ]
      },
      {
        "title": "Fan-out on read para unos pocos",
        "text": [
          "Para cuentas por encima de un umbral, digamos 100k seguidores, sáltate el fan-out. El post se guarda una vez.",
          "Cuando Leo abre su feed, el servidor trae los posts recientes de las pocas celebridades que sigue y los mezcla. Esto es <b>fan-out on read</b>."
        ],
        "subs": { "feeds": "solo usuarios normales" },
        "metrics": [
          { "label": "Escrituras por post", "value": "1" },
          { "label": "Lectura extra", "value": "+15 ms" }
        ],
        "flows": [ "post", "post", "3 estrellas" ]
      },
      {
        "title": "El feed híbrido",
        "text": [
          "El feed de Leo es ahora su lista precalculada más una pequeña mezcla de posts de celebridades al leer. Los usuarios normales tienen lecturas baratas; las celebridades, escrituras baratas.",
          "Este <b>híbrido</b> es lo que realmente corren las grandes redes sociales."
        ],
        "takeaway": "Push para la mayoría, pull para los pocos famosos.",
        "metrics": [ { "label": "Carga del feed", "value": "≈ 20 ms" } ],
        "flows": [ "lista", "estrellas" ]
      }
    ],
    "quiz": [
      {
        "q": "Una app de chat de equipo: cada canal tiene como mucho 50 miembros y los mensajes se leen muchas veces. ¿Qué enfoque encaja?",
        "options": [
          "Fan-out on read para cada canal",
          "Fan-out on write a la lista de cada miembro",
          "Híbrido con un umbral de celebridad",
          "Sin feed: los miembros consultan la base de datos"
        ],
        "why": "Audiencias pequeñas y acotadas hacen barato el fan-out al escribir, y cada lectura se vuelve una sola búsqueda."
      },
      {
        "q": "¿Por qué los posts de celebridades usan fan-out on read?",
        "options": [
          "Las celebridades publican más seguido que otros",
          "Un solo post dispararía millones de escrituras de feed",
          "Sus seguidores casi no están activos",
          "Sus posts son más grandes"
        ],
        "why": "El costo al escribir crece con la cantidad de seguidores. Por encima de un umbral es más barato mezclar sus posts cuando un seguidor lee."
      }
    ]
  }
});
