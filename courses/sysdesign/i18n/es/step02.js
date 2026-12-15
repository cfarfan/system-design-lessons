// Español: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "lb-algorithms": {
    "title": "Repartir la carga",
    "summary": "Un load balancer reparte requests entre tres servidores; round-robin funciona hasta que un servidor se atasca con reportes lentos, y least connections lo arregla.",
    "nodes": {
      "users": { "label": "Usuarios", "sub": "900 requests/s" },
      "lb": { "label": "Load balancer", "sub": "una dirección" },
      "s1": { "label": "Servidor 1", "sub": "libre" },
      "s2": { "label": "Servidor 2", "sub": "libre" },
      "s3": { "label": "Servidor 3", "sub": "libre" }
    },
    "edges": {
      "u-l": "requests"
    },
    "steps": [
      {
        "title": "Tres servidores detrás de una dirección",
        "text": [
          "Un servidor ya no da abasto, así que corres tres copias idénticas. Los usuarios siguen llamando a una sola dirección: el <b>load balancer</b>.",
          "Recibe cada request y elige un servidor para él."
        ],
        "metrics": [
          { "label": "Tráfico", "value": "900 / s" },
          { "label": "Servidores", "value": "3" }
        ],
        "flows": [ "req", null, null, null ]
      },
      {
        "title": "Round-robin: por turnos",
        "text": [
          "La regla más simple es <b>round-robin</b>: request 1 al servidor 1, request 2 al servidor 2, request 3 al servidor 3, y vuelta a empezar.",
          "Cuando cada request cuesta más o menos lo mismo, cada servidor recibe un tercio justo."
        ],
        "subs": {
          "lb": "round-robin",
          "s1": "300/s · CPU 40%",
          "s2": "300/s · CPU 40%",
          "s3": "300/s · CPU 40%"
        },
        "metrics": [ { "label": "Por servidor", "value": "300 / s" } ],
        "flows": [ "1", "2", "3" ]
      },
      {
        "title": "No todos los requests cuestan igual",
        "text": [
          "Algunos requests arman un reporte de ventas y tardan 5 segundos; la mayoría tarda 20 ms. Unos cuantos reportes se apilan en el servidor 2.",
          "Round-robin cuenta turnos, no <b>trabajo</b>, así que le sigue dando al servidor 2 su tercio de requests nuevos mientras se ahoga."
        ],
        "subs": {
          "s1": "3 abiertos · CPU 35%",
          "s2": "12 abiertos · CPU 98%",
          "s3": "4 abiertos · CPU 40%"
        },
        "metrics": [ { "label": "p99 (1% más lento)", "value": "4 s" } ],
        "flows": [ "reporte", "su turno", null, null ]
      },
      {
        "title": "Least connections: elige al menos ocupado",
        "text": [
          "Con <b>least connections</b>, el load balancer lleva la cuenta de cuántos requests tiene aún en curso cada servidor y manda el siguiente al que tiene menos.",
          "El servidor 2 no recibe nada nuevo hasta ponerse al día."
        ],
        "takeaway": "Round-robin cuenta turnos; least connections cuenta trabajo en curso.",
        "subs": { "lb": "least connections" },
        "metrics": [ { "label": "p99 (1% más lento)", "value": "400 ms" } ],
        "flows": [ "sig.", "sig.", null ],
        "callout": "abiertos: s1 3 · s2 12 · s3 4"
      },
      {
        "title": "El servidor 2 se pone al día y vuelve",
        "text": [
          "Los reportes terminan, la cuenta del servidor 2 baja y vuelve a recibir requests. La regla se <b>adapta</b> sola.",
          "Usa round-robin cuando los requests cuestan lo mismo; usa least connections cuando varían mucho."
        ],
        "takeaway": "Elige el algoritmo según cuánto difiere el costo de los requests.",
        "subs": {
          "s1": "4 abiertos · CPU 45%",
          "s2": "3 abiertos · CPU 40%",
          "s3": "4 abiertos · CPU 45%"
        },
        "metrics": [
          { "label": "p99 (1% más lento)", "value": "350 ms" },
          { "label": "Carga", "value": "pareja" }
        ],
        "flows": [ "sig.", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Un servicio de transcodificación de video recibe trabajos que tardan de 2 segundos a 10 minutos. ¿Qué regla de load balancing encaja mejor?",
        "options": [ "Round-robin", "Least connections", "Al azar", "Siempre el primer servidor" ],
        "why": "Cuando el costo de los trabajos varía mucho, mandar trabajo al servidor con menos tareas en curso evita apilar los largos en una máquina."
      },
      {
        "q": "¿Por qué round-robin funciona bien para una API simple de solo lectura donde cada llamada tarda ~10 ms?",
        "options": [
          "Porque los requests de igual costo se reparten parejo cuando los servidores solo se turnan",
          "Porque round-robin conoce la CPU de cada servidor",
          "Porque envía a cada usuario al mismo servidor"
        ],
        "why": "Round-robin ignora la carga; eso está bien cuando cada request cuesta más o menos lo mismo, porque turnos iguales significan trabajo igual."
      }
    ]
  },
  "health-checks": {
    "title": "Los health checks sacan servidores muertos",
    "summary": "Un load balancer hace ping a cada servidor cada 5 segundos; un servidor que falla 3 chequeos seguidos deja de recibir tráfico hasta que vuelva a estar sano.",
    "nodes": {
      "users": { "label": "Usuarios", "sub": "tráfico constante" },
      "lb": { "label": "Load balancer", "sub": "chequea cada 5 s" },
      "s1": { "label": "Servidor 1", "sub": "sano" },
      "s2": { "label": "Servidor 2", "sub": "sano" },
      "s3": { "label": "Servidor 3", "sub": "sano" },
      "rule": { "label": "Regla", "sub": "3 fallos → fuera · 2 OK → dentro" }
    },
    "edges": {
      "u-l": "requests",
      "h-2": "/health"
    },
    "steps": [
      {
        "title": "¿Y si un servidor muere?",
        "text": [
          "Un load balancer reparte requests entre tres servidores. Pero los servidores se caen, se quedan sin memoria o se cuelgan.",
          "Un load balancer que nunca chequea está <b>ciego</b>: sigue mandando un tercio de los usuarios a una máquina muerta."
        ],
        "metrics": [ { "label": "Sanos", "value": "3 / 3" } ],
        "flows": [ "req", null, null, null ]
      },
      {
        "title": "Ping cada 5 segundos",
        "text": [
          "Cada 5 segundos el load balancer llama a <code>/health</code> en cada servidor. Un \"200 OK\" rápido significa vivo y listo.",
          "Este <b>health check</b> regular es un latido: el silencio significa problemas."
        ],
        "metrics": [ { "label": "Chequeo cada", "value": "5 s" } ],
        "flows": [ "ping", "200 OK", null, null, null, null ]
      },
      {
        "title": "El servidor 2 deja de responder",
        "text": [
          "El servidor 2 se queda sin memoria. Sus chequeos vencen: un fallo, dos, tres. Una respuesta lenta no basta para actuar; tres seguidas cruzan el <b>umbral</b>.",
          "Mientras tanto, su parte de los requests de usuarios falla."
        ],
        "subs": { "s2": "sin respuesta · 3 fallos" },
        "metrics": [
          { "label": "Detección", "value": "15 s" },
          { "label": "Requests fallidos", "value": "1 de 3" }
        ],
        "flows": [ "ping", "req" ],
        "callout": "3 timeouts seguidos"
      },
      {
        "title": "Fuera de rotación",
        "text": [
          "El load balancer marca al servidor 2 como no sano y lo saca <b>de rotación</b>. Todos los requests nuevos van a los servidores 1 y 3.",
          "Sigue haciéndole ping en segundo plano, esperando que vuelva."
        ],
        "takeaway": "Los usuarios dejan de ver errores cuando el servidor muerto sale de rotación.",
        "subs": { "s2": "fuera de rotación" },
        "metrics": [
          { "label": "Sanos", "value": "2 / 3" },
          { "label": "Requests fallidos", "value": "0" }
        ],
        "flows": [ "req", null, null, "ping" ]
      },
      {
        "title": "De vuelta cuando sana",
        "text": [
          "El servidor 2 reinicia y pasa dos chequeos seguidos. El load balancer lo reincorpora y el tráfico se <b>recupera</b> a tres servidores, sin despertar a ningún ingeniero a las 3 a. m."
        ],
        "takeaway": "Chequea seguido, actúa tras unos fallos y deja que los servidores sanos vuelvan solos.",
        "subs": { "s2": "sano otra vez" },
        "metrics": [ { "label": "Sanos", "value": "3 / 3" } ],
        "flows": [ "200 OK", "req", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Los chequeos corren cada 10 s y un servidor sale tras 3 fallos. ¿Más o menos cuánto tiempo pueden los usuarios dar con un servidor muerto?",
        "options": [ "Cerca de 1 segundo", "Cerca de 30 segundos", "Cerca de 10 minutos", "Nunca: lo sacan al instante" ],
        "why": "Tiempo de detección ≈ intervalo de chequeo × fallos necesarios: 10 s × 3 = 30 s."
      },
      {
        "q": "¿Por qué no sacar un servidor tras un solo chequeo fallido?",
        "options": [
          "Usaría demasiado ancho de banda",
          "Una respuesta lenta puede ser un tropiezo; sacarlo con un fallo hace que los servidores entren y salgan sin parar",
          "Los load balancers solo saben contar hasta tres"
        ],
        "why": "Un umbral de unos pocos fallos filtra los tropiezos cortos, así una respuesta lenta no expulsa a servidores sanos."
      }
    ]
  },
  "api-gateway": {
    "title": "Una sola puerta: el API gateway",
    "summary": "Una app móvil llama a tres servicios; un API gateway revisa logins, limita abusos y enruta cada llamada en un solo lugar, así los servicios se mantienen simples.",
    "nodes": {
      "app": { "label": "App móvil", "sub": "uno de 2M celulares" },
      "gw": { "label": "API gateway", "sub": "api.shop.com", "tag": "gateway" },
      "users": { "label": "Usuarios", "sub": "auth · límites · lógica" },
      "orders": { "label": "Pedidos", "sub": "auth · límites · lógica" },
      "pay": { "label": "Pagos", "sub": "auth · límites · lógica" }
    },
    "edges": {
      "a-g": "HTTPS",
      "g-u": "/users",
      "g-o": "/orders",
      "g-p": "/payments"
    },
    "steps": [
      {
        "title": "Tres servicios, tres puertas",
        "text": [
          "Una app de compras habla con tres servicios de backend. Cada uno está abierto a internet, así que cada uno debe revisar logins, bloquear abusos y registrar llamadas.",
          "Es el mismo código <b>transversal</b> escrito tres veces, de tres formas un poco distintas."
        ],
        "metrics": [
          { "label": "Copias de auth", "value": "3" },
          { "label": "Direcciones públicas", "value": "3" }
        ],
        "flows": [ "llamada", "llamada", "llamada" ]
      },
      {
        "title": "Pon una sola puerta delante",
        "text": [
          "Un <b>API gateway</b> pasa a ser la única dirección pública. Cada llamada de la app pasa primero por él.",
          "Los servicios se mueven detrás, a la red privada, y se quedan solo con su lógica de negocio."
        ],
        "subs": { "users": "solo lógica", "orders": "solo lógica", "pay": "solo lógica" },
        "metrics": [
          { "label": "Copias de auth", "value": "1" },
          { "label": "Direcciones públicas", "value": "1" }
        ],
        "flows": [ "GET /orders", "GET /orders" ]
      },
      {
        "title": "Revisa el login una vez",
        "text": [
          "Llega una llamada con un token vencido. El gateway lo revisa y responde \"401\" de inmediato: es <b>autenticación</b> en el borde.",
          "El servicio de pedidos nunca ve la llamada mala ni necesita su propio código de login."
        ],
        "flows": [ "token viejo", "401" ],
        "callout": "401: token vencido"
      },
      {
        "title": "Limita qué tan rápido llama un cliente",
        "text": [
          "Una versión con bugs de la app reintenta en bucle, 500 llamadas por minuto. El gateway permite 100 por minuto por usuario y rechaza el resto. Eso es un <b>rate limit</b>.",
          "Los servicios siguen tranquilos haga lo que haga un cliente."
        ],
        "metrics": [
          { "label": "Límite", "value": "100 / min" },
          { "label": "Bloqueadas", "value": "400 / min" }
        ],
        "flows": [ "llamada #101", "429", "llamada #7" ],
        "callout": "429: más de 100 llamadas/min"
      },
      {
        "title": "Enruta cada path a su servicio",
        "text": [
          "Las llamadas válidas se reenvían según el path: <code>/users</code>, <code>/orders</code>, <code>/payments</code>. Esta tabla de <b>ruteo</b> vive en un solo lugar, así puedes dividir o mover un servicio sin tocar la app."
        ],
        "takeaway": "Una sola puerta hace auth, límites y ruteo una vez; los servicios se quedan solo con su lógica.",
        "flows": [ "llamadas", null, null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Tu equipo suma un cuarto servicio, \"reviews\". Con un API gateway, ¿qué debe cambiar en la app móvil?",
        "options": [
          "Necesita la dirección del nuevo servicio y su propio flujo de login",
          "Nada nuevo: llama a /reviews en la misma dirección del gateway",
          "Hay que reescribirla para hablar con cuatro servidores"
        ],
        "why": "Los clientes solo conocen el gateway; sumar una ruta ahí expone el nuevo servicio sin direcciones nuevas ni código de auth en la app."
      },
      {
        "q": "¿Qué tarea NO corresponde a un API gateway?",
        "options": [
          "Revisar access tokens",
          "Rate limiting por usuario",
          "Enrutar /orders al servicio de pedidos",
          "Calcular el impuesto de un pedido"
        ],
        "why": "Los gateways manejan temas transversales; las reglas de negocio, como los impuestos, se quedan en el servicio dueño de ellas."
      }
    ]
  }
});
