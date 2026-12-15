// Português (Brasil): lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "write-ahead-log": {
    "title": "Write-ahead log",
    "summary": "Uma transferência bancária de $100 é cortada ao meio por uma queda de energia, e um log escrito antes a reconstrói.",
    "nodes": {
      "app": {
        "label": "App do banco",
        "sub": "$100 Ana → Ben"
      },
      "db": {
        "label": "Banco de dados",
        "sub": "aplica escritas"
      },
      "wal": {
        "label": "Write-ahead log",
        "sub": "arquivo append-only"
      },
      "pages": {
        "label": "Páginas de dados",
        "sub": "Ana $500 · Ben $200"
      },
      "power": {
        "label": "Queda de energia",
        "sub": "entre duas escritas"
      }
    },
    "edges": {
      "a-d": "transferência",
      "d-p": "escrita",
      "d-w": "append + fsync",
      "w-p": "replay"
    },
    "steps": [
      {
        "title": "Uma transferência, duas escritas",
        "text": [
          "Ana manda $100 para o Ben. Para o banco de dados, são duas mudanças separadas em disco: tirar $100 da linha da Ana, somar $100 na linha do Ben.",
          "As duas precisam acontecer, ou nenhuma. Discos só escrevem uma página por vez."
        ],
        "metrics": [
          {
            "label": "Dinheiro total",
            "value": "$700"
          }
        ],
        "flows": [
          "$100",
          "Ana −100",
          "Ben +100"
        ]
      },
      {
        "title": "A energia cai no meio",
        "text": [
          "A primeira escrita entra: Ana agora tem $400. Então a energia cai antes de a linha do Ben ser tocada.",
          "Depois do reboot as páginas dizem Ana $400, Ben $200. <b>$100 sumiram</b>, e nada no disco diz o que estava acontecendo."
        ],
        "takeaway": "Uma queda pode cair entre quaisquer duas escritas.",
        "subs": {
          "pages": "Ana $400 · Ben $200"
        },
        "metrics": [
          {
            "label": "Dinheiro total",
            "value": "$600"
          }
        ],
        "flows": [
          "Ana −100"
        ]
      },
      {
        "title": "Escreva a intenção primeiro",
        "text": [
          "Agora o banco primeiro anexa um registro a um <b>write-ahead log</b>: \"tx 77: Ana −100, Ben +100\". Ele força esse registro para o disco com fsync.",
          "Anexar ao fim de um arquivo é rápido e é uma única escrita pequena."
        ],
        "subs": {
          "pages": "Ana $500 · Ben $200",
          "wal": "tx 77: Ana −100, Ben +100"
        },
        "metrics": [
          {
            "label": "Append no log",
            "value": "≈ 0,1 ms"
          }
        ],
        "flows": [
          "tx 77"
        ]
      },
      {
        "title": "Commit, depois mexa nas páginas",
        "text": [
          "Assim que o registro do log está seguro, a transferência está <b>commitada</b>: o app recebe \"OK\". As páginas de dados são atualizadas depois, até com preguiça.",
          "Se a própria escrita no log falhar, nada foi prometido e nada mudou."
        ],
        "subs": {
          "pages": "Ana $400 · Ben $200"
        },
        "metrics": [
          {
            "label": "Commitado",
            "value": "tx 77"
          }
        ],
        "flows": [
          "OK",
          "Ana −100"
        ]
      },
      {
        "title": "Cai de novo, depois replay",
        "text": [
          "A energia cai no mesmo momento ruim. Ao reiniciar, o banco lê o log e faz <b>replay</b> de cada registro commitado cujas páginas não estão em dia.",
          "Ben recebe seus $100. As contas fecham de novo."
        ],
        "takeaway": "Log primeiro, aplica depois, replay após uma queda.",
        "subs": {
          "pages": "Ana $400 · Ben $300"
        },
        "metrics": [
          {
            "label": "Dinheiro total",
            "value": "$700"
          },
          {
            "label": "Perdido",
            "value": "$0"
          }
        ],
        "flows": [
          "Ben +100"
        ]
      },
      {
        "title": "Todo mundo usa esse truque",
        "text": [
          "Postgres, MySQL, Kafka e sistemas de arquivos mantêm um write-ahead log. Um <b>checkpoint</b> periódico grava as páginas no disco para que registros antigos do log possam ser apagados.",
          "O mesmo log também pode ser enviado às réplicas: elas fazem replay dele para ficar em sincronia."
        ],
        "takeaway": "A durabilidade vem do log, não dos arquivos de dados.",
        "subs": {
          "wal": "cortado nos checkpoints"
        },
        "flows": [
          "tx 78",
          "flush"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um banco de dados confirma \"salvo\" ao cliente. O que já precisa estar no disco para essa promessa sobreviver a uma queda?",
        "options": [
          "As páginas de dados atualizadas",
          "O registro de log da mudança",
          "Um backup completo da tabela",
          "Nada, a mudança vive em memória até o checkpoint"
        ],
        "why": "O registro de log é a promessa. As páginas podem ser reconstruídas a partir dele com replay depois de reiniciar."
      },
      {
        "q": "Por que anexar ao log é mais rápido que atualizar as páginas de dados direto?",
        "options": [
          "O log fica só na RAM",
          "O log é comprimido",
          "É uma escrita sequencial no fim de um arquivo, em vez de várias escritas espalhadas",
          "O log pula o fsync"
        ],
        "why": "Appends sequenciais são baratos em qualquer disco; atualizações espalhadas de páginas não. Por isso logar primeiro custa pouco."
      }
    ]
  },
  "outbox-pattern": {
    "title": "O padrão outbox",
    "summary": "Um pedido é salvo, mas o serviço de email nunca fica sabendo; uma tabela outbox na mesma transação fecha a brecha.",
    "nodes": {
      "svc": {
        "label": "Serviço de pedidos",
        "sub": "checkout"
      },
      "orders": {
        "label": "tabela orders",
        "sub": "#1042 · $58"
      },
      "outbox": {
        "label": "tabela outbox",
        "sub": "eventos a enviar"
      },
      "broker": {
        "label": "Message broker",
        "sub": "tópico Kafka"
      },
      "relay": {
        "label": "Relay",
        "sub": "consulta a cada 1 s"
      },
      "email": {
        "label": "Serviço de email",
        "sub": "manda recibos"
      }
    },
    "edges": {
      "s-o": "INSERT pedido",
      "s-b": "publica",
      "b-e": "pedido criado",
      "s-x": "INSERT evento",
      "x-r": "linhas não enviadas",
      "r-b": "publica"
    },
    "groups": {
      "tx": "uma transação no DB"
    },
    "steps": [
      {
        "title": "Salve o pedido, depois avise todo mundo",
        "text": [
          "Uma loja salva o pedido #1042 no banco e depois publica \"pedido criado\" num message broker. O serviço de email escuta e manda o recibo.",
          "São duas escritas em dois sistemas diferentes. Isso se chama <b>dual write</b>."
        ],
        "metrics": [
          {
            "label": "Pedidos / dia",
            "value": "40.000"
          }
        ],
        "flows": [
          "#1042",
          "evento",
          "evento"
        ]
      },
      {
        "title": "A queda no meio",
        "text": [
          "O banco commita o #1042. Um instante depois o serviço reinicia durante um deploy, antes de a chamada de publish rodar.",
          "O pedido existe, mas o serviço de email nunca fica sabendo. Inverta a ordem das escritas e você ganha o bug oposto: um recibo de um pedido que nunca foi salvo."
        ],
        "takeaway": "Nenhuma transação cobre um banco e um broker juntos.",
        "metrics": [
          {
            "label": "Eventos perdidos / dia",
            "value": "≈ 12"
          }
        ],
        "flows": [
          "#1042"
        ],
        "callout": "Sem recibo para o #1042"
      },
      {
        "title": "Grave o evento ao lado do pedido",
        "text": [
          "Em vez de publicar, o serviço insere o evento numa <b>tabela outbox</b> no mesmo banco, dentro da mesma transação do pedido.",
          "As duas linhas são commitadas juntas, ou nenhuma. Não sobra brecha para cair no meio."
        ],
        "takeaway": "Um banco, uma transação, duas linhas.",
        "subs": {
          "outbox": "1042 · não enviado"
        },
        "metrics": [
          {
            "label": "Transações",
            "value": "1"
          }
        ],
        "flows": [
          "#1042",
          "evento"
        ]
      },
      {
        "title": "Um relay faz a publicação",
        "text": [
          "Um pequeno processo <b>relay</b> lê as linhas não enviadas da outbox, publica cada uma no broker e depois a marca como enviada.",
          "Se o broker estiver fora, as linhas simplesmente esperam. O email chega alguns segundos atrasado em vez de nunca."
        ],
        "subs": {
          "outbox": "1042 · enviado"
        },
        "metrics": [
          {
            "label": "Atraso",
            "value": "≈ 1 s"
          },
          {
            "label": "Eventos perdidos",
            "value": "0"
          }
        ],
        "flows": [
          "1042",
          "evento",
          "evento"
        ]
      },
      {
        "title": "Às vezes duas vezes",
        "text": [
          "Se o relay cair depois de publicar, mas antes de marcar a linha como enviada, ele publica o evento de novo depois de reiniciar. A entrega é <b>at-least-once</b>.",
          "Então o serviço de email guarda os ids de eventos já tratados e pula repetidos."
        ],
        "takeaway": "Outbox + consumer idempotente = exatamente um email.",
        "flows": [
          "1042",
          "1042 de novo"
        ],
        "callout": "Já vi o 1042, pulando"
      },
      {
        "title": "O padrão inteiro",
        "text": [
          "Grave dado e evento numa transação; deixe um relay levar o evento para fora. Alguns times trocam o relay por polling por <b>change data capture</b>, que acompanha o log do banco."
        ],
        "takeaway": "Nunca escreva em dois sistemas de uma vez; escreva uma vez, depois repasse.",
        "flows": [
          "evento",
          "evento",
          "evento",
          "evento"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um serviço atualiza o plano de um usuário no Postgres e precisa avisar o billing via RabbitMQ. Com o padrão outbox, o que acontece dentro da transação do banco?",
        "options": [
          "Atualiza o plano e publica no RabbitMQ",
          "Atualiza o plano e insere uma linha \"plano mudou\" numa tabela outbox",
          "Só atualiza o plano; o billing consulta a tabela users",
          "Publica primeiro, depois atualiza o plano se o publish deu certo"
        ],
        "why": "Só coisas no mesmo banco podem ser commitadas atomicamente, então o evento é guardado como uma linha ali. Um relay o publica depois."
      },
      {
        "q": "O relay pode publicar um evento duas vezes. O que torna isso inofensivo?",
        "options": [
          "Os consumers pulam ids de eventos que já processaram",
          "O broker apaga duplicados automaticamente",
          "Rodar dois relays em vez de um",
          "Deixar a tabela outbox só de leitura"
        ],
        "why": "A outbox dá entrega at-least-once. Consumers idempotentes transformam isso num efeito que acontece uma vez."
      }
    ]
  },
  "saga": {
    "title": "Sagas: desfazer em vez de rollback",
    "summary": "Uma reserva de viagem passa pelos serviços de voo, hotel e carro; quando o carro falha, a saga cancela o hotel e o voo.",
    "nodes": {
      "orch": {
        "label": "Serviço de viagem",
        "sub": "reserva a viagem toda"
      },
      "flight": {
        "label": "Serviço de voos",
        "sub": "banco próprio"
      },
      "hotel": {
        "label": "Serviço de hotel",
        "sub": "banco próprio"
      },
      "car": {
        "label": "Serviço de carros",
        "sub": "banco próprio"
      },
      "log": {
        "label": "Log da saga",
        "sub": "voo ✓ hotel ✓ carro ✗ → desfaz"
      }
    },
    "edges": {
      "o-f": "reserva",
      "o-h": "reserva",
      "o-c": "reserva",
      "o-l": "registra"
    },
    "steps": [
      {
        "title": "Uma viagem, três bancos",
        "text": [
          "Um viajante reserva uma viagem de $1.240: voo, hotel e carro alugado. Cada um é um serviço separado com o próprio banco.",
          "Uma <b>transação distribuída</b> sobre os três seguraria locks em cada um enquanto esperam uns pelos outros: lento e frágil."
        ],
        "metrics": [
          {
            "label": "Viagem",
            "value": "$1.240"
          },
          {
            "label": "Serviços",
            "value": "3"
          }
        ]
      },
      {
        "title": "Passo 1: reserve o voo",
        "text": [
          "Uma <b>saga</b> divide a viagem em passos locais. Cada passo faz commit no próprio serviço na hora.",
          "O serviço de voos segura o assento 14C e faz commit. Essa parte agora é real."
        ],
        "subs": {
          "flight": "assento 14C · $620"
        },
        "flows": [
          "reserva",
          "OK"
        ]
      },
      {
        "title": "Passo 2: reserve o hotel",
        "text": [
          "Depois, o serviço de hotel reserva duas noites na sua própria <b>transação local</b> e também faz commit.",
          "Dois de três passos estão feitos, e os dois já estão gravados nos seus bancos. Não sobra nada para \"dar rollback\" no sentido usual."
        ],
        "subs": {
          "hotel": "2 noites · $380"
        },
        "metrics": [
          {
            "label": "Commitado",
            "value": "$1.000"
          }
        ],
        "flows": [
          "reserva",
          "OK"
        ]
      },
      {
        "title": "O passo 3 falha: acabaram os carros",
        "text": [
          "O serviço de carros responde: esgotado. A viagem não pode acontecer, mas o viajante já tem um voo e um hotel que não vai usar. Isso é uma <b>falha parcial</b>."
        ],
        "subs": {
          "car": "0 carros em 3 de maio"
        },
        "metrics": [
          {
            "label": "Commitado",
            "value": "$1.000"
          }
        ],
        "flows": [
          "reserva",
          "esgotado"
        ],
        "callout": "409: nenhum carro disponível"
      },
      {
        "title": "Desfaça com compensações",
        "text": [
          "Cada passo tem uma <b>ação compensatória</b>: um passo oposto que cancela seu efeito. A saga as roda em ordem inversa: cancela o hotel, depois cancela o voo.",
          "Os dados nunca tiveram rollback; foram desfeitos por escritas novas."
        ],
        "takeaway": "Uma saga não dá rollback; ela compensa.",
        "subs": {
          "hotel": "cancelado · reembolsado",
          "flight": "cancelado · reembolsado"
        },
        "labels": {
          "o-h": "cancela",
          "o-f": "cancela"
        },
        "metrics": [
          {
            "label": "Commitado",
            "value": "$0"
          }
        ],
        "flows": [
          "cancela",
          "cancela"
        ]
      },
      {
        "title": "Lembre onde você está",
        "text": [
          "O serviço de viagem grava cada passo num log da saga, então se cair no meio pode retomar ou compensar depois de reiniciar. Um coordenador central assim se chama <b>orquestração</b>.",
          "As compensações precisam ser seguras para retry, e alguns efeitos (um email já enviado) só admitem um pedido de desculpas."
        ],
        "takeaway": "Cada passo: faça, registre, saiba como desfazer.",
        "metrics": [
          {
            "label": "Estado final",
            "value": "nada reservado"
          }
        ],
        "flows": [
          "hotel desfeito",
          "voo desfeito"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Uma saga de pedido reservou estoque, depois a cobrança do cartão falhou. O que deve acontecer em seguida?",
        "options": [
          "Dar rollback no banco de estoque para o momento antes do pedido",
          "Rodar a compensação: liberar o estoque reservado",
          "Tentar a cobrança para sempre até funcionar",
          "Deixar o estoque reservado; um job noturno vai perceber"
        ],
        "why": "Os passos anteriores já fizeram commit. Uma saga os desfaz com ações compensatórias explícitas, em ordem inversa."
      },
      {
        "q": "Por que as sagas precisam de compensações idempotentes?",
        "options": [
          "Para rodarem mais rápido",
          "Porque o coordenador pode reenviar um cancelamento depois de uma queda ou timeout",
          "Porque bancos proíbem apagar linhas",
          "Para duas sagas dividirem um log"
        ],
        "why": "Depois de uma queda, o coordenador não sabe se o cancelamento chegou, então o manda de novo. Rodar duas vezes precisa ter o mesmo efeito que uma."
      }
    ]
  }
});
