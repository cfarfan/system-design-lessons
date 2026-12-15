// Português (Brasil): lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course sysdesign).
Object.assign(FR_I18N.lessons, {
  "leader-election": {
    "title": "Leader election",
    "summary": "Três nós de banco concordam sobre um leader; quando ele cai, um novo é eleito em cerca de 300 ms e o term vai de 4 para 5.",
    "nodes": {
      "cl": {
        "label": "Servidores de app",
        "sub": "mandam escritas"
      },
      "a": {
        "label": "Nó A",
        "sub": "LEADER · term 4"
      },
      "b": {
        "label": "Nó B",
        "sub": "follower · term 4"
      },
      "c": {
        "label": "Nó C",
        "sub": "follower · term 4"
      }
    },
    "edges": {
      "cl-a": "escrita",
      "a-b": "heartbeat",
      "a-c": "heartbeat",
      "b-c": "pede voto",
      "cl-b": "escrita",
      "b-a": "heartbeat"
    },
    "steps": [
      {
        "title": "Exatamente um nó recebe escritas",
        "text": [
          "Um banco roda em três nós. Para evitar que dois nós aceitem escritas conflitantes, eles concordam sobre um único <b>leader</b>. Só o nó A recebe escritas; B e C copiam o que ele faz.",
          "Cada período de liderança tem um número, o term. Agora é o term 4."
        ],
        "metrics": [
          {
            "label": "Term",
            "value": "4"
          },
          {
            "label": "Leader",
            "value": "A"
          }
        ],
        "flows": [
          "escrita"
        ]
      },
      {
        "title": "\"Ainda estou aqui\", a cada 50 ms",
        "text": [
          "O leader manda um <b>heartbeat</b> a cada follower a cada 50 ms. Cada follower roda um timer, com um valor aleatório entre 150 e 300 ms, que reinicia a cada heartbeat. Enquanto os batimentos chegam, ninguém começa uma eleição."
        ],
        "metrics": [
          {
            "label": "Heartbeat",
            "value": "a cada 50 ms"
          },
          {
            "label": "Timeout",
            "value": "150–300 ms"
          }
        ],
        "flows": [
          "beat",
          "beat"
        ]
      },
      {
        "title": "O leader cai",
        "text": [
          "O nó A perde energia. Os heartbeats param. As escritas começam a falhar. O timer aleatório de B por acaso é mais curto, 180 ms, então B percebe primeiro.",
          "Timers aleatórios são de propósito: tornam improvável que dois followers comecem uma eleição no mesmo instante."
        ],
        "subs": {
          "a": "caiu"
        },
        "metrics": [
          {
            "label": "Leader",
            "value": "nenhum"
          }
        ],
        "callout": "Sem heartbeat há 180 ms. O leader sumiu?"
      },
      {
        "title": "B pede votos no term 5",
        "text": [
          "B sobe o term para 5, vota em si mesmo e pede o voto de C. C ainda não votou no term 5, então diz sim. Dois de três é <b>maioria</b>, então B vence.",
          "Um nó só pode votar uma vez por term, então dois leaders nunca vencem o mesmo term."
        ],
        "subs": {
          "b": "candidato · term 5",
          "c": "votou em B · term 5"
        },
        "metrics": [
          {
            "label": "Term",
            "value": "5"
          },
          {
            "label": "Votos",
            "value": "2 / 3"
          }
        ],
        "flows": [
          "voto? term 5",
          "sim"
        ]
      },
      {
        "title": "Novo leader em cerca de 300 ms",
        "text": [
          "B agora é o leader do term 5. Ele começa a mandar heartbeats para C, e os servidores de app mandam as escritas para B. Da queda ao novo leader foram uns 300 ms."
        ],
        "takeaway": "Heartbeats perdidos disparam uma eleição; uma maioria escolhe o novo leader.",
        "subs": {
          "b": "LEADER · term 5",
          "c": "follower · term 5"
        },
        "labels": {
          "b-c": "heartbeat"
        },
        "metrics": [
          {
            "label": "Failover",
            "value": "~300 ms"
          },
          {
            "label": "Leader",
            "value": "B"
          }
        ],
        "flows": [
          "beat",
          "escrita"
        ]
      },
      {
        "title": "O leader antigo volta",
        "text": [
          "A reinicia, ainda achando que lidera o term 4. A primeira mensagem de B traz o term 5. Um <b>term</b> maior sempre vence, então A deixa o cargo e vira follower. Nada de <b>split brain</b> (dois nós agindo ao mesmo tempo como leader e aceitando escritas)."
        ],
        "takeaway": "Os terms deixam um leader desatualizado descobrir que está desatualizado.",
        "subs": {
          "a": "follower · term 5"
        },
        "metrics": [
          {
            "label": "Term",
            "value": "5"
          },
          {
            "label": "Leaders",
            "value": "1"
          }
        ],
        "flows": [
          "term 5"
        ],
        "callout": "Term 5 > meu term 4. Eu saio."
      }
    ],
    "quiz": [
      {
        "q": "Por que um cluster costuma ter um número ímpar de nós, como 3 ou 5?",
        "options": [
          "Números ímpares dão hashes melhores",
          "A maioria precisa de mais da metade, e um nó extra par aumenta o custo sem tolerar mais falhas",
          "Leaders precisam ficar no meio",
          "Heartbeats só funcionam com números ímpares"
        ],
        "why": "3 nós sobrevivem a 1 falha (maioria 2); 4 nós ainda sobrevivem só a 1 (maioria 3). O 4º nó não acrescenta nada à disponibilidade."
      },
      {
        "q": "Uma divisão da rede deixa o leader antigo sozinho de um lado e dois followers do outro. O que acontece?",
        "options": [
          "Os dois lados mantêm um leader e aceitam escritas",
          "Os dois followers elegem um novo leader com term maior; o leader antigo sozinho não alcança maioria",
          "Nada, até a rede se curar",
          "O leader antigo vence porque chegou primeiro"
        ],
        "why": "Só um lado com maioria pode eleger um leader ou confirmar escritas. O nó isolado pode achar que lidera, mas não consegue 2 de 3 concordando."
      }
    ]
  },
  "fencing-token": {
    "title": "Locks precisam de fencing tokens",
    "summary": "Um worker congelado por uma pausa de garbage collection continua escrevendo depois que o lock expirou; tokens numerados deixam o storage recusar a escrita velha.",
    "nodes": {
      "w1": {
        "label": "Worker 1",
        "sub": "edita a fatura 812"
      },
      "w2": {
        "label": "Worker 2",
        "sub": "esperando o lock"
      },
      "lock": {
        "label": "Serviço de lock",
        "sub": "lock da fatura 812"
      },
      "st": {
        "label": "Storage de arquivos",
        "sub": "fatura 812"
      }
    },
    "edges": {
      "w1-l": "pega",
      "w2-l": "pega",
      "w1-s": "escrita",
      "w2-s": "escrita"
    },
    "steps": [
      {
        "title": "Um escritor por vez",
        "text": [
          "Dois workers podem regerar a fatura 812, mas só um pode gravá-la por vez. O worker 1 pede ao serviço de lock e recebe o lock como um <b>lease</b>: vale por 10 s, para um worker que caiu não segurá-lo para sempre."
        ],
        "subs": {
          "lock": "com W1 · 10 s"
        },
        "metrics": [
          {
            "label": "Lease",
            "value": "10 s"
          }
        ],
        "flows": [
          "pega",
          "seu, 10 s"
        ]
      },
      {
        "title": "O worker 1 congela",
        "text": [
          "Logo depois de pegar o lock, o worker 1 sofre uma <b>pausa de garbage collection</b> de 15 segundos: o processo inteiro para, sem perceber o tempo passar. Na marca dos 10 s, o lease expira."
        ],
        "subs": {
          "w1": "pausa de GC · 15 s",
          "lock": "lease expirado"
        },
        "metrics": [
          {
            "label": "Pausa",
            "value": "15 s"
          },
          {
            "label": "Lease",
            "value": "expirado"
          }
        ],
        "callout": "Congelado. Ainda acha que tem o lock."
      },
      {
        "title": "O worker 2 pega o lock e escreve",
        "text": [
          "O lock está livre, então o worker 2 o pega, como deve ser. Ele grava a nova versão da fatura no storage. Até aqui, tudo certo."
        ],
        "subs": {
          "lock": "com W2",
          "st": "versão do W2",
          "w2": "tem o lock"
        },
        "metrics": [
          {
            "label": "Dono do lock",
            "value": "Worker 2"
          }
        ],
        "flows": [
          "pega",
          "seu",
          "escrita"
        ]
      },
      {
        "title": "O worker 1 acorda e sobrescreve",
        "text": [
          "A pausa do worker 1 acaba. Do ponto de vista dele, nenhum tempo passou, então ele termina a escrita. O storage aceita e sobrescreve a versão do worker 2: uma <b>atualização perdida</b>. O lock sozinho não conseguiu parar um cliente que não sabia que o tinha perdido."
        ],
        "takeaway": "Um lease pode expirar enquanto o dono está pausado, e o dono não vai saber.",
        "subs": {
          "w1": "acordado, \"tem\" o lock",
          "st": "sobrescrita pelo W1"
        },
        "metrics": [
          {
            "label": "Dados",
            "value": "corrompidos"
          }
        ],
        "flows": [
          "escrita velha"
        ]
      },
      {
        "title": "Dê um número a cada lock",
        "text": [
          "A correção: cada vez que o serviço concede o lock, ele entrega um <b>fencing token</b>, um número que só sobe. O worker 1 recebeu 33; o worker 2 recebeu 34. Toda escrita leva seu token, e o storage lembra o maior que já viu."
        ],
        "subs": {
          "w1": "token 33",
          "w2": "token 34",
          "lock": "próximo token: 35",
          "st": "maior visto: 34"
        },
        "metrics": [
          {
            "label": "Worker 1",
            "value": "#33"
          },
          {
            "label": "Worker 2",
            "value": "#34"
          }
        ],
        "flows": [
          "#34",
          "escrita #34"
        ]
      },
      {
        "title": "A escrita velha é recusada",
        "text": [
          "O worker 1 acorda e escreve com o token 33. O storage já viu 34, então 33 é um <b>token velho</b>: recusado. A versão do worker 2 está a salvo, e o worker 1 descobre que perdeu o lock."
        ],
        "takeaway": "O storage, não o cliente, garante o lock: recuse qualquer token menor que o maior já visto.",
        "metrics": [
          {
            "label": "Checagem",
            "value": "33 < 34"
          },
          {
            "label": "Dados",
            "value": "a salvo"
          }
        ],
        "flows": [
          "escrita #33",
          "recusada"
        ],
        "callout": "33 < 34: recusada"
      }
    ],
    "quiz": [
      {
        "q": "O storage viu por último o fencing token 51. Que escrita ele aceita?",
        "options": [
          "Uma escrita com token 50 que chegou atrasada",
          "Uma escrita com token 52",
          "Qualquer escrita enquanto existir um lock",
          "Uma escrita sem token do dono atual do lock"
        ],
        "why": "Tokens só crescem. Um token maior vem de uma concessão mais nova; um menor vem de um dono que já perdeu o lock."
      },
      {
        "q": "Por que um lease mais longo (digamos 60 s) não resolve o problema do cliente pausado?",
        "options": [
          "Resolve, desde que as pausas de GC sejam curtas",
          "Uma pausa, uma rede lenta ou um salto de relógio sempre pode durar mais que qualquer lease",
          "Leases mais longos não são permitidos",
          "Os workers ficariam sem memória"
        ],
        "why": "Não existe limite para quanto tempo um processo pode travar. Só uma checagem do lado do storage pega com certeza um dono desatualizado."
      }
    ]
  },
  "gossip": {
    "title": "Gossip espalha a notícia",
    "summary": "Sem registro central, cada nó conta a dois pares aleatórios por segundo; a notícia de que um nó morreu chega a 1.000 nós em cerca de 10 rodadas.",
    "nodes": {
      "n8": {
        "label": "N8"
      },
      "n1": {
        "label": "N1"
      },
      "n2": {
        "label": "N2"
      },
      "n3": {
        "label": "N3"
      },
      "n4": {
        "label": "N4"
      },
      "n5": {
        "label": "N5"
      },
      "n6": {
        "label": "N6"
      },
      "n7": {
        "label": "N7"
      },
      "rule": {
        "label": "1.000 nós → ~10 rodadas",
        "sub": "cada rodada dobra quem sabe"
      }
    },
    "edges": {
      "n1-n8": "ping"
    },
    "steps": [
      {
        "title": "Quem está vivo? Ninguém está no comando",
        "text": [
          "Um cluster de storage não tem registro central de membros. Cada nó mantém a própria <b>lista de membros</b>: quais pares estão vivos. Quando um morre, todo nó precisa descobrir, sem um servidor que avise todo mundo.",
          "Aqui são 8 nós; clusters reais têm 1.000."
        ],
        "metrics": [
          {
            "label": "Nós",
            "value": "8"
          },
          {
            "label": "Servidor central",
            "value": "nenhum"
          }
        ]
      },
      {
        "title": "N1 percebe que N8 sumiu",
        "text": [
          "N8 cai. N1 o pinga, não recebe resposta depois de algumas tentativas e o marca como morto: isso é <b>detecção de falhas</b>. Agora só N1 sabe. Mandar a notícia ele mesmo para os outros 999 nós faria de N1 um gargalo num cluster grande."
        ],
        "metrics": [
          {
            "label": "Sabem que N8 morreu",
            "value": "1 / 7"
          }
        ],
        "flows": [
          "ping"
        ],
        "callout": "N8: sem resposta ×3 → morto"
      },
      {
        "title": "Rodada 1: conte a dois pares aleatórios",
        "text": [
          "Uma vez por segundo, cada nó escolhe 2 pares ao acaso e compartilha suas notícias. Isso é <b>gossip</b>, como um boato numa festa. N1 por acaso escolhe N3 e N6."
        ],
        "metrics": [
          {
            "label": "Rodada",
            "value": "1"
          },
          {
            "label": "Sabem que N8 morreu",
            "value": "3 / 7"
          }
        ],
        "flows": [
          "N8 morto",
          "N8 morto"
        ]
      },
      {
        "title": "Rodada 2: o boato dobra",
        "text": [
          "Agora três nós fofocam ao mesmo tempo. N1 conta a N2, N3 conta a N4, N6 conta a N7. N3 também escolhe N2, que já sabia: uma mensagem desperdiçada, e tudo bem. O número de quem sabe mais ou menos <b>dobra</b> a cada rodada."
        ],
        "metrics": [
          {
            "label": "Rodada",
            "value": "2"
          },
          {
            "label": "Sabem que N8 morreu",
            "value": "6 / 7"
          }
        ],
        "flows": [
          "N8 morto",
          null,
          null,
          null
        ]
      },
      {
        "title": "Rodada 3: todos sabem",
        "text": [
          "Na rodada 3, N4 conta a N5, o último. Todo nó vivo agora tem N8 marcado como morto e para de mandar tráfego para ele: o cluster <b>convergiu</b>. Nenhum nó mandou mais de 2 mensagens por rodada, e nenhum nó foi especial."
        ],
        "takeaway": "Gossip: sem coordenador, pouco tráfego por nó, e a notícia ainda chega a todos.",
        "metrics": [
          {
            "label": "Rodada",
            "value": "3"
          },
          {
            "label": "Sabem que N8 morreu",
            "value": "7 / 7"
          }
        ],
        "flows": [
          "N8 morto"
        ]
      },
      {
        "title": "Por que escala: O(log N) rodadas",
        "text": [
          "Dobrar a cada rodada significa que as rodadas necessárias crescem como <b>log₂ N</b>. Para 1.000 nós, são umas 10 rodadas, então uns 10 segundos a uma rodada por segundo. Cada nó continua mandando só 2 mensagens por segundo, seja qual for o tamanho do cluster. Cassandra e Consul espalham membership assim."
        ],
        "takeaway": "Gossip alcança N nós em O(log N) rodadas com trabalho constante por nó.",
        "metrics": [
          {
            "label": "Nós",
            "value": "1.000"
          },
          {
            "label": "Rodadas",
            "value": "~10"
          },
          {
            "label": "Msgs / nó / s",
            "value": "2"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um cluster cresce de 1.000 para 1.000.000 de nós. Mais ou menos quantas rodadas de gossip a notícia precisa agora?",
        "options": [
          "Cerca de 10, igual",
          "Cerca de 20",
          "Cerca de 10.000",
          "Cerca de 1.000.000"
        ],
        "why": "As rodadas crescem com log₂ N: log₂ 1.000 ≈ 10 e log₂ 1.000.000 ≈ 20. Mil vezes mais nós custam só o dobro de rodadas."
      },
      {
        "q": "Qual é o principal trade-off do gossip comparado a um servidor central que transmite as mudanças?",
        "options": [
          "Gossip precisa de um leader",
          "A notícia leva algumas rodadas e algumas mensagens são duplicadas",
          "Gossip não funciona com mais de 100 nós",
          "Todo nó precisa falar com todos os outros a cada rodada"
        ],
        "why": "Gossip abre mão da entrega instantânea e exata em troca de nenhum ponto único de falha e carga baixa e estável por nó."
      }
    ]
  }
});
