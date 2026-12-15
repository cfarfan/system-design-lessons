// Português (Brasil): lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "lb-algorithms": {
    "title": "Espalhando a carga",
    "summary": "Um load balancer espalha requisições por três servidores; round-robin funciona até um servidor ficar preso com relatórios lentos, e least connections resolve.",
    "nodes": {
      "users": {
        "label": "Usuários",
        "sub": "900 requisições/s"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "um endereço"
      },
      "s1": {
        "label": "Servidor 1",
        "sub": "ocioso"
      },
      "s2": {
        "label": "Servidor 2",
        "sub": "ocioso"
      },
      "s3": {
        "label": "Servidor 3",
        "sub": "ocioso"
      }
    },
    "edges": {
      "u-l": "requisições"
    },
    "steps": [
      {
        "title": "Três servidores atrás de um endereço",
        "text": [
          "Um servidor já não dá conta, então você roda três cópias iguais. Os usuários ainda chamam um endereço: o <b>load balancer</b>.",
          "Ele recebe cada requisição e escolhe um servidor para ela."
        ],
        "metrics": [
          {
            "label": "Tráfego",
            "value": "900 / s"
          },
          {
            "label": "Servidores",
            "value": "3"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          null
        ]
      },
      {
        "title": "Round-robin: cada um na sua vez",
        "text": [
          "A regra mais simples é o <b>round-robin</b>: requisição 1 para o servidor 1, a 2 para o servidor 2, a 3 para o servidor 3, e recomeça.",
          "Quando toda requisição custa mais ou menos o mesmo, cada servidor recebe um terço justo."
        ],
        "subs": {
          "lb": "round-robin",
          "s1": "300/s · CPU 40%",
          "s2": "300/s · CPU 40%",
          "s3": "300/s · CPU 40%"
        },
        "metrics": [
          {
            "label": "Por servidor",
            "value": "300 / s"
          }
        ],
        "flows": [
          "1",
          "2",
          "3"
        ]
      },
      {
        "title": "Nem toda requisição custa o mesmo",
        "text": [
          "Algumas requisições montam um relatório de vendas e levam 5 segundos; a maioria leva 20 ms. Alguns relatórios se acumulam no servidor 2.",
          "O round-robin conta vezes, não <b>trabalho</b>, então continua dando ao servidor 2 seu terço de requisições novas enquanto ele se afoga."
        ],
        "subs": {
          "s1": "3 abertas · CPU 35%",
          "s2": "12 abertas · CPU 98%",
          "s3": "4 abertas · CPU 40%"
        },
        "metrics": [
          {
            "label": "p99 (1% mais lento)",
            "value": "4 s"
          }
        ],
        "flows": [
          "relatório",
          "próxima vez",
          null,
          null
        ]
      },
      {
        "title": "Least connections: escolha o menos ocupado",
        "text": [
          "Com <b>least connections</b>, o load balancer acompanha quantas requisições cada servidor ainda está processando e manda a próxima para o menor número.",
          "O servidor 2 não recebe nada novo até se recuperar."
        ],
        "takeaway": "Round-robin conta vezes; least connections conta trabalho em andamento.",
        "subs": {
          "lb": "least connections"
        },
        "metrics": [
          {
            "label": "p99 (1% mais lento)",
            "value": "400 ms"
          }
        ],
        "flows": [
          "próxima",
          "próxima",
          null
        ],
        "callout": "abertas: s1 3 · s2 12 · s3 4"
      },
      {
        "title": "O servidor 2 se recupera e volta",
        "text": [
          "Os relatórios terminam, o número do servidor 2 cai e ele volta a receber requisições. A regra se <b>adapta</b> sozinha.",
          "Use round-robin quando as requisições custam o mesmo; use least connections quando variam muito."
        ],
        "takeaway": "Escolha o algoritmo pelo quanto o custo das requisições varia.",
        "subs": {
          "s1": "4 abertas · CPU 45%",
          "s2": "3 abertas · CPU 40%",
          "s3": "4 abertas · CPU 45%"
        },
        "metrics": [
          {
            "label": "p99 (1% mais lento)",
            "value": "350 ms"
          },
          {
            "label": "Carga",
            "value": "equilibrada"
          }
        ],
        "flows": [
          "próxima",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um serviço de transcodificação de vídeo recebe jobs que levam de 2 segundos a 10 minutos. Que regra de load balancing combina melhor?",
        "options": [
          "Round-robin",
          "Least connections",
          "Aleatória",
          "Sempre o primeiro servidor"
        ],
        "why": "Quando o custo dos jobs varia muito, mandar trabalho para o servidor com menos jobs em andamento evita empilhar jobs longos numa máquina."
      },
      {
        "q": "Por que round-robin funciona bem para uma API simples, só de leitura, onde toda chamada leva ~10 ms?",
        "options": [
          "Porque requisições de custo igual se espalham por igual quando os servidores revezam",
          "Porque round-robin conhece a CPU de cada servidor",
          "Porque manda cada usuário sempre ao mesmo servidor"
        ],
        "why": "Round-robin ignora a carga; tudo bem quando toda requisição custa mais ou menos o mesmo, pois vezes iguais são trabalho igual."
      }
    ]
  },
  "health-checks": {
    "title": "Health checks tiram servidores mortos",
    "summary": "Um load balancer pinga cada servidor a cada 5 segundos; um servidor que falha 3 checks seguidos deixa de receber tráfego até ficar saudável de novo.",
    "nodes": {
      "users": {
        "label": "Usuários",
        "sub": "tráfego constante"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "checa a cada 5 s"
      },
      "s1": {
        "label": "Servidor 1",
        "sub": "saudável"
      },
      "s2": {
        "label": "Servidor 2",
        "sub": "saudável"
      },
      "s3": {
        "label": "Servidor 3",
        "sub": "saudável"
      },
      "rule": {
        "label": "Regra",
        "sub": "3 falhas → fora · 2 ok → volta"
      }
    },
    "edges": {
      "u-l": "requisições",
      "h-2": "/health"
    },
    "steps": [
      {
        "title": "E se um servidor morrer?",
        "text": [
          "Um load balancer espalha requisições por três servidores. Mas servidores caem, ficam sem memória ou travam.",
          "Um load balancer que nunca checa está <b>cego</b>: continua mandando um terço dos usuários para uma máquina morta."
        ],
        "metrics": [
          {
            "label": "Saudáveis",
            "value": "3 / 3"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          null
        ]
      },
      {
        "title": "Ping a cada 5 segundos",
        "text": [
          "A cada 5 segundos o load balancer chama <code>/health</code> em cada servidor. Um \"200 OK\" rápido significa vivo e pronto.",
          "Esse <b>health check</b> regular é um heartbeat: silêncio significa problema."
        ],
        "metrics": [
          {
            "label": "Checa a cada",
            "value": "5 s"
          }
        ],
        "flows": [
          "ping",
          "200 OK",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "O servidor 2 para de responder",
        "text": [
          "O servidor 2 fica sem memória. Os checks dão timeout: uma falha, duas, três. Uma resposta lenta não basta para agir; três seguidas passam do <b>limite</b>.",
          "Enquanto isso, a parte dele das requisições falha."
        ],
        "subs": {
          "s2": "sem resposta · 3 falhas"
        },
        "metrics": [
          {
            "label": "Tempo p/ detectar",
            "value": "15 s"
          },
          {
            "label": "Requisições falhas",
            "value": "1 em 3"
          }
        ],
        "flows": [
          "ping",
          "req"
        ],
        "callout": "timeout, timeout e timeout"
      },
      {
        "title": "Fora da rotação",
        "text": [
          "O load balancer marca o servidor 2 como não saudável e o tira <b>da rotação</b>. Todas as requisições novas vão para os servidores 1 e 3.",
          "Ele continua pingando o servidor 2 em segundo plano, esperando que volte."
        ],
        "takeaway": "Os usuários param de ver erros assim que o servidor morto sai da rotação.",
        "subs": {
          "s2": "fora da rotação"
        },
        "metrics": [
          {
            "label": "Saudáveis",
            "value": "2 / 3"
          },
          {
            "label": "Requisições falhas",
            "value": "0"
          }
        ],
        "flows": [
          "req",
          null,
          null,
          "ping"
        ]
      },
      {
        "title": "De volta quando saudável",
        "text": [
          "O servidor 2 reinicia e passa em dois checks seguidos. O load balancer o devolve e o tráfego se <b>recupera</b> para três servidores, sem ninguém acordar um engenheiro às 3 da manhã."
        ],
        "takeaway": "Cheque com frequência, aja depois de algumas falhas e deixe servidores saudáveis voltarem sozinhos.",
        "subs": {
          "s2": "saudável de novo"
        },
        "metrics": [
          {
            "label": "Saudáveis",
            "value": "3 / 3"
          }
        ],
        "flows": [
          "200 OK",
          "req",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Os checks rodam a cada 10 s e um servidor sai depois de 3 falhas. Por quanto tempo, mais ou menos, usuários podem cair num servidor morto?",
        "options": [
          "Cerca de 1 segundo",
          "Cerca de 30 segundos",
          "Cerca de 10 minutos",
          "Nunca: a remoção é instantânea"
        ],
        "why": "Tempo de detecção ≈ intervalo do check × falhas necessárias: 10 s × 3 = 30 s."
      },
      {
        "q": "Por que não remover um servidor depois de um único check falho?",
        "options": [
          "Gastaria banda demais",
          "Uma resposta lenta pode ser só um soluço; remover na primeira falha faz servidores entrarem e saírem sem parar",
          "Load balancers só sabem contar até três"
        ],
        "why": "Um limite de algumas falhas filtra soluços curtos, para servidores saudáveis não serem expulsos por uma resposta lenta."
      }
    ]
  },
  "api-gateway": {
    "title": "Uma porta de entrada: o API gateway",
    "summary": "Um app mobile chama três serviços; um API gateway checa logins, limita abusos e roteia cada chamada num só lugar, para os serviços ficarem simples.",
    "nodes": {
      "app": {
        "label": "App mobile",
        "sub": "um de 2M celulares"
      },
      "gw": {
        "label": "API gateway",
        "sub": "api.shop.com",
        "tag": "gateway"
      },
      "users": {
        "label": "Serviço de users",
        "sub": "auth · limites · lógica"
      },
      "orders": {
        "label": "Serviço de pedidos",
        "sub": "auth · limites · lógica"
      },
      "pay": {
        "label": "Pagamentos",
        "sub": "auth · limites · lógica"
      }
    },
    "edges": {
      "a-g": "HTTPS",
      "g-u": "/users",
      "g-o": "/orders",
      "g-p": "/payments"
    },
    "steps": [
      {
        "title": "Três serviços, três portas de entrada",
        "text": [
          "Um app de compras fala com três serviços de backend. Cada um está aberto para a internet, então cada um precisa checar logins, bloquear abusos e registrar chamadas.",
          "É o mesmo código <b>transversal</b> escrito três vezes, de três jeitos um pouco diferentes."
        ],
        "metrics": [
          {
            "label": "Cópias do auth",
            "value": "3"
          },
          {
            "label": "Endereços públicos",
            "value": "3"
          }
        ],
        "flows": [
          "chamada",
          "chamada",
          "chamada"
        ]
      },
      {
        "title": "Ponha uma porta na frente",
        "text": [
          "Um <b>API gateway</b> vira o único endereço público. Toda chamada do app passa por ele primeiro.",
          "Os serviços vão para trás dele, na rede privada, e ficam só com a própria lógica de negócio."
        ],
        "subs": {
          "users": "só lógica",
          "orders": "só lógica",
          "pay": "só lógica"
        },
        "metrics": [
          {
            "label": "Cópias do auth",
            "value": "1"
          },
          {
            "label": "Endereços públicos",
            "value": "1"
          }
        ],
        "flows": [
          "GET /orders",
          "GET /orders"
        ]
      },
      {
        "title": "Cheque o login uma vez",
        "text": [
          "Chega uma chamada com token expirado. O gateway checa e responde \"401\" na hora: isso é <b>autenticação</b> na borda.",
          "O serviço de pedidos nunca vê a chamada ruim e nunca precisa do próprio código de login."
        ],
        "flows": [
          "token velho",
          "401"
        ],
        "callout": "401: token expirado"
      },
      {
        "title": "Limite a velocidade de cada cliente",
        "text": [
          "Uma versão bugada do app faz retry em loop, 500 chamadas por minuto. O gateway permite 100 por minuto por usuário e recusa o resto. Isso é um <b>rate limit</b>.",
          "Os serviços ficam tranquilos, não importa o que um cliente faça."
        ],
        "metrics": [
          {
            "label": "Limite",
            "value": "100 / min"
          },
          {
            "label": "Bloqueadas",
            "value": "400 / min"
          }
        ],
        "flows": [
          "chamada #101",
          "429",
          "chamada #7"
        ],
        "callout": "429: mais de 100/min"
      },
      {
        "title": "Roteie cada path para seu serviço",
        "text": [
          "Chamadas válidas são encaminhadas pelo path: <code>/users</code>, <code>/orders</code>, <code>/payments</code>. Essa tabela de <b>roteamento</b> mora num só lugar, então você pode dividir ou mover um serviço sem mudar o app."
        ],
        "takeaway": "Uma porta de entrada faz auth, limites e roteamento uma vez; os serviços ficam só com a própria lógica.",
        "flows": [
          "chamadas",
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Seu time adiciona um quarto serviço, \"reviews\". Com um API gateway no lugar, o que precisa mudar no app mobile?",
        "options": [
          "Precisa do endereço do novo serviço e do próprio fluxo de login",
          "Nada novo: chama /reviews no mesmo endereço do gateway",
          "Precisa ser reescrito para falar com quatro servidores"
        ],
        "why": "Os clientes só conhecem o gateway; adicionar uma rota nele expõe o novo serviço sem endereços novos nem código de auth no app."
      },
      {
        "q": "Que tarefa NÃO pertence a um API gateway?",
        "options": [
          "Checar tokens de acesso",
          "Rate limiting por usuário",
          "Rotear /orders para o serviço de pedidos",
          "Calcular o imposto de um pedido"
        ],
        "why": "Gateways cuidam de preocupações transversais; regras de negócio como imposto ficam no serviço dono delas."
      }
    ]
  }
});
