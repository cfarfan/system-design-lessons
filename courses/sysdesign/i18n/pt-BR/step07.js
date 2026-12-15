// Português (Brasil): lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "token-bucket": {
    "title": "Rate limiting com token bucket",
    "summary": "Um balde de 10 tokens, reabastecido a 5 por segundo, deixa um cliente fazer uma pequena rajada e depois o segura em 5 requisições por segundo.",
    "nodes": {
      "cl": {
        "label": "App cliente",
        "sub": "uma API key"
      },
      "lim": {
        "label": "Rate limiter",
        "sub": "no gateway"
      },
      "api": {
        "label": "API de pedidos",
        "sub": "o trabalho real"
      },
      "refill": {
        "label": "Recarga",
        "sub": "+5 tokens/s"
      },
      "t0": {
        "label": ""
      },
      "t1": {
        "label": ""
      },
      "t2": {
        "label": ""
      },
      "t3": {
        "label": ""
      },
      "t4": {
        "label": ""
      },
      "t5": {
        "label": ""
      },
      "t6": {
        "label": ""
      },
      "t7": {
        "label": ""
      },
      "t8": {
        "label": ""
      },
      "t9": {
        "label": ""
      },
      "rule": {
        "label": "Rajada ≤ 10 · média ≤ 5/s",
        "sub": "tamanho · taxa de recarga"
      }
    },
    "edges": {
      "c-l": "requisição",
      "l-a": "permitida",
      "take": "tira 1",
      "fill": "põe"
    },
    "groups": {
      "g-bucket": "Balde · máx. 10"
    },
    "steps": [
      {
        "title": "Um balde por cliente",
        "text": [
          "Uma API pública dá a cada cliente um <b>token bucket</b>: até 10 tokens, reabastecido a 5 por segundo. Ele começa cheio.",
          "O limiter olha o balde antes de qualquer requisição chegar à API real."
        ],
        "metrics": [
          {
            "label": "Tokens",
            "value": "10 / 10"
          },
          {
            "label": "Recarga",
            "value": "5/s"
          }
        ]
      },
      {
        "title": "Cada requisição gasta um token",
        "text": [
          "Chega uma requisição. O limiter tira um token do balde e deixa a requisição passar. Sobram nove tokens.",
          "Nada de contador compartilhado por segundo, nada de alinhar relógios: só \"tem token?\""
        ],
        "metrics": [
          {
            "label": "Tokens",
            "value": "9 / 10"
          }
        ],
        "flows": [
          "req",
          "token",
          "ok"
        ]
      },
      {
        "title": "Uma rajada de 20 esvazia o balde",
        "text": [
          "Agora um script bugado dispara 20 requisições no mesmo instante. As 10 primeiras acham um token cada e passam. Essa é a folga de <b>rajada</b> (burst): picos curtos tudo bem."
        ],
        "metrics": [
          {
            "label": "Tokens",
            "value": "0 / 10"
          },
          {
            "label": "Passaram",
            "value": "10"
          }
        ],
        "flows": [
          "20 req",
          null,
          "10 ok"
        ]
      },
      {
        "title": "Balde vazio: 429",
        "text": [
          "As outras 10 requisições acham o balde vazio. O limiter responde <code>429 Too Many Requests</code> na hora, e a API de pedidos nunca as vê. O cliente fica sabendo quando tentar de novo."
        ],
        "takeaway": "Sem token, sem requisição: recusada antes de custar qualquer coisa.",
        "metrics": [
          {
            "label": "Tokens",
            "value": "0 / 10"
          },
          {
            "label": "Recusadas",
            "value": "10"
          }
        ],
        "flows": [
          "req",
          "429"
        ],
        "callout": "429 · Retry-After: 1"
      },
      {
        "title": "Um segundo depois: 5 tokens de volta",
        "text": [
          "O balde se <b>reabastece</b> a 5 tokens por segundo, constante, nunca acima de 10. Depois de um segundo, 5 retries podem passar; depois de dois, o balde está cheio de novo."
        ],
        "metrics": [
          {
            "label": "Tokens",
            "value": "5 / 10"
          },
          {
            "label": "Cheio de novo em",
            "value": "1 s"
          }
        ],
        "flows": [
          "+5"
        ]
      },
      {
        "title": "Dois números, duas promessas",
        "text": [
          "O tamanho do balde define o tamanho da rajada; a taxa de recarga define a média no longo prazo. Um cliente que fica em 5 requisições por segundo nunca vê um 429. Um cliente que inunda passa 10, depois 5 por segundo."
        ],
        "takeaway": "Token bucket: capacidade = rajada permitida, taxa de recarga = média permitida.",
        "metrics": [
          {
            "label": "Rajada",
            "value": "10"
          },
          {
            "label": "Sustentado",
            "value": "5/s"
          }
        ],
        "flows": [
          "5/s",
          null,
          "+5/s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um balde guarda 100 tokens e recarrega 10 por segundo. Um cliente ficou parado um minuto e depois manda 150 requisições de uma vez. Quantas passam na hora?",
        "options": [
          "10",
          "100",
          "150",
          "600"
        ],
        "why": "O balde nunca guarda mais que sua capacidade, não importa quanto o cliente esperou. Passam 100; o resto recebe 429 até os tokens voltarem."
      },
      {
        "q": "Você quer permitir 1.000 requisições por minuto em média, mas impedir que um cliente mande as 1.000 no primeiro segundo. O que você ajusta?",
        "options": [
          "Aumenta a taxa de recarga",
          "Diminui a capacidade do balde e mantém a taxa de recarga",
          "Remove o balde e conta por minuto",
          "Adiciona mais servidores de API"
        ],
        "why": "A capacidade limita a rajada; a taxa de recarga define a média. Um balde menor com a mesma recarga mantém a média e limita os picos."
      }
    ]
  },
  "circuit-breaker": {
    "title": "Circuit breaker",
    "summary": "Um provedor de pagamento lento prende todas as threads do checkout com timeouts de 5 s, até um breaker parar de chamá-lo e falhar rápido.",
    "nodes": {
      "ck": {
        "label": "Serviço de checkout",
        "sub": "processa pedidos"
      },
      "th": {
        "label": "Thread pool",
        "sub": "15 / 200 ocupadas"
      },
      "br": {
        "label": "Circuit breaker",
        "sub": "CLOSED · chamadas passam"
      },
      "pv": {
        "label": "Provedor de pagamento",
        "sub": "responde em 300 ms"
      },
      "fb": {
        "label": "Fallback",
        "sub": "\"Pagamento pendente, avisaremos por email\""
      }
    },
    "edges": {
      "ck-pv": "cobrar",
      "ck-br": "cobrar",
      "br-pv": "chamada"
    },
    "steps": [
      {
        "title": "Uma dependência saudável",
        "text": [
          "O checkout de uma loja online chama um provedor de pagamento externo a cada pedido. Num dia normal ele responde em 300 ms, e só 15 das 200 threads de requisição estão ocupadas por vez."
        ],
        "metrics": [
          {
            "label": "Provedor",
            "value": "300 ms"
          },
          {
            "label": "Threads ocupadas",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "cobrar",
          "ok"
        ]
      },
      {
        "title": "O provedor fica lento e te arrasta junto",
        "text": [
          "O provedor tem um dia ruim: as chamadas agora travam até o seu timeout de 5 s. Cada chamada esperando segura uma thread, então em segundos as 200 estão presas. Até páginas que nem tocam em pagamento param de carregar.",
          "Uma dependência lenta derrubou a loja inteira: uma <b>falha em cascata</b>."
        ],
        "subs": {
          "pv": "trava até timeout de 5 s",
          "th": "200 / 200 ocupadas"
        },
        "metrics": [
          {
            "label": "Provedor",
            "value": "timeout 5 s"
          },
          {
            "label": "Threads ocupadas",
            "value": "200 / 200"
          }
        ],
        "flows": [
          "cobrar",
          "timeout 5 s"
        ]
      },
      {
        "title": "Ponha um breaker no caminho",
        "text": [
          "Envolva a chamada num <b>circuit breaker</b>. Ele conta os resultados recentes. Depois de 5 falhas seguidas, ele desarma: o estado vai de CLOSED para OPEN, como um disjuntor na sua casa."
        ],
        "takeaway": "O breaker observa as falhas e desarma antes de as threads acabarem.",
        "subs": {
          "br": "5 falhas → OPEN"
        },
        "metrics": [
          {
            "label": "Falhas seguidas",
            "value": "5 / 5"
          }
        ],
        "flows": [
          "falha"
        ]
      },
      {
        "title": "Open: falhe rápido, nem chame",
        "text": [
          "Enquanto está OPEN, o breaker recusa as chamadas de pagamento em 1 ms sem tocar no provedor. O checkout mostra um <b>fallback</b>: o pedido é salvo como \"pagamento pendente\" e tentado de novo depois. As threads ficam livres e o resto da loja funciona."
        ],
        "subs": {
          "br": "OPEN · recusa em 1 ms",
          "th": "12 / 200 ocupadas"
        },
        "metrics": [
          {
            "label": "Tempo de resposta",
            "value": "1 ms"
          },
          {
            "label": "Threads ocupadas",
            "value": "12 / 200"
          }
        ],
        "flows": [
          "cobrar",
          "falha rápida"
        ]
      },
      {
        "title": "Half-open: mande uma requisição de teste",
        "text": [
          "Depois de 30 s o breaker vai para <b>HALF-OPEN</b> e deixa passar uma única chamada de teste. Todo o resto ainda recebe a falha rápida. Se o teste falhar, o breaker abre por mais 30 s."
        ],
        "subs": {
          "br": "HALF-OPEN · 1 teste",
          "pv": "responde em 300 ms"
        },
        "metrics": [
          {
            "label": "Aberto por",
            "value": "30 s"
          }
        ],
        "flows": [
          "teste",
          "300 ms ok"
        ],
        "callout": "Espere 30 s, depois tente só uma chamada"
      },
      {
        "title": "Saudável de novo: feche o circuito",
        "text": [
          "O teste deu certo, então o breaker fecha e o tráfego volta ao normal. A loja sobreviveu à pane com erros rápidos em vez de um site congelado, e se recuperou sem ninguém mexer em nada."
        ],
        "takeaway": "Closed → open com falhas → half-open após uma pausa → closed quando um teste funciona.",
        "subs": {
          "br": "CLOSED · chamadas passam",
          "th": "15 / 200 ocupadas"
        },
        "metrics": [
          {
            "label": "Provedor",
            "value": "300 ms"
          },
          {
            "label": "Threads ocupadas",
            "value": "15 / 200"
          }
        ],
        "flows": [
          "cobrar",
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Seu serviço de recomendações começa a dar timeout. As páginas de produto esperam por ele e o site inteiro fica lento. O que um circuit breaker nessa chamada faz?",
        "options": [
          "Deixa o serviço de recomendações mais rápido",
          "Faz retry de cada chamada 3 vezes até dar certo",
          "Para de chamá-lo por um tempo e mostra as páginas sem recomendações",
          "Reinicia o serviço de recomendações"
        ],
        "why": "Um breaker não conserta a dependência; ele limita o estrago falhando rápido e deixando você servir um fallback."
      },
      {
        "q": "Por que o breaker deixa passar só UMA requisição no estado half-open?",
        "options": [
          "Para testar a recuperação sem inundar um serviço que pode ainda estar doente",
          "Porque o provedor só aceita uma requisição",
          "Para economizar em chamadas de API",
          "Porque half-open significa metade do tráfego"
        ],
        "why": "Um serviço em dificuldade pode cair de novo com uma onda cheia de tráfego. Uma sonda diz se é seguro reabrir as portas."
      }
    ]
  },
  "idempotency-keys": {
    "title": "Chaves de idempotência tornam retries seguros",
    "summary": "Uma cobrança de $49 dá certo, mas a resposta se perde; o app faz retry, e uma chave garante que o cartão seja cobrado uma vez.",
    "nodes": {
      "app": {
        "label": "App de compras",
        "sub": "num trem"
      },
      "api": {
        "label": "API de pagamentos",
        "sub": "seu servidor"
      },
      "card": {
        "label": "Rede do cartão",
        "sub": "move o dinheiro"
      },
      "ks": {
        "label": "Key store",
        "sub": "chave → resultado salvo"
      },
      "rule": {
        "label": "Mesma chave → mesma resposta",
        "sub": "chaves guardadas por 24 h"
      }
    },
    "edges": {
      "a-p": "pagar $49",
      "p-c": "cobrar",
      "p-k": "chave?"
    },
    "steps": [
      {
        "title": "A cobrança funciona, a resposta se perde",
        "text": [
          "Você toca em \"Pagar $49\" num trem. O servidor cobra o cartão com sucesso, mas o trem entra num túnel e a resposta nunca chega ao celular. O app só vê um <b>timeout</b>.",
          "Pagou ou não? O app não sabe dizer."
        ],
        "metrics": [
          {
            "label": "Cobrado",
            "value": "$49"
          }
        ],
        "flows": [
          "$49",
          "cobrar",
          "ok",
          "perdida"
        ],
        "callout": "A requisição expirou. Tentar de novo?"
      },
      {
        "title": "Um retry às cegas cobra duas vezes",
        "text": [
          "O app faz o sensato e tenta de novo. O servidor vê o que parece um pagamento novinho e cobra o cartão outra vez. O cliente paga $98 por um pedido e liga para o suporte."
        ],
        "takeaway": "Redes falham depois que o trabalho foi feito, então retries são inevitáveis.",
        "metrics": [
          {
            "label": "Cobrado",
            "value": "$98"
          }
        ],
        "flows": [
          "retry $49",
          "cobrar"
        ]
      },
      {
        "title": "Mande uma chave com a requisição",
        "text": [
          "A correção: quando você toca em Pagar, o app gera uma <b>chave de idempotência</b> aleatória para esta compra e a manda em toda tentativa. O servidor procura a chave primeiro. Chave nova: cobra o cartão e salva o resultado sob essa chave."
        ],
        "subs": {
          "ks": "7f3a → cobrado $49"
        },
        "metrics": [
          {
            "label": "Cobrado",
            "value": "$49"
          }
        ],
        "flows": [
          "chave 7f3a",
          "nova?",
          "cobrar",
          "salvar"
        ],
        "callout": "Idempotency-Key: 7f3a…"
      },
      {
        "title": "O retry acha a chave",
        "text": [
          "A resposta se perde de novo, então o app tenta outra vez com a mesma chave. O servidor acha 7f3a no store e devolve a resposta salva. Ele nunca chama a rede do cartão, então o cliente continua pagando $49 uma vez."
        ],
        "takeaway": "Mesma chave, mesmo resultado: um retry vira um replay inofensivo.",
        "metrics": [
          {
            "label": "Cobrado",
            "value": "$49"
          },
          {
            "label": "Chamadas ao cartão",
            "value": "1"
          }
        ],
        "flows": [
          "retry 7f3a",
          "busca",
          "achou",
          "pago $49"
        ]
      },
      {
        "title": "Faça retry à vontade",
        "text": [
          "Agora o app pode tentar de novo quantas vezes quiser. As chaves vivem 24 horas, o bastante para qualquer retry. Uma operação que dá o mesmo resultado não importa quantas vezes rode é <b>idempotente</b>."
        ],
        "metrics": [
          {
            "label": "Retries",
            "value": "3"
          },
          {
            "label": "Cobrado",
            "value": "$49"
          }
        ],
        "flows": [
          "retry",
          "pago $49"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Onde a chave de idempotência deve ser criada?",
        "options": [
          "No servidor, para cada requisição que recebe",
          "No cliente, uma vez por ação do usuário, reusada em todo retry",
          "No cliente, nova a cada retry",
          "Pela rede do cartão"
        ],
        "why": "A chave precisa identificar a intenção (\"esta compra\"), então o cliente a cria uma vez e manda a mesma em todo retry."
      },
      {
        "q": "Que requisição já é idempotente sem nenhuma chave?",
        "options": [
          "POST /charge amount=49",
          "PUT /users/42/email = \"a@b.com\"",
          "POST /orders",
          "POST /counter/increment"
        ],
        "why": "Definir um valor para a mesma coisa duas vezes deixa o mesmo estado. Criar, cobrar ou incrementar muda o estado a cada chamada."
      }
    ]
  }
});
