// Português (Brasil): lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "cap-partition": {
    "title": "CAP: quando a rede se divide",
    "summary": "Dois data centers perdem o link entre eles, e você precisa escolher: recusar escritas ou aceitá-las dos dois lados e reconciliar depois.",
    "nodes": {
      "rule": {
        "label": "Escolha por tipo de dado",
        "sub": "dinheiro → recusa (C) · likes → aceita (A)"
      },
      "east": {
        "label": "Cópia Leste",
        "sub": "saldo $100"
      },
      "west": {
        "label": "Cópia Oeste",
        "sub": "saldo $100"
      },
      "ue": {
        "label": "Usuários Leste",
        "sub": "mandam escritas"
      },
      "uw": {
        "label": "Usuários Oeste",
        "sub": "mandam escritas"
      }
    },
    "edges": {
      "rep": "replicação",
      "cut": "link cortado",
      "heal": "link de volta",
      "ue-e": "escrita",
      "uw-w": "escrita"
    },
    "groups": {
      "g-east": "Data center Leste",
      "g-west": "Data center Oeste"
    },
    "steps": [
      {
        "title": "Duas cópias, em sincronia",
        "text": [
          "Um banco guarda uma cópia de cada conta em dois data centers. Cada escrita cai na cópia mais próxima e é <b>replicada</b> para a outra por um link privado, então as duas sempre mostram $100."
        ],
        "metrics": [
          {
            "label": "Cópias",
            "value": "2"
          },
          {
            "label": "Link",
            "value": "no ar"
          }
        ],
        "flows": [
          "escrita",
          "cópia"
        ]
      },
      {
        "title": "O link entre eles é cortado",
        "text": [
          "Um corte de fibra divide a rede. Os dois data centers ainda rodam e ainda recebem tráfego, mas não conseguem falar entre si. Isso é uma <b>partição de rede</b>.",
          "Partições não são opcionais: em escala, acontecem. A única pergunta é o que cada lado faz em seguida."
        ],
        "metrics": [
          {
            "label": "Link",
            "value": "caído"
          }
        ],
        "callout": "Não alcanço o Leste. Caiu, ou só está longe?"
      },
      {
        "title": "Escolha 1: fique consistente, recuse escritas",
        "text": [
          "O Oeste não consegue confirmar o que o Leste aceitou, então recusa escritas até o link voltar. Quem tenta sacar $80 recebe um erro em vez de um saldo que pode estar errado.",
          "Essa é a escolha <b>CP</b>: sempre correto, às vezes indisponível."
        ],
        "takeaway": "Consistente (CP): uma resposta verdadeira, mas alguns usuários veem erros.",
        "subs": {
          "west": "só leitura até curar"
        },
        "metrics": [
          {
            "label": "Escritas Oeste",
            "value": "recusadas"
          },
          {
            "label": "Saldo",
            "value": "sempre certo"
          }
        ],
        "flows": [
          "-$80",
          "erro"
        ]
      },
      {
        "title": "Escolha 2: fique disponível, aceite dos dois lados",
        "text": [
          "Agora imagine um contador de likes. Os dois lados continuam aceitando likes, então ninguém vê erro, mas Leste e Oeste agora mostram números diferentes.",
          "Essa é a escolha <b>AP</b>: sempre responde, às vezes desatualizado."
        ],
        "takeaway": "Disponível (AP): toda requisição responde, as cópias se afastam.",
        "subs": {
          "east": "likes 1.041",
          "west": "likes 1.038"
        },
        "metrics": [
          {
            "label": "Escritas",
            "value": "aceitas"
          },
          {
            "label": "Cópias",
            "value": "divergem"
          }
        ],
        "flows": [
          "+1",
          "+1"
        ]
      },
      {
        "title": "O link volta: reconcilie",
        "text": [
          "Quando a fibra é consertada, os dois lados trocam o que perderam e juntam. Likes são fáceis de juntar: some os dois lados. Essa <b>reconciliação</b> é o preço de escolher disponibilidade."
        ],
        "subs": {
          "east": "likes 1.044",
          "west": "likes 1.044"
        },
        "metrics": [
          {
            "label": "Link",
            "value": "no ar"
          },
          {
            "label": "Cópias",
            "value": "concordam"
          }
        ],
        "flows": [
          "+6",
          "+3"
        ]
      },
      {
        "title": "Escolha por tipo de dado",
        "text": [
          "<b>CAP</b> (consistência, disponibilidade, tolerância a partições) não é um interruptor único para a empresa toda. Um saldo que nunca pode errar escolhe consistência; um contador que pode ficar um pouco fora escolhe disponibilidade.",
          "Pergunte: o que dói mais durante uma divisão, um erro ou um número errado?"
        ],
        "takeaway": "Durante uma partição você mantém consistência ou disponibilidade, não as duas."
      }
    ],
    "quiz": [
      {
        "q": "Uma partição divide suas duas regiões. Seu serviço guarda reservas de assentos de avião. Que escolha combina?",
        "options": [
          "Aceitar reservas dos dois lados e juntar depois",
          "Recusar reservas no lado que não alcança o outro",
          "Continuar aceitando e depois apagar a reserva mais nova",
          "Desligar a replicação para sempre"
        ],
        "why": "Duas pessoas com o mesmo assento é pior que um erro curto, então assentos escolhem consistência (CP)."
      },
      {
        "q": "Que dado combina melhor com a escolha disponível (AP)?",
        "options": [
          "Uma transferência bancária",
          "O estoque do último item",
          "Contagem de views de um vídeo",
          "Um username único"
        ],
        "why": "Uma contagem de views pode ficar um pouco fora e é fácil de juntar somando; os outros quebram se os lados divergirem."
      }
    ]
  },
  "strong-vs-eventual": {
    "title": "Consistência forte vs eventual",
    "summary": "Um comentário, três cópias em três continentes: espere todas (200 ms) ou responda na hora (8 ms) e deixe elas alcançarem.",
    "nodes": {
      "you": {
        "label": "Você",
        "sub": "posta um comentário"
      },
      "pri": {
        "label": "Primário",
        "sub": "Virgínia"
      },
      "fra": {
        "label": "Frankfurt",
        "sub": "réplica"
      },
      "tok": {
        "label": "Tóquio",
        "sub": "réplica"
      },
      "friend": {
        "label": "Amigo",
        "sub": "lê em Tóquio"
      }
    },
    "edges": {
      "w": "escrita",
      "ack": "ack",
      "r1": "cópia",
      "r2": "cópia",
      "rd": "leitura"
    },
    "steps": [
      {
        "title": "Uma escrita, três cópias",
        "text": [
          "Você posta um comentário do celular. A escrita vai para o banco <b>primário</b> na Virgínia (o leader do passo 3), que mantém réplicas (seus followers) em Frankfurt e Tóquio para os leitores de lá terem respostas rápidas.",
          "Quando o primário deve te dizer \"salvo\"?"
        ],
        "metrics": [
          {
            "label": "Cópias",
            "value": "3"
          }
        ],
        "flows": [
          "comentário"
        ]
      },
      {
        "title": "Forte: espere cada cópia",
        "text": [
          "Com <b>consistência forte</b>, o primário manda o comentário às duas réplicas e espera cada uma confirmar. Só então te dá o ack.",
          "Cruzar oceanos duas vezes é lento: seu toque leva 200 ms para voltar."
        ],
        "takeaway": "Forte: ack só depois que toda cópia tem a escrita.",
        "subs": {
          "fra": "tem o comentário",
          "tok": "tem o comentário"
        },
        "metrics": [
          {
            "label": "Tempo do ack",
            "value": "200 ms"
          }
        ],
        "flows": [
          "cópia",
          "cópia",
          "ok",
          null,
          "salvo"
        ]
      },
      {
        "title": "A recompensa: ninguém lê dado velho",
        "text": [
          "Seu amigo em Tóquio abre o post na hora. Tóquio já tem o comentário, porque o ack esperou por ele. Todo leitor, em qualquer lugar, vê a última escrita."
        ],
        "metrics": [
          {
            "label": "Tempo do ack",
            "value": "200 ms"
          },
          {
            "label": "Leituras velhas",
            "value": "0"
          }
        ],
        "flows": [
          "leitura",
          "comentário"
        ]
      },
      {
        "title": "Eventual: ack agora, cópia depois",
        "text": [
          "Com <b>consistência eventual</b>, o primário salva localmente e te dá o ack na hora. As cópias para Frankfurt e Tóquio viajam depois, em segundo plano.",
          "Seu toque volta em 8 ms."
        ],
        "subs": {
          "fra": "alcançando",
          "tok": "alcançando"
        },
        "metrics": [
          {
            "label": "Tempo do ack",
            "value": "8 ms"
          }
        ],
        "flows": [
          "salvo",
          "cópia",
          "cópia"
        ]
      },
      {
        "title": "O custo: uma janela curta de dado velho",
        "text": [
          "Se seu amigo ler Tóquio nos ~300 ms antes de a cópia chegar, o comentário ainda não está lá. Um instante depois, está. As cópias concordam <b>eventualmente</b>, não na hora."
        ],
        "takeaway": "Eventual: acks rápidos, mas leitores podem ver dado velho por um instante.",
        "metrics": [
          {
            "label": "Tempo do ack",
            "value": "8 ms"
          },
          {
            "label": "Replication lag",
            "value": "~300 ms"
          }
        ],
        "flows": [
          "leitura",
          "sem comentário"
        ]
      },
      {
        "title": "Meio-termo: leia suas próprias escritas",
        "text": [
          "A leitura velha que mais irrita é a sua: \"Eu postei, cadê?\" O <b>read-your-writes</b> manda suas leituras para o primário por alguns segundos depois que você escreve, então você sempre vê seu comentário.",
          "Os amigos ainda podem atrasar um instante, e ninguém percebe."
        ],
        "takeaway": "Escolha a garantia mais fraca que os usuários não vão notar.",
        "labels": {
          "w": "leitura",
          "ack": "fresco"
        },
        "metrics": [
          {
            "label": "Tempo do ack",
            "value": "8 ms"
          },
          {
            "label": "Suas leituras",
            "value": "sempre frescas"
          }
        ],
        "flows": [
          "leitura",
          "seu comentário"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Uma loja mostra \"restam 3 em estoque\" a partir de uma réplica eventualmente consistente. Qual é o risco?",
        "options": [
          "As escritas ficam mais lentas",
          "O número pode ter algumas centenas de milissegundos de atraso",
          "A réplica vai perder os dados",
          "Os leitores veem erros em vez de um número"
        ],
        "why": "Consistência eventual troca dados frescos por velocidade: leituras podem vir velhas por um instante, mas ainda respondem."
      },
      {
        "q": "Um usuário edita o perfil, atualiza e vê o nome antigo. Que garantia resolve isso com o menor custo?",
        "options": [
          "Consistência forte em toda leitura e escrita",
          "Read-your-writes para esse usuário",
          "Desligar a replicação",
          "Um TTL de cache maior"
        ],
        "why": "Só quem escreveu precisa ver a mudança na hora, então mande as leituras dele para uma cópia atualizada e mantenha o resto rápido."
      }
    ]
  },
  "bloom-filter": {
    "title": "Bloom filter: \"com certeza não está aqui\"",
    "summary": "Um formulário de cadastro checa se um username está em uso sem ler o banco, usando uma fileira de bits e três hashes.",
    "nodes": {
      "user": {
        "label": "Cadastro",
        "sub": "este nome está livre?"
      },
      "bf": {
        "label": "Bloom filter",
        "sub": "10 bits · 3 hashes"
      },
      "db": {
        "label": "DB de usuários",
        "sub": "1B nomes em disco"
      },
      "b0": {
        "label": "0",
        "tag": "0"
      },
      "b1": {
        "label": "0",
        "tag": "1"
      },
      "b1on": {
        "label": "1",
        "tag": "1"
      },
      "b2": {
        "label": "0",
        "tag": "2"
      },
      "b2on": {
        "label": "1",
        "tag": "2"
      },
      "b3": {
        "label": "0",
        "tag": "3"
      },
      "b4": {
        "label": "0",
        "tag": "4"
      },
      "b4on": {
        "label": "1",
        "tag": "4"
      },
      "b5": {
        "label": "0",
        "tag": "5"
      },
      "b6": {
        "label": "0",
        "tag": "6"
      },
      "b7": {
        "label": "0",
        "tag": "7"
      },
      "b7on": {
        "label": "1",
        "tag": "7"
      },
      "b8": {
        "label": "0",
        "tag": "8"
      },
      "b8on": {
        "label": "1",
        "tag": "8"
      },
      "b9": {
        "label": "0",
        "tag": "9"
      },
      "rule": {
        "label": "Algum 0 → com certeza livre",
        "sub": "tudo 1 → talvez em uso: pergunte ao DB"
      }
    },
    "edges": {
      "u-db": "em uso?",
      "u-bf": "nome",
      "bf-db": "só se talvez"
    },
    "groups": {
      "g-bits": "Array de bits em memória"
    },
    "steps": [
      {
        "title": "Cada tecla bate no disco",
        "text": [
          "Um formulário de cadastro checa \"este username está em uso?\" enquanto você digita. Com 1 bilhão de usuários, cada checagem é uma leitura do banco em disco, e a maioria dos nomes testados está livre.",
          "São muitas leituras para descobrir \"não\"."
        ],
        "metrics": [
          {
            "label": "Checagens / s",
            "value": "20.000"
          },
          {
            "label": "Leituras / checagem",
            "value": "1"
          }
        ],
        "flows": [
          "\"zoe\"?",
          "livre"
        ]
      },
      {
        "title": "Uma fileira de bits e alguns hashes",
        "text": [
          "Ponha um <b>Bloom filter</b> na frente do banco: uma fileira de bits, todos 0 no começo, mais 3 funções de hash. Cada hash transforma um nome numa posição de bit.",
          "Aqui ele é minúsculo, 10 bits, para você acompanhar."
        ],
        "metrics": [
          {
            "label": "Bits ligados",
            "value": "0 de 10"
          }
        ],
        "flows": [
          "nome"
        ]
      },
      {
        "title": "Adicionar \"ana\" liga três bits",
        "text": [
          "Quando \"ana\" se cadastra, os três hashes dão as posições 1, 4 e 7. O filtro liga esses bits em 1. Ele nunca guarda o nome em si, só os bits."
        ],
        "metrics": [
          {
            "label": "Bits ligados",
            "value": "3 de 10"
          }
        ],
        "flows": [
          "ana",
          null,
          null
        ],
        "callout": "ana → 1, 4 e 7"
      },
      {
        "title": "\"bob\" divide um bit",
        "text": [
          "\"bob\" cai em 2, 4 e 8. O bit 4 já está em 1 por causa de \"ana\", então os nomes se <b>sobrepõem</b> no array. Essa sobreposição é o que deixa o filtro pequeno, e o que o deixa em dúvida."
        ],
        "metrics": [
          {
            "label": "Bits ligados",
            "value": "5 de 10"
          }
        ],
        "flows": [
          "bob",
          null,
          null
        ],
        "callout": "bob → 2, 4 e 8"
      },
      {
        "title": "\"zoe\": um 0 significa com certeza livre",
        "text": [
          "Checar \"zoe\" dá 1, 5 e 8. O bit 5 ainda é 0, então ninguém chamado \"zoe\" foi adicionado. A resposta é <b>com certeza não está aqui</b>, sem nenhuma leitura no banco."
        ],
        "takeaway": "Um único bit 0 prova que o nome nunca foi adicionado.",
        "metrics": [
          {
            "label": "Leituras no DB",
            "value": "0"
          },
          {
            "label": "Resposta",
            "value": "livre"
          }
        ],
        "flows": [
          "zoe",
          null,
          null
        ],
        "callout": "zoe → 1, 5, 8 · bit 5 é 0"
      },
      {
        "title": "\"eve\": tudo 1 significa talvez",
        "text": [
          "\"eve\" cai em 1, 2 e 7: todos ligados, mas por \"ana\" e \"bob\", não por \"eve\". O filtro só pode dizer \"talvez\", então esse vai ao banco, que diz livre. Isso é um <b>falso positivo</b>: uma leitura desperdiçada, nunca uma resposta errada."
        ],
        "metrics": [
          {
            "label": "Leituras no DB",
            "value": "1"
          },
          {
            "label": "Resposta",
            "value": "livre"
          }
        ],
        "flows": [
          "eve",
          null,
          null,
          "checa"
        ],
        "callout": "eve → 1, 2, 7 · tudo 1 → talvez"
      },
      {
        "title": "Em escala real",
        "text": [
          "Para 1 bilhão de nomes, cerca de 9,6 bilhões de bits (~1,2 GB de RAM) e 7 hashes dão uma <b>taxa de falsos positivos</b> de 1%. Então 99 de cada 100 nomes livres são respondidos da memória, e o banco só vê os casos \"talvez\"."
        ],
        "takeaway": "Bloom filter: \"não\" é certeza, \"sim\" é um talvez que vale checar.",
        "subs": {
          "bf": "1B nomes · 7 hashes"
        },
        "metrics": [
          {
            "label": "Memória",
            "value": "~1,2 GB"
          },
          {
            "label": "Falsos positivos",
            "value": "1%"
          },
          {
            "label": "Leituras poupadas",
            "value": "99%"
          }
        ],
        "flows": [
          "nome",
          "1%"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um Bloom filter diz que uma URL NÃO está na lista de sites de malware conhecidos. Quão certo você pode estar?",
        "options": [
          "Cerca de 99%, a taxa de falsos positivos",
          "Totalmente: um bit 0 significa que ela nunca foi adicionada",
          "Nada, até checar o banco",
          "Depende de quantos hashes bateram"
        ],
        "why": "Bloom filters não têm falsos negativos. Adicionar uma URL liga todos os seus bits, então um 0 entre eles prova que ela nunca foi adicionada."
      },
      {
        "q": "A taxa de falsos positivos do seu filtro subiu de 1% para 20%. O que provavelmente aconteceu?",
        "options": [
          "Uma função de hash quebrou",
          "Foram adicionados muito mais itens do que o tamanho previa, então a maioria dos bits agora é 1",
          "Itens foram apagados dele",
          "O banco ficou mais lento"
        ],
        "why": "Conforme o array se enche de 1s, mais buscas acham todos os seus bits ligados por outros itens. Dimensione o filtro para a contagem esperada, ou reconstrua maior."
      }
    ]
  }
});
