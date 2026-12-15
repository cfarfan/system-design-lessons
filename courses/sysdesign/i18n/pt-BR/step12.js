// Português (Brasil): lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "design-ride-matching": {
    "title": "Projete o matching de corridas",
    "summary": "Os motoristas mandam a localização a cada 4 s para um índice de geohash; uma passageira no centro é pareada com um de 3 motoristas a até 1 km.",
    "nodes": {
      "drv": {
        "label": "Motoristas",
        "sub": "GPS a cada 4 s"
      },
      "loc": {
        "label": "Serviço de localização",
        "sub": "lat/long → célula"
      },
      "cw": {
        "label": "9q8yv",
        "sub": "0 motoristas"
      },
      "cc": {
        "label": "9q8yy",
        "sub": "2 motoristas"
      },
      "ce": {
        "label": "9q8yz",
        "sub": "1 motorista"
      },
      "rider": {
        "label": "Passageira",
        "sub": "centro, 18:05"
      },
      "match": {
        "label": "Serviço de matching",
        "sub": "acha, ranqueia, oferece"
      }
    },
    "edges": {
      "d-l": "localização",
      "l-c": "atualiza",
      "l-e": "mudou",
      "r-m": "pedido",
      "m-c": "perto?",
      "m-e": "vizinhas",
      "m-d": "oferta"
    },
    "groups": {
      "geo": "índice geográfico"
    },
    "steps": [
      {
        "title": "Uma enxurrada de atualizações pequenas",
        "text": [
          "Um app de corridas do tamanho de uma cidade tem 1M motoristas ativos. Cada celular manda sua posição a cada 4 segundos.",
          "São <b>250 mil escritas de localização por segundo</b>, e cada uma só importa por alguns segundos. Uma tabela comum com índice em lat/long derreteria."
        ],
        "metrics": [
          {
            "label": "Motoristas",
            "value": "1M"
          },
          {
            "label": "Atualizações",
            "value": "250k / s"
          }
        ],
        "flows": [
          "lat, long"
        ]
      },
      {
        "title": "Corte o mapa em células",
        "text": [
          "Um <b>geohash</b> transforma lat/long numa string curta; pontos próximos dividem um prefixo. Seis caracteres nomeiam uma célula de cerca de 1,2 km × 0,6 km.",
          "O serviço de localização põe cada motorista no conjunto da sua célula, guardado em memória (por exemplo, Redis)."
        ],
        "takeaway": "Buscar perto vira \"olhe nestas poucas células\".",
        "subs": {
          "cc": "3 motoristas"
        },
        "flows": [
          "motorista 42"
        ],
        "callout": "37,7793, −122,4193 → 9q8yy"
      },
      {
        "title": "As células mudam o tempo todo",
        "text": [
          "O motorista 42 atravessa uma rua para a célula vizinha: sai de 9q8yy, entra em 9q8yz. Cada entrada também tem um <b>time to live</b> de 10 s, então um celular que fica mudo sai sozinho.",
          "Nenhum histórico fica aqui; as corridas são registradas em outro lugar."
        ],
        "subs": {
          "cc": "2 motoristas",
          "ce": "1 motorista"
        },
        "metrics": [
          {
            "label": "TTL da entrada",
            "value": "10 s"
          }
        ],
        "flows": [
          "motorista 42"
        ]
      },
      {
        "title": "Uma passageira pede um carro",
        "text": [
          "Uma passageira no centro toca em \"Pedir\". O <b>serviço de matching</b> recebe a posição dela e calcula sua célula: 9q8yy, uma das mais movimentadas da cidade às 18h."
        ],
        "metrics": [
          {
            "label": "Pedidos",
            "value": "≈ 2k / s"
          }
        ],
        "flows": [
          "9q8yy"
        ]
      },
      {
        "title": "Busque na célula e nas vizinhas",
        "text": [
          "A passageira pode estar perto da borda de uma célula, então o serviço lê a célula dela e as 8 <b>células vizinhas</b> ao redor.",
          "Isso dá 3 motoristas a até 1 km. Ele os ranqueia pelo tempo real de direção, não pela distância em linha reta."
        ],
        "metrics": [
          {
            "label": "Candidatos",
            "value": "3 a até 1 km"
          },
          {
            "label": "Melhor ETA",
            "value": "3 min"
          }
        ],
        "flows": [
          "lê",
          "lê",
          "2",
          "1"
        ]
      },
      {
        "title": "Ofereça a um motorista por vez",
        "text": [
          "O melhor motorista recebe uma <b>oferta</b> com 15 segundos para aceitar, e fica travado para nenhuma outra passageira receber o mesmo carro. Se ele recusar ou o tempo acabar, o próximo recebe.",
          "O motorista 42 aceita; a passageira vê o carro no mapa."
        ],
        "metrics": [
          {
            "label": "Janela p/ aceitar",
            "value": "15 s"
          },
          {
            "label": "Tempo de match",
            "value": "≈ 4 s"
          }
        ],
        "flows": [
          "oferta",
          "aceita",
          "carro em 3 min"
        ]
      },
      {
        "title": "O design inteiro",
        "text": [
          "Caminho de escrita: os motoristas mandam localizações para um índice de geohash em memória, com TTLs curtos. Caminho de leitura: célula da passageira mais vizinhas, ranking por ETA, oferta com lock.",
          "Faça sharding do índice por cidade ou região; um centro movimentado pode ser dividido em células menores."
        ],
        "takeaway": "Transforme \"quem está perto de mim?\" numa busca em poucas células conhecidas.",
        "flows": [
          "gps",
          "atualiza",
          "pedido",
          "lê"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Por que o serviço de matching lê as 8 células vizinhas além da célula da própria passageira?",
        "options": [
          "Para espalhar a carga entre servidores",
          "Um motorista a 50 m pode estar na célula ao lado quando a passageira está perto de uma borda",
          "As células vizinhas guardam o histórico dos motoristas",
          "O geohash exige ler 9 células"
        ],
        "why": "As bordas das células são arbitrárias. Checar o anel ao redor pega motoristas próximos do outro lado de uma borda."
      },
      {
        "q": "Uma célula do centro tem 400 motoristas na hora do rush e as buscas ficam lentas. Qual é uma correção sensata?",
        "options": [
          "Usar geohashes mais longos (células menores) em áreas densas",
          "Pedir aos motoristas que atualizem a cada 60 s",
          "Mover o índice para um banco relacional",
          "Devolver o primeiro motorista encontrado"
        ],
        "why": "O tamanho da célula deve seguir a densidade. Células menores no centro mantêm cada busca pequena; subúrbios tranquilos podem usar células maiores."
      }
    ]
  },
  "design-flash-sale": {
    "title": "Projete uma flash sale de ingressos",
    "summary": "1M fãs querem 50 mil lugares às 10:00: uma sala de espera, um contador de estoque atômico e reservas de 10 minutos mantêm a venda justa e sem overbooking.",
    "nodes": {
      "fans": {
        "label": "Fãs",
        "sub": "1M às 10:00"
      },
      "room": {
        "label": "Sala de espera",
        "sub": "deixa entrar 2.000/s"
      },
      "api": {
        "label": "Serviço de reservas",
        "sub": "vende lugares"
      },
      "stock": {
        "label": "Contador de lugares",
        "sub": "restam 50.000"
      },
      "holds": {
        "label": "Reservas",
        "sub": "expiram em 10 min"
      },
      "pay": {
        "label": "Pagamento",
        "sub": "$90 por lugar"
      }
    },
    "edges": {
      "f-a": "Comprar!",
      "f-r": "entra",
      "r-a": "sua vez",
      "a-s": "DECR",
      "a-h": "reserva lugar",
      "h-p": "paga"
    },
    "steps": [
      {
        "title": "1M pessoas, um botão, 50 mil lugares",
        "text": [
          "A turnê de um estádio abre as vendas às 10:00. Um milhão de fãs apertam \"Comprar\" nos mesmos dois segundos por 50.000 lugares.",
          "Mandado direto ao serviço de reservas, isso é uma <b>thundering herd</b>: 500 mil requisições por segundo, timeouts e fãs bravos tentando de novo."
        ],
        "metrics": [
          {
            "label": "Fãs",
            "value": "1M"
          },
          {
            "label": "Lugares",
            "value": "50.000"
          },
          {
            "label": "Pico",
            "value": "500k req/s"
          }
        ],
        "flows": [
          "comprar"
        ]
      },
      {
        "title": "Uma sala de espera virtual",
        "text": [
          "Ponha uma <b>sala de espera</b> na frente. Cada fã ganha um lugar na fila e uma página que mostra sua posição; a sala deixa entrar 2.000 pessoas por segundo.",
          "O serviço de reservas só vê uma carga que aguenta, e a fila é justa: quem chega primeiro é atendido primeiro."
        ],
        "takeaway": "Transforme um pico numa fila constante.",
        "metrics": [
          {
            "label": "Carga nas reservas",
            "value": "2.000 / s"
          }
        ],
        "flows": [
          "entra",
          "próximo"
        ],
        "callout": "Você é o nº 412.881. Cerca de 3 min."
      },
      {
        "title": "Nunca venda demais: um contador atômico",
        "text": [
          "O estoque mora num contador, por exemplo no Redis. Cada comprador roda um <b>decremento atômico</b>: se o resultado é ≥ 0, você tem um lugar; abaixo de 0, esgotado.",
          "Dois compradores nunca levam o mesmo último lugar, e nenhum lock fica preso."
        ],
        "subs": {
          "stock": "restam 49.999"
        },
        "metrics": [
          {
            "label": "Vendidos a mais",
            "value": "0"
          }
        ],
        "flows": [
          "DECR",
          "49.999"
        ]
      },
      {
        "title": "Reserve o lugar, comece um timer",
        "text": [
          "O comprador agora tem uma <b>reserva</b> (hold): um lugar guardado que expira em 10 minutos. Ninguém mais pode pegá-lo enquanto ela durar.",
          "O fã vê uma contagem regressiva e vai para o checkout."
        ],
        "flows": [
          "reserva A17"
        ],
        "callout": "Lugar A17 · expira às 10:14"
      },
      {
        "title": "Pague antes de o timer acabar",
        "text": [
          "O checkout cobra $90. Quando o pagamento dá certo, a reserva vira um ingresso de vez.",
          "O pagamento pode levar um minuto e pode falhar; a reserva torna isso seguro, porque o lugar não é vendido duas vezes nem se perde."
        ],
        "subs": {
          "holds": "A17 → ingresso"
        },
        "flows": [
          "$90",
          "pago"
        ]
      },
      {
        "title": "Reservas expiradas voltam à venda",
        "text": [
          "Cerca de 1 em cada 5 fãs nunca paga. Quando uma reserva expira, o serviço incrementa o contador de novo e o lugar volta para quem ainda está na fila.",
          "Por isso as reservas precisam ser <b>curtas</b>: reservas longas prendem lugares longe de compradores reais."
        ],
        "subs": {
          "stock": "+1 de volta à venda",
          "holds": "10.000 expiradas"
        },
        "labels": {
          "a-s": "INCR"
        },
        "metrics": [
          {
            "label": "Abandonadas",
            "value": "≈ 20%"
          },
          {
            "label": "Revendidos",
            "value": "10.000"
          }
        ],
        "flows": [
          "expirada",
          "INCR"
        ]
      },
      {
        "title": "O design inteiro",
        "text": [
          "Sala de espera para moldar o pico, contador atômico para a correção, reservas curtas com expiração para o estoque nunca ficar preso, e o pagamento por último.",
          "Esgotado em 25 minutos; zero lugares vendidos duas vezes."
        ],
        "takeaway": "Enfileire a multidão, decremente de forma atômica, reserve por pouco tempo.",
        "subs": {
          "stock": "restam 0",
          "holds": "50.000 ingressos"
        },
        "labels": {
          "a-s": "DECR"
        },
        "metrics": [
          {
            "label": "Esgotado em",
            "value": "25 min"
          },
          {
            "label": "Vendidos a mais",
            "value": "0"
          }
        ],
        "flows": [
          "entra",
          "próximo",
          "DECR",
          "reserva",
          "paga"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Dois compradores leem \"resta 1 lugar\" do banco no mesmo instante e os dois gravam \"restam 0\". O que deu errado?",
        "options": [
          "A sala de espera deixou entrar gente demais",
          "Ler e depois escrever não é atômico; um único decremento atômico daria o lugar a só um",
          "O tempo de reserva era curto demais",
          "O pagamento rodou antes da reserva"
        ],
        "why": "Leitura e escrita separadas deixam duas requisições se intercalarem. Um decremento atômico (ou um update condicional) faz da checagem e da mudança um só passo."
      },
      {
        "q": "Por que as reservas de lugar expiram em 10 minutos em vez de 24 horas?",
        "options": [
          "O Redis não guarda chaves por mais tempo",
          "Reservas abandonadas tirariam lugares de fãs prontos para pagar",
          "Pagamentos levam exatamente 10 minutos",
          "Para reduzir o armazenamento"
        ],
        "why": "Uma reserva é um lock temporário sobre um estoque escasso. Uma expiração curta devolve lugares não pagos à fila enquanto ainda há demanda."
      }
    ]
  },
  "design-payments": {
    "title": "Projete um sistema de pagamentos",
    "summary": "Um pedido de $30 é cobrado exatamente uma vez: uma chave de idempotência, uma chamada ao provedor de pagamento, um webhook, um ledger de partidas dobradas e reconciliação noturna.",
    "nodes": {
      "shop": {
        "label": "Checkout",
        "sub": "pedido #5521 · $30"
      },
      "pay": {
        "label": "Serviço de pagamentos",
        "sub": "dono do estado"
      },
      "idem": {
        "label": "Chaves de idempotência",
        "sub": "chave → resultado"
      },
      "psp": {
        "label": "Provedor de cartão",
        "sub": "PSP, ex.: Stripe"
      },
      "ledger": {
        "label": "Ledger",
        "sub": "append-only"
      },
      "recon": {
        "label": "Reconciliação",
        "sub": "job noturno"
      }
    },
    "edges": {
      "s-p": "pagar $30",
      "p-i": "chave já vista?",
      "p-x": "cobrar",
      "x-p": "webhook",
      "p-l": "2 lançamentos",
      "l-r": "nossos registros",
      "x-r": "arquivo de liquidação"
    },
    "steps": [
      {
        "title": "O retry que cobra duas vezes",
        "text": [
          "Um cliente paga $30 pelo pedido #5521. A requisição dá timeout numa rede móvel instável, então o app tenta de novo.",
          "Se a primeira tentativa na verdade passou, um serviço ingênuo cobra o cartão <b>duas vezes</b>. Em pagamentos, \"pelo menos uma vez\" é um bug."
        ],
        "metrics": [
          {
            "label": "Pedido",
            "value": "$30"
          },
          {
            "label": "Cobrado",
            "value": "$60"
          }
        ],
        "flows": [
          "pagar $30",
          "retry $30"
        ]
      },
      {
        "title": "Uma chave por intenção",
        "text": [
          "O checkout cria uma <b>chave de idempotência</b> uma vez por pedido e a manda em toda tentativa. O serviço guarda cada chave com seu resultado.",
          "Um retry com a mesma chave recebe a resposta guardada; nenhuma segunda cobrança é feita."
        ],
        "takeaway": "Mesma chave, mesmo resultado, uma cobrança.",
        "subs": {
          "idem": "k-5521 → cobrado"
        },
        "metrics": [
          {
            "label": "Cobrado",
            "value": "$30"
          }
        ],
        "flows": [
          "chave k-5521",
          "k-5521?",
          "já feito"
        ]
      },
      {
        "title": "Chame o provedor de pagamento",
        "text": [
          "O serviço registra o pagamento como <b>pendente</b> e depois pede ao provedor de cartão (provedor de serviços de pagamento, ou PSP) para cobrar $30, repassando a mesma chave para o provedor também deduplicar.",
          "O provedor fala com as bandeiras e o banco; isso pode levar segundos."
        ],
        "subs": {
          "pay": "pagamento: pendente"
        },
        "metrics": [
          {
            "label": "Chamada ao provedor",
            "value": "≈ 1,5 s"
          }
        ],
        "flows": [
          "cobrar $30"
        ]
      },
      {
        "title": "O webhook confirma",
        "text": [
          "A resposta final chega como um <b>webhook</b> assinado: \"pagamento aprovado\". Webhooks podem chegar atrasados, duas vezes ou fora de ordem, então o serviço trata cada id de evento uma vez só.",
          "Só agora o pagamento é marcado como aprovado."
        ],
        "subs": {
          "pay": "pagamento: aprovado"
        },
        "flows": [
          "aprovado"
        ],
        "callout": "evt_88f · payment.succeeded · $30,00"
      },
      {
        "title": "Grave os dois lados no ledger",
        "text": [
          "O dinheiro é registrado num <b>ledger de partidas dobradas</b>: todo movimento são duas linhas que se anulam. Debite $30 do cliente, credite $30 ao lojista.",
          "As linhas nunca são editadas; um reembolso são duas linhas novas. A soma de todas as linhas é sempre zero."
        ],
        "takeaway": "Se a soma não dá zero, algo está errado.",
        "subs": {
          "ledger": "soma dos lançamentos = $0"
        },
        "metrics": [
          {
            "label": "Débitos",
            "value": "$30"
          },
          {
            "label": "Créditos",
            "value": "$30"
          },
          {
            "label": "Saldo",
            "value": "$0"
          }
        ],
        "flows": [
          "−$30 cliente",
          "+$30 lojista"
        ]
      },
      {
        "title": "Confira com o provedor toda noite",
        "text": [
          "Toda noite um job de <b>reconciliação</b> compara o ledger com o arquivo de liquidação do provedor, linha por linha.",
          "Na maioria das noites tudo bate. Qualquer diferença, como uma cobrança que o provedor tem e o ledger não, é sinalizada para um humano."
        ],
        "subs": {
          "recon": "1 divergência sinalizada"
        },
        "metrics": [
          {
            "label": "Conferidas",
            "value": "120.000"
          },
          {
            "label": "A revisar",
            "value": "1"
          }
        ],
        "flows": [
          "120.000 linhas",
          "120.001 linhas"
        ]
      },
      {
        "title": "O design inteiro",
        "text": [
          "Chaves de idempotência impedem cobranças duplas, o provedor move o dinheiro, webhooks confirmam, o ledger de partidas dobradas registra, e a reconciliação prova.",
          "Aqui correção vale mais que velocidade: todo passo é seguro para retry."
        ],
        "takeaway": "Dinheiro exactly-once = idempotência + ledger + reconciliação.",
        "subs": {
          "recon": "tudo conferido"
        },
        "flows": [
          "pagar",
          "cobrar",
          "ok",
          "lançamentos"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um cliente tenta de novo um pagamento com uma chave de idempotência NOVA a cada vez. O que acontece?",
        "options": [
          "O serviço ainda detecta a duplicata",
          "Cada retry parece um pagamento novo e pode cobrar de novo",
          "O provedor recusa todos",
          "O ledger corrige automaticamente"
        ],
        "why": "A chave identifica a intenção. Ela precisa ser criada uma vez por pedido e reusada em todo retry, senão a deduplicação não funciona."
      },
      {
        "q": "É feito um reembolso de $30. Como um ledger de partidas dobradas o registra?",
        "options": [
          "Apaga as duas linhas originais",
          "Edita a linha do cliente para $0",
          "Adiciona duas linhas novas: credita $30 ao cliente, debita $30 do lojista",
          "Adiciona uma linha: −$30"
        ],
        "why": "Ledgers são append-only e balanceados. Correções são novos pares de lançamentos, então o histórico fica completo e ainda soma zero."
      }
    ]
  }
});
