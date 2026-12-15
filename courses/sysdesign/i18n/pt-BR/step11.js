// Português (Brasil): lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-tinyurl": {
    "title": "Projete o TinyURL",
    "summary": "Monte um encurtador de links para 100M links novos por mês: IDs em base62, um key-value store, um cache e o redirect certo.",
    "nodes": {
      "user": {
        "label": "Navegador",
        "sub": "cola uma URL longa"
      },
      "api": {
        "label": "Serviço de URL",
        "sub": "stateless, 6 máquinas"
      },
      "est": {
        "label": "Conta de guardanapo",
        "sub": "≈ 40 escritas/s · ≈ 4.000 leituras/s"
      },
      "ids": {
        "label": "Serviço de IDs",
        "sub": "blocos de 1.000 IDs"
      },
      "kv": {
        "label": "Key-value store",
        "sub": "código → URL longa"
      },
      "cache": {
        "label": "Cache",
        "sub": "códigos quentes"
      }
    },
    "edges": {
      "u-a": "URL longa",
      "a-u": "URL curta",
      "i-a": "faixa de IDs",
      "a-k": "put",
      "a-c": "get"
    },
    "steps": [
      {
        "title": "Requisitos e números primeiro",
        "text": [
          "Os usuários colam uma URL longa e recebem uma curta; quem clica é redirecionado. Espere 100M links novos por mês e 100 cliques por link criado.",
          "São cerca de 40 escritas e 4.000 leituras por segundo. Um sistema <b>read-heavy</b>: otimize o redirect."
        ],
        "metrics": [
          {
            "label": "Links novos",
            "value": "100M / mês"
          },
          {
            "label": "Leitura : escrita",
            "value": "100 : 1"
          }
        ],
        "flows": [
          "URL longa"
        ]
      },
      {
        "title": "Um código curto a partir de um contador",
        "text": [
          "Pegue um número único e escreva em <b>base62</b> (0–9, a–z, A–Z). Sete caracteres dão 62⁷ ≈ 3,5 trilhões de códigos, o bastante para 2.900 anos nesse ritmo.",
          "Um serviço de IDs dá a cada servidor um bloco de 1.000 números, então os servidores nunca colidem e raramente pedem mais."
        ],
        "takeaway": "Contador + base62: curto, único, sem checar colisões.",
        "subs": {
          "ids": "próximo: 125.000.002.000"
        },
        "metrics": [
          {
            "label": "Espaço de códigos",
            "value": "3,5 trilhões"
          }
        ],
        "flows": [
          "1.000 IDs"
        ],
        "callout": "125.000.001.234 → \"2crtgwa\""
      },
      {
        "title": "Guarde código → URL num key-value store",
        "text": [
          "Cada link é uma busca por chave, sem joins. Um <b>key-value store</b> como DynamoDB ou Cassandra combina e faz sharding fácil pelo código.",
          "A ~500 bytes por linha, um ano de links dá cerca de 600 GB."
        ],
        "metrics": [
          {
            "label": "Armazenamento / ano",
            "value": "≈ 600 GB"
          }
        ],
        "flows": [
          "2crtgwa",
          "tiny.ly/2crtgwa"
        ]
      },
      {
        "title": "O redirect: 301 ou 302",
        "text": [
          "Um clique manda <code>GET /2crtgwa</code>. O serviço busca a URL e responde com um redirect.",
          "Um <b>301</b> (permanente) é cacheado pelos navegadores, poupando carga mas escondendo cliques repetidos. Um <b>302</b> (temporário) traz todo clique de volta, o que você quer para analytics de cliques."
        ],
        "subs": {
          "user": "clica no link"
        },
        "labels": {
          "u-a": "clique",
          "a-u": "redirect",
          "a-k": "get"
        },
        "metrics": [
          {
            "label": "Leituras",
            "value": "4.000 / s"
          }
        ],
        "flows": [
          "GET /2crtgwa",
          "get",
          "302"
        ]
      },
      {
        "title": "Cacheie os links quentes",
        "text": [
          "Poucos links levam a maioria dos cliques: um post viral pode ter milhões em uma hora. Um <b>cache</b> como Redis na frente do store os responde da memória.",
          "Olhe o cache primeiro; num miss, leia o store e preencha o cache."
        ],
        "subs": {
          "cache": "20% códigos, 90% hits"
        },
        "metrics": [
          {
            "label": "Hit rate do cache",
            "value": "90%"
          },
          {
            "label": "Redirect",
            "value": "≈ 5 ms"
          }
        ],
        "flows": [
          "hit",
          "miss"
        ]
      },
      {
        "title": "O design inteiro",
        "text": [
          "IDs de contador em base62, um key-value store, um cache para códigos quentes e um 302 para analytics. Cada peça escala sozinha.",
          "Na entrevista, diga os números em voz alta: eles justificam cada escolha."
        ],
        "takeaway": "Estime primeiro; um sistema read-heavy vive ou morre pelo cache.",
        "flows": [
          "clique",
          "hit",
          "302"
        ]
      }
    ],
    "quiz": [
      {
        "q": "O marketing quer contar cada clique em cada link curto. Que status de redirect o serviço deve devolver?",
        "options": [
          "301, para os navegadores cachearem",
          "302, para cada clique chegar ao serviço",
          "200 com o conteúdo da página",
          "404 até o link ser verificado"
        ],
        "why": "Um 301 fica guardado no navegador, então cliques repetidos nunca chegam a você. Um 302 não é cacheado assim, então você vê todo clique."
      },
      {
        "q": "Por que dar a cada servidor de URL um bloco de IDs em vez de pedir ao serviço de IDs a cada link novo?",
        "options": [
          "Blocos deixam os códigos mais curtos",
          "Remove uma chamada de rede por link e mantém os IDs únicos",
          "Deixa dois servidores reusarem o mesmo ID com segurança",
          "Blocos são exigidos pelo base62"
        ],
        "why": "Uma requisição compra 1.000 números únicos. Os servidores trabalham localmente e nunca colidem, mesmo que alguns números se percam numa queda."
      }
    ]
  },
  "design-chat": {
    "title": "Projete um app de chat",
    "summary": "Ana manda uma mensagem ao Ben enquanto ele está offline: gateways, um store de mensagens, presença, push notifications e confirmações.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "celular, online"
      },
      "gwa": {
        "label": "Gateway A",
        "sub": "socket da Ana"
      },
      "chat": {
        "label": "Serviço de chat",
        "sub": "ordena e guarda"
      },
      "store": {
        "label": "Store de mensagens",
        "sub": "por conversa"
      },
      "pres": {
        "label": "Presença",
        "sub": "usuário → gateway"
      },
      "ben": {
        "label": "Ben",
        "sub": "celular, offline"
      },
      "push": {
        "label": "Serviço de push",
        "sub": "APNs / FCM"
      },
      "gwb": {
        "label": "Gateway B",
        "sub": "socket do Ben"
      }
    },
    "edges": {
      "a-g": "WebSocket",
      "g-c": "envia",
      "c-s": "anexa",
      "c-p": "cadê o Ben?",
      "c-n": "notifica",
      "n-b": "banner",
      "c-g": "entrega",
      "g-b": "WebSocket"
    },
    "steps": [
      {
        "title": "Todo celular mantém um socket aberto",
        "text": [
          "O app da Ana abre um WebSocket com um <b>gateway</b>, um servidor cujo único trabalho é segurar conexões. Com 50M usuários online e ~50 mil sockets por máquina, são cerca de 1.000 gateways.",
          "Ana digita \"Jantar às 8?\" e manda."
        ],
        "metrics": [
          {
            "label": "Online",
            "value": "50M"
          },
          {
            "label": "Gateways",
            "value": "≈ 1.000"
          }
        ],
        "flows": [
          "Jantar às 8?",
          "msg"
        ]
      },
      {
        "title": "Guarde antes de qualquer coisa",
        "text": [
          "O serviço de chat dá à mensagem um <b>número de sequência</b> dentro da conversa e a anexa ao store de mensagens, particionado pelo id da conversa.",
          "Só então a Ana vê um tique: enviada. A mensagem não pode mais se perder."
        ],
        "subs": {
          "store": "Ana–Ben: seq 812"
        },
        "metrics": [
          {
            "label": "Mensagens / dia",
            "value": "20B"
          }
        ],
        "flows": [
          "seq 812",
          "✓ enviada",
          "✓"
        ]
      },
      {
        "title": "Onde o Ben está agora?",
        "text": [
          "O serviço de <b>presença</b> mantém um mapa de cada usuário para o gateway que segura o socket dele, atualizado por heartbeats a cada 30 s.",
          "Para o Ben ele diz: sem socket, visto por último às 9:41."
        ],
        "subs": {
          "pres": "Ben: ausente desde 9:41"
        },
        "flows": [
          "Ben?",
          "offline"
        ]
      },
      {
        "title": "Offline: notifique, não descarte",
        "text": [
          "A mensagem espera no store como não entregue. O serviço de chat pede ao <b>serviço de push</b> da Apple ou do Google para mostrar um banner no celular do Ben.",
          "O push é só um cutucão; o store é a fonte da verdade."
        ],
        "takeaway": "Guarde primeiro, push depois.",
        "flows": [
          "notifica",
          "Ana: Jantar…"
        ]
      },
      {
        "title": "Ben fica online e sincroniza",
        "text": [
          "Ben abre o app. O celular dele se conecta ao gateway B e informa o último número de sequência que tem: 811.",
          "O serviço de chat manda tudo depois de 811 a partir do store, e a Ana ganha um segundo tique: <b>entregue</b>."
        ],
        "subs": {
          "ben": "celular, online",
          "pres": "Ben: gateway B"
        },
        "flows": [
          "desde 811",
          "seq 812",
          "seq 812",
          "✓✓"
        ]
      },
      {
        "title": "As confirmações de leitura voltam",
        "text": [
          "Quando Ben abre a conversa, o app dele manda uma <b>confirmação de leitura</b>: \"lido até 812\". Ela faz o mesmo caminho ao contrário e os tiques da Ana ficam azuis.",
          "Confirmações também são mensagens pequenas, guardadas e entregues do mesmo jeito."
        ],
        "subs": {
          "ana": "vê ✓✓ lida"
        },
        "flows": [
          "lido 812",
          "lido",
          "lido",
          "lido"
        ]
      },
      {
        "title": "O design inteiro",
        "text": [
          "Gateways seguram sockets, o serviço de chat ordena e guarda, a presença sabe quem está onde, o push acorda celulares offline, e os números de sequência deixam qualquer aparelho se atualizar.",
          "Cada parte escala sozinha: gateways por conexões, o store por conversas."
        ],
        "takeaway": "Store durável + números de sequência = nada perdido, nada fora de ordem.",
        "flows": [
          "msg",
          "msg",
          "msg",
          "msg"
        ]
      }
    ],
    "quiz": [
      {
        "q": "O celular do Ben ficou offline um dia. Como ele recebe todas as mensagens perdidas em ordem?",
        "options": [
          "O serviço de push reenvia todas as notificações",
          "Ele manda seu último número de sequência e busca tudo depois dele no store",
          "O gateway B guardou as mensagens em memória",
          "O celular da Ana as reenvia quando o Ben fica online"
        ],
        "why": "Números de sequência por conversa transformam a atualização em \"me dê tudo depois de N\" a partir do store durável."
      },
      {
        "q": "Quando a Ana deve ver o tique único de \"enviada\"?",
        "options": [
          "Quando o celular dela entrega a mensagem ao gateway",
          "Depois que a mensagem é gravada no store de mensagens",
          "Quando o celular do Ben a recebe",
          "Quando a push notification aparece"
        ],
        "why": "Enviada significa durável: quando está no store, sobrevive a quedas e será entregue. Entregue e lida vêm depois."
      }
    ]
  },
  "design-news-feed": {
    "title": "Projete um news feed",
    "summary": "Sara posta uma foto e seus 300 seguidores a veem em segundos: serviço de posts, fila, workers de fan-out, cache de feeds e ranking.",
    "nodes": {
      "sara": {
        "label": "Sara",
        "sub": "300 seguidores"
      },
      "post": {
        "label": "Serviço de posts",
        "sub": "salva a linha do post"
      },
      "blob": {
        "label": "Object storage",
        "sub": "foto + CDN"
      },
      "queue": {
        "label": "Fila",
        "sub": "eventos de post novo"
      },
      "work": {
        "label": "Workers de fan-out",
        "sub": "buscam seguidores"
      },
      "cache": {
        "label": "Cache de feeds",
        "sub": "ids de posts por usuário"
      },
      "feed": {
        "label": "Serviço de feed",
        "sub": "lê, ranqueia"
      },
      "leo": {
        "label": "Leo",
        "sub": "um seguidor"
      }
    },
    "edges": {
      "s-p": "foto",
      "p-b": "upload",
      "p-q": "post novo",
      "q-w": "evento",
      "w-c": "põe id",
      "c-f": "ids",
      "f-l": "feed"
    },
    "steps": [
      {
        "title": "Sara posta uma foto",
        "text": [
          "Sara compartilha uma foto de 3 MB com legenda. Seus 300 seguidores, Leo entre eles, devem vê-la no feed em poucos segundos.",
          "O <b>serviço de posts</b> salva o post: autora, legenda, horário. Comece por aí e cresça o design uma peça por vez."
        ],
        "metrics": [
          {
            "label": "Seguidores",
            "value": "300"
          },
          {
            "label": "Meta",
            "value": "< 5 s"
          }
        ],
        "flows": [
          "post"
        ]
      },
      {
        "title": "Fotos vão para object storage",
        "text": [
          "A imagem de 3 MB não pertence ao banco. Ela vai para um <b>object storage</b> como o S3, servida por uma CDN; a linha do post guarda só a URL.",
          "O banco fica pequeno e rápido, e a imagem carrega de um servidor perto de cada leitor."
        ],
        "subs": {
          "post": "legenda + URL da foto"
        },
        "metrics": [
          {
            "label": "Linha do post",
            "value": "≈ 1 KB"
          }
        ],
        "flows": [
          "3 MB"
        ]
      },
      {
        "title": "Responda à Sara agora, espalhe depois",
        "text": [
          "Atualizar 300 feeds antes de responder faria a Sara esperar. Em vez disso, o serviço de posts põe um evento \"post novo\" numa <b>fila</b> e responde na hora.",
          "Sara vê \"Publicado\" em 80 ms; a parte lenta acontece em segundo plano."
        ],
        "takeaway": "Faça o mínimo na requisição; enfileire o resto.",
        "metrics": [
          {
            "label": "Sara espera",
            "value": "80 ms"
          }
        ],
        "flows": [
          "post 9001",
          "Publicado"
        ]
      },
      {
        "title": "Os workers acham os seguidores",
        "text": [
          "Os <b>workers de fan-out</b> puxam eventos da fila. Para o post 9001, eles carregam a lista de seguidores da Sara do grafo social: 300 ids de usuário.",
          "Adicione mais workers quando a fila crescer; cada evento é independente."
        ],
        "subs": {
          "work": "300 ids de seguidores"
        },
        "flows": [
          "post 9001"
        ]
      },
      {
        "title": "Empurre para cada feed",
        "text": [
          "Os workers põem o id 9001 no início da lista de cada seguidor no <b>cache de feeds</b>, uma lista do Redis por usuário limitada aos 800 ids mais novos.",
          "Trezentas escritas pequenas levam cerca de 2 segundos no total."
        ],
        "subs": {
          "cache": "Leo: [9001, 8996, …]"
        },
        "metrics": [
          {
            "label": "Escritas",
            "value": "300"
          },
          {
            "label": "Em todos os feeds",
            "value": "≈ 2 s"
          }
        ],
        "flows": [
          "9001"
        ]
      },
      {
        "title": "Leo abre o app: leia e ranqueie",
        "text": [
          "O <b>serviço de feed</b> lê a lista de ids do Leo, carrega esses posts e as URLs das fotos e depois os ranqueia: recentes, amigos próximos, com chance de engajar.",
          "A foto da Sara cai perto do topo do feed do Leo."
        ],
        "subs": {
          "leo": "vê a foto"
        },
        "metrics": [
          {
            "label": "Carregar feed",
            "value": "≈ 60 ms"
          }
        ],
        "flows": [
          "GET /feed",
          "50 ids",
          "ranqueado"
        ]
      },
      {
        "title": "O design inteiro",
        "text": [
          "Caminho de escrita: serviço de posts, object storage, fila, workers de fan-out, cache de feeds. Caminho de leitura: cache de feeds, serviço de feed, ranking.",
          "Cada caminho escala sozinho, e as celebridades passam para junção na leitura, como na lição de fan-out."
        ],
        "takeaway": "Divida o feed num caminho de escrita e num de leitura; uma fila os une.",
        "flows": [
          "evento",
          "evento",
          "id",
          "ids",
          "feed"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Os workers de fan-out ficam 10 minutos atrasados durante um grande evento. Qual a primeira coisa a fazer?",
        "options": [
          "Fazer o serviço de posts atualizar os feeds ele mesmo",
          "Adicionar mais workers de fan-out lendo a fila",
          "Descartar o cache de feeds e consultar o banco na leitura",
          "Impedir os usuários de postar fotos"
        ],
        "why": "A fila absorve rajadas e os eventos são independentes, então mais consumers a esvaziam mais rápido sem tocar no caminho do post."
      },
      {
        "q": "Por que a linha do post guarda a URL da foto em vez da imagem?",
        "options": [
          "Bancos não guardam dados binários",
          "Blobs grandes incham o banco; object storage mais uma CDN os servem mais barato e mais perto",
          "URLs são criptografadas",
          "Imagens quebrariam o ranking"
        ],
        "why": "Mantenha o banco pequeno e quente. Bytes em volume pertencem ao object storage, cacheados na borda por uma CDN."
      }
    ]
  },
  "design-typeahead": {
    "title": "Projete um typeahead",
    "summary": "Digitar \"sys\" precisa devolver 5 sugestões em menos de 50 ms: uma trie com listas top 5 pré-calculadas, um cache e reconstruções de hora em hora a partir dos logs de busca.",
    "nodes": {
      "user": {
        "label": "Caixa de busca",
        "sub": "digitou \"sys\""
      },
      "api": {
        "label": "Serviço de sugestões",
        "sub": "≈ 100k req/s"
      },
      "c1": {
        "label": "s"
      },
      "c2": {
        "label": "sy"
      },
      "c3": {
        "label": "sys"
      },
      "cache": {
        "label": "Cache",
        "sub": "prefixos quentes"
      },
      "logs": {
        "label": "Logs de busca",
        "sub": "cada busca"
      },
      "build": {
        "label": "Builder da trie",
        "sub": "batch, de hora em hora"
      }
    },
    "edges": {
      "u-a": "tecla",
      "1-2": "y",
      "2-3": "s",
      "a-c": "get \"sys\"",
      "a-l": "buscou",
      "l-b": "contagens",
      "b-t": "trie nova"
    },
    "groups": {
      "trie": "trie em memória"
    },
    "steps": [
      {
        "title": "Cinco sugestões por tecla",
        "text": [
          "Cada tecla manda o prefixo atual. Digitar \"sys\" precisa mostrar 5 sugestões em menos de 50 ms, senão parece travado.",
          "No pico são cerca de <b>100 mil requisições por segundo</b>, quase todas leituras. As escritas (novas buscas populares) podem atrasar uma hora."
        ],
        "metrics": [
          {
            "label": "Orçamento",
            "value": "< 50 ms"
          },
          {
            "label": "Pico",
            "value": "100k req/s"
          }
        ],
        "flows": [
          "s",
          "sy",
          "sys"
        ]
      },
      {
        "title": "Uma trie: um nó por prefixo",
        "text": [
          "Uma <b>trie</b> guarda strings pelos seus caracteres: da raiz siga \"s\", depois \"y\", depois \"s\". Cada nó representa um prefixo.",
          "Percorrer três caracteres leva três passos, não importa quantos milhões de buscas estejam guardadas."
        ],
        "flows": [
          "s",
          "y",
          "s"
        ]
      },
      {
        "title": "Guarde a resposta no nó",
        "text": [
          "Buscar a subárvore inteira sob \"sys\" seria lento. Em vez disso, cada nó guarda seus <b>top 5</b> complementos mais populares, calculados antes.",
          "Responder agora é: ande até o nó, devolva a lista."
        ],
        "takeaway": "Pré-calcule a resposta; não busque na hora da requisição.",
        "metrics": [
          {
            "label": "Busca",
            "value": "≈ 1 ms"
          }
        ],
        "flows": [
          "top 5"
        ],
        "callout": "system design · sysadmin · system of a down · sys32 · systemctl"
      },
      {
        "title": "Cacheie os prefixos quentes",
        "text": [
          "Prefixos curtos como \"s\" ou \"sys\" são digitados por milhões de pessoas. Um <b>cache</b> na frente os responde sem tocar na trie, e os navegadores podem guardar um resultado por uma hora.",
          "A trie em si é replicada em muitos servidores."
        ],
        "metrics": [
          {
            "label": "Cache hits",
            "value": "85%"
          },
          {
            "label": "p99",
            "value": "20 ms"
          }
        ],
        "flows": [
          "sys"
        ]
      },
      {
        "title": "Registre o que as pessoas buscam",
        "text": [
          "Cada busca concluída é anexada aos <b>logs de busca</b>. A popularidade vem dessas contagens, não das teclas.",
          "O log é fire-and-forget, então nunca atrasa a resposta."
        ],
        "subs": {
          "logs": "2B buscas / dia"
        },
        "flows": [
          "system design"
        ]
      },
      {
        "title": "Reconstrua em batch, troque de forma atômica",
        "text": [
          "A cada hora um <b>job em batch</b> agrega os logs, reconstrói a trie com listas top 5 frescas, e os servidores trocam para a cópia nova num só passo.",
          "Atualizar contagens ao vivo a cada busca transformaria uma estrutura só de leitura num hotspot de escrita."
        ],
        "metrics": [
          {
            "label": "Frescor",
            "value": "≤ 1 h"
          }
        ],
        "flows": [
          "contagens",
          "trie v2"
        ]
      },
      {
        "title": "O design inteiro",
        "text": [
          "Caminho de leitura: cache, depois uma trie em memória cujos nós guardam listas top 5 pré-calculadas. Caminho de escrita: logs, agregação por hora, reconstrução e troca.",
          "Leituras rápidas são compradas com sugestões um pouco desatualizadas, uma boa troca aqui."
        ],
        "takeaway": "Typeahead = respostas pré-calculadas, servidas da memória, atualizadas em batch.",
        "flows": [
          "sys",
          "hit",
          "top 5"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um termo de notícia urgente começa a bombar. Com reconstruções de hora em hora, quando ele aparece nas sugestões?",
        "options": [
          "Na próxima tecla",
          "Depois da próxima reconstrução, até uma hora depois",
          "Nunca, tries não mudam",
          "Só depois de limpar o cache na mão"
        ],
        "why": "Atualizações em batch trocam frescor por leituras rápidas e simples. Times que precisam de minutos adicionam uma pequena camada em tempo real para termos em alta."
      },
      {
        "q": "Por que guardar os top 5 complementos em cada nó da trie?",
        "options": [
          "Para economizar memória",
          "Para uma requisição nunca precisar varrer a subárvore sob o prefixo",
          "Porque tries só comportam 5 filhos",
          "Para deixar as reconstruções mais rápidas"
        ],
        "why": "Varrer todos os complementos de um prefixo curto pode tocar milhões de nós. Uma lista pré-calculada faz de cada requisição uma caminhada curta mais uma leitura."
      }
    ]
  }
});
