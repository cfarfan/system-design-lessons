// Español: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "leader-election": {
    "title": "Elección de leader",
    "summary": "Tres nodos de base de datos acuerdan un único leader; cuando se cae, se elige uno nuevo en unos 300 ms y el term pasa de 4 a 5.",
    "nodes": {
      "cl": { "label": "Servidores de app", "sub": "envían escrituras" },
      "a": { "label": "Nodo A", "sub": "LEADER · term 4" },
      "b": { "label": "Nodo B", "sub": "follower · term 4" },
      "c": { "label": "Nodo C", "sub": "follower · term 4" }
    },
    "edges": {
      "cl-a": "escribe",
      "a-b": "heartbeat",
      "a-c": "heartbeat",
      "b-c": "pide voto",
      "cl-b": "escribe",
      "b-a": "heartbeat"
    },
    "steps": [
      {
        "title": "Exactamente un nodo recibe escrituras",
        "text": [
          "Una base de datos corre en tres nodos. Para evitar que dos nodos acepten escrituras en conflicto, acuerdan un único <b>leader</b>. Solo el nodo A recibe escrituras; B y C copian lo que hace.",
          "Cada período de liderazgo tiene un número, el term. Ahora mismo es el term 4."
        ],
        "metrics": [
          { "label": "Term", "value": "4" },
          { "label": "Leader", "value": "A" }
        ],
        "flows": [ "escribe" ]
      },
      {
        "title": "\"Sigo aquí\", cada 50 ms",
        "text": [
          "El leader envía un <b>heartbeat</b> a cada follower cada 50 ms. Cada follower corre un temporizador, con un valor al azar entre 150 y 300 ms, que se reinicia con cada heartbeat. Mientras lleguen latidos, nadie inicia una elección."
        ],
        "metrics": [
          { "label": "Heartbeat", "value": "cada 50 ms" },
          { "label": "Timeout", "value": "150–300 ms" }
        ],
        "flows": [ "latido", "latido" ]
      },
      {
        "title": "El leader se cae",
        "text": [
          "El nodo A se queda sin energía. Los heartbeats paran. Las escrituras empiezan a fallar. El temporizador al azar de B resulta más corto, 180 ms, así que B se da cuenta primero.",
          "Los temporizadores al azar son a propósito: hacen poco probable que dos followers inicien una elección en el mismo momento."
        ],
        "subs": { "a": "caído" },
        "metrics": [ { "label": "Leader", "value": "ninguno" } ],
        "callout": "Sin heartbeat por 180 ms. ¿Se fue el leader?"
      },
      {
        "title": "B pide votos en el term 5",
        "text": [
          "B sube el term a 5, vota por sí mismo y le pide su voto a C. C aún no votó en el term 5, así que dice que sí. Dos de tres es <b>mayoría</b>, así que B gana.",
          "Un nodo puede votar solo una vez por term, así que dos leaders nunca pueden ganar el mismo term."
        ],
        "subs": { "b": "candidato · term 5", "c": "votó B · term 5" },
        "metrics": [
          { "label": "Term", "value": "5" },
          { "label": "Votos", "value": "2 / 3" }
        ],
        "flows": [ "¿voto? term 5", "sí" ]
      },
      {
        "title": "Nuevo leader en unos 300 ms",
        "text": [
          "B es ahora el leader del term 5. Empieza a enviar heartbeats a C, y los servidores de app mandan sus escrituras a B. De la caída al nuevo leader pasaron unos 300 ms."
        ],
        "takeaway": "Los heartbeats perdidos disparan una elección; una mayoría elige al nuevo leader.",
        "subs": { "b": "LEADER · term 5", "c": "follower · term 5" },
        "labels": { "b-c": "heartbeat" },
        "metrics": [
          { "label": "Failover", "value": "~300 ms" },
          { "label": "Leader", "value": "B" }
        ],
        "flows": [ "latido", "escribe" ]
      },
      {
        "title": "El viejo leader vuelve",
        "text": [
          "A reinicia, todavía creyendo que lidera el term 4. Su primer mensaje de B trae el term 5. Un <b>term</b> más alto siempre gana, así que A se retira y pasa a follower. Sin <b>split brain</b> (dos nodos actuando a la vez como leader y aceptando escrituras)."
        ],
        "takeaway": "Los terms le permiten a un leader viejo enterarse de que está viejo.",
        "subs": { "a": "follower · term 5" },
        "metrics": [
          { "label": "Term", "value": "5" },
          { "label": "Leaders", "value": "1" }
        ],
        "flows": [ "term 5" ],
        "callout": "Term 5 > mi term 4. Me retiro."
      }
    ],
    "quiz": [
      {
        "q": "¿Por qué un cluster suele tener un número impar de nodos, como 3 o 5?",
        "options": [
          "Los impares hacen mejor hash",
          "Una mayoría necesita más de la mitad, y un nodo extra par suma costo sin tolerar más fallas",
          "Los leaders deben estar en el medio",
          "Los heartbeats solo funcionan con cantidades impares"
        ],
        "why": "3 nodos sobreviven 1 falla (mayoría 2); 4 nodos siguen sobreviviendo solo 1 (mayoría 3). El 4.º nodo no suma disponibilidad."
      },
      {
        "q": "Una partición de red deja al viejo leader solo de un lado y a dos followers del otro. ¿Qué pasa?",
        "options": [
          "Ambos lados mantienen un leader y aceptan escrituras",
          "Los dos followers eligen un nuevo leader con un term más alto; el viejo leader solo no alcanza mayoría",
          "Nada hasta que la red sane",
          "El viejo leader gana porque llegó primero"
        ],
        "why": "Solo un lado con mayoría puede elegir leader o confirmar escrituras. El nodo aislado puede creer que lidera, pero no logra que 2 de 3 estén de acuerdo."
      }
    ]
  },
  "fencing-token": {
    "title": "Los locks necesitan fencing tokens",
    "summary": "Un worker congelado por una pausa de garbage collection sigue escribiendo después de que venció su lock; los tokens numerados dejan que el storage rechace la escritura vieja.",
    "nodes": {
      "w1": { "label": "Worker 1", "sub": "edita factura 812" },
      "w2": { "label": "Worker 2", "sub": "espera el lock" },
      "lock": { "label": "Servicio de locks", "sub": "lock de factura 812" },
      "st": { "label": "File storage", "sub": "factura 812" }
    },
    "edges": {
      "w1-l": "pide",
      "w2-l": "pide",
      "w1-s": "escribe",
      "w2-s": "escribe"
    },
    "steps": [
      {
        "title": "Un escritor a la vez",
        "text": [
          "Dos workers pueden regenerar la factura 812, pero solo uno puede escribirla a la vez. El worker 1 le pide al servicio de locks y obtiene el lock como un <b>lease</b>: vale 10 s, así un worker caído no lo retiene para siempre."
        ],
        "subs": { "lock": "de W1 · 10 s" },
        "metrics": [ { "label": "Lease", "value": "10 s" } ],
        "flows": [ "pide", "tuyo, 10 s" ]
      },
      {
        "title": "El worker 1 se congela",
        "text": [
          "Justo después de obtener el lock, el worker 1 sufre una <b>pausa de garbage collection</b> de 15 segundos: todo el proceso se detiene, sin saber que pasa el tiempo. A los 10 s el lease vence."
        ],
        "subs": { "w1": "pausa GC · 15 s", "lock": "lease vencido" },
        "metrics": [
          { "label": "Pausa", "value": "15 s" },
          { "label": "Lease", "value": "vencido" }
        ],
        "callout": "Congelado. Aún cree que tiene el lock."
      },
      {
        "title": "El worker 2 toma el lock y escribe",
        "text": [
          "El lock está libre, así que el worker 2 lo obtiene, como debe ser. Escribe la nueva versión de la factura en el storage. Hasta aquí, todo está bien."
        ],
        "subs": { "lock": "de W2", "st": "versión de W2", "w2": "tiene el lock" },
        "metrics": [ { "label": "Dueño del lock", "value": "Worker 2" } ],
        "flows": [ "pide", "tuyo", "escribe" ]
      },
      {
        "title": "El worker 1 despierta y sobrescribe",
        "text": [
          "Termina la pausa del worker 1. Desde su punto de vista no pasó el tiempo, así que termina su escritura. El storage la acepta y pisa la versión del worker 2: una <b>actualización perdida</b>. El lock por sí solo no pudo frenar a un cliente que no sabía que lo había perdido."
        ],
        "takeaway": "Un lease puede vencer mientras su dueño está en pausa, y el dueño no se entera.",
        "subs": { "w1": "despierto, aún \"tiene\" lock", "st": "sobrescrita por W1" },
        "metrics": [ { "label": "Datos", "value": "corruptos" } ],
        "flows": [ "escritura vieja" ]
      },
      {
        "title": "Dale un número a cada lock",
        "text": [
          "Arreglo: cada vez que el servicio de locks entrega el lock, da un <b>fencing token</b>, un número que solo sube. El worker 1 recibió 33; el worker 2 recibió 34. Cada escritura lleva su token, y el storage recuerda el más alto que vio."
        ],
        "subs": { "w1": "token 33", "w2": "token 34", "lock": "próximo token: 35", "st": "mayor visto: 34" },
        "metrics": [
          { "label": "Worker 1", "value": "#33" },
          { "label": "Worker 2", "value": "#34" }
        ],
        "flows": [ "#34", "escribe #34" ]
      },
      {
        "title": "La escritura vieja rebota",
        "text": [
          "El worker 1 despierta y escribe con el token 33. El storage ya vio el 34, así que 33 es un <b>token viejo</b>: rechazado. La versión del worker 2 está a salvo, y el worker 1 se entera de que perdió el lock."
        ],
        "takeaway": "El storage, no el cliente, hace cumplir el lock: rechaza todo token menor al más alto visto.",
        "metrics": [
          { "label": "Chequeo", "value": "33 < 34" },
          { "label": "Datos", "value": "a salvo" }
        ],
        "flows": [ "escribe #33", "rechazada" ],
        "callout": "33 < 34: rechazada"
      }
    ],
    "quiz": [
      {
        "q": "El storage vio por última vez el fencing token 51. ¿Qué escritura acepta?",
        "options": [
          "Una escritura con token 50 que llegó tarde",
          "Una escritura con token 52",
          "Cualquier escritura mientras exista un lock",
          "Una escritura sin token del dueño actual del lock"
        ],
        "why": "Los tokens solo crecen. Un token más alto viene de una entrega de lock más nueva; uno más bajo viene de un dueño que ya perdió el lock."
      },
      {
        "q": "¿Por qué un lease más largo (digamos 60 s) no resuelve el problema del cliente en pausa?",
        "options": [
          "Sí lo resuelve, mientras las pausas de GC sean cortas",
          "Una pausa, una red lenta o un salto de reloj siempre pueden durar más que cualquier lease",
          "Los leases más largos no están permitidos",
          "Los workers se quedarían sin memoria"
        ],
        "why": "No hay un límite superior a cuánto puede trabarse un proceso. Solo un chequeo del lado del storage atrapa con certeza a un dueño viejo."
      }
    ]
  },
  "gossip": {
    "title": "El gossip corre la voz",
    "summary": "Sin registro central, cada nodo le cuenta a dos pares al azar por segundo; la noticia de que un nodo murió llega a 1,000 nodos en unas 10 rondas.",
    "nodes": {
      "n8": { "label": "N8" },
      "n1": { "label": "N1" },
      "n2": { "label": "N2" },
      "n3": { "label": "N3" },
      "n4": { "label": "N4" },
      "n5": { "label": "N5" },
      "n6": { "label": "N6" },
      "n7": { "label": "N7" },
      "rule": { "label": "1,000 nodos → ~10 rondas", "sub": "cada ronda duplica quién sabe" }
    },
    "edges": {
      "n1-n8": "ping"
    },
    "steps": [
      {
        "title": "¿Quién está vivo? Nadie está a cargo",
        "text": [
          "Un cluster de almacenamiento no tiene un registro central de miembros. Cada nodo lleva su propia <b>lista de miembros</b>: qué pares están vivos. Cuando uno muere, todos los nodos deben enterarse, sin un servidor que avise a todos.",
          "Aquí hay 8 nodos; los clusters reales tienen 1,000."
        ],
        "metrics": [
          { "label": "Nodos", "value": "8" },
          { "label": "Servidor central", "value": "ninguno" }
        ]
      },
      {
        "title": "N1 nota que N8 no está",
        "text": [
          "N8 se cae. N1 le hace ping, no recibe respuesta tras unos intentos y lo marca muerto: eso es <b>detección de fallos</b>. Ahora solo N1 lo sabe. Enviar la noticia él mismo a los otros 999 nodos haría de N1 un cuello de botella en un cluster grande."
        ],
        "metrics": [ { "label": "Saben que N8 murió", "value": "1 / 7" } ],
        "flows": [ "ping" ],
        "callout": "N8: sin respuesta ×3 → muerto"
      },
      {
        "title": "Ronda 1: cuéntale a dos pares al azar",
        "text": [
          "Una vez por segundo, cada nodo elige 2 pares al azar y comparte sus noticias. Esto es <b>gossip</b>, como un rumor en una fiesta. N1 elige justo a N3 y N6."
        ],
        "metrics": [
          { "label": "Ronda", "value": "1" },
          { "label": "Saben que N8 murió", "value": "3 / 7" }
        ],
        "flows": [ "N8 muerto", "N8 muerto" ]
      },
      {
        "title": "Ronda 2: el rumor se duplica",
        "text": [
          "Ahora tres nodos cuentan el rumor a la vez. N1 le cuenta a N2, N3 a N4, N6 a N7. N3 también elige a N2, que ya lo sabía: un mensaje desperdiciado, y está bien. La cantidad que sabe más o menos se <b>duplica</b> en cada ronda."
        ],
        "metrics": [
          { "label": "Ronda", "value": "2" },
          { "label": "Saben que N8 murió", "value": "6 / 7" }
        ],
        "flows": [ "N8 muerto", null, null, null ]
      },
      {
        "title": "Ronda 3: todos lo saben",
        "text": [
          "En la ronda 3, N4 le cuenta a N5, el último. Cada nodo vivo tiene ahora a N8 marcado como muerto y deja de enviarle tráfico: el cluster <b>convergió</b>. Ningún nodo envió más de 2 mensajes por ronda, y ninguno fue especial."
        ],
        "takeaway": "Gossip: sin coordinador, poco tráfico por nodo, y la noticia igual llega a todos.",
        "metrics": [
          { "label": "Ronda", "value": "3" },
          { "label": "Saben que N8 murió", "value": "7 / 7" }
        ],
        "flows": [ "N8 muerto" ]
      },
      {
        "title": "Por qué escala: O(log N) rondas",
        "text": [
          "Duplicar en cada ronda significa que las rondas necesarias crecen como <b>log₂ N</b>. Para 1,000 nodos son unas 10 rondas, o sea unos 10 segundos a una ronda por segundo. Cada nodo sigue enviando solo 2 mensajes por segundo, sea cual sea el tamaño del cluster. Cassandra y Consul difunden la membresía así."
        ],
        "takeaway": "El gossip llega a N nodos en O(log N) rondas con trabajo constante por nodo.",
        "metrics": [
          { "label": "Nodos", "value": "1,000" },
          { "label": "Rondas", "value": "~10" },
          { "label": "Msgs / nodo / s", "value": "2" }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un cluster crece de 1,000 a 1,000,000 de nodos. ¿Más o menos cuántas rondas de gossip necesita ahora una noticia?",
        "options": [ "Unas 10, igual", "Unas 20", "Unas 10,000", "Unas 1,000,000" ],
        "why": "Las rondas crecen con log₂ N: log₂ 1,000 ≈ 10 y log₂ 1,000,000 ≈ 20. Mil veces más nodos cuestan solo el doble de rondas."
      },
      {
        "q": "¿Cuál es el principal trade-off del gossip frente a un servidor central que difunde los cambios?",
        "options": [
          "El gossip necesita un leader",
          "La noticia tarda unas rondas y algunos mensajes son duplicados",
          "El gossip no funciona con más de 100 nodos",
          "Cada nodo debe hablar con todos los demás en cada ronda"
        ],
        "why": "El gossip renuncia a una entrega instantánea y exacta a cambio de no tener un punto único de falla y una carga baja y estable por nodo."
      }
    ]
  }
});
