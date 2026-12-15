// Português (Brasil): lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "polling-vs-push": {
    "title": "Polling, long polling e WebSockets",
    "summary": "Um app de chat precisa mostrar a mensagem do Ben no celular da Ana; compare perguntar a cada 2 s, esperar na linha e manter um socket aberto.",
    "nodes": {
      "ana": {
        "label": "Celular da Ana",
        "sub": "chat aberto"
      },
      "srv": {
        "label": "Servidor de chat",
        "sub": "guarda as mensagens novas"
      },
      "ben": {
        "label": "Ben",
        "sub": "escreve \"tô indo\""
      },
      "pick": {
        "label": "Qual escolher?",
        "sub": "raro: poll · feeds: SSE · chat: WebSocket"
      }
    },
    "edges": {
      "b-s": "envia",
      "ask": "alguma novidade?",
      "ans": "nada",
      "ws": "WebSocket"
    },
    "steps": [
      {
        "title": "O servidor sabe, o celular não",
        "text": [
          "Ben manda \"tô indo\" para a Ana. A mensagem chega ao servidor de chat. O celular da Ana ainda não faz ideia.",
          "HTTP puro só deixa o cliente perguntar. Então como uma novidade vai do servidor ao cliente? Esse é o problema do <b>push</b>."
        ],
        "metrics": [
          {
            "label": "Usuários online",
            "value": "1M"
          }
        ],
        "flows": [
          "msg"
        ]
      },
      {
        "title": "Polling: pergunte a cada 2 segundos",
        "text": [
          "Com <b>polling</b>, o celular pergunta \"algo novo?\" a cada 2 s. Quase toda resposta é \"nada\".",
          "São 30 requisições por minuto por usuário, cada uma com headers HTTP completos, e uma mensagem ainda espera até 2 s para ser vista."
        ],
        "takeaway": "Polling é simples e desperdiça.",
        "metrics": [
          {
            "label": "Requisições / min",
            "value": "30"
          },
          {
            "label": "Vazias",
            "value": "29 de 30"
          },
          {
            "label": "Atraso",
            "value": "≤ 2 s"
          }
        ],
        "flows": [
          "GET",
          "vazio"
        ]
      },
      {
        "title": "Long polling: pergunte e espere",
        "text": [
          "Com <b>long polling</b>, o servidor segura a requisição aberta até chegar uma mensagem ou passarem 30 s. A mensagem do Ben sai na hora, e o celular pergunta de novo.",
          "Bem menos respostas vazias, mas cada mensagem ainda custa uma requisição nova."
        ],
        "labels": {
          "ask": "segura ≤ 30 s",
          "ans": "msg"
        },
        "metrics": [
          {
            "label": "Requisições / min",
            "value": "≈ 2"
          },
          {
            "label": "Atraso",
            "value": "≈ 0 s"
          }
        ],
        "flows": [
          "GET (segura)",
          "msg",
          "msg"
        ]
      },
      {
        "title": "WebSocket: uma linha, sempre aberta",
        "text": [
          "Um <b>WebSocket</b> transforma uma conexão HTTP num canal de mão dupla que fica aberto. Qualquer lado pode mandar um frame pequeno a qualquer hora.",
          "A mensagem do Ben é empurrada para a Ana no instante em que chega, sem requisição nenhuma."
        ],
        "takeaway": "Push significa que a conexão já está lá.",
        "metrics": [
          {
            "label": "Requisições / min",
            "value": "0"
          },
          {
            "label": "Conexões",
            "value": "1"
          },
          {
            "label": "Atraso",
            "value": "< 100 ms"
          }
        ],
        "flows": [
          "msg",
          "tô indo"
        ]
      },
      {
        "title": "O custo vai para as conexões abertas",
        "text": [
          "Nada é de graça: 1M usuários online significa 1M sockets abertos. Cada um ocupa memória num servidor, e esses servidores precisam sobreviver a deploys e tempestades de reconexão.",
          "Os times rodam <b>gateways de conexão</b> dedicados, uns 50 mil sockets por máquina."
        ],
        "subs": {
          "srv": "1M sockets, 20 máquinas"
        },
        "metrics": [
          {
            "label": "Sockets abertos",
            "value": "1M"
          },
          {
            "label": "Máquinas gateway",
            "value": "20"
          }
        ],
        "flows": [
          "ping"
        ]
      },
      {
        "title": "Escolha pela frequência das novidades",
        "text": [
          "Atualizações a cada poucos minutos: polling resolve. Só do servidor para o cliente, como um placar ao vivo: <b>Server-Sent Events</b> (SSE) sobre HTTP comum. Mão dupla e falante, como chat ou jogos: WebSocket.",
          "Long polling continua sendo o plano B quando nada mais passa."
        ],
        "takeaway": "Combine o canal com o tráfego, não com a moda.",
        "flows": [
          "digitando…",
          "visto"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um dashboard de ações mostra preços que mudam a cada segundo; os usuários nunca mandam nada de volta. Que canal combina melhor?",
        "options": [
          "Polling a cada 30 s",
          "Server-Sent Events",
          "Um WebSocket por aba mais polling de reserva",
          "Notificações por email"
        ],
        "why": "As atualizações vão num só sentido, do servidor ao cliente. SSE as transmite sobre HTTP comum, mais simples que um socket de mão dupla."
      },
      {
        "q": "100.000 usuários fazem polling a cada 2 s. Mais ou menos quantas requisições por segundo chegam aos servidores?",
        "options": [
          "2.000",
          "50.000",
          "200.000",
          "100.000"
        ],
        "why": "Cada usuário manda 0,5 requisição por segundo, então 100.000 × 0,5 = 50.000 por segundo, a maioria vazia."
      }
    ]
  },
  "fan-out": {
    "title": "Fan-out na escrita vs na leitura",
    "summary": "Monte o feed de cada seguidor quando o post é escrito, ou quando o feed é lido; um usuário com 200 seguidores e uma celebridade com 30M precisam de respostas diferentes.",
    "nodes": {
      "mia": {
        "label": "Sara",
        "sub": "200 seguidores"
      },
      "star": {
        "label": "Pop star",
        "sub": "30M seguidores"
      },
      "post": {
        "label": "Serviço de posts",
        "sub": "salva, depois espalha"
      },
      "feeds": {
        "label": "Cache de feeds",
        "sub": "uma lista por usuário"
      },
      "posts": {
        "label": "Tabela de posts",
        "sub": "cada post, uma vez"
      },
      "leo": {
        "label": "Leo",
        "sub": "segue 300"
      }
    },
    "edges": {
      "m-p": "post",
      "p-f": "põe id",
      "p-d": "guarda",
      "f-l": "feed",
      "s-p": "post",
      "d-l": "junta na leitura"
    },
    "steps": [
      {
        "title": "Um feed precisa abrir rápido",
        "text": [
          "Leo segue 300 contas. Quando ele abre o app, o feed deve aparecer em menos de 200 ms, com os posts mais novos primeiro.",
          "Sara, uma das pessoas que ele segue, acabou de postar uma foto. Todo post é salvo uma vez na tabela de posts."
        ],
        "metrics": [
          {
            "label": "Meta do feed",
            "value": "< 200 ms"
          },
          {
            "label": "Leo segue",
            "value": "300"
          }
        ],
        "flows": [
          "foto",
          "foto"
        ]
      },
      {
        "title": "Fan-out na escrita",
        "text": [
          "Com <b>fan-out on write</b>, o serviço de posts põe o id do post novo na lista de feed de cada um dos 200 seguidores da Sara, na hora.",
          "É trabalho extra na escrita, feito uma vez, em segundo plano."
        ],
        "subs": {
          "feeds": "id da Sara em 200 listas"
        },
        "metrics": [
          {
            "label": "Escritas por post",
            "value": "200"
          }
        ],
        "flows": [
          "foto",
          "id"
        ]
      },
      {
        "title": "Ler é uma busca só",
        "text": [
          "Quando Leo abre o app, o feed dele já está montado. O servidor lê uma lista do cache e devolve.",
          "Leituras acontecem muito mais do que posts, então levar o trabalho para a escrita compensa."
        ],
        "takeaway": "Pré-calcule o que é lido com frequência.",
        "metrics": [
          {
            "label": "Carregar feed",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "top 50"
        ]
      },
      {
        "title": "Aí uma celebridade posta",
        "text": [
          "Uma pop star com 30M seguidores posta. Fan-out na escrita agora significa 30M atualizações de lista para um post.",
          "Isso leva minutos, inunda o cache, e os fãs que a seguem veem atrasado. Esse é o <b>problema da celebridade</b>."
        ],
        "subs": {
          "feeds": "30M listas a atualizar"
        },
        "metrics": [
          {
            "label": "Escritas por post",
            "value": "30M"
          },
          {
            "label": "Último fã vê em",
            "value": "≈ 4 min"
          }
        ],
        "flows": [
          "post",
          "id"
        ]
      },
      {
        "title": "Fan-out na leitura para poucos",
        "text": [
          "Para contas acima de um limite, digamos 100 mil seguidores, pule o fan-out. O post é guardado uma vez.",
          "Quando Leo abre o feed, o servidor busca os posts recentes das poucas celebridades que ele segue e os junta. Isso é <b>fan-out on read</b>."
        ],
        "subs": {
          "feeds": "só usuários normais"
        },
        "metrics": [
          {
            "label": "Escritas por post",
            "value": "1"
          },
          {
            "label": "Leitura extra",
            "value": "+15 ms"
          }
        ],
        "flows": [
          "post",
          "post",
          "3 stars"
        ]
      },
      {
        "title": "O feed híbrido",
        "text": [
          "O feed do Leo agora é a lista pré-calculada dele mais uma pequena junção de posts de celebridades na leitura. Usuários normais têm leituras baratas; celebridades têm escritas baratas.",
          "Esse <b>híbrido</b> é o que as grandes redes sociais realmente rodam."
        ],
        "takeaway": "Push para a maioria, pull para os poucos famosos.",
        "metrics": [
          {
            "label": "Carregar feed",
            "value": "≈ 20 ms"
          }
        ],
        "flows": [
          "lista",
          "stars"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um app de chat de equipe: cada canal tem no máximo 50 membros e as mensagens são lidas muitas vezes. Que abordagem combina?",
        "options": [
          "Fan-out na leitura para todo canal",
          "Fan-out na escrita na lista de cada membro",
          "Híbrido com limite de celebridade",
          "Sem feed: os membros fazem polling no banco"
        ],
        "why": "Públicos pequenos e limitados deixam o fan-out na escrita barato, e toda leitura vira uma busca só."
      },
      {
        "q": "Por que posts de celebridades usam fan-out na leitura?",
        "options": [
          "Celebridades postam mais que os outros",
          "Um post dispararia milhões de escritas de feed",
          "Os seguidores delas são quase todos inativos",
          "Os posts delas são maiores"
        ],
        "why": "O custo na escrita cresce com o número de seguidores. Acima de um limite, é mais barato juntar os posts delas quando um seguidor lê."
      }
    ]
  }
});
