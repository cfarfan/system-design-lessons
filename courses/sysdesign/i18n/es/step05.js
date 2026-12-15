// Español: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cap-partition": {
    "title": "CAP: cuando la red se parte",
    "summary": "Dos data centers pierden el enlace entre ellos y tienes que elegir: rechazar escrituras o aceptarlas en ambos lados y reconciliar después.",
    "nodes": {
      "rule": { "label": "Elige por tipo de dato", "sub": "dinero → rechaza (C) · likes → acepta (A)" },
      "east": { "label": "Copia Este", "sub": "saldo $100" },
      "west": { "label": "Copia Oeste", "sub": "saldo $100" },
      "ue": { "label": "Usuarios Este", "sub": "envían escrituras" },
      "uw": { "label": "Usuarios Oeste", "sub": "envían escrituras" }
    },
    "edges": {
      "rep": "replicación",
      "cut": "enlace cortado",
      "heal": "enlace de vuelta",
      "ue-e": "escribe",
      "uw-w": "escribe"
    },
    "groups": {
      "g-east": "Data center Este",
      "g-west": "Data center Oeste"
    },
    "steps": [
      {
        "title": "Dos copias, sincronizadas",
        "text": [
          "Un banco guarda una copia de cada cuenta en dos data centers. Cada escritura cae en la copia más cercana y se <b>replica</b> a la otra por un enlace privado, así ambas muestran siempre $100."
        ],
        "metrics": [
          { "label": "Copias", "value": "2" },
          { "label": "Enlace", "value": "activo" }
        ],
        "flows": [ "escribe", "copia" ]
      },
      {
        "title": "Se corta el enlace entre ellos",
        "text": [
          "Un corte de fibra parte la red. Ambos data centers siguen corriendo y recibiendo tráfico de usuarios, pero no pueden hablar entre sí. Eso es una <b>partición de red</b>.",
          "Las particiones no son opcionales: a escala, ocurren. La única pregunta es qué hace cada lado después."
        ],
        "metrics": [ { "label": "Enlace", "value": "caído" } ],
        "callout": "No llego a Este. ¿Está caído o solo lejos?"
      },
      {
        "title": "Opción 1: sé consistente, rechaza escrituras",
        "text": [
          "Oeste no puede confirmar qué aceptó Este, así que rechaza escrituras hasta que vuelva el enlace. Un usuario que intenta retirar $80 recibe un error en vez de un saldo que podría estar mal.",
          "Esa es la opción <b>CP</b>: siempre correcta, a veces no disponible."
        ],
        "takeaway": "Consistente (CP): una sola respuesta verdadera, pero algunos usuarios ven errores.",
        "subs": { "west": "solo lectura hasta sanar" },
        "metrics": [
          { "label": "Escrituras Oeste", "value": "rechazadas" },
          { "label": "Saldo", "value": "siempre bien" }
        ],
        "flows": [ "-$80", "error" ]
      },
      {
        "title": "Opción 2: sé disponible, acepta en ambos lados",
        "text": [
          "Ahora imagina un contador de likes. Ambos lados siguen aceptando likes, así nadie ve un error, pero Este y Oeste ahora muestran números distintos.",
          "Esa es la opción <b>AP</b>: siempre responde, a veces con datos viejos."
        ],
        "takeaway": "Disponible (AP): cada request responde, las copias se separan.",
        "subs": { "east": "likes 1,041", "west": "likes 1,038" },
        "metrics": [
          { "label": "Escrituras", "value": "aceptadas" },
          { "label": "Copias", "value": "no coinciden" }
        ],
        "flows": [ "+1", "+1" ]
      },
      {
        "title": "El enlace sana: reconcilia",
        "text": [
          "Cuando reparan la fibra, los dos lados intercambian lo que se perdieron y lo combinan. Los likes son fáciles de combinar: suma ambos lados. Esta <b>reconciliación</b> es el precio de elegir disponibilidad."
        ],
        "subs": { "east": "likes 1,044", "west": "likes 1,044" },
        "metrics": [
          { "label": "Enlace", "value": "activo" },
          { "label": "Copias", "value": "coinciden" }
        ],
        "flows": [ "+6", "+3" ]
      },
      {
        "title": "Elige por tipo de dato",
        "text": [
          "<b>CAP</b> (consistencia, disponibilidad, tolerancia a particiones) no es un único interruptor para toda la empresa. Un saldo que nunca puede estar mal elige consistencia; un contador que puede desviarse un rato elige disponibilidad.",
          "Pregúntate: durante una partición, ¿qué duele más, un error o un número equivocado?"
        ],
        "takeaway": "Durante una partición conservas consistencia o disponibilidad, no ambas."
      }
    ],
    "quiz": [
      {
        "q": "Una partición separa tus dos regiones. Tu servicio guarda reservas de asientos de avión. ¿Qué opción encaja?",
        "options": [
          "Aceptar reservas en ambos lados y combinar después",
          "Rechazar reservas en el lado que no llega al otro",
          "Seguir aceptando y luego borrar la reserva más nueva",
          "Apagar la replicación para siempre"
        ],
        "why": "Que dos personas tengan el mismo asiento es peor que un error breve, así que los asientos eligen consistencia (CP)."
      },
      {
        "q": "¿Qué dato encaja mejor con la opción disponible (AP)?",
        "options": [
          "Una transferencia bancaria",
          "El inventario del último artículo en stock",
          "Las vistas de un video",
          "Un nombre de usuario único"
        ],
        "why": "Un contador de vistas puede desviarse un rato y es fácil de combinar sumando; los otros se rompen si dos lados no coinciden."
      }
    ]
  },
  "strong-vs-eventual": {
    "title": "Consistencia fuerte vs eventual",
    "summary": "Un comentario, tres copias en tres continentes: espera a todas (200 ms) o responde al instante (8 ms) y deja que se pongan al día.",
    "nodes": {
      "you": { "label": "Tú", "sub": "publicas un comentario" },
      "pri": { "label": "Primaria", "sub": "Virginia" },
      "fra": { "label": "Frankfurt", "sub": "réplica" },
      "tok": { "label": "Tokio", "sub": "réplica" },
      "friend": { "label": "Amigo", "sub": "lee en Tokio" }
    },
    "edges": {
      "w": "escribe",
      "ack": "ack",
      "r1": "copia",
      "r2": "copia",
      "rd": "lee"
    },
    "steps": [
      {
        "title": "Una escritura, tres copias",
        "text": [
          "Publicas un comentario desde tu celular. La escritura va a la base de datos <b>primaria</b> en Virginia (el leader del paso 3), que mantiene réplicas (sus followers) en Frankfurt y Tokio para que los lectores de allá tengan respuestas rápidas.",
          "¿Cuándo debería la primaria decirte \"guardado\"?"
        ],
        "metrics": [ { "label": "Copias", "value": "3" } ],
        "flows": [ "comentario" ]
      },
      {
        "title": "Fuerte: espera a cada copia",
        "text": [
          "Con <b>consistencia fuerte</b>, la primaria envía el comentario a ambas réplicas y espera a que cada una confirme. Solo entonces te da el ack.",
          "Cruzar océanos dos veces es lento: tu toque tarda 200 ms en volver."
        ],
        "takeaway": "Fuerte: ack solo cuando cada copia tiene la escritura.",
        "subs": { "fra": "tiene el comentario", "tok": "tiene el comentario" },
        "metrics": [ { "label": "Tiempo de ack", "value": "200 ms" } ],
        "flows": [ "copia", "copia", "ok", null, "guardado" ]
      },
      {
        "title": "La ganancia: nadie lee datos viejos",
        "text": [
          "Tu amigo en Tokio abre el post de inmediato. Tokio ya tiene el comentario, porque el ack lo esperó. Cada lector, en cualquier lugar, ve la última escritura."
        ],
        "metrics": [
          { "label": "Tiempo de ack", "value": "200 ms" },
          { "label": "Lecturas viejas", "value": "0" }
        ],
        "flows": [ "lee", "comentario" ]
      },
      {
        "title": "Eventual: ack ahora, copia después",
        "text": [
          "Con <b>consistencia eventual</b>, la primaria guarda localmente y te da el ack al instante. Las copias a Frankfurt y Tokio viajan después, en segundo plano.",
          "Tu toque vuelve en 8 ms."
        ],
        "subs": { "fra": "poniéndose al día", "tok": "poniéndose al día" },
        "metrics": [ { "label": "Tiempo de ack", "value": "8 ms" } ],
        "flows": [ "guardado", "copia", "copia" ]
      },
      {
        "title": "El costo: una breve ventana de datos viejos",
        "text": [
          "Si tu amigo lee en Tokio durante los ~300 ms antes de que llegue la copia, el comentario aún no está. Un momento después, sí. Las copias coinciden <b>eventualmente</b>, no al instante."
        ],
        "takeaway": "Eventual: acks rápidos, pero los lectores pueden ver datos viejos por un momento.",
        "metrics": [
          { "label": "Tiempo de ack", "value": "8 ms" },
          { "label": "Replication lag", "value": "~300 ms" }
        ],
        "flows": [ "lee", "sin comentario" ]
      },
      {
        "title": "Punto medio: lee tus propias escrituras",
        "text": [
          "La lectura vieja que más molesta es la propia: \"lo publiqué, ¿dónde quedó?\" <b>Read-your-writes</b> manda tus lecturas a la primaria por unos segundos después de escribir, así siempre ves tu comentario.",
          "Tus amigos pueden ir un momento atrasados, y nadie lo nota."
        ],
        "takeaway": "Elige la garantía más débil que los usuarios no vayan a notar.",
        "labels": { "w": "lee", "ack": "fresco" },
        "metrics": [
          { "label": "Tiempo de ack", "value": "8 ms" },
          { "label": "Tus lecturas", "value": "siempre frescas" }
        ],
        "flows": [ "lee", "tu comentario" ]
      }
    ],
    "quiz": [
      {
        "q": "Una tienda muestra \"quedan 3 en stock\" desde una réplica con consistencia eventual. ¿Cuál es el riesgo?",
        "options": [
          "Las escrituras se vuelven más lentas",
          "El número puede tener unos cientos de milisegundos de antigüedad",
          "La réplica perderá los datos",
          "Los lectores ven errores en vez de un número"
        ],
        "why": "La consistencia eventual cambia frescura por velocidad: las lecturas pueden estar viejas por un momento, pero igual responden."
      },
      {
        "q": "Un usuario edita su perfil, recarga y ve el nombre viejo. ¿Qué garantía lo arregla con el menor costo?",
        "options": [
          "Consistencia fuerte para cada lectura y escritura",
          "Read-your-writes para ese usuario",
          "Apagar la replicación",
          "Un TTL de cache más largo"
        ],
        "why": "Solo quien escribe necesita ver el cambio de inmediato, así que manda sus lecturas a una copia al día y mantén rápido el resto."
      }
    ]
  },
  "bloom-filter": {
    "title": "Bloom filter: \"seguro que no está\"",
    "summary": "Un formulario de registro revisa si un nombre de usuario está tomado sin leer la base de datos, usando una fila de bits y tres hashes.",
    "nodes": {
      "user": { "label": "Formulario", "sub": "¿está libre el nombre?" },
      "bf": { "label": "Bloom filter", "sub": "10 bits · 3 hashes" },
      "db": { "label": "DB de usuarios", "sub": "1B nombres en disco" },
      "b0": { "label": "0", "tag": "0" },
      "b1": { "label": "0", "tag": "1" },
      "b1on": { "label": "1", "tag": "1" },
      "b2": { "label": "0", "tag": "2" },
      "b2on": { "label": "1", "tag": "2" },
      "b3": { "label": "0", "tag": "3" },
      "b4": { "label": "0", "tag": "4" },
      "b4on": { "label": "1", "tag": "4" },
      "b5": { "label": "0", "tag": "5" },
      "b6": { "label": "0", "tag": "6" },
      "b7": { "label": "0", "tag": "7" },
      "b7on": { "label": "1", "tag": "7" },
      "b8": { "label": "0", "tag": "8" },
      "b8on": { "label": "1", "tag": "8" },
      "b9": { "label": "0", "tag": "9" },
      "rule": { "label": "Algún 0 → seguro libre", "sub": "todo 1 → quizá tomado: pregunta a la DB" }
    },
    "edges": {
      "u-db": "¿tomado?",
      "u-bf": "nombre",
      "bf-db": "solo si quizá"
    },
    "groups": {
      "g-bits": "Arreglo de bits en memoria"
    },
    "steps": [
      {
        "title": "Cada tecla golpea el disco",
        "text": [
          "Un formulario de registro revisa \"¿este nombre de usuario está tomado?\" mientras escribes. Con 1,000 millones de usuarios, cada chequeo es una lectura en disco, y la mayoría de los nombres que prueba la gente en realidad están libres.",
          "Son muchas lecturas para enterarte de un \"no\"."
        ],
        "metrics": [
          { "label": "Chequeos / s", "value": "20,000" },
          { "label": "Lecturas / chequeo", "value": "1" }
        ],
        "flows": [ "¿\"zoe\"?", "libre" ]
      },
      {
        "title": "Una fila de bits y unos hashes",
        "text": [
          "Pon un <b>Bloom filter</b> delante de la base de datos: una fila de bits, todos en 0 al inicio, más 3 funciones hash. Cada hash convierte un nombre en una posición de bit.",
          "Aquí es diminuto, 10 bits, para que lo puedas ver."
        ],
        "metrics": [ { "label": "Bits en 1", "value": "0 de 10" } ],
        "flows": [ "nombre" ]
      },
      {
        "title": "Agregar \"ana\" enciende tres bits",
        "text": [
          "Cuando \"ana\" se registra, los tres hashes dan las posiciones 1, 4 y 7. El filtro pone esos bits en 1. Nunca guarda el nombre en sí, solo los bits."
        ],
        "metrics": [ { "label": "Bits en 1", "value": "3 de 10" } ],
        "flows": [ "ana", null, null ],
        "callout": "ana → 1, 4, 7"
      },
      {
        "title": "\"bob\" comparte un bit",
        "text": [
          "\"bob\" da 2, 4 y 8. El bit 4 ya está en 1 por \"ana\", así que los nombres se <b>superponen</b> en el arreglo. Esa superposición es lo que mantiene chico al filtro, y lo que lo hace dudar."
        ],
        "metrics": [ { "label": "Bits en 1", "value": "5 de 10" } ],
        "flows": [ "bob", null, null ],
        "callout": "bob → 2, 4, 8"
      },
      {
        "title": "\"zoe\": un 0 significa seguro libre",
        "text": [
          "Revisar \"zoe\" da 1, 5 y 8. El bit 5 sigue en 0, así que nadie llamado \"zoe\" se agregó nunca. La respuesta es <b>seguro que no está</b>, sin ninguna lectura a la base."
        ],
        "takeaway": "Un solo bit en 0 prueba que el nombre nunca se agregó.",
        "metrics": [
          { "label": "Lecturas DB", "value": "0" },
          { "label": "Respuesta", "value": "libre" }
        ],
        "flows": [ "zoe", null, null ],
        "callout": "zoe → 1, 5, 8 · el bit 5 es 0"
      },
      {
        "title": "\"eve\": todo en 1 significa quizá",
        "text": [
          "\"eve\" da 1, 2 y 7: todos en 1, pero por \"ana\" y \"bob\", no por \"eve\". El filtro solo puede decir \"quizá\", así que esta va a la base de datos, que dice libre. Eso es un <b>falso positivo</b>: una lectura desperdiciada, nunca una respuesta equivocada."
        ],
        "metrics": [
          { "label": "Lecturas DB", "value": "1" },
          { "label": "Respuesta", "value": "libre" }
        ],
        "flows": [ "eve", null, null, "revisa" ],
        "callout": "eve → 1, 2, 7 · todo 1 → quizá"
      },
      {
        "title": "A escala real",
        "text": [
          "Para 1,000 millones de nombres, unos 9,600 millones de bits (~1.2 GB de RAM) y 7 hashes dan una <b>tasa de falsos positivos</b> de 1%. Así, 99 de cada 100 nombres libres se responden desde memoria, y la base de datos solo ve los casos \"quizá\"."
        ],
        "takeaway": "Bloom filter: el \"no\" es seguro, el \"sí\" es un quizá que vale la pena revisar.",
        "subs": { "bf": "1B nombres · 7 hashes" },
        "metrics": [
          { "label": "Memoria", "value": "~1.2 GB" },
          { "label": "Falsos positivos", "value": "1%" },
          { "label": "Lecturas ahorradas", "value": "99%" }
        ],
        "flows": [ "nombre", "1%" ]
      }
    ],
    "quiz": [
      {
        "q": "Un Bloom filter dice que una URL NO está en la lista de sitios de malware conocidos. ¿Qué tan seguro puedes estar?",
        "options": [
          "Cerca de 99%, la tasa de falsos positivos",
          "Totalmente: un bit en 0 significa que nunca se agregó",
          "Nada, hasta que revises la base de datos",
          "Depende de cuántos hashes coincidieron"
        ],
        "why": "Los Bloom filters no tienen falsos negativos. Agregar una URL enciende todos sus bits, así que un 0 entre ellos prueba que nunca se agregó."
      },
      {
        "q": "La tasa de falsos positivos de tu filtro subió de 1% a 20%. ¿Qué es lo más probable que haya pasado?",
        "options": [
          "Se rompió una función hash",
          "Se agregaron muchos más ítems de los previstos, así que ahora casi todos los bits están en 1",
          "Se borraron ítems del filtro",
          "La base de datos se volvió más lenta"
        ],
        "why": "A medida que el arreglo se llena de 1, más búsquedas encuentran todos sus bits encendidos por otros ítems. Dimensiona el filtro para la cantidad esperada, o reconstrúyelo más grande."
      }
    ]
  }
});
