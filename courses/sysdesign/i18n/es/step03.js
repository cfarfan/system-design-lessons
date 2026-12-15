// Español: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "db-index": {
    "title": "Un índice convierte un scan en una búsqueda",
    "summary": "Encontrar un usuario por email entre 50 millones de filas tarda 8 segundos con un scan y 3 ms con un índice, a cambio de escrituras un poco más lentas.",
    "nodes": {
      "app": { "label": "Servicio de login", "sub": "busca ana@y.com" },
      "t1": { "label": "#1 · bo@x.com" },
      "t2": { "label": "#2 · ana@y.com" },
      "t3": { "label": "#3 · cy@z.com" },
      "t4": { "label": "… 49,999,996 más …" },
      "t5": { "label": "#50M · zoe@q.com" },
      "ix": { "label": "Índice de email", "sub": "ordenado: ana, bo, cy…", "tag": "b-tree" }
    },
    "edges": {
      "a-t1": "WHERE email = ?",
      "a-ix": "búsqueda",
      "ix-t2": "fila #2"
    },
    "groups": {
      "tbl": "tabla users · 50M filas"
    },
    "steps": [
      {
        "title": "Encuentra un usuario entre 50 millones",
        "text": [
          "Cada login corre <code>SELECT * FROM users WHERE email = ?</code>. La tabla tiene 50 millones de filas, guardadas en orden de registro, no por email.",
          "La base de datos no tiene idea de dónde está <b>ana@y.com</b>."
        ],
        "metrics": [
          { "label": "Filas", "value": "50M" },
          { "label": "Logins", "value": "300 / s" }
        ],
        "flows": [ "¿ana@y.com?" ]
      },
      {
        "title": "Sin ayuda: lee cada fila",
        "text": [
          "Así que lee la fila 1, la 2, la 3… hasta el final, porque podría haber otra coincidencia. Esto es un <b>full table scan</b>.",
          "Tarda unos 8 segundos y mantiene el disco ocupado para todos los demás."
        ],
        "metrics": [
          { "label": "Filas leídas", "value": "50M" },
          { "label": "Tiempo", "value": "~8 s" }
        ],
        "flows": [ null, null, null, "sigue leyendo" ]
      },
      {
        "title": "Arma una copia ordenada de una columna",
        "text": [
          "Un <b>índice</b> sobre <code>email</code> guarda cada email en orden, cada uno con el número de su fila. Como el índice al final de un libro.",
          "Los datos ordenados se buscan partiendo a la mitad: 50M entradas necesitan solo unos 26 pasos."
        ],
        "metrics": [ { "label": "Pasos", "value": "~26" } ],
        "flows": [ "¿ana@y.com?" ],
        "callout": "ana → #2 · bo → #1 · cy → #3 …"
      },
      {
        "title": "Salta directo a la fila",
        "text": [
          "La entrada del índice tiene un <b>puntero</b> a la fila #2. La base de datos lee esa fila y nada más.",
          "Misma consulta, mismos datos: 3 ms en vez de 8 segundos."
        ],
        "takeaway": "Un índice cambia un recorrido de todas las filas por una búsqueda corta más una lectura.",
        "metrics": [
          { "label": "Filas leídas", "value": "1" },
          { "label": "Tiempo", "value": "~3 ms" }
        ],
        "flows": [ "¿ana@y.com?", "#2" ]
      },
      {
        "title": "El precio: cada escritura actualiza el índice",
        "text": [
          "Cuando se registra un usuario nuevo, la base escribe la fila y además inserta el email en el índice, en su posición ordenada.",
          "Cada índice suma este <b>costo de escritura</b> y ocupa disco, así que indexa las columnas por las que buscas, no todas."
        ],
        "takeaway": "Lecturas más rápidas, escrituras algo más lentas: indexa lo que consultas.",
        "labels": { "a-t1": "INSERT", "a-ix": "agrega clave" },
        "metrics": [
          { "label": "Tamaño índice", "value": "~1.5 GB" },
          { "label": "Extra por escritura", "value": "+1 insert" }
        ],
        "flows": [ "fila nueva", "inserta clave" ]
      }
    ],
    "quiz": [
      {
        "q": "Los pedidos se buscan a menudo por customer_id, pero la tabla no tiene índice en esa columna. ¿Qué pasa en cada búsqueda?",
        "options": [ "Un full table scan", "Una búsqueda en el índice", "La consulta falla", "Solo se leen las filas más nuevas" ],
        "why": "Sin índice en la columna filtrada, la base de datos debe revisar cada fila para hallar todas las coincidencias."
      },
      {
        "q": "Una tabla recibe 50,000 inserts/s y casi nunca se lee. Alguien propone indexar 8 columnas. ¿Cuál es el riesgo principal?",
        "options": [
          "Las lecturas se vuelven más lentas",
          "Cada insert debe actualizar también 8 índices, lo que frena las escrituras y gasta disco",
          "La tabla ya no se puede ordenar"
        ],
        "why": "Los índices aceleran lecturas, pero cada uno es trabajo extra en cada escritura; en una tabla con muchas escrituras cuestan más de lo que dan."
      }
    ]
  },
  "leader-follower": {
    "title": "Leader, followers y replication lag",
    "summary": "Las escrituras van a un leader y las lecturas a copias que van 200 ms atrás, así que un usuario que acaba de editar su perfil puede leer el viejo.",
    "nodes": {
      "user": { "label": "Maya", "sub": "edita su perfil" },
      "leader": { "label": "Leader", "sub": "recibe cada escritura" },
      "f1": { "label": "Follower 1", "sub": "copia de lectura" },
      "f2": { "label": "Follower 2", "sub": "copia de lectura" }
    },
    "edges": {
      "u-l": "escribe",
      "l-f1": "replica",
      "l-f2": "replica",
      "u-f1": "lee",
      "u-f2": "lee"
    },
    "steps": [
      {
        "title": "Un leader recibe todas las escrituras",
        "text": [
          "Una red social guarda sus perfiles en una base de datos, el <b>leader</b>. Cada cambio, como la nueva bio de Maya, se escribe ahí.",
          "Pero el 95% del tráfico son lecturas, y una sola máquina no puede servirlas todas."
        ],
        "metrics": [
          { "label": "Lecturas", "value": "95%" },
          { "label": "Escrituras", "value": "5%" }
        ],
        "flows": [ "bio nueva" ]
      },
      {
        "title": "Los followers copian al leader y sirven lecturas",
        "text": [
          "Suma dos <b>followers</b>: cada uno recibe un flujo de los cambios del leader y los aplica a su propia copia.",
          "Las lecturas se reparten entre los followers, así la capacidad de lectura crece con cada copia que agregas."
        ],
        "metrics": [ { "label": "Copias de lectura", "value": "2" } ],
        "flows": [ "cambios", "cambios", "lee", "lee" ]
      },
      {
        "title": "Las copias llegan un poco tarde",
        "text": [
          "Copiar toma tiempo: el cambio cruza la red y espera en la fila. El follower 1 va 200 ms detrás del leader.",
          "Ese retraso es el <b>replication lag</b>. Suele ser pequeño, pero crece cuando un follower está ocupado o lejos."
        ],
        "subs": { "f1": "200 ms atrás" },
        "metrics": [ { "label": "Lag", "value": "200 ms" } ],
        "flows": [ "bio nueva" ]
      },
      {
        "title": "Maya lee su perfil viejo",
        "text": [
          "Maya guarda su nueva bio y la página se recarga de inmediato. La recarga es una lectura, enviada al follower 1, que aún no recibió el cambio.",
          "Ve su bio vieja. Esto rompe <b>read-your-writes</b>: siempre deberías ver tus propios cambios."
        ],
        "flows": [ "bio nueva", "recarga", "bio vieja", "bio nueva" ],
        "callout": "\"¿Dónde quedó mi bio nueva?\""
      },
      {
        "title": "Arreglo: lee tus propios datos del leader",
        "text": [
          "Durante unos segundos después de que Maya escribe, la app manda las lecturas de su propio perfil al leader, que siempre tiene lo último.",
          "Todos los demás siguen leyendo de los followers. Esta regla de <b>leer del leader</b> arregla el bug mientras los followers siguen cargando con casi todo."
        ],
        "takeaway": "Los followers escalan lecturas pero van atrasados; manda al leader las lecturas frescas del propio usuario.",
        "labels": { "u-l": "escribe + lee lo suyo" },
        "metrics": [
          { "label": "Lecturas propias", "value": "leader" },
          { "label": "Otras lecturas", "value": "followers" }
        ],
        "flows": [ "bio nueva", "recarga", "bio nueva", "otros" ]
      }
    ],
    "quiz": [
      {
        "q": "Un usuario publica un comentario y recarga; el comentario no aparece, y aparece un segundo después. ¿Cuál es la causa más probable?",
        "options": [
          "La escritura falló y se reintentó",
          "La recarga leyó de un follower que aún no se ponía al día",
          "El TTL de la cache es demasiado largo",
          "El load balancer descartó el request"
        ],
        "why": "Replication lag: la lectura llegó a un follower antes que el cambio del leader."
      },
      {
        "q": "¿Por qué no mandar todas las lecturas al leader para evitar el lag?",
        "options": [
          "El leader no puede responder lecturas",
          "Así los followers no sumarían capacidad de lectura y el leader se saturaría",
          "Las lecturas en el leader verían escrituras sin confirmar"
        ],
        "why": "Los followers existen para compartir la carga de lectura; manda al leader solo las lecturas que deben ser frescas."
      }
    ]
  },
  "quorum": {
    "title": "Lecturas y escrituras por quórum",
    "summary": "Con 3 copias, escribir en 2 y leer de 2 siempre se cruza con la última escritura, y sigue funcionando con una copia caída.",
    "nodes": {
      "svc": { "label": "Servicio de carrito", "sub": "guarda carritos" },
      "rule": { "label": "Regla: R + W > N", "sub": "N = 3 · W = 2 · R = 2" },
      "r1": { "label": "Réplica A", "sub": "carrito v1" },
      "r2": { "label": "Réplica B", "sub": "carrito v1" },
      "r3": { "label": "Réplica C", "sub": "carrito v1" }
    },
    "edges": {
      "s-1": "escribe",
      "s-2": "escribe",
      "s-3": "escribe"
    },
    "steps": [
      {
        "title": "Tres copias de cada carrito",
        "text": [
          "Una tienda guarda cada carrito de compras en tres máquinas, así un disco muerto no pierde nada. Cada copia es una <b>réplica</b>; N = 3.",
          "La pregunta: ¿cuántas réplicas deben responder para que una escritura o una lectura cuente?"
        ],
        "metrics": [ { "label": "Copias (N)", "value": "3" } ],
        "flows": [ "v1", "v1", "v1" ]
      },
      {
        "title": "Escribe: espera 2 de 3",
        "text": [
          "El cliente agrega zapatos y crea el carrito v2. El servicio lo envía a las tres e informa éxito apenas dos confirman. W = 2 es el <b>quórum de escritura</b>.",
          "La réplica C está lenta y por ahora no lo recibe."
        ],
        "subs": { "r1": "carrito v2", "r2": "carrito v2", "r3": "carrito v1 (atrás)" },
        "metrics": [ { "label": "Acks (W)", "value": "2 de 3" } ],
        "flows": [ "v2", "v2", "v2", "ok", "ok" ]
      },
      {
        "title": "Lee: pregunta a 2 de 3, quédate con lo más nuevo",
        "text": [
          "Para mostrar el carrito, el servicio lee de dos réplicas, R = 2: el <b>quórum de lectura</b>. Justo pregunta a B y C.",
          "B dice v2, C dice v1. Cada valor lleva un número de versión, así que el servicio se queda con v2."
        ],
        "labels": { "s-1": "lee", "s-2": "lee", "s-3": "lee" },
        "flows": [ "lee", "lee", "v2", "v1" ],
        "callout": "v2 es más nueva que v1: muestra v2"
      },
      {
        "title": "Por qué siempre funciona: R + W > N",
        "text": [
          "Lees las dos réplicas que leas, al menos una estuvo entre las dos que recibieron la escritura, porque 2 + 2 = 4 es más que 3.",
          "Ese <b>cruce</b> garantizado significa que cada lectura por quórum ve la última escritura por quórum."
        ],
        "takeaway": "Si R + W > N, cada lectura se cruza con la última escritura.",
        "metrics": [
          { "label": "R + W", "value": "4" },
          { "label": "N", "value": "3" }
        ],
        "flows": [ "lee", "lee", "v2", "v1" ]
      },
      {
        "title": "¿Una réplica caída? Todo bien",
        "text": [
          "Muere la máquina de la réplica C. Las escrituras igual reciben 2 acks de A y B, y las lecturas igual reciben 2 respuestas.",
          "El sistema sigue funcionando con una copia menos: esa es la <b>disponibilidad</b> que te dan los quórums."
        ],
        "subs": { "r1": "carrito v3", "r2": "carrito v3", "r3": "caída" },
        "labels": { "s-1": "escribe", "s-2": "escribe", "s-3": "escribe" },
        "metrics": [
          { "label": "Réplicas activas", "value": "2 / 3" },
          { "label": "Lecturas + escrituras", "value": "funcionan" }
        ],
        "flows": [ "v3", "v3", "ok", "ok" ]
      },
      {
        "title": "La perilla: W = 1, R = 1 es más rápido pero puede leer viejo",
        "text": [
          "Esperar a una sola réplica es más rápido. Pero 1 + 1 = 2 no es más que 3: una escritura puede caer en A y la siguiente lectura preguntar a C, que nunca la vio.",
          "Los quórums son una perilla <b>ajustable</b> entre velocidad y frescura."
        ],
        "takeaway": "Sube R y W para frescura, bájalos para velocidad; R + W > N es la línea.",
        "subs": { "r1": "carrito v4", "r2": "carrito v3", "r3": "carrito v3", "rule": "N = 3 · W = 1 · R = 1" },
        "labels": { "s-3": "lee" },
        "metrics": [
          { "label": "W + R", "value": "2 ≤ 3" },
          { "label": "Lecturas viejas", "value": "posibles" }
        ],
        "flows": [ "v4", "lee", "v3 (vieja)" ]
      }
    ],
    "quiz": [
      {
        "q": "Un almacén guarda N = 5 copias y escribe con W = 3. ¿Cuál es el menor R que garantiza que las lecturas vean la última escritura?",
        "options": [ "R = 1", "R = 2", "R = 3", "R = 5" ],
        "why": "Necesitas R + W > N: R + 3 > 5, así que R debe ser al menos 3."
      },
      {
        "q": "Con N = 3, W = 2, R = 2, se caen dos réplicas a la vez. ¿Qué pasa?",
        "options": [
          "Todo sigue funcionando normal",
          "Las escrituras y las lecturas por quórum fallan hasta que vuelva una réplica",
          "Las lecturas funcionan pero devuelven datos al azar"
        ],
        "why": "Queda una sola réplica, así que no se pueden juntar ni 2 acks de escritura ni 2 respuestas de lectura; un quórum tolera N − W fallas para escrituras."
      }
    ]
  }
});
