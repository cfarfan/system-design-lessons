// Español: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-tinyurl": {
    "title": "Diseña TinyURL",
    "summary": "Construye un acortador de links para 100M de links nuevos al mes: IDs en base62, un key-value store, una cache y la redirección correcta.",
    "nodes": {
      "user": { "label": "Navegador", "sub": "pega una URL larga" },
      "api": { "label": "Servicio de URLs", "sub": "sin estado, 6 máquinas" },
      "est": { "label": "Cuentas rápidas", "sub": "≈ 40 escrituras/s · ≈ 4,000 lecturas/s" },
      "ids": { "label": "Servicio de IDs", "sub": "bloques de 1,000 IDs" },
      "kv": { "label": "Key-value store", "sub": "código → URL larga" },
      "cache": { "label": "Cache", "sub": "códigos calientes" }
    },
    "edges": {
      "u-a": "URL larga",
      "a-u": "URL corta",
      "i-a": "rango de IDs",
      "a-k": "put",
      "a-c": "get"
    },
    "steps": [
      {
        "title": "Primero requisitos y números",
        "text": [
          "Los usuarios pegan una URL larga y reciben una corta; quien haga clic es redirigido. Espera 100M de links nuevos al mes y 100 clics por link creado.",
          "Son unas 40 escrituras y 4,000 lecturas por segundo. Un sistema <b>read-heavy</b>: optimiza la redirección."
        ],
        "metrics": [
          { "label": "Links nuevos", "value": "100M / mes" },
          { "label": "Lectura : escritura", "value": "100 : 1" }
        ],
        "flows": [ "URL larga" ]
      },
      {
        "title": "Un código corto a partir de un contador",
        "text": [
          "Toma un número único y escríbelo en <b>base62</b> (0–9, a–z, A–Z). Siete caracteres dan 62⁷ ≈ 3.5 billones de códigos, suficientes para 2,900 años a este ritmo.",
          "Un servicio de IDs le da a cada servidor un bloque de 1,000 números, así los servidores nunca chocan y rara vez preguntan."
        ],
        "takeaway": "Contador + base62: corto, único, sin chequear colisiones.",
        "subs": { "ids": "siguiente: 125,000,002,000" },
        "metrics": [ { "label": "Espacio de códigos", "value": "3.5 billones" } ],
        "flows": [ "1,000 IDs" ],
        "callout": "125,000,001,234 → \"2crtgwa\""
      },
      {
        "title": "Guarda código → URL en un key-value store",
        "text": [
          "Cada link es una búsqueda por clave, sin joins. Un <b>key-value store</b> como DynamoDB o Cassandra encaja y se divide fácil en shards por código.",
          "A ~500 bytes por fila, un año de links son unos 600 GB."
        ],
        "metrics": [ { "label": "Almacenamiento / año", "value": "≈ 600 GB" } ],
        "flows": [ "2crtgwa", "tiny.ly/2crtgwa" ]
      },
      {
        "title": "La redirección: 301 o 302",
        "text": [
          "Un clic envía <code>GET /2crtgwa</code>. El servicio busca la URL y responde con una redirección.",
          "Un <b>301</b> (permanente) queda en la cache del navegador, lo que ahorra carga pero oculta los clics repetidos. Un <b>302</b> (temporal) trae de vuelta cada clic, que es lo que quieres para medir clics."
        ],
        "subs": { "user": "hace clic en el link" },
        "labels": { "u-a": "clic", "a-u": "redirección", "a-k": "get" },
        "metrics": [ { "label": "Lecturas", "value": "4,000 / s" } ],
        "flows": [ "GET /2crtgwa", "get", "302" ]
      },
      {
        "title": "Pon en cache los links calientes",
        "text": [
          "Unos pocos links reciben la mayoría de los clics: un post viral puede sumar millones en una hora. Una <b>cache</b> como Redis delante del store los responde desde memoria.",
          "Mira primero la cache; en un miss, lee el store y llena la cache."
        ],
        "subs": { "cache": "20% códigos, 90% hits" },
        "metrics": [
          { "label": "Hit rate", "value": "90%" },
          { "label": "Redirección", "value": "≈ 5 ms" }
        ],
        "flows": [ "hit", "miss" ]
      },
      {
        "title": "El diseño completo",
        "text": [
          "IDs de contador en base62, un key-value store, una cache para códigos calientes y un 302 para métricas. Cada pieza escala por su cuenta.",
          "En la entrevista, di los números en voz alta: justifican cada decisión."
        ],
        "takeaway": "Estima primero; un sistema read-heavy vive o muere por su cache.",
        "flows": [ "clic", "hit", "302" ]
      }
    ],
    "quiz": [
      {
        "q": "Marketing quiere contar cada clic en cada link corto. ¿Qué status de redirección debe devolver el servicio?",
        "options": [
          "301, para que el navegador lo guarde en cache",
          "302, para que cada clic llegue al servicio",
          "200 con el contenido de la página",
          "404 hasta verificar el link"
        ],
        "why": "El navegador recuerda un 301, así que los clics repetidos nunca te llegan. Un 302 no se guarda así, de modo que ves cada clic."
      },
      {
        "q": "¿Por qué darle a cada servidor de URLs un bloque de IDs en vez de que pida uno al servicio de IDs por cada link nuevo?",
        "options": [
          "Los bloques hacen más cortos los códigos",
          "Elimina una llamada de red por link y mantiene los IDs únicos",
          "Permite que dos servidores reutilicen el mismo ID sin riesgo",
          "Base62 exige bloques"
        ],
        "why": "Un request compra 1,000 números únicos. Los servidores trabajan localmente y nunca chocan, aunque se desperdicien algunos números en una caída."
      }
    ]
  },
  "design-chat": {
    "title": "Diseña una app de chat",
    "summary": "Ana le envía un mensaje a Ben mientras Ben está desconectado: gateways, un almacén de mensajes, presencia, notificaciones push y confirmaciones.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "celular, en línea" },
      "gwa": { "label": "Gateway A", "sub": "socket de Ana" },
      "chat": { "label": "Servicio de chat", "sub": "ordena y guarda" },
      "store": { "label": "Almacén de mensajes", "sub": "por conversación" },
      "pres": { "label": "Presencia", "sub": "usuario → gateway" },
      "ben": { "label": "Ben", "sub": "celular, desconectado" },
      "push": { "label": "Servicio push", "sub": "APNs / FCM" },
      "gwb": { "label": "Gateway B", "sub": "socket de Ben" }
    },
    "edges": {
      "a-g": "WebSocket",
      "g-c": "envía",
      "c-s": "agrega",
      "c-p": "¿dónde está Ben?",
      "c-n": "notifica",
      "n-b": "banner",
      "c-g": "entrega",
      "g-b": "WebSocket"
    },
    "steps": [
      {
        "title": "Cada celular mantiene un socket abierto",
        "text": [
          "La app de Ana abre un WebSocket a un <b>gateway</b>, un servidor cuyo único trabajo es mantener conexiones. Con 50M de usuarios en línea y ~50k sockets por máquina, son unos 1,000 gateways.",
          "Ana escribe \"¿Cena a las 8?\" y toca enviar."
        ],
        "metrics": [
          { "label": "En línea", "value": "50M" },
          { "label": "Gateways", "value": "≈ 1,000" }
        ],
        "flows": [ "¿Cena a las 8?", "msg" ]
      },
      {
        "title": "Guárdalo antes que nada",
        "text": [
          "El servicio de chat le da al mensaje un <b>número de secuencia</b> dentro de la conversación y lo agrega al almacén de mensajes, particionado por id de conversación.",
          "Solo entonces Ana ve un tick: enviado. El mensaje ya no se puede perder."
        ],
        "subs": { "store": "Ana–Ben: seq 812" },
        "metrics": [ { "label": "Mensajes / día", "value": "20B" } ],
        "flows": [ "seq 812", "✓ enviado", "✓" ]
      },
      {
        "title": "¿Dónde está Ben ahora?",
        "text": [
          "El servicio de <b>presencia</b> guarda un mapa de cada usuario al gateway que tiene su socket, refrescado con heartbeats cada 30 s.",
          "De Ben dice: sin socket, visto por última vez a las 9:41."
        ],
        "subs": { "pres": "Ben: ausente desde 9:41" },
        "flows": [ "¿Ben?", "desconectado" ]
      },
      {
        "title": "Desconectado: notifica, no descartes",
        "text": [
          "El mensaje espera en el almacén como no entregado. El servicio de chat le pide al <b>servicio push</b> de Apple o Google que muestre un banner en el celular de Ben.",
          "El push es solo un aviso; el almacén es la fuente de verdad."
        ],
        "takeaway": "Primero guarda, después notifica.",
        "flows": [ "notifica", "Ana: ¿Cena…" ]
      },
      {
        "title": "Ben se conecta y sincroniza",
        "text": [
          "Ben abre la app. Su celular se conecta al gateway B e informa el último número de secuencia que tiene: 811.",
          "El servicio de chat envía todo lo posterior a 811 desde el almacén, y Ana recibe un segundo tick: <b>entregado</b>."
        ],
        "subs": { "ben": "celular, en línea", "pres": "Ben: gateway B" },
        "flows": [ "desde 811", "seq 812", "seq 812", "✓✓" ]
      },
      {
        "title": "Las confirmaciones de lectura vuelven",
        "text": [
          "Cuando Ben abre la conversación, su app envía una <b>confirmación de lectura</b>: \"leído hasta 812\". Recorre el mismo camino a la inversa y los ticks de Ana se ponen azules.",
          "Las confirmaciones también son mensajes diminutos, guardados y entregados igual."
        ],
        "subs": { "ana": "ve ✓✓ leído" },
        "flows": [ "leído 812", "leído", "leído", "leído" ]
      },
      {
        "title": "El diseño completo",
        "text": [
          "Los gateways mantienen sockets, el servicio de chat ordena y guarda, la presencia sabe quién está dónde, el push despierta celulares desconectados y los números de secuencia dejan que cualquier dispositivo se ponga al día.",
          "Cada parte escala por su cuenta: los gateways por conexiones, el almacén por conversaciones."
        ],
        "takeaway": "Almacén durable + números de secuencia = nada perdido, nada desordenado.",
        "flows": [ "msg", "msg", "msg", "msg" ]
      }
    ],
    "quiz": [
      {
        "q": "El celular de Ben estuvo desconectado un día. ¿Cómo recibe en orden cada mensaje perdido?",
        "options": [
          "El servicio push repite todas las notificaciones",
          "Envía su último número de secuencia y trae del almacén todo lo posterior",
          "El gateway B guardó los mensajes en memoria",
          "El celular de Ana los reenvía cuando Ben se conecta"
        ],
        "why": "Los números de secuencia por conversación convierten ponerse al día en \"dame todo después de N\" desde el almacén durable."
      },
      {
        "q": "¿Cuándo debería ver Ana el tick único de \"enviado\"?",
        "options": [
          "Cuando su celular le pasa el mensaje al gateway",
          "Después de que el mensaje se escribe en el almacén de mensajes",
          "Cuando el celular de Ben lo recibe",
          "Cuando se muestra la notificación push"
        ],
        "why": "Enviado significa durable: una vez en el almacén, sobrevive a caídas y se va a entregar. Entregado y leído vienen después."
      }
    ]
  },
  "design-news-feed": {
    "title": "Diseña un news feed",
    "summary": "Sara publica una foto y sus 300 seguidores la ven en segundos: servicio de posts, cola, workers de fan-out, cache de feeds y ranking.",
    "nodes": {
      "sara": { "label": "Sara", "sub": "300 seguidores" },
      "post": { "label": "Servicio de posts", "sub": "guarda la fila del post" },
      "blob": { "label": "Object storage", "sub": "foto + CDN" },
      "queue": { "label": "Cola", "sub": "eventos de posts" },
      "work": { "label": "Workers fan-out", "sub": "buscan seguidores" },
      "cache": { "label": "Cache de feeds", "sub": "ids de posts por usuario" },
      "feed": { "label": "Servicio de feed", "sub": "lee y rankea" },
      "leo": { "label": "Leo", "sub": "un seguidor" }
    },
    "edges": {
      "s-p": "foto",
      "p-b": "sube",
      "p-q": "post nuevo",
      "q-w": "evento",
      "w-c": "empuja id",
      "c-f": "ids",
      "f-l": "feed"
    },
    "steps": [
      {
        "title": "Sara publica una foto",
        "text": [
          "Sara comparte una foto de 3 MB con un texto. Sus 300 seguidores, entre ellos Leo, deberían verla en sus feeds en pocos segundos.",
          "El <b>servicio de posts</b> guarda el post: autora, texto, hora. Empieza ahí y haz crecer el diseño de a una pieza."
        ],
        "metrics": [
          { "label": "Seguidores", "value": "300" },
          { "label": "Meta", "value": "< 5 s" }
        ],
        "flows": [ "post" ]
      },
      {
        "title": "Las fotos van a object storage",
        "text": [
          "La imagen de 3 MB no va en la base de datos. Va a un <b>object storage</b> como S3, servida a través de una CDN; la fila del post guarda solo su URL.",
          "La base se mantiene chica y rápida, y la imagen carga desde un servidor cerca de cada lector."
        ],
        "subs": { "post": "texto + URL de la foto" },
        "metrics": [ { "label": "Fila del post", "value": "≈ 1 KB" } ],
        "flows": [ "3 MB" ]
      },
      {
        "title": "Responde a Sara ya, haz el fan-out después",
        "text": [
          "Actualizar 300 feeds antes de responder haría esperar a Sara. En cambio, el servicio de posts pone un evento \"post nuevo\" en una <b>cola</b> y responde al instante.",
          "Sara ve \"Publicado\" en 80 ms; la parte lenta ocurre en segundo plano."
        ],
        "takeaway": "Haz lo mínimo en el request; encola el resto.",
        "metrics": [ { "label": "Sara espera", "value": "80 ms" } ],
        "flows": [ "post 9001", "Publicado" ]
      },
      {
        "title": "Los workers buscan a los seguidores",
        "text": [
          "Los <b>workers de fan-out</b> toman eventos de la cola. Para el post 9001 cargan la lista de seguidores de Sara desde el grafo social: 300 ids de usuario.",
          "Suma workers cuando la cola crezca; cada evento es independiente."
        ],
        "subs": { "work": "300 ids de seguidores" },
        "flows": [ "post 9001" ]
      },
      {
        "title": "Empuja a cada feed",
        "text": [
          "Los workers ponen el id 9001 al inicio de la lista de cada seguidor en la <b>cache de feeds</b>, una lista de Redis por usuario limitada a los 800 ids más nuevos.",
          "Trescientas escrituras pequeñas tardan unos 2 segundos en total."
        ],
        "subs": { "cache": "Leo: [9001, 8996, …]" },
        "metrics": [
          { "label": "Escrituras", "value": "300" },
          { "label": "En todos los feeds", "value": "≈ 2 s" }
        ],
        "flows": [ "9001" ]
      },
      {
        "title": "Leo abre la app: lee y rankea",
        "text": [
          "El <b>servicio de feed</b> lee la lista de ids de Leo, carga esos posts y las URLs de las fotos, y luego los rankea: recientes, amigos cercanos, probabilidad de interacción.",
          "La foto de Sara queda cerca del tope del feed de Leo."
        ],
        "subs": { "leo": "ve la foto" },
        "metrics": [ { "label": "Carga del feed", "value": "≈ 60 ms" } ],
        "flows": [ "GET /feed", "50 ids", "rankeado" ]
      },
      {
        "title": "El diseño completo",
        "text": [
          "Camino de escritura: servicio de posts, object storage, cola, workers de fan-out, cache de feeds. Camino de lectura: cache de feeds, servicio de feed, ranking.",
          "Cada camino escala por su cuenta, y las celebridades pasan a mezclar al leer, como en la lección de fan-out."
        ],
        "takeaway": "Divide el feed en un camino de escritura y uno de lectura; una cola los une.",
        "flows": [ "evento", "evento", "id", "ids", "feed" ]
      }
    ],
    "quiz": [
      {
        "q": "Los workers de fan-out se atrasan 10 minutos durante un gran evento. ¿Qué es lo primero que haces?",
        "options": [
          "Hacer que el servicio de posts actualice los feeds él mismo",
          "Sumar más workers de fan-out leyendo la cola",
          "Quitar la cache de feeds y consultar la base al leer",
          "Impedir que los usuarios publiquen fotos"
        ],
        "why": "La cola absorbe ráfagas y los eventos son independientes, así que más consumidores la vacían más rápido sin tocar el camino de los posts."
      },
      {
        "q": "¿Por qué la fila del post guarda una URL de la foto en vez de la imagen?",
        "options": [
          "Las bases de datos no pueden guardar datos binarios",
          "Los blobs grandes inflan la base; object storage más una CDN los sirven más barato y más cerca",
          "Las URLs están cifradas",
          "Las imágenes romperían el ranking"
        ],
        "why": "Mantén la base chica y caliente. Los bytes en volumen van en object storage, en cache en el borde gracias a una CDN."
      }
    ]
  },
  "design-typeahead": {
    "title": "Diseña un typeahead",
    "summary": "Escribir \"sys\" debe devolver 5 sugerencias en menos de 50 ms: un trie con listas top 5 precalculadas, una cache y reconstrucciones cada hora a partir de los logs de búsqueda.",
    "nodes": {
      "user": { "label": "Caja de búsqueda", "sub": "escribió \"sys\"" },
      "api": { "label": "Servicio de sugerencias", "sub": "≈ 100k req/s" },
      "c1": { "label": "s" },
      "c2": { "label": "sy" },
      "c3": { "label": "sys" },
      "cache": { "label": "Cache", "sub": "prefijos calientes" },
      "logs": { "label": "Logs de búsqueda", "sub": "cada búsqueda" },
      "build": { "label": "Armador del trie", "sub": "batch, cada hora" }
    },
    "edges": {
      "u-a": "tecla",
      "1-2": "y",
      "2-3": "s",
      "a-c": "get \"sys\"",
      "a-l": "buscado",
      "l-b": "conteos",
      "b-t": "trie nuevo"
    },
    "groups": {
      "trie": "trie en memoria"
    },
    "steps": [
      {
        "title": "Cinco sugerencias por tecla",
        "text": [
          "Cada tecla envía el prefijo actual. Escribir \"sys\" debe mostrar 5 sugerencias en menos de 50 ms, o se siente lento.",
          "En el pico son unos <b>100k requests por segundo</b>, casi todos lecturas. Las escrituras (nuevas búsquedas populares) pueden ir una hora atrasadas."
        ],
        "metrics": [
          { "label": "Presupuesto", "value": "< 50 ms" },
          { "label": "Pico", "value": "100k req/s" }
        ],
        "flows": [ "s", "sy", "sys" ]
      },
      {
        "title": "Un trie: un nodo por prefijo",
        "text": [
          "Un <b>trie</b> guarda strings por sus caracteres: desde la raíz sigue \"s\", luego \"y\", luego \"s\". Cada nodo representa un prefijo.",
          "Recorrer tres caracteres toma tres pasos, sin importar cuántos millones de búsquedas estén guardadas."
        ],
        "flows": [ "s", "y", "s" ]
      },
      {
        "title": "Guarda la respuesta en el nodo",
        "text": [
          "Recorrer todo el subárbol bajo \"sys\" sería lento. En cambio, cada nodo guarda su <b>top 5</b> de completados más populares, calculado de antemano.",
          "Responder ahora es: camina hasta el nodo y devuelve su lista."
        ],
        "takeaway": "Precalcula la respuesta; no busques al momento del request.",
        "metrics": [ { "label": "Búsqueda", "value": "≈ 1 ms" } ],
        "flows": [ "top 5" ],
        "callout": "system design · sysadmin · system of a down · sys32 · systemctl"
      },
      {
        "title": "Pon en cache los prefijos calientes",
        "text": [
          "Prefijos cortos como \"s\" o \"sys\" los escriben millones de personas. Una <b>cache</b> delante los responde sin tocar el trie, y los navegadores pueden guardar un resultado por una hora.",
          "El trie en sí está replicado en muchos servidores."
        ],
        "metrics": [
          { "label": "Cache hits", "value": "85%" },
          { "label": "p99", "value": "20 ms" }
        ],
        "flows": [ "sys" ]
      },
      {
        "title": "Registra lo que la gente busca",
        "text": [
          "Cada búsqueda terminada se agrega a los <b>logs de búsqueda</b>. La popularidad sale de estos conteos, no de las teclas.",
          "El registro es fire-and-forget, así nunca frena la respuesta."
        ],
        "subs": { "logs": "2B búsquedas / día" },
        "flows": [ "system design" ]
      },
      {
        "title": "Reconstruye por lotes, cambia de una vez",
        "text": [
          "Cada hora un <b>batch job</b> agrega los logs, reconstruye el trie con listas top 5 frescas, y los servidores pasan a la copia nueva en un solo paso.",
          "Actualizar conteos en vivo en cada búsqueda convertiría una estructura de solo lectura en un hot spot de escritura."
        ],
        "metrics": [ { "label": "Frescura", "value": "≤ 1 h" } ],
        "flows": [ "conteos", "trie v2" ]
      },
      {
        "title": "El diseño completo",
        "text": [
          "Camino de lectura: cache, luego un trie en memoria cuyos nodos guardan listas top 5 precalculadas. Camino de escritura: logs, agregación cada hora, reconstrucción y cambio.",
          "Las lecturas rápidas se pagan con sugerencias algo viejas, un buen trato aquí."
        ],
        "takeaway": "Typeahead = respuestas precalculadas, servidas desde memoria, refrescadas por lotes.",
        "flows": [ "sys", "hit", "top 5" ]
      }
    ],
    "quiz": [
      {
        "q": "Un término de una noticia de último momento se vuelve tendencia. Con reconstrucciones cada hora, ¿cuándo aparece en las sugerencias?",
        "options": [
          "En la siguiente tecla",
          "Tras la próxima reconstrucción, hasta una hora después",
          "Nunca, los tries no pueden cambiar",
          "Solo después de limpiar la cache a mano"
        ],
        "why": "Las actualizaciones por lotes cambian frescura por lecturas rápidas y simples. Los equipos que necesitan minutos suman una pequeña capa en tiempo real para términos en tendencia."
      },
      {
        "q": "¿Por qué guardar los 5 completados principales en cada nodo del trie?",
        "options": [
          "Para ahorrar memoria",
          "Para que un request nunca tenga que recorrer el subárbol bajo el prefijo",
          "Porque los tries solo pueden tener 5 hijos",
          "Para que las reconstrucciones sean más rápidas"
        ],
        "why": "Recorrer todos los completados de un prefijo corto podría tocar millones de nodos. Una lista precalculada hace de cada request un camino corto más una lectura."
      }
    ]
  }
});
