// Português (Brasil): lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "range-vs-hash": {
    "title": "Sharding por faixa vs por hash",
    "summary": "Dividir usuários por faixa de id mantém vizinhos juntos, mas manda todo cadastro novo para o último shard; aplicar hash ao id os espalha por igual.",
    "nodes": {
      "app": {
        "label": "App",
        "sub": "100M usuários"
      },
      "router": {
        "label": "Shard router",
        "sub": "divide por faixa de id"
      },
      "s1": {
        "label": "Shard 1",
        "sub": "ids 0–25M"
      },
      "s2": {
        "label": "Shard 2",
        "sub": "ids 25M–50M"
      },
      "s3": {
        "label": "Shard 3",
        "sub": "ids 50M–75M"
      },
      "s4": {
        "label": "Shard 4",
        "sub": "ids 75M+ (novos)"
      }
    },
    "edges": {
      "a-r": "por user id"
    },
    "steps": [
      {
        "title": "Grande demais para uma máquina",
        "text": [
          "Uma rede social tem 100 milhões de usuários, mais do que um banco consegue guardar e servir. Então você divide a tabela em quatro partes, cada uma na própria máquina.",
          "Cada parte é um <b>shard</b>. Um pequeno router decide qual shard guarda qual usuário."
        ],
        "metrics": [
          {
            "label": "Usuários",
            "value": "100M"
          },
          {
            "label": "Shards",
            "value": "4"
          }
        ],
        "flows": [
          "user 42",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "Sharding por faixa: vizinhos ficam juntos",
        "text": [
          "A primeira ideia: dar a cada shard uma fatia de ids, 0–25M, 25M–50M e assim por diante. Isso é <b>sharding por faixa</b> (range).",
          "Uma query por \"usuários 1.000 a 2.000\" toca um só shard, ótimo para scans e relatórios."
        ],
        "metrics": [
          {
            "label": "Shards consultados",
            "value": "1"
          }
        ],
        "flows": [
          "ids 1k–2k",
          "ids 1k–2k"
        ]
      },
      {
        "title": "A armadilha: todo usuário novo cai no último shard",
        "text": [
          "Os ids crescem com a data de cadastro, então todo usuário novo ganha um id acima de 75M. Todos os cadastros, e as contas novas e agitadas por trás deles, batem no shard 4.",
          "Um shard pega fogo enquanto três ficam parados: um <b>hot spot</b>."
        ],
        "subs": {
          "s1": "ids 0–25M · calmo",
          "s2": "ids 25M–50M · calmo",
          "s3": "ids 50M–75M · calmo",
          "s4": "todo cadastro novo"
        },
        "metrics": [
          {
            "label": "Escritas no shard 4",
            "value": "100%"
          }
        ],
        "flows": [
          "cadastros",
          "ids novos"
        ]
      },
      {
        "title": "Sharding por hash: embaralhe, depois divida",
        "text": [
          "Em vez disso, o router passa o id por uma função de hash e pega o resultado mod 4. Os ids 100M e 100M+1 caem em shards sem relação.",
          "Esse <b>sharding por hash</b> espalha os cadastros novos por igual, então nenhum shard esquenta."
        ],
        "takeaway": "O hash quebra a ligação entre a ordem da chave e o shard, então a carga se espalha.",
        "subs": {
          "router": "hash(id) mod 4",
          "s1": "≈ 25% dos usuários",
          "s2": "≈ 25% dos usuários",
          "s3": "≈ 25% dos usuários",
          "s4": "≈ 25% dos usuários"
        },
        "metrics": [
          {
            "label": "Escritas por shard",
            "value": "≈ 25%"
          }
        ],
        "flows": [
          "cadastros",
          null,
          null,
          null,
          null
        ]
      },
      {
        "title": "O preço: queries por faixa perguntam a todos",
        "text": [
          "Agora os \"usuários 1.000 a 2.000\" estão espalhados pelos quatro shards. O router precisa perguntar a cada um e juntar as respostas: uma query <b>scatter-gather</b>.",
          "Escolha faixa quando você faz scans de faixas com frequência; escolha hash quando carga equilibrada importa mais."
        ],
        "takeaway": "Faixa mantém vizinhos juntos; hash mantém a carga equilibrada. Raramente você tem os dois.",
        "metrics": [
          {
            "label": "Shards consultados",
            "value": "4"
          }
        ],
        "flows": [
          "ids 1k–2k",
          null,
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um app faz sharding de leituras de sensores por faixa de timestamp. O que mais provavelmente vai dar errado?",
        "options": [
          "Leituras antigas vão se perder",
          "Todas as escritas atuais vão para o shard que guarda o \"agora\", que vira um hot spot",
          "Queries de um dia vão precisar de todos os shards",
          "O hash vai ser lento demais"
        ],
        "why": "O tempo só anda para frente, então com sharding por faixa toda leitura nova cai na faixa mais recente, num só shard."
      },
      {
        "q": "Você faz sharding por hash dos pedidos pelo order_id. Que query fica cara?",
        "options": [
          "Buscar o pedido #8812",
          "Todos os pedidos com ids entre 5.000 e 6.000",
          "Inserir um pedido novo"
        ],
        "why": "O hash espalha ids vizinhos pelos shards, então uma query por faixa precisa perguntar a todos e juntar."
      }
    ]
  },
  "consistent-hashing": {
    "title": "Consistent hashing",
    "summary": "Crescer um cluster de cache de 4 para 5 nós move cerca de 80% das chaves com hash mod N, mas só uns 20% quando chaves e nós ficam num anel.",
    "nodes": {
      "keys": {
        "label": "Chaves",
        "sub": "100M itens em cache"
      },
      "how": {
        "label": "Regra do anel",
        "sub": "hash da chave dá um ponto; ande no sentido horário até o próximo nó"
      },
      "router": {
        "label": "Router",
        "sub": "hash(key) mod 4",
        "tag": "router"
      },
      "A": {
        "label": "Nó A",
        "sub": "25% das chaves"
      },
      "B": {
        "label": "Nó B",
        "sub": "25% das chaves"
      },
      "C": {
        "label": "Nó C",
        "sub": "25% das chaves"
      },
      "D": {
        "label": "Nó D",
        "sub": "25% das chaves"
      },
      "E": {
        "label": "Nó E",
        "sub": "novo"
      },
      "E2": {
        "label": "Nó E",
        "sub": "novo"
      },
      "cmp": {
        "label": "Adicionando um 5º nó",
        "sub": "mod N: ~80% mudam · anel: ~20%"
      }
    },
    "edges": {
      "k-r": "chave 7"
    },
    "steps": [
      {
        "title": "O jeito óbvio: hash mod N",
        "text": [
          "Um cluster de cache tem 4 nós. Para achar o nó de uma chave, aplique o hash e pegue o resto: <b>hash mod N</b>.",
          "Chave 7 → 7 mod 4 = 3 → nó D. Simples, rápido e equilibrado."
        ],
        "metrics": [
          {
            "label": "Nós",
            "value": "4"
          }
        ],
        "flows": [
          "chave 7",
          "chave 7"
        ]
      },
      {
        "title": "Adicione um nó e quase tudo muda de lugar",
        "text": [
          "O tráfego cresce, então você adiciona o nó E. Agora é mod 5, e chave 7 → 7 mod 5 = 2 → outro nó. O mesmo acontece com a maioria das chaves.",
          "Cerca de 80% das chaves se <b>reembaralham</b> de uma vez: o cache de repente fica quase vazio e o banco leva a pancada."
        ],
        "subs": {
          "router": "hash(key) mod 5"
        },
        "metrics": [
          {
            "label": "Chaves movidas",
            "value": "~80%"
          },
          {
            "label": "Hit rate do cache",
            "value": "despenca"
          }
        ],
        "flows": [
          "movida",
          null,
          null,
          null,
          null
        ],
        "callout": "chave 7: mod 4 → D, mod 5 → C"
      },
      {
        "title": "Ponha chaves e nós num anel",
        "text": [
          "Recomece com 4 nós. Aplique hash em cada nó para um ponto num círculo, e em cada chave para o mesmo círculo.",
          "Uma chave pertence ao primeiro nó no sentido horário a partir do seu ponto. Esse círculo é o <b>hash ring</b>; cada nó é dono do arco logo antes dele."
        ],
        "subs": {
          "A": "dono do arco D→A",
          "B": "dono do arco A→B",
          "C": "dono do arco B→C",
          "D": "dono do arco C→D"
        },
        "metrics": [
          {
            "label": "Nós",
            "value": "4"
          }
        ],
        "flows": [
          "chave 7",
          "chave 12"
        ]
      },
      {
        "title": "Adicione o nó E: só um arco troca de dono",
        "text": [
          "O nó E cai entre A e B. As chaves do arco de A até E agora param em E em vez de seguir até B.",
          "Todas as outras chaves ficam onde estavam. Só cerca de 1/N das chaves se move, todas de um único <b>vizinho</b>."
        ],
        "takeaway": "Num anel, adicionar um nó move só as chaves de um arco.",
        "subs": {
          "E2": "pegou o arco A→E",
          "B": "dono do arco E→B"
        },
        "metrics": [
          {
            "label": "Chaves movidas",
            "value": "~20%"
          },
          {
            "label": "Nós afetados",
            "value": "2 de 5"
          }
        ],
        "flows": [
          "chave 12",
          "outras"
        ]
      },
      {
        "title": "Suavizando o anel com nós virtuais",
        "text": [
          "Com poucos nós, os arcos podem ficar desiguais. Sistemas reais põem cada máquina em mais de 100 pontos do anel, os <b>nós virtuais</b>, para cada máquina receber uma parte justa e bem espalhada.",
          "Clientes de cache como os do Memcached, e bancos como Cassandra e DynamoDB, usam esse anel."
        ],
        "takeaway": "Consistent hashing deixa um cluster crescer ou encolher com a maioria das chaves no lugar.",
        "subs": {
          "A": "~20% das chaves",
          "B": "~20% das chaves",
          "C": "~20% das chaves",
          "D": "~20% das chaves",
          "E2": "~20% das chaves"
        },
        "metrics": [
          {
            "label": "mod N",
            "value": "~80% mudam"
          },
          {
            "label": "Anel",
            "value": "~20% mudam"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um anel tem 10 nós e você adiciona o 11º. Mais ou menos que parte das chaves se move?",
        "options": [
          "Cerca de 9%",
          "Cerca de 50%",
          "Cerca de 90%",
          "Nenhuma"
        ],
        "why": "Só as chaves do arco do nó novo se movem, cerca de 1/11 de todas (≈ 9%)."
      },
      {
        "q": "Por que hash mod N é uma escolha ruim para um cluster de cache que cresce com frequência?",
        "options": [
          "Hash é lento demais para caches",
          "Mudar N remapeia a maioria das chaves, então o cache erra quase tudo de uma vez",
          "Não aguenta mais de 4 nós"
        ],
        "why": "Com mod N, uma chave só mantém seu nó por coincidência depois que N muda; a enxurrada de misses então inunda o banco."
      }
    ]
  },
  "hot-keys": {
    "title": "Hot keys",
    "summary": "Um post de celebridade gera 50.000 leituras por segundo num shard que aguenta 10.000; cachear a chave ou dividi-la em sub-chaves espalha o calor.",
    "nodes": {
      "fans": {
        "label": "Fãs",
        "sub": "50k leituras/s"
      },
      "app": {
        "label": "Servidores de app",
        "sub": "hash(key) → shard"
      },
      "cache": {
        "label": "Cache",
        "sub": "post:777 em memória"
      },
      "more": {
        "label": "+ shards 4–10",
        "sub": "mesma história"
      },
      "s1": {
        "label": "Shard 1",
        "sub": "2k leituras/s"
      },
      "s2": {
        "label": "Shard 2",
        "sub": "guarda post:777"
      },
      "s3": {
        "label": "Shard 3",
        "sub": "2k leituras/s"
      }
    },
    "edges": {
      "f-a": "GET"
    },
    "steps": [
      {
        "title": "Um post, um shard, 50.000 leitores",
        "text": [
          "Uma pop star posta uma foto. O app de cada fã pede <code>post:777</code>, 50.000 vezes por segundo.",
          "O hash manda essa única chave para um shard, que aguenta no máximo 10.000 leituras por segundo. Uma chave única tão popular é uma <b>hot key</b>."
        ],
        "metrics": [
          {
            "label": "Leituras no shard 2",
            "value": "50k / s"
          },
          {
            "label": "Limite do shard",
            "value": "10k / s"
          }
        ],
        "flows": [
          "post:777",
          "50k/s"
        ]
      },
      {
        "title": "Mais shards não ajudariam",
        "text": [
          "Os shards 1 e 3 estão quase parados, com 2.000 leituras por segundo. A carga média está ok; só está empilhada numa chave.",
          "Esse <b>desequilíbrio</b> (skew) é o motivo de mais shards não ajudarem: a mesma chave continua caindo num só lugar."
        ],
        "subs": {
          "s2": "post:777 · 50k leituras/s"
        },
        "metrics": [
          {
            "label": "Shard 2",
            "value": "500%"
          },
          {
            "label": "Shards 1, 3",
            "value": "20%"
          }
        ],
        "flows": [
          "post:777",
          null,
          null
        ]
      },
      {
        "title": "Correção 1: cacheie a hot key",
        "text": [
          "Guarde <code>post:777</code> num cache em memória ao lado dos servidores de app. Quase toda leitura é respondida ali e nunca chega ao shard.",
          "Para uma hot key de leitura, <b>cache</b> é a primeira e mais barata correção."
        ],
        "takeaway": "Absorva uma leitura quente num cache antes que ela chegue ao banco.",
        "subs": {
          "s2": "post:777 · 500 leituras/s"
        },
        "metrics": [
          {
            "label": "Cache hits",
            "value": "99%"
          },
          {
            "label": "Shard 2",
            "value": "500 / s"
          }
        ],
        "flows": [
          "99% hits",
          "misses"
        ]
      },
      {
        "title": "Correção 2: divida a chave em sub-chaves",
        "text": [
          "Ou guarde dez cópias: <code>post:777#0</code> a <code>post:777#9</code>. O hash as espalha por dez shards, e cada leitura escolhe uma cópia aleatória.",
          "Com essa <b>divisão da chave</b>, cada shard serve cerca de 5.000 leituras por segundo. As escritas agora precisam atualizar as dez cópias."
        ],
        "subs": {
          "s1": "post:777#3 · 5k/s",
          "s2": "post:777#0 · 5k/s",
          "s3": "post:777#7 · 5k/s"
        },
        "metrics": [
          {
            "label": "Por shard",
            "value": "5k / s"
          },
          {
            "label": "Cópias",
            "value": "10"
          }
        ],
        "flows": [
          "#3",
          "#0",
          "#7"
        ]
      },
      {
        "title": "Dividir também resolve escritas quentes",
        "text": [
          "Os likes do post chegam a 30.000 por segundo; um cache não absorve escritas. Divida o contador em dez sub-contadores, some cada like num aleatório e some todos na leitura.",
          "Use cache para leituras quentes e <b>sub-chaves</b> para escritas quentes."
        ],
        "takeaway": "Uma chave famosa vence qualquer função de hash; cacheie ou divida.",
        "subs": {
          "fans": "30k likes/s",
          "s1": "likes#3 · 3k/s",
          "s2": "likes#0 · 3k/s",
          "s3": "likes#7 · 3k/s"
        },
        "labels": {
          "f-a": "likes"
        },
        "metrics": [
          {
            "label": "Escritas por shard",
            "value": "3k / s"
          }
        ],
        "flows": [
          "+1 like",
          "+1",
          "+1",
          "+1"
        ],
        "callout": "likes = soma de 10 sub-contadores"
      }
    ],
    "quiz": [
      {
        "q": "Uma flash sale manda 80.000 leituras/s para a chave de um produto num banco com sharding. O que tentar primeiro?",
        "options": [
          "Adicionar mais shards",
          "Cachear o produto em memória na frente do banco",
          "Trocar sharding por hash por sharding por faixa",
          "Aumentar o disco do shard"
        ],
        "why": "Mais shards não ajudam uma chave só; um cache absorve barato leituras repetidas do mesmo valor."
      },
      {
        "q": "Um contador de views de um vídeo viral recebe 40.000 incrementos por segundo. Por que um cache não resolve?",
        "options": [
          "Caches não guardam números",
          "A carga é de escrita; cada incremento ainda precisa ser registrado, então divida o contador em sub-chaves",
          "O vídeo é grande demais para cachear"
        ],
        "why": "Caches ajudam leituras. Escritas quentes precisam ser espalhadas, por exemplo em sub-contadores somados na leitura."
      }
    ]
  }
});
