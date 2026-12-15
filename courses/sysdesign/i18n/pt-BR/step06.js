// Português (Brasil): lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "queue-spike": {
    "title": "Uma fila absorve o pico",
    "summary": "Na Black Friday, 5.000 pedidos/s batem em workers que aguentam 1.000/s; uma fila transforma a sobrecarga numa espera curta.",
    "nodes": {
      "shop": {
        "label": "Clientes",
        "sub": "Black Friday"
      },
      "api": {
        "label": "API de checkout",
        "sub": "recebe pedidos"
      },
      "q": {
        "label": "Fila de pedidos",
        "sub": "vazia"
      },
      "wk": {
        "label": "Workers",
        "sub": "1.000 pedidos/s"
      }
    },
    "edges": {
      "s-a": "checkout",
      "a-w": "chama e espera",
      "a-q": "enfileira",
      "q-w": "puxa"
    },
    "steps": [
      {
        "title": "O pico: 5× mais pedidos do que os workers aguentam",
        "text": [
          "À meia-noite da Black Friday, os clientes mandam 5.000 pedidos por segundo. Os workers que cobram cartões e reservam estoque aguentam 1.000/s.",
          "Se a API os chama direto e espera, 4 de cada 5 requisições dão timeout e o cliente vê um erro."
        ],
        "metrics": [
          {
            "label": "Entrada",
            "value": "5.000/s"
          },
          {
            "label": "Capacidade",
            "value": "1.000/s"
          },
          {
            "label": "Erros",
            "value": "80%"
          }
        ],
        "flows": [
          "pedido",
          "pedido",
          "timeout"
        ]
      },
      {
        "title": "Jogue o pedido numa fila e responda na hora",
        "text": [
          "Ponha uma <b>fila de mensagens</b> entre eles. A API grava o pedido na fila, o que leva um milissegundo, e já diz ao cliente \"pedido recebido\".",
          "Ninguém espera mais pela parte lenta."
        ],
        "takeaway": "O producer responde na hora; o trabalho acontece depois.",
        "subs": {
          "q": "pedidos esperando"
        },
        "metrics": [
          {
            "label": "Resposta",
            "value": "30 ms"
          },
          {
            "label": "Erros",
            "value": "0%"
          }
        ],
        "flows": [
          "pedido",
          "pedido",
          "recebido"
        ]
      },
      {
        "title": "Os workers puxam no próprio ritmo",
        "text": [
          "Os workers tiram pedidos da fila o mais rápido que podem, 1.000 por segundo, não mais. Eles nunca veem o pico; só veem uma fila que nunca esvazia.",
          "Essa separação se chama <b>desacoplamento</b>: cada lado roda na própria velocidade."
        ],
        "metrics": [
          {
            "label": "Vazão de saída",
            "value": "1.000/s"
          }
        ],
        "flows": [
          "pedido"
        ]
      },
      {
        "title": "Enquanto isso, a fila cresce",
        "text": [
          "Entram 5.000/s, saem 1.000/s: a fila ganha 4.000 pedidos por segundo. Depois de um pico de 5 minutos, ela guarda 1,2 milhão de pedidos. Esse <b>backlog</b> é a sobrecarga, guardada em segurança em vez de virar erro."
        ],
        "subs": {
          "q": "1,2M esperando"
        },
        "metrics": [
          {
            "label": "Entrada",
            "value": "5.000/s"
          },
          {
            "label": "Saída",
            "value": "1.000/s"
          },
          {
            "label": "Backlog",
            "value": "1,2M"
          }
        ],
        "flows": [
          "5.000/s",
          "1.000/s"
        ]
      },
      {
        "title": "O pico acaba, a fila esvazia",
        "text": [
          "Depois da meia-noite o tráfego cai para 200 pedidos/s. Os workers seguem a 1.000/s, então o backlog encolhe 800 por segundo e some em uns 25 minutos. Todo pedido foi mantido; alguns emails de confirmação só chegaram mais tarde."
        ],
        "takeaway": "Uma fila transforma um pico em atraso em vez de erros. Com a fila absorvendo o pico, dimensione os workers para a média.",
        "subs": {
          "q": "vazia de novo"
        },
        "metrics": [
          {
            "label": "Backlog",
            "value": "0"
          },
          {
            "label": "Esvaziou em",
            "value": "~25 min"
          },
          {
            "label": "Pedidos perdidos",
            "value": "0"
          }
        ],
        "flows": [
          "200/s",
          null,
          "1.000/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Uploads de vídeos de perfil sobem a 10× o normal toda noite. Cada transcodificação leva 30 s. O que uma fila na frente dos transcoders te dá?",
        "options": [
          "Transcodificação mais rápida de cada vídeo",
          "Uploads que respondem na hora, com a transcodificação terminando um pouco depois",
          "Nenhuma necessidade de workers de transcodificação",
          "Garantia de que o backlog nunca cresce"
        ],
        "why": "Uma fila não deixa o trabalho mais rápido; ela desacopla aceitar o trabalho de fazê-lo, então o pico vira espera."
      },
      {
        "q": "Pedidos chegam a 1.500/s o dia todo e os workers aguentam 1.000/s. O que acontece com uma fila?",
        "options": [
          "Ela absorve a diferença para sempre",
          "O backlog cresce sem fim; você precisa de mais workers",
          "Os workers aceleram para acompanhar",
          "Os pedidos são processados fora de ordem"
        ],
        "why": "Uma fila só suaviza rajadas. Se a entrada média passa da vazão de saída, o backlog cresce até algo quebrar."
      }
    ]
  },
  "backpressure": {
    "title": "Backpressure",
    "summary": "Importadores de catálogo empurram 3.000 itens/s numa fila que esvazia a 1.000/s; um limite de 100 mil e um \"429, tente depois\" mantêm o broker vivo.",
    "nodes": {
      "imp": {
        "label": "Importadores",
        "sub": "mandam 3.000 itens/s"
      },
      "api": {
        "label": "API de ingestão",
        "sub": "aceita itens"
      },
      "q": {
        "label": "Broker da fila",
        "sub": "RAM 16 GB"
      },
      "wk": {
        "label": "Workers",
        "sub": "1.000 itens/s"
      },
      "lim": {
        "label": "Limite: 100.000 itens",
        "sub": "cheia → recusa trabalho novo"
      }
    },
    "edges": {
      "i-a": "itens",
      "a-q": "enfileira",
      "q-w": "puxa"
    },
    "steps": [
      {
        "title": "Producers mais rápidos que consumers",
        "text": [
          "Toda noite, lojas parceiras (os <b>producers</b>) sobem seus catálogos: 3.000 itens por segundo. Os workers que redimensionam fotos e indexam itens (os <b>consumers</b>) dão conta de 1.000/s.",
          "A fila absorve a diferença, 2.000 itens a mais por segundo, e não para de crescer."
        ],
        "subs": {
          "q": "2M esperando · crescendo"
        },
        "metrics": [
          {
            "label": "Entrada",
            "value": "3.000/s"
          },
          {
            "label": "Saída",
            "value": "1.000/s"
          },
          {
            "label": "Fila",
            "value": "+2.000/s"
          }
        ],
        "flows": [
          "3.000/s",
          null,
          "1.000/s"
        ]
      },
      {
        "title": "Uma fila sem limite só adia a queda",
        "text": [
          "Cada item ocupa 2 KB. Depois de mais ou menos uma hora, 8 milhões de itens esperando enchem os 16 GB de memória do broker e ele cai, perdendo tudo o que guardava.",
          "Uma fila <b>sem limite</b> não remove a sobrecarga; esconde até explodir."
        ],
        "takeaway": "Toda fila precisa de um limite de tamanho.",
        "subs": {
          "q": "sem memória · caiu"
        },
        "metrics": [
          {
            "label": "RAM usada",
            "value": "16 / 16 GB"
          },
          {
            "label": "Itens perdidos",
            "value": "8M"
          }
        ],
        "flows": [
          "item"
        ]
      },
      {
        "title": "Dê um limite à fila",
        "text": [
          "Faça dela uma <b>fila limitada</b>: no máximo 100.000 itens, cerca de 200 MB. São 100 segundos de trabalho para os workers: o bastante para suavizar uma rajada, pequeno o bastante para nunca ameaçar a memória."
        ],
        "subs": {
          "q": "máx. 100.000 itens"
        },
        "metrics": [
          {
            "label": "Limite",
            "value": "100.000"
          },
          {
            "label": "Memória",
            "value": "~200 MB"
          }
        ]
      },
      {
        "title": "Cheia? Diga \"agora não\"",
        "text": [
          "Cinquenta segundos depois do início do upload, a fila está cheia. Em vez de aceitar mais, a API responde <code>429 Too Many Requests</code> com uma dica para tentar depois. Esse empurrão de volta contra quem envia se chama <b>backpressure</b>."
        ],
        "subs": {
          "q": "cheia · 100.000"
        },
        "metrics": [
          {
            "label": "Fila",
            "value": "100k / 100k"
          },
          {
            "label": "Recusados",
            "value": "2.000/s"
          }
        ],
        "flows": [
          "item",
          "429"
        ],
        "callout": "429 Too Many Requests, tente em 5 s"
      },
      {
        "title": "Os producers desaceleram, nada quebra",
        "text": [
          "Os importadores fazem <b>back off</b>: esperam 5 segundos e tentam de novo, então a taxa real cai para o que os workers aguentam. O upload termina mais tarde, mas todo item chega e o broker fica saudável."
        ],
        "takeaway": "Backpressure devolve a espera a quem pode pagar por ela: quem envia.",
        "subs": {
          "imp": "desacelerou p/ 1.000/s",
          "q": "estável"
        },
        "metrics": [
          {
            "label": "Entrada",
            "value": "1.000/s"
          },
          {
            "label": "Saída",
            "value": "1.000/s"
          },
          {
            "label": "Itens perdidos",
            "value": "0"
          }
        ],
        "flows": [
          "1.000/s",
          null,
          "1.000/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "A fila do seu pipeline de logs cresce nos horários de pico e o broker já caiu duas vezes. O que corrige a causa raiz?",
        "options": [
          "Dar o dobro de memória ao broker",
          "Limitar a fila e fazer os producers desacelerarem ou descartarem logs de pouco valor quando ela enche",
          "Reiniciar o broker a cada hora",
          "Pôr uma segunda fila sem limite na frente"
        ],
        "why": "Mais memória só compra tempo. Um limite mais um sinal de volta aos producers mantém a entrada no ritmo que os consumers processam."
      }
    ]
  },
  "batch-vs-stream": {
    "title": "Batch vs stream",
    "summary": "Um banco pega um cartão roubado no relatório de fraude de amanhã ou 2 segundos depois da cobrança suspeita.",
    "nodes": {
      "pay": {
        "label": "Pagamentos com cartão",
        "sub": "40M cobranças por dia"
      },
      "lake": {
        "label": "Data lake",
        "sub": "cobranças de hoje"
      },
      "job": {
        "label": "Job noturno",
        "sub": "roda às 02:00"
      },
      "rep": {
        "label": "Relatório",
        "sub": "pronto às 09:00"
      },
      "st": {
        "label": "Event stream",
        "sub": "um evento por cobrança"
      },
      "chk": {
        "label": "Checador de fraude",
        "sub": "pontua cada cobrança"
      },
      "blk": {
        "label": "Bloqueia cartão",
        "sub": "SMS enviado"
      }
    },
    "edges": {
      "p-l": "anexa",
      "l-j": "lê tudo",
      "p-s": "publica",
      "s-c": "eventos"
    },
    "groups": {
      "g-batch": "Batch · uma vez por noite",
      "g-stream": "Stream · cada evento"
    },
    "steps": [
      {
        "title": "Um cartão roubado às 14:02",
        "text": [
          "Um banco processa 40 milhões de cobranças de cartão por dia. Às 14:02, um cartão de Lisboa de repente recebe uma cobrança de $900 em outro país. Toda cobrança é anexada a um data lake.",
          "Quão rápido o banco percebe?"
        ],
        "metrics": [
          {
            "label": "Cobranças / dia",
            "value": "40M"
          }
        ],
        "flows": [
          "$900",
          "cobrança"
        ],
        "callout": "14:02 · $900 · cartão de Lisboa usado no exterior"
      },
      {
        "title": "Batch: processe o dia inteiro de uma vez",
        "text": [
          "Às 02:00 um job em <b>batch</b> lê de uma vez todas as 40 milhões de cobranças de ontem e procura padrões. É simples, barato e vê tudo junto."
        ],
        "metrics": [
          {
            "label": "Linhas lidas",
            "value": "40M"
          },
          {
            "label": "Duração do job",
            "value": "45 min"
          }
        ],
        "flows": [
          "40M linhas"
        ]
      },
      {
        "title": "O relatório chega na manhã seguinte",
        "text": [
          "O relatório de fraude fica pronto às 09:00. Ele sinaliza o cartão corretamente, mas 19 horas depois da primeira cobrança. Até lá o ladrão fez mais 14 compras.",
          "Respostas em batch são completas, mas sempre sobre o passado. O atraso se chama <b>latência</b>, e aqui custa dinheiro."
        ],
        "takeaway": "Batch: barato e completo, mas horas atrasado.",
        "metrics": [
          {
            "label": "Detectado após",
            "value": "19 h"
          },
          {
            "label": "Cobranças fraudulentas",
            "value": "15 · $6.300"
          }
        ],
        "flows": [
          "sinalizado"
        ]
      },
      {
        "title": "Stream: publique cada cobrança quando acontece",
        "text": [
          "Agora cada cobrança também é publicada num event stream no momento em que é aprovada. Um checador de fraude lê o stream sem parar, um evento por vez. Isso é <b>stream processing</b>."
        ],
        "metrics": [
          {
            "label": "Eventos / s",
            "value": "~460"
          }
        ],
        "flows": [
          "cobrança",
          "cobrança"
        ]
      },
      {
        "title": "Bloqueado 2 segundos depois",
        "text": [
          "O checador compara a cobrança de $900 com o histórico recente do cartão: Lisboa há uma hora, exterior agora. Ele a marca como fraude e bloqueia o cartão em 2 segundos. A cobrança seguinte é recusada."
        ],
        "takeaway": "Stream: aja sobre cada evento em segundos.",
        "metrics": [
          {
            "label": "Detectado após",
            "value": "2 s"
          },
          {
            "label": "Cobranças fraudulentas",
            "value": "1 · $900"
          }
        ],
        "flows": [
          "$900",
          null,
          "bloqueia"
        ]
      },
      {
        "title": "A maioria das empresas roda os dois",
        "text": [
          "Streams decidem agora com o pouco contexto que têm. O batch noturno continua rodando: refaz relatórios, acha padrões lentos entre milhões de cartões e retreina o modelo que o checador usa."
        ],
        "takeaway": "Stream para decisões que não podem esperar, batch para respostas que precisam de tudo.",
        "subs": {
          "rep": "tendências + modelo"
        },
        "metrics": [
          {
            "label": "Stream",
            "value": "segundos"
          },
          {
            "label": "Batch",
            "value": "horas, visão completa"
          }
        ],
        "flows": [
          "evento",
          "o dia todo"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um app de corridas precisa de (a) preço dinâmico que reage à demanda agora e (b) um extrato mensal de ganhos dos motoristas. O que combina?",
        "options": [
          "Batch para os dois",
          "Stream para (a), batch para (b)",
          "Batch para (a), stream para (b)",
          "Stream para os dois, batch está ultrapassado"
        ],
        "why": "Preço dinâmico não serve se chegar horas atrasado; o extrato mensal precisa de todas as corridas juntas e pode esperar. Combine a ferramenta com o quão fresca a resposta precisa ser."
      }
    ]
  }
});
