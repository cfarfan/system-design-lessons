// Español: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cache-aside": {
    "title": "Cache-aside: hit y miss",
    "summary": "Una tienda pone una cache junto a su base de datos: la app mira primero la cache y la llena en cada miss, así la mayoría de las páginas de producto nunca toca la base.",
    "nodes": {
      "shop": { "label": "Cliente", "sub": "abre el producto 42" },
      "app": { "label": "Servidor de app", "sub": "tu código" },
      "cache": { "label": "Cache", "sub": "en memoria · vacía", "tag": "redis" },
      "db": { "label": "Base de datos", "sub": "en disco · 40 ms" }
    },
    "edges": {
      "s-a": "GET /product/42",
      "a-c": "get p:42",
      "c-a": "miss",
      "a-d": "SELECT",
      "d-a": "fila"
    },
    "steps": [
      {
        "title": "Cada vista golpea la base de datos",
        "text": [
          "Una tienda online muestra páginas de producto. Cada vista corre una consulta que tarda unos 40 ms en la base de datos.",
          "Con 2,000 vistas por segundo, la base hace todo el trabajo, y los mismos productos populares se leen una y otra vez. Esos datos repetidos son <b>hot data</b>."
        ],
        "metrics": [
          { "label": "Lectura DB", "value": "40 ms" },
          { "label": "Carga DB", "value": "2,000 / s" }
        ],
        "flows": [ "GET", "consulta", "fila" ]
      },
      {
        "title": "Pregunta primero a la cache",
        "text": [
          "Suma una cache: un key-value store rápido en memoria. En <b>cache-aside</b>, la propia app mira la cache antes de ir a la base de datos.",
          "La cache nunca vio el producto 42, así que la respuesta es un miss."
        ],
        "flows": [ "¿p:42?", "miss" ],
        "callout": "p:42 → (nada)"
      },
      {
        "title": "En un miss: lee la DB y llena la cache",
        "text": [
          "Tras un miss, la app lee la fila de la base como antes y luego escribe una copia en la cache.",
          "Este paso de <b>llenado</b> es lo que hace rápido el siguiente request."
        ],
        "subs": { "cache": "en memoria · p:42 guardado" },
        "labels": { "a-c": "set p:42" },
        "metrics": [ { "label": "Este request", "value": "~42 ms" } ],
        "flows": [ "consulta", "fila", "set p:42" ]
      },
      {
        "title": "La siguiente vista es un hit",
        "text": [
          "Otro cliente abre el producto 42. La cache lo tiene, así que la app lo devuelve al instante: un <b>cache hit</b>.",
          "La memoria responde en ~1 ms. La base de datos ni se toca."
        ],
        "labels": { "a-c": "get p:42", "c-a": "hit" },
        "metrics": [
          { "label": "Cache hit", "value": "1 ms" },
          { "label": "Lectura DB", "value": "40 ms" }
        ],
        "flows": [ "GET", "¿p:42?", "hit" ]
      },
      {
        "title": "Un hit rate de 90% baja la carga de la DB 10×",
        "text": [
          "Los productos populares se quedan en la cache, así que 9 de cada 10 vistas son hits. Esa proporción es el <b>hit rate</b>.",
          "Solo el 10% de misses llega a la base: 200 consultas por segundo en vez de 2,000."
        ],
        "takeaway": "Mira la cache, recurre a la base de datos y llena la cache a la vuelta.",
        "subs": { "db": "en disco · 200 / s" },
        "metrics": [
          { "label": "Hit rate", "value": "90%" },
          { "label": "Carga DB", "value": "200 / s" }
        ],
        "flows": [ "90% hits", "10% misses" ]
      }
    ],
    "quiz": [
      {
        "q": "Con cache-aside, ¿quién escribe un valor en la cache después de un miss?",
        "options": [
          "La base de datos, automáticamente",
          "El código de la aplicación",
          "El navegador del usuario",
          "Nadie: la cache queda vacía"
        ],
        "why": "En cache-aside la cache es pasiva: la app lee la base en un miss y pone ella misma el resultado en la cache."
      },
      {
        "q": "Una base de datos recibe 5,000 lecturas/s. Sumas una cache con hit rate de 80%. ¿Cuántas lecturas/s siguen llegando a la base?",
        "options": [ "4,000", "1,000", "500" ],
        "why": "Solo los misses llegan a la base: 20% de 5,000 = 1,000 lecturas por segundo."
      }
    ]
  },
  "cache-invalidation": {
    "title": "Datos viejos y TTL",
    "summary": "Una tienda baja un precio de $20 a $15, pero la copia en cache sigue mostrando $20 hasta que vence un TTL o la app la borra al escribir.",
    "nodes": {
      "admin": { "label": "Admin", "sub": "edita precios" },
      "shop": { "label": "Cliente", "sub": "ve el producto 42" },
      "app": { "label": "Servidor de app", "sub": "cache-aside" },
      "cache": { "label": "Cache", "sub": "p:42 = $20 · TTL 60 s", "tag": "redis" },
      "db": { "label": "Base de datos", "sub": "p:42 = $20" }
    },
    "edges": {
      "ad-a": "precio nuevo",
      "s-a": "GET",
      "a-s": "precio",
      "a-c": "get p:42",
      "c-a": "hit",
      "a-d": "UPDATE",
      "d-a": "fila"
    },
    "steps": [
      {
        "title": "Un precio en cache con TTL de 60 segundos",
        "text": [
          "El producto 42 cuesta $20 y la cache tiene una copia. Cada clave en cache tiene un <b>TTL</b> (time to live): pasados 60 segundos, la cache la descarta sola.",
          "Los clientes obtienen el precio desde memoria en 1 ms."
        ],
        "metrics": [
          { "label": "Precio", "value": "$20" },
          { "label": "TTL", "value": "60 s" }
        ],
        "flows": [ "GET", "¿p:42?", "$20", "$20" ]
      },
      {
        "title": "El admin baja el precio a $15",
        "text": [
          "Empieza una oferta. El admin pone el precio en $15 y la app lo escribe en la base de datos, la <b>fuente de verdad</b>.",
          "Nadie le avisó a la cache. Sigue con $20 hasta 60 segundos más."
        ],
        "subs": { "db": "p:42 = $15" },
        "metrics": [
          { "label": "Base de datos", "value": "$15" },
          { "label": "Cache", "value": "$20" }
        ],
        "flows": [ "$15", "UPDATE $15" ]
      },
      {
        "title": "Los clientes siguen viendo $20",
        "text": [
          "El siguiente cliente da con la cache y recibe $20. La copia sobrevivió al cambio: está <b>stale</b> (vieja).",
          "Los clientes ven un precio en la página y otro al pagar. Llegan los tickets de soporte."
        ],
        "metrics": [ { "label": "Vieja por", "value": "hasta 60 s" } ],
        "flows": [ "GET", "¿p:42?", "$20", "$20" ],
        "callout": "Página: $20. ¿Al pagar: $15?"
      },
      {
        "title": "Arreglo 1: el TTL se agota",
        "text": [
          "Tras 60 segundos la clave <b>expira</b>. La siguiente lectura es un miss, la app carga $15 de la base y vuelve a llenar la cache.",
          "Un TTL más corto da menos datos viejos pero más misses. El TTL es cuánto atraso estás dispuesto a tolerar."
        ],
        "takeaway": "Un TTL pone un tope a cuánto vive una copia vieja.",
        "subs": { "cache": "p:42 = $15 · TTL 60 s" },
        "labels": { "c-a": "miss", "a-d": "SELECT", "a-c": "set p:42" },
        "metrics": [ { "label": "Peor caso", "value": "60 s vieja" } ],
        "flows": [ "miss", "leer", "$15", "set $15" ]
      },
      {
        "title": "Arreglo 2: borra la clave en cada escritura",
        "text": [
          "Mejor: cuando la app escribe un precio nuevo, también borra la clave en cache. Esto es <b>invalidación</b> al escribir.",
          "La próxima vez que el precio cambie, a $12, la copia vieja desaparece en el mismo request."
        ],
        "subs": { "db": "p:42 = $12", "cache": "p:42 borrado" },
        "labels": { "a-d": "UPDATE", "a-c": "DEL p:42" },
        "metrics": [
          { "label": "Base de datos", "value": "$12" },
          { "label": "Cache", "value": "vacía" }
        ],
        "flows": [ "$12", "UPDATE $12", "DEL p:42" ]
      },
      {
        "title": "La siguiente lectura trae el precio nuevo",
        "text": [
          "El siguiente cliente hace miss, la app lee $12 y llena la cache. El atraso baja de hasta 60 s a casi <b>cero</b>.",
          "Mantén también el TTL, como red de seguridad por si algún borrado falla."
        ],
        "takeaway": "Borra al escribir para tener datos frescos; deja un TTL como respaldo.",
        "subs": { "cache": "p:42 = $12 · TTL 60 s" },
        "labels": { "a-d": "SELECT", "a-c": "set p:42" },
        "metrics": [ { "label": "Vieja por", "value": "≈ 0 s" } ],
        "flows": [ "GET", "leer", "$12", "set $12", "$12" ]
      }
    ],
    "quiz": [
      {
        "q": "Tu cache usa solo un TTL de 10 minutos. Un usuario cambia su nombre visible. ¿Cuál es el peor caso?",
        "options": [
          "El nombre viejo se ve hasta 10 minutos",
          "El nombre nuevo se pierde",
          "La cache se cae",
          "La base de datos se queda con el nombre viejo"
        ],
        "why": "La base de datos tiene el nombre nuevo de inmediato; una copia en cache puede seguir mostrando el viejo hasta que venza su TTL."
      },
      {
        "q": "¿Por qué mantener un TTL aunque borres claves en cada escritura?",
        "options": [
          "Hace más rápidos los cache hits",
          "Elimina la necesidad de una base de datos",
          "Si algún borrado falla, la copia vieja igual expira"
        ],
        "why": "Los borrados se pueden perder (una caída, un error de red). Un TTL garantiza que toda copia vieja muera tarde o temprano."
      }
    ]
  },
  "cdn-edge": {
    "title": "CDN: sirve desde el edge",
    "summary": "Un cliente en Lima carga fotos de un servidor en Virginia; un edge de CDN en Lima guarda una copia, así solo el primer request hace el viaje largo.",
    "nodes": {
      "user": { "label": "Cliente", "sub": "celular en Lima" },
      "more": { "label": "Más clientes", "sub": "misma ciudad" },
      "edge": { "label": "Edge de CDN", "sub": "cache vacía", "tag": "edge server" },
      "origin": { "label": "Origen", "sub": "photo.jpg" }
    },
    "edges": {
      "u-o": "6,000 km",
      "u-e": "GET",
      "e-o": "solo la 1.ª vez",
      "m-e": "GET"
    },
    "groups": {
      "lima": "Lima, Perú",
      "va": "Virginia, EE. UU."
    },
    "steps": [
      {
        "title": "Cada foto cruza un continente",
        "text": [
          "Una tienda online tiene sus servidores en Virginia. Ese servidor es el <b>origen</b>: guarda la copia real de cada foto de producto.",
          "Un cliente en Lima carga una página con 30 fotos. Cada request viaja unos 6,000 km de ida y vuelta."
        ],
        "metrics": [
          { "label": "Ida y vuelta", "value": "180 ms" },
          { "label": "Fotos / página", "value": "30" }
        ],
        "flows": [ "GET", "foto" ]
      },
      {
        "title": "Pon un servidor cerca del usuario",
        "text": [
          "Una CDN (content delivery network) tiene servidores en cientos de ciudades. El más cercano al cliente es el <b>edge server</b>.",
          "Los requests del cliente ahora van a Lima, a pocos kilómetros, en vez de a Virginia."
        ],
        "metrics": [ { "label": "Distancia", "value": "~10 km" } ],
        "flows": [ "GET" ]
      },
      {
        "title": "El primer request va al origen",
        "text": [
          "El edge nunca vio <code>photo.jpg</code>, así que la trae de Virginia, guarda una copia y la entrega. Es una CDN <b>pull</b>: se llena bajo demanda.",
          "Este primer cliente igual espera el viaje largo."
        ],
        "subs": { "edge": "photo.jpg en cache" },
        "metrics": [ { "label": "Primer request", "value": "~195 ms" } ],
        "flows": [ "GET", "miss", "foto", "foto" ]
      },
      {
        "title": "Los requests siguientes se quedan cerca",
        "text": [
          "La próxima vez, el edge ya tiene la foto y responde al instante: un <b>edge hit</b>.",
          "15 ms en vez de 180 ms. En una página con 30 fotos, es la diferencia entre instantáneo y lento."
        ],
        "takeaway": "Distancia es latencia: sirve los archivos desde la ciudad del usuario.",
        "metrics": [
          { "label": "Edge hit", "value": "15 ms" },
          { "label": "Origen", "value": "180 ms" }
        ],
        "flows": [ "GET", "foto" ]
      },
      {
        "title": "El origen casi ni se entera",
        "text": [
          "Miles de clientes en Lima reciben ahora la foto desde el edge. El origen la envió una vez.",
          "Esta <b>descarga de trabajo</b> (offload) es la segunda ganancia: el origen sirve cada archivo más o menos una vez por ciudad, no una vez por visitante."
        ],
        "takeaway": "Una CDN es una cache de archivos cerca de los usuarios: páginas más rápidas y un origen más tranquilo.",
        "metrics": [
          { "label": "Hits en edge", "value": "99%" },
          { "label": "Carga origen", "value": "1 por archivo" }
        ],
        "flows": [ "GET", "GET", "foto", "foto" ]
      }
    ],
    "quiz": [
      {
        "q": "Un sitio de videos suma una CDN. ¿Qué request sigue siendo lento?",
        "options": [
          "Todo request desde lejos",
          "El primer request de un video en cada edge",
          "Los requests de videos populares",
          "Ninguno: la CDN hace rápido cada request"
        ],
        "why": "Una CDN pull se llena bajo demanda: el primer request de un archivo en un edge va al origen; los siguientes se sirven localmente."
      },
      {
        "q": "¿Qué contenido gana más con una CDN?",
        "options": [
          "El saldo bancario privado de un usuario",
          "Imágenes de productos que ven millones",
          "Una contraseña de un solo uso"
        ],
        "why": "Las CDN brillan con archivos que mucha gente pide y que rara vez cambian, como imágenes, video y scripts."
      }
    ]
  }
});
