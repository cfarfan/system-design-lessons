// Español: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "range-vs-hash": {
    "title": "Sharding por rango vs por hash",
    "summary": "Dividir usuarios por rango de id mantiene juntos a los vecinos pero manda cada registro nuevo al último shard; hacer hash del id los reparte de forma pareja.",
    "nodes": {
      "app": { "label": "App", "sub": "100M usuarios" },
      "router": { "label": "Router de shards", "sub": "divide por rango de id" },
      "s1": { "label": "Shard 1", "sub": "ids 0–25M" },
      "s2": { "label": "Shard 2", "sub": "ids 25M–50M" },
      "s3": { "label": "Shard 3", "sub": "ids 50M–75M" },
      "s4": { "label": "Shard 4", "sub": "ids 75M+ (nuevos)" }
    },
    "edges": {
      "a-r": "por user id"
    },
    "steps": [
      {
        "title": "Demasiado grande para una máquina",
        "text": [
          "Una red social tiene 100 millones de usuarios, más de lo que una base de datos puede guardar y servir. Así que divides la tabla en cuatro partes, cada una en su propia máquina.",
          "Cada parte es un <b>shard</b>. Un pequeño router decide qué shard tiene a qué usuario."
        ],
        "metrics": [
          { "label": "Usuarios", "value": "100M" },
          { "label": "Shards", "value": "4" }
        ],
        "flows": [ "usuario 42", null, null, null, null ]
      },
      {
        "title": "Sharding por rango: los vecinos van juntos",
        "text": [
          "La primera idea: dar a cada shard una franja de ids, 0–25M, 25M–50M y así. Eso es <b>sharding por rango</b>.",
          "Una consulta por \"usuarios 1,000 a 2,000\" toca un solo shard, ideal para recorridos y reportes."
        ],
        "metrics": [ { "label": "Shards consultados", "value": "1" } ],
        "flows": [ "ids 1k–2k", "ids 1k–2k" ]
      },
      {
        "title": "La trampa: cada usuario nuevo cae en el último shard",
        "text": [
          "Los ids crecen con la fecha de registro, así que cada usuario nuevo recibe un id por encima de 75M. Todos los registros, y las cuentas nuevas y activas detrás de ellos, golpean el shard 4.",
          "Un shard arde mientras tres están quietos: un <b>hot spot</b>."
        ],
        "subs": {
          "s1": "ids 0–25M · tranquilo",
          "s2": "ids 25M–50M · tranquilo",
          "s3": "ids 50M–75M · tranquilo",
          "s4": "todos los registros"
        },
        "metrics": [ { "label": "Escrituras shard 4", "value": "100%" } ],
        "flows": [ "registros", "ids nuevos" ]
      },
      {
        "title": "Sharding por hash: revuelve y luego divide",
        "text": [
          "En cambio, el router pasa el id por una función hash y toma el resultado mod 4. Los ids 100M y 100M+1 caen en shards sin relación.",
          "Este <b>sharding por hash</b> reparte los registros nuevos de forma pareja, así ningún shard se calienta."
        ],
        "takeaway": "El hash rompe el vínculo entre el orden de las claves y el shard, así la carga se reparte pareja.",
        "subs": {
          "router": "hash(id) mod 4",
          "s1": "≈ 25% de usuarios",
          "s2": "≈ 25% de usuarios",
          "s3": "≈ 25% de usuarios",
          "s4": "≈ 25% de usuarios"
        },
        "metrics": [ { "label": "Escrituras por shard", "value": "≈ 25%" } ],
        "flows": [ "registros", null, null, null, null ]
      },
      {
        "title": "El precio: las consultas por rango preguntan a todos",
        "text": [
          "Ahora los \"usuarios 1,000 a 2,000\" están dispersos en los cuatro shards. El router debe preguntar a cada uno y unir las respuestas: una consulta <b>scatter-gather</b>.",
          "Elige rango si recorres rangos seguido; elige hash si lo que más importa es la carga pareja."
        ],
        "takeaway": "El rango mantiene juntos a los vecinos; el hash mantiene pareja la carga. Rara vez tienes ambos.",
        "metrics": [ { "label": "Shards consultados", "value": "4" } ],
        "flows": [ "ids 1k–2k", null, null, null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Una app hace sharding de lecturas de sensores por rango de timestamp. ¿Qué es lo más probable que salga mal?",
        "options": [
          "Se perderán las lecturas viejas",
          "Todas las escrituras actuales van al shard que tiene el \"ahora\", que se vuelve un hot spot",
          "Las consultas de un día necesitarán todos los shards",
          "El hash será demasiado lento"
        ],
        "why": "El tiempo solo avanza, así que con sharding por rango cada lectura nueva cae en el rango más nuevo, en un solo shard."
      },
      {
        "q": "Haces sharding por hash de los pedidos según order_id. ¿Qué consulta se vuelve cara?",
        "options": [
          "Traer el pedido #8812",
          "Todos los pedidos con ids entre 5,000 y 6,000",
          "Insertar un pedido nuevo"
        ],
        "why": "El hash dispersa los ids vecinos entre shards, así que una consulta por rango debe preguntar a todos y unir."
      }
    ]
  },
  "consistent-hashing": {
    "title": "Consistent hashing",
    "summary": "Crecer un cluster de cache de 4 a 5 nodos mueve cerca del 80% de las claves con hash mod N, pero solo cerca del 20% cuando claves y nodos están en un anillo.",
    "nodes": {
      "keys": { "label": "Claves", "sub": "100M ítems en cache" },
      "how": { "label": "Regla del anillo", "sub": "hash de la clave a un punto, avanza en sentido horario al siguiente nodo" },
      "router": { "label": "Router", "sub": "hash(key) mod 4", "tag": "router" },
      "A": { "label": "Nodo A", "sub": "25% de claves" },
      "B": { "label": "Nodo B", "sub": "25% de claves" },
      "C": { "label": "Nodo C", "sub": "25% de claves" },
      "D": { "label": "Nodo D", "sub": "25% de claves" },
      "E": { "label": "Nodo E", "sub": "nuevo" },
      "E2": { "label": "Nodo E", "sub": "nuevo" },
      "cmp": { "label": "Sumar un 5.º nodo", "sub": "mod N: ~80% se mueve · anillo: ~20%" }
    },
    "edges": {
      "k-r": "clave 7"
    },
    "steps": [
      {
        "title": "La forma obvia: hash mod N",
        "text": [
          "Un cluster de cache tiene 4 nodos. Para hallar el nodo de una clave, haces hash de la clave y tomas el resto: <b>hash mod N</b>.",
          "Clave 7 → 7 mod 4 = 3 → nodo D. Simple, rápido y parejo."
        ],
        "metrics": [ { "label": "Nodos", "value": "4" } ],
        "flows": [ "clave 7", "clave 7" ]
      },
      {
        "title": "Sumas un nodo y casi todo se mueve",
        "text": [
          "El tráfico crece, así que sumas el nodo E. Ahora es mod 5, y clave 7 → 7 mod 5 = 2 → otro nodo. Lo mismo pasa con la mayoría de las claves.",
          "Cerca del 80% de las claves se <b>reacomoda</b> de golpe: la cache queda de pronto casi vacía y la base de datos recibe el golpe."
        ],
        "subs": { "router": "hash(key) mod 5" },
        "metrics": [
          { "label": "Claves movidas", "value": "~80%" },
          { "label": "Hit rate", "value": "se desploma" }
        ],
        "flows": [ "movida", null, null, null, null ],
        "callout": "clave 7: mod 4 → D, mod 5 → C"
      },
      {
        "title": "Pon claves y nodos en un anillo",
        "text": [
          "Empieza de nuevo con 4 nodos. Haz hash de cada nodo a un punto de un círculo, y hash de cada clave al mismo círculo.",
          "Una clave pertenece al primer nodo en sentido horario desde su punto. Ese círculo es el <b>hash ring</b>; cada nodo es dueño del arco justo antes de él."
        ],
        "subs": {
          "A": "dueño del arco D→A",
          "B": "dueño del arco A→B",
          "C": "dueño del arco B→C",
          "D": "dueño del arco C→D"
        },
        "metrics": [ { "label": "Nodos", "value": "4" } ],
        "flows": [ "clave 7", "clave 12" ]
      },
      {
        "title": "Suma el nodo E: solo un arco cambia de dueño",
        "text": [
          "El nodo E cae entre A y B. Las claves del arco de A a E ahora se detienen en E en vez de seguir hasta B.",
          "Todas las demás claves se quedan donde estaban. Solo se mueve cerca de 1/N de las claves, todas desde un único <b>vecino</b>."
        ],
        "takeaway": "En un anillo, sumar un nodo mueve solo las claves de un arco.",
        "subs": { "E2": "tomó el arco A→E", "B": "dueño del arco E→B" },
        "metrics": [
          { "label": "Claves movidas", "value": "~20%" },
          { "label": "Nodos tocados", "value": "2 de 5" }
        ],
        "flows": [ "clave 12", "otras" ]
      },
      {
        "title": "Suaviza el anillo con nodos virtuales",
        "text": [
          "Con pocos nodos, los arcos pueden quedar desparejos. Los sistemas reales ponen cada máquina en 100+ puntos del anillo, llamados <b>nodos virtuales</b>, para que cada una reciba una parte justa y bien repartida.",
          "Caches como los clientes de Memcached, y bases de datos como Cassandra y DynamoDB, usan este anillo."
        ],
        "takeaway": "El consistent hashing deja que un cluster crezca o se achique mientras casi todas las claves se quedan quietas.",
        "subs": {
          "A": "~20% de claves",
          "B": "~20% de claves",
          "C": "~20% de claves",
          "D": "~20% de claves",
          "E2": "~20% de claves"
        },
        "metrics": [
          { "label": "mod N", "value": "~80% se mueve" },
          { "label": "Anillo", "value": "~20% se mueve" }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Un anillo tiene 10 nodos y sumas el 11.º. ¿Más o menos qué parte de las claves se mueve?",
        "options": [ "Cerca del 9%", "Cerca del 50%", "Cerca del 90%", "Ninguna" ],
        "why": "Solo se mueven las claves del arco del nodo nuevo, cerca de 1/11 de todas (≈ 9%)."
      },
      {
        "q": "¿Por qué hash mod N es mala opción para un cluster de cache que crece seguido?",
        "options": [
          "El hash es demasiado lento para caches",
          "Cambiar N reasigna casi todas las claves, así la cache falla en casi todo a la vez",
          "No soporta más de 4 nodos"
        ],
        "why": "Con mod N, una clave conserva su nodo solo por casualidad cuando N cambia; los misses masivos inundan la base de datos."
      }
    ]
  },
  "hot-keys": {
    "title": "Hot keys",
    "summary": "Un post de una celebridad atrae 50,000 lecturas por segundo a un shard que aguanta 10,000; poner la clave en cache o dividirla en sub-claves reparte el calor.",
    "nodes": {
      "fans": { "label": "Fans", "sub": "50k lecturas/s" },
      "app": { "label": "Servidores de app", "sub": "hash(key) → shard" },
      "cache": { "label": "Cache", "sub": "post:777 en memoria" },
      "more": { "label": "+ shards 4–10", "sub": "igual historia" },
      "s1": { "label": "Shard 1", "sub": "2k lecturas/s" },
      "s2": { "label": "Shard 2", "sub": "tiene post:777" },
      "s3": { "label": "Shard 3", "sub": "2k lecturas/s" }
    },
    "edges": {
      "f-a": "GET"
    },
    "steps": [
      {
        "title": "Un post, un shard, 50,000 lectores",
        "text": [
          "Una estrella pop publica una foto. La app de cada fan pide <code>post:777</code>, 50,000 veces por segundo.",
          "El hash manda esa única clave a un shard, que llega a su tope en 10,000 lecturas por segundo. Una sola clave así de popular es una <b>hot key</b>."
        ],
        "metrics": [
          { "label": "Lecturas shard 2", "value": "50k / s" },
          { "label": "Tope del shard", "value": "10k / s" }
        ],
        "flows": [ "post:777", "50k/s" ]
      },
      {
        "title": "Más shards no ayudarían",
        "text": [
          "Los shards 1 y 3 están casi quietos, con 2,000 lecturas por segundo. La carga promedio está bien; solo que se apila en una clave.",
          "Este <b>desbalance</b> (skew) es la razón por la que sumar shards no ayuda: la misma clave sigue cayendo en un solo lugar."
        ],
        "subs": { "s2": "post:777 · 50k lecturas/s" },
        "metrics": [
          { "label": "Shard 2", "value": "500%" },
          { "label": "Shards 1, 3", "value": "20%" }
        ],
        "flows": [ "post:777", null, null ]
      },
      {
        "title": "Arreglo 1: pon la hot key en cache",
        "text": [
          "Guarda <code>post:777</code> en una cache en memoria junto a los servidores de app. Casi toda lectura se responde ahí y nunca llega al shard.",
          "Para una hot key de lectura, el <b>caching</b> es el primer arreglo y el más barato."
        ],
        "takeaway": "Absorbe una lectura caliente en una cache antes de que llegue a la base de datos.",
        "subs": { "s2": "post:777 · 500 lecturas/s" },
        "metrics": [
          { "label": "Cache hits", "value": "99%" },
          { "label": "Shard 2", "value": "500 / s" }
        ],
        "flows": [ "99% hits", "misses" ]
      },
      {
        "title": "Arreglo 2: divide la clave en sub-claves",
        "text": [
          "O guarda diez copias: <code>post:777#0</code> a <code>post:777#9</code>. El hash las reparte en diez shards, y cada lectura elige una copia al azar.",
          "Con esta <b>división de clave</b>, cada shard sirve unas 5,000 lecturas por segundo. Ahora las escrituras deben actualizar las diez copias."
        ],
        "subs": {
          "s1": "post:777#3 · 5k/s",
          "s2": "post:777#0 · 5k/s",
          "s3": "post:777#7 · 5k/s"
        },
        "metrics": [
          { "label": "Por shard", "value": "5k / s" },
          { "label": "Copias", "value": "10" }
        ],
        "flows": [ "#3", "#0", "#7" ]
      },
      {
        "title": "Dividir también arregla escrituras calientes",
        "text": [
          "Los likes del post llegan a 30,000 por segundo; una cache no puede absorber escrituras. Divide el contador en diez sub-contadores, suma cada like a uno al azar y súmalos al leer.",
          "Usa cache para lecturas calientes y <b>sub-claves</b> para escrituras calientes."
        ],
        "takeaway": "Una clave famosa le gana a cualquier función hash; ponla en cache o divídela.",
        "subs": {
          "fans": "30k likes/s",
          "s1": "likes#3 · 3k/s",
          "s2": "likes#0 · 3k/s",
          "s3": "likes#7 · 3k/s"
        },
        "labels": { "f-a": "likes" },
        "metrics": [ { "label": "Escrituras por shard", "value": "3k / s" } ],
        "flows": [ "+1 like", "+1", "+1", "+1" ],
        "callout": "likes = suma de 10 sub-contadores"
      }
    ],
    "quiz": [
      {
        "q": "Una venta relámpago manda 80,000 lecturas/s a la clave de un producto en una base con sharding. ¿Qué pruebas primero?",
        "options": [
          "Sumar más shards",
          "Poner el producto en una cache en memoria delante de la base de datos",
          "Pasar de sharding por hash a por rango",
          "Agrandar el disco del shard"
        ],
        "why": "Más shards no ayudan a una sola clave; una cache absorbe barato las lecturas repetidas del mismo valor."
      },
      {
        "q": "Un contador de vistas de un video viral recibe 40,000 incrementos por segundo. ¿Por qué una cache no lo arregla?",
        "options": [
          "Las caches no pueden guardar números",
          "La carga son escrituras; cada incremento debe registrarse igual, así que divide el contador en sub-claves",
          "El video es demasiado grande para la cache"
        ],
        "why": "Las caches ayudan a las lecturas. Las escrituras calientes hay que repartirlas, por ejemplo entre sub-contadores que se suman al leer."
      }
    ]
  }
});
