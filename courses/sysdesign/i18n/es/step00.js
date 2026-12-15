// Español: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "interview-framework": {
    "title": "El plan de 45 minutos",
    "summary": "Un candidato recibe \"diseña una app para compartir fotos\" y usa los 45 minutos en siete pasos fijos en vez de dibujar cajas al azar.",
    "nodes": {
      "ask": { "label": "\"Diseña una app de fotos\"", "sub": "todo el enunciado" },
      "req": { "label": "Requisitos", "sub": "~5 min · funciones, escala", "tag": "paso 1" },
      "est": { "label": "Estimación", "sub": "~5 min · cifras gruesas", "tag": "paso 2" },
      "api": { "label": "API", "sub": "~4 min · las llamadas", "tag": "paso 3" },
      "data": { "label": "Modelo de datos", "sub": "~3 min · las tablas", "tag": "paso 4" },
      "hld": { "label": "Diseño general", "sub": "~10 min · cajas, flechas", "tag": "paso 5" },
      "deep": { "label": "Deep dive", "sub": "~13 min · una parte difícil", "tag": "paso 6" },
      "bott": { "label": "Cuellos de botella", "sub": "~5 min · qué se rompe", "tag": "paso 7" }
    },
    "edges": {},
    "groups": {
      "agree": "Parte 1 · Acordar el problema · ~17 min",
      "design": "Parte 2 · Diseñar y defender · ~28 min"
    },
    "steps": [
      {
        "title": "Un enunciado vago, 45 minutos",
        "text": [
          "El entrevistador dice una frase: \"Diseña una app para compartir fotos.\" Y arranca el reloj.",
          "El error típico es dibujar servidores en el primer minuto. Un <b>framework</b> fijo de siete pasos te dice qué sigue, así nunca te bloqueas ni te desvías."
        ],
        "takeaway": "La entrevista evalúa cómo piensas, no una única respuesta correcta.",
        "metrics": [ { "label": "Reloj", "value": "0 / 45 min" } ]
      },
      {
        "title": "Paso 1: ¿qué construimos exactamente?",
        "text": [
          "Pregunta antes de diseñar. ¿Qué funciones importan: subir, feed, seguir? ¿Cuántos usuarios? ¿Está bien si una foto nueva aparece unos segundos tarde?",
          "Esas respuestas son los <b>requisitos</b>: qué hace la app y qué tan rápida y confiable debe ser."
        ],
        "metrics": [ { "label": "Reloj", "value": "5 / 45 min" } ],
        "flows": [ "preguntas" ],
        "callout": "Respuestas: subir, feed, seguir. 10M usuarios diarios."
      },
      {
        "title": "Paso 2: cifras gruesas",
        "text": [
          "Convierte la cantidad de usuarios en requests por segundo y almacenamiento por año. Esta <b>estimación</b> toma unos minutos con números redondos.",
          "Te dice si basta una base de datos o si necesitas caches y muchos servidores."
        ],
        "subs": { "est": "~2,300 lecturas/s, 730 TB/año" },
        "metrics": [ { "label": "Reloj", "value": "10 / 45 min" } ],
        "flows": [ "10M usuarios" ]
      },
      {
        "title": "Pasos 3–4: las llamadas y las tablas",
        "text": [
          "Escribe las pocas llamadas de <b>API</b> que necesita la app, como <code>uploadPhoto</code> y <code>getFeed</code>, y luego las tablas detrás: usuarios, fotos, seguidores.",
          "Ahora tú y el entrevistador están de acuerdo en el problema. Se fueron unos 17 minutos, y está bien."
        ],
        "takeaway": "La parte 1 termina cuando ambos acuerdan qué se construye.",
        "metrics": [ { "label": "Reloj", "value": "17 / 45 min" } ],
        "flows": [ "alcance", "llamadas" ]
      },
      {
        "title": "Paso 5: el panorama completo",
        "text": [
          "Dibuja el <b>diseño general</b>: clientes, load balancer, servidores de app, base de datos, almacenamiento de fotos, cache. Recorre una subida y un pedido de feed.",
          "Mantenlo simple. Cada caja debe responder a un requisito del paso 1."
        ],
        "metrics": [ { "label": "Reloj", "value": "27 / 45 min" } ],
        "flows": [ "tablas" ]
      },
      {
        "title": "Paso 6: profundiza en una parte difícil",
        "text": [
          "Elige la parte más difícil para esta app, a menudo la que pregunta el entrevistador. Con fotos, es armar el feed rápido.",
          "En este <b>deep dive</b> comparas opciones y explicas el trade-off que eliges."
        ],
        "metrics": [ { "label": "Reloj", "value": "40 / 45 min" } ],
        "flows": [ "feed" ],
        "callout": "¿Armar feeds al escribir o al leer?"
      },
      {
        "title": "Paso 7: ¿qué se rompe primero?",
        "text": [
          "Cierra nombrando los <b>cuellos de botella</b>: una sola base de datos, una cuenta de celebridad muy activa, una región lenta. Di cómo arreglarías cada uno.",
          "Siete pasos, 45 minutos, y el entrevistador vio cada decisión que tomaste."
        ],
        "takeaway": "Acuerda el problema (~17 min), luego diséñalo y defiéndelo (~28 min).",
        "metrics": [ { "label": "Reloj", "value": "45 / 45 min" } ],
        "flows": [ "riesgos" ]
      }
    ],
    "quiz": [
      {
        "q": "Te piden \"diseña una app de chat.\" ¿Qué haces en los primeros cinco minutos?",
        "options": [
          "Dibujar los servidores y la base de datos de tu último trabajo",
          "Preguntar qué funciones importan y cuántos usuarios esperar",
          "Explicar en detalle cómo funcionan los WebSockets",
          "Calcular de inmediato el almacenamiento por año"
        ],
        "why": "Los requisitos van primero: cada número y caja posterior depende de qué construyes y para cuántas personas."
      },
      {
        "q": "Es el minuto 30 y el entrevistador pregunta cómo funciona la entrega de mensajes sin conexión. ¿Qué paso es este?",
        "options": [ "Requisitos", "Modelo de datos", "Deep dive" ],
        "why": "El deep dive toma una parte difícil del diseño y explora en detalle sus opciones y trade-offs."
      }
    ]
  },
  "back-of-envelope": {
    "title": "Cuentas en una servilleta",
    "summary": "Convierte \"10 millones de usuarios diarios\" en lecturas por segundo y terabytes por año, y deja que esos dos números elijan las piezas.",
    "nodes": {
      "users": { "label": "Usuarios diarios", "sub": "10M, 20 vistas c/u" },
      "avg": { "label": "Lecturas promedio", "sub": "?" },
      "peak": { "label": "Lecturas pico", "sub": "?" },
      "cache": { "label": "Cache + réplicas", "sub": "sirven las lecturas" },
      "ups": { "label": "Subidas", "sub": "1M fotos al día" },
      "day": { "label": "Por día", "sub": "?" },
      "year": { "label": "Por año", "sub": "?" },
      "obj": { "label": "Object storage", "sub": "guarda las fotos" }
    },
    "edges": {
      "u-a": "÷ 86,400 s",
      "a-p": "× 5",
      "u-d": "× 2 MB",
      "d-y": "× 365"
    },
    "steps": [
      {
        "title": "Dos números de los requisitos",
        "text": [
          "El entrevistador dice: 10 millones de personas usan la app cada día, cada una ve unas 20 fotos, y entre todas suben 1 millón de fotos.",
          "Hacer cuentas rápidas y redondeadas con esto se llama estimación <b>back-of-the-envelope</b>. Buscas el orden de magnitud correcto, no cifras exactas."
        ],
        "metrics": [
          { "label": "Usuarios diarios", "value": "10M" },
          { "label": "Subidas / día", "value": "1M" }
        ]
      },
      {
        "title": "Por día → por segundo",
        "text": [
          "10M usuarios × 20 vistas = 200M lecturas al día. Un día tiene 86,400 segundos; redondéalo a <b>~100,000</b> para hacerlo de cabeza.",
          "200M ÷ 86,400 ≈ 2,300 lecturas por segundo, en promedio."
        ],
        "subs": { "avg": "≈ 2,300 / s" },
        "metrics": [ { "label": "Lecturas promedio", "value": "≈ 2,300 / s" } ],
        "flows": [ "200M/día" ]
      },
      {
        "title": "Planifica para la hora pico",
        "text": [
          "El tráfico no es parejo: las noches y los grandes eventos traen ráfagas. Un <b>factor de pico</b> de unas 5× es una apuesta segura cuando nadie te da uno.",
          "Así que el sistema debe aguantar unas 12,000 lecturas por segundo."
        ],
        "takeaway": "Dimensiona para el pico, no para el promedio.",
        "subs": { "peak": "≈ 12,000 / s" },
        "metrics": [
          { "label": "Promedio", "value": "2,300 / s" },
          { "label": "Pico", "value": "≈ 12,000 / s" }
        ],
        "flows": [ "2,300/s" ]
      },
      {
        "title": "Almacenamiento por año",
        "text": [
          "Cada foto pesa unos 2 MB. 1M fotos × 2 MB = 2 TB de datos nuevos cada día.",
          "Por 365 días da unos 730 TB al año. Ese <b>crecimiento de almacenamiento</b> es mucho más de lo que cabe en el disco de una base de datos."
        ],
        "subs": { "day": "2 TB", "year": "≈ 730 TB" },
        "metrics": [
          { "label": "Datos nuevos / día", "value": "2 TB" },
          { "label": "Por año", "value": "≈ 730 TB" }
        ],
        "flows": [ "1M fotos", "2 TB" ]
      },
      {
        "title": "Los números eligen las piezas",
        "text": [
          "12,000 lecturas/s es demasiado para una base de datos, así que sumas una cache y réplicas de lectura. 730 TB al año de archivos van en object storage, no en filas de la base.",
          "Solo llegan 12 subidas por segundo, así que la app es <b>read-heavy</b>: unas 200 lecturas por cada escritura."
        ],
        "takeaway": "Las cifras gruesas convierten un enunciado vago en piezas concretas.",
        "metrics": [ { "label": "Lecturas : escrituras", "value": "≈ 200 : 1" } ],
        "flows": [ "12k/s", "730 TB" ]
      }
    ],
    "quiz": [
      {
        "q": "Un servicio recibe 50M requests al día. ¿Cuántos por segundo, más o menos, en promedio?",
        "options": [ "≈ 50 / s", "≈ 580 / s", "≈ 5,800 / s", "≈ 50,000 / s" ],
        "why": "Divide por los ~86,400 segundos de un día (≈ 100,000 para calcular de cabeza): 50M ÷ 86,400 ≈ 580 por segundo."
      },
      {
        "q": "Tu estimación da 300 TB de video nuevo al año y 5,000 lecturas/s. ¿Qué te dice primero el número de almacenamiento?",
        "options": [
          "Guarda los archivos en object storage, no en la base de datos",
          "Suma más servidores de app",
          "Usa un lenguaje de programación más rápido"
        ],
        "why": "Cientos de terabytes de archivos grandes van en object storage barato y escalable; la base de datos guarda solo los metadatos."
      }
    ]
  }
});
