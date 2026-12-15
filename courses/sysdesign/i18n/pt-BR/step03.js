// Português (Brasil): lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "db-index": {
    "title": "Um índice troca um scan por uma busca",
    "summary": "Achar um usuário pelo email entre 50 milhões de linhas leva 8 segundos com scan e 3 ms com índice, ao preço de escritas um pouco mais lentas.",
    "nodes": {
      "app": {
        "label": "Serviço de login",
        "sub": "busca ana@y.com"
      },
      "t1": {
        "label": "#1 · bo@x.com"
      },
      "t2": {
        "label": "#2 · ana@y.com"
      },
      "t3": {
        "label": "#3 · cy@z.com"
      },
      "t4": {
        "label": "… mais 49.999.996 …"
      },
      "t5": {
        "label": "#50M · zoe@q.com"
      },
      "ix": {
        "label": "Índice de email",
        "sub": "ordenado: ana, bo, cy…",
        "tag": "b-tree"
      }
    },
    "edges": {
      "a-t1": "WHERE email = ?",
      "a-ix": "busca",
      "ix-t2": "linha #2"
    },
    "groups": {
      "tbl": "tabela users · 50M linhas"
    },
    "steps": [
      {
        "title": "Ache um usuário entre 50 milhões",
        "text": [
          "Todo login roda <code>SELECT * FROM users WHERE email = ?</code>. A tabela tem 50 milhões de linhas, guardadas na ordem de cadastro, não por email.",
          "O banco não faz ideia de onde está <b>ana@y.com</b>."
        ],
        "metrics": [
          {
            "label": "Linhas",
            "value": "50M"
          },
          {
            "label": "Logins",
            "value": "300 / s"
          }
        ],
        "flows": [
          "ana@y.com?"
        ]
      },
      {
        "title": "Sem ajuda: leia cada linha",
        "text": [
          "Então ele lê a linha 1, a 2, a 3… até o fim, porque pode haver um segundo resultado. Isso é um <b>full table scan</b>.",
          "Leva cerca de 8 segundos e deixa o disco ocupado para todo mundo."
        ],
        "metrics": [
          {
            "label": "Linhas lidas",
            "value": "50M"
          },
          {
            "label": "Tempo",
            "value": "~8 s"
          }
        ],
        "flows": [
          null,
          null,
          null,
          "ainda lendo"
        ]
      },
      {
        "title": "Monte uma cópia ordenada de uma coluna",
        "text": [
          "Um <b>índice</b> em <code>email</code> guarda todos os emails em ordem, cada um com o número da sua linha. Como o índice no fim de um livro.",
          "Dados ordenados podem ser buscados dividindo ao meio: 50M entradas precisam só de uns 26 passos."
        ],
        "metrics": [
          {
            "label": "Passos p/ achar",
            "value": "~26"
          }
        ],
        "flows": [
          "ana@y.com?"
        ],
        "callout": "ana → #2 · bo → #1 · cy → #3 …"
      },
      {
        "title": "Pule direto para a linha",
        "text": [
          "A entrada do índice guarda um <b>ponteiro</b> para a linha #2. O banco lê essa linha e nada mais.",
          "Mesma query, mesmos dados: 3 ms em vez de 8 segundos."
        ],
        "takeaway": "Um índice troca o scan de todas as linhas por uma busca curta mais uma leitura.",
        "metrics": [
          {
            "label": "Linhas lidas",
            "value": "1"
          },
          {
            "label": "Tempo",
            "value": "~3 ms"
          }
        ],
        "flows": [
          "ana@y.com?",
          "#2"
        ]
      },
      {
        "title": "O preço: toda escrita atualiza o índice",
        "text": [
          "Quando um usuário novo se cadastra, o banco grava a linha e também insere o email no índice, na posição certa.",
          "Cada índice adiciona esse <b>custo de escrita</b> e ocupa disco, então indexe as colunas pelas quais você busca, não todas."
        ],
        "takeaway": "Leituras mais rápidas, escritas um pouco mais lentas: indexe o que você consulta.",
        "labels": {
          "a-t1": "INSERT",
          "a-ix": "add chave"
        },
        "metrics": [
          {
            "label": "Tamanho do índice",
            "value": "~1,5 GB"
          },
          {
            "label": "Extra por escrita",
            "value": "+1 insert"
          }
        ],
        "flows": [
          "linha nova",
          "insere chave"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Pedidos são buscados muitas vezes por customer_id, mas a tabela não tem índice nele. O que acontece em cada busca?",
        "options": [
          "Um full table scan",
          "Uma busca no índice",
          "A query falha",
          "Só as linhas mais novas são lidas"
        ],
        "why": "Sem índice na coluna filtrada, o banco precisa checar cada linha para achar todos os resultados."
      },
      {
        "q": "Uma tabela recebe 50.000 inserts/s e quase nunca é lida. Alguém propõe indexar 8 colunas. Qual é o principal risco?",
        "options": [
          "As leituras ficam mais lentas",
          "Cada insert também precisa atualizar 8 índices, deixando as escritas lentas e gastando disco",
          "A tabela não pode mais ser ordenada"
        ],
        "why": "Índices aceleram leituras, mas cada um é trabalho extra em toda escrita; numa tabela write-heavy custam mais do que dão."
      }
    ]
  },
  "leader-follower": {
    "title": "Leader, followers e replication lag",
    "summary": "As escritas vão para um leader e as leituras para cópias 200 ms atrasadas, então quem acabou de editar o perfil pode ler o antigo.",
    "nodes": {
      "user": {
        "label": "Maya",
        "sub": "edita o perfil"
      },
      "leader": {
        "label": "Leader",
        "sub": "recebe toda escrita"
      },
      "f1": {
        "label": "Follower 1",
        "sub": "cópia de leitura"
      },
      "f2": {
        "label": "Follower 2",
        "sub": "cópia de leitura"
      }
    },
    "edges": {
      "u-l": "escrita",
      "l-f1": "replica",
      "l-f2": "replica",
      "u-f1": "leitura",
      "u-f2": "leitura"
    },
    "steps": [
      {
        "title": "Um leader recebe todas as escritas",
        "text": [
          "Uma rede social guarda os perfis num banco, o <b>leader</b>. Toda mudança, como a nova bio da Maya, é gravada nele.",
          "Mas 95% do tráfego é leitura, e uma máquina não dá conta de tudo."
        ],
        "metrics": [
          {
            "label": "Leituras",
            "value": "95%"
          },
          {
            "label": "Escritas",
            "value": "5%"
          }
        ],
        "flows": [
          "bio nova"
        ]
      },
      {
        "title": "Followers copiam o leader e servem leituras",
        "text": [
          "Adicione dois <b>followers</b>: cada um recebe um stream das mudanças do leader e as aplica na própria cópia.",
          "As leituras se espalham pelos followers, então a capacidade de leitura cresce a cada cópia nova."
        ],
        "metrics": [
          {
            "label": "Cópias de leitura",
            "value": "2"
          }
        ],
        "flows": [
          "mudanças",
          "mudanças",
          "leitura",
          "leitura"
        ]
      },
      {
        "title": "As cópias chegam um pouco atrasadas",
        "text": [
          "Copiar leva tempo: a mudança cruza a rede e espera na fila. O follower 1 está 200 ms atrás do leader.",
          "Esse atraso é o <b>replication lag</b>. Normalmente pequeno, cresce quando um follower está ocupado ou longe."
        ],
        "subs": {
          "f1": "200 ms atrás"
        },
        "metrics": [
          {
            "label": "Lag",
            "value": "200 ms"
          }
        ],
        "flows": [
          "bio nova"
        ]
      },
      {
        "title": "Maya lê o perfil antigo",
        "text": [
          "Maya salva a bio nova e a página recarrega na hora. O reload é uma leitura, enviada ao follower 1, que ainda não recebeu a mudança.",
          "Ela vê a bio antiga. Isso quebra o <b>read-your-writes</b>: você sempre deveria ver suas próprias mudanças."
        ],
        "flows": [
          "bio nova",
          "reload",
          "bio antiga",
          "bio nova"
        ],
        "callout": "\"Cadê minha bio nova?\""
      },
      {
        "title": "Correção: leia seus dados do leader",
        "text": [
          "Por alguns segundos depois que a Maya escreve, o app manda as leituras do próprio perfil dela para o leader, que sempre tem os dados mais recentes.",
          "Todo o resto continua lendo dos followers. Essa regra de <b>ler do leader</b> corrige o bug enquanto os followers ainda levam a maior parte da carga."
        ],
        "takeaway": "Followers escalam leituras, mas atrasam; mande as leituras frescas do próprio usuário para o leader.",
        "labels": {
          "u-l": "escrita + leituras"
        },
        "metrics": [
          {
            "label": "Leituras próprias",
            "value": "leader"
          },
          {
            "label": "Outras leituras",
            "value": "followers"
          }
        ],
        "flows": [
          "bio nova",
          "reload",
          "bio nova",
          "outros"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um usuário posta um comentário e atualiza; o comentário some e aparece um segundo depois. Qual a causa mais provável?",
        "options": [
          "A escrita falhou e teve retry",
          "O refresh leu de um follower que ainda não tinha alcançado o leader",
          "O TTL do cache é longo demais",
          "O load balancer descartou a requisição"
        ],
        "why": "Replication lag: a leitura caiu num follower antes de a mudança do leader chegar nele."
      },
      {
        "q": "Por que não mandar todas as leituras para o leader e evitar o lag?",
        "options": [
          "O leader não responde leituras",
          "Aí os followers não somariam capacidade de leitura e o leader ficaria sobrecarregado",
          "Leituras no leader veriam escritas sem commit"
        ],
        "why": "Followers existem para dividir a carga de leitura; mande para o leader só as leituras que precisam ser frescas."
      }
    ]
  },
  "quorum": {
    "title": "Leituras e escritas com quórum",
    "summary": "Com 3 cópias, escrever em 2 e ler de 2 sempre cruza a última escrita, e segue funcionando com uma cópia fora.",
    "nodes": {
      "svc": {
        "label": "Serviço de carrinho",
        "sub": "salva carrinhos"
      },
      "rule": {
        "label": "Regra: R + W > N",
        "sub": "N = 3 · W = 2 · R = 2"
      },
      "r1": {
        "label": "Réplica A",
        "sub": "carrinho v1"
      },
      "r2": {
        "label": "Réplica B",
        "sub": "carrinho v1"
      },
      "r3": {
        "label": "Réplica C",
        "sub": "carrinho v1"
      }
    },
    "edges": {
      "s-1": "escrita",
      "s-2": "escrita",
      "s-3": "escrita"
    },
    "steps": [
      {
        "title": "Três cópias de cada carrinho",
        "text": [
          "Uma loja guarda cada carrinho em três máquinas, para um disco morto não perder nada. Cada cópia é uma <b>réplica</b>; N = 3.",
          "A pergunta: quantas réplicas precisam responder para uma escrita ou leitura valer?"
        ],
        "metrics": [
          {
            "label": "Cópias (N)",
            "value": "3"
          }
        ],
        "flows": [
          "v1",
          "v1",
          "v1"
        ]
      },
      {
        "title": "Escrita: espere 2 de 3",
        "text": [
          "O cliente adiciona tênis, criando o carrinho v2. O serviço manda para as três e reporta sucesso assim que duas confirmam. W = 2 é o <b>quórum de escrita</b>.",
          "A réplica C está lenta e perde essa por enquanto."
        ],
        "subs": {
          "r1": "carrinho v2",
          "r2": "carrinho v2",
          "r3": "carrinho v1 (atrás)"
        },
        "metrics": [
          {
            "label": "Acks (W)",
            "value": "2 de 3"
          }
        ],
        "flows": [
          "v2",
          "v2",
          "v2",
          "ok",
          "ok"
        ]
      },
      {
        "title": "Leitura: pergunte a 2 de 3, fique com a mais nova",
        "text": [
          "Para mostrar o carrinho, o serviço lê de duas réplicas, R = 2: o <b>quórum de leitura</b>. Calha de perguntar a B e C.",
          "B diz v2, C diz v1. Todo valor carrega um número de versão, então o serviço fica com v2."
        ],
        "labels": {
          "s-1": "leitura",
          "s-2": "leitura",
          "s-3": "leitura"
        },
        "flows": [
          "leitura",
          "leitura",
          "v2",
          "v1"
        ],
        "callout": "v2 é mais nova que v1: mostre v2"
      },
      {
        "title": "Por que sempre funciona: R + W > N",
        "text": [
          "Quaisquer duas réplicas que você leia, pelo menos uma estava entre as duas que receberam a escrita, porque 2 + 2 = 4 é mais que 3.",
          "Essa <b>sobreposição</b> garantida faz toda leitura com quórum ver a última escrita com quórum."
        ],
        "takeaway": "Se R + W > N, toda leitura cruza a última escrita.",
        "metrics": [
          {
            "label": "R + W",
            "value": "4"
          },
          {
            "label": "N",
            "value": "3"
          }
        ],
        "flows": [
          "leitura",
          "leitura",
          "v2",
          "v1"
        ]
      },
      {
        "title": "Uma réplica fora? Ainda tudo bem",
        "text": [
          "A máquina da réplica C morre. As escritas ainda recebem 2 acks de A e B, e as leituras ainda recebem 2 respostas.",
          "O sistema segue funcionando sem uma cópia: essa é a <b>disponibilidade</b> que os quóruns compram."
        ],
        "subs": {
          "r1": "carrinho v3",
          "r2": "carrinho v3",
          "r3": "fora"
        },
        "labels": {
          "s-1": "escrita",
          "s-2": "escrita",
          "s-3": "escrita"
        },
        "metrics": [
          {
            "label": "Réplicas no ar",
            "value": "2 / 3"
          },
          {
            "label": "Leituras + escritas",
            "value": "funcionando"
          }
        ],
        "flows": [
          "v3",
          "v3",
          "ok",
          "ok"
        ]
      },
      {
        "title": "O botão: W = 1, R = 1 é mais rápido, mas pode vir velho",
        "text": [
          "Esperar uma réplica é mais rápido. Mas 1 + 1 = 2 não é mais que 3: uma escrita pode cair em A e a próxima leitura perguntar a C, que nunca a viu.",
          "Quóruns são um botão <b>ajustável</b> entre velocidade e dados frescos."
        ],
        "takeaway": "Suba R e W para dados frescos, baixe para velocidade; R + W > N é a linha.",
        "subs": {
          "r1": "carrinho v4",
          "r2": "carrinho v3",
          "r3": "carrinho v3",
          "rule": "N = 3 · W = 1 · R = 1"
        },
        "labels": {
          "s-3": "leitura"
        },
        "metrics": [
          {
            "label": "W + R",
            "value": "2 ≤ 3"
          },
          {
            "label": "Leituras velhas",
            "value": "possíveis"
          }
        ],
        "flows": [
          "v4",
          "leitura",
          "v3 (velha)"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um store guarda N = 5 cópias e escreve com W = 3. Qual o menor R que garante que as leituras vejam a última escrita?",
        "options": [
          "R = 1",
          "R = 2",
          "R = 3",
          "R = 5"
        ],
        "why": "Você precisa de R + W > N: R + 3 > 5, então R precisa ser pelo menos 3."
      },
      {
        "q": "Com N = 3, W = 2, R = 2, duas réplicas caem ao mesmo tempo. O que acontece?",
        "options": [
          "Tudo segue funcionando normalmente",
          "Escritas e leituras com quórum falham até uma réplica voltar",
          "Leituras funcionam, mas devolvem dados aleatórios"
        ],
        "why": "Só resta uma réplica, então nem 2 acks de escrita nem 2 respostas de leitura são possíveis; um quórum tolera N − W falhas nas escritas."
      }
    ]
  }
});
